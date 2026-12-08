import * as THREE from 'three';
import { RectCollider, RoomBounds } from '../../game/collision';
import { InspectSpec } from '../../game/inspectCamera';
import { DoorOpeningSpec } from '../../game/roomConnection';
import { GameState, PortalDef, RoomId } from '../../game/types';

export interface InteractableTarget {
  objectId: string;
  label: string;
  mesh: THREE.Object3D;
  kind?: 'action' | 'inspect' | 'dual';
  inspect?: InspectSpec;
}

export interface RoomHazardReport {
  inDanger: boolean;
  dangerLabel: string;
  resetPos?: [number, number];
}

export interface BuiltRoom {
  roomId: RoomId;
  group: THREE.Group;
  bounds: RoomBounds;
  colliders: RectCollider[];
  interactables: InteractableTarget[];
  portals: PortalDef[];
  /** Physical doorway openings connecting this room to adjacent rooms in 3D space */
  openings: DoorOpeningSpec[];
  backgroundColor: number;
  fogColor: number;
  fogDensity: number;
  defaultSpawn: { x: number; z: number; yaw: number };
  portalSpawns: Record<string, { x: number; z: number; yaw: number }>;
  /** Switches room between active-room and live-mounted-neighbor mode (hides duplicate shared door leaf, shadow casting, sky domes) */
  setNeighborMode?: (isNeighbor: boolean, sharedPortalId?: string | null) => void;
  /** Notifies active room when a neighbor is mounted behind one of its portals (e.g. hides fallback vestibule) */
  setNeighborMounted?: (portalId: string, mounted: boolean) => void;
  applyState: (state: GameState) => void;
  update: (dt: number, elapsed: number, state: GameState, playerPos: THREE.Vector3) => RoomHazardReport;
  dispose: () => void;
}
