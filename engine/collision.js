export function rectCollision(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

export function pointInRect(px, py, rect) {
  return px >= rect.x && px <= rect.x + rect.width &&
         py >= rect.y && py <= rect.y + rect.height;
}

export function resolveCollisions(entity, platforms) {
  entity.onGround = false;

  for (const plat of platforms) {
    if (!rectCollision(entity, plat)) continue;

    const overlapX = Math.min(entity.x + entity.width - plat.x, plat.x + plat.width - entity.x);
    const overlapY = Math.min(entity.y + entity.height - plat.y, plat.y + plat.height - entity.y);

    if (overlapX < overlapY) {
      if (entity.x + entity.width / 2 < plat.x + plat.width / 2) {
        entity.x = plat.x - entity.width;
      } else {
        entity.x = plat.x + plat.width;
      }
      entity.vx = 0;
    } else {
      if (entity.y + entity.height / 2 < plat.y + plat.height / 2) {
        entity.y = plat.y - entity.height;
        entity.onGround = true;
        entity.vy = 0;
      } else {
        entity.y = plat.y + plat.height;
        entity.vy = 0;
      }
    }
  }
}
