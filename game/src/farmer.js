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
const CHASE_MAX_TIME = 5.5; // seconds a chase lasts at farmyard pace before
  // he is winded: a sprinting, hiding turkey can always outlast him, so
  // a narrow escape stays fair instead of a slow countdown to caught.
  // He runs harder in later stages, so he tires sooner there: the limit
  // is divided by the stage's aggression (6.1 s farmyard, 4.8 s barn,
  // 3.9 s kitchen).
const TIRED_TIME = 2.5; // seconds he stands panting before patrolling again
const VISION_RANGE = 380;
const VISION_HEIGHT = 130;

export class Farmer {
  constructor(x) {
    this.x = x;
    this.y = GROUND_Y - FARMER_HEIGHT;
    this.mode = 'patrol'; // patrol | chase | search | tired | startled
    this.facing = -1; // patrols toward the turkey (left) at first
    this.patrolMin = 520;
    this.patrolMax = 1120;
    this.alert = 0; // 0..1; full means the chase begins
    this.windup = 0; // seconds left of the shout before the chase starts
    this.startledTimer = 0; // seconds of the startled hop back, below
    this.cooldown = 0; // seconds after giving up during which he cannot
      // spot the turkey again: the breather that breaks the death spiral
      // of chase -> search -> spot again from closer and closer.
    this.chaseTimer = 0; // seconds this chase has run: he tires, he stops
    this.tiredTimer = 0;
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
    if (this.mode === 'tired') return false; // bent over, panting: blind
    if (this.mode === 'startled') return false; // flailing backwards: blind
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
      if (this.cooldown > 0) {
        // Catching his breath after giving up: he looks, but he does
        // not see. The turkey gets a real head start.
        this.cooldown -= dt;
        this.alert = Math.max(0, this.alert - dt * 0.8);
      } else if (seen) {
        this.alert = Math.min(1, this.alert + dt * 1.7 * aggression);
        if (this.alert >= 1) {
          // Point-blank spot: he startles backwards first, or the chase
          // would start with him already on top of the turkey and the
          // windup would be a lie. From further away he just shouts.
          const bump = Math.abs(turkey.centerX - this.centerX) < 100;
          this.mode = bump ? 'startled' : 'chase';
          if (bump) this.startledTimer = 0.35;
          else {
            this.windup = CHASE_WINDUP;
            this.chaseTimer = 0;
          }
          this.spottedAt = turkey.centerX;
          events.push('spotted');
        }
      } else {
        this.alert = Math.max(0, this.alert - dt * 0.8);
      }
    } else if (this.mode === 'chase') {
      this.walkCycle += dt * 11;
      if (turkey.hidden) {
        // Vanished into the hay before the chase even started: he never
        // gets to run. (Hiding during the windup used to be wasted — the
        // farmer shouted with his eyes closed and chased anyway.)
        // He searches AHEAD of where the turkey vanished, sure it ran
        // on — and runs right past the hay bale it is crouched in.
        this.searchX = this.spottedAt - 200;
        this.searchTimer = SEARCH_TIME;
        this.mode = 'search';
        events.push('searching');
        return events;
      }
      if (this.windup > 0) {
        // He shouts first. The player gets a beat to react.
        this.windup -= dt;
        this.facing = turkey.centerX > this.centerX ? 1 : -1;
        return events;
      }
      // A chase cannot run forever: after a few seconds he is winded,
      // and the turkey that kept running gets its breather. He runs
      // harder in later stages, so he tires sooner there.
      this.chaseTimer += dt;
      if (this.chaseTimer >= CHASE_MAX_TIME / aggression) {
        this.mode = 'tired';
        this.tiredTimer = TIRED_TIME;
        this.alert = 0;
        events.push('tired');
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
        // Vanished into the hay: go search where he last saw it — ahead
        // of it, sure it ran on, and run right past the bale.
        this.searchX = this.spottedAt - 200;
        this.searchTimer = SEARCH_TIME;
        this.mode = 'search';
        events.push('searching');
      }
    } else if (this.mode === 'search') {
      this.walkCycle += dt * 7;
      const dir = this.searchX > this.centerX ? 1 : -1;
      this.facing = dir;
      const arrived = Math.abs(this.searchX - this.centerX) < 24;
      const dxTurkey = turkey.centerX - this.centerX;
      if (Math.abs(dxTurkey) < 60 && !turkey.hidden) {
        // Stumbled right into the turkey: he startles backwards first,
        // then the chase begins from a gap the turkey can actually run
        // from — never from on top of it.
        this.mode = 'startled';
        this.startledTimer = 0.35;
        this.alert = 1;
        this.spottedAt = turkey.centerX;
        events.push('spotted');
      } else if (!arrived && (turkey.hidden || Math.abs(dxTurkey) > 160)) {
        // Walk to where the turkey vanished — but never stroll through
        // a turkey he can see: he stops and stares instead, so a search
        // cannot end the run by accident on the walk back.
        this.x += dir * PATROL_SPEED * 1.6 * dt;
      } else {
        // Arrived, or stopped and staring: look around, scratch his
        // head, then give up.
        this.searchTimer -= dt;
        if (this.searchTimer <= 0) {
          this.mode = 'patrol';
          this.alert = 0;
          this.cooldown = 4.0;
          events.push('lost');
        }
      }
    } else if (this.mode === 'tired') {
      // Bent over, hands on knees, getting his breath back. He cannot
      // spot anything, and he is not going anywhere for a moment.
      this.walkCycle += dt * 2;
      this.tiredTimer -= dt;
      if (this.tiredTimer <= 0) {
        this.mode = 'patrol';
        this.alert = 0;
        this.cooldown = 4.0;
        events.push('lost');
      }
    } else if (this.mode === 'startled') {
      // He found the turkey under his nose and hops backwards, arms
      // windmilling, before the chase proper begins.
      this.walkCycle += dt * 9;
      const away = this.centerX > turkey.centerX ? 1 : -1;
      this.facing = away;
      this.x += away * 320 * dt;
      this.startledTimer -= dt;
      if (this.startledTimer <= 0) {
        this.mode = 'chase';
        this.windup = CHASE_WINDUP;
        this.chaseTimer = 0;
      }
    }
    return events;
  }

  // Caught? Close enough on the ground and not mid-hide — and only
  // while actively chasing. A patrolling or searching farmer who walks
  // into the turkey spots it instead (see update), he does not end the
  // run by bumping into it.
  catches(turkey) {
    if (turkey.hidden) return false;
    if (this.mode !== 'chase') return false;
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
    this.startledTimer = 0;
    this.cooldown = 0;
    this.chaseTimer = 0;
    this.tiredTimer = 0;
    this.searchTimer = 0;
    this.throwTimer = 2.0;
  }
}
