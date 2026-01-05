import { Application, Container } from 'pixi.js';
import { CONFIG, TowerType } from './config';
import { Grid } from './Grid';
import { Tower } from './Tower';
import { Enemy } from './Enemy';
import { Projectile } from './Projectile';
import { Wave } from './Wave';

export class Game {
  app: Application;
  grid: Grid;
  wave: Wave;

  towers: Tower[] = [];
  enemies: Enemy[] = [];
  projectiles: Projectile[] = [];

  currency: number = CONFIG.STARTING_CURRENCY;
  lives: number = CONFIG.STARTING_LIVES;
  selectedTower: TowerType | null = null;
  gameOver: boolean = false;
  won: boolean = false;

  private towerContainer: Container;
  private enemyContainer: Container;
  private projectileContainer: Container;

  // UI elements
  private currencyEl: HTMLElement;
  private livesEl: HTMLElement;
  private waveEl: HTMLElement;
  private startBtn: HTMLElement;
  private gameOverEl: HTMLElement;

  constructor(app: Application) {
    this.app = app;

    // Create containers
    this.grid = new Grid();
    this.app.stage.addChild(this.grid.container);

    this.towerContainer = new Container();
    this.app.stage.addChild(this.towerContainer);

    this.enemyContainer = new Container();
    this.app.stage.addChild(this.enemyContainer);

    this.projectileContainer = new Container();
    this.app.stage.addChild(this.projectileContainer);

    // Wave system
    this.wave = new Wave(this.grid.path, (enemy) => this.addEnemy(enemy));

    // Get UI elements
    this.currencyEl = document.getElementById('currency')!;
    this.livesEl = document.getElementById('lives')!;
    this.waveEl = document.getElementById('wave')!;
    this.startBtn = document.getElementById('start-btn')!;
    this.gameOverEl = document.getElementById('game-over')!;

    this.setupEventListeners();
    this.updateUI();
  }

  private setupEventListeners(): void {
    // Canvas click for tower placement
    this.app.canvas.addEventListener('click', (e) => this.handleCanvasClick(e));

    // Tower selection buttons
    const towerBtns = document.querySelectorAll('.tower-btn');
    towerBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const type = btn.getAttribute('data-tower') as TowerType;
        this.selectTower(type);

        // Update button states
        towerBtns.forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
      });
    });

    // Start wave button
    this.startBtn.addEventListener('click', () => this.startWave());

    // Restart button
    document.getElementById('restart-btn')!.addEventListener('click', () => {
      location.reload();
    });
  }

  private handleCanvasClick(e: MouseEvent): void {
    if (this.gameOver || !this.selectedTower) return;

    const rect = this.app.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const gridPos = this.grid.pixelToGrid(x, y);
    const cost = CONFIG.TOWERS[this.selectedTower].cost;

    if (this.currency >= cost && this.grid.canPlaceTower(gridPos.x, gridPos.y)) {
      this.placeTower(gridPos.x, gridPos.y, this.selectedTower);
      this.currency -= cost;
      this.updateUI();
    }
  }

  private selectTower(type: TowerType): void {
    this.selectedTower = type;
  }

  private placeTower(gridX: number, gridY: number, type: TowerType): void {
    const pixelPos = this.grid.gridToPixel(gridX, gridY);
    const tower = new Tower(pixelPos.x, pixelPos.y, type);
    this.towers.push(tower);
    this.towerContainer.addChild(tower.container);
    this.grid.placeTower(gridX, gridY);
  }

  private addEnemy(enemy: Enemy): void {
    this.enemies.push(enemy);
    this.enemyContainer.addChild(enemy.container);
  }

  private startWave(): void {
    if (this.wave.startWave()) {
      this.updateUI();
    }
  }

  update(): void {
    if (this.gameOver) return;

    const now = performance.now();
    const delta = this.app.ticker.deltaMS;

    // Update wave spawner
    this.wave.update(delta);

    // Update enemies
    for (const enemy of this.enemies) {
      enemy.update();

      if (enemy.reachedEnd) {
        this.lives--;
        this.updateUI();
        if (this.lives <= 0) {
          this.endGame(false);
          return;
        }
      }
    }

    // Remove dead/escaped enemies
    this.enemies = this.enemies.filter((enemy) => {
      if (enemy.isDead || enemy.reachedEnd) {
        if (enemy.isDead) {
          this.currency += enemy.reward;
          this.updateUI();
        }
        this.enemyContainer.removeChild(enemy.container);
        return false;
      }
      return true;
    });

    // Update towers
    for (const tower of this.towers) {
      const projectile = tower.update(this.enemies, now);
      if (projectile) {
        this.projectiles.push(projectile);
        this.projectileContainer.addChild(projectile.container);
      }
    }

    // Update projectiles
    for (const projectile of this.projectiles) {
      projectile.update();
    }

    // Remove done projectiles
    this.projectiles = this.projectiles.filter((projectile) => {
      if (projectile.isDone) {
        this.projectileContainer.removeChild(projectile.container);
        return false;
      }
      return true;
    });

    // Check win condition
    if (
      this.wave.isComplete() &&
      !this.wave.isSpawning &&
      this.enemies.length === 0
    ) {
      this.endGame(true);
    }
  }

  private updateUI(): void {
    this.currencyEl.textContent = `🐟 ${this.currency}`;
    this.livesEl.textContent = `❤️ ${this.lives}`;
    this.waveEl.textContent = `Wave: ${this.wave.currentWave}/${CONFIG.WAVES.length}`;

    // Disable start button during wave or if all waves complete
    const startBtnEl = this.startBtn as HTMLButtonElement;
    startBtnEl.disabled = this.wave.isSpawning || this.wave.isComplete();

    if (this.wave.isComplete() && !this.wave.isSpawning) {
      startBtnEl.textContent = 'Final Wave!';
    } else if (this.wave.isSpawning) {
      startBtnEl.textContent = 'Wave in Progress...';
    } else {
      startBtnEl.textContent = `Start Wave ${this.wave.currentWave + 1}`;
    }

    // Update tower button states based on affordability
    const towerBtns = document.querySelectorAll('.tower-btn');
    towerBtns.forEach((btn) => {
      const type = btn.getAttribute('data-tower') as TowerType;
      const cost = CONFIG.TOWERS[type].cost;
      (btn as HTMLButtonElement).style.opacity = this.currency >= cost ? '1' : '0.5';
    });
  }

  private endGame(won: boolean): void {
    this.gameOver = true;
    this.won = won;

    const titleEl = document.getElementById('game-over-title')!;
    const msgEl = document.getElementById('game-over-msg')!;

    if (won) {
      titleEl.textContent = '🎉 Victory! 🎉';
      msgEl.textContent = 'You defended your home from all the mice!';
    } else {
      titleEl.textContent = '😿 Game Over!';
      msgEl.textContent = 'The mice invaded your home!';
    }

    this.gameOverEl.style.display = 'block';
  }
}
