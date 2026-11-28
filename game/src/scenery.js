// Gobble Dash — the three places the run crosses.
// One clear job: draw the scenery behind the actors — the farmyard, the
// barn and the kitchen — from the stage the loop owns. No game logic
// here; drawing only. All art is original canvas drawing, no images.

import { GAME_WIDTH, GAME_HEIGHT, GROUND_Y } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawBackground(ctx, stage, distance, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  grad.addColorStop(0, stage.skyTop);
  grad.addColorStop(1, stage.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, GAME_WIDTH, GROUND_Y);

  // Sun with a sleepy Thanksgiving face, drifting slowly with the run.
  const sunX = 1060 - (distance % 40);
  ctx.fillStyle = '#ffd93b';
  ellipse(ctx, sunX, 110, 52, 52);
  ctx.fillStyle = '#f4a259';
  ellipse(ctx, sunX - 16, 104, 6, 8);
  ellipse(ctx, sunX + 16, 104, 6, 8);
  ctx.strokeStyle = '#b07d2a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(sunX, 122, 16, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // Clouds, two layers of parallax.
  ctx.fillStyle = 'rgba(255, 244, 224, 0.85)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 360 - distance * 8) % (GAME_WIDTH + 200) + GAME_WIDTH + 200) % (GAME_WIDTH + 200) - 100;
    const cy = 70 + i * 42;
    ellipse(ctx, cx, cy, 52, 18);
    ellipse(ctx, cx + 34, cy + 6, 40, 15);
    ellipse(ctx, cx - 36, cy + 8, 36, 13);
  }

  // Distant hills.
  ctx.fillStyle = stage.name === 'KITCHEN' ? '#a86a5e' : '#5e8c4a';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= GAME_WIDTH; x += 80) {
    ctx.lineTo(x, GROUND_Y - 60 - Math.sin((x + distance * 12) * 0.006) * 26);
  }
  ctx.lineTo(GAME_WIDTH, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  if (stage.name === 'FARMYARD') drawFarmyardMid(ctx, distance, time);
  else if (stage.name === 'BARN') drawBarnMid(ctx, distance);
  else drawKitchenMid(ctx, distance, time);

  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, GAME_WIDTH, GAME_HEIGHT - GROUND_Y);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, GROUND_Y, GAME_WIDTH, 10);
  // Track marks scrolling past.
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let i = 0; i < 14; i++) {
    const tx = ((i * 110 - distance * 50) % (GAME_WIDTH + 110) + GAME_WIDTH + 110) % (GAME_WIDTH + 110) - 55;
    ctx.fillRect(tx, GROUND_Y + 34, 46, 5);
  }
}

function drawFarmyardMid(ctx, distance) {
  // Fence posts marching past, a red barn and a pumpkin patch.
  ctx.strokeStyle = '#7a4a21';
  ctx.lineWidth = 7;
  const offset = (distance * 50) % 120;
  for (let x = -offset; x < GAME_WIDTH + 120; x += 120) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y - 8);
    ctx.lineTo(x, GROUND_Y - 74);
    ctx.stroke();
  }
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y - 58);
  ctx.lineTo(GAME_WIDTH, GROUND_Y - 58);
  ctx.moveTo(0, GROUND_Y - 30);
  ctx.lineTo(GAME_WIDTH, GROUND_Y - 30);
  ctx.stroke();
  // Autumn trees, orange and red, marching past behind the fence: the
  // season, not just the ground, so the sky band is never empty.
  const treeColors = ['#d35400', '#c0392b', '#e67e22'];
  for (let i = 0; i < 3; i++) {
    const tx = ((i * 520 + 180 - distance * 50) % (GAME_WIDTH + 400) + GAME_WIDTH + 400) % (GAME_WIDTH + 400) - 200;
    ctx.fillStyle = '#6b4226';
    ctx.fillRect(tx - 7, GROUND_Y - 150, 14, 150);
    ctx.fillStyle = treeColors[i % 3];
    ellipse(ctx, tx, GROUND_Y - 180, 62, 52);
    ellipse(ctx, tx - 42, GROUND_Y - 150, 40, 32);
    ellipse(ctx, tx + 42, GROUND_Y - 150, 40, 32);
    ctx.fillStyle = 'rgba(255, 220, 120, 0.5)';
    ellipse(ctx, tx - 18, GROUND_Y - 196, 14, 9);
    ellipse(ctx, tx + 22, GROUND_Y - 168, 10, 7);
  }
  // The barn, far off, never quite reached.
  const bx = 880 - (distance * 6) % 1400;
  ctx.fillStyle = '#a93226';
  ctx.fillRect(bx, GROUND_Y - 190, 220, 190);
  ctx.fillStyle = '#7b241c';
  ctx.beginPath();
  ctx.moveTo(bx - 14, GROUND_Y - 190);
  ctx.lineTo(bx + 110, GROUND_Y - 260);
  ctx.lineTo(bx + 234, GROUND_Y - 190);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f5e6c8';
  ctx.fillRect(bx + 80, GROUND_Y - 90, 60, 90);
  ctx.strokeStyle = '#5d1a12';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(bx + 80, GROUND_Y - 90);
  ctx.lineTo(bx + 140, GROUND_Y);
  ctx.moveTo(bx + 140, GROUND_Y - 90);
  ctx.lineTo(bx + 80, GROUND_Y);
  ctx.stroke();
  // Pumpkins by the fence.
  ctx.fillStyle = '#e67e22';
  for (let i = 0; i < 5; i++) {
    ellipse(ctx, 120 + i * 46 - (distance * 50 % 46), GROUND_Y - 16, 20, 15);
  }
}

function drawBarnMid(ctx, distance) {
  // Wooden beams overhead and hay bales stacked at the back.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, 0, GAME_WIDTH, 130);
  ctx.fillStyle = '#4a2f1d';
  const off = (distance * 50) % 260;
  for (let x = -off; x < GAME_WIDTH + 260; x += 260) {
    ctx.fillRect(x, 0, 34, 150);
  }
  ctx.fillStyle = '#6b4226';
  ctx.fillRect(0, 130, GAME_WIDTH, 18);
  ctx.fillStyle = '#c9a227';
  for (let i = 0; i < 5; i++) {
    const hx = ((i * 300 - distance * 50) % (GAME_WIDTH + 300) + GAME_WIDTH + 300) % (GAME_WIDTH + 300) - 150;
    ellipse(ctx, hx, GROUND_Y - 26, 66, 30);
    ctx.strokeStyle = '#a67c00';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(hx, GROUND_Y - 26, 44, 0.3, Math.PI - 0.3);
    ctx.stroke();
  }
  // A sleepy barn cat watches from a beam.
  ctx.fillStyle = '#2c2c2c';
  ellipse(ctx, 640, 150, 26, 14);
  ctx.beginPath();
  ctx.moveTo(622, 140);
  ctx.lineTo(626, 122);
  ctx.lineTo(634, 138);
  ctx.moveTo(650, 140);
  ctx.lineTo(654, 122);
  ctx.lineTo(660, 138);
  ctx.closePath();
  ctx.fill();
}

function drawKitchenMid(ctx, distance, time) {
  // Tiled wall, a window with the woods outside, and the dreaded oven.
  ctx.fillStyle = '#f3e2c7';
  ctx.fillRect(0, 0, GAME_WIDTH, GROUND_Y);
  ctx.strokeStyle = 'rgba(180, 140, 100, 0.5)';
  ctx.lineWidth = 2;
  for (let y = 40; y < GROUND_Y; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(GAME_WIDTH, y);
    ctx.stroke();
  }
  for (let x = 32; x < GAME_WIDTH; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, GROUND_Y);
    ctx.stroke();
  }
  // A leaf garland strung across the top: Thanksgiving, on the wall.
  ctx.strokeStyle = '#5d4030';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 26);
  ctx.quadraticCurveTo(GAME_WIDTH / 2, 74, GAME_WIDTH, 26);
  ctx.stroke();
  const leafColors = ['#e67e22', '#c0392b', '#d4a017'];
  for (let i = 0; i < 14; i++) {
    const gx = 40 + i * 88;
    const gy = 30 + Math.sin((gx / GAME_WIDTH) * Math.PI) * 34;
    ctx.fillStyle = leafColors[i % 3];
    ellipse(ctx, gx, gy, 12, 7);
  }
  // Window: the woods, and freedom, visible through it.
  ctx.fillStyle = '#7fb069';
  ctx.fillRect(150, 110, 220, 170);
  ctx.fillStyle = '#87ceeb';
  ctx.fillRect(150, 110, 220, 100);
  ctx.fillStyle = '#2d6a4f';
  ctx.beginPath();
  ctx.moveTo(170, 280);
  ctx.lineTo(200, 200);
  ctx.lineTo(230, 280);
  ctx.moveTo(240, 280);
  ctx.lineTo(275, 190);
  ctx.lineTo(310, 280);
  ctx.moveTo(320, 280);
  ctx.lineTo(345, 210);
  ctx.lineTo(368, 280);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5d4030';
  ctx.lineWidth = 10;
  ctx.strokeRect(150, 110, 220, 170);
  ctx.beginPath();
  ctx.moveTo(260, 110);
  ctx.lineTo(260, 280);
  ctx.moveTo(150, 195);
  ctx.lineTo(370, 195);
  ctx.stroke();
  // A shelf with the pumpkin pie, cooling — the reason for all this.
  ctx.fillStyle = '#6b4226';
  ctx.fillRect(480, 300, 220, 12);
  ctx.fillStyle = '#e67e22';
  ellipse(ctx, 540, 296, 34, 12);
  ctx.fillStyle = '#f5e6c8';
  ellipse(ctx, 540, 292, 26, 7);
  ctx.fillStyle = '#8d5a2b';
  for (let i = 0; i < 3; i++) {
    roundRect(ctx, 610 + i * 34, 268, 24, 32, 4);
    ctx.fill();
  }
  ctx.fillStyle = '#f1c40f';
  ctx.fillRect(480, 300, 220, 4);
  // The oven, waiting, at the back of the room: a stovetop with burners,
  // a door with fire glowing behind its window, and a pie on top.
  const ox = 980 - (distance * 4) % 300;
  ctx.fillStyle = '#4a4a4a';
  roundRect(ctx, ox, GROUND_Y - 224, 200, 224, 10);
  ctx.fill();
  // Stovetop burners.
  ctx.fillStyle = '#2c2c2c';
  for (let i = 0; i < 2; i++) {
    ellipse(ctx, ox + 50 + i * 100, GROUND_Y - 212, 30, 7);
  }
  // A pie cooling on the stovetop.
  ctx.fillStyle = '#e67e22';
  ellipse(ctx, ox + 100, GROUND_Y - 226, 26, 9);
  // Oven door with a window: fire glows behind it.
  ctx.fillStyle = '#1c1c1c';
  roundRect(ctx, ox + 18, GROUND_Y - 186, 164, 116, 8);
  ctx.fill();
  const flicker = 0.6 + Math.sin(time * 9) * 0.25 + Math.sin(time * 23) * 0.15;
  ctx.fillStyle = `rgba(255, ${Math.floor(120 * flicker)}, 20, 0.9)`;
  ellipse(ctx, ox + 100, GROUND_Y - 128, 56 * flicker, 36 * flicker);
  ctx.fillStyle = '#ffd700';
  ellipse(ctx, ox + 100, GROUND_Y - 128, 26 * flicker, 16 * flicker);
  // Door handle and knobs.
  ctx.fillStyle = '#c0c0c0';
  ctx.fillRect(ox + 24, GROUND_Y - 196, 152, 8);
  ctx.fillStyle = '#e8e8e8';
  for (let i = 0; i < 3; i++) ellipse(ctx, ox + 40 + i * 60, GROUND_Y - 52, 9, 9);
  // Hanging pots.
  ctx.strokeStyle = '#444';
  ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    const px = 760 + i * 70;
    ctx.beginPath();
    ctx.moveTo(px, 78);
    ctx.lineTo(px, 118);
    ctx.stroke();
    ctx.fillStyle = '#555';
    ellipse(ctx, px, 134, 24, 15);
  }
}
