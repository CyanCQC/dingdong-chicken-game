import { Entity } from './entity.js';

export class Boss extends Entity {
  constructor(x, y) {
    super(x, y, 80, 80, '#8B0000');
    this.hp = 500;
    this.maxHp = 500;
    this.phase = 1;
    this.speed = 2;
    this.facing = -1;
    this.shootCooldown = 0;
    this.chargeCooldown = 0;
    this.animTimer = 0;
    this.patrolLeft = x - 300;
    this.patrolRight = x + 300;
    this.alive = true;
    this.flashTimer = 0;
    this.specialAttackTimer = 0;
    this.isCharging = false;
    this.chargeVx = 0;
    this.name = '大狗';
  }

  update(platforms, player, bullets, particles, sound) {
    if (!this.alive) return;

    this.animTimer++;
    if (this.flashTimer > 0) this.flashTimer--;

    if (this.hp <= 0) {
      this.alive = false;
      particles.emit(this.centerX, this.centerY, 50, '#FF4500', 6, 8, 60);
      sound.play('explosion');
      return;
    }

    this.updatePhase();

    if (this.isCharging) {
      this.x += this.chargeVx;
      if (this.x <= this.patrolLeft || this.x + this.width >= this.patrolRight) {
        this.isCharging = false;
        this.chargeVx = 0;
      }
      if (this.shootCooldown > 0) this.shootCooldown--;
      return;
    }

    if (this.chargeCooldown > 0) this.chargeCooldown--;
    if (this.shootCooldown > 0) this.shootCooldown--;
    if (this.specialAttackTimer > 0) this.specialAttackTimer--;

    this.x += this.speed * this.facing;
    if (this.x <= this.patrolLeft) { this.x = this.patrolLeft; this.facing = 1; }
    if (this.x + this.width >= this.patrolRight) { this.x = this.patrolRight - this.width; this.facing = -1; }

    if (this.phase >= 1 && this.shootCooldown <= 0) {
      this.shootAtPlayer(player, bullets, sound);
      this.shootCooldown = this.phase >= 3 ? 30 : 50;
    }

    if (this.phase >= 2 && this.chargeCooldown <= 0) {
      this.charge(player, sound);
      this.chargeCooldown = 120;
    }

    if (this.phase >= 3 && this.specialAttackTimer <= 0) {
      this.specialAttack(player, bullets, particles, sound);
      this.specialAttackTimer = 180;
    }
  }

  updatePhase() {
    const hpRatio = this.hp / this.maxHp;
    if (hpRatio <= 0.3) {
      this.phase = 3;
      this.speed = 3;
      this.color = '#FF0000';
    } else if (hpRatio <= 0.6) {
      this.phase = 2;
      this.speed = 2.5;
      this.color = '#CC0000';
    } else {
      this.phase = 1;
      this.speed = 2;
      this.color = '#8B0000';
    }
  }

  shootAtPlayer(player, bullets, sound) {
    const dx = player.centerX - this.centerX;
    const dy = player.centerY - this.centerY;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist === 0) return;

    const numBullets = this.phase >= 3 ? 3 : 1;
    for (let i = 0; i < numBullets; i++) {
      const spread = (i - (numBullets - 1) / 2) * 0.2;
      const angle = Math.atan2(dy, dx) + spread;
      const speed = 5 + this.phase;
      bullets.push({
        x: this.centerX - 6,
        y: this.centerY - 6,
        width: 12,
        height: 12,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        damage: 20,
        owner: 'enemy',
        color: '#FF6600',
        alive: true,
        life: 150
      });
    }
  }

  charge(player, sound) {
    this.isCharging = true;
    const dx = player.x - this.x;
    this.chargeVx = dx > 0 ? 8 : -8;
    this.facing = this.chargeVx > 0 ? 1 : -1;
  }

  specialAttack(player, bullets, particles, sound) {
    for (let i = 0; i < 12; i++) {
      const angle = (Math.PI * 2 / 12) * i;
      const speed = 4;
      bullets.push({
        x: this.centerX - 5,
        y: this.centerY - 5,
        width: 10,
        height: 10,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        damage: 15,
        owner: 'enemy',
        color: '#FFD700',
        alive: true,
        life: 120
      });
    }
    particles.emit(this.centerX, this.centerY, 20, '#FFD700', 4, 6, 40);
    sound.play('explosion');
  }

  takeDamage(amount) {
    super.takeDamage(amount);
    this.flashTimer = 6;
  }

  draw(ctx) {
    if (!this.alive) return;

    const shake = this.flashTimer > 0 ? (Math.random() - 0.5) * 6 : 0;
    const bx = this.x + shake;
    const by = this.y + Math.sin(this.animTimer * 0.08) * 3;

    ctx.fillStyle = this.flashTimer > 0 ? '#FFFFFF' : this.color;
    ctx.fillRect(bx, by, this.width, this.height);

    ctx.fillStyle = '#FFF';
    ctx.fillRect(bx + 12, by + 16, 16, 16);
    ctx.fillRect(bx + 52, by + 16, 16, 16);

    ctx.fillStyle = '#FF0000';
    const pupilOffset = this.facing > 0 ? 4 : 0;
    ctx.fillRect(bx + 14 + pupilOffset, by + 20, 8, 8);
    ctx.fillRect(bx + 54 + pupilOffset, by + 20, 8, 8);

    ctx.fillStyle = '#000';
    ctx.fillRect(bx + 16 + pupilOffset, by + 22, 4, 4);
    ctx.fillRect(bx + 56 + pupilOffset, by + 22, 4, 4);

    ctx.fillStyle = '#FF6B6B';
    ctx.fillRect(bx + 24, by + 44, 32, 12);

    ctx.fillStyle = '#FFF';
    for (let i = 0; i < 5; i++) {
      ctx.fillRect(bx + 26 + i * 7, by + 46, 4, 6);
    }

    ctx.fillStyle = '#666';
    ctx.fillRect(bx - 16, by + 32, 16, 12);
    ctx.fillRect(bx + this.width, by + 32, 16, 12);

    ctx.fillStyle = '#8B4513';
    ctx.fillRect(bx + 10, by - 16, 12, 20);
    ctx.fillRect(bx + 58, by - 16, 12, 20);

    const barW = 120;
    const barH = 10;
    const barX = this.centerX - barW / 2;
    const barY = by - 30;
    ctx.fillStyle = '#333';
    ctx.fillRect(barX, barY, barW, barH);

    const hpRatio = this.hp / this.maxHp;
    const hpColor = hpRatio > 0.6 ? '#2ECC71' : hpRatio > 0.3 ? '#F39C12' : '#E74C3C';
    ctx.fillStyle = hpColor;
    ctx.fillRect(barX, barY, barW * hpRatio, barH);

    ctx.strokeStyle = '#FFF';
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barW, barH);

    ctx.fillStyle = '#FFF';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${this.name} - Phase ${this.phase}`, this.centerX, barY - 4);
  }
}
