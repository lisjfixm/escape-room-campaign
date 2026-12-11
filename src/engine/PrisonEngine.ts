import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createMaterialLibrary, MaterialLibrary } from './materials';
import { BuiltRoom } from './rooms/types';
import { disposeRoomGeometries } from './roomHelpers';
import { getLevelIdForRoom, loadRoomForLevel, prefetchLevel } from './levels';
import { CAMPAIGN_ROOMS, getLevelMeta } from '../game/campaignData';
import { GameState, RoomId } from '../game/types';
import { DEFAULT_USER_SETTINGS, UserSettings } from '../game/settings';
import { resolveGraphicsProfile } from '../game/graphicsProfile';
import {
  AtmosphereParticleProfile,
  resolveAtmosphereProfile,
  resolveMotionScale,
} from '../game/weatherProfile';
import {
  buildCornerBracketVertices,
  computeFpsCameraMotion,
  computeHoverReticlePulse,
} from '../game/fpsFeel';
import { ensureSafeSpawn, resolvePlayerMovement } from '../game/collision';
import {
  computeNeighborPlacement,
  detectCrossedOpening,
  DoorOpeningSpec,
  NeighborPlacement,
  normalizeAngle,
  resolveConnectedMovement,
  worldToNeighborLocal,
} from '../game/roomConnection';
import {
  advanceInspectTransition,
  CameraPoseSnapshot,
  computeApproachWaypoint,
  computeInspectWeights,
  evalQuadraticBezier,
  INSPECT_DURATION_SEC,
  InspectMode,
  InspectSpec,
  Vec3Tuple,
} from '../game/inspectCamera';
import { computeFlashlightFrame } from '../game/flashlightFeel';
import { shortestAngleDeltaDeg, yawToBearingDeg } from '../game/compassMath';
import {
  FLASHLIGHT_BEAM_PRESETS,
  FlashlightBeamMode,
  createInitialPostureState,
  createInitialPulseState,
  DIFFICULTY_TUNING,
  ForensicPulseState,
  PlayerPostureState,
  stepForensicPulse,
  stepPlayerPosture,
  triggerForensicPulse as triggerPulseMath,
} from '../game/playerMechanics';
import { createHandheldFlashlightViewmodel, FlashlightViewmodelRig } from './v8ModelCraft';

export interface EngineHoverInfo {
  objectId: string;
  label: string;
  distance: number;
  kind: 'action' | 'inspect' | 'dual';
  inspect?: InspectSpec;
}

export interface InspectViewState {
  mode: InspectMode;
  spec: InspectSpec;
}

export interface EngineCallbacks {
  onInteract: (objectId: string) => void;
  onHoverChange: (hover: EngineHoverInfo | null) => void;
  onInspectChange: (inspect: InspectViewState | null) => void;
  onStepSound: (roomId: RoomId) => void;
  onDangerState: (inDanger: boolean, label: string, exposureRatio: number) => void;
  onCaughtByLight: (roomId: RoomId) => void;
  onTickSecond: (elapsedDelta: number) => void;
  onLoadingChange?: (loading: boolean, label: string, error: string | null) => void;
  onAutopilotArrived?: (objectId: string) => void;
  onSeamlessRoomTransition?: (
    targetRoom: RoomId,
    entryPortalId: string | null,
    isLevelExit: boolean,
    fromRoom: RoomId,
  ) => void;
  onHeadingChange?: (bearingDeg: number) => void;
  onPostureChange?: (posture: {
    crouching: boolean;
    sprinting: boolean;
    zooming: boolean;
    stamina: number;
    exhausted: boolean;
  }) => void;
  onPulseChange?: (pulse: {
    active: boolean;
    cooldownRemaining: number;
    cooldownTotal: number;
  }) => void;
}

interface MountedNeighbor {
  room: BuiltRoom;
  opening: DoorOpeningSpec;
  neighborOpening: DoorOpeningSpec;
  placement: NeighborPlacement;
  bridgeGroup: THREE.Group;
}

function getInteractionPriority(objectId: string, kind: 'action' | 'inspect' | 'dual'): number {
  if (kind === 'inspect') return 4;
  if (
    objectId.endsWith('__mech') ||
    objectId.startsWith('portal__') ||
    objectId === 'cell_door' ||
    objectId === 'breaker' ||
    objectId === 'fence' ||
    objectId === 'key_slots' ||
    objectId === 'keypad' ||
    objectId === 'barrier'
  ) {
    return 1;
  }
  if (
    objectId.endsWith('__stash') ||
    objectId.startsWith('hidden_') ||
    objectId === 'key_locker' ||
    objectId === 'mat' ||
    objectId === 'bed_board' ||
    objectId === 'closet'
  ) {
    return 2;
  }
  return 3;
}

// Pre-allocated scratch vectors/matrices to keep render loop zero-GC
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _rayOrigin = new THREE.Vector2(0, 0);
const _clickNdc = new THREE.Vector2(0, 0);
const _lookTarget = new THREE.Vector3();
const _upVec = new THREE.Vector3(0, 1, 0);
const _lookMat = new THREE.Matrix4();
const _fromVec = new THREE.Vector3();
const _toVec = new THREE.Vector3();
const _autoTargetPos = new THREE.Vector3();
const _autoBox = new THREE.Box3();
const _hoverBox = new THREE.Box3();
const _hoverCenter = new THREE.Vector3();
const _hoverSize = new THREE.Vector3();
const _farPlayerPos = new THREE.Vector3(9999, 1.65, 9999);

/**
 * Builds a clean doorway threshold sill (plus jamb/lintel reveals for wall-to-wall joints)
 * so two adjoining rooms meet with zero visible gap, crack, or light leak.
 */
function createThresholdBridge(placement: NeighborPlacement, mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  g.name = 'static_portal_threshold_bridge';
  g.position.set(placement.jointX, 0, placement.jointZ);
  g.rotation.y = placement.bridgeYaw;

  const w = placement.bridgeWidth;
  const h = placement.bridgeHeight;
  const depth = placement.bridgeDepth;

  // Floor threshold sill / walkway slab connecting Room A floor to Room B floor
  const sill = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.14, 0.016, depth + 0.08),
    mats.concreteTrim,
  );
  sill.position.set(0, 0.008, 0);
  sill.receiveShadow = true;
  g.add(sill);

  // Wall-to-wall interior doorway reveal liners (omitted on wide outdoor driveway gaps)
  if (depth <= 0.95) {
    const jambT = 0.04;
    for (const sx of [-1, 1]) {
      const jamb = new THREE.Mesh(
        new THREE.BoxGeometry(jambT, h, depth + 0.02),
        mats.concreteTrim,
      );
      jamb.position.set(sx * (w * 0.5 + jambT * 0.45), h * 0.5, 0);
      jamb.receiveShadow = true;
      g.add(jamb);
    }
    const soffit = new THREE.Mesh(
      new THREE.BoxGeometry(w + jambT * 2, 0.04, depth + 0.02),
      mats.concreteTrim,
    );
    soffit.position.set(0, h + 0.015, 0);
    g.add(soffit);
  }

  return g;
}

function detectSoftwareGl(): boolean {
  const probe = document.createElement('canvas');
  const gl = probe.getContext('webgl2') || probe.getContext('webgl');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param) || '');
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

const EYE_HEIGHT = 1.65; // 1.65m player eye height (1 unit = 1 meter modular scale)
const PLAYER_RADIUS = 0.34;
const WALK_SPEED = 2.45;
const TURN_SPEED = 1.85;
const MAX_INTERACT_DIST = 4.2;

export class PrisonEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private renderer: THREE.WebGLRenderer;
  private composer: EffectComposer | null = null;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private mats: MaterialLibrary;
  private isSoftwareGl: boolean;

  private activeRoom: BuiltRoom | null = null;
  private neighborRooms = new Map<RoomId, MountedNeighbor>();
  private neighborSeq = 0;
  private targetBgColor = new THREE.Color(0x090b0a);
  private targetFogColor = new THREE.Color(0x0b0e0d);
  private targetFogDensity = 0.075;
  private currentState: GameState;
  private loadSeq = 0;
  private pendingRoomId: RoomId | null = null;
  private pendingEntryPortalId: string | null = null;
  private userSettings: UserSettings = { ...DEFAULT_USER_SETTINGS };
  private isCoarsePointer = false;

  // Player kinematic pose
  private playerPos = new THREE.Vector3(0, EYE_HEIGHT, 0.8);
  private yaw = -0.22;
  private pitch = -0.05;
  private targetYaw = -0.22;
  private targetPitch = -0.05;
  private walkDistance = 0;
  private lastStepCycle = 0;
  private moveBlend = 0;
  private strafeBlend = 0;
  private exposureTime = 0;
  private lastReportedDanger = false;
  private lastReportedRatio = 0;

  // Flashlight & gentle close-up inspect fill light attached to camera
  private flashlight: THREE.SpotLight;
  private flashlightTarget: THREE.Object3D;
  private flashlightBounce: THREE.PointLight;
  private flashlightPower = 0;
  private flashlightLagX = 0;
  private flashlightLagY = 0;
  private prevFrameYaw = -0.22;
  private prevFramePitch = -0.05;
  private lastReportedBearing = -999;
  private inspectLight: THREE.PointLight;

  // Diegetic 3D world-space hover corner-bracket reticle + soft focus glint
  private hoverReticle: THREE.LineSegments;
  private hoverGlintLight: THREE.PointLight;
  private hoverKind: 'action' | 'inspect' | 'dual' = 'action';

  // v1.1.0 First-person 3D held flashlight viewmodel, crouch/sprint/zoom posture, 3D forensic pulse & photo mode
  private flashlightViewmodel: FlashlightViewmodelRig;
  private posture: PlayerPostureState = createInitialPostureState();
  private crouchToggled = false;
  private wantsZoomMouse = false;
  private lastReportedPostureKey = '';
  private pulseState: ForensicPulseState = createInitialPulseState();
  private pulseRingMesh: THREE.Mesh;
  private pulseRingMat: THREE.MeshBasicMaterial;
  private lastReportedPulseKey = '';
  private photoModeActive = false;
  private inputLocked = false;
  private flashlightMode: FlashlightBeamMode = 'warm';
  private fpsAccumTime = 0;
  private fpsAccumFrames = 0;
  private smoothedFps = 60;
  private photoFovOverride: number | null = null;

  // Smooth Close-Up Inspection Camera State (v3 section 0.10 + v7 pinch-zoom)
  private inspectMode: InspectMode = 'idle';
  private inspectProgress = 0;
  private inspectSpec: InspectSpec | null = null;
  private inspectSnapshot: CameraPoseSnapshot | null = null;
  private inspectZoomOffset = 0;
  private inspectStartPos: Vec3Tuple = [0, EYE_HEIGHT, 0];
  private inspectViaPos: Vec3Tuple = [0, EYE_HEIGHT, 0];
  private inspectEndPos: Vec3Tuple = [0, EYE_HEIGHT, 0];
  private inspectStartQuat = new THREE.Quaternion();
  private inspectTargetQuat = new THREE.Quaternion();
  private inspectCurQuat = new THREE.Quaternion();

  // Pooled chapter-specific dust/mist motes + outdoor nocturnal rain streaks
  private dustPoints: THREE.Points;
  private dustPositions: Float32Array;
  private dustVelocities: Float32Array;
  private rainLines: THREE.LineSegments;
  private rainPositions: Float32Array;
  private rainSpeeds: Float32Array;
  private currentAtmo: AtmosphereParticleProfile = resolveAtmosphereProfile('prison', false);
  private reducedMotion = false;
  private dustEnabledByProfile = true;

  // Input & raycasting (multi-touch safe: tracks one dedicated look pointer)
  private keys = new Set<string>();
  private virtualFwd = 0;
  private virtualStrafe = 0;
  private raycaster = new THREE.Raycaster();
  private lookPointerId: number | null = null;
  private lookPointerType: string = 'mouse';
  private dragMoved = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private lastHoverId: string | null = null;
  private lastRaycastMs = 0;
  // Independent throttle stamp for pointer hover raycasts so hover and the center
  // crosshair check never suppress each other; both share raycastIntervalMs.
  private lastHoverRaycastMs = 0;

  // First-person Autopilot steering state
  private autopilotTargetId: string | null = null;
  private autopilotSpeedMult = 1;
  private autopilotDwell = 0;
  private autopilotElapsed = 0;
  private autopilotFired = false;
  private autopilotStuckTime = 0;
  private autopilotDodgeSign = 1;

  // Loop & lifecycle
  private frameId = 0;
  private disposed = false;
  private contextLost = false;
  private isLowPowerMode = false;
  private raycastIntervalMs = 110;
  private lastFrameTime = performance.now();
  private totalElapsed = 0;
  private secondAccum = 0;
  private resizeObserver: ResizeObserver;

  constructor(
    container: HTMLElement,
    initialState: GameState,
    callbacks: EngineCallbacks,
    initialSettings: UserSettings = DEFAULT_USER_SETTINGS,
  ) {
    this.container = container;
    this.currentState = initialState;
    this.callbacks = callbacks;
    this.userSettings = { ...initialSettings };
    this.isSoftwareGl = detectSoftwareGl();
    this.isCoarsePointer =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: coarse)').matches;

    const initialProfile = resolveGraphicsProfile({
      qualityTier: this.userSettings.qualityTier,
      isSoftwareGl: this.isSoftwareGl,
      isCoarsePointer: this.isCoarsePointer,
      devicePixelRatio: typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1,
    });
    this.isLowPowerMode = initialProfile.isLowPower;
    this.raycastIntervalMs = initialProfile.raycastIntervalMs;

    // Renderer configured per Three.js studio PBR & low-power/software-WebGL budgets
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl && !initialProfile.isLowPower,
      powerPreference: initialProfile.isLowPower ? 'default' : 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.setPixelRatio(initialProfile.pixelRatio);
    this.renderer.shadowMap.enabled = initialProfile.enableShadows;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const rect = container.getBoundingClientRect();
    const initW = Math.max(1, rect.width || window.innerWidth);
    const initH = Math.max(1, rect.height || window.innerHeight);
    this.renderer.setSize(initW, initH);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.touchAction = 'none';
    container.dataset.webglState = 'ok';
    container.appendChild(this.renderer.domElement);

    // Scene + restrained metallic/clearcoat IBL so puddles, porcelain, iron & brass gleam while shadows stay dark
    this.scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = envTex;
    this.scene.environmentIntensity = 0.15;
    pmrem.dispose();

    // Camera (slightly wider FOV on portrait mobile viewports for comfortable interior navigation)
    const initAspect = initW / initH;
    this.camera = new THREE.PerspectiveCamera(initAspect < 0.85 ? 72 : 64, initAspect, 0.08, 70);
    this.camera.rotation.order = 'YXZ';
    this.scene.add(this.camera);

    // Subtle filmic bloom post-processing only when profile enables it (skipped on low-power mobile & software WebGL)
    if (initialProfile.enableBloom) {
      this.composer = new EffectComposer(this.renderer);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      const bloomPass = new UnrealBloomPass(
        new THREE.Vector2(initW, initH),
        0.34,
        0.45,
        0.86,
      );
      this.composer.addPass(bloomPass);
      this.composer.addPass(new OutputPass());
    }

    // Handheld warm 1984 steel torch (toggled by player once picked up in Room 3)
    this.flashlight = new THREE.SpotLight(0xffe1a8, 0, 13.5, Math.PI / 5.0, 0.58, 1.9);
    this.flashlight.position.set(0.16, -0.14, -0.06);
    this.flashlightTarget = new THREE.Object3D();
    this.flashlightTarget.position.set(0.04, -0.04, -2.6);
    this.flashlightBounce = new THREE.PointLight(0xffdca0, 0, 3.2, 2.0);
    this.flashlightBounce.position.set(0.16, -0.12, -0.25);
    this.camera.add(this.flashlight);
    this.camera.add(this.flashlightTarget);
    this.camera.add(this.flashlightBounce);
    this.flashlight.target = this.flashlightTarget;

    // Subtle short-range close-up inspection light (only ramps up during inspect mode)
    this.inspectLight = new THREE.PointLight(0xfff1d6, 0, 2.6, 2.0);
    this.inspectLight.position.set(0.06, 0.08, 0.05);
    this.camera.add(this.inspectLight);

    // Shared procedural PBR material library
    this.mats = createMaterialLibrary(this.renderer);

    // Pooled atmospheric dust/mist motes tailored per chapter (zero per-frame allocation)
    this.reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.dustEnabledByProfile = initialProfile.enableDust;

    const dustCount = 96;
    this.dustPositions = new Float32Array(dustCount * 3);
    this.dustVelocities = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      this.dustPositions[i * 3] = (Math.random() - 0.5) * 6;
      this.dustPositions[i * 3 + 1] = 0.25 + Math.random() * 2.5;
      this.dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 6;
      this.dustVelocities[i * 3] = (Math.random() - 0.5) * 0.042;
      this.dustVelocities[i * 3 + 1] = -0.008 + (Math.random() - 0.5) * 0.022;
      this.dustVelocities[i * 3 + 2] = (Math.random() - 0.5) * 0.042;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(this.dustPositions, 3));
    const dustMat = new THREE.PointsMaterial({
      size: 0.03,
      color: 0xe8e4d0,
      map: this.mats.dustMoteTexture,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });
    this.dustPoints = new THREE.Points(dustGeo, dustMat);
    this.dustPoints.name = 'static_dust_motes';
    this.dustPoints.visible = initialProfile.enableDust;
    this.scene.add(this.dustPoints);

    // Pooled nocturnal outdoor rain streaks (activated only in open-air wet weather zones)
    const rainCount = 140;
    this.rainPositions = new Float32Array(rainCount * 6);
    this.rainSpeeds = new Float32Array(rainCount);
    for (let i = 0; i < rainCount; i++) {
      this.rainSpeeds[i] = 0.8 + Math.random() * 0.45;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(this.rainPositions, 3));
    const rainMat = new THREE.LineBasicMaterial({
      color: 0xaec8e6,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    });
    this.rainLines = new THREE.LineSegments(rainGeo, rainMat);
    this.rainLines.name = 'static_outdoor_rain_streaks';
    this.rainLines.visible = false;
    this.rainLines.frustumCulled = false;
    this.scene.add(this.rainLines);

    // Diegetic 3D chamfered brass corner-bracket highlight around aimed interactable
    const reticleGeo = new THREE.BufferGeometry();
    reticleGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(buildCornerBracketVertices(0.22), 3),
    );
    const reticleMat = new THREE.LineBasicMaterial({
      color: 0xe5bd6a,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
    });
    this.hoverReticle = new THREE.LineSegments(reticleGeo, reticleMat);
    this.hoverReticle.name = 'static_hover_reticle';
    this.hoverReticle.visible = false;
    this.hoverReticle.renderOrder = 6;
    this.scene.add(this.hoverReticle);

    this.hoverGlintLight = new THREE.PointLight(0xffe1a6, 0, 2.2, 2.0);
    this.hoverGlintLight.name = 'static_hover_glint_light';
    this.scene.add(this.hoverGlintLight);

    // v1.1.0 3D Vintage Handheld Flashlight Viewmodel anchored to lower-right camera frame
    this.flashlightViewmodel = createHandheldFlashlightViewmodel(this.mats);
    this.flashlightViewmodel.root.position.set(0.24, -0.22, -0.34);
    this.flashlightViewmodel.root.rotation.set(0.06, -0.09, 0.04);
    this.flashlightViewmodel.root.visible = false;
    this.camera.add(this.flashlightViewmodel.root);

    // v1.1.0 3D World-Space Forensic Sonar Pulse Ring
    this.pulseRingMat = new THREE.MeshBasicMaterial({
      color: 0xe8c170,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const pulseGeo = new THREE.RingGeometry(0.92, 1.0, 48);
    this.pulseRingMesh = new THREE.Mesh(pulseGeo, this.pulseRingMat);
    this.pulseRingMesh.rotation.x = -Math.PI / 2;
    this.pulseRingMesh.position.y = 0.08;
    this.pulseRingMesh.visible = false;
    this.pulseRingMesh.renderOrder = 8;
    this.pulseRingMesh.name = 'static_forensic_pulse_ring';
    this.scene.add(this.pulseRingMesh);

    // Load initial room asynchronously via chapter code-splitting
    void this.loadRoom(initialState.currentRoom, initialState.entryPortalId);
    this.syncState(initialState);

    // Bind events & resize observer
    this.bindEvents();
    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);

    // Start render loop
    this.lastFrameTime = performance.now();
    this.tick();
  }

  public applySettings(settings: UserSettings) {
    this.userSettings = { ...settings };
    if (this.disposed) return;

    const profile = resolveGraphicsProfile({
      qualityTier: settings.qualityTier,
      isSoftwareGl: this.isSoftwareGl,
      isCoarsePointer: this.isCoarsePointer,
      devicePixelRatio: typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1,
    });
    this.isLowPowerMode = profile.isLowPower;
    this.raycastIntervalMs = profile.raycastIntervalMs;

    this.renderer.setPixelRatio(profile.pixelRatio);
    this.renderer.shadowMap.enabled = profile.enableShadows;
    this.renderer.shadowMap.needsUpdate = profile.enableShadows;
    this.dustEnabledByProfile = profile.enableDust;
    this.dustPoints.visible = profile.enableDust;
    this.rainLines.visible =
      this.currentAtmo.rainStreaks && this.userSettings.qualityTier !== 'low';

    if (!profile.enableBloom && this.composer) {
      this.composer.dispose();
      this.composer = null;
    } else if (profile.enableBloom && !this.composer) {
      const rect = this.container.getBoundingClientRect();
      const w = Math.max(1, rect.width || window.innerWidth);
      const h = Math.max(1, rect.height || window.innerHeight);
      this.composer = new EffectComposer(this.renderer);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.composer.addPass(new UnrealBloomPass(new THREE.Vector2(w, h), 0.34, 0.45, 0.86));
      this.composer.addPass(new OutputPass());
    }
    this.handleResize();
  }

  public triggerForensicPulse(): { triggered: boolean; nearbyCount: number } {
    if (this.disposed || !this.activeRoom || this.currentState.phase !== 'playing') {
      return { triggered: false, nearbyCount: 0 };
    }
    const diff = this.userSettings.difficulty ?? 'standard';
    const res = triggerPulseMath(this.pulseState, diff);
    if (!res.triggered) {
      return { triggered: false, nearbyCount: 0 };
    }
    this.pulseState = res.state;
    this.pulseRingMesh.position.set(this.playerPos.x, 0.09, this.playerPos.z);
    this.pulseRingMesh.scale.set(this.pulseState.radius, this.pulseState.radius, 1);
    this.pulseRingMat.opacity = this.pulseState.opacity;
    this.pulseRingMesh.visible = true;

    const radius = DIFFICULTY_TUNING[diff].pulseRadiusM;
    let nearbyCount = 0;
    const tmp = new THREE.Vector3();
    for (const it of this.activeRoom.interactables) {
      if (!it.mesh.visible) continue;
      it.mesh.getWorldPosition(tmp);
      if (tmp.distanceTo(this.playerPos) <= radius) {
        nearbyCount++;
      }
    }
    this.callbacks.onPulseChange?.({
      active: true,
      cooldownRemaining: this.pulseState.cooldownRemaining,
      cooldownTotal: this.pulseState.cooldownTotal,
    });
    return { triggered: true, nearbyCount };
  }

  public setInputLocked(locked: boolean) {
    this.inputLocked = locked;
    if (locked) {
      this.keys.clear();
      this.virtualFwd = 0;
      this.virtualStrafe = 0;
      this.lookPointerId = null;
      this.wantsZoomMouse = false;
    }
  }

  public setFlashlightMode(mode: FlashlightBeamMode) {
    this.flashlightMode = mode;
    const preset = FLASHLIGHT_BEAM_PRESETS[mode] ?? FLASHLIGHT_BEAM_PRESETS.warm;
    this.flashlight.color.setHex(preset.colorHex);
    this.flashlightBounce.color.setHex(preset.bounceHex);
    this.flashlightViewmodel.setBeamMode(mode);
  }

  public getPerformanceTelemetry(): { fps: number; drawCalls: number; triangles: number } {
    return {
      fps: Math.round(this.smoothedFps),
      drawCalls: this.renderer.info.render.calls,
      triangles: this.renderer.info.render.triangles,
    };
  }

  public setPhotoMode(active: boolean) {
    this.photoModeActive = active;
    if (active) {
      this.keys.clear();
      this.wantsZoomMouse = false;
    } else {
      this.photoFovOverride = null;
      this.camera.fov = THREE.MathUtils.clamp(this.userSettings.fov || 64, 55, 85);
      this.camera.updateProjectionMatrix();
    }
  }

  public setPhotoFov(fov: number | null) {
    this.photoFovOverride = fov === null ? null : THREE.MathUtils.clamp(fov, 28, 92);
  }

  public captureScreenshot(options?: { cssFilter?: string; watermarkText?: string }): string | null {
    if (this.disposed || this.contextLost) return null;
    try {
      if (this.composer) {
        this.composer.render();
      } else {
        this.renderer.render(this.scene, this.camera);
      }
      const glCanvas = this.renderer.domElement;
      const cssFilter = options?.cssFilter && options.cssFilter !== 'none' ? options.cssFilter : '';
      const watermark = options?.watermarkText?.trim() ?? '';
      if (!cssFilter && !watermark) {
        return glCanvas.toDataURL('image/png');
      }
      const out = document.createElement('canvas');
      out.width = glCanvas.width;
      out.height = glCanvas.height;
      const ctx = out.getContext('2d');
      if (!ctx) return glCanvas.toDataURL('image/png');
      if (cssFilter) {
        ctx.filter = cssFilter;
      }
      ctx.drawImage(glCanvas, 0, 0, out.width, out.height);
      ctx.filter = 'none';
      if (watermark) {
        const pad = Math.max(18, Math.round(out.width * 0.018));
        ctx.font = `600 ${Math.max(13, Math.round(out.width * 0.014))}px monospace`;
        const metrics = ctx.measureText(watermark);
        const boxW = metrics.width + 24;
        const boxH = Math.max(28, Math.round(out.width * 0.028));
        const bx = out.width - boxW - pad;
        const by = out.height - boxH - pad;
        ctx.fillStyle = 'rgba(12, 16, 14, 0.78)';
        ctx.fillRect(bx, by, boxW, boxH);
        ctx.strokeStyle = 'rgba(209, 169, 94, 0.75)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(bx, by, boxW, boxH);
        ctx.fillStyle = '#efe5cf';
        ctx.textBaseline = 'middle';
        ctx.fillText(watermark, bx + 12, by + boxH / 2);
      }
      return out.toDataURL('image/png');
    } catch {
      return null;
    }
  }

  public toggleCrouch() {
    this.crouchToggled = !this.crouchToggled;
  }

  public retryLoadCurrentRoom() {
    if (this.pendingRoomId) {
      void this.loadRoom(this.pendingRoomId, this.pendingEntryPortalId);
    } else {
      void this.loadRoom(this.currentState.currentRoom, this.currentState.entryPortalId);
    }
  }

  private updateRoomDataset() {
    this.container.dataset.activeRoom = this.activeRoom?.roomId ?? '';
    this.container.dataset.mountedNeighbors = [...this.neighborRooms.keys()].sort().join(',');
  }

  private clearNeighbors() {
    this.neighborSeq++;
    for (const mounted of this.neighborRooms.values()) {
      this.scene.remove(mounted.room.group);
      this.scene.remove(mounted.bridgeGroup);
      disposeRoomGeometries(mounted.bridgeGroup);
      mounted.room.dispose();
    }
    this.neighborRooms.clear();
    this.updateRoomDataset();
  }

  private mountNeighborRoom(
    active: BuiltRoom,
    opening: DoorOpeningSpec,
    builtNeighbor: BuiltRoom,
  ) {
    const neighborOpening =
      builtNeighbor.openings.find(
        (o) => o.targetRoom === active.roomId && o.portalId === opening.targetPortalId,
      ) || builtNeighbor.openings.find((o) => o.targetRoom === active.roomId);

    if (!neighborOpening) {
      builtNeighbor.dispose();
      return;
    }

    const placement = computeNeighborPlacement(opening, neighborOpening);
    builtNeighbor.group.position.set(placement.offsetX, 0, placement.offsetZ);
    builtNeighbor.group.rotation.set(0, placement.rotY, 0);
    builtNeighbor.setNeighborMode?.(true, neighborOpening.portalId);
    builtNeighbor.applyState(this.currentState);
    builtNeighbor.update(0.016, this.totalElapsed, this.currentState, _farPlayerPos);

    if (builtNeighbor.group.parent !== this.scene) {
      this.scene.add(builtNeighbor.group);
    }

    const bridgeGroup = createThresholdBridge(placement, this.mats);
    this.scene.add(bridgeGroup);

    active.setNeighborMounted?.(opening.portalId, true);

    this.neighborRooms.set(opening.targetRoom, {
      room: builtNeighbor,
      opening,
      neighborOpening,
      placement,
      bridgeGroup,
    });
    this.updateRoomDataset();
  }

  private syncNeighborsForActiveRoom(reusable?: Map<RoomId, BuiltRoom>) {
    const active = this.activeRoom;
    if (!active) return;
    const seq = ++this.neighborSeq;

    const mountableOpenings = active.openings.filter(
      (o) => !(active.roomId === 'room_05_gate' && o.isLevelExit),
    );
    const desiredIds = new Set<RoomId>(mountableOpenings.map((o) => o.targetRoom));
    const pool = new Map<RoomId, BuiltRoom>(reusable);

    // Harvest any currently mounted neighbors that are still adjacent; dispose the rest
    for (const [id, mounted] of this.neighborRooms.entries()) {
      this.scene.remove(mounted.bridgeGroup);
      disposeRoomGeometries(mounted.bridgeGroup);
      if (desiredIds.has(id) && !pool.has(id)) {
        pool.set(id, mounted.room);
      } else {
        this.scene.remove(mounted.room.group);
        mounted.room.dispose();
      }
    }
    this.neighborRooms.clear();

    // Dispose any reusable rooms that are not adjacent to the new active room
    for (const [id, room] of pool.entries()) {
      if (!desiredIds.has(id)) {
        this.scene.remove(room.group);
        room.dispose();
        pool.delete(id);
      }
    }

    for (const opening of mountableOpenings) {
      const existing = pool.get(opening.targetRoom);
      if (existing) {
        pool.delete(opening.targetRoom);
        this.mountNeighborRoom(active, opening, existing);
      } else {
        void loadRoomForLevel(opening.targetRoom, this.mats, this.isSoftwareGl)
          .then((builtNeighbor) => {
            if (this.disposed || seq !== this.neighborSeq || this.activeRoom !== active) {
              builtNeighbor.dispose();
              return;
            }
            if (this.neighborRooms.has(opening.targetRoom)) {
              builtNeighbor.dispose();
              return;
            }
            this.mountNeighborRoom(active, opening, builtNeighbor);
          })
          .catch(() => {
            // Keep active room functional if an optional neighbor chunk fails to preload
          });
      }
    }

    this.updateRoomDataset();
  }

  private reseedDustMotes(built: BuiltRoom) {
    const spec = CAMPAIGN_ROOMS[built.roomId];
    const atmo = resolveAtmosphereProfile(spec?.theme ?? 'prison', Boolean(spec?.isOutdoor));
    this.currentAtmo = atmo;

    const dustMat = this.dustPoints.material as THREE.PointsMaterial;
    dustMat.color.setHex(atmo.colorHex);
    dustMat.size = atmo.size;
    dustMat.opacity = atmo.opacity;
    this.dustPoints.visible = this.dustEnabledByProfile;

    const bx = built.bounds.maxX - built.bounds.minX;
    const bz = built.bounds.maxZ - built.bounds.minZ;
    const ySpan = Math.max(0.5, atmo.maxY - atmo.minY);
    const count = this.dustPositions.length / 3;
    for (let i = 0; i < count; i++) {
      this.dustPositions[i * 3] = built.bounds.minX + Math.random() * bx;
      this.dustPositions[i * 3 + 1] = atmo.minY + Math.random() * ySpan;
      this.dustPositions[i * 3 + 2] = built.bounds.minZ + Math.random() * bz;
      this.dustVelocities[i * 3] = atmo.baseVx + (Math.random() - 0.5) * atmo.spreadVx;
      this.dustVelocities[i * 3 + 1] = atmo.baseVy + (Math.random() - 0.5) * atmo.spreadVy;
      this.dustVelocities[i * 3 + 2] = atmo.baseVz + (Math.random() - 0.5) * atmo.spreadVz;
    }
    (this.dustPoints.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;

    const rainMat = this.rainLines.material as THREE.LineBasicMaterial;
    rainMat.color.setHex(atmo.rainColorHex);
    rainMat.opacity = atmo.rainOpacity;
    this.rainLines.visible = atmo.rainStreaks && this.userSettings.qualityTier !== 'low';

    if (atmo.rainStreaks) {
      const rCount = this.rainSpeeds.length;
      const padX = Math.max(bx + 3.5, 8.5);
      const padZ = Math.max(bz + 3.5, 8.5);
      const cx = (built.bounds.minX + built.bounds.maxX) * 0.5;
      const cz = (built.bounds.minZ + built.bounds.maxZ) * 0.5;
      for (let i = 0; i < rCount; i++) {
        const rx = cx + (Math.random() - 0.5) * padX;
        const ry = 0.2 + Math.random() * 5.8;
        const rz = cz + (Math.random() - 0.5) * padZ;
        const streakLen = 0.24 + (i % 4) * 0.04;
        const idx = i * 6;
        this.rainPositions[idx] = rx;
        this.rainPositions[idx + 1] = ry;
        this.rainPositions[idx + 2] = rz;
        this.rainPositions[idx + 3] = rx - atmo.rainWindX * 0.045;
        this.rainPositions[idx + 4] = ry + streakLen;
        this.rainPositions[idx + 5] = rz - atmo.rainWindZ * 0.045;
      }
      (this.rainLines.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    }
  }

  /**
   * Seamlessly promotes an already-mounted 3D neighbor room to become the active room
   * with ZERO loading flash, preserving continuous camera pose when walking through an open doorway.
   */
  private promoteNeighborRoom(
    targetRoomId: RoomId,
    viaOpening: DoorOpeningSpec,
    snapToPortalSpawn: boolean,
  ): boolean {
    const oldActive = this.activeRoom;
    const mounted = this.neighborRooms.get(targetRoomId);
    if (!oldActive || !mounted) return false;

    this.neighborRooms.delete(targetRoomId);
    this.scene.remove(mounted.bridgeGroup);
    disposeRoomGeometries(mounted.bridgeGroup);

    const nextRoom = mounted.room;
    const placement = mounted.placement;

    if (snapToPortalSpawn) {
      const spawn =
        nextRoom.portalSpawns[viaOpening.targetPortalId] || nextRoom.defaultSpawn;
      const safeSpawn = ensureSafeSpawn(
        spawn.x,
        spawn.z,
        PLAYER_RADIUS,
        nextRoom.bounds,
        nextRoom.colliders,
      );
      this.playerPos.set(safeSpawn.x, EYE_HEIGHT, safeSpawn.z);
      this.yaw = spawn.yaw;
      this.targetYaw = spawn.yaw;
      this.pitch = -0.04;
      this.targetPitch = -0.04;
    } else {
      const localPose = worldToNeighborLocal(
        this.playerPos.x,
        this.playerPos.z,
        this.yaw,
        placement,
      );
      this.playerPos.set(localPose.x, EYE_HEIGHT, localPose.z);
      this.yaw = localPose.yaw;
      this.targetYaw = normalizeAngle(this.targetYaw - placement.rotY);
    }

    // Snap promoted room cleanly to world origin and restore active shadow/sky/door modes
    nextRoom.group.position.set(0, 0, 0);
    nextRoom.group.rotation.set(0, 0, 0);
    nextRoom.setNeighborMode?.(false, null);

    this.activeRoom = nextRoom;
    this.pendingRoomId = targetRoomId;
    this.pendingEntryPortalId = viaOpening.targetPortalId;
    this.exposureTime = 0;
    this.lastReportedDanger = false;
    this.lastReportedRatio = 0;
    this.lastHoverId = null;
    this.autopilotDwell = 0;
    this.autopilotElapsed = 0;
    this.autopilotFired = false;
    this.autopilotStuckTime = 0;
    this.forceResetInspect();

    // Update smooth atmosphere lerp targets
    this.targetBgColor.setHex(nextRoom.backgroundColor);
    this.targetFogColor.setHex(nextRoom.fogColor);
    this.targetFogDensity = nextRoom.fogDensity;

    // Immediately sync camera to new local coordinates so there is zero 1-frame jump
    this.camera.position.set(this.playerPos.x, EYE_HEIGHT, this.playerPos.z);
    this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');

    nextRoom.applyState(this.currentState);
    this.reseedDustMotes(nextRoom);

    // Keep the room we just walked out of mounted immediately behind us!
    const reusable = new Map<RoomId, BuiltRoom>();
    reusable.set(oldActive.roomId, oldActive);
    this.syncNeighborsForActiveRoom(reusable);

    // Prefetch cross-chapter chunks for the newly entered room
    const roomMeta = CAMPAIGN_ROOMS[targetRoomId];
    const curLevel = getLevelIdForRoom(targetRoomId);
    if (roomMeta) {
      for (const conn of roomMeta.connections) {
        const targetLevel = getLevelIdForRoom(conn.targetRoom);
        if (targetLevel !== curLevel) {
          prefetchLevel(targetLevel);
        }
      }
    }

    return true;
  }

  public async loadRoom(roomId: RoomId, entryPortalId: string | null) {
    const seq = ++this.loadSeq;
    this.pendingRoomId = roomId;
    this.pendingEntryPortalId = entryPortalId;

    const roomMeta = CAMPAIGN_ROOMS[roomId];
    const roomLabel = roomMeta
      ? `${getLevelMeta(roomMeta.levelId).shortName}・${roomMeta.name}`
      : roomId;
    this.callbacks.onLoadingChange?.(true, roomLabel, null);

    // Explicitly dispose outgoing room and mounted neighbors before building incoming room
    this.clearNeighbors();
    if (this.activeRoom) {
      this.scene.remove(this.activeRoom.group);
      this.activeRoom.dispose();
      this.activeRoom = null;
    }

    try {
      const built = await loadRoomForLevel(roomId, this.mats, this.isSoftwareGl);
      if (this.disposed || seq !== this.loadSeq) {
        built.dispose();
        return;
      }

      this.activeRoom = built;
      built.setNeighborMode?.(false, null);
      this.scene.add(built.group);
      this.targetBgColor.setHex(built.backgroundColor);
      this.targetFogColor.setHex(built.fogColor);
      this.targetFogDensity = built.fogDensity;
      this.scene.background = new THREE.Color(built.backgroundColor);
      this.scene.fog = new THREE.FogExp2(built.fogColor, built.fogDensity);

      const spawn =
        (entryPortalId && built.portalSpawns[entryPortalId]) || built.defaultSpawn;
      const safeSpawn = ensureSafeSpawn(
        spawn.x,
        spawn.z,
        PLAYER_RADIUS,
        built.bounds,
        built.colliders,
      );
      this.playerPos.set(safeSpawn.x, EYE_HEIGHT, safeSpawn.z);
      this.yaw = spawn.yaw;
      this.targetYaw = spawn.yaw;
      this.pitch = -0.04;
      this.targetPitch = -0.04;
      this.camera.position.set(safeSpawn.x, EYE_HEIGHT, safeSpawn.z);
      this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
      this.exposureTime = 0;
      this.autopilotDwell = 0;
      this.autopilotElapsed = 0;
      this.autopilotFired = false;
      this.autopilotStuckTime = 0;
      this.forceResetInspect();

      this.reseedDustMotes(built);

      built.applyState(this.currentState);
      this.updateRoomDataset();
      // Mount all directly connected 1-hop neighbor rooms in live 3D space!
      this.syncNeighborsForActiveRoom();

      if (!this.contextLost) {
        if (!this.isSoftwareGl) {
          this.renderer.compile(this.scene, this.camera);
        }
        if (this.composer) {
          this.composer.render();
        } else {
          this.renderer.render(this.scene, this.camera);
        }
        this.container.dataset.webglState = 'ok';
      }
      this.callbacks.onLoadingChange?.(false, roomLabel, null);

      // Silent background prefetch of any adjacent cross-chapter level connected to this room
      const curLevel = getLevelIdForRoom(roomId);
      if (roomMeta) {
        for (const conn of roomMeta.connections) {
          const targetLevel = getLevelIdForRoom(conn.targetRoom);
          if (targetLevel !== curLevel) {
            prefetchLevel(targetLevel);
          }
        }
      }
    } catch (err) {
      if (this.disposed || seq !== this.loadSeq) return;
      const msg = err instanceof Error ? err.message : '場景資源載入失敗，請重試。';
      this.callbacks.onLoadingChange?.(true, roomLabel, msg);
    }
  }

  public syncState(nextState: GameState) {
    if (nextState.phase !== 'playing' || nextState.activeModal) {
      this.keys.clear();
      this.lookPointerId = null;
      this.wantsZoomMouse = false;
    }
    const prevPhase = this.currentState.phase;
    const roomChanged =
      this.pendingRoomId !== nextState.currentRoom &&
      this.activeRoom?.roomId !== nextState.currentRoom;
    this.currentState = nextState;

    if (roomChanged) {
      const viaOpening = this.activeRoom?.openings.find(
        (o) => o.targetRoom === nextState.currentRoom,
      );
      const promoted =
        prevPhase === 'playing' &&
        nextState.phase === 'playing' &&
        viaOpening &&
        this.neighborRooms.has(nextState.currentRoom)
          ? this.promoteNeighborRoom(nextState.currentRoom, viaOpening, true)
          : false;
      if (!promoted) {
        void this.loadRoom(nextState.currentRoom, nextState.entryPortalId);
      }
    } else if (this.activeRoom) {
      this.activeRoom.applyState(nextState);
      for (const mounted of this.neighborRooms.values()) {
        mounted.room.applyState(nextState);
      }
    }

    // Entering playing from title: snap cleanly to gameplay camera rig
    if (prevPhase === 'title' && nextState.phase === 'playing' && this.activeRoom) {
      const sp = this.activeRoom.defaultSpawn;
      const safeSp = ensureSafeSpawn(
        sp.x,
        sp.z,
        PLAYER_RADIUS,
        this.activeRoom.bounds,
        this.activeRoom.colliders,
      );
      this.playerPos.set(safeSp.x, EYE_HEIGHT, safeSp.z);
      this.yaw = sp.yaw;
      this.targetYaw = sp.yaw;
      this.pitch = -0.04;
      this.targetPitch = -0.04;
      this.camera.position.set(safeSp.x, EYE_HEIGHT, safeSp.z);
      this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
      this.keys.clear();
    }

    if (nextState.phase !== 'playing' || nextState.activeModal !== null) {
      this.keys.clear();
      this.virtualFwd = 0;
      this.virtualStrafe = 0;
      this.lookPointerId = null;
    }

    // Reset reported compass bearing on room jump or phase transition
    if (roomChanged || (prevPhase === 'title' && nextState.phase === 'playing')) {
      this.prevFrameYaw = this.yaw;
      this.prevFramePitch = this.pitch;
      const b = Math.round(yawToBearingDeg(this.yaw));
      this.lastReportedBearing = b;
      this.callbacks.onHeadingChange?.(b);
    }

    // Immediate snap when flashlight is dropped/lost; smooth ramp-up runs in step()
    const hasFlashlight = nextState.inventory.includes('flashlight');
    if (!hasFlashlight) {
      this.flashlightPower = 0;
      this.flashlight.intensity = 0;
      this.flashlightBounce.intensity = 0;
    }

    if (!roomChanged && this.activeRoom && !this.contextLost && prevPhase === 'title' && nextState.phase === 'playing') {
      if (this.composer) {
        this.composer.render();
      } else {
        this.renderer.render(this.scene, this.camera);
      }
    }
  }

  public setVirtualMove(forward: number, strafe: number) {
    this.virtualFwd = THREE.MathUtils.clamp(forward, -1, 1);
    this.virtualStrafe = THREE.MathUtils.clamp(strafe, -1, 1);
  }

  /**
   * Directs the 3D first-person autopilot to smoothly walk toward and look at `objectId`.
   * Pass `null` to stop autopilot steering immediately and return control to the player.
   */
  public setAutopilotTarget(objectId: string | null, speedMult = 1, forceRestart = false) {
    this.autopilotSpeedMult = Math.max(0.5, Math.min(6, speedMult));
    if (objectId === this.autopilotTargetId && !forceRestart) {
      return;
    }
    this.autopilotTargetId = objectId;
    this.autopilotDwell = 0;
    this.autopilotElapsed = 0;
    this.autopilotFired = false;
    this.autopilotStuckTime = 0;
    this.autopilotDodgeSign = 1;
  }

  public interactCenterTarget() {
    if (
      !this.activeRoom ||
      this.currentState.phase !== 'playing' ||
      this.currentState.activeModal ||
      this.inspectMode !== 'idle'
    ) {
      return;
    }
    const hit = this.raycastFromNdc(_rayOrigin.set(0, 0));
    if (!hit) return;
    if (hit.kind === 'inspect' && hit.inspect) {
      this.enterInspect(hit.inspect);
    } else {
      this.callbacks.onInteract(hit.objectId);
    }
  }

  /**
   * Triggers close-up detail inspection on the currently aimed target (for dual-mode or inspect_ props).
   */
  public inspectCenterTarget() {
    if (
      !this.activeRoom ||
      this.currentState.phase !== 'playing' ||
      this.currentState.activeModal ||
      this.inspectMode !== 'idle'
    ) {
      return;
    }
    const hit = this.raycastFromNdc(_rayOrigin.set(0, 0));
    if (hit?.inspect) {
      this.enterInspect(hit.inspect);
    }
  }

  /**
   * Smoothly enters close-up inspection mode from the camera's EXACT current pose.
   */
  public enterInspect(spec: InspectSpec) {
    if (this.inspectMode !== 'idle' || this.currentState.phase !== 'playing') return;

    this.keys.clear();
    this.virtualFwd = 0;
    this.virtualStrafe = 0;
    this.lookPointerId = null;
    this.lastHoverId = null;
    this.callbacks.onHoverChange(null);
    this.renderer.domElement.style.cursor = 'default';

    // Snapshot exact live camera pose before moving
    this.inspectSnapshot = {
      x: this.camera.position.x,
      y: this.camera.position.y,
      z: this.camera.position.z,
      yaw: this.yaw,
      pitch: this.pitch,
      fov: this.camera.fov,
    };
    this.inspectStartPos = [this.camera.position.x, this.camera.position.y, this.camera.position.z];
    // On narrow portrait viewports (mobile phones), step back gently along approach normal
    // (clamped within room bounds) so wide horizontal subjects (e.g. △ → □ → ○) stay 100% unclipped
    let endX = spec.cameraPos[0];
    let endY = spec.cameraPos[1];
    let endZ = spec.cameraPos[2];
    if (this.camera.aspect < 0.85 && this.activeRoom) {
      const pullScale = Math.min(1.9, 0.92 / Math.max(0.45, this.camera.aspect));
      const dx = endX - spec.target[0];
      const dy = endY - spec.target[1];
      const dz = endZ - spec.target[2];
      const b = this.activeRoom.bounds;
      const m = 0.28;
      endX = THREE.MathUtils.clamp(spec.target[0] + dx * pullScale, b.minX + m, b.maxX - m);
      endY = THREE.MathUtils.clamp(spec.target[1] + dy * pullScale, 0.32, 2.55);
      endZ = THREE.MathUtils.clamp(spec.target[2] + dz * pullScale, b.minZ + m, b.maxZ - m);
    }
    this.inspectEndPos = [endX, endY, endZ];
    this.inspectViaPos = computeApproachWaypoint(
      this.inspectStartPos,
      this.inspectEndPos,
      spec.target,
      spec.viaPos,
      spec.avoidOcclusion ?? true,
    );

    this.inspectStartQuat.copy(this.camera.quaternion);
    _fromVec.set(spec.cameraPos[0], spec.cameraPos[1], spec.cameraPos[2]);
    _toVec.set(spec.target[0], spec.target[1], spec.target[2]);
    _lookMat.lookAt(_fromVec, _toVec, _upVec);
    this.inspectTargetQuat.setFromRotationMatrix(_lookMat);

    this.inspectSpec = spec;
    this.inspectZoomOffset = 0;
    this.inspectMode = 'entering';
    this.inspectProgress = 0;
    this.callbacks.onInspectChange({ mode: 'entering', spec });
  }

  /**
   * Adjusts close-up inspect FOV offset for mobile pinch-zoom or desktop zoom controls.
   * Negative deltaFov zooms in; positive deltaFov zooms out.
   */
  public adjustInspectZoom(deltaFov: number) {
    if (this.inspectMode === 'idle') return;
    this.inspectZoomOffset = THREE.MathUtils.clamp(this.inspectZoomOffset + deltaFov, -18, 14);
  }

  public resetInspectZoom() {
    this.inspectZoomOffset = 0;
  }

  /**
   * Smoothly reverses camera back to the exact snapshotted pose over identical duration.
   */
  public exitInspect() {
    if (this.inspectMode === 'idle' || this.inspectMode === 'exiting' || !this.inspectSpec) return;
    this.inspectMode = 'exiting';
    this.callbacks.onInspectChange({ mode: 'exiting', spec: this.inspectSpec });
  }

  public isInspecting(): boolean {
    return this.inspectMode !== 'idle';
  }

  private forceResetInspect() {
    if (this.inspectMode === 'idle' && !this.inspectSpec) return;
    if (this.inspectSnapshot) {
      this.camera.fov = this.inspectSnapshot.fov;
      this.camera.updateProjectionMatrix();
    }
    this.inspectMode = 'idle';
    this.inspectProgress = 0;
    this.inspectZoomOffset = 0;
    this.inspectSpec = null;
    this.inspectSnapshot = null;
    this.inspectLight.intensity = 0;
    this.callbacks.onInspectChange(null);
  }

  private raycastFromNdc(ndc: THREE.Vector2): EngineHoverInfo | null {
    if (!this.activeRoom) return null;
    this.raycaster.setFromCamera(ndc, this.camera);
    this.raycaster.far = this.isCoarsePointer ? MAX_INTERACT_DIST + 0.55 : MAX_INTERACT_DIST;

    const meshes = this.activeRoom.interactables
      .filter((t) => {
        let curr: THREE.Object3D | null = t.mesh;
        while (curr) {
          if (!curr.visible) return false;
          curr = curr.parent;
        }
        return true;
      })
      .map((t) => t.mesh);

    const hits = this.raycaster.intersectObjects(meshes, true);
    if (hits.length === 0) return null;

    // Resolve unique candidate interactables and apply v7 Section 2.3 priority order
    // (main mechanism > stash container > pickup > inspect decor) when hits overlap closely
    const candidates: Array<{ info: EngineHoverInfo; priority: number }> = [];
    const seenIds = new Set<string>();
    const nearestDist = hits[0].distance;

    for (const h of hits) {
      if (h.distance > nearestDist + 0.52) break;
      let node: THREE.Object3D | null = h.object;
      while (node) {
        if (node.userData?.objectId) {
          const oid = node.userData.objectId as string;
          if (!seenIds.has(oid)) {
            seenIds.add(oid);
            const kind = (node.userData.kind as 'action' | 'inspect' | 'dual') || 'action';
            candidates.push({
              info: {
                objectId: oid,
                label: (node.userData.label as string) || '',
                distance: h.distance,
                kind,
                inspect: node.userData.inspect as InspectSpec | undefined,
              },
              priority: getInteractionPriority(oid, kind),
            });
          }
          break;
        }
        node = node.parent;
      }
    }

    if (candidates.length === 0) return null;
    candidates.sort((a, b) => {
      if (a.priority !== b.priority) return a.priority - b.priority;
      return a.info.distance - b.info.distance;
    });
    return candidates[0].info;
  }

  private handleResize = () => {
    if (this.disposed) return;
    const rect = this.container.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    const aspect = w / h;
    this.camera.aspect = aspect;
    const userFov = THREE.MathUtils.clamp(this.userSettings.fov || 64, 55, 85);
    const baseFov = aspect < 0.85 ? Math.max(72, userFov) : userFov;
    if (this.inspectSnapshot) {
      this.inspectSnapshot.fov = baseFov;
    }
    if (this.inspectMode === 'idle') {
      this.camera.fov = baseFov;
    }
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    if (this.composer) {
      this.composer.setSize(w, h);
    }
  };

  private onKeyDown = (e: KeyboardEvent) => {
    if (this.inputLocked || this.photoModeActive) return;
    if (e.target instanceof Element && e.target.closest('input, textarea, select')) return;
    if (this.currentState.phase !== 'playing' || this.currentState.activeModal) return;
    if (this.inspectMode !== 'idle') return;
    const code = e.code;
    if (
      code === 'KeyW' ||
      code === 'KeyA' ||
      code === 'KeyS' ||
      code === 'KeyD' ||
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight' ||
      code === 'KeyQ' ||
      code === 'KeyE' ||
      code === 'ShiftLeft' ||
      code === 'ShiftRight' ||
      code === 'KeyZ' ||
      code === 'ControlLeft' ||
      code === 'ControlRight'
    ) {
      this.keys.add(code);
    }
    if (code === 'KeyC' && !e.repeat) {
      this.crouchToggled = !this.crouchToggled;
    }
    if (code === 'KeyE' && !e.repeat) {
      this.interactCenterTarget();
    }
    if (code === 'KeyV' && !e.repeat) {
      this.inspectCenterTarget();
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private onBlur = () => {
    this.keys.clear();
    this.virtualFwd = 0;
    this.virtualStrafe = 0;
    this.lookPointerId = null;
    this.wantsZoomMouse = false;
  };

  private onContextMenu = (e: MouseEvent) => {
    if (!this.inputLocked && this.currentState.phase === 'playing' && !this.currentState.activeModal) {
      e.preventDefault();
    }
  };

  private onWheel = (e: WheelEvent) => {
    if (this.inspectMode === 'active') {
      e.preventDefault();
      this.adjustInspectZoom(e.deltaY > 0 ? 3.5 : -3.5);
    }
  };

  private onPointerDown = (e: PointerEvent) => {
    if (
      this.currentState.phase !== 'playing' ||
      this.currentState.activeModal ||
      this.inspectMode !== 'idle'
    ) {
      return;
    }
    if (e.pointerType === 'mouse' && e.button === 2) {
      this.wantsZoomMouse = true;
      return;
    }
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (this.lookPointerId !== null) return;
    this.lookPointerId = e.pointerId;
    this.lookPointerType = e.pointerType;
    this.dragMoved = false;
    this.dragStartX = e.clientX;
    this.dragStartY = e.clientY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
  };

  private onPointerMove = (e: PointerEvent) => {
    if (
      this.currentState.phase !== 'playing' ||
      this.currentState.activeModal ||
      this.inspectMode !== 'idle'
    ) {
      return;
    }

    if (this.lookPointerId !== null && e.pointerId === this.lookPointerId) {
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;

      const isTouch = this.lookPointerType === 'touch';
      const tapThreshold = isTouch ? 10 : 6;
      if (
        Math.abs(e.clientX - this.dragStartX) > tapThreshold ||
        Math.abs(e.clientY - this.dragStartY) > tapThreshold
      ) {
        this.dragMoved = true;
      }
      const sensMult = this.userSettings.lookSensitivity || 1;
      const yawSens = (isTouch ? 0.0056 : 0.0042) * sensMult;
      const pitchSens = (isTouch ? 0.0046 : 0.0036) * sensMult;
      this.targetYaw -= dx * yawSens;
      this.targetPitch = THREE.MathUtils.clamp(
        this.targetPitch - dy * pitchSens,
        -Math.PI * 0.38,
        Math.PI * 0.36,
      );
      return;
    }

    // Do not run hover raycasts for touch moves (touch relies on center crosshair & direct tap)
    if (e.pointerType === 'touch') return;

    // Throttled pointer hover raycast; same profile-driven budget as the center crosshair
    const now = performance.now();
    if (now - this.lastHoverRaycastMs < this.raycastIntervalMs) return;
    this.lastHoverRaycastMs = now;

    const rect = this.renderer.domElement.getBoundingClientRect();
    _clickNdc.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1,
    );
    const hit = this.raycastFromNdc(_clickNdc);
    const id = hit?.objectId ?? null;
    if (id !== this.lastHoverId) {
      this.lastHoverId = id;
      this.renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
      this.callbacks.onHoverChange(hit);
    }
  };

  private onPointerUp = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button === 2) {
      this.wantsZoomMouse = false;
      return;
    }
    if (this.lookPointerId === null || e.pointerId !== this.lookPointerId) return;
    this.lookPointerId = null;
    if (
      this.currentState.phase !== 'playing' ||
      this.currentState.activeModal ||
      this.inspectMode !== 'idle'
    ) {
      return;
    }

    // Short click/tap interacts with tapped 3D object directly (with generous touch cone + center-reticle fallback)
    if (!this.dragMoved) {
      const rect = this.renderer.domElement.getBoundingClientRect();
      const baseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const baseY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      _clickNdc.set(baseX, baseY);
      let hit = this.raycastFromNdc(_clickNdc);
      if (!hit && e.pointerType === 'touch') {
        const offsets = [
          [0.035, 0],
          [-0.035, 0],
          [0, 0.035],
          [0, -0.035],
        ];
        for (const [ox, oy] of offsets) {
          _clickNdc.set(baseX + ox, baseY + oy);
          hit = this.raycastFromNdc(_clickNdc);
          if (hit) break;
        }
      }
      if (!hit) {
        hit = this.raycastFromNdc(_rayOrigin.set(0, 0));
      }
      if (hit) {
        if (hit.kind === 'inspect' && hit.inspect) {
          this.enterInspect(hit.inspect);
        } else {
          this.callbacks.onInteract(hit.objectId);
        }
      }
    }
  };

  private onPointerCancel = (e: PointerEvent) => {
    if (this.lookPointerId === e.pointerId) {
      this.lookPointerId = null;
    }
  };

  private onContextLost = (e: Event) => {
    e.preventDefault();
    this.contextLost = true;
    this.container.dataset.webglState = 'lost';
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.frameId = 0;
    this.callbacks.onLoadingChange?.(true, '圖形環境暫時中斷，正在恢復渲染……', null);
  };

  private onContextRestored = () => {
    if (this.disposed) return;
    this.contextLost = false;
    this.container.dataset.webglState = 'restored';
    const profile = resolveGraphicsProfile({
      qualityTier: this.userSettings.qualityTier,
      isSoftwareGl: this.isSoftwareGl,
      isCoarsePointer: this.isCoarsePointer,
      devicePixelRatio: typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1,
    });
    this.isLowPowerMode = profile.isLowPower;
    this.raycastIntervalMs = profile.raycastIntervalMs;
    this.renderer.setPixelRatio(profile.pixelRatio);
    this.renderer.shadowMap.enabled = profile.enableShadows;
    this.renderer.shadowMap.needsUpdate = profile.enableShadows;
    this.dustEnabledByProfile = profile.enableDust;
    this.dustPoints.visible = profile.enableDust;
    this.rainLines.visible =
      this.currentAtmo.rainStreaks && this.userSettings.qualityTier !== 'low';

    try {
      if (this.scene.environment) {
        this.scene.environment.dispose();
      }
      const pmrem = new THREE.PMREMGenerator(this.renderer);
      this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      pmrem.dispose();
    } catch {
      // Proceed even if environment rebuild is unavailable
    }
    try {
      this.mats.refreshTextures();
    } catch {
      // Proceed even if texture flag refresh throws
    }
    try {
      if (this.composer) {
        this.composer.dispose();
        this.composer = null;
      }
      if (profile.enableBloom) {
        const rect = this.container.getBoundingClientRect();
        const w = Math.max(1, rect.width || window.innerWidth);
        const h = Math.max(1, rect.height || window.innerHeight);
        this.composer = new EffectComposer(this.renderer);
        this.composer.addPass(new RenderPass(this.scene, this.camera));
        this.composer.addPass(new UnrealBloomPass(new THREE.Vector2(w, h), 0.34, 0.45, 0.86));
        this.composer.addPass(new OutputPass());
      }
    } catch {
      this.composer = null;
    }
    this.handleResize();
    this.retryLoadCurrentRoom();
    if (!document.hidden && this.frameId === 0) {
      this.lastFrameTime = performance.now();
      this.tick();
    }
  };

  private onVisibilityChange = () => {
    this.onBlur();
    if (this.disposed) return;
    if (document.hidden) {
      cancelAnimationFrame(this.frameId);
      clearTimeout(this.frameId);
      this.frameId = 0;
    } else if (!this.contextLost && this.frameId === 0) {
      this.lastFrameTime = performance.now();
      this.tick();
    }
  };

  private bindEvents() {
    const dom = this.renderer.domElement;
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    document.addEventListener('visibilitychange', this.onVisibilityChange);
    dom.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerCancel);
    dom.addEventListener('webglcontextlost', this.onContextLost);
    dom.addEventListener('webglcontextrestored', this.onContextRestored);
    dom.addEventListener('contextmenu', this.onContextMenu);
    dom.addEventListener('wheel', this.onWheel, { passive: false });
  }

  private unbindEvents() {
    const dom = this.renderer.domElement;
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    dom.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerCancel);
    dom.removeEventListener('webglcontextlost', this.onContextLost);
    dom.removeEventListener('webglcontextrestored', this.onContextRestored);
    dom.removeEventListener('contextmenu', this.onContextMenu);
    dom.removeEventListener('wheel', this.onWheel);
  }

  private updateSimulation(dt: number, inspectDt: number) {
    if (!this.activeRoom) return;
    this.totalElapsed += dt;

    // Animate chapter-themed dust/mist motes + outdoor rain streaks in-place (zero allocation)
    const motionScale = resolveMotionScale(this.reducedMotion);
    const posArr = this.dustPositions;
    const velArr = this.dustVelocities;
    const b = this.activeRoom.bounds;
    const atmo = this.currentAtmo;
    for (let i = 0; i < posArr.length; i += 3) {
      posArr[i] += velArr[i] * dt * motionScale;
      posArr[i + 1] += velArr[i + 1] * dt * motionScale;
      posArr[i + 2] += velArr[i + 2] * dt * motionScale;
      if (posArr[i] < b.minX) posArr[i] = b.maxX;
      else if (posArr[i] > b.maxX) posArr[i] = b.minX;
      if (posArr[i + 1] < atmo.minY) posArr[i + 1] = atmo.maxY;
      else if (posArr[i + 1] > atmo.maxY) posArr[i + 1] = atmo.minY;
      if (posArr[i + 2] < b.minZ) posArr[i + 2] = b.maxZ;
      else if (posArr[i + 2] > b.maxZ) posArr[i + 2] = b.minZ;
    }
    (this.dustPoints.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;

    if (this.rainLines.visible) {
      const rArr = this.rainPositions;
      const rSpeeds = this.rainSpeeds;
      const rCount = rSpeeds.length;
      const minX = b.minX - 2.0;
      const maxX = b.maxX + 2.0;
      const minZ = b.minZ - 2.0;
      const maxZ = b.maxZ + 2.0;
      const wx = atmo.rainWindX * dt * motionScale;
      const wz = atmo.rainWindZ * dt * motionScale;
      const tailDx = -atmo.rainWindX * 0.042;
      const tailDz = -atmo.rainWindZ * 0.042;

      for (let i = 0; i < rCount; i++) {
        const idx = i * 6;
        const dy = -atmo.rainSpeed * rSpeeds[i] * dt * motionScale;
        let x = rArr[idx] + wx;
        let y = rArr[idx + 1] + dy;
        let z = rArr[idx + 2] + wz;
        if (y < 0.05) {
          y = 5.4 + (i % 5) * 0.25;
          x = minX + ((x - minX + 1.73 * (i + 1)) % Math.max(1, maxX - minX));
          z = minZ + ((z - minZ + 2.17 * (i + 1)) % Math.max(1, maxZ - minZ));
        }
        if (x < minX) x = maxX;
        else if (x > maxX) x = minX;
        if (z < minZ) z = maxZ;
        else if (z > maxZ) z = minZ;
        const streakLen = 0.24 + (i % 4) * 0.04;
        rArr[idx] = x;
        rArr[idx + 1] = y;
        rArr[idx + 2] = z;
        rArr[idx + 3] = x + tailDx;
        rArr[idx + 4] = y + streakLen;
        rArr[idx + 5] = z + tailDz;
      }
      (this.rainLines.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    }

    // Title screen: live world camera tour inside room_01_cell
    if (this.currentState.phase === 'title') {
      const t = this.totalElapsed * 0.22;
      this.camera.position.set(
        -0.55 + Math.sin(t) * 0.45,
        1.52 + Math.sin(t * 0.7) * 0.08,
        1.15 + Math.cos(t * 0.6) * 0.25,
      );
      _lookTarget.set(0.55, 1.15, -1.25);
      this.camera.lookAt(_lookTarget);
      this.activeRoom.update(dt, this.totalElapsed, this.currentState, this.playerPos);
      return;
    }

    // Pause / Gameover freeze
    if (this.currentState.phase !== 'playing') {
      return;
    }

    // Track gameplay clock at 1Hz callback
    this.secondAccum += dt;
    if (this.secondAccum >= 1.0) {
      const whole = Math.floor(this.secondAccum);
      this.secondAccum -= whole;
      this.callbacks.onTickSecond(whole);
    }

    // --- Close-Up Inspection Mode Camera Glide (v3 spec 0.10) ---
    if (this.inspectMode !== 'idle' && this.inspectSpec && this.inspectSnapshot) {
      const prevMode = this.inspectMode;
      const step = advanceInspectTransition(
        this.inspectMode,
        this.inspectProgress,
        inspectDt,
        INSPECT_DURATION_SEC,
      );
      this.inspectMode = step.mode;
      this.inspectProgress = step.progress;

      if (this.inspectMode === 'idle') {
        // Restored cleanly back to exact pre-inspect pose!
        const snap = this.inspectSnapshot;
        this.camera.position.set(snap.x, snap.y, snap.z);
        this.yaw = snap.yaw;
        this.targetYaw = snap.yaw;
        this.pitch = snap.pitch;
        this.targetPitch = snap.pitch;
        this.camera.rotation.set(snap.pitch, snap.yaw, 0, 'YXZ');
        this.camera.fov = snap.fov;
        this.camera.updateProjectionMatrix();
        this.inspectLight.intensity = 0;
        this.inspectSpec = null;
        this.inspectSnapshot = null;
        this.callbacks.onInspectChange(null);
      } else {
        const w = computeInspectWeights(this.inspectProgress);
        const pos = evalQuadraticBezier(
          this.inspectStartPos,
          this.inspectViaPos,
          this.inspectEndPos,
          w.posT,
        );
        this.camera.position.set(pos[0], pos[1], pos[2]);
        this.inspectCurQuat.slerpQuaternions(
          this.inspectStartQuat,
          this.inspectTargetQuat,
          w.rotT,
        );
        this.camera.quaternion.copy(this.inspectCurQuat);

        const baseTargetFov = THREE.MathUtils.clamp(
          (this.inspectSpec.fov ?? 46) + this.inspectZoomOffset,
          24,
          72,
        );
        const targetFov =
          this.camera.aspect < 0.85
            ? Math.min(84, baseTargetFov * (0.85 / Math.max(0.46, this.camera.aspect)))
            : baseTargetFov;
        this.camera.fov = THREE.MathUtils.lerp(this.inspectSnapshot.fov, targetFov, w.fovT);
        this.camera.updateProjectionMatrix();
        this.inspectLight.intensity = w.lightT * 0.95;

        if (prevMode !== this.inspectMode) {
          this.callbacks.onInspectChange({ mode: this.inspectMode, spec: this.inspectSpec });
        }
      }

      // Keep ambient room & mounted neighbor animations alive without interrupting inspect
      this.activeRoom.update(dt, this.totalElapsed, this.currentState, this.playerPos);
      for (const mounted of this.neighborRooms.values()) {
        mounted.room.update(dt, this.totalElapsed, this.currentState, _farPlayerPos);
      }
      return;
    }

    // Smoothly blend scene background and exponential fog across seamless room transitions
    const envK = 1 - Math.exp(-3.5 * dt);
    if (this.scene.background instanceof THREE.Color) {
      this.scene.background.lerp(this.targetBgColor, envK);
    }
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.lerp(this.targetFogColor, envK);
      this.scene.fog.density += (this.targetFogDensity - this.scene.fog.density) * envK;
    }

    // Keyboard turning (ArrowLeft / ArrowRight / Q)
    if (!this.currentState.activeModal) {
      if (this.keys.has('ArrowLeft') || this.keys.has('KeyQ')) {
        this.targetYaw += TURN_SPEED * dt;
      }
      if (this.keys.has('ArrowRight')) {
        this.targetYaw -= TURN_SPEED * dt;
      }
    }

    // Exponentially damped look rotation
    const rotK = 1 - Math.exp(-16 * dt);
    this.yaw += (this.targetYaw - this.yaw) * rotK;
    this.pitch += (this.targetPitch - this.pitch) * rotK;

    // Movement (disabled while hiding inside closet or modal open)
    let moveFwd = 0;
    let moveStrafe = 0;
    if (!this.currentState.activeModal && !this.currentState.isHidingInCloset) {
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) moveFwd += 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) moveFwd -= 1;
      if (this.keys.has('KeyD')) moveStrafe += 1;
      if (this.keys.has('KeyA')) moveStrafe -= 1;
      moveFwd += this.virtualFwd;
      moveStrafe += this.virtualStrafe;
    }

    // v1.1.0 Crouch, Sprint, Stamina & Optical Focus Zoom step
    const canAct =
      this.currentState.phase === 'playing' &&
      !this.currentState.activeModal &&
      !this.currentState.isHidingInCloset;
    const baseFov =
      this.camera.aspect < 0.85
        ? Math.max(72, THREE.MathUtils.clamp(this.userSettings.fov || 64, 55, 85))
        : THREE.MathUtils.clamp(this.userSettings.fov || 64, 55, 85);
    const wantsCrouch =
      this.crouchToggled || this.keys.has('ControlLeft') || this.keys.has('ControlRight');
    const wantsSprint = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
    const wantsZoom = this.keys.has('KeyZ') || this.wantsZoomMouse;
    const isMovingInput = moveFwd !== 0 || moveStrafe !== 0;

    this.posture = stepPlayerPosture(this.posture, {
      dt,
      wantsCrouch,
      wantsSprint,
      wantsZoom,
      isMoving: isMovingInput,
      canAct,
      baseFov,
      difficulty: this.userSettings.difficulty ?? 'standard',
    });

    const desiredFov =
      this.photoModeActive && this.photoFovOverride !== null
        ? this.photoFovOverride
        : THREE.MathUtils.clamp(baseFov + this.posture.fovDelta, 32, 94);
    if (Math.abs(this.camera.fov - desiredFov) > 0.04) {
      this.camera.fov += (desiredFov - this.camera.fov) * (1 - Math.exp(-12 * dt));
      this.camera.updateProjectionMatrix();
    }

    const postureKey = `${this.posture.crouching ? 1 : 0}|${this.posture.sprinting ? 1 : 0}|${this.posture.zooming ? 1 : 0}|${Math.round(this.posture.stamina * 20)}|${this.posture.exhausted ? 1 : 0}`;
    if (postureKey !== this.lastReportedPostureKey) {
      this.lastReportedPostureKey = postureKey;
      this.callbacks.onPostureChange?.({
        crouching: this.posture.crouching,
        sprinting: this.posture.sprinting,
        zooming: this.posture.zooming,
        stamina: this.posture.stamina,
        exhausted: this.posture.exhausted,
      });
    }

    if (this.pulseState.active || this.pulseState.cooldownRemaining > 0 || this.pulseState.highlightRemaining > 0) {
      this.pulseState = stepForensicPulse(
        this.pulseState,
        dt,
        this.userSettings.difficulty ?? 'standard',
      );
      if (this.pulseState.active) {
        this.pulseRingMesh.visible = true;
        this.pulseRingMesh.scale.set(this.pulseState.radius, this.pulseState.radius, 1);
        this.pulseRingMat.opacity = this.pulseState.opacity;
      } else {
        this.pulseRingMesh.visible = false;
      }
      const pulseKey = `${this.pulseState.active ? 1 : 0}|${Math.ceil(this.pulseState.cooldownRemaining * 2)}`;
      if (pulseKey !== this.lastReportedPulseKey) {
        this.lastReportedPulseKey = pulseKey;
        this.callbacks.onPulseChange?.({
          active: this.pulseState.active,
          cooldownRemaining: this.pulseState.cooldownRemaining,
          cooldownTotal: this.pulseState.cooldownTotal,
        });
      }
    }

    if (moveFwd !== 0 || moveStrafe !== 0) {
      const len = Math.hypot(moveFwd, moveStrafe);
      if (len > 1) {
        moveFwd /= len;
        moveStrafe /= len;
      }

      _forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
      _right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));

      const moveSpeed = WALK_SPEED * this.posture.speedMult;
      const dx = (_forward.x * moveFwd + _right.x * moveStrafe) * moveSpeed * dt;
      const dz = (_forward.z * moveFwd + _right.z * moveStrafe) * moveSpeed * dt;

      const resolved = resolveConnectedMovement(
        this.playerPos.x,
        this.playerPos.z,
        dx,
        dz,
        PLAYER_RADIUS,
        this.activeRoom.bounds,
        this.activeRoom.colliders,
        this.activeRoom.openings,
        this.currentState,
      );

      const movedDist = Math.hypot(resolved.x - this.playerPos.x, resolved.z - this.playerPos.z);
      this.playerPos.x = resolved.x;
      this.playerPos.z = resolved.z;
      this.walkDistance += movedDist;

      // Distance-synced surface-aware footstep audio
      const cycle = Math.floor(this.walkDistance / 1.15);
      if (cycle > this.lastStepCycle) {
        this.lastStepCycle = cycle;
        this.callbacks.onStepSound(this.activeRoom.roomId);
      }

      // Check seamless physical walk-through across any open doorway into its mounted 3D neighbor
      const crossed = detectCrossedOpening(
        this.playerPos.x,
        this.playerPos.z,
        this.activeRoom.openings,
        this.currentState,
      );
      if (crossed) {
        const fromRoom = this.activeRoom.roomId;
        const promoted = this.promoteNeighborRoom(crossed.targetRoom, crossed, false);
        if (promoted || crossed.isLevelExit) {
          this.callbacks.onSeamlessRoomTransition?.(
            crossed.targetRoom,
            crossed.targetPortalId,
            Boolean(crossed.isLevelExit),
            fromRoom,
          );
        }
      }
    } else if (
      this.autopilotTargetId &&
      !this.autopilotFired &&
      !this.currentState.activeModal &&
      !this.currentState.isHidingInCloset &&
      this.lookPointerId === null
    ) {
      // Smooth 3D Autopilot camera aiming + obstacle-dodging movement
      const speed = this.autopilotSpeedMult;
      this.autopilotElapsed += dt;
      const target = this.activeRoom.interactables.find(
        (t) => t.objectId === this.autopilotTargetId,
      );

      if (!target) {
        if (this.autopilotElapsed >= 0.45 / speed) {
          this.autopilotFired = true;
          this.callbacks.onAutopilotArrived?.(this.autopilotTargetId);
        }
      } else {
        target.mesh.updateWorldMatrix(true, false);
        _autoBox.setFromObject(target.mesh);
        if (!_autoBox.isEmpty()) {
          _autoBox.getCenter(_autoTargetPos);
        } else {
          target.mesh.getWorldPosition(_autoTargetPos);
        }

        const dx = _autoTargetPos.x - this.playerPos.x;
        const dz = _autoTargetPos.z - this.playerPos.z;
        const horizDist = Math.hypot(dx, dz);

        // Smooth shortest-arc yaw and pitch aiming
        const desiredYaw = Math.atan2(-dx, -dz);
        const yawDiff = Math.atan2(
          Math.sin(desiredYaw - this.targetYaw),
          Math.cos(desiredYaw - this.targetYaw),
        );
        const maxTurn = 3.1 * Math.min(2.6, 0.75 + 0.45 * speed) * dt;
        this.targetYaw += THREE.MathUtils.clamp(yawDiff, -maxTurn, maxTurn);

        const desiredPitch = THREE.MathUtils.clamp(
          Math.atan2(_autoTargetPos.y - EYE_HEIGHT, Math.max(0.42, horizDist)),
          -0.58,
          0.42,
        );
        this.targetPitch +=
          (desiredPitch - this.targetPitch) * (1 - Math.exp(-9 * Math.min(2.4, speed) * dt));

        const isDoorOrPortal =
          this.autopilotTargetId.startsWith('portal__') ||
          this.autopilotTargetId.includes('door') ||
          this.autopilotTargetId.includes('gate') ||
          this.autopilotTargetId === 'fence';
        const reachDist = isDoorOrPortal ? 1.65 : 1.48;

        if (horizDist > reachDist) {
          const walkMult = Math.min(2.35, 0.8 + 0.42 * speed);
          const stepDist = WALK_SPEED * walkMult * dt;
          let dirX = dx / Math.max(0.001, horizDist);
          let dirZ = dz / Math.max(0.001, horizDist);

          // Gentle tangential slide around beds/desks/crates if blocked
          if (this.autopilotStuckTime > 0.22) {
            const perpX = -dirZ * this.autopilotDodgeSign;
            const perpZ = dirX * this.autopilotDodgeSign;
            dirX = dirX * 0.45 + perpX * 0.89;
            dirZ = dirZ * 0.45 + perpZ * 0.89;
          }

          const resolved = resolvePlayerMovement(
            this.playerPos.x,
            this.playerPos.z,
            dirX * stepDist,
            dirZ * stepDist,
            PLAYER_RADIUS,
            this.activeRoom.bounds,
            this.activeRoom.colliders,
          );
          const movedDist = Math.hypot(
            resolved.x - this.playerPos.x,
            resolved.z - this.playerPos.z,
          );
          this.playerPos.x = resolved.x;
          this.playerPos.z = resolved.z;
          this.walkDistance += movedDist;

          if (movedDist < stepDist * 0.25) {
            this.autopilotStuckTime += dt;
            if (this.autopilotStuckTime > 0.9) {
              this.autopilotDodgeSign *= -1;
              this.autopilotStuckTime = 0.25;
            }
          } else {
            this.autopilotStuckTime = Math.max(0, this.autopilotStuckTime - dt * 2);
          }

          const cycle = Math.floor(this.walkDistance / 1.15);
          if (cycle > this.lastStepCycle) {
            this.lastStepCycle = cycle;
            this.callbacks.onStepSound(this.activeRoom.roomId);
          }
        }

        const withinReach = horizDist <= reachDist + 0.12 && Math.abs(yawDiff) < 0.3;
        const timedOutInSight =
          horizDist <= MAX_INTERACT_DIST && this.autopilotElapsed >= 1.9 / speed;
        const hardTimeout = this.autopilotElapsed >= 3.1 / speed;

        if (withinReach || timedOutInSight || hardTimeout) {
          if (this.lastHoverId !== target.objectId) {
            this.lastHoverId = target.objectId;
            this.callbacks.onHoverChange({
              objectId: target.objectId,
              label: target.label,
              distance: horizDist,
              kind: target.kind || 'action',
              inspect: target.inspect,
            });
          }
          this.autopilotDwell += dt;
          const dwellGoal = Math.max(0.14, 0.36 / speed);
          if (this.autopilotDwell >= dwellGoal) {
            this.autopilotFired = true;
            this.callbacks.onAutopilotArrived?.(this.autopilotTargetId);
          }
        }
      }
    }

    // Smooth damped walking blend & strafe banking for grounded first-person feel
    const isActuallyMoving =
      (moveFwd !== 0 || moveStrafe !== 0) &&
      !this.currentState.activeModal &&
      !this.currentState.isHidingInCloset;
    const blendK = 1 - Math.exp(-9.5 * dt);
    this.moveBlend += ((isActuallyMoving ? 1 : 0) - this.moveBlend) * blendK;
    this.strafeBlend += ((isActuallyMoving ? moveStrafe : 0) - this.strafeBlend) * blendK;

    const camMotion = computeFpsCameraMotion({
      walkDistance: this.walkDistance,
      elapsedSec: this.totalElapsed,
      moveBlend: this.moveBlend,
      strafeBlend: this.strafeBlend,
      isHiding: this.currentState.isHidingInCloset,
      reducedMotion: this.reducedMotion || !this.userSettings.headBobEnabled,
    });

    if (this.currentState.isHidingInCloset) {
      // Gently tuck camera inside closet corner in Room 2
      this.camera.position.lerp(_lookTarget.set(-1.12, EYE_HEIGHT - 0.18, 0.4), 1 - Math.exp(-8 * dt));
    } else {
      const swayCos = Math.cos(this.yaw);
      const swaySin = Math.sin(this.yaw);
      this.camera.position.set(
        this.playerPos.x + swayCos * camMotion.swayLateral,
        this.posture.eyeHeight + camMotion.bobY,
        this.playerPos.z - swaySin * camMotion.swayLateral,
      );
    }
    this.camera.rotation.set(this.pitch, this.yaw, camMotion.rollZ, 'YXZ');

    // Handheld 1984 steel torch inertia, incandescent ramp-up & subtle close-range bounce fill
    const yawDelta = this.yaw - this.prevFrameYaw;
    const pitchDelta = this.pitch - this.prevFramePitch;
    this.prevFrameYaw = this.yaw;
    this.prevFramePitch = this.pitch;

    const torchActive =
      this.currentState.inventory.includes('flashlight') && this.currentState.flashlightOn;
    const torch = computeFlashlightFrame({
      active: torchActive,
      currentPower: this.flashlightPower,
      currentLagX: this.flashlightLagX,
      currentLagY: this.flashlightLagY,
      yawDelta,
      pitchDelta,
      dt,
      elapsedSec: this.totalElapsed,
      walkDistance: this.walkDistance,
      moveBlend: this.moveBlend,
      reducedMotion: this.reducedMotion,
    });
    this.flashlightPower = torch.nextPower;
    this.flashlightLagX = torch.nextLagX;
    this.flashlightLagY = torch.nextLagY;
    const beamPreset = FLASHLIGHT_BEAM_PRESETS[this.flashlightMode] ?? FLASHLIGHT_BEAM_PRESETS.warm;
    this.flashlight.intensity = torch.intensity * beamPreset.intensityMult;
    this.flashlightBounce.intensity = torch.bounceIntensity * beamPreset.intensityMult;
    // v1.3.0: Modulate 365nm UV-reactive forensic wall ciphers smoothly
    const uvActive = this.flashlightMode === 'uv' && this.flashlightPower > 0.15;
    if (this.activeRoom?.group) {
      const pulse = 0.88 + 0.12 * Math.sin(this.totalElapsed * 3.2);
      this.activeRoom.group.traverse((obj) => {
        if (obj.userData?.uvReactive && obj instanceof THREE.Mesh) {
          const mat = obj.material as THREE.MeshBasicMaterial;
          const baseOp = typeof obj.userData.uvBaseOpacity === 'number' ? obj.userData.uvBaseOpacity : 0.025;
          const activeOp = typeof obj.userData.uvActiveOpacity === 'number' ? obj.userData.uvActiveOpacity : 0.92;
          const targetOp = uvActive ? activeOp * pulse : baseOp;
          mat.opacity += (targetOp - mat.opacity) * Math.min(1, dt * 8);
        }
      });
    }
    this.fpsAccumTime += dt;
    this.fpsAccumFrames += 1;
    if (this.fpsAccumTime >= 0.45) {
      this.smoothedFps = Math.min(144, Math.max(1, this.fpsAccumFrames / this.fpsAccumTime));
      this.fpsAccumTime = 0;
      this.fpsAccumFrames = 0;
    }
    this.flashlight.position.set(torch.originX, torch.originY, torch.originZ);
    this.flashlightTarget.position.set(torch.targetX, torch.targetY, torch.targetZ);

    const hasTorch = this.currentState.inventory.includes('flashlight');
    const showViewmodel = hasTorch && !this.photoModeActive && !this.currentState.isHidingInCloset && this.inspectMode === 'idle';
    this.flashlightViewmodel.root.visible = showViewmodel;
    if (showViewmodel) {
      const bobOffset = Math.sin(this.walkDistance * 2.9) * 0.008 * this.moveBlend;
      const crouchDip = this.posture.crouchBlend * 0.024;
      this.flashlightViewmodel.root.position.set(
        0.23 + this.flashlightLagX * 0.32,
        -0.215 - crouchDip + bobOffset + this.flashlightLagY * 0.28,
        -0.33,
      );
      this.flashlightViewmodel.root.rotation.set(
        0.05 + this.flashlightLagY * 0.65,
        -0.09 + this.flashlightLagX * 0.65,
        0.04,
      );
      this.flashlightViewmodel.lensMat.emissiveIntensity = this.flashlightPower * 2.2;
      this.flashlightViewmodel.haloMat.opacity = this.flashlightPower * 0.24;
    }

    // Throttled compass heading callback (fires only when bearing shifts >= 2 deg)
    const bearingDeg = yawToBearingDeg(this.yaw);
    if (
      this.lastReportedBearing < 0 ||
      Math.abs(shortestAngleDeltaDeg(this.lastReportedBearing, bearingDeg)) >= 2
    ) {
      this.lastReportedBearing = Math.round(bearingDeg) % 360;
      this.callbacks.onHeadingChange?.(this.lastReportedBearing);
    }

    // Room animations, live neighbor visuals & spotlight/patrol hazard check
    const hazard = this.activeRoom.update(dt, this.totalElapsed, this.currentState, this.playerPos);
    for (const mounted of this.neighborRooms.values()) {
      mounted.room.update(dt, this.totalElapsed, this.currentState, _farPlayerPos);
    }
    if (hazard.inDanger && !this.photoModeActive) {
      const diffMult = DIFFICULTY_TUNING[this.userSettings.difficulty ?? 'standard'].exposureRateMult;
      this.exposureTime += dt * diffMult;
      const ratio = Math.min(1, this.exposureTime / 1.8);
      if (Math.abs(ratio - this.lastReportedRatio) > 0.06 || !this.lastReportedDanger) {
        this.lastReportedDanger = true;
        this.lastReportedRatio = ratio;
        this.callbacks.onDangerState(true, hazard.dangerLabel, ratio);
      }
      if (this.exposureTime >= 1.8) {
        this.exposureTime = 0;
        this.lastReportedDanger = false;
        this.lastReportedRatio = 0;
        if (hazard.resetPos) {
          const safeReset = ensureSafeSpawn(
            hazard.resetPos[0],
            hazard.resetPos[1],
            PLAYER_RADIUS,
            this.activeRoom.bounds,
            this.activeRoom.colliders,
          );
          this.playerPos.set(safeReset.x, EYE_HEIGHT, safeReset.z);
        }
        this.callbacks.onDangerState(false, '', 0);
        this.callbacks.onCaughtByLight(this.activeRoom.roomId);
      }
    } else if (this.exposureTime > 0 || this.lastReportedDanger) {
      this.exposureTime = Math.max(0, this.exposureTime - dt * 1.4);
      const ratio = this.exposureTime / 1.8;
      if (ratio <= 0.01) {
        this.lastReportedDanger = false;
        this.lastReportedRatio = 0;
        this.callbacks.onDangerState(false, '', 0);
      } else if (Math.abs(ratio - this.lastReportedRatio) > 0.08) {
        this.lastReportedRatio = ratio;
        this.callbacks.onDangerState(true, '', ratio);
      }
    }

    // Center crosshair raycast check (~9Hz desktop, ~6.5Hz low-power/mobile) when not dragging
    const now = performance.now();
    if (
      this.lookPointerId === null &&
      !this.currentState.activeModal &&
      now - this.lastRaycastMs > this.raycastIntervalMs
    ) {
      this.lastRaycastMs = now;
      const centerHit = this.raycastFromNdc(_rayOrigin.set(0, 0));
      const id = centerHit?.objectId ?? null;
      if (centerHit) {
        this.hoverKind = centerHit.kind;
      }
      if (id !== this.lastHoverId) {
        this.lastHoverId = id;
        this.callbacks.onHoverChange(centerHit);
      }
    }

    // Update diegetic 3D brass corner-bracket reticle around aimed interactive target
    let reticleVisible = false;
    if (
      this.lastHoverId &&
      !this.currentState.activeModal &&
      !this.currentState.isHidingInCloset &&
      this.inspectMode === 'idle'
    ) {
      const target = this.activeRoom.interactables.find(
        (it) => it.objectId === this.lastHoverId && it.mesh.visible,
      );
      if (target) {
        target.mesh.updateWorldMatrix(true, false);
        _hoverBox.setFromObject(target.mesh);
        if (!_hoverBox.isEmpty()) {
          _hoverBox.getCenter(_hoverCenter);
          _hoverBox.getSize(_hoverSize);
          const maxDim = Math.max(_hoverSize.x, _hoverSize.y, _hoverSize.z);
          if (Number.isFinite(maxDim) && maxDim > 0.03 && maxDim < 4.4) {
            const pulse = computeHoverReticlePulse(this.totalElapsed, this.reducedMotion);
            const pad = 0.04;
            this.hoverReticle.position.copy(_hoverCenter);
            this.hoverReticle.scale.set(
              (_hoverSize.x + pad) * pulse.scaleBoost,
              (_hoverSize.y + pad) * pulse.scaleBoost,
              (_hoverSize.z + pad) * pulse.scaleBoost,
            );
            const rMat = this.hoverReticle.material as THREE.LineBasicMaterial;
            rMat.color.setHex(this.hoverKind === 'inspect' ? 0x9ac6e4 : 0xe5bd6a);
            rMat.opacity = pulse.opacity;
            this.hoverReticle.visible = true;

            this.hoverGlintLight.position.set(
              _hoverCenter.x + (this.playerPos.x - _hoverCenter.x) * 0.28,
              _hoverCenter.y + 0.14,
              _hoverCenter.z + (this.playerPos.z - _hoverCenter.z) * 0.28,
            );
            this.hoverGlintLight.color.setHex(
              this.hoverKind === 'inspect' ? 0xcfe8ff : 0xffe0a2,
            );
            this.hoverGlintLight.intensity +=
              (pulse.lightIntensity - this.hoverGlintLight.intensity) * (1 - Math.exp(-10 * dt));
            reticleVisible = true;
          }
        }
      }
    }
    if (!reticleVisible) {
      this.hoverReticle.visible = false;
      this.hoverGlintLight.intensity += (0 - this.hoverGlintLight.intensity) * (1 - Math.exp(-12 * dt));
    }
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (status === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = () => {
    if (this.disposed || this.contextLost) return;
    if (typeof document !== 'undefined' && document.hidden) {
      this.frameId = 0;
      return;
    }
    const now = performance.now();
    const rawDt = (now - this.lastFrameTime) / 1000;
    this.lastFrameTime = now;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
    const inspectDt = Math.min(Math.max(rawDt, 0.001), 0.22);

    this.updateSimulation(dt, inspectDt);
    if (this.composer) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }

    const isObscuredOverlay =
      this.currentState.phase === 'paused' ||
      this.currentState.phase === 'gameover' ||
      this.currentState.activeModal !== null;

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else if (this.isLowPowerMode && isObscuredOverlay) {
      // Conserve mobile/low-end GPU while a full-screen dialog or pause screen is open
      this.frameId = window.setTimeout(() => {
        if (!this.disposed) this.frameId = requestAnimationFrame(this.tick);
      }, 100);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.resizeObserver.disconnect();
    this.unbindEvents();

    this.clearNeighbors();
    if (this.activeRoom) {
      this.scene.remove(this.activeRoom.group);
      this.activeRoom.dispose();
      this.activeRoom = null;
    }
    this.dustPoints.geometry.dispose();
    (this.dustPoints.material as THREE.Material).dispose();
    this.rainLines.geometry.dispose();
    (this.rainLines.material as THREE.Material).dispose();
    this.hoverReticle.geometry.dispose();
    (this.hoverReticle.material as THREE.Material).dispose();
    this.flashlightViewmodel.dispose();
    this.pulseRingMesh.geometry.dispose();
    this.pulseRingMat.dispose();
    this.mats.dispose();
    if (this.scene.environment) {
      this.scene.environment.dispose();
    }
    if (this.composer) {
      this.composer.dispose();
      this.composer = null;
    }
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
