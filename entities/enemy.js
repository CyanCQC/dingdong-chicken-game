import { Entity } from './entity.js';
import { Physics } from '../engine/physics.js';

export class Enemy extends Entity {
  constructor(x, y, type = 'basic') {
    super(x, y, 30, 30, '#E94560');
    this.type = type;
    this.hp = 30;
    this.maxHp = 30;
    this.speed = 1.5;
    this.patrolLeft = x - 100;
    this.patrolRight = x + 100;
    this.shootCooldown = 0;
    this.shootRate = 90;
    this.animTimer = 0;

    switch (type) {
      case 'basic':
        this.color = '#E94560';
        this.hp = 30;
        this.maxHp = 30;
        this.speed = 1.5;
        break;
      case 'fast':
        this.color = '#FF6B6B';
        this.hp = 20;
        this.maxHp = 20;
        this.speed = 3;
        this.width = 26;
        this.height = 26;
        break;
      case 'tank':
        this.color = '#C0392B';
        this.hp = 80;
        this.maxHp = 80;
        this.speed = 0.8;
        this.width = 40;
        this.height = 40;
        break;
      case 'shooter':
        this.color = '#8E44AD';
        this.hp = 40;
        this.maxHp = 40;
        this.speed = 1;
        this.shootRate = 60;
        break;
      case 'flying':
        this.color = '#E67E22';
        this.hp = 25;
        this.maxHp = 25;
        this.speed = 2;
        this.flyBaseY = y;
        this.flyAmplitude = 40;
        break;
    }
  }

  update(platforms, player, bullets, sound) {
    if (!this.alive) return;
    this.animTimer++;

    if (this.type === 'flying') {
      this.y = this.flyBaseY + Math.sin(this.animTimer * 0.05) * this.flyAmplitude;
      this.x += this.speed * this.facing;
      if (this.x <= this.patrolLeft || this.x + this.width >= this.patrolRight) {
        this.facing *= -1;
      }
      return;
    }

    this.x += this.speed * this.facing;

    if (this.x <= this.patrolLeft) {
      this.x = this.patrolLeft;
      this.facing = 1;
    }
    if (this.x + this.width >= this.patrolRight) {
      this.x = this.patrolRight - this.width;
      this.facing = -1;
    }

    if (this.type === 'shooter' && this.shootCooldown <= 0) {
      if (Math.abs(player.x - this.x) < 400 && Math.abs(player.y - this.y) < 200) {
        this.shootAtPlayer(player, bullets, sound);
        this.shootCooldown = this.shootRate;
      }
    }
    if (this.shootCooldown > 0) this.shootCooldown--;
  }

  shootAtPlayer(player, bullets, sound) {
    const dx = player.centerX - this.centerX;
    const dy = player.centerY - this.centerY;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist === 0) return;

    const speed = 5;
    bullets.push({
      x: this.centerX - 4,
      y: this.centerY - 4,
      width: 8,
      height: 8,
      vx: (dx / dist) * speed,
      vy: (dy / dist) * speed,
      damage: 15,
      owner: 'enemy',
      color: '#FF4444',
      alive: true,
      life: 120
    });
  }

  draw(ctx) {
    if (!this.alive) return;

    const bob = Math.sin(this.animTimer * 0.1) * 2;

    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y + bob, this.width, this.height);

    ctx.fillStyle = '#FFF';
    const eyeSize = this.type === 'tank' ? 6 : 4;
    ctx.fillRect(this.x + 4, this.y + 6 + bob, eyeSize, eyeSize);
    ctx.fillRect(this.x + this.width - 4 - eyeSize, this.y + 6 + bob, eyeSize, eyeSize);

    ctx.fillStyle = '#000';
    ctx.fillRect(this.x + 5, this.y + 7 + bob, 2, 2);
    ctx.fillRect(this.x + this.width - 5, this.y + 7 + bob, 2, 2);

    if (this.type === 'shooter') {
      ctx.fillStyle = '#666';
      const gunDir = this.facing;
      ctx.fillRect(
        gunDir > 0 ? this.x + this.width : this.x - 10,
        this.y + this.height / 2 - 2 + bob,
        10, 4
      );
    }

    if (this.type === 'flying') {
      ctx.fillStyle = 'rgba(200,200,200,0.6)';
      ctx.fillRect(this.x - 4, this.y + 4 + bob, 8, 14);
      ctx.fillRect(this.x + this.width - 4, this.y + 4 + bob, 8, 14);
    }

    if (this.hp < this.maxHp) {
      const barW = this.width;
      const barH = 4;
      const barX = this.x;
      const barY = this.y - 8 + bob;
      ctx.fillStyle = '#333';
      ctx.fillRect(barX, barY, barW, barH);
      ctx.fillStyle = '#E74C3C';
      ctx.fillRect(barX, barY, barW * (this.hp / this.maxHp), barH);
    }
  }
}
