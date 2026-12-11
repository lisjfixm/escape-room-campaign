import * as THREE from 'three';

export interface MaterialLibrary {
  blockWall: THREE.MeshStandardMaterial;
  plasterWall: THREE.MeshStandardMaterial;
  corridorTile: THREE.MeshStandardMaterial;
  corridorPlaster: THREE.MeshStandardMaterial;
  guardPlaster: THREE.MeshStandardMaterial;
  gatePlaster: THREE.MeshStandardMaterial;
  rustedIron: THREE.MeshStandardMaterial;
  darkIron: THREE.MeshStandardMaterial;
  redIron: THREE.MeshStandardMaterial;
  cabinetIron: THREE.MeshStandardMaterial;
  agedWood: THREE.MeshStandardMaterial;
  darkWood: THREE.MeshStandardMaterial;
  wornConcreteFloor: THREE.MeshStandardMaterial;
  yardConcrete: THREE.MeshStandardMaterial;
  linoleum: THREE.MeshStandardMaterial;
  enamelware: THREE.MeshStandardMaterial;
  oldPaper: THREE.MeshStandardMaterial;
  oldGlass: THREE.MeshStandardMaterial;
  agedFabric: THREE.MeshStandardMaterial;
  strawMat: THREE.MeshStandardMaterial;
  agedRubber: THREE.MeshStandardMaterial;
  agedBrass: THREE.MeshStandardMaterial;
  agedPorcelain: THREE.MeshStandardMaterial;
  murkyWater: THREE.MeshStandardMaterial;
  barrierStripe: THREE.MeshStandardMaterial;
  monitorCorridor: THREE.MeshStandardMaterial;
  monitorYard: THREE.MeshStandardMaterial;
  keypadLocked: THREE.MeshStandardMaterial;
  keypadUnlocked: THREE.MeshStandardMaterial;
  alarmIdle: THREE.MeshStandardMaterial;
  alarmTriggered: THREE.MeshStandardMaterial;
  wallCarving: THREE.MeshStandardMaterial;
  dutyRoster: THREE.MeshStandardMaterial;
  breakerMap: THREE.MeshStandardMaterial;
  contactShadow: THREE.MeshBasicMaterial;
  dustMoteTexture: THREE.CanvasTexture;
  fenceWire: THREE.MeshStandardMaterial;
  concreteTrim: THREE.MeshStandardMaterial;
  corrugatedIron: THREE.MeshStandardMaterial;
  waterPuddle: THREE.MeshStandardMaterial;
  cardboard: THREE.MeshStandardMaterial;
  copperPipe: THREE.MeshStandardMaterial;
  darkLeather: THREE.MeshStandardMaterial;
  safetyYellow: THREE.MeshStandardMaterial;
  weedGreen: THREE.MeshStandardMaterial;
  mirrorGlass: THREE.MeshStandardMaterial;
  tallyMarks: THREE.MeshStandardMaterial;
  prisonRulesPoster: THREE.MeshStandardMaterial;
  clockFace: THREE.MeshStandardMaterial;
  gaugeFace: THREE.MeshStandardMaterial;
  wallDoodle: THREE.MeshStandardMaterial;
  floorCrack: THREE.MeshStandardMaterial;
  wallMapFragment: THREE.MeshStandardMaterial;
  deskPapers: THREE.MeshStandardMaterial;
  logbookPages: THREE.MeshStandardMaterial;
  deskCard: THREE.MeshStandardMaterial;
  yardGraffiti: THREE.MeshStandardMaterial;
  // Campaign expansion materials (L2..L6 + Hidden Archive)
  sewerBrick: THREE.MeshStandardMaterial;
  sewerStone: THREE.MeshStandardMaterial;
  townStucco: THREE.MeshStandardMaterial;
  asphalt: THREE.MeshStandardMaterial;
  shopWood: THREE.MeshStandardMaterial;
  pharmacyTile: THREE.MeshStandardMaterial;
  precinctFloor: THREE.MeshStandardMaterial;
  railcarSteel: THREE.MeshStandardMaterial;
  reeferSteel: THREE.MeshStandardMaterial;
  containerBlue: THREE.MeshStandardMaterial;
  containerRust: THREE.MeshStandardMaterial;
  pierPlank: THREE.MeshStandardMaterial;
  archiveSlate: THREE.MeshStandardMaterial;
  archiveGold: THREE.MeshStandardMaterial;
  archiveVelvet: THREE.MeshStandardMaterial;
  // v1.1.0 Director's Cut precision PBR materials
  brushedSteel: THREE.MeshStandardMaterial;
  agedCopper: THREE.MeshStandardMaterial;
  enamelCream: THREE.MeshStandardMaterial;
  leatherBound: THREE.MeshStandardMaterial;
  frostedGlass: THREE.MeshPhysicalMaterial;
  patinaBronze: THREE.MeshStandardMaterial;
  agedOak: THREE.MeshStandardMaterial;
  oxidizedZinc: THREE.MeshStandardMaterial;
  amberGlass: THREE.MeshPhysicalMaterial;
  brushedNickel: THREE.MeshStandardMaterial;
  cobaltEnamel: THREE.MeshStandardMaterial;
  weatheredTeak: THREE.MeshStandardMaterial;
  frostedQuartz: THREE.MeshPhysicalMaterial;
  copperVerdi: THREE.MeshStandardMaterial;
  slateTile: THREE.MeshStandardMaterial;
  mahoganyLacquer: THREE.MeshStandardMaterial;
  crimsonBakelite: THREE.MeshStandardMaterial;
  weatheredBrass: THREE.MeshStandardMaterial;
  enamelIvory: THREE.MeshStandardMaterial;
  gunmetalSteel: THREE.MeshStandardMaterial;
  agedCanvas: THREE.MeshStandardMaterial;
  refreshTextures: () => void;
  dispose: () => void;
}

// Deterministic pseudo-random generator for reproducible procedural textures
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX: number,
  repeatY: number,
  maxAniso: number,
  textures: THREE.Texture[],
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.min(8, maxAniso);
  tex.needsUpdate = true;
  textures.push(tex);
  return tex;
}

function drawNoiseOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  rand: () => number,
  count: number,
  colorA: string,
  colorB: string,
  maxRadius = 3,
) {
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = rand() > 0.5 ? colorA : colorB;
    const x = rand() * w;
    const y = rand() * h;
    const r = 0.6 + rand() * maxRadius;
    ctx.fillRect(x, y, r, r);
  }
}

export function createMaterialLibrary(
  renderer: THREE.WebGLRenderer,
): MaterialLibrary {
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const textures: THREE.Texture[] = [];
  const materials: THREE.Material[] = [];

  const track = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // --- M1: Concrete Block Wall (block_wall) ---
  // Base #6b655c, dark #4a453f, damp #3d4440, rust #7a5a3a
  const makeBlockWall = () => {
    const [c, ctx] = makeCanvas(512, 512);
    const [b, bctx] = makeCanvas(512, 512);
    const rand = mulberry32(101);

    ctx.fillStyle = '#48443e'; // mortar joints
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#383838';
    bctx.fillRect(0, 0, 512, 512);

    const rows = 8;
    const cols = 4;
    const rh = 512 / rows;
    const cw = 512 / cols;
    const mortar = 4;

    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (cw * 0.5);
      for (let col = -1; col <= cols; col++) {
        const bx = col * cw + offset + mortar;
        const by = r * rh + mortar;
        const bw = cw - mortar * 2;
        const bh = rh - mortar * 2;

        const shade = Math.floor((rand() - 0.5) * 20);
        const warm = Math.floor((rand() - 0.5) * 6);
        ctx.fillStyle = `rgb(${104 + shade + warm}, ${99 + shade}, ${91 + shade - warm})`;
        ctx.fillRect(bx, by, bw, bh);

        const bumpVal = 178 + Math.floor((rand() - 0.5) * 30);
        bctx.fillStyle = `rgb(${bumpVal},${bumpVal},${bumpVal})`;
        bctx.fillRect(bx, by, bw, bh);

        // Subtle aged limewash remnants & mineral stains per block
        if (rand() > 0.42) {
          const g = ctx.createRadialGradient(
            bx + bw * rand(),
            by + bh * rand(),
            3,
            bx + bw * 0.5,
            by + bh * 0.5,
            bw * 0.6,
          );
          g.addColorStop(0, `rgba(148, 143, 132, ${0.12 + rand() * 0.16})`);
          g.addColorStop(1, 'rgba(148, 143, 132, 0)');
          ctx.fillStyle = g;
          ctx.fillRect(bx, by, bw, bh);
        }
      }
    }

    // Seamless periodic damp/moss blotches wrapped across 512px tile edges
    for (let i = 0; i < 18; i++) {
      const mx = rand() * 512;
      const my = rand() * 512;
      const mr = 28 + rand() * 68;
      const tint = rand() > 0.35 ? 'rgba(56, 65, 59, 0.32)' : 'rgba(122, 90, 58, 0.25)';
      for (const ox of [-512, 0, 512]) {
        for (const oy of [-512, 0, 512]) {
          const px = mx + ox;
          const py = my + oy;
          if (px + mr < 0 || px - mr > 512 || py + mr < 0 || py - mr > 512) continue;
          const g = ctx.createRadialGradient(px, py, 4, px, py, mr);
          g.addColorStop(0, tint);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(px, py, mr, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Subtle rust drip streaks
    for (let i = 0; i < 5; i++) {
      const rx = rand() * 512;
      const ry = rand() * 340;
      const len = 70 + rand() * 90;
      const g = ctx.createLinearGradient(rx, ry, rx, ry + len);
      g.addColorStop(0, 'rgba(122, 90, 58, 0.28)');
      g.addColorStop(1, 'rgba(122, 90, 58, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(rx - 3, ry, 5 + rand() * 6, len);
    }

    drawNoiseOverlay(ctx, 512, 512, rand, 2400, 'rgba(34,32,28,0.18)', 'rgba(182,176,164,0.11)', 2.4);
    drawNoiseOverlay(bctx, 512, 512, rand, 1800, 'rgba(90,90,90,0.35)', 'rgba(235,235,235,0.22)', 2);

    const map = finalizeTexture(c, true, 1, 1, maxAniso, textures);
    const bumpMap = finalizeTexture(b, false, 1, 1, maxAniso, textures);
    return track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map,
        bumpMap,
        bumpScale: 0.032,
        roughness: 0.9,
        metalness: 0.0,
      }),
    );
  };

  // --- M2: Aged Lime Plaster Wall (plaster_wall + tinted variants) ---
  const makePlaster = (baseHex: string, stainHex: string, seed: number) => {
    const [c, ctx] = makeCanvas(512, 512);
    const [b, bctx] = makeCanvas(512, 512);
    const rand = mulberry32(seed);

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#c4c4c4';
    bctx.fillRect(0, 0, 512, 512);

    // Layered seamless periodic grime & moisture clouds (zero tile seams!)
    for (let i = 0; i < 64; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const rad = 22 + rand() * 88;
      for (const ox of [-512, 0, 512]) {
        for (const oy of [-512, 0, 512]) {
          const px = x + ox;
          const py = y + oy;
          if (px + rad < 0 || px - rad > 512 || py + rad < 0 || py - rad > 512) continue;
          const g = ctx.createRadialGradient(px, py, 2, px, py, rad);
          g.addColorStop(0, stainHex);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(px, py, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Irregular ragged peeled plaster patches exposing weathered brick beneath
    for (let i = 0; i < 3; i++) {
      const cx = 64 + rand() * 384;
      const cy = 64 + rand() * 384;
      ctx.save();
      ctx.beginPath();
      const pts = 11;
      for (let p = 0; p < pts; p++) {
        const ang = (p / pts) * Math.PI * 2;
        const rad = 18 + rand() * 24;
        const px = cx + Math.cos(ang) * rad * 1.25;
        const py = cy + Math.sin(ang) * rad * 0.85;
        if (p === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(78, 72, 63, 0.72)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(176, 170, 158, 0.35)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      bctx.fillStyle = '#707070';
      bctx.beginPath();
      bctx.arc(cx, cy, 22, 0, Math.PI * 2);
      bctx.fill();
    }

    // Fine organic branching hairline cracks (subtle & natural)
    for (let i = 0; i < 11; i++) {
      let cx = rand() * 512;
      let cy = rand() * 512;
      let angle = rand() * Math.PI * 2;
      ctx.strokeStyle = 'rgba(38, 36, 32, 0.34)';
      bctx.strokeStyle = '#4a4a4a';
      ctx.lineWidth = 0.75 + rand() * 0.7;
      bctx.lineWidth = 1.4;
      ctx.beginPath();
      bctx.beginPath();
      ctx.moveTo(cx, cy);
      bctx.moveTo(cx, cy);
      for (let s = 0; s < 14; s++) {
        angle += (rand() - 0.5) * 0.85;
        const step = 6 + rand() * 14;
        cx += Math.cos(angle) * step;
        cy += Math.sin(angle) * step;
        ctx.lineTo(cx, cy);
        bctx.lineTo(cx, cy);
      }
      ctx.stroke();
      bctx.stroke();
    }

    drawNoiseOverlay(ctx, 512, 512, rand, 2400, 'rgba(30,28,24,0.14)', 'rgba(218,212,200,0.1)', 2);
    drawNoiseOverlay(bctx, 512, 512, rand, 1600, 'rgba(130,130,130,0.3)', 'rgba(235,235,235,0.2)', 2);

    const map = finalizeTexture(c, true, 1, 1, maxAniso, textures);
    const bumpMap = finalizeTexture(b, false, 1, 1, maxAniso, textures);
    return track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map,
        bumpMap,
        bumpScale: 0.022,
        roughness: 0.9,
        metalness: 0.0,
      }),
    );
  };

  // --- Corridor Lower Dark Green Glazed Wall Tiles ---
  const makeCorridorTile = () => {
    const [c, ctx] = makeCanvas(512, 256);
    const [b, bctx] = makeCanvas(512, 256);
    const rand = mulberry32(204);

    ctx.fillStyle = '#1b201e';
    ctx.fillRect(0, 0, 512, 256);
    bctx.fillStyle = '#303030';
    bctx.fillRect(0, 0, 512, 256);

    const cols = 8;
    const rows = 4;
    const tw = 512 / cols;
    const th = 256 / rows;
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const s = Math.floor((rand() - 0.5) * 14);
        ctx.fillStyle = `rgb(${43 + s}, ${66 + s}, ${56 + s})`;
        ctx.fillRect(col * tw + 2, r * th + 2, tw - 4, th - 4);
        bctx.fillStyle = '#d8d8d8';
        bctx.fillRect(col * tw + 2, r * th + 2, tw - 4, th - 4);

        // Chipped tile corners
        if (rand() > 0.78) {
          ctx.fillStyle = '#5c5850';
          ctx.fillRect(col * tw + 2, r * th + 2, 10, 8);
        }
      }
    }
    drawNoiseOverlay(ctx, 512, 256, rand, 700, 'rgba(20,25,22,0.18)', 'rgba(130,150,140,0.08)', 2);
    const map = finalizeTexture(c, true, 4, 1, maxAniso, textures);
    const bumpMap = finalizeTexture(b, false, 4, 1, maxAniso, textures);
    return track(
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        map,
        bumpMap,
        bumpScale: 0.015,
        roughness: 0.36,
        metalness: 0.04,
        clearcoat: 0.65,
        clearcoatRoughness: 0.22,
      }),
    );
  };

  // --- M3: Rusted Iron (rusted_iron + variants) ---
  const makeRustedIron = (baseHex: string, rustStrength: number, seed: number) => {
    const [c, ctx] = makeCanvas(256, 256);
    const [b, bctx] = makeCanvas(256, 256);
    const rand = mulberry32(seed);

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    bctx.fillStyle = '#909090';
    bctx.fillRect(0, 0, 256, 256);

    // Red-brown rust blisters
    const count = Math.floor(38 * rustStrength);
    for (let i = 0; i < count; i++) {
      const x = rand() * 256;
      const y = rand() * 256;
      const rad = 8 + rand() * 34;
      const g = ctx.createRadialGradient(x, y, 1, x, y, rad);
      g.addColorStop(0, 'rgba(128, 66, 36, 0.72)');
      g.addColorStop(0.6, 'rgba(94, 52, 34, 0.42)');
      g.addColorStop(1, 'rgba(94, 52, 34, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();

      bctx.fillStyle = 'rgba(220,220,220,0.45)';
      bctx.beginPath();
      bctx.arc(x, y, rad * 0.65, 0, Math.PI * 2);
      bctx.fill();
    }

    // Exposed silvery metal edge scuffs
    for (let i = 0; i < 24; i++) {
      ctx.strokeStyle = 'rgba(155, 160, 162, 0.35)';
      ctx.lineWidth = 1;
      const x = rand() * 256;
      const y = rand() * 256;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rand() - 0.5) * 35, y + (rand() - 0.5) * 14);
      ctx.stroke();
    }

    drawNoiseOverlay(ctx, 256, 256, rand, 800, 'rgba(30,24,20,0.25)', 'rgba(160,110,75,0.18)', 2);
    const map = finalizeTexture(c, true, 1, 1, maxAniso, textures);
    const bumpMap = finalizeTexture(b, false, 1, 1, maxAniso, textures);
    return track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map,
        bumpMap,
        bumpScale: 0.025,
        roughness: 0.64,
        metalness: 0.7,
      }),
    );
  };

  // --- M4: Aged Wood (aged_wood) ---
  const makeAgedWood = (baseHex: string, seed: number) => {
    const [c, ctx] = makeCanvas(512, 512);
    const [b, bctx] = makeCanvas(512, 512);
    const rand = mulberry32(seed);

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#a0a0a0';
    bctx.fillRect(0, 0, 512, 512);

    const planks = 6;
    const ph = 512 / planks;
    for (let p = 0; p < planks; p++) {
      const y = p * ph;
      // Plank seam
      ctx.fillStyle = 'rgba(24, 18, 13, 0.8)';
      ctx.fillRect(0, y, 512, 3);
      bctx.fillStyle = '#252525';
      bctx.fillRect(0, y, 512, 4);

      // Wood grain lines
      for (let g = 0; g < 16; g++) {
        const gy = y + 4 + rand() * (ph - 8);
        ctx.strokeStyle = rand() > 0.5 ? 'rgba(42, 30, 20, 0.35)' : 'rgba(135, 110, 82, 0.22)';
        ctx.lineWidth = 1 + rand() * 1.8;
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.bezierCurveTo(170, gy + (rand() - 0.5) * 8, 340, gy + (rand() - 0.5) * 8, 512, gy);
        ctx.stroke();
      }
    }
    drawNoiseOverlay(ctx, 512, 512, rand, 900, 'rgba(28,22,16,0.16)', 'rgba(150,130,105,0.12)', 2);
    const map = finalizeTexture(c, true, 1.5, 1.5, maxAniso, textures);
    const bumpMap = finalizeTexture(b, false, 1.5, 1.5, maxAniso, textures);
    return track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map,
        bumpMap,
        bumpScale: 0.02,
        roughness: 0.78,
        metalness: 0.0,
      }),
    );
  };

  // --- M5: Worn Concrete Floor (300x300 tile grid or outdoor yard) ---
  const makeConcreteFloor = (withGrid: boolean, withMoss: boolean, seed: number) => {
    const [c, ctx] = makeCanvas(512, 512);
    const [b, bctx] = makeCanvas(512, 512);
    const [r, rctx] = makeCanvas(512, 512);
    const rand = mulberry32(seed);

    ctx.fillStyle = withMoss ? '#5d605b' : '#66635c';
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#b4b4b4';
    bctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#d4d4d4'; // rough ~0.83
    rctx.fillRect(0, 0, 512, 512);

    if (withGrid) {
      const cells = 4;
      const step = 512 / cells;
      ctx.strokeStyle = 'rgba(42, 40, 36, 0.72)';
      ctx.lineWidth = 4;
      bctx.strokeStyle = '#383838';
      bctx.lineWidth = 4;
      for (let i = 0; i <= cells; i++) {
        ctx.beginPath();
        ctx.moveTo(i * step, 0);
        ctx.lineTo(i * step, 512);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * step);
        ctx.lineTo(512, i * step);
        ctx.stroke();

        bctx.beginPath();
        bctx.moveTo(i * step, 0);
        bctx.lineTo(i * step, 512);
        bctx.stroke();
        bctx.beginPath();
        bctx.moveTo(0, i * step);
        bctx.lineTo(512, i * step);
        bctx.stroke();
      }
    }

    // Damp/oil/moss patches & glossy worn spots
    for (let i = 0; i < 24; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const rad = 20 + rand() * 68;
      const isMoss = withMoss && rand() > 0.58;
      const g = ctx.createRadialGradient(x, y, 2, x, y, rad);
      g.addColorStop(0, isMoss ? 'rgba(54, 72, 48, 0.45)' : 'rgba(45, 44, 40, 0.35)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();

      // Damp spots are smoother (lower roughness)
      if (!isMoss && rand() > 0.45) {
        rctx.fillStyle = 'rgba(130, 130, 130, 0.45)';
        rctx.beginPath();
        rctx.arc(x, y, rad * 0.7, 0, Math.PI * 2);
        rctx.fill();
      }
    }

    // Fine cracks
    ctx.strokeStyle = 'rgba(34, 32, 29, 0.65)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 8; i++) {
      let cx = rand() * 512;
      let cy = rand() * 512;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      for (let s = 0; s < 6; s++) {
        cx += (rand() - 0.5) * 70;
        cy += (rand() - 0.5) * 70;
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }

    drawNoiseOverlay(ctx, 512, 512, rand, 1800, 'rgba(36,34,30,0.16)', 'rgba(170,165,155,0.12)', 2.2);
    const rep = withMoss ? 4 : 3;
    const map = finalizeTexture(c, true, rep, rep, maxAniso, textures);
    const bumpMap = finalizeTexture(b, false, rep, rep, maxAniso, textures);
    const roughnessMap = finalizeTexture(r, false, rep, rep, maxAniso, textures);
    return track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map,
        bumpMap,
        bumpScale: 0.02,
        roughnessMap,
        roughness: 0.82,
        metalness: 0.0,
      }),
    );
  };

  // --- M6: Linoleum (corridor rolled floor, dark grey-blue with worn center sheen) ---
  const makeLinoleum = () => {
    const [c, ctx] = makeCanvas(512, 512);
    const [r, rctx] = makeCanvas(512, 512);
    const rand = mulberry32(601);

    ctx.fillStyle = '#384247';
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#c8c8c8'; // dirty edges ~0.78
    rctx.fillRect(0, 0, 512, 512);

    // Buffed central footpath (smoother roughness 0.42)
    const centerGrad = ctx.createLinearGradient(0, 0, 512, 0);
    centerGrad.addColorStop(0, 'rgba(20,24,26,0.48)');
    centerGrad.addColorStop(0.28, 'rgba(85,95,100,0.12)');
    centerGrad.addColorStop(0.5, 'rgba(105,115,120,0.22)');
    centerGrad.addColorStop(0.72, 'rgba(85,95,100,0.12)');
    centerGrad.addColorStop(1, 'rgba(20,24,26,0.48)');
    ctx.fillStyle = centerGrad;
    ctx.fillRect(0, 0, 512, 512);

    rctx.fillStyle = '#707070';
    rctx.fillRect(140, 0, 232, 512);

    // Seam lines across corridor
    ctx.strokeStyle = 'rgba(22, 26, 28, 0.7)';
    ctx.lineWidth = 3;
    for (let y = 128; y < 512; y += 128) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }

    drawNoiseOverlay(ctx, 512, 512, rand, 1200, 'rgba(25,30,33,0.2)', 'rgba(120,130,136,0.14)', 2);
    const map = finalizeTexture(c, true, 1, 4, maxAniso, textures);
    const roughnessMap = finalizeTexture(r, false, 1, 4, maxAniso, textures);
    return track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map,
        roughnessMap,
        roughness: 0.72,
        metalness: 0.05,
      }),
    );
  };

  // --- M10: Straw Mat / Aged Fabric ---
  const makeFabric = (baseHex: string, weaveHex: string, seed: number) => {
    const [c, ctx] = makeCanvas(256, 256);
    const [b, bctx] = makeCanvas(256, 256);
    const rand = mulberry32(seed);

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    bctx.fillStyle = '#888888';
    bctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = weaveHex;
    bctx.strokeStyle = '#d4d4d4';
    for (let i = 0; i < 256; i += 6) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(256, i);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();

      bctx.beginPath();
      bctx.moveTo(0, i);
      bctx.lineTo(256, i);
      bctx.stroke();
    }
    drawNoiseOverlay(ctx, 256, 256, rand, 700, 'rgba(35,30,24,0.18)', 'rgba(180,170,145,0.12)', 2);
    const map = finalizeTexture(c, true, 2, 2, maxAniso, textures);
    const bumpMap = finalizeTexture(b, false, 2, 2, maxAniso, textures);
    return track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map,
        bumpMap,
        bumpScale: 0.015,
        roughness: 0.92,
        metalness: 0.0,
      }),
    );
  };

  // --- Barrier Yellow-Black Hazard Stripes ---
  const makeBarrierStripe = () => {
    const [c, ctx] = makeCanvas(256, 64);
    ctx.fillStyle = '#a88a32';
    ctx.fillRect(0, 0, 256, 64);
    ctx.fillStyle = '#242523';
    for (let x = -64; x < 320; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 24, 0);
      ctx.lineTo(x + 4, 64);
      ctx.lineTo(x - 20, 64);
      ctx.closePath();
      ctx.fill();
    }
    // Grime overlay
    ctx.fillStyle = 'rgba(40,36,28,0.28)';
    ctx.fillRect(0, 0, 256, 64);
    const map = finalizeTexture(c, true, 3, 1, maxAniso, textures);
    return track(new THREE.MeshStandardMaterial({ color: 0xffffff, map, roughness: 0.55, metalness: 0.25 }));
  };

  // --- CRT Monitor Textures (view_corridor vs view_yard) ---
  const makeMonitorTexture = (mode: 'corridor' | 'yard') => {
    const [c, ctx] = makeCanvas(256, 192);
    ctx.fillStyle = '#0c1411';
    ctx.fillRect(0, 0, 256, 192);

    if (mode === 'corridor') {
      // Perspective corridor wireframe/silhouette in monochrome CRT green-grey
      ctx.strokeStyle = '#6f9c82';
      ctx.lineWidth = 2;
      ctx.strokeRect(10, 10, 236, 172);
      ctx.beginPath();
      ctx.moveTo(10, 10);
      ctx.lineTo(86, 62);
      ctx.moveTo(246, 10);
      ctx.lineTo(170, 62);
      ctx.moveTo(10, 182);
      ctx.lineTo(86, 134);
      ctx.moveTo(246, 182);
      ctx.lineTo(170, 134);
      ctx.stroke();
      ctx.strokeRect(86, 62, 84, 72);
      // Cell bars on sides
      for (let x = 28; x <= 72; x += 14) {
        ctx.beginPath();
        ctx.moveTo(x, 26);
        ctx.lineTo(x, 166);
        ctx.stroke();
      }
      ctx.fillStyle = '#9ac4ab';
      ctx.font = 'bold 14px monospace';
      ctx.fillText('CAM-02  走廊北段', 18, 30);
      ctx.font = '11px monospace';
      ctx.fillText('PATROL CYCLE: 10s', 18, 172);
    } else {
      // Yard camera feed showing fence, breaker box & spotlight sweep
      ctx.strokeStyle = '#7ba892';
      ctx.lineWidth = 2;
      ctx.strokeRect(10, 10, 236, 172);
      // Fence grid
      ctx.strokeStyle = 'rgba(130, 180, 155, 0.55)';
      ctx.lineWidth = 1;
      for (let x = 24; x < 235; x += 18) {
        ctx.beginPath();
        ctx.moveTo(x, 42);
        ctx.lineTo(x, 118);
        ctx.stroke();
      }
      for (let y = 50; y <= 118; y += 17) {
        ctx.beginPath();
        ctx.moveTo(24, y);
        ctx.lineTo(232, y);
        ctx.stroke();
      }
      // Spotlight cone
      const cone = ctx.createRadialGradient(180, 136, 4, 180, 136, 54);
      cone.addColorStop(0, 'rgba(190, 235, 200, 0.55)');
      cone.addColorStop(1, 'rgba(190, 235, 200, 0)');
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.arc(180, 136, 54, 0, Math.PI * 2);
      ctx.fill();
      // Breaker box callout
      ctx.strokeStyle = '#d9b566';
      ctx.lineWidth = 2;
      ctx.strokeRect(34, 88, 28, 32);
      ctx.fillStyle = '#e5cf8e';
      ctx.font = 'bold 13px monospace';
      ctx.fillText('CAM-04  放風場圍牆', 18, 30);
      ctx.font = '11px monospace';
      ctx.fillText('電網: 通電 | 西北斷電箱', 18, 172);
    }

    // Scanlines & glass scratches
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    for (let y = 0; y < 192; y += 4) {
      ctx.fillRect(0, y, 256, 1.5);
    }
    ctx.strokeStyle = 'rgba(210, 225, 215, 0.25)';
    ctx.beginPath();
    ctx.moveTo(45, 55);
    ctx.lineTo(135, 118);
    ctx.stroke();

    const map = finalizeTexture(c, true, 1, 1, maxAniso, textures);
    return track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map,
        emissive: new THREE.Color(0x5a826c),
        emissiveMap: map,
        emissiveIntensity: 0.72,
        roughness: 0.25,
        metalness: 0.1,
      }),
    );
  };

  // --- Keypad Texture (locked grey LED vs unlocked green LED) ---
  const makeKeypadTexture = (unlocked: boolean) => {
    const [c, ctx] = makeCanvas(256, 320);
    ctx.fillStyle = '#383630';
    ctx.fillRect(0, 0, 256, 320);
    ctx.strokeStyle = '#736544';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, 240, 304);

    // Status LED window
    ctx.fillStyle = '#141715';
    ctx.fillRect(28, 26, 200, 52);
    ctx.fillStyle = unlocked ? '#4ade80' : '#6b726e';
    ctx.beginPath();
    ctx.arc(54, 52, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = unlocked ? '#a7f3d0' : '#9ca39f';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(unlocked ? 'OPEN' : 'LOCK', 82, 59);

    // Brass keys 1-9, *, 0, #
    const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
    for (let i = 0; i < 12; i++) {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const kx = 32 + col * 68;
      const ky = 98 + row * 50;
      ctx.fillStyle = '#8f7b4c';
      ctx.fillRect(kx, ky, 52, 38);
      ctx.strokeStyle = '#473d25';
      ctx.lineWidth = 2;
      ctx.strokeRect(kx, ky, 52, 38);
      ctx.fillStyle = '#1c1810';
      ctx.font = 'bold 22px monospace';
      ctx.fillText(labels[i], kx + 19, ky + 27);
    }

    const map = finalizeTexture(c, true, 1, 1, maxAniso, textures);
    return track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map,
        emissive: new THREE.Color(unlocked ? 0x265c3a : 0x111111),
        emissiveIntensity: unlocked ? 0.5 : 0.1,
        roughness: 0.45,
        metalness: 0.65,
      }),
    );
  };

  // --- Wall Carving Decal (△ → □ → ○) — High-Res 512×256 for 0.45m Close-Up Inspection ---
  const makeWallCarving = () => {
    const [c, ctx] = makeCanvas(512, 256);
    const [b, bctx] = makeCanvas(512, 256);
    const rand = mulberry32(845);
    ctx.clearRect(0, 0, 512, 256);
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, 512, 256);

    // Subtle branching plaster hairline cracks radiating around the carved zone
    for (let i = 0; i < 8; i++) {
      let cx = 36 + rand() * 440;
      let cy = 28 + rand() * 200;
      let ang = rand() * Math.PI * 2;
      ctx.strokeStyle = 'rgba(30, 27, 23, 0.45)';
      ctx.lineWidth = 1.4;
      bctx.strokeStyle = '#383838';
      bctx.lineWidth = 2;
      ctx.beginPath();
      bctx.beginPath();
      ctx.moveTo(cx, cy);
      bctx.moveTo(cx, cy);
      for (let s = 0; s < 10; s++) {
        ang += (rand() - 0.5) * 0.7;
        cx += Math.cos(ang) * (8 + rand() * 14);
        cy += Math.sin(ang) * (8 + rand() * 14);
        ctx.lineTo(cx, cy);
        bctx.lineTo(cx, cy);
      }
      ctx.stroke();
      bctx.stroke();
    }

    const drawChiseled = (drawPath: (target: CanvasRenderingContext2D) => void) => {
      // Pale scratched chalky plaster lip
      ctx.save();
      ctx.translate(2.5, 2.5);
      ctx.strokeStyle = 'rgba(218, 212, 194, 0.58)';
      ctx.lineWidth = 10;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      drawPath(ctx);
      ctx.restore();

      // Deep shadowed groove gouged into plaster
      ctx.save();
      ctx.strokeStyle = 'rgba(24, 21, 18, 0.94)';
      ctx.lineWidth = 7.5;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      drawPath(ctx);
      ctx.restore();

      // Normal/bump recess
      bctx.save();
      bctx.strokeStyle = '#181818';
      bctx.lineWidth = 9;
      bctx.lineJoin = 'round';
      bctx.lineCap = 'round';
      drawPath(bctx);
      bctx.restore();
    };

    // Triangle (3 sides)
    drawChiseled((g) => {
      g.beginPath();
      g.moveTo(92, 66);
      g.lineTo(148, 178);
      g.lineTo(36, 178);
      g.closePath();
      g.stroke();
    });

    // Arrow 1: △ → □
    drawChiseled((g) => {
      g.lineWidth = 4.5;
      g.beginPath();
      g.moveTo(156, 128);
      g.lineTo(192, 128);
      g.moveTo(181, 118);
      g.lineTo(194, 128);
      g.lineTo(181, 138);
      g.stroke();
    });

    // Square (4 sides)
    drawChiseled((g) => {
      g.beginPath();
      g.rect(206, 74, 102, 102);
      g.stroke();
    });

    // Arrow 2: □ → ○
    drawChiseled((g) => {
      g.lineWidth = 4.5;
      g.beginPath();
      g.moveTo(320, 128);
      g.lineTo(356, 128);
      g.moveTo(345, 118);
      g.lineTo(358, 128);
      g.lineTo(345, 138);
      g.stroke();
    });

    // Circle (0 corners)
    drawChiseled((g) => {
      g.beginPath();
      g.arc(420, 126, 52, 0, Math.PI * 2);
      g.stroke();
    });

    const map = finalizeTexture(c, true, 1, 1, maxAniso, textures);
    const bumpMap = finalizeTexture(b, false, 1, 1, maxAniso, textures);
    map.wrapS = THREE.ClampToEdgeWrapping;
    map.wrapT = THREE.ClampToEdgeWrapping;
    bumpMap.wrapS = THREE.ClampToEdgeWrapping;
    bumpMap.wrapT = THREE.ClampToEdgeWrapping;
    return track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map,
        bumpMap,
        bumpScale: 0.028,
        transparent: true,
        roughness: 0.9,
        metalness: 0.0,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      }),
    );
  };

  // --- Duty Roster / Breaker Map Paper Textures ---
  const makePaperClueTexture = (title: string, lines: string[], diagram: 'corridor' | 'yard') => {
    const [c, ctx] = makeCanvas(256, 320);
    ctx.fillStyle = '#c8be9e';
    ctx.fillRect(0, 0, 256, 320);
    ctx.strokeStyle = '#736850';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, 236, 300);

    ctx.fillStyle = '#2d271f';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(title, 24, 46);
    ctx.fillRect(24, 56, 208, 2);

    ctx.font = '14px sans-serif';
    lines.forEach((line, idx) => {
      ctx.fillText(line, 24, 86 + idx * 24);
    });

    ctx.strokeStyle = '#473e30';
    ctx.lineWidth = 2;
    if (diagram === 'corridor') {
      ctx.strokeRect(36, 178, 184, 96);
      ctx.strokeStyle = '#8b3a2b';
      ctx.beginPath();
      ctx.moveTo(52, 226);
      ctx.lineTo(204, 226);
      ctx.stroke();
      ctx.fillStyle = '#8b3a2b';
      ctx.fillText('巡邏光束 10s', 76, 258);
    } else {
      ctx.strokeRect(36, 178, 184, 104);
      ctx.fillStyle = '#8b3a2b';
      ctx.fillRect(46, 190, 26, 20);
      ctx.fillStyle = '#2d271f';
      ctx.font = '12px sans-serif';
      ctx.fillText('斷電箱', 78, 205);
      ctx.fillText('北側高壓鐵絲網', 76, 242);
      ctx.fillText('排水溝 / 翻牆點', 76, 268);
    }

    const map = finalizeTexture(c, true, 1, 1, maxAniso, textures);
    return track(new THREE.MeshStandardMaterial({ color: 0xffffff, map, roughness: 0.88 }));
  };

  // --- Fence Chain-Link Wire Texture (alphaTest grid) ---
  const makeFenceWire = () => {
    const [c, ctx] = makeCanvas(128, 128);
    ctx.clearRect(0, 0, 128, 128);
    ctx.strokeStyle = '#6c5a4a';
    ctx.lineWidth = 4;
    for (let i = -128; i <= 256; i += 24) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 128, 128);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(i + 128, 0);
      ctx.lineTo(i, 128);
      ctx.stroke();
    }
    const map = finalizeTexture(c, true, 6, 3, maxAniso, textures);
    return track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map,
        alphaTest: 0.3,
        side: THREE.DoubleSide,
        roughness: 0.65,
        metalness: 0.72,
      }),
    );
  };

  // --- Contact Shadow Radial Disc ---
  const makeContactShadow = () => {
    const [c, ctx] = makeCanvas(128, 128);
    const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
    g.addColorStop(0, 'rgba(6, 7, 6, 0.75)');
    g.addColorStop(0.55, 'rgba(6, 7, 6, 0.35)');
    g.addColorStop(1, 'rgba(6, 7, 6, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const map = finalizeTexture(c, true, 1, 1, maxAniso, textures);
    map.wrapS = THREE.ClampToEdgeWrapping;
    map.wrapT = THREE.ClampToEdgeWrapping;
    return track(
      new THREE.MeshBasicMaterial({
        map,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      }),
    );
  };

  // --- Dust Mote Sprite Texture ---
  const makeDustTexture = () => {
    const [c, ctx] = makeCanvas(64, 64);
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(220, 224, 212, 0.85)');
    g.addColorStop(0.5, 'rgba(180, 188, 176, 0.25)');
    g.addColorStop(1, 'rgba(180, 188, 176, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    const tex = finalizeTexture(c, true, 1, 1, maxAniso, textures);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  };

  // --- Corrugated Rusted Sheet Iron ---
  const makeCorrugatedIron = () => {
    const [c, ctx] = makeCanvas(256, 256);
    const [b, bctx] = makeCanvas(256, 256);
    const rand = mulberry32(901);
    const ribs = 16;
    const rw = 256 / ribs;
    for (let i = 0; i < ribs; i++) {
      const x = i * rw;
      const g = ctx.createLinearGradient(x, 0, x + rw, 0);
      g.addColorStop(0, '#2e3130');
      g.addColorStop(0.35, '#595d5a');
      g.addColorStop(0.55, '#686b66');
      g.addColorStop(1, '#262928');
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, rw + 1, 256);

      const bg = bctx.createLinearGradient(x, 0, x + rw, 0);
      bg.addColorStop(0, '#282828');
      bg.addColorStop(0.5, '#e8e8e8');
      bg.addColorStop(1, '#282828');
      bctx.fillStyle = bg;
      bctx.fillRect(x, 0, rw + 1, 256);
    }
    for (let i = 0; i < 24; i++) {
      const rx = rand() * 256;
      const ry = rand() * 200;
      const rh = 30 + rand() * 90;
      const rg = ctx.createLinearGradient(rx, ry, rx, ry + rh);
      rg.addColorStop(0, 'rgba(130, 72, 34, 0.55)');
      rg.addColorStop(1, 'rgba(130, 72, 34, 0)');
      ctx.fillStyle = rg;
      ctx.fillRect(rx - 4, ry, 8 + rand() * 14, rh);
    }
    drawNoiseOverlay(ctx, 256, 256, rand, 1200, 'rgba(20,18,16,0.2)', 'rgba(155,148,136,0.12)', 2);
    const map = finalizeTexture(c, true, 2, 2, maxAniso, textures);
    const bumpMap = finalizeTexture(b, false, 2, 2, maxAniso, textures);
    return track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map,
        bumpMap,
        bumpScale: 0.04,
        roughness: 0.68,
        metalness: 0.68,
      }),
    );
  };

  // --- Glossy Wet Damp Floor Puddle ---
  const makeWaterPuddle = () => {
    const [c, ctx] = makeCanvas(256, 256);
    const g = ctx.createRadialGradient(128, 128, 18, 128, 128, 118);
    g.addColorStop(0, 'rgba(22, 30, 29, 0.78)');
    g.addColorStop(0.65, 'rgba(24, 34, 32, 0.52)');
    g.addColorStop(0.88, 'rgba(28, 36, 34, 0.18)');
    g.addColorStop(1, 'rgba(28, 36, 34, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const map = finalizeTexture(c, true, 1, 1, maxAniso, textures);
    map.wrapS = THREE.ClampToEdgeWrapping;
    map.wrapT = THREE.ClampToEdgeWrapping;
    return track(
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        map,
        transparent: true,
        roughness: 0.06,
        metalness: 0.25,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      }),
    );
  };

  // --- Weathered Cardboard Box Texture ---
  const makeCardboard = () => {
    const [c, ctx] = makeCanvas(256, 256);
    const rand = mulberry32(902);
    ctx.fillStyle = '#7e694d';
    ctx.fillRect(0, 0, 256, 256);
    // Corrugation horizontal faint lines
    ctx.fillStyle = 'rgba(42, 34, 22, 0.12)';
    for (let y = 0; y < 256; y += 6) {
      ctx.fillRect(0, y, 256, 2);
    }
    // Packing tape band across center
    ctx.fillStyle = 'rgba(176, 152, 108, 0.55)';
    ctx.fillRect(0, 112, 256, 32);
    // Damp bottom stain
    const g = ctx.createLinearGradient(0, 190, 0, 256);
    g.addColorStop(0, 'rgba(45, 38, 28, 0)');
    g.addColorStop(1, 'rgba(45, 38, 28, 0.45)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 190, 256, 66);
    drawNoiseOverlay(ctx, 256, 256, rand, 1200, 'rgba(30,24,18,0.16)', 'rgba(180,162,132,0.12)', 2);
    const map = finalizeTexture(c, true, 1, 1, maxAniso, textures);
    return track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map,
        roughness: 0.92,
        metalness: 0.0,
      }),
    );
  };

  // --- Wall Tally Marks (Scratched Calendar Lines on Cell Wall) ---
  const makeTallyMarks = () => {
    const [c, ctx] = makeCanvas(512, 256);
    const rand = mulberry32(903);
    ctx.clearRect(0, 0, 512, 256);
    ctx.strokeStyle = 'rgba(218, 212, 196, 0.62)';
    ctx.lineCap = 'round';
    const drawGroup = (gx: number, gy: number, count: number) => {
      for (let i = 0; i < Math.min(4, count); i++) {
        ctx.lineWidth = 2.2 + rand() * 1.4;
        ctx.beginPath();
        ctx.moveTo(gx + i * 11 + (rand() - 0.5) * 3, gy + (rand() - 0.5) * 5);
        ctx.lineTo(gx + i * 11 + (rand() - 0.5) * 4, gy + 44 + (rand() - 0.5) * 6);
        ctx.stroke();
      }
      if (count >= 5) {
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(gx - 6, gy + 38);
        ctx.lineTo(gx + 40, gy + 6);
        ctx.stroke();
      }
    };
    let idx = 0;
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 6; col++) {
        idx++;
        if (row === 2 && col > 3) continue;
        drawGroup(34 + col * 76, 24 + row * 74, idx === 16 ? 3 : 5);
      }
    }
    const map = finalizeTexture(c, true, 1, 1, maxAniso, textures);
    map.wrapS = THREE.ClampToEdgeWrapping;
    map.wrapT = THREE.ClampToEdgeWrapping;
    return track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map,
        transparent: true,
        roughness: 0.9,
        metalness: 0.0,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    );
  };

  // --- Institutional Prison Rules Poster ---
  const makePrisonPoster = () => {
    const [c, ctx] = makeCanvas(256, 384);
    const rand = mulberry32(904);
    ctx.fillStyle = '#c2b695';
    ctx.fillRect(0, 0, 256, 384);
    ctx.strokeStyle = '#3d3428';
    ctx.lineWidth = 6;
    ctx.strokeRect(14, 14, 228, 356);
    ctx.fillStyle = '#5c261d';
    ctx.fillRect(26, 26, 204, 48);
    ctx.fillStyle = '#e8dfc8';
    ctx.font = 'bold 24px "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.fillText('監區管理規章', 128, 58);

    ctx.fillStyle = '#2d271e';
    ctx.font = '15px "Noto Sans TC", sans-serif';
    ctx.textAlign = 'left';
    const lines = [
      '一、嚴禁私藏金屬器具',
      '二、22:00 準時熄燈點名',
      '三、巡邏期間禁止喧嘩',
      '四、放風場嚴禁靠近電網',
      '五、違規者移送禁閉室',
      '———————',
      '區段編號：B 棟一樓',
      '緊急聯絡：值班室分機 04',
    ];
    lines.forEach((line, i) => {
      ctx.fillText(line, 32, 114 + i * 30);
    });
    // Water stains & tape corners
    for (let i = 0; i < 16; i++) {
      const gx = rand() * 256;
      const gy = rand() * 384;
      const gr = 18 + rand() * 44;
      const grad = ctx.createRadialGradient(gx, gy, 2, gx, gy, gr);
      grad.addColorStop(0, 'rgba(90, 74, 46, 0.25)');
      grad.addColorStop(1, 'rgba(90, 74, 46, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 384);
    }
    ctx.fillStyle = 'rgba(195, 180, 140, 0.65)';
    ctx.fillRect(0, 0, 34, 16);
    ctx.fillRect(222, 0, 34, 16);
    ctx.fillRect(0, 368, 34, 16);
    ctx.fillRect(222, 368, 34, 16);
    const map = finalizeTexture(c, true, 1, 1, maxAniso, textures);
    map.wrapS = THREE.ClampToEdgeWrapping;
    map.wrapT = THREE.ClampToEdgeWrapping;
    return track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map,
        roughness: 0.88,
        metalness: 0.0,
      }),
    );
  };

  // --- Vintage Institutional Wall Clock Face (stopped at 11:42) ---
  const makeClockFace = () => {
    const [c, ctx] = makeCanvas(256, 256);
    ctx.fillStyle = '#cfc5a8';
    ctx.beginPath();
    ctx.arc(128, 128, 124, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#33302a';
    ctx.lineWidth = 6;
    ctx.stroke();

    for (let i = 0; i < 60; i++) {
      const ang = (i / 60) * Math.PI * 2 - Math.PI / 2;
      const major = i % 5 === 0;
      const r1 = major ? 94 : 106;
      const r2 = 114;
      ctx.strokeStyle = '#24211c';
      ctx.lineWidth = major ? 4 : 1.5;
      ctx.beginPath();
      ctx.moveTo(128 + Math.cos(ang) * r1, 128 + Math.sin(ang) * r1);
      ctx.lineTo(128 + Math.cos(ang) * r2, 128 + Math.sin(ang) * r2);
      ctx.stroke();
    }
    // Clean vintage dial numerals (3D physical clock hands animate on top!)
    ctx.fillStyle = '#26221c';
    ctx.font = 'bold 24px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('12', 128, 48);
    ctx.fillText('3', 206, 128);
    ctx.fillText('6', 128, 208);
    ctx.fillText('9', 50, 128);
    ctx.fillStyle = '#24211c';
    ctx.beginPath();
    ctx.arc(128, 128, 6, 0, Math.PI * 2);
    ctx.fill();

    const map = finalizeTexture(c, true, 1, 1, maxAniso, textures);
    map.wrapS = THREE.ClampToEdgeWrapping;
    map.wrapT = THREE.ClampToEdgeWrapping;
    return track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map,
        roughness: 0.32,
        metalness: 0.08,
      }),
    );
  };

  // --- Industrial Pressure Gauge Dial ---
  const makeGaugeFace = () => {
    const [c, ctx] = makeCanvas(128, 128);
    ctx.fillStyle = '#c8bf9e';
    ctx.beginPath();
    ctx.arc(64, 64, 60, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#332f28';
    ctx.lineWidth = 5;
    ctx.stroke();
    // Red danger arc
    ctx.strokeStyle = '#992d20';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(64, 64, 44, -0.35, 0.65);
    ctx.stroke();
    for (let i = 0; i <= 10; i++) {
      const ang = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
      ctx.strokeStyle = '#22201c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(64 + Math.cos(ang) * 38, 64 + Math.sin(ang) * 38);
      ctx.lineTo(64 + Math.cos(ang) * 50, 64 + Math.sin(ang) * 50);
      ctx.stroke();
    }
    ctx.strokeStyle = '#8a2219';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(64, 64);
    ctx.lineTo(64 + Math.cos(-0.8) * 42, 64 + Math.sin(-0.8) * 42);
    ctx.stroke();
    const map = finalizeTexture(c, true, 1, 1, maxAniso, textures);
    map.wrapS = THREE.ClampToEdgeWrapping;
    map.wrapT = THREE.ClampToEdgeWrapping;
    return track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map,
        roughness: 0.25,
        metalness: 0.12,
      }),
    );
  };

  // --- East Wall Scratched Mountain & Sun Narrative Doodle (inspect_doodle) ---
  const makeWallDoodle = () => {
    const [c, ctx] = makeCanvas(512, 256);
    ctx.clearRect(0, 0, 512, 256);
    const drawScratched = (fn: () => void) => {
      ctx.save();
      ctx.translate(2, 2);
      ctx.strokeStyle = 'rgba(210, 206, 190, 0.45)';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      fn();
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = 'rgba(30, 28, 24, 0.85)';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      fn();
      ctx.restore();
    };
    // Jagged distant mountain range
    drawScratched(() => {
      ctx.beginPath();
      ctx.moveTo(28, 210);
      ctx.lineTo(126, 108);
      ctx.lineTo(192, 168);
      ctx.lineTo(298, 72);
      ctx.lineTo(395, 174);
      ctx.lineTo(484, 198);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(22, 214);
      ctx.lineTo(490, 212);
      ctx.stroke();
    });
    // Rising sun with radiating rays
    drawScratched(() => {
      ctx.beginPath();
      ctx.arc(412, 76, 30, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(412 + Math.cos(a) * 38, 76 + Math.sin(a) * 38);
        ctx.lineTo(412 + Math.cos(a) * 56, 76 + Math.sin(a) * 56);
        ctx.stroke();
      }
    });
    // Two tiny sketched birds
    drawScratched(() => {
      ctx.beginPath();
      ctx.moveTo(185, 68);
      ctx.quadraticCurveTo(198, 56, 208, 66);
      ctx.quadraticCurveTo(218, 56, 232, 68);
      ctx.moveTo(246, 52);
      ctx.quadraticCurveTo(256, 44, 264, 52);
      ctx.quadraticCurveTo(272, 44, 282, 52);
      ctx.stroke();
    });
    const map = finalizeTexture(c, true, 1, 1, maxAniso, textures);
    map.wrapS = THREE.ClampToEdgeWrapping;
    map.wrapT = THREE.ClampToEdgeWrapping;
    return track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map,
        transparent: true,
        roughness: 0.92,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      }),
    );
  };

  // --- Floor Crack Decal (Room 1 threshold to bed foot, inspect_floor_crack) ---
  const makeFloorCrack = () => {
    const [c, ctx] = makeCanvas(512, 256);
    const rand = mulberry32(919);
    ctx.clearRect(0, 0, 512, 256);
    ctx.strokeStyle = 'rgba(20, 19, 17, 0.88)';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    let x = 22;
    let y = 128;
    ctx.moveTo(x, y);
    for (let i = 0; i < 24; i++) {
      x += 19.5;
      y += (rand() - 0.5) * 24;
      ctx.lineTo(x, y);
      if (i % 4 === 2) {
        const bx = x + (rand() - 0.3) * 44;
        const by = y + (rand() > 0.5 ? 1 : -1) * (18 + rand() * 34);
        ctx.moveTo(x, y);
        ctx.lineTo(bx, by);
        ctx.moveTo(x, y);
      }
    }
    ctx.stroke();
    // Dusty lighter cracked edge lip
    ctx.strokeStyle = 'rgba(175, 170, 155, 0.35)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    const map = finalizeTexture(c, true, 1, 1, maxAniso, textures);
    map.wrapS = THREE.ClampToEdgeWrapping;
    map.wrapT = THREE.ClampToEdgeWrapping;
    return track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map,
        transparent: true,
        roughness: 0.9,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      }),
    );
  };

  // --- Guard Room Wall Map Fragment (inspect_wall_map) ---
  const makeWallMapFragment = () => {
    const [c, ctx] = makeCanvas(512, 384);
    ctx.fillStyle = '#c5ba98';
    ctx.fillRect(0, 0, 512, 384);
    ctx.strokeStyle = '#4c4333';
    ctx.lineWidth = 5;
    ctx.strokeRect(16, 16, 480, 352);
    ctx.fillStyle = '#2d271e';
    ctx.font = 'bold 26px "Noto Serif TC", serif';
    ctx.fillText('監區平面配置殘圖（B 棟）', 36, 56);
    // Floorplan boxes
    ctx.strokeStyle = '#3a342a';
    ctx.lineWidth = 3;
    ctx.strokeRect(42, 86, 110, 96);
    ctx.strokeRect(152, 86, 95, 220);
    ctx.strokeRect(247, 86, 110, 115);
    ctx.strokeRect(357, 86, 115, 150);
    ctx.strokeRect(357, 236, 115, 70);
    ctx.font = '18px "Noto Sans TC", sans-serif';
    ctx.fillText('01 牢房', 64, 140);
    ctx.fillText('02 走廊', 166, 198);
    ctx.fillText('03 值班室', 262, 148);
    ctx.fillText('04 放風場', 374, 165);
    ctx.fillText('05 警衛亭', 372, 278);
    // Red patrol arrows & breaker mark
    ctx.strokeStyle = '#8f2c22';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(198, 108);
    ctx.lineTo(198, 286);
    ctx.stroke();
    ctx.fillStyle = '#8f2c22';
    ctx.font = 'bold 16px "Noto Sans TC", sans-serif';
    ctx.fillText('※ 斷電箱位於放風場西北角', 44, 344);
    const map = finalizeTexture(c, true, 1, 1, maxAniso, textures);
    map.wrapS = THREE.ClampToEdgeWrapping;
    map.wrapT = THREE.ClampToEdgeWrapping;
    return track(new THREE.MeshStandardMaterial({ color: 0xffffff, map, roughness: 0.88 }));
  };

  // --- Guard Desk Scattered Duty Paper with Coffee Stain Ring (inspect_desk_papers) ---
  const makeDeskPapers = () => {
    const [c, ctx] = makeCanvas(512, 384);
    ctx.fillStyle = '#cfc3a1';
    ctx.fillRect(0, 0, 512, 384);
    ctx.strokeStyle = '#8a7e62';
    ctx.lineWidth = 2;
    for (let y = 78; y < 340; y += 34) {
      ctx.beginPath();
      ctx.moveTo(32, y);
      ctx.lineTo(480, y);
      ctx.stroke();
    }
    ctx.fillStyle = '#2b251c';
    ctx.font = 'bold 24px "Noto Serif TC", serif';
    ctx.fillText('夜班巡檢紀錄表 — 1998.11', 34, 52);
    ctx.font = '18px "Noto Sans TC", sans-serif';
    const lines = [
      '22:00  B-04 號牢房點名完畢，水箱滲漏待修',
      '23:15  走廊三號燈閃爍，巡邏間隔維持 10 秒',
      '00:30  鑰匙櫃密碼交接：前兩碼刻於樓梯門孔',
      '01:10  後兩碼存於西牆鐵皮檔案抽屜內',
      '02:00  放風場電網維持通電，磁卡置於桌下暗格',
      '備註：下班前務必確認大門警衛亭登記簿已歸位',
    ];
    lines.forEach((l, i) => ctx.fillText(l, 36, 104 + i * 34));
    // Coffee mug stain ring
    ctx.strokeStyle = 'rgba(94, 62, 34, 0.55)';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(395, 286, 54, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(94, 62, 34, 0.25)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(398, 282, 48, 0, Math.PI * 2);
    ctx.stroke();
    const map = finalizeTexture(c, true, 1, 1, maxAniso, textures);
    map.wrapS = THREE.ClampToEdgeWrapping;
    map.wrapT = THREE.ClampToEdgeWrapping;
    return track(new THREE.MeshStandardMaterial({ color: 0xffffff, map, roughness: 0.86 }));
  };

  // --- Gatehouse Open Logbook Readable Page (inspect_logbook) ---
  const makeLogbookPages = () => {
    const [c, ctx] = makeCanvas(512, 384);
    ctx.fillStyle = '#d1c5a4';
    ctx.fillRect(0, 0, 512, 384);
    // Center gutter shadow
    const g = ctx.createLinearGradient(232, 0, 280, 0);
    g.addColorStop(0, 'rgba(30,24,18,0)');
    g.addColorStop(0.5, 'rgba(30,24,18,0.45)');
    g.addColorStop(1, 'rgba(30,24,18,0)');
    ctx.fillStyle = g;
    ctx.fillRect(232, 0, 48, 384);
    ctx.strokeStyle = '#7e735a';
    ctx.lineWidth = 1.5;
    for (let y = 76; y < 350; y += 30) {
      ctx.beginPath();
      ctx.moveTo(24, y);
      ctx.lineTo(234, y);
      ctx.moveTo(278, y);
      ctx.lineTo(488, y);
      ctx.stroke();
    }
    ctx.fillStyle = '#2a241b';
    ctx.font = 'bold 20px "Noto Serif TC", serif';
    ctx.fillText('總門出入登記簿', 34, 52);
    ctx.fillText('聯鎖放行備忘', 288, 52);
    ctx.font = '15px "Noto Sans TC", sans-serif';
    ['11/24  物資車離場  簽核：林', '11/25  巡檢換班    簽核：陳', '11/26  電網測試    簽核：林', '11/27  封鎖停用    簽核：高'].forEach(
      (l, i) => ctx.fillText(l, 28, 100 + i * 30),
    );
    ctx.fillStyle = '#6e2319';
    ctx.font = 'bold 16px "Noto Sans TC", sans-serif';
    ['一、先插入大門鑰與萬用鑰', '二、黃銅密碼盤四碼規則：', '  前三碼＝牢房南牆符號', '  邊數順序（△ □ ○）', '  末一碼＝本關房數（5）', '  → 核對後啟動齒輪開門'].forEach(
      (l, i) => ctx.fillText(l, 282, 100 + i * 32),
    );
    const map = finalizeTexture(c, true, 1, 1, maxAniso, textures);
    map.wrapS = THREE.ClampToEdgeWrapping;
    map.wrapT = THREE.ClampToEdgeWrapping;
    return track(new THREE.MeshStandardMaterial({ color: 0xffffff, map, roughness: 0.85 }));
  };

  // --- Gatehouse Desk Registration Card (inspect_desk_card) ---
  const makeDeskCard = () => {
    const [c, ctx] = makeCanvas(384, 256);
    ctx.fillStyle = '#ccc19f';
    ctx.fillRect(0, 0, 384, 256);
    ctx.strokeStyle = '#473e30';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, 364, 236);
    ctx.fillStyle = '#2d261c';
    ctx.font = 'bold 22px "Noto Serif TC", serif';
    ctx.fillText('大門警衛交接卡 #05', 28, 48);
    ctx.font = '16px "Noto Sans TC", sans-serif';
    ctx.fillText('崗哨編號：GATE-05（外門）', 28, 92);
    ctx.fillText('柵門狀態：雙鑰＋密碼聯鎖', 28, 126);
    ctx.fillText('值勤備註：齒輪久未上油', 28, 160);
    ctx.fillText('聯絡分機：值班室 #03', 28, 194);
    ctx.strokeStyle = '#8b2d22';
    ctx.lineWidth = 3;
    ctx.strokeRect(256, 166, 98, 52);
    ctx.fillStyle = '#8b2d22';
    ctx.font = 'bold 18px "Noto Serif TC", serif';
    ctx.fillText('已封鎖', 278, 199);
    const map = finalizeTexture(c, true, 1, 1, maxAniso, textures);
    map.wrapS = THREE.ClampToEdgeWrapping;
    map.wrapT = THREE.ClampToEdgeWrapping;
    return track(new THREE.MeshStandardMaterial({ color: 0xffffff, map, roughness: 0.86 }));
  };

  // --- Yard Retaining Wall Scratched Graffiti & Old Marks (inspect_wall_graffiti) ---
  const makeYardGraffiti = () => {
    const [c, ctx] = makeCanvas(512, 256);
    ctx.clearRect(0, 0, 512, 256);
    ctx.fillStyle = 'rgba(210, 206, 192, 0.72)';
    ctx.strokeStyle = 'rgba(28, 26, 22, 0.88)';
    ctx.font = 'bold 34px "Noto Serif TC", serif';
    ctx.lineWidth = 2;
    ctx.fillText('電網未斷・切勿靠近', 42, 92);
    ctx.strokeText('電網未斷・切勿靠近', 42, 92);
    ctx.font = '24px "Noto Sans TC", sans-serif';
    ctx.fillStyle = 'rgba(186, 178, 156, 0.65)';
    ctx.fillText('← 斷電箱在西北角  ｜  排水溝可通外牆 →', 28, 164);
    ctx.font = '18px monospace';
    ctx.fillStyle = 'rgba(145, 72, 48, 0.72)';
    ctx.fillText('B-04  1996-1998', 56, 214);
    const map = finalizeTexture(c, true, 1, 1, maxAniso, textures);
    map.wrapS = THREE.ClampToEdgeWrapping;
    map.wrapT = THREE.ClampToEdgeWrapping;
    return track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map,
        transparent: true,
        roughness: 0.92,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      }),
    );
  };

  const lib: MaterialLibrary = {
    blockWall: makeBlockWall(),
    plasterWall: makePlaster('#7f7b70', 'rgba(62, 60, 52, 0.22)', 102),
    corridorTile: makeCorridorTile(),
    corridorPlaster: makePlaster('#677276', 'rgba(42, 48, 52, 0.24)', 103),
    guardPlaster: makePlaster('#8c8678', 'rgba(82, 70, 52, 0.22)', 104),
    gatePlaster: makePlaster('#8d8670', 'rgba(72, 65, 48, 0.22)', 105),
    rustedIron: makeRustedIron('#3b3a38', 1.0, 301),
    darkIron: makeRustedIron('#27292a', 0.45, 302),
    redIron: makeRustedIron('#702c24', 0.85, 303),
    cabinetIron: makeRustedIron('#4d5852', 0.55, 304),
    agedWood: makeAgedWood('#6e553d', 401),
    darkWood: makeAgedWood('#4a3929', 402),
    wornConcreteFloor: makeConcreteFloor(true, false, 501),
    yardConcrete: makeConcreteFloor(false, true, 502),
    linoleum: makeLinoleum(),
    enamelware: track(
      new THREE.MeshPhysicalMaterial({
        color: 0xd2cec0,
        roughness: 0.24,
        metalness: 0.22,
        clearcoat: 0.82,
        clearcoatRoughness: 0.16,
      }),
    ),
    oldPaper: track(
      new THREE.MeshStandardMaterial({
        color: 0xc9be9c,
        roughness: 0.88,
        metalness: 0.0,
      }),
    ),
    oldGlass: track(
      new THREE.MeshPhysicalMaterial({
        color: 0x9ca494,
        transparent: true,
        opacity: 0.36,
        roughness: 0.22,
        metalness: 0.08,
        clearcoat: 0.8,
        clearcoatRoughness: 0.14,
        depthWrite: false,
      }),
    ),
    agedFabric: makeFabric('#686a62', 'rgba(40,42,38,0.45)', 701),
    strawMat: makeFabric('#8a7e5c', 'rgba(65,55,34,0.55)', 702),
    agedRubber: track(
      new THREE.MeshStandardMaterial({
        color: 0x2a2c2b,
        roughness: 0.82,
        metalness: 0.05,
      }),
    ),
    agedBrass: track(
      new THREE.MeshStandardMaterial({
        color: 0xa6894b,
        roughness: 0.28,
        metalness: 0.88,
      }),
    ),
    agedPorcelain: track(
      new THREE.MeshPhysicalMaterial({
        color: 0xcac6b8,
        roughness: 0.22,
        metalness: 0.04,
        clearcoat: 0.88,
        clearcoatRoughness: 0.14,
      }),
    ),
    murkyWater: track(
      new THREE.MeshPhysicalMaterial({
        color: 0x2e3e34,
        roughness: 0.08,
        metalness: 0.18,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
      }),
    ),
    barrierStripe: makeBarrierStripe(),
    monitorCorridor: makeMonitorTexture('corridor'),
    monitorYard: makeMonitorTexture('yard'),
    keypadLocked: makeKeypadTexture(false),
    keypadUnlocked: makeKeypadTexture(true),
    alarmIdle: track(
      new THREE.MeshStandardMaterial({
        color: 0x4a2420,
        roughness: 0.35,
        metalness: 0.2,
      }),
    ),
    alarmTriggered: track(
      new THREE.MeshStandardMaterial({
        color: 0xd93829,
        emissive: new THREE.Color(0xc92a1d),
        emissiveIntensity: 1.4,
        roughness: 0.25,
        metalness: 0.1,
      }),
    ),
    wallCarving: makeWallCarving(),
    dutyRoster: makePaperClueTexture(
      '監區走廊值班表',
      ['巡邏間隔：10 秒', '避光點：西側木壁櫥', '鑰匙板掛鎖：斷鑰兩截', '備用麻繩：消防栓箱'],
      'corridor',
    ),
    breakerMap: makePaperClueTexture(
      '放風場斷電位置圖',
      ['1. 避開瞭望台掃燈', '2. 拉下西北斷電箱閘刀', '3. 剪網／排水溝／攀鉤'],
      'yard',
    ),
    contactShadow: makeContactShadow(),
    dustMoteTexture: makeDustTexture(),
    fenceWire: makeFenceWire(),
    concreteTrim: track(
      new THREE.MeshStandardMaterial({
        color: 0x454541,
        roughness: 0.92,
        metalness: 0.04,
      }),
    ),
    corrugatedIron: makeCorrugatedIron(),
    waterPuddle: makeWaterPuddle(),
    cardboard: makeCardboard(),
    copperPipe: track(
      new THREE.MeshStandardMaterial({
        color: 0x7a6044,
        roughness: 0.3,
        metalness: 0.84,
      }),
    ),
    darkLeather: track(
      new THREE.MeshStandardMaterial({
        color: 0x352922,
        roughness: 0.62,
        metalness: 0.06,
      }),
    ),
    safetyYellow: track(
      new THREE.MeshStandardMaterial({
        color: 0xb08b36,
        roughness: 0.65,
        metalness: 0.15,
      }),
    ),
    weedGreen: track(
      new THREE.MeshStandardMaterial({
        color: 0x4b563b,
        roughness: 0.9,
        metalness: 0.0,
        side: THREE.DoubleSide,
      }),
    ),
    mirrorGlass: track(
      new THREE.MeshStandardMaterial({
        color: 0x8ea09c,
        roughness: 0.12,
        metalness: 0.88,
      }),
    ),
    tallyMarks: makeTallyMarks(),
    prisonRulesPoster: makePrisonPoster(),
    clockFace: makeClockFace(),
    gaugeFace: makeGaugeFace(),
    wallDoodle: makeWallDoodle(),
    floorCrack: makeFloorCrack(),
    wallMapFragment: makeWallMapFragment(),
    deskPapers: makeDeskPapers(),
    logbookPages: makeLogbookPages(),
    deskCard: makeDeskCard(),
    yardGraffiti: makeYardGraffiti(),
    // --- Campaign Expansion PBR Materials (M21–M35) ---
    sewerBrick: (() => {
      const [c, ctx] = makeCanvas(256, 256);
      const rand = mulberry32(2101);
      ctx.fillStyle = '#2c332d';
      ctx.fillRect(0, 0, 256, 256);
      for (let row = 0; row < 8; row++) {
        const y = row * 32;
        const off = (row % 2) * 32;
        for (let col = -1; col < 5; col++) {
          const x = col * 64 + off;
          const v = Math.floor(42 + rand() * 22);
          ctx.fillStyle = `rgb(${v}, ${v + 8}, ${v + 2})`;
          ctx.fillRect(x + 2, y + 2, 60, 28);
        }
      }
      // Moss & damp streaks
      for (let i = 0; i < 40; i++) {
        ctx.fillStyle = `rgba(34, 62, 38, ${0.18 + rand() * 0.25})`;
        ctx.fillRect(rand() * 256, rand() * 256, 6 + rand() * 14, 24 + rand() * 64);
      }
      drawNoiseOverlay(ctx, 256, 256, rand, 1200, 'rgba(0,0,0,0.22)', 'rgba(80,105,82,0.12)', 2);
      const map = finalizeTexture(c, true, 2, 2, maxAniso, textures);
      return track(
        new THREE.MeshPhysicalMaterial({
          map,
          roughness: 0.62,
          metalness: 0.05,
          clearcoat: 0.35,
          clearcoatRoughness: 0.32,
        }),
      );
    })(),
    sewerStone: (() => {
      const [c, ctx] = makeCanvas(256, 256);
      const rand = mulberry32(2102);
      ctx.fillStyle = '#252a27';
      ctx.fillRect(0, 0, 256, 256);
      drawNoiseOverlay(ctx, 256, 256, rand, 1800, 'rgba(12,16,14,0.35)', 'rgba(65,78,68,0.18)', 3);
      const map = finalizeTexture(c, true, 3, 3, maxAniso, textures);
      return track(
        new THREE.MeshPhysicalMaterial({
          map,
          roughness: 0.45,
          metalness: 0.08,
          clearcoat: 0.55,
          clearcoatRoughness: 0.24,
        }),
      );
    })(),
    townStucco: (() => {
      const [c, ctx] = makeCanvas(256, 256);
      const rand = mulberry32(3101);
      ctx.fillStyle = '#6c685d';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 22; i++) {
        ctx.fillStyle = `rgba(54, 48, 39, ${0.14 + rand() * 0.2})`;
        ctx.beginPath();
        ctx.arc(rand() * 256, rand() * 256, 12 + rand() * 28, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(32,28,24,0.45)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        const sx = rand() * 256;
        const sy = rand() * 256;
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + (rand() - 0.5) * 60, sy + 20 + rand() * 50);
        ctx.stroke();
      }
      drawNoiseOverlay(ctx, 256, 256, rand, 1500, 'rgba(0,0,0,0.14)', 'rgba(210,200,180,0.08)', 2);
      const map = finalizeTexture(c, true, 2, 2, maxAniso, textures);
      return track(new THREE.MeshStandardMaterial({ map, roughness: 0.9, metalness: 0.02 }));
    })(),
    asphalt: (() => {
      const [c, ctx] = makeCanvas(256, 256);
      const rand = mulberry32(3102);
      ctx.fillStyle = '#242628';
      ctx.fillRect(0, 0, 256, 256);
      drawNoiseOverlay(ctx, 256, 256, rand, 3200, 'rgba(10,10,12,0.4)', 'rgba(84,88,92,0.2)', 1.8);
      ctx.strokeStyle = 'rgba(160,145,95,0.25)';
      ctx.lineWidth = 5;
      ctx.setLineDash([28, 22]);
      ctx.beginPath();
      ctx.moveTo(128, 0);
      ctx.lineTo(128, 256);
      ctx.stroke();
      const map = finalizeTexture(c, true, 2, 2, maxAniso, textures);
      return track(new THREE.MeshStandardMaterial({ map, roughness: 0.88, metalness: 0.04 }));
    })(),
    shopWood: (() => {
      const [c, ctx] = makeCanvas(256, 256);
      const rand = mulberry32(3103);
      ctx.fillStyle = '#4e3c2b';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 8; i++) {
        const y = i * 32;
        ctx.fillStyle = `rgb(${70 + Math.floor(rand() * 18)}, ${52 + Math.floor(rand() * 14)}, ${36 + Math.floor(rand() * 10)})`;
        ctx.fillRect(0, y + 1, 256, 30);
      }
      drawNoiseOverlay(ctx, 256, 256, rand, 1100, 'rgba(20,12,6,0.2)', 'rgba(120,96,68,0.1)', 2);
      const map = finalizeTexture(c, true, 2, 2, maxAniso, textures);
      return track(new THREE.MeshStandardMaterial({ map, roughness: 0.78, metalness: 0.04 }));
    })(),
    pharmacyTile: (() => {
      const [c, ctx] = makeCanvas(256, 256);
      const rand = mulberry32(3104);
      ctx.fillStyle = '#7b8781';
      ctx.fillRect(0, 0, 256, 256);
      for (let r = 0; r < 8; r++) {
        for (let col = 0; col < 8; col++) {
          const tint = Math.floor(118 + rand() * 18);
          ctx.fillStyle = `rgb(${tint - 4}, ${tint + 6}, ${tint + 2})`;
          ctx.fillRect(col * 32 + 2, r * 32 + 2, 28, 28);
        }
      }
      drawNoiseOverlay(ctx, 256, 256, rand, 900, 'rgba(30,36,32,0.16)', 'rgba(220,232,225,0.08)', 2);
      const map = finalizeTexture(c, true, 2, 2, maxAniso, textures);
      return track(
        new THREE.MeshPhysicalMaterial({
          map,
          roughness: 0.34,
          metalness: 0.04,
          clearcoat: 0.75,
          clearcoatRoughness: 0.22,
        }),
      );
    })(),
    precinctFloor: (() => {
      const [c, ctx] = makeCanvas(256, 256);
      const rand = mulberry32(4101);
      ctx.fillStyle = '#4c5150';
      ctx.fillRect(0, 0, 256, 256);
      for (let r = 0; r < 4; r++) {
        for (let col = 0; col < 4; col++) {
          ctx.fillStyle = (r + col) % 2 === 0 ? '#555b59' : '#454b49';
          ctx.fillRect(col * 64 + 1, r * 64 + 1, 62, 62);
        }
      }
      drawNoiseOverlay(ctx, 256, 256, rand, 1800, 'rgba(18,22,20,0.22)', 'rgba(180,185,180,0.14)', 2);
      const map = finalizeTexture(c, true, 3, 3, maxAniso, textures);
      return track(
        new THREE.MeshPhysicalMaterial({
          map,
          roughness: 0.36,
          metalness: 0.06,
          clearcoat: 0.65,
          clearcoatRoughness: 0.25,
        }),
      );
    })(),
    railcarSteel: (() => {
      const [c, ctx] = makeCanvas(256, 256);
      const rand = mulberry32(5101);
      ctx.fillStyle = '#3b4247';
      ctx.fillRect(0, 0, 256, 256);
      for (let x = 0; x < 256; x += 24) {
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.fillRect(x, 0, 6, 256);
        ctx.fillStyle = 'rgba(155,168,176,0.12)';
        ctx.fillRect(x + 6, 0, 4, 256);
      }
      // Rust patches & rivets
      for (let i = 0; i < 18; i++) {
        ctx.fillStyle = `rgba(116, 62, 34, ${0.18 + rand() * 0.25})`;
        ctx.fillRect(rand() * 256, rand() * 256, 16 + rand() * 28, 12 + rand() * 34);
      }
      drawNoiseOverlay(ctx, 256, 256, rand, 1000, 'rgba(0,0,0,0.2)', 'rgba(140,150,155,0.1)', 2);
      const map = finalizeTexture(c, true, 2, 2, maxAniso, textures);
      return track(new THREE.MeshStandardMaterial({ map, roughness: 0.56, metalness: 0.72 }));
    })(),
    reeferSteel: (() => {
      const [c, ctx] = makeCanvas(256, 256);
      const rand = mulberry32(5102);
      ctx.fillStyle = '#7e8f96';
      ctx.fillRect(0, 0, 256, 256);
      for (let x = 0; x < 256; x += 32) {
        ctx.fillStyle = 'rgba(40,56,64,0.22)';
        ctx.fillRect(x, 0, 4, 256);
      }
      drawNoiseOverlay(ctx, 256, 256, rand, 1600, 'rgba(220,240,250,0.22)', 'rgba(65,82,92,0.15)', 2.5);
      const map = finalizeTexture(c, true, 2, 2, maxAniso, textures);
      return track(
        new THREE.MeshPhysicalMaterial({
          map,
          roughness: 0.32,
          metalness: 0.58,
          clearcoat: 0.7,
          clearcoatRoughness: 0.18,
        }),
      );
    })(),
    containerBlue: (() => {
      const [c, ctx] = makeCanvas(256, 256);
      const rand = mulberry32(6101);
      ctx.fillStyle = '#294356';
      ctx.fillRect(0, 0, 256, 256);
      for (let x = 0; x < 256; x += 16) {
        ctx.fillStyle = 'rgba(0,0,0,0.32)';
        ctx.fillRect(x, 0, 5, 256);
        ctx.fillStyle = 'rgba(110,160,190,0.15)';
        ctx.fillRect(x + 5, 0, 3, 256);
      }
      for (let i = 0; i < 16; i++) {
        ctx.fillStyle = `rgba(125, 62, 32, ${0.2 + rand() * 0.25})`;
        ctx.fillRect(rand() * 256, 140 + rand() * 116, 14 + rand() * 30, 12 + rand() * 32);
      }
      const map = finalizeTexture(c, true, 2, 1, maxAniso, textures);
      return track(new THREE.MeshStandardMaterial({ map, roughness: 0.62, metalness: 0.58 }));
    })(),
    containerRust: (() => {
      const [c, ctx] = makeCanvas(256, 256);
      const rand = mulberry32(6102);
      ctx.fillStyle = '#5c3426';
      ctx.fillRect(0, 0, 256, 256);
      for (let x = 0; x < 256; x += 16) {
        ctx.fillStyle = 'rgba(0,0,0,0.34)';
        ctx.fillRect(x, 0, 5, 256);
        ctx.fillStyle = 'rgba(180,105,70,0.14)';
        ctx.fillRect(x + 5, 0, 3, 256);
      }
      drawNoiseOverlay(ctx, 256, 256, rand, 1200, 'rgba(30,14,8,0.28)', 'rgba(170,96,55,0.16)', 2.4);
      const map = finalizeTexture(c, true, 2, 1, maxAniso, textures);
      return track(new THREE.MeshStandardMaterial({ map, roughness: 0.72, metalness: 0.48 }));
    })(),
    pierPlank: (() => {
      const [c, ctx] = makeCanvas(256, 256);
      const rand = mulberry32(6103);
      ctx.fillStyle = '#3b342c';
      ctx.fillRect(0, 0, 256, 256);
      for (let r = 0; r < 8; r++) {
        ctx.fillStyle = `rgb(${54 + Math.floor(rand() * 16)}, ${48 + Math.floor(rand() * 14)}, ${40 + Math.floor(rand() * 12)})`;
        ctx.fillRect(0, r * 32 + 2, 256, 28);
      }
      drawNoiseOverlay(ctx, 256, 256, rand, 1400, 'rgba(12,14,16,0.32)', 'rgba(110,105,94,0.12)', 2);
      const map = finalizeTexture(c, true, 3, 3, maxAniso, textures);
      return track(new THREE.MeshStandardMaterial({ map, roughness: 0.85, metalness: 0.04 }));
    })(),
    archiveSlate: (() => {
      const [c, ctx] = makeCanvas(256, 256);
      const rand = mulberry32(9901);
      ctx.fillStyle = '#1c1f21';
      ctx.fillRect(0, 0, 256, 256);
      for (let r = 0; r < 4; r++) {
        for (let col = 0; col < 4; col++) {
          const v = 26 + Math.floor(rand() * 10);
          ctx.fillStyle = `rgb(${v}, ${v + 3}, ${v + 5})`;
          ctx.fillRect(col * 64 + 2, r * 64 + 2, 60, 60);
        }
      }
      drawNoiseOverlay(ctx, 256, 256, rand, 1000, 'rgba(0,0,0,0.35)', 'rgba(165,135,75,0.08)', 2);
      const map = finalizeTexture(c, true, 2, 2, maxAniso, textures);
      return track(
        new THREE.MeshPhysicalMaterial({
          map,
          roughness: 0.28,
          metalness: 0.18,
          clearcoat: 0.8,
          clearcoatRoughness: 0.18,
        }),
      );
    })(),
    archiveGold: track(
      new THREE.MeshStandardMaterial({
        color: 0xd9b25e,
        roughness: 0.22,
        metalness: 0.92,
      }),
    ),
    archiveVelvet: track(
      new THREE.MeshStandardMaterial({
        color: 0x521d20,
        roughness: 0.92,
        metalness: 0.02,
      }),
    ),
    brushedSteel: (() => {
      const [c, ctx] = makeCanvas(256, 256);
      const rand = mulberry32(8111);
      ctx.fillStyle = '#73797e';
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 2) {
        const shade = 104 + Math.floor(rand() * 34);
        ctx.fillStyle = `rgba(${shade}, ${shade + 4}, ${shade + 8}, 0.42)`;
        ctx.fillRect(0, y, 256, 1);
      }
      drawNoiseOverlay(ctx, 256, 256, rand, 650, 'rgba(20,24,28,0.18)', 'rgba(220,228,236,0.14)', 1.5);
      const map = finalizeTexture(c, true, 1, 1, maxAniso, textures);
      return track(new THREE.MeshStandardMaterial({ map, roughness: 0.34, metalness: 0.86 }));
    })(),
    agedCopper: (() => {
      const [c, ctx] = makeCanvas(256, 256);
      const rand = mulberry32(8112);
      ctx.fillStyle = '#8b5134';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 18; i++) {
        const x = rand() * 256;
        const y = rand() * 256;
        const r = 10 + rand() * 26;
        const g = ctx.createRadialGradient(x, y, 2, x, y, r);
        g.addColorStop(0, 'rgba(62, 118, 102, 0.36)');
        g.addColorStop(1, 'rgba(62, 118, 102, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      drawNoiseOverlay(ctx, 256, 256, rand, 800, 'rgba(42,20,12,0.22)', 'rgba(218,154,108,0.15)', 2);
      const map = finalizeTexture(c, true, 1, 1, maxAniso, textures);
      return track(new THREE.MeshStandardMaterial({ map, roughness: 0.44, metalness: 0.78 }));
    })(),
    enamelCream: track(
      new THREE.MeshStandardMaterial({
        color: 0xd8d0be,
        roughness: 0.36,
        metalness: 0.08,
      }),
    ),
    leatherBound: track(
      new THREE.MeshStandardMaterial({
        color: 0x3b221a,
        roughness: 0.72,
        metalness: 0.06,
      }),
    ),
    frostedGlass: track(
      new THREE.MeshPhysicalMaterial({
        color: 0xdbe6ea,
        roughness: 0.24,
        metalness: 0.05,
        transparent: true,
        opacity: 0.44,
        clearcoat: 0.65,
      }),
    ),
    patinaBronze: (() => {
      const [c, ctx] = makeCanvas(256, 256);
      const rand = mulberry32(9201);
      ctx.fillStyle = '#534632';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 24; i++) {
        const x = rand() * 256;
        const y = rand() * 256;
        const r = 12 + rand() * 28;
        const g = ctx.createRadialGradient(x, y, 2, x, y, r);
        g.addColorStop(0, 'rgba(66, 128, 108, 0.34)');
        g.addColorStop(1, 'rgba(66, 128, 108, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      drawNoiseOverlay(ctx, 256, 256, rand, 720, 'rgba(24,20,14,0.22)', 'rgba(196,166,104,0.16)', 2);
      const map = finalizeTexture(c, true, 1, 1, maxAniso, textures);
      return track(new THREE.MeshStandardMaterial({ map, roughness: 0.48, metalness: 0.72 }));
    })(),
    agedOak: (() => {
      const [c, ctx] = makeCanvas(256, 256);
      const rand = mulberry32(9202);
      ctx.fillStyle = '#3f291c';
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 3) {
        const drift = Math.sin(y * 0.08) * 14;
        ctx.strokeStyle = y % 6 === 0 ? 'rgba(22, 13, 8, 0.34)' : 'rgba(112, 74, 44, 0.22)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(85, y + drift, 170, y - drift, 256, y);
        ctx.stroke();
      }
      drawNoiseOverlay(ctx, 256, 256, rand, 620, 'rgba(18,10,6,0.2)', 'rgba(155,112,72,0.12)', 1.5);
      const map = finalizeTexture(c, true, 1, 1, maxAniso, textures);
      return track(new THREE.MeshStandardMaterial({ map, roughness: 0.64, metalness: 0.06 }));
    })(),
    oxidizedZinc: (() => {
      const [c, ctx] = makeCanvas(256, 256);
      const rand = mulberry32(9203);
      ctx.fillStyle = '#5c6469';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 40; i++) {
        const x = rand() * 256;
        const y = rand() * 256;
        const w = 14 + rand() * 26;
        const h = 10 + rand() * 22;
        const shade = 78 + Math.floor(rand() * 38);
        ctx.fillStyle = `rgba(${shade}, ${shade + 5}, ${shade + 9}, 0.28)`;
        ctx.fillRect(x, y, w, h);
      }
      drawNoiseOverlay(ctx, 256, 256, rand, 750, 'rgba(22,26,29,0.2)', 'rgba(204,214,220,0.14)', 1.8);
      const map = finalizeTexture(c, true, 1, 1, maxAniso, textures);
      return track(new THREE.MeshStandardMaterial({ map, roughness: 0.52, metalness: 0.68 }));
    })(),
    amberGlass: track(
      new THREE.MeshPhysicalMaterial({
        color: 0xdca048,
        emissive: new THREE.Color(0x6e410c),
        emissiveIntensity: 0.28,
        roughness: 0.18,
        metalness: 0.04,
        transparent: true,
        opacity: 0.64,
        clearcoat: 0.8,
      }),
    ),
    brushedNickel: (() => {
      const [c, ctx] = makeCanvas(256, 256);
      const rand = mulberry32(91301);
      ctx.fillStyle = '#aeb6bd';
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 1) {
        const shade = 158 + Math.floor((rand() - 0.5) * 34);
        ctx.fillStyle = `rgb(${shade},${shade + 4},${shade + 9})`;
        ctx.fillRect(0, y, 256, 1);
      }
      for (let i = 0; i < 180; i++) {
        ctx.strokeStyle = rand() > 0.5 ? 'rgba(245,250,255,0.22)' : 'rgba(55,64,72,0.18)';
        ctx.lineWidth = 0.7;
        const y = rand() * 256;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y + (rand() - 0.5) * 2);
        ctx.stroke();
      }
      const map = finalizeTexture(c, true, 1, 1, maxAniso, textures);
      return track(new THREE.MeshStandardMaterial({ map, roughness: 0.3, metalness: 0.86 }));
    })(),
    cobaltEnamel: (() => {
      const [c, ctx] = makeCanvas(256, 256);
      const rand = mulberry32(91302);
      const grad = ctx.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0, '#22456c');
      grad.addColorStop(0.5, '#193556');
      grad.addColorStop(1, '#12263f');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);
      drawNoiseOverlay(ctx, 256, 256, rand, 620, 'rgba(8,14,24,0.25)', 'rgba(130,175,220,0.12)', 1.5);
      for (let i = 0; i < 28; i++) {
        ctx.fillStyle = 'rgba(42,36,30,0.65)';
        ctx.beginPath();
        ctx.arc(rand() * 256, rand() * 256, 1.2 + rand() * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      const map = finalizeTexture(c, true, 1, 1, maxAniso, textures);
      return track(new THREE.MeshStandardMaterial({ map, roughness: 0.28, metalness: 0.26 }));
    })(),
    weatheredTeak: (() => {
      const [c, ctx] = makeCanvas(256, 256);
      const rand = mulberry32(91303);
      ctx.fillStyle = '#4e3422';
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 3) {
        const wave = Math.sin(y * 0.11) * 10 + (rand() - 0.5) * 18;
        const r = Math.max(30, Math.min(120, Math.floor(78 + wave)));
        const g = Math.max(20, Math.min(86, Math.floor(52 + wave * 0.65)));
        const b = Math.max(14, Math.min(62, Math.floor(34 + wave * 0.45)));
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(0, y, 256, 3);
      }
      drawNoiseOverlay(ctx, 256, 256, rand, 700, 'rgba(18,11,6,0.28)', 'rgba(155,112,72,0.14)', 1.4);
      const map = finalizeTexture(c, true, 1, 1, maxAniso, textures);
      return track(new THREE.MeshStandardMaterial({ map, roughness: 0.72, metalness: 0.05 }));
    })(),
    frostedQuartz: track(
      new THREE.MeshPhysicalMaterial({
        color: 0xd9e8f2,
        emissive: new THREE.Color(0x1b2b36),
        emissiveIntensity: 0.14,
        roughness: 0.14,
        metalness: 0.06,
        transparent: true,
        opacity: 0.42,
        clearcoat: 0.85,
      }),
    ),
    copperVerdi: (() => {
      const [c, ctx] = makeCanvas(256, 256);
      const rand = mulberry32(91401);
      ctx.fillStyle = '#7e5236';
      ctx.fillRect(0, 0, 256, 256);
      // Verdigris patina blotches
      for (let i = 0; i < 64; i++) {
        const x = rand() * 256;
        const y = rand() * 256;
        const r = 6 + rand() * 22;
        const g = ctx.createRadialGradient(x, y, 1, x, y, r);
        g.addColorStop(0, 'rgba(72, 138, 118, 0.42)');
        g.addColorStop(1, 'rgba(72, 138, 118, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      drawNoiseOverlay(ctx, 256, 256, rand, 650, 'rgba(26,18,12,0.22)', 'rgba(130,192,168,0.16)', 1.5);
      const map = finalizeTexture(c, true, 1, 1, maxAniso, textures);
      return track(new THREE.MeshStandardMaterial({ map, roughness: 0.48, metalness: 0.72 }));
    })(),
    slateTile: (() => {
      const [c, ctx] = makeCanvas(256, 256);
      const rand = mulberry32(91402);
      ctx.fillStyle = '#2d3338';
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 4) {
        const v = 42 + Math.floor((rand() - 0.5) * 16);
        ctx.fillStyle = `rgb(${v},${v + 5},${v + 10})`;
        ctx.fillRect(0, y, 256, 4);
      }
      drawNoiseOverlay(ctx, 256, 256, rand, 720, 'rgba(12,15,18,0.26)', 'rgba(120,136,148,0.12)', 1.6);
      const map = finalizeTexture(c, true, 1, 1, maxAniso, textures);
      return track(new THREE.MeshStandardMaterial({ map, roughness: 0.82, metalness: 0.08 }));
    })(),
    mahoganyLacquer: (() => {
      const [c, ctx] = makeCanvas(256, 256);
      const rand = mulberry32(91403);
      ctx.fillStyle = '#471f17';
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 2) {
        const wave = Math.sin(y * 0.14) * 9 + (rand() - 0.5) * 12;
        const r = Math.max(36, Math.min(115, Math.floor(74 + wave)));
        const g = Math.max(16, Math.min(54, Math.floor(31 + wave * 0.45)));
        const b = Math.max(12, Math.min(44, Math.floor(23 + wave * 0.35)));
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(0, y, 256, 2);
      }
      drawNoiseOverlay(ctx, 256, 256, rand, 420, 'rgba(20,8,6,0.22)', 'rgba(162,88,68,0.12)', 1.2);
      const map = finalizeTexture(c, true, 1, 1, maxAniso, textures);
      return track(new THREE.MeshStandardMaterial({ map, roughness: 0.32, metalness: 0.12 }));
    })(),
    crimsonBakelite: (() => {
      const [c, ctx] = makeCanvas(256, 256);
      const rand = mulberry32(91404);
      const grad = ctx.createLinearGradient(0, 0, 256, 256);
      grad.addColorStop(0, '#6a2020');
      grad.addColorStop(0.5, '#541818');
      grad.addColorStop(1, '#3d1111');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);
      drawNoiseOverlay(ctx, 256, 256, rand, 480, 'rgba(18,5,5,0.24)', 'rgba(185,90,78,0.14)', 1.3);
      const map = finalizeTexture(c, true, 1, 1, maxAniso, textures);
      return track(new THREE.MeshStandardMaterial({ map, roughness: 0.24, metalness: 0.16 }));
    })(),
    weatheredBrass: (() => {
      const [c, ctx] = makeCanvas(256, 256);
      const rand = mulberry32(91501);
      const grad = ctx.createLinearGradient(0, 0, 256, 256);
      grad.addColorStop(0, '#b58d46');
      grad.addColorStop(0.5, '#967134');
      grad.addColorStop(1, '#6f5224');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 42; i++) {
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(235,205,135,0.16)' : 'rgba(42,30,14,0.22)';
        ctx.lineWidth = 1 + rand() * 1.6;
        ctx.beginPath();
        const y = rand() * 256;
        ctx.moveTo(0, y);
        ctx.lineTo(256, y + (rand() - 0.5) * 14);
        ctx.stroke();
      }
      drawNoiseOverlay(ctx, 256, 256, rand, 520, 'rgba(30,22,10,0.22)', 'rgba(240,210,145,0.14)', 1.2);
      const map = finalizeTexture(c, true, 1, 1, maxAniso, textures);
      return track(new THREE.MeshStandardMaterial({ map, roughness: 0.34, metalness: 0.78 }));
    })(),
    enamelIvory: (() => {
      const [c, ctx] = makeCanvas(256, 256);
      const rand = mulberry32(91502);
      ctx.fillStyle = '#ddd6c5';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 18; i++) {
        ctx.strokeStyle = 'rgba(92,82,66,0.22)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        const sx = rand() * 256;
        const sy = rand() * 256;
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + (rand() - 0.5) * 44, sy + (rand() - 0.5) * 44);
        ctx.stroke();
      }
      drawNoiseOverlay(ctx, 256, 256, rand, 360, 'rgba(70,62,48,0.12)', 'rgba(255,252,244,0.2)', 1.1);
      const map = finalizeTexture(c, true, 1, 1, maxAniso, textures);
      return track(new THREE.MeshStandardMaterial({ map, roughness: 0.22, metalness: 0.08 }));
    })(),
    gunmetalSteel: (() => {
      const [c, ctx] = makeCanvas(256, 256);
      const rand = mulberry32(91503);
      const grad = ctx.createLinearGradient(0, 0, 256, 256);
      grad.addColorStop(0, '#3e474e');
      grad.addColorStop(0.5, '#2d353c');
      grad.addColorStop(1, '#1e242a');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 64; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(170,195,215,0.08)' : 'rgba(10,14,18,0.18)';
        ctx.fillRect(0, rand() * 256, 256, 1.5);
      }
      drawNoiseOverlay(ctx, 256, 256, rand, 460, 'rgba(12,16,20,0.25)', 'rgba(175,195,210,0.1)', 1.2);
      const map = finalizeTexture(c, true, 1, 1, maxAniso, textures);
      return track(new THREE.MeshStandardMaterial({ map, roughness: 0.36, metalness: 0.84 }));
    })(),
    agedCanvas: (() => {
      const [c, ctx] = makeCanvas(256, 256);
      const rand = mulberry32(91504);
      ctx.fillStyle = '#a89a7c';
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 6) {
        ctx.fillStyle = y % 12 === 0 ? 'rgba(65,55,38,0.13)' : 'rgba(235,224,196,0.1)';
        ctx.fillRect(0, y, 256, 2);
      }
      for (let x = 0; x < 256; x += 6) {
        ctx.fillStyle = x % 12 === 0 ? 'rgba(65,55,38,0.11)' : 'rgba(235,224,196,0.08)';
        ctx.fillRect(x, 0, 2, 256);
      }
      drawNoiseOverlay(ctx, 256, 256, rand, 500, 'rgba(58,46,28,0.18)', 'rgba(240,228,200,0.14)', 1.3);
      const map = finalizeTexture(c, true, 1, 1, maxAniso, textures);
      return track(new THREE.MeshStandardMaterial({ map, roughness: 0.86, metalness: 0.02 }));
    })(),
    refreshTextures: () => {
      textures.forEach((t) => {
        t.needsUpdate = true;
      });
      materials.forEach((m) => {
        m.needsUpdate = true;
      });
    },
    dispose: () => {
      textures.forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
    },
  };

  return lib;
}
