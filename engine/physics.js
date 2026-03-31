import { resolveCollisions } from './collision.js';

export const GRAVITY = 0.6;

export class Physics {
  static applyGravity(entity, dt = 1) {
    entity.vy += GRAVITY * dt;
    if (entity.vy > 15) entity.vy = 15;
  }

  static move(entity, platforms) {
    entity.x += entity.vx;
    entity.y += entity.vy;
    resolveCollisions(entity, platforms);
  }

  static isOnGround(entity) {
    return entity.onGround === true;
  }
}
