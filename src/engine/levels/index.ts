import { CAMPAIGN_ROOMS } from '../../game/campaignData';
import { LevelId, RoomId } from '../../game/types';
import { MaterialLibrary } from '../materials';
import { BuiltRoom } from '../rooms/types';

export interface LevelChunkModule {
  buildLevelRoom: (
    roomId: RoomId,
    mats: MaterialLibrary,
    isSoftwareGl: boolean,
  ) => BuiltRoom;
}

const chunkCache = new Map<LevelId, Promise<LevelChunkModule>>();

function importLevelModule(levelId: LevelId): Promise<LevelChunkModule> {
  const existing = chunkCache.get(levelId);
  if (existing) return existing;

  const loader = (() => {
    switch (levelId) {
      case 'L1':
        return import('./levelL1');
      case 'L2':
        return import('./levelL2');
      case 'L3':
        return import('./levelL3');
      case 'L4':
        return import('./levelL4');
      case 'L5':
        return import('./levelL5');
      case 'L6':
        return import('./levelL6');
      case 'HIDDEN':
        return import('./levelArchive');
    }
  })();

  const tracked = loader.catch((err) => {
    // Evict rejected promise so player retry can attempt fresh download
    chunkCache.delete(levelId);
    throw err;
  });
  chunkCache.set(levelId, tracked);
  return tracked;
}

export function prefetchLevel(levelId: LevelId): void {
  if (!chunkCache.has(levelId)) {
    void importLevelModule(levelId).catch(() => {
      // Prefetch errors are silent; explicit loadRoomForLevel will surface UI retry if needed
    });
  }
}

export function getLevelIdForRoom(roomId: RoomId): LevelId {
  return CAMPAIGN_ROOMS[roomId]?.levelId ?? 'L1';
}

export async function loadRoomForLevel(
  roomId: RoomId,
  mats: MaterialLibrary,
  isSoftwareGl: boolean,
): Promise<BuiltRoom> {
  const levelId = getLevelIdForRoom(roomId);
  const mod = await importLevelModule(levelId);
  return mod.buildLevelRoom(roomId, mats, isSoftwareGl);
}
