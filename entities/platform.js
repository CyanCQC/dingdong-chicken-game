export class Platform {
  constructor(x, y, width, height, color = '#4A4A6A', type = 'solid') {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.color = color;
    this.type = type;
  }

  draw(ctx) {
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, this.width, this.height);

    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.fillRect(this.x, this.y, this.width, 3);

    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.fillRect(this.x, this.y + this.height - 3, this.width, 3);

    if (this.type === 'moving') {
      ctx.fillStyle = 'rgba(255,255,0,0.3)';
      ctx.fillRect(this.x + 4, this.y + 4, this.width - 8, this.height - 8);
    }
  }
}

export class MovingPlatform extends Platform {
  constructor(x, y, width, height, moveX = 0, moveY = 0, speed = 1) {
    super(x, y, width, height, '#5A5A8A', 'moving');
    this.startX = x;
    this.startY = y;
    this.moveX = moveX;
    this.moveY = moveY;
    this.speed = speed;
    this.timer = 0;
  }

  update() {
    this.timer += this.speed * 0.02;
    this.x = this.startX + Math.sin(this.timer) * this.moveX;
    this.y = this.startY + Math.sin(this.timer) * this.moveY;
  }

  draw(ctx) {
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, this.width, this.height);

    ctx.fillStyle = 'rgba(255,255,0,0.4)';
    ctx.fillRect(this.x + 2, this.y + 2, this.width - 4, this.height - 4);

    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.fillRect(this.x, this.y, this.width, 3);
  }
}

export class Spike extends Platform {
  constructor(x, y, width = 30, height = 20) {
    super(x, y, width, height, '#FF4500', 'spike');
    this.damage = 20;
  }

  draw(ctx) {
    const count = Math.floor(this.width / 15);
    for (let i = 0; i < count; i++) {
      ctx.fillStyle = '#FF4500';
      ctx.beginPath();
      ctx.moveTo(this.x + i * 15, this.y + this.height);
      ctx.lineTo(this.x + i * 15 + 7.5, this.y);
      ctx.lineTo(this.x + i * 15 + 15, this.y + this.height);
      ctx.closePath();
      ctx.fill();
    }
  }
}
