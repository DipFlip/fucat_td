import { Container, Graphics } from 'pixi.js';
import { CONFIG } from './config';
import { Point, GridCell } from './types';

export class Grid {
  container: Container;
  cells: GridCell[][] = [];
  path: Point[] = [];

  private cols: number;
  private rows: number;

  constructor() {
    this.container = new Container();
    this.cols = Math.floor(CONFIG.CANVAS_WIDTH / CONFIG.GRID_SIZE);
    this.rows = Math.floor(CONFIG.CANVAS_HEIGHT / CONFIG.GRID_SIZE);

    this.initCells();
    this.createPath();
    this.draw();
  }

  private initCells(): void {
    for (let x = 0; x < this.cols; x++) {
      this.cells[x] = [];
      for (let y = 0; y < this.rows; y++) {
        this.cells[x][y] = {
          x,
          y,
          isPath: false,
          hasTower: false
        };
      }
    }
  }

  private createPath(): void {
    // Create a winding path from left to right
    const pathCells: Point[] = [
      { x: 0, y: 7 },
      { x: 1, y: 7 },
      { x: 2, y: 7 },
      { x: 3, y: 7 },
      { x: 4, y: 7 },
      { x: 4, y: 6 },
      { x: 4, y: 5 },
      { x: 4, y: 4 },
      { x: 4, y: 3 },
      { x: 5, y: 3 },
      { x: 6, y: 3 },
      { x: 7, y: 3 },
      { x: 8, y: 3 },
      { x: 8, y: 4 },
      { x: 8, y: 5 },
      { x: 8, y: 6 },
      { x: 8, y: 7 },
      { x: 8, y: 8 },
      { x: 8, y: 9 },
      { x: 8, y: 10 },
      { x: 9, y: 10 },
      { x: 10, y: 10 },
      { x: 11, y: 10 },
      { x: 12, y: 10 },
      { x: 12, y: 9 },
      { x: 12, y: 8 },
      { x: 12, y: 7 },
      { x: 12, y: 6 },
      { x: 13, y: 6 },
      { x: 14, y: 6 },
      { x: 15, y: 6 },
      { x: 16, y: 6 },
      { x: 17, y: 6 },
      { x: 18, y: 6 },
      { x: 19, y: 6 }
    ];

    // Mark cells as path and create waypoints
    for (const cell of pathCells) {
      if (this.cells[cell.x] && this.cells[cell.x][cell.y]) {
        this.cells[cell.x][cell.y].isPath = true;
        // Convert to pixel coordinates (center of cell)
        this.path.push({
          x: cell.x * CONFIG.GRID_SIZE + CONFIG.GRID_SIZE / 2,
          y: cell.y * CONFIG.GRID_SIZE + CONFIG.GRID_SIZE / 2
        });
      }
    }
  }

  private draw(): void {
    const graphics = new Graphics();

    // Draw grid background
    for (let x = 0; x < this.cols; x++) {
      for (let y = 0; y < this.rows; y++) {
        const cell = this.cells[x][y];
        const px = x * CONFIG.GRID_SIZE;
        const py = y * CONFIG.GRID_SIZE;

        if (cell.isPath) {
          // Path color
          graphics.rect(px, py, CONFIG.GRID_SIZE, CONFIG.GRID_SIZE);
          graphics.fill(0x3d5a80);
        } else {
          // Grass color
          graphics.rect(px, py, CONFIG.GRID_SIZE, CONFIG.GRID_SIZE);
          graphics.fill(0x2d6a4f);
        }

        // Grid lines
        graphics.rect(px, py, CONFIG.GRID_SIZE, CONFIG.GRID_SIZE);
        graphics.stroke({ color: 0x1a1a2e, width: 1 });
      }
    }

    this.container.addChild(graphics);
  }

  canPlaceTower(gridX: number, gridY: number): boolean {
    if (gridX < 0 || gridX >= this.cols || gridY < 0 || gridY >= this.rows) {
      return false;
    }
    const cell = this.cells[gridX][gridY];
    return !cell.isPath && !cell.hasTower;
  }

  placeTower(gridX: number, gridY: number): void {
    if (this.canPlaceTower(gridX, gridY)) {
      this.cells[gridX][gridY].hasTower = true;
    }
  }

  pixelToGrid(px: number, py: number): Point {
    return {
      x: Math.floor(px / CONFIG.GRID_SIZE),
      y: Math.floor(py / CONFIG.GRID_SIZE)
    };
  }

  gridToPixel(gridX: number, gridY: number): Point {
    return {
      x: gridX * CONFIG.GRID_SIZE + CONFIG.GRID_SIZE / 2,
      y: gridY * CONFIG.GRID_SIZE + CONFIG.GRID_SIZE / 2
    };
  }
}
