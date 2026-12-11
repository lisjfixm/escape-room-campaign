import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  applyV8ModelCraftToRoom,
  createArchiveOrreryChandelier,
  createCastIronRadiator,
  createEvidencePinboard,
  createHandheldFlashlightViewmodel,
  createHarborBollardRopeCoil,
  createRailcarLuggageRack,
  createSewerPipeManifold,
  createVintageStreetlampBracket,
  createWallIntercomBox,
} from '../engine/v8ModelCraft';
import { measureObject3DTriangles, measureUv2Coverage } from '../engine/modular3dKit';
import type { MaterialLibrary } from '../engine/materials';

function createStubMaterialLibrary(): MaterialLibrary {
  const mat = new THREE.MeshStandardMaterial({ color: 0x888888 });
  const phys = new THREE.MeshPhysicalMaterial({ color: 0xcccccc });
  return new Proxy({} as MaterialLibrary, {
    get(_target, prop) {
      if (prop === 'frostedGlass') return phys;
      if (prop === 'dispose' || prop === 'refreshTextures') return () => {};
      return mat;
    },
  });
}

test('v8ModelCraft: all 9 high-craft 3D models produce valid geometry with 100% UV2 coverage', () => {
  const mats = createStubMaterialLibrary();
  const extraMats: THREE.Material[] = [];

  const flashlight = createHandheldFlashlightViewmodel(mats);
  const models: Array<[string, THREE.Object3D]> = [
    ['flashlight', flashlight.root],
    ['radiator', createCastIronRadiator(mats)],
    ['intercom', createWallIntercomBox(mats)],
    ['manifold', createSewerPipeManifold(mats).group],
    ['streetlamp', createVintageStreetlampBracket(mats)],
    ['pinboard', createEvidencePinboard(mats, extraMats)],
    ['luggageRack', createRailcarLuggageRack(mats)],
    ['bollard', createHarborBollardRopeCoil(mats)],
    ['orrery', createArchiveOrreryChandelier(mats).group],
  ];

  for (const [name, obj] of models) {
    const tris = measureObject3DTriangles(obj);
    assert.ok(tris >= 40, `${name} should have rich geometry (>=40 tris), got ${tris}`);
    const uv2 = measureUv2Coverage(obj);
    assert.ok(uv2.totalMeshes >= 3, `${name} should be multi-part (>=3 meshes)`);
    assert.equal(uv2.uv2Meshes, uv2.totalMeshes, `${name} must have 100% UV2 lightmap coverage`);
  }

  flashlight.dispose();
  extraMats.forEach((m) => m.dispose());
});

test('v8ModelCraft: applyV8ModelCraftToRoom injects setpieces safely across all 7 chapter themes', () => {
  const mats = createStubMaterialLibrary();
  const themes = ['prison', 'sewer', 'town', 'police', 'train', 'harbor', 'archive'] as const;

  for (const theme of themes) {
    const group = new THREE.Group();
    const extraMats: THREE.Material[] = [];
    const handle = applyV8ModelCraftToRoom({
      roomId: 'room_01_cell',
      theme,
      isOutdoor: false,
      isBespokeRoom: false,
      bounds: { minX: -3, maxX: 3, minZ: -3, maxZ: 3 },
      portalSides: new Set(['north', 'south']),
      group,
      mats,
      extraMats,
    });
    assert.ok(group.children.length >= 1, `Theme ${theme} should receive at least one v8 setpiece`);
    // Run update tick to ensure zero runtime errors
    handle.update(0.016, 1.5);
    extraMats.forEach((m) => m.dispose());
  }
});
