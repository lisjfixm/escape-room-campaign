import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { MaterialLibrary } from '../engine/materials';
import {
  applyV10ModelCraftToRoom,
  createBrassBarometer,
  createCipherRotorMachine,
  createForensicMicroscope,
  createRailwayTelegraphSounder,
  createSluiceGearbox,
  createUvForensicMarking,
  createVintagePostbox,
  updateV10AnimatedProps,
  UV_FORENSIC_CIPHERS,
} from '../engine/v10ModelCraft';

function createMockMaterials(): MaterialLibrary {
  const std = new THREE.MeshStandardMaterial({ color: 0x888888 });
  const phys = new THREE.MeshPhysicalMaterial({ color: 0xd9e8f2, transparent: true, opacity: 0.42 });
  return new Proxy(
    {
      amberGlass: phys,
      frostedGlass: phys,
      frostedQuartz: phys,
      refreshTextures: () => {},
      dispose: () => {
        std.dispose();
        phys.dispose();
      },
    } as unknown as MaterialLibrary,
    {
      get(target, prop) {
        if (prop in target) return (target as unknown as Record<PropertyKey, unknown>)[prop];
        return std;
      },
    },
  );
}

test('v10ModelCraft: all 6 articulated animated 3D models have finite geometry, 100% UV2, and clean animation ticks', () => {
  const mats = createMockMaterials();
  const builders = [
    createBrassBarometer,
    createSluiceGearbox,
    createVintagePostbox,
    createForensicMicroscope,
    createRailwayTelegraphSounder,
    createCipherRotorMachine,
  ];

  for (const build of builders) {
    const built = build(mats);
    assert.ok(built.group instanceof THREE.Group);
    let meshCount = 0;
    built.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        meshCount += 1;
        const pos = obj.geometry.getAttribute('position');
        assert.ok(pos && pos.count > 0, `Expected vertices on ${obj.name}`);
        const uv2 = obj.geometry.getAttribute('uv2');
        assert.ok(uv2 && uv2.count === pos.count, `Expected 100% UV2 coverage on ${built.group.name}`);
      }
    });
    assert.ok(meshCount >= 6, `Expected rich multi-part craft (>=6 meshes) for ${built.group.name}, got ${meshCount}`);
    // Verify animation tick runs cleanly across normal & reduced-motion modes
    built.animate(0, false);
    built.animate(2.5, false);
    built.animate(5.1, true);
  }
  mats.dispose();
});

test('v10ModelCraft: UV forensic ciphers cover all 7 chapters and mount safely with animated setpieces', () => {
  const mats = createMockMaterials();
  const themes: Array<keyof typeof UV_FORENSIC_CIPHERS> = [
    'prison',
    'sewer',
    'town',
    'precinct',
    'train',
    'dock',
    'archive',
  ];

  for (const theme of themes) {
    const uvMesh = createUvForensicMarking(UV_FORENSIC_CIPHERS[theme]);
    assert.equal(uvMesh.userData.uvReactive, true);
    assert.ok(typeof uvMesh.userData.uvCipherCode === 'string' && uvMesh.userData.uvCipherCode.length > 0);

    const room = new THREE.Group();
    const animators = applyV10ModelCraftToRoom(room, theme, 6, 3.2, 6, mats);
    assert.equal(animators.length, 1);
    updateV10AnimatedProps(animators, 3.4, false);
    let hasUv = false;
    room.traverse((obj) => {
      if (obj.userData?.uvReactive) hasUv = true;
    });
    assert.equal(hasUv, true, `Expected UV forensic marking mounted in ${theme} room`);
  }
  mats.dispose();
});
