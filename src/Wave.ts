import { CONFIG } from './config';
import { Point } from './types';
import { Enemy } from './Enemy';

export class Wave {
  currentWave: number = 0;
  isSpawning: boolean = false;

  private path: Point[];
  private spawnTimer: number = 0;
  private spawnedCount: number = 0;
  private currentWaveConfig: { count: number; delay: number } | null = null;
  private onSpawn: (enemy: Enemy) => void;

  constructor(path: Point[], onSpawn: (enemy: Enemy) => void) {
    this.path = path;
    this.onSpawn = onSpawn;
  }

  startWave(): boolean {
    if (this.isSpawning) return false;
    if (this.currentWave >= CONFIG.WAVES.length) return false;

    this.currentWaveConfig = CONFIG.WAVES[this.currentWave];
    this.currentWave++;
    this.spawnedCount = 0;
    this.spawnTimer = 0;
    this.isSpawning = true;
    return true;
  }

  update(delta: number): void {
    if (!this.isSpawning || !this.currentWaveConfig) return;

    this.spawnTimer += delta;

    if (this.spawnTimer >= this.currentWaveConfig.delay) {
      this.spawnTimer = 0;
      this.spawnEnemy();
    }
  }

  private spawnEnemy(): void {
    if (!this.currentWaveConfig) return;

    const enemy = new Enemy(this.path);
    this.onSpawn(enemy);
    this.spawnedCount++;

    if (this.spawnedCount >= this.currentWaveConfig.count) {
      this.isSpawning = false;
    }
  }

  isComplete(): boolean {
    return this.currentWave >= CONFIG.WAVES.length;
  }

  getRemainingWaves(): number {
    return CONFIG.WAVES.length - this.currentWave;
  }
}
