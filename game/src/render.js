// Gobble Dash — everything the player sees.
// One clear job: draw the turkey, the farmer, the three stages, the HUD
// and every screen, from the state the other files own. No game logic
// here; drawing only. All art is original canvas drawing, no images.

import { GAME_WIDTH, GAME_HEIGHT, GROUND_Y, ESCAPE_DISTANCE, PALETTE, STAGES } from './config.js';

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

function text(ctx, str, x, y, size, color, align = 'center', weight = 'bold') {
  ctx.font = `${weight} ${size}px Trebuchet MS, Verdana, sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

// Small dark pill behind a label so it stays readable over any scenery.
function labelPill(ctx, str, cx, y, size, color) {
  ctx.font = `bold ${size}px Trebuchet MS, Verdana, sans-serif`;
  const w = ctx.measureText(str).width + 18;
  ctx.fillStyle = 'rgba(30, 14, 4, 0.75)';
  roundRect(ctx, cx - w / 2, y - size / 2 - 5, w, size + 10, 9);
  ctx.fill();
  text(ctx, str, cx, y, size, color);
}

// ---- scenery ------------------------------------------------------------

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
  for (let i = 0; i < 3; i++) {
    ellipse(ctx, 150 + i * 46 - (distance * 50 % 46), GROUND_Y - 16, 20, 15);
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
  // Window: the woods, and freedom, visible through it.
  ctx.fillStyle = '#7fb069';
  ctx.fillRect(150, 90, 220, 170);
  ctx.fillStyle = '#87ceeb';
  ctx.fillRect(150, 90, 220, 100);
  ctx.fillStyle = '#2d6a4f';
  ctx.beginPath();
  ctx.moveTo(170, 260);
  ctx.lineTo(200, 180);
  ctx.lineTo(230, 260);
  ctx.moveTo(240, 260);
  ctx.lineTo(275, 170);
  ctx.lineTo(310, 260);
  ctx.moveTo(320, 260);
  ctx.lineTo(345, 190);
  ctx.lineTo(368, 260);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5d4030';
  ctx.lineWidth = 10;
  ctx.strokeRect(150, 90, 220, 170);
  ctx.beginPath();
  ctx.moveTo(260, 90);
  ctx.lineTo(260, 260);
  ctx.moveTo(150, 175);
  ctx.lineTo(370, 175);
  ctx.stroke();
  // The oven, waiting, at the back of the room.
  const ox = 980 - (distance * 4) % 300;
  ctx.fillStyle = '#3a3a3a';
  roundRect(ctx, ox, GROUND_Y - 210, 190, 210, 10);
  ctx.fill();
  ctx.fillStyle = '#1c1c1c';
  roundRect(ctx, ox + 18, GROUND_Y - 170, 154, 110, 8);
  ctx.fill();
  const flicker = 0.6 + Math.sin(time * 9) * 0.25 + Math.sin(time * 23) * 0.15;
  ctx.fillStyle = `rgba(255, ${Math.floor(120 * flicker)}, 20, 0.9)`;
  ellipse(ctx, ox + 95, GROUND_Y - 115, 52 * flicker, 34 * flicker);
  ctx.fillStyle = '#e8e8e8';
  for (let i = 0; i < 3; i++) ctx.fillRect(ox + 30 + i * 48, GROUND_Y - 44, 26, 8);
  // Hanging pots.
  ctx.strokeStyle = '#444';
  ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    const px = 560 + i * 90;
    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px, 60);
    ctx.stroke();
    ctx.fillStyle = '#555';
    ellipse(ctx, px, 78, 26, 16);
  }
}

// ---- actors ---------------------------------------------------------------

export function drawTurkey(ctx, turkey, time) {
  const x = turkey.x;
  const y = turkey.y;
  const w = turkey.width;
  const h = turkey.height;
  const blink = turkey.invulnerable && Math.floor(time * 14) % 2 === 0;
  if (blink) ctx.globalAlpha = 0.35;

  // Fanned tail, wagging with the run.
  const wag = Math.sin(turkey.runCycle) * 4;
  const tailColors = [PALETTE.tailA, PALETTE.tailB, PALETTE.tailC, PALETTE.tailA, PALETTE.tailB];
  ctx.save();
  ctx.translate(x + 14, y + h * 0.55);
  for (let i = 0; i < 5; i++) {
    const angle = -1.15 + i * 0.55 + wag * 0.01;
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = tailColors[i];
    ctx.beginPath();
    ctx.ellipse(-26, 0, 26, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(-44, 0, 7, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Body.
  ctx.fillStyle = PALETTE.turkeyBody;
  ellipse(ctx, x + w / 2, y + h * 0.55, 30, 26);
  // Wing, flapping mid-stride.
  const flap = turkey.onGround ? Math.sin(turkey.runCycle * 2) * 6 : -14;
  ctx.fillStyle = PALETTE.turkeyWing;
  ctx.save();
  ctx.translate(x + w / 2 - 4, y + h * 0.5);
  ctx.rotate(flap * 0.03);
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 12, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Legs, running. They end at the turkey's own feet, never at the ground
  // line, so the bird reads right even when it is drawn off the ground.
  ctx.strokeStyle = '#f39c12';
  ctx.lineWidth = 4;
  const legSwing = turkey.onGround ? Math.sin(turkey.runCycle * 2) * 10 : 6;
  ctx.beginPath();
  ctx.moveTo(x + w / 2 - 6, y + h - 4);
  ctx.lineTo(x + w / 2 - 6 + legSwing, y + h + 4);
  ctx.moveTo(x + w / 2 + 8, y + h - 4);
  ctx.lineTo(x + w / 2 + 8 - legSwing, y + h + 4);
  ctx.stroke();
  // Head, beak, wattle and a very worried eye.
  ctx.fillStyle = PALETTE.turkeyHead;
  ellipse(ctx, x + w - 8, y + 12, 15, 14);
  ctx.fillStyle = PALETTE.turkeyBeak;
  ctx.beginPath();
  ctx.moveTo(x + w + 4, y + 10);
  ctx.lineTo(x + w + 22, y + 14);
  ctx.lineTo(x + w + 4, y + 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyWattle;
  ctx.beginPath();
  ctx.ellipse(x + w + 8, y + 22, 5, 8, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ellipse(ctx, x + w - 4, y + 8, 5, 5);
  ctx.fillStyle = '#111';
  ellipse(ctx, x + w - 3, y + 8, 2.5, 2.5);
  // Hiding: a "shhh" bubble when tucked in the hay.
  if (turkey.hidden) {
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ellipse(ctx, x + w / 2, y - 26, 34, 18);
    text(ctx, 'shhh…', x + w / 2, y - 26, 15, '#333');
  }
  ctx.globalAlpha = 1;
}

export function drawFarmer(ctx, farmer, time) {
  const x = farmer.x;
  const y = farmer.y;
  const w = farmer.width;
  const h = farmer.height;
  const step = Math.sin(farmer.walkCycle) * 6;
  const chasing = farmer.mode === 'chase';

  // Legs.
  ctx.strokeStyle = '#2c3e50';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x + w / 2 - 8, y + h - 26);
  ctx.lineTo(x + w / 2 - 8 + step, GROUND_Y + 2);
  ctx.moveTo(x + w / 2 + 8, y + h - 26);
  ctx.lineTo(x + w / 2 + 8 - step, GROUND_Y + 2);
  ctx.stroke();
  // Overalls and shirt.
  ctx.fillStyle = PALETTE.farmerOveralls;
  roundRect(ctx, x + 8, y + 44, w - 16, h - 44, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerShirt;
  roundRect(ctx, x + 6, y + 34, w - 12, 26, 8);
  ctx.fill();
  // Arms: one holds the pitchfork, the other points while chasing.
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x + w - 8, y + 42);
  ctx.lineTo(x + w + 6, y + 62);
  ctx.stroke();
  // Head and straw hat.
  ctx.fillStyle = PALETTE.farmerSkin;
  ellipse(ctx, x + w / 2, y + 20, 16, 15);
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + 10, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x + w / 2 - 13, y - 6, 26, 14);
  // Moustache and eyes, fixed on the turkey.
  ctx.fillStyle = '#5d4030';
  ctx.fillRect(x + w / 2 - 10, y + 24, 20, 4);
  ctx.fillStyle = '#111';
  ellipse(ctx, x + w / 2 - 6 + farmer.facing * 2, y + 16, 2.5, 3);
  ellipse(ctx, x + w / 2 + 6 + farmer.facing * 2, y + 16, 2.5, 3);
  // Pitchfork.
  ctx.strokeStyle = '#8d6e63';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + w + 2, y + 62);
  ctx.lineTo(x + w + 14, y - 6);
  ctx.stroke();
  ctx.strokeStyle = '#b0bec5';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(x + w + 14 + i * 6, y - 6);
    ctx.lineTo(x + w + 14 + i * 6, y - 22);
    ctx.stroke();
  }
  // Searching: a "?" above his head. Chasing: a red "!" and a shout.
  if (farmer.mode === 'search') {
    text(ctx, '?', x + w / 2, y - 30, 34, '#fff');
  } else if (chasing) {
    text(ctx, '!', x + w / 2, y - 30, 40, PALETTE.danger);
    text(ctx, 'GET BACK HERE!', x + w / 2, y - 58, 16, PALETTE.danger);
  } else if (farmer.alert > 0.25) {
    // Suspicion: a growing "…" while he stares.
    text(ctx, '…', x + w / 2, y - 30, 26, '#ffe9b0');
  }
}

// ---- obstacles, pickups, knives -------------------------------------------

export function drawWorldObjects(ctx, world, time) {
  for (const ob of world.obstacles) {
    if (ob.kind === 'fence') {
      ctx.fillStyle = '#7a4a21';
      ctx.fillRect(ob.x, ob.y, 8, ob.h);
      ctx.fillRect(ob.x + ob.w - 8, ob.y, 8, ob.h);
      ctx.fillRect(ob.x - 6, ob.y + 8, ob.w + 12, 8);
      ctx.fillRect(ob.x - 6, ob.y + 34, ob.w + 12, 8);
    } else if (ob.kind === 'haybale') {
      ctx.fillStyle = '#d4a017';
      roundRect(ctx, ob.x, ob.y, ob.w, ob.h, 12);
      ctx.fill();
      ctx.strokeStyle = '#a67c00';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ob.x + 8, ob.y + 14);
      ctx.lineTo(ob.x + ob.w - 8, ob.y + 14);
      ctx.moveTo(ob.x + 8, ob.y + ob.h - 14);
      ctx.lineTo(ob.x + ob.w - 8, ob.y + ob.h - 14);
      ctx.stroke();
      labelPill(ctx, 'HIDE', ob.x + ob.w / 2, ob.y - 16, 13, '#ffe9b0');
    } else if (ob.kind === 'trap') {
      ctx.fillStyle = '#8d6e63';
      ctx.fillRect(ob.x, ob.y, ob.w, ob.h);
      ctx.fillStyle = '#b0bec5';
      ctx.beginPath();
      ctx.moveTo(ob.x + 8, ob.y + ob.h);
      ctx.lineTo(ob.x + ob.w / 2, ob.y - 8);
      ctx.lineTo(ob.x + ob.w - 8, ob.y + ob.h);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f1c40f';
      ellipse(ctx, ob.x + ob.w / 2, ob.y - 4, 7, 5);
    } else if (ob.kind === 'rollingpin') {
      ctx.fillStyle = '#a1887f';
      roundRect(ctx, ob.x, ob.y, ob.w, ob.h, 12);
      ctx.fill();
      ctx.fillStyle = '#6d4c41';
      ctx.fillRect(ob.x - 6, ob.y + 6, 8, 14);
      ctx.fillRect(ob.x + ob.w - 2, ob.y + 6, 8, 14);
    } else if (ob.kind === 'beam') {
      ctx.fillStyle = '#4a2f1d';
      ctx.fillRect(ob.x, ob.y, ob.w, ob.h);
      ctx.fillStyle = '#6b4226';
      ctx.fillRect(ob.x, ob.y + ob.h - 6, ob.w, 6);
      labelPill(ctx, 'DUCK!', ob.x + ob.w / 2, ob.y - 16, 13, '#ffe9b0');
    } else if (ob.kind === 'ovenjet') {
      // The oven vent on the floor; flames only while the phase says so.
      ctx.fillStyle = '#3a3a3a';
      roundRect(ctx, ob.x, GROUND_Y - 16, ob.w, 16, 4);
      ctx.fill();
      if (ob.phase === 'warning') {
        ctx.fillStyle = 'rgba(255, 180, 60, 0.7)';
        ellipse(ctx, ob.x + ob.w / 2, GROUND_Y - 30, 16, 10);
        text(ctx, '!', ob.x + ob.w / 2, GROUND_Y - 56, 26, '#ffb43c');
      } else if (ob.phase === 'flame') {
        const fl = 1 + Math.sin(time * 22) * 0.15;
        ctx.fillStyle = 'rgba(255, 90, 20, 0.95)';
        ctx.beginPath();
        ctx.moveTo(ob.x + 6, GROUND_Y - 10);
        ctx.quadraticCurveTo(ob.x + ob.w / 2, GROUND_Y - 150 * fl, ob.x + ob.w - 6, GROUND_Y - 10);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 200, 40, 0.95)';
        ctx.beginPath();
        ctx.moveTo(ob.x + 18, GROUND_Y - 10);
        ctx.quadraticCurveTo(ob.x + ob.w / 2, GROUND_Y - 100 * fl, ob.x + ob.w - 18, GROUND_Y - 10);
        ctx.closePath();
        ctx.fill();
      }
    }
  }
  for (const pk of world.pickups) {
    const bob = Math.sin(time * 4 + pk.x * 0.05) * 4;
    const y = pk.y + bob;
    if (pk.type === 'corn') {
      ctx.fillStyle = '#f1c40f';
      ellipse(ctx, pk.x + 17, y + 22, 11, 18);
      ctx.fillStyle = '#7fb069';
      ctx.beginPath();
      ctx.moveTo(pk.x + 6, y + 34);
      ctx.lineTo(pk.x + 17, y + 44);
      ctx.lineTo(pk.x + 28, y + 34);
      ctx.closePath();
      ctx.fill();
    } else if (pk.type === 'pie') {
      ctx.fillStyle = '#e67e22';
      ctx.beginPath();
      ctx.moveTo(pk.x, y + 28);
      ctx.lineTo(pk.x + 40, y + 28);
      ctx.lineTo(pk.x + 20, y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f5e6c8';
      ctx.beginPath();
      ctx.moveTo(pk.x, y + 28);
      ctx.lineTo(pk.x + 40, y + 28);
      ctx.lineTo(pk.x + 20, y + 20);
      ctx.closePath();
      ctx.fill();
    } else if (pk.type === 'gravy') {
      ctx.fillStyle = '#f5f5f5';
      roundRect(ctx, pk.x, y + 12, 36, 26, 8);
      ctx.fill();
      ctx.fillStyle = '#8d5a2b';
      ellipse(ctx, pk.x + 18, y + 14, 14, 5);
    } else if (pk.type === 'feather') {
      ctx.fillStyle = '#ffd700';
      ctx.save();
      ctx.translate(pk.x + 15, y + 23);
      ctx.rotate(Math.sin(time * 3) * 0.3);
      ctx.beginPath();
      ctx.ellipse(0, 0, 8, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  for (const kn of world.knives) {
    ctx.save();
    ctx.translate(kn.x, kn.y);
    ctx.rotate(kn.rot);
    ctx.fillStyle = PALETTE.knife;
    ctx.beginPath();
    ctx.moveTo(-18, -4);
    ctx.lineTo(10, -4);
    ctx.lineTo(20, 0);
    ctx.lineTo(10, 4);
    ctx.lineTo(-18, 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5d4030';
    ctx.fillRect(-26, -4, 10, 8);
    ctx.restore();
  }
}

// ---- HUD --------------------------------------------------------------------

export function drawHUD(ctx, game) {
  const { score, distance, lives, turkey, farmer, stage, combo } = game;
  // Top bar.
  ctx.fillStyle = PALETTE.hudPanel;
  roundRect(ctx, 16, 14, 420, 64, 12);
  ctx.fill();
  text(ctx, `SCORE ${Math.floor(score)}`, 36, 46, 26, PALETTE.hudText, 'left');
  if (combo > 1) text(ctx, `COMBO x${combo}`, 300, 46, 20, '#ffd700', 'left');
  // Distance: a progress bar from the farm gate to the woods.
  const barX = 460;
  const barW = 380;
  ctx.fillStyle = PALETTE.hudPanel;
  roundRect(ctx, barX - 10, 14, barW + 20, 64, 12);
  ctx.fill();
  text(ctx, `${Math.floor(distance)} m / ${ESCAPE_DISTANCE} m`, barX + barW / 2, 34, 17, PALETTE.hudText);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, barX, 48, barW, 14, 7);
  ctx.fill();
  ctx.fillStyle = PALETTE.safe;
  const progress = Math.min(1, distance / ESCAPE_DISTANCE);
  roundRect(ctx, barX, 48, barW * progress, 14, 7);
  ctx.fill();
  // Stage ticks on the bar.
  ctx.fillStyle = '#fff';
  for (const s of STAGES) {
    const tx = barX + (s.from / ESCAPE_DISTANCE) * barW;
    ctx.fillRect(tx, 46, 2, 18);
  }
  // A tiny turkey marker rides the bar.
  ctx.fillStyle = PALETTE.turkeyBody;
  ellipse(ctx, barX + barW * progress, 55, 8, 6);
  // Lives as hearts, top right.
  ctx.fillStyle = PALETTE.hudPanel;
  roundRect(ctx, GAME_WIDTH - 236, 14, 220, 64, 12);
  ctx.fill();
  for (let i = 0; i < 3; i++) {
    const hx = GAME_WIDTH - 206 + i * 44;
    ctx.fillStyle = i < lives ? '#e74c3c' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, 56);
    ctx.bezierCurveTo(hx - 16, 38, hx - 30, 50, hx, 66);
    ctx.bezierCurveTo(hx + 30, 50, hx + 16, 38, hx, 56);
    ctx.fill();
  }
  labelPill(ctx, stage.label.toUpperCase(), GAME_WIDTH / 2, 108, 20, '#fff');
  // Stamina bar under the score.
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  roundRect(ctx, 36, 88, 150, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#f39c12';
  roundRect(ctx, 36, 88, 150 * (turkey.stamina / 100), 10, 5);
  ctx.fill();
  labelPill(ctx, 'SPRINT (SHIFT)', 111, 122, 12, 'rgba(255,255,255,0.9)');
  // Spotted meter: the farmer is onto you.
  if (farmer.alert > 0.05 || farmer.mode !== 'patrol') {
    const alertW = 300;
    const ax = GAME_WIDTH / 2 - alertW / 2;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    roundRect(ctx, ax, 132, alertW, 30, 10);
    ctx.fill();
    if (farmer.mode === 'chase') {
      const flash = Math.floor(Date.now() / 180) % 2 === 0;
      text(ctx, '!! SPOTTED — RUN !!', GAME_WIDTH / 2, 147, 20, flash ? '#ff5b4d' : '#fff');
    } else if (farmer.mode === 'search') {
      text(ctx, 'HE IS SEARCHING… HIDE IN THE HAY!', GAME_WIDTH / 2, 147, 16, '#ffe9b0');
    } else {
      ctx.fillStyle = PALETTE.danger;
      roundRect(ctx, ax + 6, 138, (alertW - 12) * farmer.alert, 18, 6);
      ctx.fill();
      text(ctx, 'HE SEES YOU…', GAME_WIDTH / 2, 147, 15, '#fff');
    }
  }
}

// ---- screens ------------------------------------------------------------------

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(30, 14, 4, 0.82)';
  roundRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = '#f39c12';
  ctx.lineWidth = 3;
  ctx.stroke();
}

function button(ctx, rect, label, hover) {
  ctx.fillStyle = hover ? '#e67e22' : '#d35400';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#ffe9b0';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, 24, '#fff');
}

export function drawTitle(ctx, mouse, time) {
  ctx.fillStyle = 'rgba(40, 18, 4, 0.45)';
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  // A big turkey on the title, mid-gobble.
  ctx.save();
  ctx.translate(0, Math.sin(time * 2) * 6);
  const fake = { x: 180, y: 430, width: 64, height: 58, runCycle: time * 8, onGround: true, sliding: false, ducking: false, hidden: false, invulnerable: false };
  drawTurkey(ctx, fake, time);
  ctx.restore();
  panel(ctx, 340, 110, 600, 495);
  text(ctx, 'GOBBLE DASH', 640, 180, 64, '#ffd700');
  text(ctx, "The Great Thanksgiving Escape", 640, 232, 26, '#ffe9b0');
  text(ctx, 'You are Giblet, the turkey. Tonight you are dinner.', 640, 292, 20, '#fff');
  text(ctx, 'Farmer Bram is coming with the carving knife.', 640, 322, 20, '#fff');
  text(ctx, 'Run 900 m — farmyard, barn, kitchen — and reach the woods.', 640, 352, 20, '#fff');
  text(ctx, 'SPACE / ↑ jump      ↓ duck & hide in the hay', 640, 402, 19, '#ffe9b0');
  text(ctx, 'SHIFT sprint      P pause      M mute', 640, 430, 19, '#ffe9b0');
  text(ctx, 'Dodge the oven, the knives and the traps. Grab the corn.', 640, 462, 19, '#fff');
  const btn = { x: 490, y: 500, w: 300, h: 56 };
  const hover = mouse.x >= btn.x && mouse.x <= btn.x + btn.w && mouse.y >= btn.y && mouse.y <= btn.y + btn.h;
  button(ctx, btn, '▶  START THE RUN', hover);
  text(ctx, 'or press SPACE', 640, 576, 15, 'rgba(255,255,255,0.65)');
  return btn;
}

export function drawEndScreen(ctx, game, escaped, mouse) {
  ctx.fillStyle = escaped ? 'rgba(20, 60, 20, 0.55)' : 'rgba(40, 8, 4, 0.6)';
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  panel(ctx, 340, 130, 600, 440);
  if (escaped) {
    text(ctx, 'YOU ESCAPED!', 640, 200, 58, '#7CFC98');
    text(ctx, 'Giblet made it to the woods. Thanksgiving is cancelled', 640, 252, 20, '#fff');
    text(ctx, '(for one very lucky turkey, anyway).', 640, 280, 20, '#fff');
  } else {
    text(ctx, 'CAUGHT!', 640, 200, 58, '#ff6b5e');
    text(ctx, 'Farmer Bram serves you with cranberry sauce.', 640, 252, 20, '#fff');
    text(ctx, 'The oven was preheated. It was not your day.', 640, 280, 20, '#fff');
  }
  text(ctx, `FINAL SCORE  ${Math.floor(game.score)}`, 640, 340, 30, '#ffd700');
  text(ctx, `Distance  ${Math.floor(game.distance)} m / ${ESCAPE_DISTANCE} m`, 640, 382, 21, '#fff');
  text(ctx, `Corn & treats grabbed  ${game.pickups}`, 640, 412, 21, '#fff');
  text(ctx, `Best distance this session  ${Math.floor(game.bestDistance)} m`, 640, 442, 21, '#fff');
  const btn = { x: 490, y: 478, w: 300, h: 56 };
  const hover = mouse.x >= btn.x && mouse.x <= btn.x + btn.w && mouse.y >= btn.y && mouse.y <= btn.y + btn.h;
  button(ctx, btn, '↻  RUN AGAIN  (R)', hover);
  return btn;
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  text(ctx, 'PAUSED', 640, 380, 56, '#fff');
  text(ctx, 'Press P to keep running', 640, 440, 22, '#ffe9b0');
}
