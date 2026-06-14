export enum PrismType {
  TRIANGULAR = 'TRIANGULAR',
  QUADRANGULAR = 'QUADRANGULAR',
  COMPARISON = 'COMPARISON',
}

export interface Vector3D {
  x: number;
  y: number;
  z: number;
}

export interface Vertex {
  id: string; // E.g., 'A', "A'", 'B', "B'"...
  label: string;
  isTop: boolean;
}

export interface Edge {
  u: string; // start vertex label
  v: string; // end vertex label
  type: 'base_top' | 'base_bottom' | 'lateral';
}

export interface Face {
  id: string;
  vertices: string[]; // List of vertex labels in order
  type: 'base_top' | 'base_bottom' | 'lateral';
  label: string;
}

export interface DisplayOptions {
  showVertices: boolean;
  showBaseEdges: boolean;
  showLateralEdges: boolean;
  showBaseFaces: boolean;
  showLateralFaces: boolean;
}
