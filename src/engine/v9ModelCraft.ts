import * as THREE from 'three';
import { RoomBounds } from '../game/collision';
import { RoomId } from '../game/types';
import { MaterialLibrary } from './materials';
import { ensureLightmapUV2 } from './modular3dKit';
import { createBeveledPanel } from './propKit';

export interface AnimatedCraftRig {
  root: THREE.Group;
  update: (dt: number, elapsed: number) => void;
  dispose: () => void;
}

function createTrackingContext() {
  const localGeos: THREE.BufferGeometry[] = [];
  const localMats: THREE.Material[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    localGeos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    localMats.push(m);
    return m;
  };
  const dispose = () => {
    localGeos.forEach((g) => g.dispose());
    localMats.forEach((m) => m.dispose());
  };
  return { trackGeo, trackMat, dispose };
}

/**
 * 1. L1 Prison — Articulated Carved Oak & Brass Pendulum Wall Clock
 * Features beveled oak case, brass chapter ring, sweeping hands, and live swinging pendulum bob.
 */
export function createPendulumWallClock(mats: MaterialLibrary): AnimatedCraftRig {
  const { trackGeo, trackMat, dispose } = createTrackingContext();
  const root = new THREE.Group();
  root.name = 'v9_pendulum_wall_clock';

  // Carved oak main case
  const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.78, 0.14)), mats.agedOak);
  body.name = 'clock_oak_body';
  body.position.set(0, 0, 0);
  root.add(body);

  // Stepped crown pediment & base plinth
  const crown = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.48, 0.07, 0.17)), mats.agedOak);
  crown.name = 'clock_crown';
  crown.position.set(0, 0.41, 0.01);
  root.add(crown);

  const finial = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.012, 0.028, 0.09, 36)), mats.agedBrass);
  finial.name = 'clock_finial';
  finial.position.set(0, 0.49, 0.01);
  root.add(finial);

  const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.06, 0.16)), mats.agedOak);
  plinth.name = 'clock_plinth';
  plinth.position.set(0, -0.41, 0.01);
  root.add(plinth);

  // Recessed dark pendulum bay
  const bayMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x16120e, roughness: 0.9, metalness: 0.05 }));
  const bay = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.34, 0.04)), bayMat);
  bay.name = 'clock_pendulum_bay';
  bay.position.set(0, -0.17, 0.055);
  root.add(bay);

  // Enamel clock face & brass bezel
  const face = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.14, 0.016, 56)), mats.enamelCream);
  face.name = 'clock_dial_face';
  face.rotation.x = Math.PI / 2;
  face.position.set(0, 0.18, 0.072);
  root.add(face);

  const bezel = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.145, 0.014, 20, 56)), mats.agedBrass);
  bezel.name = 'clock_brass_bezel';
  bezel.position.set(0, 0.18, 0.08);
  root.add(bezel);

  // 12 radial hour markers
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const tick = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(i % 3 === 0 ? 0.01 : 0.006, i % 3 === 0 ? 0.026 : 0.016, 0.005)),
      mats.darkIron,
    );
    tick.name = `clock_tick_${i}`;
    tick.position.set(Math.sin(a) * 0.112, 0.18 + Math.cos(a) * 0.112, 0.082);
    tick.rotation.z = -a;
    root.add(tick);
  }

  // Sweeping minute & hour hands
  const hourHandPivot = new THREE.Group();
  hourHandPivot.name = 'clock_hour_hand';
  hourHandPivot.position.set(0, 0.18, 0.086);
  const hourBlade = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.01, 0.072, 0.004)), mats.darkIron);
  hourBlade.position.y = 0.028;
  hourHandPivot.add(hourBlade);
  hourHandPivot.rotation.z = -Math.PI * 0.42;
  root.add(hourHandPivot);

  const minHandPivot = new THREE.Group();
  minHandPivot.name = 'clock_minute_hand';
  minHandPivot.position.set(0, 0.18, 0.09);
  const minBlade = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.007, 0.105, 0.004)), mats.darkIron);
  minBlade.position.y = 0.042;
  minHandPivot.add(minBlade);
  root.add(minHandPivot);

  const centerPin = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.01, 0.01, 0.014, 36)), mats.agedBrass);
  centerPin.rotation.x = Math.PI / 2;
  centerPin.position.set(0, 0.18, 0.09);
  root.add(centerPin);

  // Live swinging brass pendulum
  const pendulumPivot = new THREE.Group();
  pendulumPivot.name = 'clock_pendulum_rig';
  pendulumPivot.position.set(0, 0.02, 0.076);
  const rod = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.0045, 0.0045, 0.25, 36)), mats.agedBrass);
  rod.position.y = -0.125;
  pendulumPivot.add(rod);
  const bob = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.046, 0.046, 0.014, 40)), mats.agedBrass);
  bob.rotation.x = Math.PI / 2;
  bob.position.y = -0.25;
  pendulumPivot.add(bob);
  root.add(pendulumPivot);

  // Protective glass door frame
  const glassPane = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.27, 0.32, 0.006)), mats.frostedGlass);
  glassPane.name = 'clock_glass_door';
  glassPane.position.set(0, -0.17, 0.092);
  root.add(glassPane);

  ensureLightmapUV2(root);

  return {
    root,
    update: (_dt, elapsed) => {
      pendulumPivot.rotation.z = Math.sin(elapsed * 2.4) * 0.22;
      minHandPivot.rotation.z = -elapsed * 0.04;
      hourHandPivot.rotation.z = -Math.PI * 0.42 - elapsed * 0.0033;
    },
    dispose,
  };
}

/**
 * 2. L2 Underground Sewer — Rotating Industrial Steel Exhaust Fan
 * Riveted zinc shroud, 6-blade pitched rotor spinning smoothly, concentric wire grille, junction box.
 */
export function createIndustrialExhaustFan(mats: MaterialLibrary): AnimatedCraftRig {
  const { trackGeo, dispose } = createTrackingContext();
  const root = new THREE.Group();
  root.name = 'v9_industrial_exhaust_fan';

  // Square mounting flange plate with corner bolts
  const backPlate = new THREE.Mesh(trackGeo(createBeveledPanel(0.92, 0.92, 0.04, 0.014)), mats.oxidizedZinc);
  backPlate.name = 'fan_mounting_plate';
  root.add(backPlate);

  const boltOffsets: [number, number][] = [
    [-0.4, -0.4],
    [0.4, -0.4],
    [-0.4, 0.4],
    [0.4, 0.4],
  ];
  for (let i = 0; i < boltOffsets.length; i++) {
    const [bx, by] = boltOffsets[i];
    const bolt = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.032, 6)), mats.brushedSteel);
    bolt.name = `fan_bolt_${i}`;
    bolt.rotation.x = Math.PI / 2;
    bolt.position.set(bx, by, 0.03);
    root.add(bolt);
  }

  // Cylindrical steel duct shroud
  const shroud = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.39, 0.39, 0.22, 56, 1, true)),
    mats.oxidizedZinc,
  );
  shroud.name = 'fan_duct_shroud';
  shroud.rotation.x = Math.PI / 2;
  shroud.position.z = 0.11;
  root.add(shroud);

  const rim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.39, 0.018, 20, 56)), mats.darkIron);
  rim.name = 'fan_front_rim';
  rim.position.z = 0.22;
  root.add(rim);

  // Rotating 6-blade impeller hub
  const rotor = new THREE.Group();
  rotor.name = 'fan_impeller_rotor';
  rotor.position.z = 0.12;
  const hub = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.085, 0.095, 0.09, 36)), mats.darkIron);
  hub.rotation.x = Math.PI / 2;
  rotor.add(hub);

  const noseCap = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.055, 32, 24)), mats.agedBrass);
  noseCap.position.z = 0.042;
  rotor.add(noseCap);

  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const bladeHolder = new THREE.Group();
    bladeHolder.rotation.z = angle;
    const blade = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.27, 0.012)), mats.brushedSteel);
    blade.position.y = 0.2;
    blade.rotation.y = 0.34;
    bladeHolder.add(blade);
    rotor.add(bladeHolder);
  }
  root.add(rotor);

  // Concentric wire safety grille
  for (let r = 0.14; r <= 0.36; r += 0.072) {
    const ring = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(r, 0.0055, 20, 56)), mats.darkIron);
    ring.name = `fan_grille_ring_${Math.round(r * 100)}`;
    ring.position.z = 0.22;
    root.add(ring);
  }
  for (let i = 0; i < 4; i++) {
    const strut = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.005, 0.005, 0.76, 6)), mats.darkIron);
    strut.name = `fan_grille_strut_${i}`;
    strut.position.z = 0.22;
    strut.rotation.z = (i / 4) * Math.PI;
    root.add(strut);
  }

  // Side conduit junction box
  const jbox = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.15, 0.09)), mats.patinaBronze);
  jbox.name = 'fan_junction_box';
  jbox.position.set(0.46, -0.22, 0.06);
  root.add(jbox);

  ensureLightmapUV2(root);

  return {
    root,
    update: (_dt, elapsed) => {
      rotor.rotation.z = -elapsed * 2.1;
    },
    dispose,
  };
}

/**
 * 3. L3 Abandoned Town — Vintage Cast-Iron Rotary Payphone Box
 * Cast-iron acoustic hood, brass rotary dial wheel, coin chute, handset cradle & glowing marquee.
 */
export function createVintagePayphoneBox(mats: MaterialLibrary): AnimatedCraftRig {
  const { trackGeo, trackMat, dispose } = createTrackingContext();
  const root = new THREE.Group();
  root.name = 'v9_vintage_payphone_box';

  // Acoustic hood back & side cheeks
  const back = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.44, 0.68, 0.04)), mats.darkIron);
  back.name = 'payphone_backplate';
  root.add(back);

  const hoodTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.06, 0.26)), mats.patinaBronze);
  hoodTop.name = 'payphone_hood_top';
  hoodTop.position.set(0, 0.34, 0.11);
  root.add(hoodTop);

  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.03, 0.64, 0.22)), mats.darkIron);
    wing.name = side < 0 ? 'payphone_wing_left' : 'payphone_wing_right';
    wing.position.set(side * 0.21, 0.01, 0.1);
    root.add(wing);
  }

  // Main phone chassis
  const chassis = new THREE.Mesh(trackGeo(createBeveledPanel(0.28, 0.44, 0.12, 0.012)), mats.darkIron);
  chassis.name = 'payphone_chassis';
  chassis.position.set(0.02, -0.02, 0.08);
  root.add(chassis);

  // Brass rotary dial + finger wheel
  const dialPlate = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.068, 0.068, 0.014, 48)), mats.enamelCream);
  dialPlate.name = 'payphone_dial_face';
  dialPlate.rotation.x = Math.PI / 2;
  dialPlate.position.set(0.02, 0.01, 0.145);
  root.add(dialPlate);

  const dialRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.068, 0.008, 20, 56)), mats.agedBrass);
  dialRing.name = 'payphone_dial_bezel';
  dialRing.position.set(0.02, 0.01, 0.152);
  root.add(dialRing);

  // Coin slots & return cup
  const coinPlate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.06, 0.014)), mats.brushedSteel);
  coinPlate.name = 'payphone_coin_head';
  coinPlate.position.set(0.02, 0.14, 0.145);
  root.add(coinPlate);

  const coinCup = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.09, 0.075, 0.03)), mats.brushedSteel);
  coinCup.name = 'payphone_coin_return';
  coinCup.position.set(0.02, -0.15, 0.145);
  root.add(coinCup);

  // Handset mounted on left cradle
  const handset = new THREE.Group();
  handset.name = 'payphone_handset';
  handset.position.set(-0.14, 0.02, 0.12);
  const grip = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.016, 0.016, 0.22, 36)), mats.leatherBound);
  handset.add(grip);
  const earCup = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.036, 0.022, 0.045, 36)), mats.darkIron);
  earCup.rotation.z = Math.PI / 2;
  earCup.position.set(0.022, 0.095, 0);
  handset.add(earCup);
  const mouthCup = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.034, 0.022, 0.045, 36)), mats.darkIron);
  mouthCup.rotation.z = Math.PI / 2;
  mouthCup.position.set(0.022, -0.095, 0);
  handset.add(mouthCup);
  root.add(handset);

  // Soft amber backlit marquee strip under hood
  const marqueeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffd796,
      emissive: new THREE.Color(0xd99b43),
      emissiveIntensity: 0.75,
      roughness: 0.3,
    }),
  );
  const marquee = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.36, 0.045, 0.02)), marqueeMat);
  marquee.name = 'payphone_marquee';
  marquee.position.set(0, 0.28, 0.19);
  root.add(marquee);

  ensureLightmapUV2(root);

  return {
    root,
    update: (_dt, elapsed) => {
      // Subtle vintage fluorescent flicker on marquee
      const hum = 0.68 + 0.14 * Math.sin(elapsed * 5.2) + (Math.sin(elapsed * 29) > 0.94 ? -0.25 : 0);
      marqueeMat.emissiveIntensity = Math.max(0.25, hum);
    },
    dispose,
  };
}

/**
 * 4. L4 Police Precinct — Reel-to-Reel Interrogation Magnetic Tape Recorder
 * Brushed steel chassis, twin counter-rotating spoked tape reels, magnetic head bridge, glowing VU meter.
 */
export function createReelToReelRecorder(mats: MaterialLibrary): AnimatedCraftRig {
  const { trackGeo, trackMat, dispose } = createTrackingContext();
  const root = new THREE.Group();
  root.name = 'v9_reel_to_reel_recorder';

  // Wooden outer cabinet & angled brushed aluminum deck
  const cabinet = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.42, 0.24)), mats.agedOak);
  cabinet.name = 'recorder_oak_cabinet';
  root.add(cabinet);

  const deckFace = new THREE.Mesh(trackGeo(createBeveledPanel(0.5, 0.36, 0.025, 0.008)), mats.brushedSteel);
  deckFace.name = 'recorder_aluminum_deck';
  deckFace.position.set(0, 0, 0.125);
  root.add(deckFace);

  const buildSpokedReel = (name: string, xPos: number) => {
    const reel = new THREE.Group();
    reel.name = name;
    reel.position.set(xPos, 0.065, 0.155);

    const flange = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.095, 0.008, 20, 56)), mats.brushedSteel);
    reel.add(flange);

    const tapePack = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.082, 0.082, 0.014, 48)), mats.leatherBound);
    tapePack.rotation.x = Math.PI / 2;
    reel.add(tapePack);

    const hub = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.024, 0.024, 0.024, 36)), mats.agedBrass);
    hub.rotation.x = Math.PI / 2;
    reel.add(hub);

    for (let i = 0; i < 3; i++) {
      const spoke = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.012, 0.17, 0.008)), mats.brushedSteel);
      spoke.rotation.z = (i / 3) * Math.PI;
      spoke.position.z = 0.008;
      reel.add(spoke);
    }
    return reel;
  };

  const leftReel = buildSpokedReel('recorder_left_reel', -0.13);
  const rightReel = buildSpokedReel('recorder_right_reel', 0.13);
  root.add(leftReel, rightReel);

  // Magnetic head bridge & tension rollers
  const headBridge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.055, 0.04)), mats.darkIron);
  headBridge.name = 'recorder_head_bridge';
  headBridge.position.set(0, -0.065, 0.15);
  root.add(headBridge);

  for (const rx of [-0.15, 0.15]) {
    const roller = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.032, 36)), mats.agedBrass);
    roller.rotation.x = Math.PI / 2;
    roller.position.set(rx, -0.065, 0.15);
    root.add(roller);
  }

  // Backlit warm VU meter + record LED
  const vuMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffdf9e,
      emissive: new THREE.Color(0xc98b34),
      emissiveIntensity: 0.6,
      roughness: 0.25,
    }),
  );
  const vuWindow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.13, 0.052, 0.012)), vuMat);
  vuWindow.name = 'recorder_vu_meter';
  vuWindow.position.set(-0.12, -0.135, 0.14);
  root.add(vuWindow);

  const recLedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xff4b3a,
      emissive: new THREE.Color(0xe63222),
      emissiveIntensity: 0.9,
      roughness: 0.2,
    }),
  );
  const recLed = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.011, 32, 24)), recLedMat);
  recLed.name = 'recorder_led';
  recLed.position.set(0.17, -0.135, 0.145);
  root.add(recLed);

  // 4 rotary control knobs
  for (let i = 0; i < 4; i++) {
    const knob = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.016, 0.018, 0.022, 36)), mats.darkIron);
    knob.name = `recorder_knob_${i}`;
    knob.rotation.x = Math.PI / 2;
    knob.position.set(-0.01 + i * 0.045, -0.135, 0.148);
    root.add(knob);
  }

  ensureLightmapUV2(root);

  return {
    root,
    update: (_dt, elapsed) => {
      leftReel.rotation.z = -elapsed * 1.15;
      rightReel.rotation.z = -elapsed * 1.45;
      recLedMat.emissiveIntensity = 0.55 + 0.45 * Math.sin(elapsed * 3.8);
    },
    dispose,
  };
}

/**
 * 5. L5 Freight Train — Brass Railway Signal Lantern
 * Ventilated chimney crown, wire guard cage, curved bail handle, Fresnel amber glass globe with pulsing wick.
 */
export function createRailwaySignalLantern(mats: MaterialLibrary): AnimatedCraftRig {
  const { trackGeo, trackMat, dispose } = createTrackingContext();
  const root = new THREE.Group();
  root.name = 'v9_railway_signal_lantern';

  // Heavy fuel reservoir base
  const fuelBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.115, 0.13, 0.085, 44)), mats.patinaBronze);
  fuelBase.name = 'lantern_fuel_base';
  fuelBase.position.y = 0.042;
  root.add(fuelBase);

  const brassCollar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.095, 0.105, 0.032, 40)), mats.agedBrass);
  brassCollar.name = 'lantern_collar';
  brassCollar.position.y = 0.098;
  root.add(brassCollar);

  // Amber glass Fresnel globe
  const globe = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.084, 0.076, 0.175, 40)), mats.amberGlass);
  globe.name = 'lantern_amber_globe';
  globe.position.y = 0.2;
  root.add(globe);

  // Glowing oil wick core
  const flameMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffd27a,
      emissive: new THREE.Color(0xff9c2e),
      emissiveIntensity: 1.5,
      roughness: 0.2,
    }),
  );
  const flame = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.022, 0.068, 12)), flameMat);
  flame.name = 'lantern_flame_core';
  flame.position.y = 0.19;
  root.add(flame);

  // Protective vertical guard bars & equatorial ring
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const bar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.0055, 0.0055, 0.21, 36)), mats.agedBrass);
    bar.name = `lantern_guard_${i}`;
    bar.position.set(Math.cos(a) * 0.098, 0.205, Math.sin(a) * 0.098);
    root.add(bar);
  }
  const cageRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.098, 0.0055, 20, 56)), mats.agedBrass);
  cageRing.name = 'lantern_cage_ring';
  cageRing.rotation.x = Math.PI / 2;
  cageRing.position.y = 0.2;
  root.add(cageRing);

  // Ventilated chimney hood & top cap
  const hood = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.062, 0.11, 0.075, 40)), mats.patinaBronze);
  hood.name = 'lantern_chimney_hood';
  hood.position.y = 0.32;
  root.add(hood);

  const cap = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.088, 0.065, 0.028, 40)), mats.agedBrass);
  cap.name = 'lantern_top_cap';
  cap.position.y = 0.37;
  root.add(cap);

  // Curved brass carry handle
  const handle = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.115, 0.007, 20, 56, Math.PI)), mats.agedBrass);
  handle.name = 'lantern_bail_handle';
  handle.position.y = 0.37;
  root.add(handle);

  ensureLightmapUV2(root);

  return {
    root,
    update: (_dt, elapsed) => {
      const flicker = 1.25 + 0.35 * Math.sin(elapsed * 6.5) + 0.18 * Math.cos(elapsed * 13.3);
      flameMat.emissiveIntensity = flicker;
      flame.scale.set(1, 0.92 + 0.12 * Math.sin(elapsed * 8.1), 1);
    },
    dispose,
  };
}

/**
 * 6. L6 Harbor & HIDDEN Archive — Rotating Brass Celestial Armillary Globe
 * Turned oak/brass tripod stand, graduated meridian arc, tilted rotating globe with equatorial ring & finial.
 */
export function createCelestialArchiveGlobe(mats: MaterialLibrary): AnimatedCraftRig {
  const { trackGeo, dispose } = createTrackingContext();
  const root = new THREE.Group();
  root.name = 'v9_celestial_archive_globe';

  // Stepped circular oak pedestal base
  const baseDisc = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.27, 0.055, 52)), mats.agedOak);
  baseDisc.name = 'globe_oak_base';
  baseDisc.position.y = 0.028;
  root.add(baseDisc);

  const baseRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.235, 0.012, 20, 56)), mats.agedBrass);
  baseRing.name = 'globe_base_trim';
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.y = 0.055;
  root.add(baseRing);

  // Turned brass stem column
  const stem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032, 0.052, 0.38, 36)), mats.agedBrass);
  stem.name = 'globe_brass_stem';
  stem.position.y = 0.24;
  root.add(stem);

  // Outer graduated brass meridian ring
  const meridian = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.275, 0.014, 20, 72)), mats.agedBrass);
  meridian.name = 'globe_meridian_arc';
  meridian.position.y = 0.68;
  root.add(meridian);

  // Tilted rotating celestial sphere + ecliptic band
  const tiltAxis = new THREE.Group();
  tiltAxis.name = 'globe_tilted_axis';
  tiltAxis.position.y = 0.68;
  tiltAxis.rotation.z = 0.41; // ~23.5 deg axial tilt

  const sphere = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.225, 48, 36)), mats.patinaBronze);
  sphere.name = 'globe_celestial_sphere';
  tiltAxis.add(sphere);

  const equator = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.232, 0.009, 20, 64)), mats.agedBrass);
  equator.name = 'globe_equator_band';
  equator.rotation.x = Math.PI / 2;
  tiltAxis.add(equator);

  const ecliptic = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.245, 0.007, 20, 64)), mats.agedCopper);
  ecliptic.name = 'globe_ecliptic_band';
  ecliptic.rotation.x = Math.PI / 2 + 0.38;
  tiltAxis.add(ecliptic);

  const axisPin = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.008, 0.008, 0.59, 36)), mats.brushedSteel);
  axisPin.name = 'globe_polar_pin';
  tiltAxis.add(axisPin);

  root.add(tiltAxis);

  // Top compass finial
  const finial = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.026, 0.08, 12)), mats.agedBrass);
  finial.name = 'globe_zenith_finial';
  finial.position.y = 0.99;
  root.add(finial);

  ensureLightmapUV2(root);

  return {
    root,
    update: (_dt, elapsed) => {
      sphere.rotation.y = elapsed * 0.28;
      equator.rotation.z = elapsed * 0.28;
      ecliptic.rotation.z = -elapsed * 0.16;
    },
    dispose,
  };
}

export interface ApplyV9CraftParams {
  roomId: RoomId;
  theme: 'prison' | 'sewer' | 'town' | 'precinct' | 'train' | 'dock' | 'archive';
  isOutdoor: boolean;
  isBespokeRoom: boolean;
  bounds: RoomBounds;
  portalSides: Set<'north' | 'south' | 'east' | 'west'>;
  group: THREE.Group;
  mats: MaterialLibrary;
}

/**
 * Places chapter-matched v9 articulated animated 3D hero models safely along clear walls/corners
 * across all 47 rooms without obstructing portals or walkable center zones.
 */
export function applyV9ModelCraftToRoom(params: ApplyV9CraftParams): {
  update: (dt: number, elapsed: number) => void;
  dispose: () => void;
} {
  const { theme, isOutdoor, bounds, portalSides, group, mats } = params;
  const rigs: AnimatedCraftRig[] = [];

  const mountWall = (rig: AnimatedCraftRig, yHeight: number, inset: number) => {
    // Pick a wall without a portal (prefer west, east, north, south)
    const wallOrder: Array<'west' | 'east' | 'north' | 'south'> = ['west', 'east', 'north', 'south'];
    const chosen = wallOrder.find((w) => !portalSides.has(w)) ?? 'west';
    const midX = (bounds.minX + bounds.maxX) * 0.5;
    const midZ = (bounds.minZ + bounds.maxZ) * 0.5;
    if (chosen === 'west') {
      rig.root.position.set(bounds.minX + inset, yHeight, midZ + 0.65);
      rig.root.rotation.y = Math.PI / 2;
    } else if (chosen === 'east') {
      rig.root.position.set(bounds.maxX - inset, yHeight, midZ - 0.65);
      rig.root.rotation.y = -Math.PI / 2;
    } else if (chosen === 'north') {
      rig.root.position.set(midX + 0.65, yHeight, bounds.minZ + inset);
      rig.root.rotation.y = 0;
    } else {
      rig.root.position.set(midX - 0.65, yHeight, bounds.maxZ - inset);
      rig.root.rotation.y = Math.PI;
    }
    group.add(rig.root);
    rigs.push(rig);
  };

  if (theme === 'prison' && !isOutdoor) {
    mountWall(createPendulumWallClock(mats), 1.92, 0.1);
  } else if (theme === 'sewer') {
    mountWall(createIndustrialExhaustFan(mats), 2.15, 0.08);
  } else if (theme === 'town') {
    mountWall(createVintagePayphoneBox(mats), 1.48, 0.12);
  } else if (theme === 'precinct') {
    const rec = createReelToReelRecorder(mats);
    rec.root.position.set(bounds.maxX - 0.52, 0.92, bounds.minZ + 0.58);
    rec.root.rotation.y = -Math.PI * 0.25;
    group.add(rec.root);
    rigs.push(rec);
  } else if (theme === 'train') {
    const lantern = createRailwaySignalLantern(mats);
    lantern.root.position.set(bounds.minX + 0.42, 0.02, bounds.maxZ - 0.52);
    group.add(lantern.root);
    rigs.push(lantern);
  } else if (theme === 'dock' || theme === 'archive') {
    const globe = createCelestialArchiveGlobe(mats);
    globe.root.position.set(bounds.maxX - 0.55, 0.0, bounds.maxZ - 0.55);
    group.add(globe.root);
    rigs.push(globe);
  }

  return {
    update: (dt, elapsed) => {
      for (const r of rigs) r.update(dt, elapsed);
    },
    dispose: () => {
      for (const r of rigs) r.dispose();
    },
  };
}
