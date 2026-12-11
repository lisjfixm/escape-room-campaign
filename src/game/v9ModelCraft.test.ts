import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import type { MaterialLibrary } from '../engine/materials';
import {
  applyV9ModelCraftToRoom,
  createCelestialArchiveGlobe,
  createIndustrialExhaustFan,
  createPendulumWallClock,
  createRailwaySignalLantern,
  createReelToReelRecorder,
  createVintagePayphoneBox,
} from '../engine/v9ModelCraft';


function createMockMaterials(): MaterialLibrary {
  const std = new THREE.MeshStandardMaterial();
  const phys = new THREE.MeshPhysicalMaterial();
  return new Proxy(
    {
      frostedGlass: phys,
      amberGlass: phys,
      refreshTextures: () => {},
      dispose: () => {
        std.dispose();
        phys.dispose();
      },
    } as Record<string, unknown>,
    {
      get(target, prop: string) {
        if (prop in target) return target[prop];
        return std;
      },
    },
  ) as unknown as MaterialLibrary;
}

test('v9ModelCraft: all 6 articulated animated 3D models have finite geometry, 100% UV2, and clean animation ticks', () => {
  const mats = createMockMaterials();
  const factories = [
    ['pendulum_clock', () => createPendulumWallClock(mats)],
    ['exhaust_fan', () => createIndustrialExhaustFan(mats)],
    ['vintage_payphone', () => createVintagePayphoneBox(mats)],
    ['reel_recorder', () => createReelToReelRecorder(mats)],
    ['signal_lantern', () => createRailwaySignalLantern(mats)],
    ['celestial_globe', () => createCelestialArchiveGlobe(mats)],
  ] as const;

  for (const [label, create] of factories) {
    const rig = create();
    let meshCount = 0;
    rig.root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      meshCount += 1;
      const pos = mesh.geometry.getAttribute('position');
      assert.ok(pos && pos.count > 0, `${label} mesh has valid positions`);
      for (let i = 0; i < Math.min(pos.count, 30); i++) {
        assert.ok(Number.isFinite(pos.getX(i)), `${label} finite X`);
        assert.ok(Number.isFinite(pos.getY(i)), `${label} finite Y`);
        assert.ok(Number.isFinite(pos.getZ(i)), `${label} finite Z`);
      }
      assert.ok(mesh.geometry.getAttribute('uv2'), `${label} mesh has UV2 channel`);
    });
    assert.ok(meshCount >= 6, `${label} has rich sub-mesh craft (${meshCount})`);

    // Step animation multiple frames cleanly
    assert.doesNotThrow(() => {
      rig.update(0.016, 0.5);
      rig.update(0.016, 2.5);
      rig.update(0.033, 10.0);
    });
    rig.dispose();
  }
  mats.dispose();
});

test('v9ModelCraft: applyV9ModelCraftToRoom mounts animated setpieces safely across all 7 chapter themes', () => {
  const mats = createMockMaterials();
  const themes = ['prison', 'sewer', 'town', 'precinct', 'train', 'dock', 'archive'] as const;
  const bounds = { minX: -4, maxX: 4, minZ: -4, maxZ: 4 };

  for (const theme of themes) {
    const group = new THREE.Group();
    const handle = applyV9ModelCraftToRoom({
      roomId: 'room_01_cell',
      theme,
      isOutdoor: false,
      isBespokeRoom: false,
      bounds,
      portalSides: new Set(['north']),
      group,
      mats,
    });
    assert.ok(group.children.length >= 1, `Theme ${theme} received v9 hero model`);
    assert.doesNotThrow(() => handle.update(0.016, 1.25));
    handle.dispose();
  }
  mats.dispose();
});
