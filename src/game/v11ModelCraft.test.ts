import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import type { MaterialLibrary } from '../engine/materials';
import {
  applyV11ModelCraftToRoom,
  createMicrofilmReader,
  createPrisonAlarmBell,
  createSewerPistonPump,
  createTownGasLampPost,
  createTrainBoilerGaugeCluster,
  createVintageTypewriter,
  updateV11AnimatedProps,
} from '../engine/v11ModelCraft';
import { measureObject3DTriangles } from '../engine/modular3dKit';

function createMockMaterials(): MaterialLibrary {
  const cache = new Map<string, THREE.MeshStandardMaterial>();
  return new Proxy({ dispose: () => {} } as unknown as MaterialLibrary, {
    get(target, prop: string) {
      if (prop === 'dispose') return target.dispose;
      if (!cache.has(prop)) {
        cache.set(prop, new THREE.MeshStandardMaterial({ color: 0x888888 }));
      }
      return cache.get(prop);
    },
  });
}

function countMeshesWithUV2(obj: THREE.Object3D): { total: number; withUv2: number } {
  let total = 0;
  let withUv2 = 0;
  obj.traverse((child) => {
    const m = child as THREE.Mesh;
    if (m.isMesh && m.geometry) {
      total += 1;
      if (m.geometry.attributes.uv2) withUv2 += 1;
    }
  });
  return { total, withUv2 };
}

test('v11ModelCraft: builds all 6 articulated animated models with 100% UV2 coverage', () => {
  const mats = createMockMaterials();

  const builders = [
    createPrisonAlarmBell,
    createSewerPistonPump,
    createTownGasLampPost,
    createVintageTypewriter,
    createTrainBoilerGaugeCluster,
    createMicrofilmReader,
  ];

  for (const build of builders) {
    const rig = build(mats);
    assert.ok(rig.group instanceof THREE.Group);
    assert.ok(measureObject3DTriangles(rig.group) >= 9000);
    const uv = countMeshesWithUV2(rig.group);
    assert.ok(uv.total > 5);
    assert.equal(uv.withUv2, uv.total);
    rig.animate(0, false);
    rig.animate(1.75, true);
  }
});

test('v11ModelCraft: attaches theme-matched models into rooms and animates cleanly', () => {
  const mats = createMockMaterials();
  const themes = ['prison', 'sewer', 'town', 'precinct', 'train', 'dock', 'archive'] as const;

  for (const theme of themes) {
    const root = new THREE.Group();
    const animators = applyV11ModelCraftToRoom(root, theme, 6, 3.1, 6, mats);
    assert.ok(animators.length >= 1, `Expected animator for ${theme}`);
    assert.ok(root.children.length >= 1, `Expected mounted prop for ${theme}`);
    updateV11AnimatedProps(animators, 2.5, false);
  }
});
