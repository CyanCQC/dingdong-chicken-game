import { Platform, MovingPlatform, Spike } from '../entities/platform.js';
import { Enemy } from '../entities/enemy.js';
import { Boss } from '../entities/boss.js';

export function createLevel1() {
  const platforms = [];
  const enemies = [];
  let boss = null;
  const dogX = 2200;
  const dogY = 0;

  const groundColor = '#3D3D5C';
  const platColor = '#4A4A6A';

  platforms.push(new Platform(0, 500, 500, 100, groundColor));
  platforms.push(new Platform(550, 460, 200, 30, platColor));
  platforms.push(new Platform(800, 420, 180, 30, platColor));
  platforms.push(new Platform(1050, 500, 400, 100, groundColor));
  platforms.push(new Platform(1500, 440, 150, 30, platColor));
  platforms.push(new Platform(1700, 380, 150, 30, platColor));
  platforms.push(new Platform(1900, 500, 500, 100, groundColor));

  enemies.push(new Enemy(600, 430, 'basic'));
  enemies[0].patrolLeft = 550;
  enemies[0].patrolRight = 730;

  enemies.push(new Enemy(1100, 470, 'basic'));
  enemies[0] && (enemies[1].patrolLeft = 1050);
  enemies[1].patrolRight = 1400;

  enemies.push(new Enemy(1950, 470, 'fast'));
  enemies[2].patrolLeft = 1900;
  enemies[2].patrolRight = 2300;

  return { platforms, enemies, boss, dogX, dogY, spawnX: 50, spawnY: 460, bgColor: '#16213E' };
}
