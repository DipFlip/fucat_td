export const CONFIG = {
  CANVAS_WIDTH: 800,
  CANVAS_HEIGHT: 600,
  GRID_SIZE: 40,

  STARTING_CURRENCY: 100,
  STARTING_LIVES: 20,

  TOWERS: {
    basic: {
      emoji: '🐱',
      cost: 50,
      range: 120,
      damage: 10,
      fireRate: 1000, // ms between shots
      projectileSpeed: 5,
      color: 0xFFAA00
    },
    fast: {
      emoji: '😺',
      cost: 75,
      range: 80,
      damage: 5,
      fireRate: 300,
      projectileSpeed: 8,
      color: 0x00FFAA
    },
    sniper: {
      emoji: '😼',
      cost: 100,
      range: 200,
      damage: 25,
      fireRate: 2000,
      projectileSpeed: 12,
      color: 0xFF00AA
    }
  },

  ENEMY: {
    mouse: {
      emoji: '🐭',
      health: 30,
      speed: 1.5,
      reward: 15
    }
  },

  WAVES: [
    { count: 5, delay: 1000 },
    { count: 8, delay: 900 },
    { count: 12, delay: 800 },
    { count: 15, delay: 700 },
    { count: 20, delay: 600 },
    { count: 25, delay: 500 },
    { count: 30, delay: 400 },
    { count: 40, delay: 350 },
    { count: 50, delay: 300 },
    { count: 60, delay: 250 }
  ]
} as const;

export type TowerType = keyof typeof CONFIG.TOWERS;
