export interface Point {
  x: number;
  y: number;
}

export interface GridCell {
  x: number;
  y: number;
  isPath: boolean;
  hasTower: boolean;
}
