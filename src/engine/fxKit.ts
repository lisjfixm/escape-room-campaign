import * as THREE from 'three';
import { MaterialLibrary } from './materials';
import { computeRolledMatPoint } from '../game/rollingMatMath';
import { getInvisibleHitMaterial } from './roomHelpers';

/**
 * Creates a cinematic Fresnel-edge-softened volumetric light cone (dusty god-ray shaft).
 * Uses a lightweight custom GLSL ShaderMaterial with additive blending, view-dependent Fresnel
 * silhouette attenuation, and vertical distance falloff so edges NEVER look like hard geometry.
 */
export function createVolumetricCone(options: {
  topRadius: number;
  bottomRadius: number;
  height: number;
  color: number;
  opacity?: number;
  power?: number;
}): { mesh: THREE.Mesh; material: THREE.ShaderMaterial } {
  const {
    topRadius,
    bottomRadius,
    height,
    color,
    opacity = 0.16,
    power = 2.1,
  } = options;

  // Open-ended frustum cone pointing straight down from origin (0, 0, 0) to (0, -height, 0)
  const geo = new THREE.CylinderGeometry(topRadius, bottomRadius, height, 24, 1, true);
  geo.translate(0, -height * 0.5, 0);

  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: opacity },
      uPower: { value: power },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;

      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uPower;
      uniform float uTime;

      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;

      void main() {
        // Soft edge fade where cone grazes camera view vector (prevents hard cylinder outline!)
        float ndotv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
        float fresnel = pow(ndotv, uPower);

        // Vertical fade: smooth fade-in just below bulb (vUv.y ~ 1), soft dissolve toward floor (vUv.y ~ 0)
        float topFade = smoothstep(1.0, 0.88, vUv.y);
        float bottomFade = pow(smoothstep(0.0, 0.82, vUv.y), 1.35);

        // Subtle atmospheric dust-wisp shimmer along beam
        float shimmer = 0.92 + 0.08 * sin(vUv.y * 10.0 - uTime * 0.9 + vUv.x * 6.2831);

        float alpha = fresnel * topFade * bottomFade * shimmer * uOpacity;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'fx_volumetric_light_cone';
  mesh.renderOrder = 3;
  return { mesh, material: mat };
}

/**
 * Interactive real-time rolling woven straw mat!
 * Dynamically curls its vertices along an Archimedean spiral from foot to headboard
 * as `setProgress(0..1)` animates, with zero geometry reallocation.
 */
export interface RollingStrawMatRig {
  mesh: THREE.Mesh;
  hitBox: THREE.Mesh;
  setProgress: (progress: number) => void;
  getProgress: () => number;
}

export function createRollingStrawMat(
  mats: MaterialLibrary,
  width = 0.82,
  length = 1.72,
  thickness = 0.022,
): RollingStrawMatRig {
  const segX = 6;
  const segY = 1;
  const segZ = 44;
  const geo = new THREE.BoxGeometry(width, thickness, length, segX, segY, segZ);

  // Cache normalized (u, v, h) coordinates for every vertex once so per-frame updates are ultra-fast
  const posAttr = geo.attributes.position as THREE.BufferAttribute;
  const count = posAttr.count;
  const baseU = new Float32Array(count);
  const baseV = new Float32Array(count);
  const baseH = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    baseU[i] = posAttr.getX(i) / width; // -0.5 .. +0.5
    baseH[i] = posAttr.getY(i) / thickness; // -0.5 .. +0.5
    baseV[i] = posAttr.getZ(i) / length + 0.5; // 0 (head) .. 1 (foot)
  }

  let currentProgress = -1;

  const setProgress = (p: number) => {
    const clamped = Math.max(0, Math.min(1, p));
    if (Math.abs(clamped - currentProgress) < 0.0005) return;
    currentProgress = clamped;

    for (let i = 0; i < count; i++) {
      const pt = computeRolledMatPoint(
        baseU[i],
        baseV[i],
        baseH[i],
        width,
        length,
        thickness,
        clamped,
      );
      posAttr.setXYZ(i, pt.x, pt.y, pt.z);
    }
    posAttr.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
  };

  // Initialize laid flat cleanly at progress = 0
  setProgress(0);

  const mesh = new THREE.Mesh(geo, mats.strawMat);
  mesh.name = 'interactable_rolling_straw_mat';
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  // Dedicated invisible click hitbox covering the laid mat footprint (shrinks to roll when rolled)
  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.08, length),
    getInvisibleHitMaterial(),
  );
  hitBox.position.set(0, 0.04, 0);
  mesh.add(hitBox);

  return {
    mesh,
    hitBox,
    setProgress: (p: number) => {
      setProgress(p);
      // Shrink hitbox out of the way once mat rolls up so player can effortlessly click the exposed bed board!
      hitBox.visible = p < 0.55;
    },
    getProgress: () => currentProgress,
  };
}

/**
 * Animated leaking pipe water droplet + expanding concentric puddle ripple ring.
 * Zero per-frame allocation; cycles smoothly on a deterministic period.
 */
export interface WaterDripRig {
  group: THREE.Group;
  update: (elapsed: number) => void;
}

export function createWaterDripSystem(
  extraMats: THREE.Material[],
  originX: number,
  originY: number,
  originZ: number,
  floorY = 0.009,
  periodSec = 2.8,
  phaseOffset = 0,
): WaterDripRig {
  const group = new THREE.Group();
  group.name = 'fx_water_drip';

  const dropMat = new THREE.MeshPhysicalMaterial({
    color: 0xaad4da,
    roughness: 0.08,
    metalness: 0.1,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.85,
  });
  extraMats.push(dropMat);

  const droplet = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 8), dropMat);
  droplet.scale.set(0.75, 1.45, 0.75);
  droplet.position.set(originX, originY, originZ);
  group.add(droplet);

  const rippleMat = new THREE.MeshBasicMaterial({
    color: 0x9ec4c8,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  extraMats.push(rippleMat);

  const ripple = new THREE.Mesh(new THREE.RingGeometry(0.035, 0.048, 22), rippleMat);
  ripple.rotation.x = -Math.PI / 2;
  ripple.position.set(originX, floorY, originZ);
  group.add(ripple);

  const fallDist = Math.max(0.15, originY - floorY);
  const fallDur = Math.sqrt((2 * fallDist) / 9.8); // true gravity fall time ~0.4-0.6s

  const update = (elapsed: number) => {
    const cycle = (elapsed + phaseOffset) % periodSec;
    if (cycle < 0.45) {
      // Droplet swelling slowly on pipe underside before detaching
      const grow = 0.35 + (cycle / 0.45) * 0.65;
      droplet.visible = true;
      droplet.position.set(originX, originY - grow * 0.014, originZ);
      droplet.scale.set(0.75 * grow, 1.35 * grow, 0.75 * grow);
      rippleMat.opacity = 0;
    } else if (cycle < 0.45 + fallDur) {
      // Free-fall under gravity 0.5 * g * t^2
      const tf = cycle - 0.45;
      const y = originY - 0.5 * 9.8 * tf * tf;
      droplet.visible = true;
      droplet.position.set(originX, Math.max(floorY, y), originZ);
      droplet.scale.set(0.68, 1.75, 0.68);
      rippleMat.opacity = 0;
    } else {
      // Impact! Expanding translucent puddle ripple ring
      droplet.visible = false;
      const tr = (cycle - (0.45 + fallDur)) / 0.95;
      if (tr < 1) {
        const sc = 0.45 + tr * 4.2;
        ripple.scale.set(sc, sc, 1);
        rippleMat.opacity = (1 - tr) * (1 - tr) * 0.42;
      } else {
        rippleMat.opacity = 0;
      }
    }
  };

  return { group, update };
}

/**
 * Flickering high-voltage electric arc sparks along the electrified yard fence wire.
 */
export interface ElectricSparkRig {
  group: THREE.Group;
  update: (elapsed: number, active: boolean) => void;
}

export function createElectricArcSparks(
  extraMats: THREE.Material[],
  spanWidth = 1.65,
  heightY = 1.65,
): ElectricSparkRig {
  const group = new THREE.Group();
  group.name = 'fx_electric_sparks';

  const sparkMat = new THREE.MeshBasicMaterial({
    color: 0xffe48a,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  extraMats.push(sparkMat);

  const bolts: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const bolt = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.012, 0.012), sparkMat);
    bolt.position.set(-spanWidth * 0.38 + (i / 3) * spanWidth * 0.76, heightY, 0.05);
    group.add(bolt);
    bolts.push(bolt);
  }

  const update = (elapsed: number, active: boolean) => {
    group.visible = active;
    if (!active) return;
    for (let i = 0; i < bolts.length; i++) {
      const wave = Math.sin(elapsed * (19 + i * 7.3) + i * 2.1);
      const on = wave > 0.72;
      bolts[i].visible = on;
      if (on) {
        bolts[i].rotation.z = Math.sin(elapsed * 43 + i * 5) * 0.65;
        bolts[i].position.y = heightY + Math.cos(elapsed * 31 + i * 3) * 0.05;
        bolts[i].scale.set(0.6 + (wave - 0.72) * 3.2, 1, 1);
      }
    }
  };

  return { group, update };
}
