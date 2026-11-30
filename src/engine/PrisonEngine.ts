import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createMaterialLibrary, MaterialLibrary } from './materials';
import { BuiltRoom } from './rooms/types';
import { getLevelIdForRoom, loadRoomForLevel, prefetchLevel } from './levels';
import { CAMPAIGN_ROOMS, getLevelMeta } from '../game/campaignData';
import { GameState, RoomId } from '../game/types';
import { DEFAULT_USER_SETTINGS, UserSettings } from '../game/settings';
import { resolvePlayerMovement } from '../game/collision';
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

const EYE_HEIGHT = 1.62; // 1.7m player eye height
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
  private exposureTime = 0;
  private lastReportedDanger = false;
  private lastReportedRatio = 0;

  // Flashlight & gentle close-up inspect fill light attached to camera
  private flashlight: THREE.SpotLight;
  private flashlightTarget: THREE.Object3D;
  private inspectLight: THREE.PointLight;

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

  // Pooled dust motes
  private dustPoints: THREE.Points;
  private dustPositions: Float32Array;
  private dustVelocities: Float32Array;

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

  // Loop & lifecycle
  private frameId = 0;
  private disposed = false;
  private lastFrameTime = performance.now();
  private totalElapsed = 0;
  private secondAccum = 0;
  private resizeObserver: ResizeObserver;

  constructor(
    container: HTMLElement,
    initialState: GameState,
    callbacks: EngineCallbacks,
  ) {
    this.container = container;
    this.currentState = initialState;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareGl();
    this.isCoarsePointer =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: coarse)').matches;

    // Renderer configured per Three.js studio PBR & software-WebGL standards
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const rect = container.getBoundingClientRect();
    const initW = Math.max(1, rect.width || window.innerWidth);
    const initH = Math.max(1, rect.height || window.innerHeight);
    this.renderer.setSize(initW, initH);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.touchAction = 'none';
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

    // Subtle filmic bloom post-processing on real GPUs (bypassed cleanly on Software WebGL for responsive verification)
    if (!this.isSoftwareGl) {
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

    // Handheld warm flashlight (toggled by player once picked up in Room 3)
    this.flashlight = new THREE.SpotLight(0xffe1a8, 0, 12, Math.PI / 5.2, 0.55, 2.0);
    this.flashlightTarget = new THREE.Object3D();
    this.flashlightTarget.position.set(0, 0, -2);
    this.camera.add(this.flashlight);
    this.camera.add(this.flashlightTarget);
    this.flashlight.target = this.flashlightTarget;

    // Subtle short-range close-up inspection light (only ramps up during inspect mode)
    this.inspectLight = new THREE.PointLight(0xfff1d6, 0, 2.6, 2.0);
    this.inspectLight.position.set(0.06, 0.08, 0.05);
    this.camera.add(this.inspectLight);

    // Shared procedural PBR material library
    this.mats = createMaterialLibrary(this.renderer);

    // Pooled atmospheric dust motes drifting through volumetric shafts (zero per-frame allocation)
    const dustCount = 88;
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
      size: 0.028,
      color: 0xe8e4d0,
      map: this.mats.dustMoteTexture,
      transparent: true,
      opacity: 0.32,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });
    this.dustPoints = new THREE.Points(dustGeo, dustMat);
    this.dustPoints.name = 'static_dust_motes';
    this.scene.add(this.dustPoints);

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

    const wantLow =
      this.isSoftwareGl ||
      settings.qualityTier === 'low' ||
      (settings.qualityTier === 'auto' && this.isCoarsePointer);

    const maxDpr = wantLow ? 1.15 : Math.min(window.devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : maxDpr);

    if (wantLow && this.composer) {
      this.composer.dispose();
      this.composer = null;
    } else if (!wantLow && !this.isSoftwareGl && !this.composer) {
      const rect = this.container.getBoundingClientRect();
      const w = Math.max(1, rect.width || window.innerWidth);
      const h = Math.max(1, rect.height || window.innerHeight);
      this.composer = new EffectComposer(this.renderer);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.composer.addPass(new UnrealBloomPass(new THREE.Vector2(w, h), 0.34, 0.45, 0.86));
      this.composer.addPass(new OutputPass());
    }
  }

  public retryLoadCurrentRoom() {
    if (this.pendingRoomId) {
      void this.loadRoom(this.pendingRoomId, this.pendingEntryPortalId);
    } else {
      void this.loadRoom(this.currentState.currentRoom, this.currentState.entryPortalId);
    }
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

    // Explicitly dispose outgoing room GPU resources before building incoming room (v7 Section 5.3)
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
      this.scene.add(built.group);
      this.scene.background = new THREE.Color(built.backgroundColor);
      this.scene.fog = new THREE.FogExp2(built.fogColor, built.fogDensity);

      const spawn =
        (entryPortalId && built.portalSpawns[entryPortalId]) || built.defaultSpawn;
      this.playerPos.set(spawn.x, EYE_HEIGHT, spawn.z);
      this.yaw = spawn.yaw;
      this.targetYaw = spawn.yaw;
      this.pitch = -0.04;
      this.targetPitch = -0.04;
      this.exposureTime = 0;
      this.forceResetInspect();

      // Reseed dust motes inside new room bounds
      const bx = built.bounds.maxX - built.bounds.minX;
      const bz = built.bounds.maxZ - built.bounds.minZ;
      const count = this.dustPositions.length / 3;
      for (let i = 0; i < count; i++) {
        this.dustPositions[i * 3] = built.bounds.minX + Math.random() * bx;
        this.dustPositions[i * 3 + 1] = 0.25 + Math.random() * 2.4;
        this.dustPositions[i * 3 + 2] = built.bounds.minZ + Math.random() * bz;
      }
      (this.dustPoints.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;

      built.applyState(this.currentState);
      if (!this.isSoftwareGl) {
        this.renderer.compile(this.scene, this.camera);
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
    const prevPhase = this.currentState.phase;
    const roomChanged =
      this.pendingRoomId !== nextState.currentRoom &&
      this.activeRoom?.roomId !== nextState.currentRoom;
    this.currentState = nextState;

    if (roomChanged) {
      void this.loadRoom(nextState.currentRoom, nextState.entryPortalId);
    } else if (this.activeRoom) {
      this.activeRoom.applyState(nextState);
    }

    // Entering playing from title: snap cleanly to gameplay camera rig
    if (prevPhase === 'title' && nextState.phase === 'playing' && this.activeRoom) {
      const sp = this.activeRoom.defaultSpawn;
      this.playerPos.set(sp.x, EYE_HEIGHT, sp.z);
      this.yaw = sp.yaw;
      this.targetYaw = sp.yaw;
      this.pitch = -0.04;
      this.targetPitch = -0.04;
      this.keys.clear();
    }

    if (nextState.phase !== 'playing' || nextState.activeModal !== null) {
      this.keys.clear();
      this.virtualFwd = 0;
      this.virtualStrafe = 0;
      this.lookPointerId = null;
    }

    // Update handheld flashlight intensity
    const hasFlashlight = nextState.inventory.includes('flashlight');
    this.flashlight.intensity = hasFlashlight && nextState.flashlightOn ? 9.5 : 0;
  }

  public setVirtualMove(forward: number, strafe: number) {
    this.virtualFwd = THREE.MathUtils.clamp(forward, -1, 1);
    this.virtualStrafe = THREE.MathUtils.clamp(strafe, -1, 1);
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
    const baseFov = aspect < 0.85 ? 72 : 64;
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
      code === 'KeyE'
    ) {
      this.keys.add(code);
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
  };

  private onPointerDown = (e: PointerEvent) => {
    if (
      this.currentState.phase !== 'playing' ||
      this.currentState.activeModal ||
      this.inspectMode !== 'idle'
    ) {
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

    // Throttled pointer hover raycast
    const now = performance.now();
    if (now - this.lastRaycastMs < 65) return;
    this.lastRaycastMs = now;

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
  };

  private bindEvents() {
    const dom = this.renderer.domElement;
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    document.addEventListener('visibilitychange', this.onBlur);
    dom.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerCancel);
    dom.addEventListener('webglcontextlost', this.onContextLost);
  }

  private unbindEvents() {
    const dom = this.renderer.domElement;
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    document.removeEventListener('visibilitychange', this.onBlur);
    dom.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerCancel);
    dom.removeEventListener('webglcontextlost', this.onContextLost);
  }

  private updateSimulation(dt: number, inspectDt: number) {
    if (!this.activeRoom) return;
    this.totalElapsed += dt;

    // Animate drifting dust motes in-place (zero allocation)
    const posArr = this.dustPositions;
    const velArr = this.dustVelocities;
    const b = this.activeRoom.bounds;
    for (let i = 0; i < posArr.length; i += 3) {
      posArr[i] += velArr[i] * dt;
      posArr[i + 1] += velArr[i + 1] * dt;
      posArr[i + 2] += velArr[i + 2] * dt;
      if (posArr[i] < b.minX) posArr[i] = b.maxX;
      else if (posArr[i] > b.maxX) posArr[i] = b.minX;
      if (posArr[i + 1] < 0.2) posArr[i + 1] = 2.6;
      else if (posArr[i + 1] > 2.65) posArr[i + 1] = 0.25;
      if (posArr[i + 2] < b.minZ) posArr[i + 2] = b.maxZ;
      else if (posArr[i + 2] > b.maxZ) posArr[i + 2] = b.minZ;
    }
    (this.dustPoints.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;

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

      // Keep ambient room lighting/animations alive without interrupting inspect
      this.activeRoom.update(dt, this.totalElapsed, this.currentState, this.playerPos);
      return;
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

    if (moveFwd !== 0 || moveStrafe !== 0) {
      const len = Math.hypot(moveFwd, moveStrafe);
      if (len > 1) {
        moveFwd /= len;
        moveStrafe /= len;
      }

      _forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
      _right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));

      const dx = (_forward.x * moveFwd + _right.x * moveStrafe) * WALK_SPEED * dt;
      const dz = (_forward.z * moveFwd + _right.z * moveStrafe) * WALK_SPEED * dt;

      const resolved = resolvePlayerMovement(
        this.playerPos.x,
        this.playerPos.z,
        dx,
        dz,
        PLAYER_RADIUS,
        this.activeRoom.bounds,
        this.activeRoom.colliders,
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
    }

    // Distance-synced head bob + gentle organic idle breathing sway
    const idleBreath = Math.sin(this.totalElapsed * 1.45) * 0.0055;
    const bobOffset =
      this.currentState.isHidingInCloset
        ? -0.25
        : Math.sin(this.walkDistance * 5.2) * 0.028 + idleBreath;

    if (this.currentState.isHidingInCloset) {
      // Gently tuck camera inside closet corner in Room 2
      this.camera.position.lerp(_lookTarget.set(-1.12, EYE_HEIGHT - 0.18, 0.4), 1 - Math.exp(-8 * dt));
    } else {
      this.camera.position.set(this.playerPos.x, EYE_HEIGHT + bobOffset, this.playerPos.z);
    }
    this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');

    // Room animations & spotlight/patrol hazard check
    const hazard = this.activeRoom.update(dt, this.totalElapsed, this.currentState, this.playerPos);
    if (hazard.inDanger) {
      this.exposureTime += dt;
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
          this.playerPos.set(hazard.resetPos[0], EYE_HEIGHT, hazard.resetPos[1]);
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

    // Center crosshair raycast check at ~10Hz when not dragging
    const now = performance.now();
    if (this.lookPointerId === null && !this.currentState.activeModal && now - this.lastRaycastMs > 110) {
      this.lastRaycastMs = now;
      const centerHit = this.raycastFromNdc(_rayOrigin.set(0, 0));
      const id = centerHit?.objectId ?? null;
      if (id !== this.lastHoverId) {
        this.lastHoverId = id;
        this.callbacks.onHoverChange(centerHit);
      }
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
    if (this.disposed) return;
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

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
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

    if (this.activeRoom) {
      this.scene.remove(this.activeRoom.group);
      this.activeRoom.dispose();
      this.activeRoom = null;
    }
    this.dustPoints.geometry.dispose();
    (this.dustPoints.material as THREE.Material).dispose();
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
