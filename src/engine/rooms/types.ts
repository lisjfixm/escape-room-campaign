import * as THREE from 'three';
import { RectCollider, RoomBounds } from '../../game/collision';
import { InspectSpec } from '../../game/inspectCamera';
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
  backgroundColor: number;
  fogColor: number;
  fogDensity: number;
  defaultSpawn: { x: number; z: number; yaw: number };
  portalSpawns: Record<string, { x: number; z: number; yaw: number }>;
  applyState: (state: GameState) => void;
  update: (dt: number, elapsed: number, state: GameState, playerPos: THREE.Vector3) => RoomHazardReport;
  dispose: () => void;
}
