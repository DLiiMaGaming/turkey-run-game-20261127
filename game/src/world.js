// Gobble Dash — the world the turkey runs through.
// One clear job: spawn and move every obstacle, hiding place and pickup,
// and answer the one question the loop asks each frame: what did the
// turkey touch? Stages come from config.js; the shapes live here.

import { GAME_WIDTH, GROUND_Y, STAGES, stageAt, SCORE } from './config.js';

const PICKUP_TYPES = {
  corn: { score: SCORE.corn, w: 34, h: 44 },
  pie: { score: SCORE.pie, w: 40, h: 30 },
  gravy: { score: SCORE.gravy, w: 36, h: 40 },
  feather: { score: SCORE.goldenFeather, w: 30, h: 46 },
};

export class World {
  constructor() {
    this.obstacles = []; // {kind, x, y, w, h, ...}
    this.pickups = []; // {type, x, y, w, h, taken}
    this.knives = []; // thrown carving knives: {x, y, vx, vy, rot}
    this.nextSpawnAt = 20; // distance (m) of the next hazard pattern
    this.distance = 0;
    this._seed = 1234567;
    this._spawnCount = 0;
  }

  _rand() {
    // A tiny deterministic generator so the run is the same shape every
    // time for a given seed — fair for playtesting, shuffled per run.
    this._seed = (this._seed * 1664525 + 1013904223) >>> 0;
    return this._seed / 4294967296;
  }

  shuffle(seed) {
    this._seed = seed >>> 0 || 1234567;
  }

  reset() {
    this.obstacles = [];
    this.pickups = [];
    this.knives = [];
    this.nextSpawnAt = 20;
    this.distance = 0;
    this._spawnCount = 0;
  }

  // Spawn patterns ahead of the turkey as the run covers distance.
  maybeSpawn(distance) {
    this.distance = distance;
    while (this.nextSpawnAt <= distance + 26) {
      const spawnDistance = this.nextSpawnAt;
      const stage = stageAt(spawnDistance);
      this._spawnPattern(spawnDistance, stage);
      this._spawnCount += 1;
      const gap = stage.hazardGap * (0.85 + this._rand() * 0.4);
      this.nextSpawnAt = spawnDistance + gap / 50; // px gap -> metres
    }
  }

  _spawnX(spawnDistance) {
    // Where a thing spawned for this distance appears on screen:
    // 50 px of track is one metre, so a pattern 26 m ahead sits just
    // off the right edge.
    return GAME_WIDTH + 80 + (spawnDistance - this.distance) * 50;
  }

  _spawnPattern(distance, stage) {
    const roll = this._rand();
    const x = this._spawnX(distance);
    if (this._spawnCount === 0) {
      // The run's first lesson, in the middle of the first chase: a hay
      // bale to hide in, with corn beside it. Hiding is the escape
      // hatch, and the player meets it while they need it.
      this.obstacles.push({ kind: 'haybale', x, y: GROUND_Y - 62, w: 96, h: 62, hide: true });
      this._spawnPickupRow(x + 150, 'corn');
      return;
    }
    if (stage.name === 'KITCHEN') {
      if (roll < 0.34) {
        // The oven's flame jet: telegraphed, then it erupts.
        this.obstacles.push({ kind: 'ovenjet', x, y: GROUND_Y - 120, w: 70, h: 120, timer: 0, phase: 'idle' });
      } else if (roll < 0.62) {
        this.obstacles.push({ kind: 'rollingpin', x, y: GROUND_Y - 26, w: 74, h: 26, vx: 130 });
      } else if (roll < 0.8) {
        this.obstacles.push({ kind: 'fence', x, y: GROUND_Y - 64, w: 26, h: 64 });
        this._spawnPickupRow(x + 120, 'pie');
      } else {
        this.obstacles.push({ kind: 'haybale', x, y: GROUND_Y - 62, w: 96, h: 62, hide: true });
      }
    } else if (stage.name === 'BARN') {
      if (roll < 0.3) {
        // Low beam: slide under it, don't jump into it.
        this.obstacles.push({ kind: 'beam', x, y: GROUND_Y - 118, w: 90, h: 26 });
      } else if (roll < 0.55) {
        this.obstacles.push({ kind: 'haybale', x, y: GROUND_Y - 62, w: 96, h: 62, hide: true });
      } else if (roll < 0.8) {
        this.obstacles.push({ kind: 'trap', x, y: GROUND_Y - 18, w: 56, h: 18, armed: true });
        this._spawnPickupRow(x + 130, 'corn');
      } else {
        this.obstacles.push({ kind: 'fence', x, y: GROUND_Y - 64, w: 26, h: 64 });
        this.obstacles.push({ kind: 'fence', x: x + 130, y: GROUND_Y - 64, w: 26, h: 64 });
      }
    } else {
      if (roll < 0.3) {
        this.obstacles.push({ kind: 'fence', x, y: GROUND_Y - 64, w: 26, h: 64 });
        this._spawnPickupRow(x + 120, 'corn');
      } else if (roll < 0.55) {
        this.obstacles.push({ kind: 'trap', x, y: GROUND_Y - 18, w: 56, h: 18, armed: true });
      } else if (roll < 0.75) {
        this.obstacles.push({ kind: 'haybale', x, y: GROUND_Y - 62, w: 96, h: 62, hide: true });
        this._spawnPickupRow(x + 150, 'gravy');
      } else {
        this.obstacles.push({ kind: 'rollingpin', x, y: GROUND_Y - 26, w: 74, h: 26, vx: 130 });
      }
    }
    // A rare golden feather floats high above the track, worth a jump.
    if (this._rand() < 0.12) {
      this.pickups.push({ type: 'feather', x: x + 200, y: GROUND_Y - 220, w: 30, h: 46, taken: false });
    }
  }

  _spawnPickupRow(x, type) {
    const def = PICKUP_TYPES[type];
    for (let i = 0; i < 3; i++) {
      this.pickups.push({
        type,
        x: x + i * 46,
        y: GROUND_Y - 90 - (i === 1 ? 34 : 0),
        w: def.w,
        h: def.h,
        taken: false,
      });
    }
  }

  throwKnife(fromX, fromY, targetX, targetY) {
    const dx = targetX - fromX;
    const flightTime = Math.max(0.45, Math.min(0.9, Math.abs(dx) / 520));
    this.knives.push({
      x: fromX,
      y: fromY,
      vx: dx / flightTime,
      vy: (targetY - fromY) / flightTime - 0.5 * 900 * flightTime,
      rot: 0,
      spin: 9,
    });
  }

  // Move everything with the scrolling world. Returns nothing; the loop
  // asks touches() afterwards.
  update(dt, speed) {
    const scroll = speed * dt;
    for (const ob of this.obstacles) {
      ob.x -= scroll;
      if (ob.kind === 'rollingpin') ob.x -= ob.vx * dt;
      if (ob.kind === 'ovenjet') {
        ob.timer += dt;
        // idle -> warning (hiss) -> flame -> idle, on a loop.
        const cycle = ob.timer % 2.6;
        ob.phase = cycle < 1.3 ? 'idle' : cycle < 1.75 ? 'warning' : 'flame';
      }
    }
    for (const pk of this.pickups) pk.x -= scroll;
    for (const kn of this.knives) {
      kn.x += kn.vx * dt;
      kn.y += kn.vy * dt;
      kn.vy += 900 * dt;
      kn.rot += kn.spin * dt;
    }
    this.obstacles = this.obstacles.filter((ob) => ob.x + ob.w > -80);
    this.pickups = this.pickups.filter((pk) => !pk.taken && pk.x + pk.w > -40);
    this.knives = this.knives.filter((kn) => kn.x > -60 && kn.x < GAME_WIDTH + 80 && kn.y < GROUND_Y + 40);
  }

  _overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  // Is the turkey tucked into a hiding place right now?
  hidingSpotAt(turkey) {
    for (const ob of this.obstacles) {
      if (ob.kind === 'haybale' && this._overlaps(turkey, ob)) return ob;
    }
    return null;
  }

  // What the turkey touched this frame: hazards that hurt, pickups that
  // score, clean dodges that earn a near-miss bonus, and whether it is
  // standing in a hiding place.
  touches(turkey) {
    const hit = [];
    const got = [];
    const nearMiss = [];
    // Hazards and pickups meet the turkey's hitbox, not its drawing:
    // the tail feathers do not count.
    const turkeyBox = turkey.hitbox;
    for (const ob of this.obstacles) {
      if (ob.kind === 'ovenjet') {
        if (ob.phase === 'flame') ob.flameSeen = true;
        if (ob.phase === 'flame' && this._overlaps(turkeyBox, ob)) {
          ob.hit = true;
          hit.push(ob);
        } else if (ob.x + ob.w < turkeyBox.x && !ob.counted) {
          // Jumped clean over a jet that was actually burning: skill pays.
          ob.counted = true;
          if (!ob.hit && ob.flameSeen) nearMiss.push(ob);
        }
        continue;
      }
      if (ob.kind === 'beam') {
        // A beam only hurts when the turkey is tall enough to hit it.
        if (!turkey.sliding && !turkey.ducking && this._overlaps(turkeyBox, ob)) {
          ob.hit = true;
          hit.push(ob);
        } else if (ob.x + ob.w < turkeyBox.x && !ob.counted) {
          // Slid under it, or jumped clean over it: a dodge either way.
          // Standing under a beam is free, so it only counts while low.
          ob.counted = true;
          if (!ob.hit && (turkey.sliding || turkey.ducking)) nearMiss.push(ob);
        }
        continue;
      }
      if (ob.kind === 'haybale') continue; // shelter, never a hazard
      if (this._overlaps(turkeyBox, ob)) {
        ob.hit = true;
        hit.push(ob);
      } else if (ob.x + ob.w < turkeyBox.x && !ob.counted) {
        // Passed behind the turkey untouched. It only counts as a dodge
        // when the turkey was up in the air over it: walking past a trap
        // on the ground is not a dodge, it is luck the trap was low.
        // The +40 lets a just-landed jump still count (a frame can be
        // 50 ms, and a falling turkey drops ~38 px in one).
        ob.counted = true;
        const clearedAbove = turkeyBox.y + turkeyBox.h <= ob.y + 40;
        if (!ob.hit && clearedAbove) nearMiss.push(ob);
      }
    }
    for (const kn of this.knives) {
      if (this._overlaps(turkeyBox, { x: kn.x - 16, y: kn.y - 6, w: 32, h: 12 })) {
        kn.counted = true;
        hit.push(kn);
      } else if (!kn.counted && kn.x + 20 < turkeyBox.x) {
        // The knife flew past without touching: close means it was close.
        kn.counted = true;
        const dy = Math.abs(kn.y - (turkeyBox.y + turkeyBox.h / 2));
        if (dy < 110) nearMiss.push(kn);
      }
    }
    for (const pk of this.pickups) {
      if (!pk.taken && this._overlaps(turkeyBox, pk)) {
        pk.taken = true;
        got.push(pk);
      }
    }
    return { hit, got, nearMiss, hiding: this.hidingSpotAt(turkeyBox) };
  }
}
