export class GameLoop {
  constructor(update, render, targetFPS = 60) {
    this.update = update;
    this.render = render;
    this.targetFPS = targetFPS;
    this.frameInterval = 1000 / targetFPS;
    this.lastTime = 0;
    this.accumulator = 0;
    this.running = false;
    this.animationId = null;
  }

  start() {
    this.running = true;
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  stop() {
    this.running = false;
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
  }

  loop(timestamp) {
    if (!this.running) return;

    const delta = timestamp - this.lastTime;
    this.lastTime = timestamp;
    this.accumulator += Math.min(delta, 100);

    while (this.accumulator >= this.frameInterval) {
      this.update();
      this.accumulator -= this.frameInterval;
    }

    this.render();
    this.animationId = requestAnimationFrame((t) => this.loop(t));
  }
}
