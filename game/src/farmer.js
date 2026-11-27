// Gobble Dash — Farmer Bram, the chaser.
// One clear job: the farmer's brain. He patrols his ground, spots the
// turkey in his vision cone, gives chase, searches the last place he saw
// it when it vanishes, and gives up back to patrol. He never teleports:
// every mode change is a walk, so a narrow escape stays fair.

import { GROUND_Y } from './config.js';

export const FARMER_WIDTH = 58;
export const FARMER_HEIGHT = 92;

const PATROL_SPEED = 70;
const CHASE_CLOSE_SPEED = 115; // px/s the farmer closes on screen; the turkey
// never moves right on screen, so this — not the run speed — is what the
// player actually feels. Sprinting cuts it to a quarter.
const CHASE_WINDUP = 0.45; // seconds he shouts before he runs: a fair warning
const SEARCH_TIME = 2.6;
const VISION_RANGE = 380;
const VISION_HEIGHT = 130;

export class Farmer {
  constructor(x) {
    this.x = x;
    this.y = GROUND_Y - FARMER_HEIGHT;
    this.mode = 'patrol'; // patrol | chase | search
    this.facing = -1; // patrols toward the turkey (left) at first
    this.patrolMin = 520;
    this.patrolMax = 1120;
    this.alert = 0; // 0..1; full means the chase begins
    this.windup = 0; // seconds left of the shout before the chase starts
    this.searchTimer = 0;
    this.searchX = 0;
    this.walkCycle = 0;
    this.throwTimer = 2.0; // carving knives while chasing
    this.spottedAt = 0;
  }

  get width() {
    return FARMER_WIDTH;
  }

  get height() {
    return FARMER_HEIGHT;
  }

  get centerX() {
    return this.x + this.width / 2;
  }

  // Can the farmer see the turkey right now? Needs line of sight in his
  // cone, the turkey on the ground (or low), and the turkey not hidden.
  canSee(turkey) {
    if (turkey.hidden) return false;
    const dx = turkey.centerX - this.centerX;
    if (Math.sign(dx) !== this.facing && Math.abs(dx) > 60) return false;
    if (Math.abs(dx) > VISION_RANGE) return false;
    if (Math.abs(turkey.y + turkey.height - (GROUND_Y)) > VISION_HEIGHT && turkey.y < GROUND_Y - VISION_HEIGHT) return false;
    return true;
  }

  // Returns a list of events for the game loop: 'spotted' when the chase
  // starts, 'throw' when a knife leaves his hand, 'lost' when he gives up.
  update(dt, turkey, runSpeed, aggression) {
    const events = [];
    const seen = this.canSee(turkey);

    if (this.mode === 'patrol') {
      this.walkCycle += dt * 6;
      this.x += this.facing * PATROL_SPEED * dt;
      if (this.x < this.patrolMin) this.facing = 1;
      if (this.x > this.patrolMax) this.facing = -1;
      if (seen) {
        this.alert = Math.min(1, this.alert + dt * 1.7 * aggression);
        if (this.alert >= 1) {
          this.mode = 'chase';
          this.windup = CHASE_WINDUP;
          this.spottedAt = turkey.centerX;
          events.push('spotted');
        }
      } else {
        this.alert = Math.max(0, this.alert - dt * 0.8);
      }
    } else if (this.mode === 'chase') {
      this.walkCycle += dt * 11;
      if (this.windup > 0) {
        // He shouts first. The player gets a beat to react.
        this.windup -= dt;
        this.facing = turkey.centerX > this.centerX ? 1 : -1;
        return events;
      }
      // He closes on screen at a fixed pace; a sprinting turkey pulls
      // away, a dawdling one gets caught.
      let closeSpeed = CHASE_CLOSE_SPEED * aggression;
      if (turkey.sprinting) closeSpeed *= 0.25;
      const dir = turkey.centerX > this.centerX ? 1 : -1;
      this.facing = dir;
      this.x += dir * closeSpeed * dt;
      // A carving knife every couple of seconds keeps the pressure on.
      this.throwTimer -= dt;
      if (this.throwTimer <= 0 && Math.abs(turkey.centerX - this.centerX) < 620) {
        this.throwTimer = 2.1 / aggression;
        events.push('throw');
      }
      if (!seen && !turkey.hidden) {
        // Lost sight in the open: keep chasing the last seen spot briefly.
        this.searchX = turkey.centerX;
        this.searchTimer = 1.1;
        this.mode = 'search';
        events.push('searching');
      } else if (turkey.hidden) {
        // Vanished into the hay: go search where he last saw it.
        this.searchX = this.spottedAt;
        this.searchTimer = SEARCH_TIME;
        this.mode = 'search';
        events.push('searching');
      }
    } else if (this.mode === 'search') {
      this.walkCycle += dt * 7;
      const dir = this.searchX > this.centerX ? 1 : -1;
      this.facing = dir;
      const arrived = Math.abs(this.searchX - this.centerX) < 24;
      if (!arrived) {
        this.x += dir * PATROL_SPEED * 1.6 * dt;
      } else {
        this.searchTimer -= dt;
        // He looks around, scratches his head, then gives up.
        if (this.searchTimer <= 0) {
          this.mode = 'patrol';
          this.alert = 0;
          events.push('lost');
        }
      }
      if (seen) {
        this.mode = 'chase';
        this.windup = CHASE_WINDUP;
        events.push('spotted');
      }
    }
    return events;
  }

  // Caught? Close enough on the ground and not mid-hide.
  catches(turkey) {
    if (turkey.hidden) return false;
    return (
      Math.abs(turkey.centerX - this.centerX) < 52 &&
      Math.abs(turkey.y + turkey.height - GROUND_Y) < 70
    );
  }

  reset(x) {
    this.x = x;
    this.y = GROUND_Y - FARMER_HEIGHT;
    this.mode = 'patrol';
    this.facing = -1;
    this.alert = 0;
    this.windup = 0;
    this.searchTimer = 0;
    this.throwTimer = 2.0;
  }
}
