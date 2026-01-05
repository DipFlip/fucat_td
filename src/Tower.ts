import { Container, Text, Graphics } from 'pixi.js';
import { CONFIG, TowerType } from './config';
import { Enemy } from './Enemy';
import { Projectile } from './Projectile';

export class Tower {
  container: Container;
  type: TowerType;
  range: number;
  damage: number;
  fireRate: number;
  projectileSpeed: number;
  color: number;

  private x: number;
  private y: number;
  private lastFire: number = 0;
  private emoji: Text;
  private rangeCircle: Graphics;

  constructor(x: number, y: number, type: TowerType) {
    this.container = new Container();
    this.type = type;
    this.x = x;
    this.y = y;

    const config = CONFIG.TOWERS[type];
    this.range = config.range;
    this.damage = config.damage;
    this.fireRate = config.fireRate;
    this.projectileSpeed = config.projectileSpeed;
    this.color = config.color;

    // Range indicator (hidden by default)
    this.rangeCircle = new Graphics();
    this.rangeCircle.circle(0, 0, this.range);
    this.rangeCircle.fill({ color: this.color, alpha: 0.1 });
    this.rangeCircle.circle(0, 0, this.range);
    this.rangeCircle.stroke({ color: this.color, width: 2, alpha: 0.3 });
    this.rangeCircle.visible = false;
    this.container.addChild(this.rangeCircle);

    // Tower emoji
    this.emoji = new Text({
      text: config.emoji,
      style: {
        fontSize: 32,
        fill: 0xffffff
      }
    });
    this.emoji.anchor.set(0.5);
    this.container.addChild(this.emoji);

    this.container.x = x;
    this.container.y = y;

    // Hover effects
    this.container.eventMode = 'static';
    this.container.on('pointerenter', () => {
      this.rangeCircle.visible = true;
    });
    this.container.on('pointerleave', () => {
      this.rangeCircle.visible = false;
    });
  }

  update(enemies: Enemy[], now: number): Projectile | null {
    // Check fire rate cooldown
    if (now - this.lastFire < this.fireRate) {
      return null;
    }

    // Find nearest enemy in range
    let nearestEnemy: Enemy | null = null;
    let nearestDist = Infinity;

    for (const enemy of enemies) {
      if (enemy.isDead || enemy.reachedEnd) continue;

      const pos = enemy.getPosition();
      const dx = pos.x - this.x;
      const dy = pos.y - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist <= this.range && dist < nearestDist) {
        nearestEnemy = enemy;
        nearestDist = dist;
      }
    }

    if (nearestEnemy) {
      this.lastFire = now;
      return new Projectile(
        this.x,
        this.y,
        nearestEnemy,
        this.damage,
        this.projectileSpeed,
        this.color
      );
    }

    return null;
  }
}
