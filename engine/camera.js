export class Camera {
  constructor(width, height) {
    this.x = 0;
    this.y = 0;
    this.width = width;
    this.height = height;
    this.target = null;
    this.smoothing = 0.08;
  }

  follow(target) {
    this.target = target;
  }

  update() {
    if (!this.target) return;

    const targetX = this.target.x + this.target.width / 2 - this.width / 2;
    const targetY = this.target.y + this.target.height / 2 - this.height / 2;

    this.x += (targetX - this.x) * this.smoothing;
    this.y += (targetY - this.y) * this.smoothing;

    if (this.x < 0) this.x = 0;
    if (this.y < 0) this.y = 0;
  }

  apply(ctx) {
    ctx.save();
    ctx.translate(-Math.floor(this.x), -Math.floor(this.y));
  }

  reset(ctx) {
    ctx.restore();
  }

  isVisible(entity) {
    const margin = 100;
    return (
      entity.x + entity.width > this.x - margin &&
      entity.x < this.x + this.width + margin &&
      entity.y + entity.height > this.y - margin &&
      entity.y < this.y + this.height + margin
    );
  }
}
