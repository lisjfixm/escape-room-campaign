import * as THREE from 'three';
import { MaterialLibrary } from '../materials';
import { BuiltRoom } from '../rooms/types';
import { buildRoom01Cell } from '../rooms/room_01_cell';
import { buildRoom02Corridor } from '../rooms/room_02_corridor';
import { buildRoom03Guard } from '../rooms/room_03_guard';
import { buildRoom04Yard } from '../rooms/room_04_yard';
import { buildRoom05Gate } from '../rooms/room_05_gate';
import { buildCampaignRoom } from '../rooms/campaignRoomBuilder';
import { enrichRoomWithV7Density } from '../v7RoomEnricher';
import { GameState, RoomId } from '../../game/types';

function wrapBespokeWithV7(
  built: BuiltRoom,
  mats: MaterialLibrary,
  isSoftwareGl: boolean,
): BuiltRoom {
  const extraMats: THREE.Material[] = [];
  const enrichment = enrichRoomWithV7Density({
    roomId: built.roomId,
    group: built.group,
    bounds: built.bounds,
    interactables: built.interactables,
    extraMats,
    mats,
    isSoftwareGl,
    isBespokeRoom: true,
  });

  const origApply = built.applyState;
  const origUpdate = built.update;
  const origDispose = built.dispose;

  return {
    ...built,
    applyState: (state: GameState) => {
      origApply(state);
      enrichment.applyState(state);
    },
    update: (dt: number, elapsed: number, state: GameState, playerPos: THREE.Vector3) => {
      enrichment.update(dt, elapsed, state, playerPos);
      return origUpdate(dt, elapsed, state, playerPos);
    },
    dispose: () => {
      origDispose();
      extraMats.forEach((m) => {
        const std = m as THREE.MeshStandardMaterial;
        if (std.map) std.map.dispose();
        m.dispose();
      });
    },
  };
}

export function buildLevelRoom(
  roomId: RoomId,
  mats: MaterialLibrary,
  isSoftwareGl: boolean,
): BuiltRoom {
  switch (roomId) {
    case 'room_01_cell':
      return wrapBespokeWithV7(buildRoom01Cell(mats, isSoftwareGl), mats, isSoftwareGl);
    case 'room_02_corridor':
      return wrapBespokeWithV7(buildRoom02Corridor(mats, isSoftwareGl), mats, isSoftwareGl);
    case 'room_03_guard':
      return wrapBespokeWithV7(buildRoom03Guard(mats, isSoftwareGl), mats, isSoftwareGl);
    case 'room_04_yard':
      return wrapBespokeWithV7(buildRoom04Yard(mats, isSoftwareGl), mats, isSoftwareGl);
    case 'room_05_gate':
      return wrapBespokeWithV7(buildRoom05Gate(mats, isSoftwareGl), mats, isSoftwareGl);
    default:
      return buildCampaignRoom(roomId, mats, isSoftwareGl);
  }
}
