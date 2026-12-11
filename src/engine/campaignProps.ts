import * as THREE from 'three';
import { MaterialLibrary } from './materials';
import { getInvisibleHitMaterial } from './roomHelpers';
import { createBeveledPanel, createSlattedCrate } from './propKit';
import { createVolumetricCone } from './fxKit';
import { CollectibleMeta } from '../game/campaignData';
import { createHighDetailHeroRelic } from './modular3dKit';

export interface AnimatedValveRig {
  group: THREE.Group;
  wheel: THREE.Group;
  hitBox: THREE.Mesh;
}

/**
 * Heavy cast-iron spoked industrial valve handwheel on flanged pipe housing.
 */
export function createValveWheelRig(mats: MaterialLibrary): AnimatedValveRig {
  const group = new THREE.Group();
  group.name = 'interactable_valve_rig';

  const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.04, 14), mats.darkIron);
  flange.rotation.x = Math.PI / 2;
  flange.position.z = 0.02;
  group.add(flange);

  // 6-bolt cast-iron flange collar
  for (let b = 0; b < 6; b++) {
    const ang = (b * Math.PI * 2) / 6;
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.055, 6), mats.agedBrass);
    bolt.rotation.x = Math.PI / 2;
    bolt.position.set(Math.cos(ang) * 0.088, Math.sin(ang) * 0.088, 0.028);
    group.add(bolt);
  }
  const packingNut = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.036, 6), mats.brushedSteel);
  packingNut.rotation.x = Math.PI / 2;
  packingNut.position.z = 0.052;
  group.add(packingNut);

  // Side-mounted brass pressure gauge with cream dial & red needle
  const gaugeStem = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.09, 8), mats.agedCopper);
  gaugeStem.position.set(0.08, 0.11, 0.06);
  gaugeStem.rotation.z = -0.35;
  group.add(gaugeStem);
  const gaugeBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.028, 16), mats.agedBrass);
  gaugeBezel.rotation.x = Math.PI / 2;
  gaugeBezel.position.set(0.105, 0.165, 0.06);
  group.add(gaugeBezel);
  const gaugeDial = new THREE.Mesh(new THREE.CircleGeometry(0.04, 14), mats.enamelCream);
  gaugeDial.position.set(0.105, 0.165, 0.076);
  group.add(gaugeDial);
  const gaugeNeedle = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.032, 0.004), mats.redIron);
  gaugeNeedle.position.set(0.105, 0.165, 0.079);
  gaugeNeedle.rotation.z = -0.55;
  group.add(gaugeNeedle);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.16, 10), mats.agedBrass);
  stem.rotation.x = Math.PI / 2;
  stem.position.z = 0.09;
  group.add(stem);

  const wheel = new THREE.Group();
  wheel.position.z = 0.16;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.022, 10, 24), mats.redIron);
  wheel.add(rim);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.045, 12), mats.agedBrass);
  hub.rotation.x = Math.PI / 2;
  wheel.add(hub);
  for (let i = 0; i < 4; i++) {
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.36, 8), mats.redIron);
    spoke.rotation.z = (i * Math.PI) / 4;
    wheel.add(spoke);
  }
  group.add(wheel);

  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.46, 0.3),
    getInvisibleHitMaterial(),
  );
  hitBox.position.z = 0.12;
  group.add(hitBox);

  return { group, wheel, hitBox };
}

export interface AnimatedBreakerRig {
  group: THREE.Group;
  leverPivot: THREE.Group;
  ledMat: THREE.MeshStandardMaterial;
  hitBox: THREE.Mesh;
}

/**
 * Beveled steel electrical breaker / switch lever box with live LED indicator.
 */
export function createBreakerBoxRig(
  mats: MaterialLibrary,
  extraMats: THREE.Material[],
): AnimatedBreakerRig {
  const group = new THREE.Group();
  group.name = 'interactable_breaker_box';

  const body = new THREE.Mesh(createBeveledPanel(0.36, 0.48, 0.16, 0.018, 0.008), mats.darkIron);
  body.position.z = 0.08;
  group.add(body);

  const doorPlate = new THREE.Mesh(createBeveledPanel(0.3, 0.42, 0.02, 0.012, 0.004), mats.rustedIron);
  doorPlate.position.z = 0.165;
  group.add(doorPlate);

  const ledMat = new THREE.MeshStandardMaterial({
    color: 0xd93829,
    emissive: new THREE.Color(0xc92a1d),
    emissiveIntensity: 1.5,
    roughness: 0.25,
  });
  extraMats.push(ledMat);
  // Heavy left-edge hinge barrels & brass LED bezel
  for (const hy of [-0.14, 0.14]) {
    const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.055, 8), mats.brushedSteel);
    hinge.position.set(-0.165, hy, 0.155);
    group.add(hinge);
  }
  // Top ceramic porcelain insulators & conduit riser
  for (const ix of [-0.08, 0.08]) {
    const insulator = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.06, 10), mats.agedPorcelain);
    insulator.position.set(ix, 0.27, 0.08);
    group.add(insulator);
  }
  const warningStrip = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.036, 0.008), mats.safetyYellow);
  warningStrip.position.set(0, -0.14, 0.178);
  group.add(warningStrip);
  const ledBezel = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.006, 8, 16), mats.agedBrass);
  ledBezel.position.set(0.09, 0.14, 0.176);
  group.add(ledBezel);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), ledMat);
  led.position.set(0.09, 0.14, 0.18);
  group.add(led);

  const leverPivot = new THREE.Group();
  leverPivot.position.set(0.18, 0, 0.1);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.22, 8), mats.agedBrass);
  arm.position.set(0.02, 0.1, 0);
  leverPivot.add(arm);
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.09, 10), mats.agedRubber);
  grip.rotation.z = Math.PI / 2;
  grip.position.set(0.055, 0.2, 0);
  leverPivot.add(grip);
  group.add(leverPivot);

  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.56, 0.34),
    getInvisibleHitMaterial(),
  );
  hitBox.position.z = 0.14;
  group.add(hitBox);

  return { group, leverPivot, ledMat, hitBox };
}

export interface AnimatedStashRig {
  group: THREE.Group;
  lidOrDoor: THREE.Group;
  lootGlowMesh: THREE.Mesh;
  hitBox: THREE.Mesh;
}

/**
 * Interactive stash container (crate, locker, drawer, cabinet, brick niche, barrel)
 * with smooth opening animation and gleaming brass item inside.
 */
export function createStashContainerRig(
  mats: MaterialLibrary,
  extraMats: THREE.Material[],
  kind: 'crate' | 'locker' | 'drawer' | 'brick' | 'cabinet' | 'barrel',
): AnimatedStashRig {
  const group = new THREE.Group();
  group.name = `interactable_stash_${kind}`;

  const lidOrDoor = new THREE.Group();

  if (kind === 'crate') {
    const base = createSlattedCrate(mats, 0.62, 0.44, 0.48);
    group.add(base);
    lidOrDoor.position.set(0, 0.45, -0.24);
    const lid = new THREE.Mesh(createBeveledPanel(0.64, 0.04, 0.5, 0.01, 0.005), mats.agedWood);
    lid.position.set(0, 0.02, 0.24);
    lidOrDoor.add(lid);
    group.add(lidOrDoor);
  } else if (kind === 'locker' || kind === 'cabinet') {
    const mat = kind === 'locker' ? mats.cabinetIron : mats.darkWood;
    const body = new THREE.Mesh(createBeveledPanel(0.68, 1.32, 0.44, 0.014, 0.006), mat);
    body.position.y = 0.66;
    group.add(body);
    lidOrDoor.position.set(-0.32, 0.66, 0.22);
    const door = new THREE.Mesh(createBeveledPanel(0.62, 1.24, 0.03, 0.01, 0.004), mats.rustedIron);
    door.position.set(0.31, 0, 0.01);
    lidOrDoor.add(door);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), mats.agedBrass);
    knob.position.set(0.55, 0, 0.04);
    lidOrDoor.add(knob);
    group.add(lidOrDoor);
  } else if (kind === 'drawer') {
    const desk = new THREE.Mesh(createBeveledPanel(0.86, 0.78, 0.52, 0.016, 0.006), mats.darkWood);
    desk.position.y = 0.39;
    group.add(desk);
    lidOrDoor.position.set(0, 0.56, 0.26);
    const face = new THREE.Mesh(createBeveledPanel(0.68, 0.22, 0.04, 0.008, 0.004), mats.agedWood);
    lidOrDoor.add(face);
    const pull = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.008, 6, 12, Math.PI), mats.agedBrass);
    pull.rotation.x = Math.PI / 2;
    pull.position.z = 0.025;
    lidOrDoor.add(pull);
    group.add(lidOrDoor);
  } else if (kind === 'barrel') {
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.84, 18), mats.redIron);
    barrel.position.y = 0.42;
    group.add(barrel);
    for (const ry of [0.24, 0.6]) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.015, 8, 18), mats.darkIron);
      rib.rotation.x = Math.PI / 2;
      rib.position.y = ry;
      group.add(rib);
    }
    lidOrDoor.position.set(0, 0.85, -0.26);
    const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.03, 16), mats.rustedIron);
    topCap.position.set(0, 0, 0.26);
    lidOrDoor.add(topCap);
    group.add(lidOrDoor);
  } else {
    // Brick / hidden wall niche
    const frame = new THREE.Mesh(createBeveledPanel(0.56, 0.44, 0.24, 0.012, 0.006), mats.blockWall);
    frame.position.y = 0.22;
    group.add(frame);
    lidOrDoor.position.set(0, 0.22, 0.13);
    const brickSlab = new THREE.Mesh(createBeveledPanel(0.42, 0.28, 0.06, 0.008, 0.004), mats.sewerBrick);
    lidOrDoor.add(brickSlab);
    group.add(lidOrDoor);
  }

  // Gleaming brass relic/item indicator inside/above stash when open
  const lootMat = new THREE.MeshStandardMaterial({
    color: 0xe6c16c,
    emissive: new THREE.Color(0xb8862e),
    emissiveIntensity: 0.75,
    roughness: 0.22,
    metalness: 0.88,
  });
  extraMats.push(lootMat);
  const lootGlowMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), lootMat);
  lootGlowMesh.position.set(0, kind === 'locker' || kind === 'cabinet' ? 0.76 : 0.56, 0.08);
  lootGlowMesh.visible = false;
  group.add(lootGlowMesh);

  const hitH = kind === 'locker' || kind === 'cabinet' ? 1.4 : 0.95;
  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, hitH, 0.76),
    getInvisibleHitMaterial(),
  );
  hitBox.position.y = hitH / 2;
  group.add(hitBox);

  return { group, lidOrDoor, lootGlowMesh, hitBox };
}

export interface CollectiblePedestalRig {
  group: THREE.Group;
  relicGroup: THREE.Group;
  beam: { mesh: THREE.Mesh; material: THREE.ShaderMaterial };
  hitBox: THREE.Mesh;
}

/**
 * Velvet-and-brass sculpted display plinth holding one of the 6 unique 3D Hidden Collectibles
 * with a golden volumetric shaft. Used both in chapter branch rooms and inside room_99_archive!
 */
export function createCollectiblePedestalRig(
  mats: MaterialLibrary,
  extraMats: THREE.Material[],
  meta: CollectibleMeta,
  forArchive = false,
): CollectiblePedestalRig {
  const group = new THREE.Group();
  group.name = forArchive ? `archive_pedestal_${meta.index}` : `interactable_${meta.id}`;

  // Stepped obsidian/iron base + turned brass column + crimson velvet cushion top
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.14, 8), mats.archiveSlate);
  base.position.y = 0.07;
  group.add(base);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.76, 8), mats.archiveSlate);
  shaft.position.y = 0.52;
  group.add(shaft);
  const brassRing = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.02, 8, 16), mats.archiveGold);
  brassRing.rotation.x = Math.PI / 2;
  brassRing.position.y = 0.91;
  group.add(brassRing);
  // Chamfered brass plinth moldings & decorative corner studs
  const midRing = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.014, 8, 20), mats.archiveGold);
  midRing.rotation.x = Math.PI / 2;
  midRing.position.y = 0.16;
  group.add(midRing);
  const upperCollar = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.012, 8, 20), mats.agedCopper);
  upperCollar.rotation.x = Math.PI / 2;
  upperCollar.position.y = 0.86;
  group.add(upperCollar);
  const astrolabeRing = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.006, 8, 28), mats.archiveGold);
  astrolabeRing.position.y = 1.18;
  astrolabeRing.rotation.x = Math.PI * 0.34;
  astrolabeRing.rotation.y = Math.PI * 0.18;
  group.add(astrolabeRing);
  const velvetTop = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.07, 16), mats.archiveVelvet);
  velvetTop.position.y = 0.94;
  group.add(velvetTop);

  // Unique high-detail LOD0/LOD1/LOD2 sculpted brass/metal hero clue relic
  const relicGroup = new THREE.Group();
  relicGroup.position.set(0, 1.02, 0);
  const heroRelicLod = createHighDetailHeroRelic(meta.relicShape, mats);
  relicGroup.add(heroRelicLod);
  group.add(relicGroup);

  // Golden ceremonial volumetric beam
  const beam = createVolumetricCone({
    topRadius: 0.12,
    bottomRadius: 0.42,
    height: 2.1,
    color: 0xffd782,
    opacity: forArchive ? 0.0 : 0.15,
    power: 1.9,
  });
  beam.mesh.position.set(0, 2.85, 0);
  extraMats.push(beam.material);
  group.add(beam.mesh);

  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 1.45, 0.68),
    getInvisibleHitMaterial(),
  );
  hitBox.position.y = 0.72;
  group.add(hitBox);

  return { group, relicGroup, beam, hitBox };
}

/**
 * Full-scale corrugated ISO shipping container block for L6 Dockyard Container Maze & Warehouse.
 */
export function createShippingContainer(
  mats: MaterialLibrary,
  length = 3.6,
  width = 2.15,
  height = 2.55,
  useBlue = true,
): THREE.Group {
  const g = new THREE.Group();
  g.name = 'static_shipping_container';
  const mat = useBlue ? mats.containerBlue : mats.containerRust;

  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, length), mat);
  body.position.y = height / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Top & bottom perimeter longitudinal steel rails
  for (const sy of [0.07, height - 0.06]) {
    for (const sx of [-1, 1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.11, length + 0.02), mats.darkIron);
      rail.position.set(sx * (width / 2 - 0.02), sy, 0);
      g.add(rail);
    }
  }

  // Corrugated roof cross-ribs
  const ribCount = Math.max(4, Math.floor(length / 0.55));
  for (let i = 0; i < ribCount; i++) {
    const rz = -length * 0.42 + (i / Math.max(1, ribCount - 1)) * (length * 0.84);
    const rib = new THREE.Mesh(new THREE.BoxGeometry(width - 0.14, 0.04, 0.12), mat);
    rib.position.set(0, height + 0.02, rz);
    g.add(rib);
  }

  // Heavy steel corner posts, ISO twist-lock corner castings & twin door locking rods
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.13, height + 0.04, 0.13), mats.darkIron);
      post.position.set(sx * (width / 2 - 0.04), height / 2, sz * (length / 2 - 0.04));
      g.add(post);
      for (const cy of [0.09, height - 0.07]) {
        const casting = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.16, 0.17), mats.rustedIron);
        casting.position.set(sx * (width / 2 - 0.04), cy, sz * (length / 2 - 0.04));
        g.add(casting);
      }
    }
    for (const rx of [sx * 0.28, sx * 0.62]) {
      const lockRod = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, height - 0.22, 6), mats.rustedIron);
      lockRod.position.set(rx, height / 2, length / 2 + 0.03);
      g.add(lockRod);
      const latch = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.04), mats.agedBrass);
      latch.position.set(rx, 1.05, length / 2 + 0.045);
      g.add(latch);
    }
  }

  // Center double-door vertical seam + side stencil cargo plate
  const seam = new THREE.Mesh(new THREE.BoxGeometry(0.03, height - 0.18, 0.04), mats.darkIron);
  seam.position.set(0, height / 2, length / 2 + 0.01);
  g.add(seam);

  for (const sx of [-1, 1]) {
    const stencil = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.32, 0.72), mats.oldPaper);
    stencil.position.set(sx * (width / 2 + 0.008), height * 0.72, -length * 0.18);
    g.add(stencil);
  }

  return g;
}

/**
 * Procedural canvas-rendered Traditional Chinese narrative wall sign / noticeboard / plaque.
 */
export function createNarrativeWallPlaque(
  extraMats: THREE.Material[],
  title: string,
  subtitle: string,
  width = 0.92,
  height = 0.44,
  accentColor = '#d4a962',
): THREE.Mesh {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1b1f1d';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, 484, 228);

  ctx.fillStyle = '#ece6d8';
  ctx.font = 'bold 38px "Noto Serif TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title.slice(0, 18), 256, 108);

  ctx.fillStyle = '#b8b19f';
  ctx.font = '24px "Noto Sans TC", sans-serif';
  ctx.fillText(subtitle.slice(0, 26), 256, 174);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.72,
    metalness: 0.15,
  });
  extraMats.push(mat);

  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.032), mat);
  mesh.name = 'static_wall_plaque';
  return mesh;
}
