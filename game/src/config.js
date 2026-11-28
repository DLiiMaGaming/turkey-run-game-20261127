// Gobble Dash — shared tuning and stage definitions.
// One clear job: every number the rest of the game agrees on lives here,
// so balancing the run never means hunting magic numbers across files.

export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 800;
export const GROUND_Y = 668;
export const TURKEY_X = 250;
export const ESCAPE_DISTANCE = 900; // metres to the woods; reaching it wins.
export const MAX_LIVES = 3;

export const PHYSICS = {
  gravity: 2300,
  jumpVelocity: -800,
  baseSpeed: 250, // px/s at the farm gate; the run gets faster with distance
  sprintMultiplier: 1.55,
  staminaMax: 120,
  staminaDrain: 30, // per second of sprinting: a full bar is four seconds
  staminaRegen: 26, // per second while not sprinting
  slideTime: 0.55, // seconds a duck/slide lasts
  invulnerableTime: 1.3, // seconds after a hazard hit
  knockbackSpeed: 120, // px/s lost right after a hit
};

export const SCORE = {
  perMetre: 1,
  corn: 50,
  pie: 100,
  gravy: 150,
  goldenFeather: 250,
  nearMiss: 25, // a clean dodge past a hazard or a knife: skill pays
  comboWindow: 3.0, // seconds; pickups inside it double the next one
  escapeBonus: 500,
};

// The run crosses three places, each harder than the last:
// farmyard (open, fences and traps) -> barn (low beams, hay to hide in)
// -> kitchen (the oven, rolling pins, the carving knife's home turf).
export const STAGES = [
  {
    name: 'FARMYARD',
    from: 0,
    to: 300,
    skyTop: '#f7b267',
    skyBottom: '#f4845f',
    ground: '#8a5a2b',
    grass: '#7fb069',
    speedBonus: 0,
    hazardGap: 340, // px between hazard spawns (shrinks with distance)
    farmerAggression: 0.9, // multiplier on chase speed and spotting
    label: 'Stage 1 — The Farmyard',
    bannerSub: 'Outrun Farmer Bram — the chase begins!',
  },
  {
    name: 'BARN',
    from: 300,
    to: 600,
    skyTop: '#6b4226',
    skyBottom: '#3d2b1f',
    ground: '#5d4030',
    grass: '#c9a227',
    speedBonus: 45,
    hazardGap: 290,
    farmerAggression: 1.15,
    label: 'Stage 2 — The Barn',
    bannerSub: 'Low beams — slide! The farmer runs faster now.',
  },
  {
    name: 'KITCHEN',
    from: 600,
    to: 900,
    skyTop: '#e8b4b8',
    skyBottom: '#d98e8e',
    ground: '#7a4a3a',
    grass: '#e07a5f',
    speedBonus: 90,
    hazardGap: 245,
    farmerAggression: 1.4,
    label: 'Stage 3 — The Kitchen',
    bannerSub: 'The oven is hot — mind the flame jets!',
  },
];

export function stageAt(distance) {
  for (const stage of STAGES) {
    if (distance < stage.to) return stage;
  }
  return STAGES[STAGES.length - 1];
}

// Palette for the turkey, the farmer and the HUD. One autumn set, used
// everywhere, so the whole game reads as one scene at a glance.
export const PALETTE = {
  turkeyBody: '#6b4423',
  turkeyWing: '#4e3018',
  turkeyHead: '#8d5a2b',
  turkeyWattle: '#c0392b',
  turkeyBeak: '#f39c12',
  tailA: '#b5651d',
  tailB: '#8e44ad',
  tailC: '#d4a017',
  farmerShirt: '#2e86ab',
  farmerOveralls: '#3d5a80',
  farmerSkin: '#f1c27d',
  farmerHat: '#d9a441',
  knife: '#dfe6e9',
  hudPanel: 'rgba(40, 20, 8, 0.72)',
  hudText: '#ffe9b0',
  danger: '#e74c3c',
  safe: '#7fb069',
};
