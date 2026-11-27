// Gobble Dash — the game loop and the run itself.
// One clear job: own the state machine (title / playing / paused /
// caught / escaped), step the turkey, the farmer and the world every
// frame, score the run, and hand each frame to render.js. This file
// decides what happens; the other files decide how it moves or looks.

import {
  GAME_WIDTH,
  GAME_HEIGHT,
  GROUND_Y,
  ESCAPE_DISTANCE,
  MAX_LIVES,
  PHYSICS,
  SCORE,
  stageAt,
} from './config.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { World } from './world.js';
import {
  drawBackground,
  drawTurkey,
  drawFarmer,
  drawWorldObjects,
  drawHUD,
  drawTitle,
  drawEndScreen,
  drawPaused,
} from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = GAME_WIDTH;
canvas.height = GAME_HEIGHT;

const input = new Input(canvas);
const sounds = new SoundBank();
const turkey = new Turkey(250);
const farmer = new Farmer(1050);
const world = new World();

const game = {
  state: 'title', // title | playing | paused | caught | escaped
  score: 0,
  distance: 0,
  lives: MAX_LIVES,
  pickups: 0,
  bestDistance: 0,
  combo: 0,
  comboTimer: 0,
  time: 0,
  stage: stageAt(0),
  titleButton: null,
  endButton: null,
  wasSpotted: false,
};

function runSpeed() {
  const stage = stageAt(game.distance);
  const base = PHYSICS.baseSpeed + stage.speedBonus + game.distance * 0.06;
  return turkey.sprinting ? base * PHYSICS.sprintMultiplier : base;
}

function startRun() {
  world.shuffle((Math.random() * 0xffffffff) >>> 0);
  world.reset();
  turkey.reset(250);
  farmer.reset(1050);
  game.score = 0;
  game.distance = 0;
  game.lives = MAX_LIVES;
  game.pickups = 0;
  game.combo = 0;
  game.comboTimer = 0;
  game.state = 'playing';
  game.stage = stageAt(0);
  game.wasSpotted = false;
  sounds.ensure();
  sounds.startMusic();
  sounds.gobble();
}

function endRun(escaped) {
  game.state = escaped ? 'escaped' : 'caught';
  game.bestDistance = Math.max(game.bestDistance, game.distance);
  sounds.stopMusic();
  if (escaped) {
    game.score += SCORE.escapeBonus;
    sounds.escaped();
  } else {
    sounds.caught();
  }
}

function updatePlaying(dt) {
  game.time += dt;
  const speed = runSpeed();
  game.distance += (speed * dt) / 50; // 50 px of track is one metre
  game.score += ((speed * dt) / 50) * SCORE.perMetre; // kept fractional; shown floored
  game.stage = stageAt(game.distance);

  if (game.comboTimer > 0) {
    game.comboTimer -= dt;
    if (game.comboTimer <= 0) game.combo = 0;
  }

  const jumpEvent = turkey.update(dt, input, speed);
  if (jumpEvent === 'jump') sounds.jump();

  world.maybeSpawn(game.distance);
  world.update(dt, speed);

  const farmerEvents = farmer.update(dt, turkey, speed, game.stage.farmerAggression);
  for (const event of farmerEvents) {
    if (event === 'spotted') {
      sounds.spotted();
      game.wasSpotted = true;
    } else if (event === 'throw') {
      world.throwKnife(farmer.centerX, farmer.y + 30, turkey.centerX, turkey.y + 20);
    } else if (event === 'lost') {
      sounds.hide();
    }
  }

  // Hiding: ducking inside a hay bale breaks the farmer's sight.
  const spot = world.touches(turkey);
  turkey.hidden = Boolean(spot.hiding && (turkey.ducking || turkey.sliding));

  for (const pickup of spot.got) {
    game.pickups += 1;
    game.combo = game.comboTimer > 0 ? game.combo + 1 : 1;
    game.comboTimer = SCORE.comboWindow;
    const mult = game.combo >= 3 ? 2 : 1;
    const value = { corn: SCORE.corn, pie: SCORE.pie, gravy: SCORE.gravy, feather: SCORE.goldenFeather }[pickup.type];
    game.score += value * mult;
    sounds.pickup(game.combo);
  }

  if (!turkey.invulnerable) {
    for (const hazard of spot.hit) {
      if (hazard.kind === 'trap' && hazard.armed === false) continue;
      game.lives -= 1;
      turkey.hurt();
      sounds.hurt();
      if (hazard.kind === 'trap') hazard.armed = false;
      if (game.lives <= 0) {
        endRun(false);
        return;
      }
      break; // one hurt per frame is enough
    }
  }

  if (farmer.catches(turkey)) {
    endRun(false);
    return;
  }

  if (game.distance >= ESCAPE_DISTANCE) {
    endRun(true);
    return;
  }

  if (input.pausePressed()) {
    game.state = 'paused';
    sounds.stopMusic();
  }
  if (input.mutePressed()) sounds.toggleMute();
}

function render() {
  drawBackground(ctx, game.stage, game.distance, game.time);
  drawWorldObjects(ctx, world, game.time);
  drawFarmer(ctx, farmer, game.time);
  drawTurkey(ctx, turkey, game.time);
  if (game.state === 'playing' || game.state === 'paused') drawHUD(ctx, { ...game, turkey, farmer });
  if (game.state === 'title') {
    game.titleButton = drawTitle(ctx, input.mouse, game.time);
  } else if (game.state === 'caught' || game.state === 'escaped') {
    game.endButton = drawEndScreen(ctx, game, game.state === 'escaped', input.mouse);
  } else if (game.state === 'paused') {
    drawPaused(ctx);
  }
}

let lastTimestamp = 0;
function frame(timestamp) {
  const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000 || 0.016);
  lastTimestamp = timestamp;

  if (game.state === 'title') {
    game.time += dt;
    sounds.ensure();
    if (input.confirmPressed() || (game.titleButton && input.clickedIn(game.titleButton))) {
      sounds.click();
      startRun();
    }
  } else if (game.state === 'playing') {
    updatePlaying(dt);
  } else if (game.state === 'paused') {
    if (input.pausePressed() || input.confirmPressed()) {
      game.state = 'playing';
      sounds.startMusic();
    }
  } else if (game.state === 'caught' || game.state === 'escaped') {
    game.time += dt;
    if (input.restartPressed() || (game.endButton && input.clickedIn(game.endButton))) {
      sounds.click();
      startRun();
    }
  }
  if (input.mutePressed() && game.state !== 'playing') sounds.toggleMute();

  render();
  input.endFrame();
  requestAnimationFrame(frame);
}

// A small debug handle for the maker's own playtests and screenshots:
// it reads state and fast-forwards the run. It never plays the game for
// a real player, and the finalist review plays with keyboard and mouse.
window.__gobbleDash = {
  state() {
    return {
      state: game.state,
      score: game.score,
      distance: Math.floor(game.distance),
      lives: game.lives,
      farmerMode: farmer.mode,
      farmerX: Math.floor(farmer.x),
      turkeyX: Math.floor(turkey.x),
      stage: game.stage.name,
    };
  },
  start() {
    if (game.state === 'title') startRun();
  },
  warpTo(metres) {
    if (game.state !== 'playing') startRun();
    game.distance = metres;
    game.stage = stageAt(metres);
    world.reset();
    world.nextSpawnAt = metres + 2;
    world.distance = metres;
    turkey.reset(250);
    farmer.reset(1050);
  },
  forceChase() {
    farmer.mode = 'chase';
    farmer.windup = 0;
    farmer.x = turkey.x + 320;
    farmer.alert = 1;
  },
};

document.getElementById('status').textContent =
  'Gobble Dash: a turkey escapes Thanksgiving dinner. Press Space to run.';
requestAnimationFrame(frame);
