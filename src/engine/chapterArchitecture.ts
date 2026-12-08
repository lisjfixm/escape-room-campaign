import * as THREE from 'three';
import { CampaignRoomSpec, WallSide } from '../game/campaignData';
import {
  computeArchiveFloorSpokes,
  computeOverheadRibPlan,
  selectClearWallForFeature,
} from '../game/chapterArchitectureLayout';
import { MaterialLibrary } from './materials';
import { createBeveledPanel } from './propKit';
import { registerInspectable } from './roomHelpers';
import { InteractableTarget } from './rooms/types';

export interface ChapterArchitectureRig {
  update: (dt: number, elapsed: number) => void;
}

export interface ChapterArchitectureOptions {
  spec: CampaignRoomSpec;
  group: THREE.Group;
  mats: MaterialLibrary;
  extraMats: THREE.Material[];
  interactables: InteractableTarget[];
  usedSides: ReadonlySet<WallSide>;
  deskPos: { x: number; y: number; z: number } | null;
}

/**
 * Adds chapter-defining architectural details (vault ribs, astrolabe rotunda,
 * precinct investigation boards, freight-car stanchions, warehouse roof trusses)
 * while respecting portal openings, headroom (>= 2.25m), and zero-GC update loops.
 */
export function addChapterSignatureArchitecture(
  opts: ChapterArchitectureOptions,
): ChapterArchitectureRig {
  const { spec, group, mats, extraMats, interactables, usedSides, deskPos } = opts;
  const [W, D, H] = spec.dimensions;

  const animatedRings: { obj: THREE.Object3D; axis: 'x' | 'y' | 'z'; speed: number }[] = [];
  const swayingChains: { obj: THREE.Object3D; phase: number; amp: number }[] = [];

  // ---------------------------------------------------------------------------
  // 1. HIDDEN ARCHIVE (room_99_archive) — 1984 Ceremonial Brass Vault Rotunda
  // ---------------------------------------------------------------------------
  if (spec.id === 'room_99_archive') {
    const centerZ = -0.35;

    // 1A. Inlaid golden compass rings & 6 radial spokes linking dais to pedestals
    const outerRing = new THREE.Mesh(
      new THREE.RingGeometry(2.19, 2.29, 48),
      mats.archiveGold,
    );
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.position.set(0, 0.014, centerZ);
    outerRing.name = 'static_archive_floor_outer_ring';
    group.add(outerRing);

    const innerRing = new THREE.Mesh(
      new THREE.RingGeometry(1.36, 1.43, 36),
      mats.archiveGold,
    );
    innerRing.rotation.x = -Math.PI / 2;
    innerRing.position.set(0, 0.014, centerZ);
    group.add(innerRing);

    const spokes = computeArchiveFloorSpokes(centerZ, 1.38, 2.22);
    for (const sp of spokes) {
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(0.048, 0.008, sp.length),
        mats.archiveGold,
      );
      bar.position.set(sp.midX, 0.01, sp.midZ);
      bar.rotation.y = sp.angle;
      group.add(bar);
    }

    // 1B. Overhead rotating 3-ring brass archival astrolabe suspended above the dais
    const astrolabeRoot = new THREE.Group();
    astrolabeRoot.position.set(0, Math.max(2.68, H - 0.56), centerZ);
    astrolabeRoot.name = 'archive_brass_astrolabe';

    // Suspension rod anchored to ceiling
    const rodH = Math.max(0.28, H - astrolabeRoot.position.y);
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.032, rodH, 10),
      mats.agedBrass,
    );
    stem.position.y = rodH * 0.5 + 0.32;
    astrolabeRoot.add(stem);

    const ringOuter = new THREE.Mesh(
      new THREE.TorusGeometry(0.74, 0.024, 10, 40),
      mats.archiveGold,
    );
    ringOuter.rotation.x = Math.PI * 0.5;
    astrolabeRoot.add(ringOuter);

    const ringMid = new THREE.Mesh(
      new THREE.TorusGeometry(0.58, 0.02, 10, 36),
      mats.agedBrass,
    );
    ringMid.rotation.x = Math.PI * 0.34;
    astrolabeRoot.add(ringMid);

    const ringInner = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.018, 10, 32),
      mats.archiveGold,
    );
    ringInner.rotation.y = Math.PI * 0.25;
    astrolabeRoot.add(ringInner);

    // 4 cardinal compass needles on outer ring
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const needle = new THREE.Mesh(
        new THREE.ConeGeometry(0.028, 0.16, 4),
        mats.archiveGold,
      );
      needle.position.set(Math.sin(a) * 0.82, 0, Math.cos(a) * 0.82);
      needle.rotation.z = -Math.sin(a) * (Math.PI / 2);
      needle.rotation.x = Math.cos(a) * (Math.PI / 2);
      ringOuter.add(needle);
    }

    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xffdf96,
      emissive: 0xd99b38,
      emissiveIntensity: 1.45,
      roughness: 0.25,
      metalness: 0.65,
    });
    extraMats.push(coreMat);
    const coreCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), coreMat);
    astrolabeRoot.add(coreCrystal);

    group.add(astrolabeRoot);
    animatedRings.push(
      { obj: ringOuter, axis: 'z', speed: 0.14 },
      { obj: ringMid, axis: 'y', speed: -0.24 },
      { obj: ringInner, axis: 'x', speed: 0.31 },
      { obj: coreCrystal, axis: 'y', speed: 0.55 },
    );

    // 1C. Monumental North Focal Archival Wall Altar (velvet tapestry + 1984 brass seal crest + warm wall wash)
    const altar = new THREE.Group();
    altar.position.set(0, 0, -D / 2 + 0.09);

    const backdrop = new THREE.Mesh(
      createBeveledPanel(2.6, Math.min(2.75, H - 0.38), 0.09, 0.03, 0.012),
      mats.darkWood,
    );
    backdrop.position.set(0, Math.min(1.48, H * 0.46), 0);
    altar.add(backdrop);

    // Velvet ceremonial banner centered on focal wall
    const banner = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, Math.min(2.2, H - 0.78), 0.03),
      mats.archiveVelvet,
    );
    banner.position.set(0, Math.min(1.52, H * 0.47), 0.055);
    altar.add(banner);

    // Flanking gilded pilasters
    for (const sx of [-1.22, 1.22]) {
      const pilaster = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, Math.min(2.85, H - 0.25), 0.14),
        mats.archiveGold,
      );
      pilaster.position.set(sx, Math.min(1.45, H * 0.46), 0.03);
      altar.add(pilaster);
    }

    // Embossed circular brass archival seal crest with 8 golden rays
    const sealGroup = new THREE.Group();
    sealGroup.position.set(0, Math.min(1.88, H * 0.58), 0.09);
    const sealOuter = new THREE.Mesh(
      new THREE.TorusGeometry(0.36, 0.026, 10, 32),
      mats.archiveGold,
    );
    sealGroup.add(sealOuter);
    const sealInner = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.016, 8, 24),
      mats.agedBrass,
    );
    sealGroup.add(sealInner);
    const sealPlate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.21, 0.02, 24),
      mats.archiveSlate,
    );
    sealPlate.rotation.x = Math.PI / 2;
    sealGroup.add(sealPlate);
    for (let r = 0; r < 8; r++) {
      const a = (r * Math.PI) / 4;
      const ray = new THREE.Mesh(
        new THREE.BoxGeometry(0.018, 0.12, 0.016),
        mats.archiveGold,
      );
      ray.position.set(Math.sin(a) * 0.29, Math.cos(a) * 0.29, 0.01);
      ray.rotation.z = -a;
      sealGroup.add(ray);
    }
    altar.add(sealGroup);

    // Warm emissive brass sconce globes flanking the focal altar
    const sconceGlobeMat = new THREE.MeshStandardMaterial({
      color: 0xffe4ad,
      emissive: 0xe6a84c,
      emissiveIntensity: 1.6,
      roughness: 0.2,
    });
    extraMats.push(sconceGlobeMat);

    for (const sx of [-1.56, 1.56]) {
      const bracket = new THREE.Mesh(
        new THREE.BoxGeometry(0.07, 0.28, 0.14),
        mats.agedBrass,
      );
      bracket.position.set(sx, 1.88, 0.04);
      altar.add(bracket);

      const globe = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 12, 10),
        sconceGlobeMat,
      );
      globe.position.set(sx, 2.04, 0.11);
      altar.add(globe);
    }

    // Subtle warm museum wall-wash light bringing out the golden seal, dais & ledger
    const vaultWash = new THREE.PointLight(0xffd282, 4.2, 8.2, 1.6);
    vaultWash.position.set(0, 2.25, -D / 2 + 1.15);
    group.add(vaultWash);

    group.add(altar);

    registerInspectable(interactables, sealGroup, {
      id: 'inspect_archive_seal_1984',
      label: '一九八四封存檔案徽印',
      target: [0, Math.min(1.88, H * 0.58), -D / 2 + 0.18],
      cameraPos: [0, Math.min(1.75, H * 0.54), -D / 2 + 1.32],
      fov: 42,
      caption: '嵌於緋紅絨布之上的黃銅八芒封存徽印，象徵七處場域所有被抹除的證物匯流之所。',
    });

    // 1D. East & South wall gilded archival bay trim frames (East faces the west entry doorway directly!)
    for (const sideCfg of [
      { id: 'east', x: W / 2 - 0.08, z: 0, rotY: -Math.PI / 2, span: Math.min(2.6, D * 0.44) },
      { id: 'south', x: 0, z: D / 2 - 0.08, rotY: Math.PI, span: Math.min(2.6, W * 0.42) },
    ]) {
      const bay = new THREE.Group();
      bay.position.set(sideCfg.x, 1.55, sideCfg.z);
      bay.rotation.y = sideCfg.rotY;

      const topBar = new THREE.Mesh(new THREE.BoxGeometry(sideCfg.span, 0.055, 0.05), mats.archiveGold);
      topBar.position.y = 0.92;
      const botBar = new THREE.Mesh(new THREE.BoxGeometry(sideCfg.span, 0.055, 0.05), mats.archiveGold);
      botBar.position.y = -0.92;
      const leftBar = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.9, 0.05), mats.archiveGold);
      leftBar.position.x = -sideCfg.span * 0.5;
      const rightBar = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.9, 0.05), mats.archiveGold);
      rightBar.position.x = sideCfg.span * 0.5;
      const velvetInset = new THREE.Mesh(
        new THREE.BoxGeometry(sideCfg.span - 0.18, 1.72, 0.02),
        mats.archiveVelvet,
      );
      velvetInset.position.z = -0.01;
      bay.add(topBar, botBar, leftBar, rightBar, velvetInset);

      // Focal centerpiece emblem on the East bay (directly ahead of player spawn!)
      if (sideCfg.id === 'east') {
        const innerTrimTop = new THREE.Mesh(
          new THREE.BoxGeometry(sideCfg.span - 0.36, 0.02, 0.026),
          mats.agedBrass,
        );
        innerTrimTop.position.set(0, 0.72, 0.014);
        const innerTrimBot = new THREE.Mesh(
          new THREE.BoxGeometry(sideCfg.span - 0.36, 0.02, 0.026),
          mats.agedBrass,
        );
        innerTrimBot.position.set(0, -0.72, 0.014);
        bay.add(innerTrimTop, innerTrimBot);

        const eastSeal = new THREE.Group();
        eastSeal.position.set(0, 0.04, 0.03);
        const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.028, 10, 36), mats.archiveGold);
        const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.018, 8, 28), mats.agedBrass);
        const disc = new THREE.Mesh(
          new THREE.CylinderGeometry(0.24, 0.24, 0.022, 24),
          mats.archiveSlate,
        );
        disc.rotation.x = Math.PI / 2;
        const centerGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), mats.archiveGold);
        centerGem.position.z = 0.025;
        eastSeal.add(r1, r2, disc, centerGem);
        for (let r = 0; r < 8; r++) {
          const a = (r * Math.PI) / 4;
          const spoke = new THREE.Mesh(
            new THREE.BoxGeometry(0.022, 0.15, 0.016),
            mats.archiveGold,
          );
          spoke.position.set(Math.sin(a) * 0.34, Math.cos(a) * 0.34, 0.01);
          spoke.rotation.z = -a;
          eastSeal.add(spoke);
        }
        // Flanking archival pillar dividers inside the East bay
        for (const sx of [-0.78, 0.78]) {
          const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.026, 1.38, 0.025), mats.agedBrass);
          vBar.position.set(sx, 0, 0.015);
          bay.add(vBar);
        }
        bay.add(eastSeal);

        // Warm wash illuminating the East centerpiece seal
        const eastWash = new THREE.PointLight(0xffd78a, 3.2, 6.2, 1.6);
        eastWash.position.set(0, 0.35, 0.85);
        bay.add(eastWash);
      }

      group.add(bay);
    }
  }

  // ---------------------------------------------------------------------------
  // 2. L2 SEWER (indoor) — Vaulted Ceiling Ribs & Overhead Sluice Manifold
  // ---------------------------------------------------------------------------
  if (spec.theme === 'sewer' && !spec.isOutdoor) {
    const plan = computeOverheadRibPlan(W, D, H, 2.35);

    for (const zPos of plan.zPositions) {
      const ribGroup = new THREE.Group();
      ribGroup.position.set(0, 0, zPos);

      // Overhead transverse concrete/iron rib beam
      const topBeam = new THREE.Mesh(
        new THREE.BoxGeometry(plan.ribSpanX, 0.18, 0.22),
        mats.concreteTrim,
      );
      topBeam.position.set(0, plan.ribTopY - 0.08, 0);
      ribGroup.add(topBeam);

      // Angled arched haunch corbels meeting East & West walls
      for (const sx of [-1, 1]) {
        const haunch = new THREE.Mesh(
          new THREE.BoxGeometry(0.46, 0.16, 0.2),
          mats.rustedIron,
        );
        haunch.position.set(sx * (W / 2 - 0.28), plan.ribTopY - 0.24, 0);
        haunch.rotation.z = sx * 0.52;
        ribGroup.add(haunch);

        const wallBracket = new THREE.Mesh(
          new THREE.BoxGeometry(0.09, 0.38, 0.22),
          mats.darkIron,
        );
        wallBracket.position.set(sx * (W / 2 - 0.09), plan.ribTopY - 0.42, 0);
        ribGroup.add(wallBracket);
      }

      group.add(ribGroup);
    }

    // Overhead longitudinal cast-iron sluice pipe + brass pressure gauge dial
    const pipeX = W / 2 - 0.34;
    const pipeY = Math.max(2.34, H - 0.34);
    const pipeLen = Math.max(1.5, D - 0.5);
    const mainPipe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.09, pipeLen, 10),
      mats.rustedIron,
    );
    mainPipe.rotation.x = Math.PI / 2;
    mainPipe.position.set(pipeX, pipeY, 0);
    group.add(mainPipe);

    for (const zPos of plan.zPositions) {
      const flange = new THREE.Mesh(
        new THREE.CylinderGeometry(0.13, 0.13, 0.045, 10),
        mats.darkIron,
      );
      flange.rotation.x = Math.PI / 2;
      flange.position.set(pipeX, pipeY, zPos);
      group.add(flange);
    }

    // Brass pressure gauge facing the tunnel centerline
    const gaugeBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.085, 0.04, 14),
      mats.agedBrass,
    );
    gaugeBody.rotation.z = Math.PI / 2;
    gaugeBody.position.set(pipeX - 0.11, pipeY - 0.08, 0);
    group.add(gaugeBody);

    const gaugeFace = new THREE.Mesh(
      new THREE.CircleGeometry(0.072, 14),
      mats.gaugeFace,
    );
    gaugeFace.rotation.y = -Math.PI / 2;
    gaugeFace.position.set(pipeX - 0.132, pipeY - 0.08, 0);
    group.add(gaugeFace);
  }

  // ---------------------------------------------------------------------------
  // 3. L4 PRECINCT (indoor) — Cork Case Investigation Board & Brass Banker Lamp
  // ---------------------------------------------------------------------------
  if (spec.theme === 'precinct' && !spec.isOutdoor) {
    const boardSpot = selectClearWallForFeature(
      W,
      D,
      usedSides,
      ['west', 'east', 'north', 'south'],
      1.42,
      1.54,
    );

    if (boardSpot) {
      const board = new THREE.Group();
      board.position.set(boardSpot.x, boardSpot.y, boardSpot.z);
      board.rotation.y = boardSpot.rotY;

      const frame = new THREE.Mesh(
        createBeveledPanel(boardSpot.width, 0.92, 0.05, 0.02, 0.008),
        mats.agedWood,
      );
      board.add(frame);

      const cork = new THREE.Mesh(
        new THREE.BoxGeometry(boardSpot.width - 0.1, 0.82, 0.022),
        mats.cardboard,
      );
      cork.position.z = 0.02;
      board.add(cork);

      // Pinned evidence cards & case roster sheets
      const cards: { x: number; y: number; w: number; h: number; rot: number; mat: THREE.Material }[] = [
        { x: -0.44, y: 0.17, w: 0.28, h: 0.34, rot: 0.06, mat: mats.dutyRoster },
        { x: -0.05, y: 0.14, w: 0.34, h: 0.28, rot: -0.04, mat: mats.wallMapFragment },
        { x: 0.38, y: 0.16, w: 0.26, h: 0.3, rot: 0.05, mat: mats.oldPaper },
        { x: -0.26, y: -0.2, w: 0.26, h: 0.22, rot: -0.08, mat: mats.oldPaper },
        { x: 0.24, y: -0.19, w: 0.3, h: 0.23, rot: 0.04, mat: mats.deskPapers },
      ];

      for (const c of cards) {
        const paper = new THREE.Mesh(new THREE.BoxGeometry(c.w, c.h, 0.006), c.mat);
        paper.position.set(c.x, c.y, 0.036);
        paper.rotation.z = c.rot;
        board.add(paper);

        const pin = new THREE.Mesh(
          new THREE.CylinderGeometry(0.011, 0.011, 0.012, 8),
          mats.agedBrass,
        );
        pin.rotation.x = Math.PI / 2;
        pin.position.set(c.x, c.y + c.h * 0.4, 0.044);
        board.add(pin);
      }

      // Crimson investigation threads linking evidence nodes
      const threadPairs: [[number, number], [number, number]][] = [
        [[-0.44, 0.3], [-0.05, 0.25]],
        [[-0.05, 0.25], [0.38, 0.28]],
        [[-0.05, 0.25], [-0.26, -0.11]],
        [[-0.26, -0.11], [0.24, -0.1]],
        [[0.38, 0.28], [0.24, -0.1]],
      ];
      for (const [[x1, y1], [x2, y2]] of threadPairs) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        const len = Math.hypot(dx, dy);
        const thread = new THREE.Mesh(
          new THREE.BoxGeometry(len, 0.009, 0.006),
          mats.redIron,
        );
        thread.position.set((x1 + x2) * 0.5, (y1 + y2) * 0.5, 0.044);
        thread.rotation.z = Math.atan2(dy, dx);
        board.add(thread);
      }

      group.add(board);

      // Compute inspect camera offset cleanly inward from wall normal
      const nx = Math.sin(boardSpot.rotY);
      const nz = Math.cos(boardSpot.rotY);
      registerInspectable(interactables, board, {
        id: `inspect_${spec.id}_evidence_board`,
        label: '案件調查軟木證物板',
        target: [boardSpot.x + nx * 0.04, boardSpot.y, boardSpot.z + nz * 0.04],
        cameraPos: [boardSpot.x + nx * 1.15, boardSpot.y + 0.04, boardSpot.z + nz * 1.15],
        fov: 42,
        caption: '釘滿 1984 年嫌犯移送表、港區地圖殘片與紅線標記的警局軟木板，多處紀錄被人刻意撕去。',
      });
    }

    // Classic 1984 emerald-green glass banker desk lamp when office desk is present
    if (deskPos) {
      const bankerLamp = new THREE.Group();
      bankerLamp.position.set(deskPos.x + 0.42, deskPos.y, deskPos.z - 0.19);
      bankerLamp.rotation.y = -0.55;

      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.068, 0.082, 0.026, 12),
        mats.agedBrass,
      );
      base.position.y = 0.013;
      const neck = new THREE.Mesh(
        new THREE.CylinderGeometry(0.011, 0.014, 0.28, 8),
        mats.agedBrass,
      );
      neck.position.set(0, 0.15, -0.01);
      neck.rotation.x = 0.14;

      const shadeMat = new THREE.MeshStandardMaterial({
        color: 0x1c7a4e,
        emissive: 0x155c39,
        emissiveIntensity: 0.95,
        roughness: 0.18,
        metalness: 0.12,
      });
      extraMats.push(shadeMat);
      const shade = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.068, 0.19, 10, 1, false, 0, Math.PI),
        shadeMat,
      );
      shade.rotation.z = Math.PI / 2;
      shade.position.set(0, 0.285, 0.025);

      bankerLamp.add(base, neck, shade);
      group.add(bankerLamp);
    }
  }

  // ---------------------------------------------------------------------------
  // 4. L5 TRAIN (indoor) — Freight-Car Wall Stanchions, Door Rail & Swaying Chains
  // ---------------------------------------------------------------------------
  if (spec.theme === 'train' && !spec.isOutdoor) {
    const plan = computeOverheadRibPlan(W, D, H, 2.05);

    for (let idx = 0; idx < plan.zPositions.length; idx++) {
      const zPos = plan.zPositions[idx];
      // Overhead steel roof carline bow
      const carline = new THREE.Mesh(
        new THREE.BoxGeometry(plan.ribSpanX, 0.11, 0.12),
        mats.darkIron,
      );
      carline.position.set(0, plan.ribTopY - 0.05, zPos);
      group.add(carline);

      // Vertical side-wall freight stanchions (skip doorway center band when east/west has door)
      for (const sx of [-1, 1]) {
        const side: WallSide = sx < 0 ? 'west' : 'east';
        if (usedSides.has(side) && Math.abs(zPos) < 0.88) continue;

        const stanchion = new THREE.Mesh(
          new THREE.BoxGeometry(0.09, Math.max(2.0, H - 0.16), 0.1),
          mats.railcarSteel,
        );
        stanchion.position.set(sx * (W / 2 - 0.07), (H - 0.16) * 0.5, zPos);
        group.add(stanchion);

        // Corner gusset bracket
        const gusset = new THREE.Mesh(
          new THREE.BoxGeometry(0.24, 0.08, 0.08),
          mats.darkIron,
        );
        gusset.position.set(sx * (W / 2 - 0.18), plan.ribTopY - 0.14, zPos);
        gusset.rotation.z = sx * 0.58;
        group.add(gusset);
      }

      // Gently swaying suspended cargo tie-down chains near ceiling edges
      if (idx % 2 === 0 && H >= 2.7) {
        const chainPivot = new THREE.Group();
        const sideX = idx % 4 === 0 ? -W / 2 + 0.32 : W / 2 - 0.32;
        chainPivot.position.set(sideX, plan.ribTopY - 0.1, zPos);

        const chainLen = Math.min(0.62, H - 2.25);
        for (let l = 0; l < 4; l++) {
          const link = new THREE.Mesh(
            new THREE.TorusGeometry(0.026, 0.008, 6, 10),
            mats.rustedIron,
          );
          link.position.y = -(l + 0.5) * (chainLen / 4);
          link.rotation.y = l % 2 === 0 ? 0 : Math.PI / 2;
          chainPivot.add(link);
        }
        group.add(chainPivot);
        swayingChains.push({ obj: chainPivot, phase: idx * 1.4, amp: 0.045 });
      }
    }

    // Overhead sliding freight-door track rail running along East upper wall
    const trackRail = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.07, Math.max(1.8, D - 0.6)),
      mats.rustedIron,
    );
    trackRail.position.set(W / 2 - 0.11, Math.min(2.38, H - 0.28), 0);
    group.add(trackRail);
  }

  // ---------------------------------------------------------------------------
  // 5. L6 DOCK (indoor warehouses & sheds) — Steel Warren Roof Trusses & Pulley Hook
  // ---------------------------------------------------------------------------
  if (spec.theme === 'dock' && !spec.isOutdoor) {
    const plan = computeOverheadRibPlan(W, D, H, 2.55);
    const trussH = Math.min(0.36, Math.max(0.2, H - 2.32));

    for (const zPos of plan.zPositions) {
      const truss = new THREE.Group();
      truss.position.set(0, plan.ribTopY, zPos);

      // Top & bottom chords
      const topChord = new THREE.Mesh(
        new THREE.BoxGeometry(plan.ribSpanX, 0.07, 0.12),
        mats.darkIron,
      );
      topChord.position.y = -0.04;
      const botChord = new THREE.Mesh(
        new THREE.BoxGeometry(plan.ribSpanX, 0.07, 0.11),
        mats.darkIron,
      );
      botChord.position.y = -trussH;
      truss.add(topChord, botChord);

      // Diagonal Warren web struts
      const bayCount = Math.max(4, Math.min(8, Math.floor(plan.ribSpanX / 0.9)));
      const bayW = plan.ribSpanX / bayCount;
      const diagLen = Math.hypot(bayW, trussH - 0.04);
      const diagAngle = Math.atan2(trussH - 0.04, bayW);
      for (let b = 0; b < bayCount; b++) {
        const bx = -plan.ribSpanX / 2 + (b + 0.5) * bayW;
        const strut = new THREE.Mesh(
          new THREE.BoxGeometry(diagLen, 0.042, 0.06),
          mats.rustedIron,
        );
        strut.position.set(bx, -(trussH + 0.04) * 0.5, 0);
        strut.rotation.z = b % 2 === 0 ? diagAngle : -diagAngle;
        truss.add(strut);
      }

      group.add(truss);
    }

    // Overhead maritime pulley sheave & hazard-striped hoist block (high clear headroom)
    if (H >= 2.95) {
      const hoistPivot = new THREE.Group();
      hoistPivot.position.set(W * 0.18, plan.ribTopY - trussH, -D * 0.12);

      const cable = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.012, 0.34, 6),
        mats.darkIron,
      );
      cable.position.y = -0.17;
      const block = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.18, 0.12),
        mats.safetyYellow,
      );
      block.position.y = -0.38;
      const sheave = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, 0.14, 12),
        mats.agedBrass,
      );
      sheave.rotation.x = Math.PI / 2;
      sheave.position.y = -0.38;
      const hook = new THREE.Mesh(
        new THREE.TorusGeometry(0.052, 0.016, 8, 14, Math.PI * 1.45),
        mats.darkIron,
      );
      hook.position.y = -0.52;
      hook.rotation.z = Math.PI * 0.6;

      hoistPivot.add(cable, block, sheave, hook);
      group.add(hoistPivot);
      swayingChains.push({ obj: hoistPivot, phase: 0.7, amp: 0.025 });
    }
  }

  return {
    update: (dt: number, elapsed: number) => {
      for (const item of animatedRings) {
        item.obj.rotation[item.axis] += item.speed * dt;
      }
      for (const ch of swayingChains) {
        ch.obj.rotation.z = Math.sin(elapsed * 1.9 + ch.phase) * ch.amp;
        ch.obj.rotation.x = Math.cos(elapsed * 1.35 + ch.phase) * (ch.amp * 0.55);
      }
    },
  };
}
