import { Application } from 'pixi.js';
import { CONFIG } from './config';
import { Game } from './Game';

async function init() {
  // Create Pixi application
  const app = new Application();

  await app.init({
    canvas: document.getElementById('game-canvas') as HTMLCanvasElement,
    width: CONFIG.CANVAS_WIDTH,
    height: CONFIG.CANVAS_HEIGHT,
    backgroundColor: 0x1a1a2e,
    antialias: true
  });

  // Create game instance
  const game = new Game(app);

  // Game loop
  app.ticker.add(() => {
    game.update();
  });
}

init().catch(console.error);
