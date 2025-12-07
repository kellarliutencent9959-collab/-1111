import { Vector3 } from 'three';

export enum TreeMode {
  CHAOS = 'CHAOS',
  FORMED = 'FORMED'
}

export interface DualPosition {
  chaos: Vector3;
  formed: Vector3;
  speed: number; // For physics simulation weight
  rotation: Vector3;
}

export interface OrnamentProps {
  mode: TreeMode;
}
