import * as THREE from 'three';
import type { MaterialLibrary } from './materials';
import { ensureLightmapUV2 } from './modular3dKit';

export interface V12AnimatedRig {
  group: THREE.Group;
  animate: (elapsed: number, reducedMotion: boolean) => void;
}

function makeCanvasTexture(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 1. L1 Prison Watchtower Searchlight Turret (v1.5.0)
 * Articulated dual-axis gunmetal & weathered-brass searchlight with sweeping yoke and Fresnel lens.
 */
export function createPrisonSearchlightTurret(mats: MaterialLibrary): V12AnimatedRig {
  const group = new THREE.Group();
  group.name = 'v12_prison_searchlight_turret';

  // Heavy bolted pedestal
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.14, 16), mats.gunmetalSteel);
  base.position.y = 0.07;
  group.add(base);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.03, 6), mats.weatheredBrass);
    bolt.position.set(Math.cos(a) * 0.25, 0.09, Math.sin(a) * 0.25);
    group.add(bolt);
  }

  // Rotating azimuth yoke
  const yoke = new THREE.Group();
  yoke.position.y = 0.14;
  group.add(yoke);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.14, 14), mats.weatheredBrass);
  neck.position.y = 0.07;
  yoke.add(neck);

  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.34, 0.06), mats.gunmetalSteel);
  armL.position.set(-0.2, 0.26, 0);
  yoke.add(armL);
  const armR = armL.clone();
  armR.position.x = 0.2;
  yoke.add(armR);

  // Tilting barrel head
  const head = new THREE.Group();
  head.position.set(0, 0.38, 0);
  yoke.add(head);

  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.17, 0.36, 20), mats.gunmetalSteel);
  drum.rotation.x = Math.PI / 2;
  head.add(drum);

  const brassRim = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.018, 10, 24), mats.weatheredBrass);
  brassRim.position.z = 0.18;
  head.add(brassRim);

  const rearCap = new THREE.Mesh(new THREE.SphereGeometry(0.155, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), mats.gunmetalSteel);
  rearCap.rotation.x = -Math.PI / 2;
  rearCap.position.z = -0.17;
  head.add(rearCap);

  const lensMat = new THREE.MeshStandardMaterial({
    color: 0xfff0c4,
    emissive: 0xffd27a,
    emissiveIntensity: 1.45,
    roughness: 0.15,
    metalness: 0.1,
  });
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.02, 20), lensMat);
  lens.rotation.x = Math.PI / 2;
  lens.position.z = 0.185;
  head.add(lens);

  // Cooling fins
  for (let i = 0; i < 4; i++) {
    const fin = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.012, 18), mats.weatheredBrass);
    fin.rotation.x = Math.PI / 2;
    fin.position.z = -0.1 + i * 0.06;
    head.add(fin);
  }

  ensureLightmapUV2(group);

  return {
    group,
    animate: (elapsed, reducedMotion) => {
      const k = reducedMotion ? 0.25 : 1;
      yoke.rotation.y = Math.sin(elapsed * 0.65 * k) * 0.72;
      head.rotation.x = -0.14 + Math.sin(elapsed * 1.15 * k) * 0.16;
      lensMat.emissiveIntensity = 1.25 + 0.35 * Math.sin(elapsed * 3.2 * k);
    },
  };
}

/**
 * 2. L2 Sewer Hydroelectric Turbine Generator (v1.5.0)
 * Twin-impeller sluice dynamo with spinning rotor blades, copper coils, and pulsing indicator lamp.
 */
export function createSewerTurbineGenerator(mats: MaterialLibrary): V12AnimatedRig {
  const group = new THREE.Group();
  group.name = 'v12_sewer_turbine_generator';

  const skid = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 0.44), mats.gunmetalSteel);
  skid.position.y = 0.04;
  group.add(skid);

  // Dynamo housing drum
  const stator = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.34, 18), mats.copperVerdi);
  stator.rotation.z = Math.PI / 2;
  stator.position.set(-0.12, 0.26, 0);
  group.add(stator);

  // Copper coil ribs
  for (let i = 0; i < 3; i++) {
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.014, 8, 20), mats.weatheredBrass);
    coil.rotation.y = Math.PI / 2;
    coil.position.set(-0.22 + i * 0.1, 0.26, 0);
    group.add(coil);
  }

  // Spinning rotor shaft + twin impeller wheels
  const rotor = new THREE.Group();
  rotor.position.set(0.18, 0.26, 0);
  group.add(rotor);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.36, 12), mats.brushedNickel);
  shaft.rotation.z = Math.PI / 2;
  rotor.add(shaft);

  for (let w = 0; w < 2; w++) {
    const wx = -0.06 + w * 0.14;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 12), mats.weatheredBrass);
    hub.rotation.z = Math.PI / 2;
    hub.position.x = wx;
    rotor.add(hub);

    for (let b = 0; b < 6; b++) {
      const a = (b / 6) * Math.PI * 2;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.14, 0.045), mats.gunmetalSteel);
      blade.position.set(wx, Math.cos(a) * 0.1, Math.sin(a) * 0.1);
      blade.rotation.x = a;
      rotor.add(blade);
    }
  }

  // Top voltage box & amber status bulb
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.16), mats.gunmetalSteel);
  box.position.set(-0.12, 0.46, 0);
  group.add(box);

  const lampMat = new THREE.MeshStandardMaterial({
    color: 0x7effc2,
    emissive: 0x2fd88c,
    emissiveIntensity: 1.2,
    roughness: 0.2,
  });
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), lampMat);
  lamp.position.set(-0.12, 0.54, 0);
  group.add(lamp);

  ensureLightmapUV2(group);

  return {
    group,
    animate: (elapsed, reducedMotion) => {
      const k = reducedMotion ? 0.25 : 1;
      rotor.rotation.x = elapsed * 2.8 * k;
      lampMat.emissiveIntensity = 0.8 + 0.65 * (0.5 + 0.5 * Math.sin(elapsed * 4.5 * k));
    },
  };
}

/**
 * 3. L3 Abandoned Town Clockwork Weathervane & Anemometer (v1.5.0)
 * Ornate weathered-brass spire with swaying wind-arrow and spinning 3-cup anemometer.
 */
export function createTownClockworkWeathervane(mats: MaterialLibrary): V12AnimatedRig {
  const group = new THREE.Group();
  group.name = 'v12_town_clockwork_weathervane';

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.12, 8), mats.slateTile);
  plinth.position.y = 0.06;
  group.add(plinth);

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.032, 0.96, 12), mats.gunmetalSteel);
  mast.position.y = 0.6;
  group.add(mast);

  // Cardinal crossbars (N/E/S/W)
  const barNS = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.42, 8), mats.weatheredBrass);
  barNS.rotation.x = Math.PI / 2;
  barNS.position.y = 0.68;
  group.add(barNS);

  const barEW = barNS.clone();
  barEW.rotation.z = Math.PI / 2;
  group.add(barEW);

  // Swaying weather arrow
  const vane = new THREE.Group();
  vane.position.y = 0.86;
  group.add(vane);

  const arrowShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.58, 8), mats.weatheredBrass);
  arrowShaft.rotation.z = Math.PI / 2;
  vane.add(arrowShaft);

  const arrowTip = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.12, 8), mats.weatheredBrass);
  arrowTip.rotation.z = -Math.PI / 2;
  arrowTip.position.x = 0.31;
  vane.add(arrowTip);

  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.012), mats.copperVerdi);
  tailFin.position.x = -0.25;
  vane.add(tailFin);

  // Spinning 3-cup anemometer at apex
  const cups = new THREE.Group();
  cups.position.y = 1.08;
  group.add(cups);

  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), mats.weatheredBrass);
  cups.add(cap);

  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.18, 6), mats.gunmetalSteel);
    arm.rotation.z = Math.PI / 2;
    arm.position.set(Math.cos(a) * 0.09, 0, Math.sin(a) * 0.09);
    arm.rotation.y = -a;
    cups.add(arm);

    const cup = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
      mats.weatheredBrass,
    );
    cup.position.set(Math.cos(a) * 0.18, 0, Math.sin(a) * 0.18);
    cup.rotation.z = Math.PI / 2;
    cup.rotation.y = -a;
    cups.add(cup);
  }

  ensureLightmapUV2(group);

  return {
    group,
    animate: (elapsed, reducedMotion) => {
      const k = reducedMotion ? 0.25 : 1;
      vane.rotation.y = Math.sin(elapsed * 0.7 * k) * 0.55 + Math.cos(elapsed * 0.31 * k) * 0.25;
      cups.rotation.y = elapsed * 2.4 * k;
    },
  };
}

/**
 * 4. L4 Precinct Analog Polygraph Machine (v1.5.0)
 * Mahogany & ivory 1984 interrogation lie-detector with rolling chart drum and 3 oscillating styluses.
 */
export function createPrecinctPolygraphMachine(mats: MaterialLibrary): V12AnimatedRig {
  const group = new THREE.Group();
  group.name = 'v12_precinct_polygraph_machine';

  const caseBox = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.18, 0.42), mats.mahoganyLacquer);
  caseBox.position.y = 0.09;
  group.add(caseBox);

  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.03, 0.36), mats.enamelIvory);
  deck.position.y = 0.195;
  group.add(deck);

  // Chart paper scroll drum with grid lines
  const chartTex = makeCanvasTexture(256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#f2ead4';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(180, 95, 78, 0.35)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 16) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    // Simulated polygraph ink waves
    ctx.strokeStyle = '#1f2933';
    ctx.lineWidth = 2;
    [32, 64, 96].forEach((rowY, idx) => {
      ctx.beginPath();
      for (let x = 0; x < w; x += 4) {
        const amp = idx === 1 ? 14 : 8;
        const y = rowY + Math.sin(x * 0.18 + idx * 2.1) * amp * (x > 130 && x < 190 ? 1.5 : 0.7);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    });
  });

  const paperMat = new THREE.MeshStandardMaterial({
    color: 0xf4ecd8,
    roughness: 0.72,
    ...(chartTex ? { map: chartTex } : {}),
  });
  const paperStrip = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.012, 0.24), paperMat);
  paperStrip.position.set(0.08, 0.216, 0);
  group.add(paperStrip);

  const rollerL = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.25, 12), mats.brushedNickel);
  rollerL.rotation.x = Math.PI / 2;
  rollerL.position.set(-0.06, 0.22, 0);
  group.add(rollerL);
  const rollerR = rollerL.clone();
  rollerR.position.x = 0.22;
  group.add(rollerR);

  // 3 oscillating brass ink styluses
  const styluses: THREE.Group[] = [];
  for (let i = 0; i < 3; i++) {
    const pivot = new THREE.Group();
    pivot.position.set(-0.14, 0.23, -0.075 + i * 0.075);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.008, 0.008), mats.weatheredBrass);
    arm.position.x = 0.09;
    pivot.add(arm);
    const nib = new THREE.Mesh(new THREE.ConeGeometry(0.007, 0.022, 6), mats.crimsonBakelite);
    nib.rotation.x = Math.PI;
    nib.position.set(0.175, -0.01, 0);
    pivot.add(nib);
    group.add(pivot);
    styluses.push(pivot);
  }

  // Control dials on left side
  for (let i = 0; i < 3; i++) {
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, 0.024, 12), mats.crimsonBakelite);
    knob.position.set(-0.22, 0.222, -0.09 + i * 0.09);
    group.add(knob);
  }

  ensureLightmapUV2(group);

  return {
    group,
    animate: (elapsed, reducedMotion) => {
      const k = reducedMotion ? 0.25 : 1;
      rollerL.rotation.y = elapsed * 1.4 * k;
      rollerR.rotation.y = elapsed * 1.4 * k;
      styluses.forEach((st, idx) => {
        const freq = 3.2 + idx * 1.7;
        st.rotation.y = Math.sin(elapsed * freq * k + idx) * 0.18 + Math.sin(elapsed * freq * 2.3 * k) * 0.06;
      });
    },
  };
}

/**
 * 5. L5 Freight Train Mechanical Signal Semaphore (v1.5.0)
 * Tall railway mast with counterweighted crimson/ivory enamel blade and glowing signal lamp.
 */
export function createTrainSignalSemaphore(mats: MaterialLibrary): V12AnimatedRig {
  const group = new THREE.Group();
  group.name = 'v12_train_signal_semaphore';

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.28), mats.gunmetalSteel);
  base.position.y = 0.05;
  group.add(base);

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.044, 1.15, 12), mats.gunmetalSteel);
  post.position.y = 0.62;
  group.add(post);

  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.12, 10), mats.weatheredBrass);
  finial.position.y = 1.24;
  group.add(finial);

  // Articulated semaphore blade pivot
  const armPivot = new THREE.Group();
  armPivot.position.set(0, 1.04, 0.04);
  group.add(armPivot);

  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.11, 0.016), mats.crimsonBakelite);
  blade.position.x = 0.2;
  armPivot.add(blade);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.112, 0.019), mats.enamelIvory);
  stripe.position.x = 0.34;
  armPivot.add(stripe);

  const counterWeight = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.025, 12), mats.weatheredBrass);
  counterWeight.rotation.x = Math.PI / 2;
  counterWeight.position.x = -0.07;
  armPivot.add(counterWeight);

  // Signal lantern box
  const lampBox = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.13, 0.11), mats.gunmetalSteel);
  lampBox.position.set(-0.08, 0.96, 0);
  group.add(lampBox);

  const signalLampMat = new THREE.MeshStandardMaterial({
    color: 0xffd27d,
    emissive: 0xff9d3b,
    emissiveIntensity: 1.4,
    roughness: 0.18,
  });
  const signalLens = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.02, 14), signalLampMat);
  signalLens.rotation.x = Math.PI / 2;
  signalLens.position.set(-0.08, 0.96, 0.06);
  group.add(signalLens);

  ensureLightmapUV2(group);

  return {
    group,
    animate: (elapsed, reducedMotion) => {
      const k = reducedMotion ? 0.25 : 1;
      const wave = 0.5 + 0.5 * Math.sin(elapsed * 0.85 * k);
      armPivot.rotation.z = -0.05 - wave * 0.62;
      signalLampMat.emissiveIntensity = 1.0 + wave * 0.85;
    },
  };
}

/**
 * 6. L6 Dock / Archive Maritime CRT Radar Console (v1.5.0)
 * Heavy naval radar terminal with rotating green phosphor sweep, azimuth dial ring & toggle switches.
 */
export function createHarborRadarConsole(mats: MaterialLibrary): V12AnimatedRig {
  const group = new THREE.Group();
  group.name = 'v12_harbor_radar_console';

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.62, 0.48), mats.gunmetalSteel);
  body.position.y = 0.31;
  group.add(body);

  const desk = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.05, 0.54), mats.agedCanvas);
  desk.position.set(0, 0.62, 0.03);
  group.add(desk);

  // Slanted upper CRT hood
  const hood = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.38, 0.38), mats.gunmetalSteel);
  hood.position.set(0, 0.82, -0.04);
  group.add(hood);

  // Radar CRT scope face
  const radarTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    ctx.fillStyle = '#061a12';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(72, 232, 152, 0.45)';
    ctx.lineWidth = 1.5;
    [36, 72, 108].forEach((r) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.moveTo(cx, 12);
    ctx.lineTo(cx, h - 12);
    ctx.moveTo(12, cy);
    ctx.lineTo(w - 12, cy);
    ctx.stroke();
    // Blips
    ctx.fillStyle = '#9effc8';
    [
      [164, 88],
      [96, 154],
      [178, 162],
    ].forEach(([bx, by]) => {
      ctx.beginPath();
      ctx.arc(bx, by, 4, 0, Math.PI * 2);
      ctx.fill();
    });
  });

  const screenMat = new THREE.MeshStandardMaterial({
    color: 0x3be090,
    emissive: 0x1aa862,
    emissiveIntensity: 0.95,
    roughness: 0.16,
    ...(radarTex ? { map: radarTex } : {}),
  });
  const screen = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.015, 24), screenMat);
  screen.rotation.x = Math.PI / 2;
  screen.position.set(0, 0.84, 0.155);
  group.add(screen);

  // Brass azimuth bezel ring
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.152, 0.016, 10, 28), mats.weatheredBrass);
  bezel.position.set(0, 0.84, 0.162);
  group.add(bezel);

  // Rotating phosphor sweep needle
  const sweepPivot = new THREE.Group();
  sweepPivot.position.set(0, 0.84, 0.168);
  group.add(sweepPivot);

  const sweepMat = new THREE.MeshStandardMaterial({
    color: 0xaaffd4,
    emissive: 0x5effb0,
    emissiveIntensity: 1.8,
    roughness: 0.1,
  });
  const sweepNeedle = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.132, 0.006), sweepMat);
  sweepNeedle.position.y = 0.066;
  sweepPivot.add(sweepNeedle);

  // Row of ivory toggle switches on control lip
  for (let i = 0; i < 5; i++) {
    const sw = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.032, 8), mats.enamelIvory);
    sw.position.set(-0.16 + i * 0.08, 0.66, 0.22);
    sw.rotation.x = 0.28;
    group.add(sw);
  }

  ensureLightmapUV2(group);

  return {
    group,
    animate: (elapsed, reducedMotion) => {
      const k = reducedMotion ? 0.25 : 1;
      sweepPivot.rotation.z = -elapsed * 1.9 * k;
      screenMat.emissiveIntensity = 0.85 + 0.22 * Math.sin(elapsed * 2.5 * k);
    },
  };
}

/**
 * Mounts a chapter-matched v1.5.0 hero mechanical model into a room safely near perimeter walls.
 */
export function applyV12ModelCraftToRoom(
  group: THREE.Group,
  theme: string,
  roomW: number,
  _roomH: number,
  roomD: number,
  mats: MaterialLibrary,
): V12AnimatedRig[] {
  const animators: V12AnimatedRig[] = [];
  let rig: V12AnimatedRig;

  if (theme === 'prison') {
    rig = createPrisonSearchlightTurret(mats);
    rig.group.position.set(roomW * 0.34, 0, -roomD * 0.34);
    rig.group.rotation.y = -Math.PI * 0.75;
  } else if (theme === 'sewer') {
    rig = createSewerTurbineGenerator(mats);
    rig.group.position.set(-roomW * 0.34, 0, roomD * 0.32);
    rig.group.rotation.y = Math.PI * 0.25;
  } else if (theme === 'town') {
    rig = createTownClockworkWeathervane(mats);
    rig.group.position.set(roomW * 0.36, 0, roomD * 0.34);
  } else if (theme === 'precinct') {
    rig = createPrecinctPolygraphMachine(mats);
    rig.group.position.set(-roomW * 0.34, 0.78, -roomD * 0.32);
    rig.group.rotation.y = Math.PI * 0.2;
  } else if (theme === 'train') {
    rig = createTrainSignalSemaphore(mats);
    rig.group.position.set(roomW * 0.34, 0, -roomD * 0.32);
    rig.group.rotation.y = -Math.PI * 0.5;
  } else {
    rig = createHarborRadarConsole(mats);
    rig.group.position.set(-roomW * 0.34, 0, -roomD * 0.34);
    rig.group.rotation.y = Math.PI * 0.25;
  }

  group.add(rig.group);
  animators.push(rig);
  return animators;
}

export function updateV12AnimatedProps(
  animators: V12AnimatedRig[],
  elapsed: number,
  reducedMotion: boolean,
): void {
  for (let i = 0; i < animators.length; i++) {
    animators[i].animate(elapsed, reducedMotion);
  }
}
