import { Container, Text } from 'pixi.js';
import { CONFIG } from './config';
import { Point } from './types';

export class Enemy {
  container: Container;
  health: number;
  maxHealth: number;
  speed: number;
  reward: number;
  isDead: boolean = false;
  reachedEnd: boolean = false;

  private path: Point[];
  private currentWaypoint: number = 0;
  private emoji: Text;

  x: number;
  y: number;

  constructor(path: Point[]) {
    this.container = new Container();
    this.path = path;
    this.health = CONFIG.ENEMY.mouse.health;
    this.maxHealth = this.health;
    this.speed = CONFIG.ENEMY.mouse.speed;
    this.reward = CONFIG.ENEMY.mouse.reward;

    // Start at first waypoint
    this.x = path[0].x;
    this.y = path[0].y;
    this.currentWaypoint = 0;

    // Create emoji sprite
    this.emoji = new Text({
      text: CONFIG.ENEMY.mouse.emoji,
      style: {
        fontSize: 28,
        fill: 0xffffff
      }
    });
    this.emoji.anchor.set(0.5);
    this.container.addChild(this.emoji);

    this.updatePosition();
  }

  update(): void {
    if (this.isDead || this.reachedEnd) return;

    const target = this.path[this.currentWaypoint];
    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < this.speed) {
      // Reached waypoint
      this.currentWaypoint++;
      if (this.currentWaypoint >= this.path.length) {
        this.reachedEnd = true;
        return;
      }
    } else {
      // Move toward waypoint
      this.x += (dx / dist) * this.speed;
      this.y += (dy / dist) * this.speed;
    }

    this.updatePosition();
  }

  private updatePosition(): void {
    this.container.x = this.x;
    this.container.y = this.y;
  }

  takeDamage(amount: number): void {
    this.health -= amount;
    if (this.health <= 0) {
      this.health = 0;
      this.isDead = true;
    }
    // Flash red on damage
    this.emoji.tint = 0xff0000;
    setTimeout(() => {
      if (!this.isDead) {
        this.emoji.tint = 0xffffff;
      }
    }, 100);
  }

  getPosition(): Point {
    return { x: this.x, y: this.y };
  }
}
