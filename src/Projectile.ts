import { Container, Graphics } from 'pixi.js';
import { Enemy } from './Enemy';

export class Projectile {
  container: Container;
  target: Enemy;
  damage: number;
  speed: number;
  isDone: boolean = false;

  private x: number;
  private y: number;
  private color: number;
  private graphics: Graphics;

  constructor(x: number, y: number, target: Enemy, damage: number, speed: number, color: number) {
    this.container = new Container();
    this.x = x;
    this.y = y;
    this.target = target;
    this.damage = damage;
    this.speed = speed;
    this.color = color;

    this.graphics = new Graphics();
    this.draw();
    this.container.addChild(this.graphics);
    this.updatePosition();
  }

  private draw(): void {
    this.graphics.circle(0, 0, 5);
    this.graphics.fill(this.color);
  }

  update(): void {
    if (this.isDone) return;

    // If target is dead or gone, mark as done
    if (this.target.isDead || this.target.reachedEnd) {
      this.isDone = true;
      return;
    }

    const targetPos = this.target.getPosition();
    const dx = targetPos.x - this.x;
    const dy = targetPos.y - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < this.speed + 10) {
      // Hit target
      this.target.takeDamage(this.damage);
      this.isDone = true;
      return;
    }

    // Move toward target
    this.x += (dx / dist) * this.speed;
    this.y += (dy / dist) * this.speed;
    this.updatePosition();
  }

  private updatePosition(): void {
    this.container.x = this.x;
    this.container.y = this.y;
  }
}
