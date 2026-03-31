import { Input } from './engine/input.js';
import { Camera } from './engine/camera.js';
import { GameLoop } from './engine/gameLoop.js';
import { ParticleSystem } from './engine/particles.js';
import { SoundManager } from './engine/sound.js';
import { HUD } from './engine/hud.js';
import { Player } from './entities/player.js';
import { rectCollision } from './engine/collision.js';
import { getLevel, getTotalLevels } from './levels/index.js';

class Game {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.canvas.width = 960;
    this.canvas.height = 600;

    this.input = new Input();
    this.camera = new Camera(this.canvas.width, this.canvas.height);
    this.particles = new ParticleSystem();
    this.sound = new SoundManager();
    this.hud = new HUD();

    this.state = 'title';
    this.currentLevelIndex = 0;
    this.level = null;
    this.player = null;
    this.bullets = [];
    this.dogBarkTimer = 0;

    this.loop = new GameLoop(() => this.update(), () => this.render());

    this.sound.init();

    document.getElementById('loading').style.display = 'none';

    this.canvas.addEventListener('click', () => {
      if (this.sound.ctx && this.sound.ctx.state === 'suspended') {
        this.sound.ctx.resume();
      }
    });

    this.loop.start();
  }

  loadLevel(index) {
    this.currentLevelIndex = index;
    const data = getLevel(index);
    if (!data) return;

    this.level = data;
    this.player = new Player(data.spawnX, data.spawnY);
    this.camera.follow(this.player);
    this.bullets = [];
    this.particles.clear();
    this.dogBarkTimer = 0;

    this.hud.showMessage(this.level.name, 180);
  }

  update() {
    if (this.state === 'title') {
      if (this.input.isJustPressed('Enter')) {
        this.state = 'playing';
        this.loadLevel(0);
      }
      this.input.clearJustPressed();
      return;
    }

    if (this.state === 'gameOver' || this.state === 'victory') {
      if (this.input.isJustPressed('Enter')) {
        this.state = 'title';
      }
      this.input.clearJustPressed();
      return;
    }

    if (this.state === 'levelComplete') {
      if (this.input.isJustPressed('Enter')) {
        if (this.currentLevelIndex + 1 < getTotalLevels()) {
          this.loadLevel(this.currentLevelIndex + 1);
          this.state = 'playing';
        } else {
          this.state = 'victory';
        }
      }
      this.input.clearJustPressed();
      return;
    }

    if (this.state === 'dogBarking') {
      this.dogBarkTimer--;
      if (this.dogBarkTimer <= 0) {
        this.state = 'levelComplete';
      }
      this.particles.update();
      this.input.clearJustPressed();
      return;
    }

    if (this.input.isJustPressed('KeyR')) {
      const distToDog = Math.abs(this.player.x - this.level.dogX);
      if (distToDog < 150) {
        this.state = 'dogBarking';
        this.dogBarkTimer = 120;
        this.sound.play('dogBark');
        this.particles.emit(this.level.dogX, 400, 30, '#FFD700', 5, 6, 50);
        this.sound.play('levelUp');
      }
    }

    this.player.update(this.input, this.level.platforms, this.bullets, this.sound);

    for (const plat of this.level.platforms) {
      if (plat.update) plat.update();
    }

    for (const enemy of this.level.enemies) {
      if (enemy.alive) {
        enemy.update(this.level.platforms, this.player, this.bullets, this.sound);
      }
    }

    if (this.level.boss && this.level.boss.alive) {
      this.level.boss.update(this.level.platforms, this.player, this.bullets, this.particles, this.sound);
    }

    for (const bullet of this.bullets) {
      if (!bullet.alive) continue;
      bullet.x += bullet.vx;
      bullet.y += bullet.vy;
      bullet.life--;
      if (bullet.life <= 0) {
        bullet.alive = false;
        continue;
      }

      for (const plat of this.level.platforms) {
        if (plat.type === 'spike') continue;
        if (rectCollision(bullet, plat)) {
          bullet.alive = false;
          break;
        }
      }

      if (bullet.owner === 'player') {
        for (const enemy of this.level.enemies) {
          if (!enemy.alive) continue;
          if (rectCollision(bullet, enemy)) {
            enemy.takeDamage(bullet.damage);
            bullet.alive = false;
            this.particles.emit(bullet.x, bullet.y, 6, enemy.color, 3, 4, 20);
            this.sound.play('hit');
            if (!enemy.alive) {
              this.particles.emit(enemy.centerX, enemy.centerY, 15, enemy.color, 4, 6, 30);
              this.sound.play('explosion');
            }
            break;
          }
        }

        if (this.level.boss && this.level.boss.alive && rectCollision(bullet, this.level.boss)) {
          this.level.boss.takeDamage(bullet.damage);
          bullet.alive = false;
          this.particles.emit(bullet.x, bullet.y, 4, '#FF0', 2, 3, 15);
          this.sound.play('hit');
        }
      }

      if (bullet.owner === 'enemy') {
        if (this.player.alive && this.player.invincible <= 0 && rectCollision(bullet, this.player)) {
          this.player.takeDamage(bullet.damage);
          bullet.alive = false;
          this.particles.emit(bullet.x, bullet.y, 8, '#FF0000', 3, 4, 20);
          this.sound.play('playerHurt');
        }
      }
    }

    for (const enemy of this.level.enemies) {
      if (!enemy.alive) continue;
      if (this.player.alive && this.player.invincible <= 0 && rectCollision(this.player, enemy)) {
        this.player.takeDamage(15);
        this.player.vx = (this.player.x < enemy.x ? -5 : 5);
        this.player.vy = -6;
        this.sound.play('playerHurt');
      }
    }

    if (this.level.boss && this.level.boss.alive && this.player.alive &&
        this.player.invincible <= 0 && rectCollision(this.player, this.level.boss)) {
      this.player.takeDamage(25);
      this.player.vx = (this.player.x < this.level.boss.x ? -8 : 8);
      this.player.vy = -8;
      this.sound.play('playerHurt');
    }

    for (const plat of this.level.platforms) {
      if (plat.type === 'spike' && this.player.alive && rectCollision(this.player, plat)) {
        this.player.takeDamage(plat.damage || 20);
        this.player.vy = -8;
        this.sound.play('playerHurt');
      }
    }

    this.bullets = this.bullets.filter(b => b.alive);

    if (!this.player.alive) {
      if (this.player.lives > 0) {
        this.player.respawn();
        this.hud.showMessage('复活!', 60);
      } else {
        this.state = 'gameOver';
      }
    }

    this.camera.update();
    this.particles.update();
    this.hud.update();
    this.input.clearJustPressed();
  }

  render() {
    const ctx = this.ctx;

    ctx.fillStyle = this.level ? this.level.bgColor : '#16213E';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    if (!this.level) {
      this.hud.draw(ctx, this.camera, this.player, '', this.state);
      return;
    }

    this.camera.apply(ctx);

    for (const plat of this.level.platforms) {
      if (this.camera.isVisible(plat)) {
        plat.draw(ctx);
      }
    }

    for (const enemy of this.level.enemies) {
      if (enemy.alive && this.camera.isVisible(enemy)) {
        enemy.draw(ctx);
      }
    }

    if (this.level.boss && this.level.boss.alive) {
      this.level.boss.draw(ctx);
    }

    this.player.draw(ctx);

    for (const bullet of this.bullets) {
      if (!bullet.alive) continue;
      ctx.fillStyle = bullet.color;
      ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);

      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.fillRect(bullet.x + 2, bullet.y + 1, bullet.width - 4, bullet.height - 2);
    }

    this.particles.draw(ctx);

    this.drawDog(ctx);

    this.camera.reset(ctx);

    this.hud.draw(ctx, this.camera, this.player, this.level.name, this.state);
  }

  drawDog(ctx) {
    const dogX = this.level.dogX;
    const dogY = 420;

    if (!this.camera.isVisible({ x: dogX - 50, y: dogY - 50, width: 150, height: 150 })) return;

    const bob = Math.sin(Date.now() * 0.003) * 3;

    ctx.fillStyle = '#8B4513';
    ctx.fillRect(dogX, dogY + bob, 60, 50);

    ctx.fillStyle = '#A0522D';
    ctx.fillRect(dogX + 40, dogY - 15 + bob, 30, 30);

    ctx.fillStyle = '#FFF';
    ctx.fillRect(dogX + 52, dogY - 8 + bob, 8, 8);
    ctx.fillStyle = '#000';
    ctx.fillRect(dogX + 56, dogY - 6 + bob, 4, 4);

    ctx.fillStyle = '#FF6B6B';
    ctx.fillRect(dogX + 55, dogY + 2 + bob, 10, 6);

    ctx.fillStyle = '#654321';
    ctx.fillRect(dogX + 5, dogY + 50 + bob, 12, 15);
    ctx.fillRect(dogX + 20, dogY + 50 + bob, 12, 15);
    ctx.fillRect(dogX + 35, dogY + 50 + bob, 12, 15);
    ctx.fillRect(dogX + 48, dogY + 50 + bob, 12, 15);

    ctx.fillStyle = '#8B4513';
    ctx.fillRect(dogX - 5, dogY + 10 + bob, 8, 20);

    ctx.fillStyle = '#FFD700';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('大狗', dogX + 30, dogY - 25 + bob);

    const dist = this.player ? Math.abs(this.player.x - dogX) : 9999;
    if (dist < 150 && this.state === 'playing') {
      ctx.fillStyle = '#FFF';
      ctx.font = '12px monospace';
      ctx.fillText('按 R 大狗叫!', dogX + 30, dogY - 40 + bob);
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new Game();
});
