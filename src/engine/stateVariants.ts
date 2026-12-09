import * as THREE from 'three';
import { MaterialLibrary } from './materials';
import { getInvisibleHitMaterial } from './roomHelpers';
import { createBeveledPanel, createRustedDrum, createSlattedCrate } from './propKit';
import { AmbientPickupDef, HiddenNicheDef } from '../game/v7Reinforcement';
import { createDoorHardwareAssembly, MODULAR_DOOR_CLEARANCE_M } from './modular3dKit';

/**
 * Independent Geometric State Variant Rig (v7 Section 3):
 * Each state (`closed` / `open_90`, `shut` / `lid_open`, `sealed` / `pried`, etc.)
 * owns its own independently constructed THREE.Group geometry sharing MaterialLibrary
 * materials and UVs—never using scale hacks or texture-only substitutions for geometric changes.
 */
export interface IndependentStateVariantRig {
  root: THREE.Group;
  hitBox: THREE.Mesh;
  variants: Record<string, THREE.Group>;
  setState: (stateName: string) => void;
  getState: () => string;
}

function makeHitBox(w: number, h: number, d: number, yCenter: number): THREE.Mesh {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    getInvisibleHitMaterial(),
  );
  m.position.y = yCenter;
  return m;
}

function createVariantController(
  root: THREE.Group,
  hitBox: THREE.Mesh,
  variants: Record<string, THREE.Group>,
  initialState: string,
): IndependentStateVariantRig {
  let active = initialState;
  const apply = (next: string) => {
    active = next in variants ? next : initialState;
    for (const [k, grp] of Object.entries(variants)) {
      grp.visible = k === active;
    }
  };
  apply(initialState);
  return {
    root,
    hitBox,
    variants,
    setState: apply,
    getState: () => active,
  };
}

/**
 * 1. Door leaf independent geometric variants: `closed` vs `open_90`
 */
export function createDoorVariantRig(
  mats: MaterialLibrary,
  objectId: string,
  style: 'barred' | 'heavy_iron' | 'wood_plank' | 'vault' | 'sliding_cargo' | 'watertight' = 'heavy_iron',
): IndependentStateVariantRig {
  const root = new THREE.Group();
  root.name = `variant_rig_${objectId}`;
  const doorW = 1.04;
  const doorH = MODULAR_DOOR_CLEARANCE_M;

  // Shared worn jamb frame
  const jambMat = style === 'wood_plank' ? mats.darkWood : mats.darkIron;
  for (const sx of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, doorH, 0.18), jambMat);
    post.position.set(sx * (doorW / 2 + 0.03), doorH / 2, 0);
    root.add(post);
  }
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.22, 0.1, 0.2), jambMat);
  lintel.position.set(0, doorH + 0.04, 0);
  root.add(lintel);

  const hwVariantSeed = objectId.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % 24;

  const buildLeaf = (isOpen: boolean): THREE.Group => {
    const leafGroup = new THREE.Group();
    leafGroup.name = `${objectId}_${isOpen ? 'open_90' : 'closed'}`;
    const leafMat =
      style === 'wood_plank'
        ? mats.agedWood
        : style === 'vault' || style === 'watertight'
          ? mats.cabinetIron
          : mats.rustedIron;

    const panel = new THREE.Group();
    if (style === 'barred') {
      for (const ry of [0.12, 1.02, doorH - 0.12]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(doorW - 0.06, 0.05, 0.05), mats.rustedIron);
        rail.position.set(0, ry, 0);
        panel.add(rail);
      }
      for (let i = -3; i <= 3; i++) {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, doorH - 0.14, 8), mats.darkIron);
        bar.position.set(i * 0.13, doorH / 2, 0);
        panel.add(bar);
      }
    } else {
      const slab = new THREE.Mesh(
        createBeveledPanel(doorW - 0.06, doorH - 0.06, 0.055, 0.012, 0.006),
        leafMat,
      );
      slab.position.set(0, doorH / 2, 0);
      panel.add(slab);

      // Hardware accents by style + 24-variant hardware cluster
      if (style === 'watertight' || style === 'vault') {
        const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.015, 8, 16), mats.agedBrass);
        wheel.position.set(0.12, 1.12, 0.05);
        panel.add(wheel);
      } else {
        const hwAssembly = createDoorHardwareAssembly(hwVariantSeed, mats);
        hwAssembly.position.set(doorW * 0.34, 1.02, 0.032);
        panel.add(hwAssembly);
      }
    }

    // Bolt state differs geometrically between closed and open_90
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.12, 8), mats.agedBrass);
    bolt.rotation.z = Math.PI / 2;
    bolt.position.set(isOpen ? doorW * 0.42 : doorW * 0.49, 1.04, 0);
    panel.add(bolt);

    if (isOpen) {
      if (style === 'sliding_cargo') {
        panel.position.set(doorW * 0.86, 0, 0.07);
      } else {
        panel.position.set(-doorW / 2 + 0.04, 0, doorW / 2);
        panel.rotation.y = Math.PI * 0.48;
      }
    }
    leafGroup.add(panel);
    return leafGroup;
  };

  const closedGroup = buildLeaf(false);
  const openGroup = buildLeaf(true);
  root.add(closedGroup, openGroup);

  const hitBox = makeHitBox(doorW + 0.12, doorH, 0.42, doorH / 2);
  root.add(hitBox);

  return createVariantController(root, hitBox, { closed: closedGroup, open_90: openGroup }, 'closed');
}

/**
 * 2. Stash Container independent geometric variants:
 *    - crate: `shut` / `lid_open`
 *    - barrel: `sealed` / `opened`
 *    - drawer / cabinet / locker: `closed` / `open`
 */
export function createStashVariantRig(
  mats: MaterialLibrary,
  objectId: string,
  containerType: 'crate' | 'locker' | 'drawer' | 'cabinet' | 'barrel',
): IndependentStateVariantRig {
  const root = new THREE.Group();
  root.name = `variant_rig_${objectId}`;

  if (containerType === 'crate') {
    const shut = new THREE.Group();
    shut.name = `${objectId}_shut`;
    shut.add(createSlattedCrate(mats, 0.62, 0.48, 0.52));

    const open = new THREE.Group();
    open.name = `${objectId}_lid_open`;
    // Hollow 5-wall crate shell with weathered inner floor + separated lid leaning beside
    const floor = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.03, 0.48), mats.darkWood);
    floor.position.y = 0.03;
    open.add(floor);
    for (const sz of [-0.24, 0.24]) {
      const side = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.44, 0.032), mats.agedWood);
      side.position.set(0, 0.22, sz);
      open.add(side);
    }
    for (const sx of [-0.295, 0.295]) {
      const side = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.44, 0.48), mats.agedWood);
      side.position.set(sx, 0.22, 0);
      open.add(side);
    }
    const innerLiner = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.4), mats.oldPaper);
    innerLiner.rotation.x = -Math.PI / 2;
    innerLiner.position.y = 0.05;
    open.add(innerLiner);
    const detachedLid = new THREE.Mesh(createBeveledPanel(0.62, 0.032, 0.52, 0.008, 0.004), mats.agedWood);
    detachedLid.position.set(0.42, 0.26, 0.04);
    detachedLid.rotation.z = -1.18;
    open.add(detachedLid);

    root.add(shut, open);
    const hitBox = makeHitBox(0.76, 0.62, 0.66, 0.31);
    root.add(hitBox);
    return createVariantController(root, hitBox, { shut, lid_open: open }, 'shut');
  }

  if (containerType === 'barrel') {
    const sealed = new THREE.Group();
    sealed.name = `${objectId}_sealed`;
    sealed.add(createRustedDrum(mats, true));

    const opened = new THREE.Group();
    opened.name = `${objectId}_opened`;
    const shell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.84, 18, 1, true),
      mats.redIron,
    );
    shell.position.y = 0.42;
    opened.add(shell);
    const innerBottom = new THREE.Mesh(new THREE.CircleGeometry(0.27, 16), mats.darkIron);
    innerBottom.rotation.x = -Math.PI / 2;
    innerBottom.position.y = 0.08;
    opened.add(innerBottom);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.015, 8, 18), mats.darkIron);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.84;
    opened.add(rim);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.275, 0.275, 0.022, 16), mats.rustedIron);
    lid.position.set(0.36, 0.25, 0.08);
    lid.rotation.z = 1.24;
    opened.add(lid);

    root.add(sealed, opened);
    const hitBox = makeHitBox(0.68, 0.94, 0.68, 0.47);
    root.add(hitBox);
    return createVariantController(root, hitBox, { sealed, opened }, 'sealed');
  }

  // Drawer / cabinet / locker -> `closed` vs `open` with real hollowed drawer/cabinet interior
  const closed = new THREE.Group();
  closed.name = `${objectId}_closed`;
  const open = new THREE.Group();
  open.name = `${objectId}_open`;

  const w = containerType === 'locker' ? 0.64 : 0.72;
  const h = containerType === 'locker' ? 1.56 : 0.86;
  const d = 0.5;
  const shellMat = containerType === 'drawer' ? mats.agedWood : mats.cabinetIron;

  const buildShell = (target: THREE.Group, isOpen: boolean) => {
    // Hollow shell sides + back + top + bottom
    const back = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.03), shellMat);
    back.position.set(0, h / 2, -d / 2 + 0.015);
    target.add(back);
    for (const sx of [-1, 1]) {
      const side = new THREE.Mesh(new THREE.BoxGeometry(0.032, h, d), shellMat);
      side.position.set(sx * (w / 2 - 0.016), h / 2, 0);
      target.add(side);
    }
    const top = new THREE.Mesh(createBeveledPanel(w + 0.02, 0.035, d + 0.02, 0.01, 0.004), shellMat);
    top.position.set(0, h, 0);
    target.add(top);
    const bot = new THREE.Mesh(new THREE.BoxGeometry(w, 0.03, d), mats.darkIron);
    bot.position.set(0, 0.015, 0);
    target.add(bot);

    // Interior shelf + worn dust liner
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(w - 0.07, 0.02, d - 0.07), mats.darkWood);
    shelf.position.set(0, h * 0.5, -0.01);
    target.add(shelf);

    if (containerType === 'drawer') {
      const drawerZ = isOpen ? 0.28 : 0.02;
      const tray = new THREE.Mesh(new THREE.BoxGeometry(w - 0.08, 0.22, d - 0.06), mats.darkWood);
      tray.position.set(0, h * 0.68, drawerZ);
      target.add(tray);
      const face = new THREE.Mesh(createBeveledPanel(w - 0.04, 0.25, 0.028, 0.008, 0.004), shellMat);
      face.position.set(0, h * 0.68, drawerZ + d / 2 - 0.03);
      target.add(face);
      const pull = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.024, 0.03), mats.agedBrass);
      pull.position.set(0, h * 0.68, drawerZ + d / 2);
      target.add(pull);
    } else {
      const doorLeaf = new THREE.Mesh(
        createBeveledPanel(w - 0.05, h - 0.06, 0.03, 0.01, 0.004),
        shellMat,
      );
      if (isOpen) {
        doorLeaf.position.set(-w / 2 + 0.02, h / 2, d / 2 + (w - 0.06) / 2);
        doorLeaf.rotation.y = Math.PI * 0.52;
      } else {
        doorLeaf.position.set(0, h / 2, d / 2);
      }
      target.add(doorLeaf);
    }
  };

  buildShell(closed, false);
  buildShell(open, true);
  root.add(closed, open);
  const hitBox = makeHitBox(w + 0.16, h + 0.12, d + 0.3, h / 2);
  root.add(hitBox);
  return createVariantController(root, hitBox, { closed, open }, 'closed');
}

/**
 * 3. Primary Mechanism independent geometric variants across all 7 v6/v7 mechanism types
 */
export function createMechanismVariantRig(
  mats: MaterialLibrary,
  extraMats: THREE.Material[],
  objectId: string,
  kind: 'lever' | 'valve' | 'breaker' | 'keypad' | 'pry_breach' | 'hoist' | 'archive_console',
): IndependentStateVariantRig {
  const root = new THREE.Group();
  root.name = `variant_rig_${objectId}`;

  const ledOffMat = new THREE.MeshStandardMaterial({
    color: 0x5c1f1a,
    emissive: new THREE.Color(0xc43b2a),
    emissiveIntensity: 0.9,
    roughness: 0.3,
  });
  const ledOnMat = new THREE.MeshStandardMaterial({
    color: 0x265e3a,
    emissive: new THREE.Color(0x52cc7a),
    emissiveIntensity: 1.25,
    roughness: 0.25,
  });
  extraMats.push(ledOffMat, ledOnMat);

  if (kind === 'valve') {
    const buildValve = (isOpen: boolean): THREE.Group => {
      const g = new THREE.Group();
      g.name = `${objectId}_${isOpen ? 'open' : 'closed'}`;
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 1.5, 12), mats.rustedIron);
      pipe.position.y = 0.75;
      g.add(pipe);
      const bonnet = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 0.14, 10), mats.agedBrass);
      bonnet.rotation.x = Math.PI / 2;
      bonnet.position.set(0, 1.05, isOpen ? 0.12 : 0.08);
      g.add(bonnet);
      const wheelGrp = new THREE.Group();
      wheelGrp.position.set(0, 1.05, isOpen ? 0.21 : 0.15);
      wheelGrp.rotation.z = isOpen ? Math.PI * 0.42 : 0;
      wheelGrp.add(new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.018, 8, 20), mats.redIron));
      for (let i = 0; i < 4; i++) {
        const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.29, 6), mats.redIron);
        spoke.rotation.z = (i / 4) * Math.PI;
        wheelGrp.add(spoke);
      }
      g.add(wheelGrp);
      const gauge = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.035, 14), isOpen ? ledOnMat : ledOffMat);
      gauge.rotation.x = Math.PI / 2;
      gauge.position.set(0.16, 1.24, 0.06);
      g.add(gauge);
      return g;
    };
    const closed = buildValve(false);
    const open = buildValve(true);
    root.add(closed, open);
    const hitBox = makeHitBox(0.62, 0.85, 0.48, 1.08);
    root.add(hitBox);
    return createVariantController(root, hitBox, { closed, open }, 'closed');
  }

  if (kind === 'pry_breach') {
    const sealed = new THREE.Group();
    sealed.name = `${objectId}_sealed`;
    const wall = new THREE.Mesh(createBeveledPanel(1.1, 1.45, 0.18, 0.015, 0.006), mats.blockWall);
    wall.position.y = 0.725;
    sealed.add(wall);
    const strap = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.08, 0.2), mats.rustedIron);
    strap.position.set(0, 0.84, 0.01);
    sealed.add(strap);

    const pried = new THREE.Group();
    pried.name = `${objectId}_pried`;
    // Fractured outer masonry rim + dark breach cavity + fallen brick rubble heap
    for (const sx of [-0.42, 0.42]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.45, 0.18), mats.blockWall);
      pillar.position.set(sx, 0.725, 0);
      pried.add(pillar);
    }
    const header = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.34, 0.18), mats.blockWall);
    header.position.set(0, 1.28, 0);
    pried.add(header);
    const cavity = new THREE.Mesh(
      new THREE.PlaneGeometry(0.62, 1.12),
      new THREE.MeshBasicMaterial({ color: 0x0b0e0d }),
    );
    cavity.position.set(0, 0.56, -0.05);
    extraMats.push(cavity.material as THREE.Material);
    pried.add(cavity);
    for (let i = 0; i < 6; i++) {
      const brick = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.1), mats.blockWall);
      brick.position.set(-0.28 + i * 0.11, 0.05 + (i % 2) * 0.06, 0.24 + (i % 3) * 0.07);
      brick.rotation.set(0.2 * i, 0.45 * i, 0.15 * i);
      pried.add(brick);
    }

    root.add(sealed, pried);
    const hitBox = makeHitBox(1.18, 1.5, 0.52, 0.75);
    root.add(hitBox);
    return createVariantController(root, hitBox, { sealed, pried }, 'sealed');
  }

  if (kind === 'hoist') {
    const buildHoist = (deployed: boolean): THREE.Group => {
      const g = new THREE.Group();
      g.name = `${objectId}_${deployed ? 'deployed' : 'stowed'}`;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.26), mats.darkIron);
      frame.position.set(0, 2.25, 0);
      g.add(frame);
      const chainLen = deployed ? 1.35 : 0.45;
      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, chainLen, 8), mats.rustedIron);
      chain.position.set(0, 2.2 - chainLen / 2, 0);
      g.add(chain);
      const crateY = deployed ? 0.62 : 1.58;
      const crate = new THREE.Mesh(createBeveledPanel(0.54, 0.44, 0.44, 0.012, 0.005), mats.agedWood);
      crate.position.set(0, crateY, 0);
      g.add(crate);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), deployed ? ledOnMat : ledOffMat);
      lamp.position.set(0.38, 2.25, 0.14);
      g.add(lamp);
      return g;
    };
    const stowed = buildHoist(false);
    const deployed = buildHoist(true);
    root.add(stowed, deployed);
    const hitBox = makeHitBox(0.98, 2.35, 0.65, 1.18);
    root.add(hitBox);
    return createVariantController(root, hitBox, { stowed, deployed }, 'stowed');
  }

  if (kind === 'archive_console') {
    const buildConsole = (activated: boolean): THREE.Group => {
      const g = new THREE.Group();
      g.name = `${objectId}_${activated ? 'activated' : 'idle'}`;
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.68, 0.92, 8), mats.darkIron);
      base.position.y = 0.46;
      g.add(base);
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.56, 0.08, 8), mats.agedBrass);
      top.position.y = 0.95;
      g.add(top);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.024, 8, 24), mats.agedBrass);
      ring.rotation.x = activated ? Math.PI * 0.25 : Math.PI / 2;
      ring.position.y = activated ? 1.24 : 1.03;
      g.add(ring);
      const core = new THREE.Mesh(
        new THREE.OctahedronGeometry(activated ? 0.17 : 0.12, 0),
        activated ? ledOnMat : ledOffMat,
      );
      core.position.y = activated ? 1.28 : 1.1;
      g.add(core);
      return g;
    };
    const idle = buildConsole(false);
    const activated = buildConsole(true);
    root.add(idle, activated);
    const hitBox = makeHitBox(1.36, 1.55, 1.36, 0.78);
    root.add(hitBox);
    return createVariantController(root, hitBox, { idle, activated }, 'idle');
  }

  // lever / breaker / keypad -> `neutral` vs `active`
  const buildPanelMech = (active: boolean): THREE.Group => {
    const g = new THREE.Group();
    g.name = `${objectId}_${active ? 'active' : 'neutral'}`;
    const boxW = kind === 'keypad' ? 0.34 : 0.44;
    const boxH = kind === 'keypad' ? 0.46 : 0.58;
    const box = new THREE.Mesh(createBeveledPanel(boxW, boxH, 0.12, 0.014, 0.006), mats.cabinetIron);
    box.position.y = 1.26;
    g.add(box);
    if (kind === 'keypad') {
      const plate = new THREE.Mesh(createBeveledPanel(0.22, 0.3, 0.03, 0.008, 0.003), mats.agedBrass);
      plate.position.set(0, 1.26, 0.072);
      g.add(plate);
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.055), active ? ledOnMat : ledOffMat);
      screen.position.set(0, 1.36, 0.09);
      g.add(screen);
      // 9 tactile keypad buttons
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const btn = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.028, 0.014), mats.darkIron);
          btn.position.set(-0.046 + c * 0.046, 1.275 - r * 0.044, 0.092);
          g.add(btn);
        }
      }
    } else {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.28, 8), mats.darkIron);
      arm.position.set(0, active ? 1.15 : 1.36, 0.12);
      arm.rotation.x = active ? 0.68 : -0.68;
      g.add(arm);
      const grip = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), mats.redIron);
      grip.position.set(0, active ? 1.05 : 1.46, 0.21);
      g.add(grip);
      const led = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), active ? ledOnMat : ledOffMat);
      led.position.set(0.13, 1.46, 0.07);
      g.add(led);
    }
    return g;
  };
  const neutral = buildPanelMech(false);
  const active = buildPanelMech(true);
  root.add(neutral, active);
  const hitBox = makeHitBox(0.68, 0.85, 0.42, 1.26);
  root.add(hitBox);
  return createVariantController(root, hitBox, { neutral, active }, 'neutral');
}

/**
 * 4. Hidden Niche independent geometric variants (`closed` / `open`)
 *    Covers brick_alcove, floor_grate, loose_plank, wall_panel, under_crate
 */
export function createHiddenNicheVariantRig(
  mats: MaterialLibrary,
  extraMats: THREE.Material[],
  niche: HiddenNicheDef,
): IndependentStateVariantRig {
  const root = new THREE.Group();
  root.name = `variant_rig_${niche.id}`;

  const closed = new THREE.Group();
  closed.name = `${niche.id}_closed`;
  const open = new THREE.Group();
  open.name = `${niche.id}_open`;

  const cavityMat = new THREE.MeshStandardMaterial({ color: 0x111413, roughness: 0.96 });
  extraMats.push(cavityMat);

  if (niche.nicheKind === 'floor_grate') {
    const rim = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.03, 0.42), mats.darkIron);
    rim.position.y = 0.015;
    root.add(rim);

    // Closed: iron grate flush on floor
    for (let i = -3; i <= 3; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.024, 0.36), mats.rustedIron);
      bar.position.set(i * 0.068, 0.028, 0);
      closed.add(bar);
    }

    // Open: recessed dark drain trough + lifted grate propped aside + folded note inside
    const trough = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.34), cavityMat);
    trough.rotation.x = -Math.PI / 2;
    trough.position.y = 0.032;
    open.add(trough);
    const lifted = new THREE.Mesh(createBeveledPanel(0.5, 0.026, 0.36, 0.008, 0.003), mats.rustedIron);
    lifted.position.set(0.34, 0.05, 0.16);
    lifted.rotation.set(0.1, 0.32, 0.24);
    open.add(lifted);
    const cluePaper = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.008, 0.12), mats.oldPaper);
    cluePaper.position.set(-0.04, 0.038, 0.02);
    cluePaper.rotation.y = 0.28;
    open.add(cluePaper);

    root.add(closed, open);
    const hitBox = makeHitBox(0.68, 0.28, 0.56, 0.14);
    root.add(hitBox);
    return createVariantController(root, hitBox, { closed, open }, 'closed');
  }

  // Wall / plank / brick alcove / under_crate
  const coverMat =
    niche.nicheKind === 'brick_alcove'
      ? mats.blockWall
      : niche.nicheKind === 'loose_plank' || niche.nicheKind === 'under_crate'
        ? mats.agedWood
        : mats.rustedIron;

  const frame = new THREE.Mesh(createBeveledPanel(0.42, 0.3, 0.04, 0.01, 0.004), mats.darkIron);
  root.add(frame);

  const closedCover = new THREE.Mesh(createBeveledPanel(0.36, 0.24, 0.045, 0.008, 0.004), coverMat);
  closedCover.position.set(0, 0, 0.028);
  closedCover.rotation.z = 0.03; // Slightly askew visual tell
  closed.add(closedCover);

  const recess = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, 0.06), cavityMat);
  recess.position.set(0, 0, 0.015);
  open.add(recess);
  const removedCover = new THREE.Mesh(createBeveledPanel(0.36, 0.24, 0.04, 0.008, 0.004), coverMat);
  removedCover.position.set(0.28, -0.18, 0.12);
  removedCover.rotation.set(-0.4, 0.35, -0.3);
  open.add(removedCover);
  const innerSlip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.01), mats.oldPaper);
  innerSlip.position.set(0, -0.02, 0.048);
  innerSlip.rotation.z = -0.12;
  open.add(innerSlip);

  root.add(closed, open);
  const hitBox = makeHitBox(0.52, 0.42, 0.32, 0);
  root.add(hitBox);
  return createVariantController(root, hitBox, { closed, open }, 'closed');
}

/**
 * 5. Ambient Pickup independent geometric variants (`inplace` / `taken`)
 *    Leaves a realistic dust-outline ring on the surface when taken.
 */
export function createAmbientPickupVariantRig(
  mats: MaterialLibrary,
  extraMats: THREE.Material[],
  item: AmbientPickupDef,
): IndependentStateVariantRig {
  const root = new THREE.Group();
  root.name = `variant_rig_${item.id}`;

  const inplace = new THREE.Group();
  inplace.name = `${item.id}_inplace`;

  switch (item.shape) {
    case 'nail': {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.005, 0.14, 8), mats.rustedIron);
      shaft.rotation.z = Math.PI / 2;
      shaft.position.y = 0.012;
      inplace.add(shaft);
      const head = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.01, 8), mats.darkIron);
      head.rotation.z = Math.PI / 2;
      head.position.set(-0.07, 0.012, 0);
      inplace.add(head);
      break;
    }
    case 'bottle': {
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.095, 10), mats.oldGlass);
      body.position.y = 0.048;
      inplace.add(body);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.032, 8), mats.oldGlass);
      neck.position.y = 0.105;
      inplace.add(neck);
      break;
    }
    case 'fuse': {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.1, 10), mats.agedPorcelain);
      tube.rotation.z = Math.PI / 2;
      tube.position.y = 0.018;
      inplace.add(tube);
      for (const sx of [-0.048, 0.048]) {
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 10), mats.agedBrass);
        cap.rotation.z = Math.PI / 2;
        cap.position.set(sx, 0.018, 0);
        inplace.add(cap);
      }
      break;
    }
    case 'seal':
    case 'button': {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.042, 0.018, 12), mats.agedBrass);
      disc.position.y = 0.01;
      inplace.add(disc);
      break;
    }
    case 'rope': {
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.016, 8, 16), mats.strawMat);
      coil.rotation.x = Math.PI / 2;
      coil.position.y = 0.018;
      inplace.add(coil);
      break;
    }
    case 'tin': {
      const can = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.044, 0.072, 12), mats.rustedIron);
      can.position.y = 0.036;
      inplace.add(can);
      break;
    }
    case 'note': {
      const card = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.008, 0.1), mats.oldPaper);
      card.position.y = 0.008;
      card.rotation.y = 0.22;
      inplace.add(card);
      break;
    }
    case 'shard': {
      const shard = new THREE.Mesh(new THREE.DodecahedronGeometry(0.042, 0), mats.enamelware);
      shard.scale.set(1.3, 0.28, 0.9);
      shard.position.y = 0.014;
      inplace.add(shard);
      break;
    }
    default: {
      const rag = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.022, 0.12), mats.agedFabric);
      rag.position.y = 0.012;
      rag.rotation.y = -0.35;
      inplace.add(rag);
      break;
    }
  }

  const taken = new THREE.Group();
  taken.name = `${item.id}_taken`;
  const dustMat = new THREE.MeshBasicMaterial({
    color: 0x3b3832,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
  });
  extraMats.push(dustMat);
  const dustMark = new THREE.Mesh(new THREE.CircleGeometry(0.065, 12), dustMat);
  dustMark.rotation.x = -Math.PI / 2;
  dustMark.position.y = 0.005;
  taken.add(dustMark);

  root.add(inplace, taken);
  const hitBox = makeHitBox(0.32, 0.26, 0.32, 0.13);
  root.add(hitBox);
  return createVariantController(root, hitBox, { inplace, taken }, 'inplace');
}

/**
 * 6. Repeated Prop 3-Variant Builder (v7 Section 2.2):
 *    Guarantees >= 3 distinct appearances (scale, tilt, wear banding, painted stencil)
 *    for crates, drums, and cardboard boxes—no identical copied mesh across a room!
 */
export function createRepeatedPropVariant(
  kind: 'crate' | 'drum' | 'box',
  variantIndex: number,
  mats: MaterialLibrary,
): THREE.Group {
  const v = ((variantIndex % 3) + 3) % 3;
  const g = new THREE.Group();
  g.name = `static_${kind}_var${v + 1}`;

  if (kind === 'crate') {
    const dims: Array<[number, number, number]> = [
      [0.54, 0.44, 0.48],
      [0.64, 0.36, 0.42],
      [0.46, 0.52, 0.46],
    ];
    const [w, h, d] = dims[v];
    const crate = createSlattedCrate(mats, w, h, d);
    g.add(crate);
    if (v === 1) {
      const stencil = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.12), mats.oldPaper);
      stencil.position.set(0, h * 0.55, d / 2 + 0.004);
      g.add(stencil);
    } else if (v === 2) {
      const loosePlank = new THREE.Mesh(new THREE.BoxGeometry(w * 0.9, 0.02, 0.1), mats.darkWood);
      loosePlank.position.set(0.05, h + 0.015, 0.04);
      loosePlank.rotation.y = 0.24;
      g.add(loosePlank);
    }
    return g;
  }

  if (kind === 'drum') {
    const drum = createRustedDrum(mats, v === 1);
    if (v === 0) {
      drum.scale.set(0.95, 0.92, 0.95);
    } else if (v === 1) {
      drum.scale.set(1.04, 1.0, 1.04);
    } else {
      // Variant 3: tipped / leaning side barrel with dented hoop
      drum.rotation.z = Math.PI / 2;
      drum.position.y = 0.28;
      drum.rotation.y = 0.42;
    }
    g.add(drum);
    return g;
  }

  // Cardboard box variants
  const boxDims: Array<[number, number, number]> = [
    [0.42, 0.32, 0.36],
    [0.5, 0.26, 0.38],
    [0.36, 0.38, 0.34],
  ];
  const [bw, bh, bd] = boxDims[v];
  const body = new THREE.Mesh(createBeveledPanel(bw, bh, bd, 0.008, 0.004), mats.cardboard);
  body.position.y = bh / 2;
  g.add(body);
  const tape = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.008, 0.012, 0.05), mats.oldPaper);
  tape.position.set(0, bh + 0.006, 0);
  tape.rotation.y = v === 2 ? 0.14 : 0;
  g.add(tape);
  if (v === 1) {
    // Crushed tilted flap
    const flap = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.95, 0.01, bd * 0.45), mats.cardboard);
    flap.position.set(0, bh + 0.04, -bd * 0.24);
    flap.rotation.x = 0.45;
    g.add(flap);
  }
  return g;
}

/**
 * 7. Chapter Theme-Specific Prop Generator (3-5 signature props per room per v7 Section 2.2)
 */
export function createThemeSignatureProp(
  theme: 'prison' | 'sewer' | 'town' | 'precinct' | 'train' | 'dock' | 'archive',
  idx: number,
  mats: MaterialLibrary,
): THREE.Group {
  const g = new THREE.Group();
  g.name = `static_theme_${theme}_${idx}`;
  const slot = idx % 4;

  if (theme === 'sewer') {
    if (slot === 0) {
      // Pipe manifold with gauge
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.35, 10), mats.copperPipe);
      pipe.position.y = 0.68;
      g.add(pipe);
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.016, 6, 14), mats.redIron);
      wheel.position.set(0, 0.9, 0.1);
      g.add(wheel);
    } else if (slot === 1) {
      // Timber shoring beam leaning on wall
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.45, 0.14), mats.darkWood);
      beam.position.y = 0.72;
      beam.rotation.z = 0.14;
      g.add(beam);
    } else {
      // Cast-iron sludge bucket
      const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.28, 12), mats.rustedIron);
      bucket.position.y = 0.14;
      g.add(bucket);
    }
    return g;
  }

  if (theme === 'town') {
    if (slot === 0) {
      // Tipped wooden chair (environmental storytelling!)
      const seat = new THREE.Mesh(createBeveledPanel(0.42, 0.036, 0.42, 0.015, 0.005), mats.agedWood);
      seat.position.y = 0.44;
      g.add(seat);
      const back = new THREE.Mesh(createBeveledPanel(0.42, 0.44, 0.032, 0.012, 0.004), mats.agedWood);
      back.position.set(0, 0.68, -0.19);
      g.add(back);
      for (const sx of [-0.17, 0.17]) {
        for (const sz of [-0.17, 0.17]) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.015, 0.44, 6), mats.darkWood);
          leg.position.set(sx, 0.22, sz);
          g.add(leg);
        }
      }
      g.rotation.y = 0.38;
    } else if (slot === 1) {
      // Burlap mail sack stack
      const sack = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), mats.agedFabric);
      sack.scale.set(1.1, 0.85, 0.9);
      sack.position.y = 0.2;
      g.add(sack);
    } else {
      // Wooden notice board / shelf frame
      const stand = new THREE.Mesh(createBeveledPanel(0.56, 0.78, 0.04, 0.01, 0.004), mats.darkWood);
      stand.position.y = 0.42;
      stand.rotation.x = -0.16;
      g.add(stand);
    }
    return g;
  }

  if (theme === 'precinct') {
    if (slot === 0) {
      // Tall 4-drawer steel filing cabinet with 1 drawer ajar
      const body = new THREE.Mesh(createBeveledPanel(0.46, 1.32, 0.54, 0.01, 0.004), mats.cabinetIron);
      body.position.y = 0.66;
      g.add(body);
      const ajar = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.26, 0.34), mats.darkIron);
      ajar.position.set(0, 0.82, 0.24);
      g.add(ajar);
    } else if (slot === 1) {
      // Evidence carton stack with red seal tape
      const box = new THREE.Mesh(createBeveledPanel(0.42, 0.32, 0.36, 0.008, 0.004), mats.cardboard);
      box.position.y = 0.16;
      g.add(box);
      const tag = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.01), mats.oldPaper);
      tag.position.set(0, 0.2, 0.185);
      g.add(tag);
    } else {
      // Stanchion / patrol barrier post
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.04, 12), mats.darkIron);
      base.position.y = 0.02;
      g.add(base);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.92, 8), mats.agedBrass);
      pole.position.y = 0.48;
      g.add(pole);
    }
    return g;
  }

  if (theme === 'train') {
    if (slot === 0) {
      // Heavy iron coupler / wheel chock
      const chock = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.18, 3), mats.darkIron);
      chock.position.y = 0.09;
      g.add(chock);
    } else if (slot === 1) {
      // Cargo oil jerrycan
      const can = new THREE.Mesh(createBeveledPanel(0.32, 0.44, 0.16, 0.02, 0.006), mats.redIron);
      can.position.y = 0.22;
      g.add(can);
    } else {
      // Strapped travel trunk
      const trunk = new THREE.Mesh(createBeveledPanel(0.68, 0.36, 0.4, 0.012, 0.005), mats.darkLeather);
      trunk.position.y = 0.18;
      g.add(trunk);
    }
    return g;
  }

  if (theme === 'dock') {
    if (slot === 0) {
      // Cast-iron mooring bollard with rope coil
      const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.56, 12), mats.darkIron);
      bollard.position.y = 0.28;
      g.add(bollard);
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.045, 8, 16), mats.strawMat);
      coil.rotation.x = Math.PI / 2;
      coil.position.y = 0.08;
      g.add(coil);
    } else if (slot === 1) {
      // Wooden shipping pallet
      const pallet = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.12, 0.78), mats.agedWood);
      pallet.position.y = 0.06;
      g.add(pallet);
    } else {
      // Weathered life-ring propped against cargo
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.062, 10, 20), mats.redIron);
      ring.position.y = 0.32;
      ring.rotation.x = -0.22;
      g.add(ring);
    }
    return g;
  }

  if (theme === 'archive') {
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.78, 8), mats.darkIron);
    plinth.position.y = 0.39;
    g.add(plinth);
    const folio = new THREE.Mesh(createBeveledPanel(0.32, 0.05, 0.24, 0.008, 0.003), mats.darkLeather);
    folio.position.y = 0.81;
    folio.rotation.y = 0.18;
    g.add(folio);
    return g;
  }

  // Prison fallback
  const stool = new THREE.Mesh(createBeveledPanel(0.4, 0.04, 0.32, 0.015, 0.005), mats.agedWood);
  stool.position.y = 0.38;
  g.add(stool);
  for (const sx of [-0.14, 0.14]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.015, 0.38, 6), mats.rustedIron);
    leg.position.set(sx, 0.19, 0);
    g.add(leg);
  }
  return g;
}
