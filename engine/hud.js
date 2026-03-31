export class HUD {
  constructor() {
    this.messages = [];
  }

  showMessage(text, duration = 120) {
    this.messages.push({ text, timer: duration, maxTimer: duration });
  }

  update() {
    this.messages = this.messages.filter(m => m.timer > 0);
    for (const m of this.messages) m.timer--;
  }

  draw(ctx, camera, player, levelName, gameState) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    if (gameState === 'title') {
      this.drawTitleScreen(ctx, camera);
      ctx.restore();
      return;
    }

    if (gameState === 'gameOver') {
      this.drawOverlay(ctx, camera, 'GAME OVER', '#E74C3C', '按 Enter 重新开始');
      ctx.restore();
      return;
    }

    if (gameState === 'victory') {
      this.drawOverlay(ctx, camera, '\u{1F389} \u80DC\u5229! \u5927\u72D7\u53EB\u4E86! \u{1F389}', '#FFD700', '按 Enter 重新开始');
      ctx.restore();
      return;
    }

    if (gameState === 'levelComplete') {
      this.drawOverlay(ctx, camera, '\u5173\u5361\u5B8C\u6210!', '#2ECC71', '按 Enter 进入下一关');
      ctx.restore();
      return;
    }

    if (gameState === 'dogBarking') {
      this.drawDogBark(ctx, camera);
      ctx.restore();
      return;
    }

    const padding = 15;
    const barWidth = 200;
    const barHeight = 18;

    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, camera.width, 50);

    ctx.fillStyle = '#FFF';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(levelName, padding, 18);

    if (player) {
      ctx.fillStyle = '#FFD700';
      ctx.font = '12px monospace';
      ctx.fillText('Lives: ' + player.lives, padding, 38);

      const hpX = 100;
      const hpY = 28;

      ctx.fillStyle = '#333';
      ctx.fillRect(hpX, hpY, barWidth, barHeight);

      const hpRatio = Math.max(0, player.hp / player.maxHp);
      const hpColor = hpRatio > 0.6 ? '#2ECC71' : hpRatio > 0.3 ? '#F39C12' : '#E74C3C';
      ctx.fillStyle = hpColor;
      ctx.fillRect(hpX, hpY, barWidth * hpRatio, barHeight);

      ctx.strokeStyle = '#FFF';
      ctx.lineWidth = 1;
      ctx.strokeRect(hpX, hpY, barWidth, barHeight);

      ctx.fillStyle = '#FFF';
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('HP: ' + Math.max(0, Math.ceil(player.hp)) + ' / ' + player.maxHp, hpX + barWidth / 2, hpY + 14);
    }

    ctx.textAlign = 'right';
    ctx.fillStyle = '#00FFFF';
    ctx.font = '12px monospace';
    ctx.fillText('[J/Click] \u5C04\u51FB  [Space] \u8DF3\u8DC3  [R] \u5927\u72D7\u53EB', camera.width - padding, 18);

    for (let i = 0; i < this.messages.length; i++) {
      const m = this.messages[i];
      const alpha = Math.min(1, m.timer / 30);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#FFD700';
      ctx.font = 'bold 20px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(m.text, camera.width / 2, 100 + i * 30);
    }
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  drawTitleScreen(ctx, camera) {
    ctx.fillStyle = 'rgba(0,0,0,0.9)';
    ctx.fillRect(0, 0, camera.width, camera.height);

    ctx.fillStyle = '#FFD700';
    ctx.font = 'bold 48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('\u53EE\u549A\u9E21\u5927\u72D7\u53EB', camera.width / 2, camera.height / 2 - 80);

    ctx.fillStyle = '#00FFFF';
    ctx.font = '20px monospace';
    ctx.fillText('A/D \u6216 \u2190/\u2192 \u79FB\u52A8', camera.width / 2, camera.height / 2 - 20);
    ctx.fillText('Space \u8DF3\u8DC3', camera.width / 2, camera.height / 2 + 15);
    ctx.fillText('J \u6216 \u9F20\u6807\u5DE6\u952E \u5C04\u51FB', camera.width / 2, camera.height / 2 + 50);
    ctx.fillText('R \u89E6\u53D1\u5927\u72D7\u53EB (\u5230\u8FBE\u7EC8\u70B9\u540E)', camera.width / 2, camera.height / 2 + 85);

    ctx.fillStyle = '#FFF';
    ctx.font = '18px monospace';
    const blink = Math.sin(Date.now() * 0.005) > 0;
    if (blink) {
      ctx.fillText('\u6309 Enter \u5F00\u59CB\u6E38\u620F', camera.width / 2, camera.height / 2 + 140);
    }
  }

  drawOverlay(ctx, camera, title, color, subtitle) {
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(0, 0, camera.width, camera.height);

    ctx.fillStyle = color;
    ctx.font = 'bold 42px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(title, camera.width / 2, camera.height / 2 - 20);

    ctx.fillStyle = '#FFF';
    ctx.font = '18px monospace';
    const blink = Math.sin(Date.now() * 0.005) > 0;
    if (blink) {
      ctx.fillText(subtitle, camera.width / 2, camera.height / 2 + 30);
    }
  }

  drawDogBark(ctx, camera) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, camera.width, camera.height);

    ctx.fillStyle = '#FFD700';
    ctx.font = 'bold 56px monospace';
    ctx.textAlign = 'center';

    const scale = 1 + Math.sin(Date.now() * 0.01) * 0.1;
    ctx.save();
    ctx.translate(camera.width / 2, camera.height / 2);
    ctx.scale(scale, scale);
    ctx.fillText('\u6C6A! \u6C6A! \u6C6A!', 0, 0);
    ctx.restore();

    ctx.fillStyle = '#FFF';
    ctx.font = '20px monospace';
    ctx.fillText('\u5927\u72D7\u53EB\u4E86! \u5173\u5361\u5B8C\u6210!', camera.width / 2, camera.height / 2 + 50);
  }
}
