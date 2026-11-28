// Gobble Dash — the turkey (the player).
// One clear job: how Giblet the turkey moves, jumps, ducks, hides and
// sprints, and how wide/tall he is for collisions. No drawing here.

import { GROUND_Y, PHYSICS } from './config.js';

export const TURKEY_WIDTH = 64;
export const TURKEY_HEIGHT = 58;

export class Turkey {
  constructor(x) {
    this.x = x;
    this.y = GROUND_Y - TURKEY_HEIGHT;
    this.vy = 0;
    this.onGround = true;
    this.ducking = false;
    this.sliding = false;
    this.slideTimer = 0;
    this.stamina = PHYSICS.staminaMax;
    this.sprinting = false;
    this.invulnerableTimer = 0;
    this.hidden = false; // inside a hay bale / under a table, ducking
    this.runCycle = 0; // drives the leg animation
    this.facing = 1;
  }

  get width() {
    return TURKEY_WIDTH;
  }

  get height() {
    return this.sliding || this.ducking ? 34 : TURKEY_HEIGHT;
  }

  get bottom() {
    return this.y + this.height;
  }

  // The hitbox is narrower than the drawing: the tail feathers do not
  // count. A forgiving box keeps a well-timed jump over a fence fair
  // instead of a pixel-perfect one.
  get hitbox() {
    return { x: this.x + 8, y: this.y, w: 48, h: this.height };
  }

  get centerX() {
    return this.x + this.width / 2;
  }

  // Returns 'jump' when a jump actually leaves the ground (for sound).
  update(dt, input, speed) {
    this.runCycle += dt * (this.onGround ? speed / 28 : 4);

    if (this.invulnerableTimer > 0) this.invulnerableTimer -= dt;

    // Sprinting costs stamina; standing still gets it back.
    this.sprinting = input.sprintHeld() && this.stamina > 1 && this.onGround;
    if (this.sprinting) {
      this.stamina = Math.max(0, this.stamina - PHYSICS.staminaDrain * dt);
    } else {
      this.stamina = Math.min(PHYSICS.staminaMax, this.stamina + PHYSICS.staminaRegen * dt);
    }

    // Duck / slide: a low profile that fits under beams and into hiding.
    if (input.duckHeld() && this.onGround) {
      if (!this.sliding) this.slideTimer = PHYSICS.slideTime;
      this.sliding = true;
      this.ducking = true;
    } else {
      this.ducking = false;
    }
    if (this.sliding) {
      this.slideTimer -= dt;
      if (this.slideTimer <= 0 || !this.onGround) this.sliding = false;
    }

    // Jump: only from the ground, never while sliding under something.
    if (input.jumpPressed() && this.onGround && !this.sliding) {
      this.vy = PHYSICS.jumpVelocity;
      this.onGround = false;
      this.ducking = false;
      return 'jump';
    }

    // Gravity and landing.
    this.vy += PHYSICS.gravity * dt;
    this.y += this.vy * dt;
    const floor = GROUND_Y - this.height;
    if (this.y >= floor) {
      this.y = floor;
      this.vy = 0;
      this.onGround = true;
    }
    return null;
  }

  // A hazard hit: lose a moment of speed and flash invulnerable.
  hurt() {
    this.invulnerableTimer = PHYSICS.invulnerableTime;
  }

  get invulnerable() {
    return this.invulnerableTimer > 0;
  }

  reset(x) {
    this.x = x;
    this.y = GROUND_Y - TURKEY_HEIGHT;
    this.vy = 0;
    this.onGround = true;
    this.ducking = false;
    this.sliding = false;
    this.stamina = PHYSICS.staminaMax;
    this.invulnerableTimer = 0;
    this.hidden = false;
  }
}
