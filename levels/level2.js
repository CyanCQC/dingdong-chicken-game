import { Platform, MovingPlatform, Spike } from '../entities/platform.js';
import { Enemy } from '../entities/enemy.js';
import { Boss } from '../entities/boss.js';

export function createLevel2() {
  const platforms = [];
  const enemies = [];
  let boss = null;
  const dogX = 3200;
  const dogY = 0;

  const groundColor = '#2D3436';
  const platColor = '#636E72';

  platforms.push(new Platform(0, 500, 300, 100, groundColor));

  platforms.push(new Platform(350, 440, 120, 25, platColor));
  platforms.push(new Platform(520, 380, 120, 25, platColor));
  platforms.push(new Platform(700, 320, 120, 25, platColor));

  platforms.push(new Platform(880, 500, 200, 100, groundColor));

  platforms.push(new MovingPlatform(1150, 400, 100, 20, 0, 80, 1.2));

  platforms.push(new Platform(1350, 350, 150, 25, platColor));
  platforms.push(new Platform(1550, 280, 120, 25, platColor));

  platforms.push(new MovingPlatform(1750, 350, 100, 20, 80, 0, 1));

  platforms.push(new Platform(1950, 500, 300, 100, groundColor));

  platforms.push(new Platform(2300, 420, 100, 25, platColor));
  platforms.push(new Platform(2450, 340, 100, 25, platColor));
  platforms.push(new Platform(2600, 260, 100, 25, platColor));

  platforms.push(new Platform(2750, 500, 200, 100, groundColor));

  platforms.push(new MovingPlatform(3000, 400, 100, 20, 0, 60, 1.5));

  platforms.push(new Platform(3100, 500, 300, 100, groundColor));

  platforms.push(new Spike(950, 580, 150, 20));
  platforms.push(new Spike(2000, 580, 200, 20));

  enemies.push(new Enemy(900, 470, 'basic'));
  enemies[0].patrolLeft = 880;
  enemies[0].patrolRight = 1060;

  enemies.push(new Enemy(1970, 470, 'shooter'));
  enemies[1].patrolLeft = 1950;
  enemies[1].patrolRight = 2200;

  enemies.push(new Enemy(2050, 470, 'fast'));
  enemies[2].patrolLeft = 1950;
  enemies[2].patrolRight = 2200;

  enemies.push(new Enemy(2800, 470, 'tank'));
  enemies[3].patrolLeft = 2750;
  enemies[3].patrolRight = 2930;

  enemies.push(new Enemy(3150, 470, 'shooter'));
  enemies[4].patrolLeft = 3100;
  enemies[4].patrolRight = 3350;

  enemies.push(new Enemy(600, 340, 'flying'));
  enemies[5].patrolLeft = 500;
  enemies[5].patrolRight = 800;
  enemies[5].flyBaseY = 340;

  enemies.push(new Enemy(1600, 240, 'flying'));
  enemies[6].patrolLeft = 1500;
  enemies[6].patrolRight = 1700;
  enemies[6].flyBaseY = 240;

  return { platforms, enemies, boss, dogX, dogY, spawnX: 50, spawnY: 460, bgColor: '#0F3460' };
}
