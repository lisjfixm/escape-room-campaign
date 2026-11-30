import { MaterialLibrary } from '../materials';
import { buildCampaignRoom } from '../rooms/campaignRoomBuilder';
import { BuiltRoom } from '../rooms/types';
import { RoomId } from '../../game/types';

export function buildLevelRoom(
  roomId: RoomId,
  mats: MaterialLibrary,
  isSoftwareGl: boolean,
): BuiltRoom {
  return buildCampaignRoom(roomId, mats, isSoftwareGl);
}
