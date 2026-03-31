import { Entity } from './entity.js';
import { Physics } from '../engine/physics.js';

export class Player extends Entity {
  constructor(x, y) {
    super(x, y, 32, 40, '#FFD700');
    this.hp = 100;
    this.maxHp = 100;
    this.speed = 4;
    this.jumpForce = -12;
    this.shootCooldown = 0;
    this.shootRate = 10;
    this.invincible = 0;
    this.lives = 3;
    this.spawnX = x;
    this.spawnY = y;
    this.animTimer = 0;
    this.bobOffset = 0;
  }

  update(input, platforms, bullets, sound) {
    if (!this.alive) return;

    this.animTimer++;
    this.bobOffset = Math.sin(this.animTimer * 0.15) * 2;

    if (this.invincible > 0) this.invincible--;
    if (this.shootCooldown > 0) this.shootCooldown--;

    const moveLeft = input.isDown('KeyA') || input.isDown('ArrowLeft');
    const moveRight = input.isDown('KeyD') || input.isDown('ArrowRight');

    if (moveLeft) {
      this.vx = -this.speed;
      this.facing = -1;
    } else if (moveRight) {
      this.vx = this.speed;
      this.facing = 1;
    } else {
      this.vx *= 0.7;
    }

    if ((input.isJustPressed('Space') || input.isJustPressed('KeyW') || input.isJustPressed('ArrowUp')) && this.onGround) {
      this.vy = this.jumpForce;
      sound.play('jump');
    }

    const shoot = input.mouse.left || input.isDown('KeyJ');
    if (shoot && this.shootCooldown <= 0) {
      this.shoot(bullets, input, sound);
      this.shootCooldown = this.shootRate;
    }

    Physics.applyGravity(this);
    Physics.move(this, platforms);

    if (this.y > 1000) {
      this.die();
    }
  }

  shoot(bullets, input, sound) {
    const dirX = this.facing;
    const dirY = 0;
    const speed = 10;

    bullets.push({
      x: this.x + this.width / 2 + dirX * 20,
      y: this.y + this.height / 2 - 4,
      width: 12,
      height: 6,
      vx: dirX * speed,
      vy: dirY,
      damage: 20,
      owner: 'player',
      color: '#00FFFF',
      alive: true,
      life: 90
    });

    sound.play('shoot');
  }

  takeDamage(amount) {
    if (this.invincible > 0 || !this.alive) return;
    super.takeDamage(amount);
    this.invincible = 45;
    if (!this.alive) {
      this.die();
    }
  }

  die() {
    this.alive = false;
    this.lives--;
  }

  respawn() {
    this.alive = true;
    this.hp = this.maxHp;
    this.x = this.spawnX;
    this.y = this.spawnY;
    this.vx = 0;
    this.vy = 0;
    this.invincible = 90;
  }

  draw(ctx) {
    if (!this.alive) return;

    if (this.invincible > 0 && Math.floor(this.invincible / 4) % 2 === 0) return;

    const bx = this.x;
    const by = this.y + this.bobOffset;

    ctx.fillStyle = '#FFD700';
    ctx.fillRect(bx + 4, by, 24, 28);

    ctx.fillStyle = '#FFA500';
    ctx.fillRect(bx + 8, by + 4, 6, 6);
    ctx.fillRect(bx + 18, by + 4, 6, 6);

    ctx.fillStyle = '#000';
    ctx.fillRect(bx + 10, by + 6, 3, 3);
    ctx.fillRect(bx + 20, by + 6, 3, 3);

    ctx.fillStyle = '#FF6347';
    ctx.fillRect(bx + 12, by + 14, 8, 4);

    ctx.fillStyle = '#FF8C00';
    ctx.fillRect(bx + 2, by + 28, 10, 12);
    ctx.fillRect(bx + 20, by + 28, 10, 12);

    ctx.fillStyle = '#FF4500';
    ctx.fillRect(bx + 4, by + 36, 8, 4);
    ctx.fillRect(bx + 20, by + 36, 8, 4);

    if (this.facing > 0) {
      ctx.fillStyle = '#888';
      ctx.fillRect(bx + 26, by + 16, 12, 4);
      ctx.fillStyle = '#FF0';
      ctx.fillRect(bx + 34, by + 14, 6, 8);
    } else {
      ctx.fillStyle = '#888';
      ctx.fillRect(bx - 6, by + 16, 12, 4);
      ctx.fillStyle = '#FF0';
      ctx.fillRect(bx - 8, by + 14, 6, 8);
    }
  }
}
