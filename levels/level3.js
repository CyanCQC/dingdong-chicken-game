import { Platform, MovingPlatform, Spike } from '../entities/platform.js';
import { Enemy } from '../entities/enemy.js';
import { Boss } from '../entities/boss.js';

export function createLevel3() {
  const platforms = [];
  const enemies = [];
  const dogX = 3800;
  const dogY = 0;

  const groundColor = '#1B1B2F';
  const platColor = '#4A4A6A';

  platforms.push(new Platform(0, 500, 250, 100, groundColor));

  platforms.push(new Platform(300, 440, 100, 20, platColor));
  platforms.push(new Platform(450, 380, 100, 20, platColor));
  platforms.push(new Platform(600, 320, 100, 20, platColor));

  platforms.push(new Platform(750, 500, 200, 100, groundColor));

  platforms.push(new Spike(980, 580, 200, 20));

  platforms.push(new MovingPlatform(1050, 400, 90, 20, 0, 100, 1.3));

  platforms.push(new Platform(1250, 300, 130, 20, platColor));
  platforms.push(new Platform(1430, 240, 100, 20, platColor));

  platforms.push(new MovingPlatform(1600, 320, 90, 20, 100, 0, 1));

  platforms.push(new Platform(1800, 500, 150, 100, groundColor));

  platforms.push(new Spike(1980, 580, 100, 20));

  platforms.push(new Platform(2100, 440, 80, 20, platColor));
  platforms.push(new Platform(2230, 380, 80, 20, platColor));
  platforms.push(new Platform(2360, 320, 80, 20, platColor));
  platforms.push(new Platform(2490, 260, 80, 20, platColor));

  platforms.push(new Platform(2600, 500, 200, 100, groundColor));

  enemies.push(new Enemy(770, 470, 'shooter'));
  enemies[0].patrolLeft = 750;
  enemies[0].patrolRight = 930;

  enemies.push(new Enemy(1820, 470, 'tank'));
  enemies[1].patrolLeft = 1800;
  enemies[1].patrolRight = 1930;

  enemies.push(new Enemy(2620, 470, 'fast'));
  enemies[2].patrolLeft = 2600;
  enemies[2].patrolRight = 2780;

  enemies.push(new Enemy(2700, 470, 'shooter'));
  enemies[3].patrolLeft = 2600;
  enemies[3].patrolRight = 2780;

  enemies.push(new Enemy(500, 300, 'flying'));
  enemies[4].patrolLeft = 400;
  enemies[4].patrolRight = 700;
  enemies[4].flyBaseY = 300;

  enemies.push(new Enemy(1500, 200, 'flying'));
  enemies[5].patrolLeft = 1400;
  enemies[5].patrolRight = 1700;
  enemies[5].flyBaseY = 200;

  platforms.push(new Platform(2850, 500, 800, 100, groundColor));

  const boss = new Boss(3300, 420);
  boss.patrolLeft = 2900;
  boss.patrolRight = 3550;

  return { platforms, enemies, boss, dogX, dogY, spawnX: 50, spawnY: 460, bgColor: '#162447' };
}
