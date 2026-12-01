// crops.js — the crop species of Sunpetal Acres: what each plant is,
// how long it takes to grow, what its seeds cost and what it sells for.
// Every species is drawn differently at every growth stage (see render.js).

export const CROPS = {
  carrot: {
    id: 'carrot',
    name: 'Carrot',
    plural: 'Carrots',
    color: '#e8722a',
    darkColor: '#b34d12',
    leaf: '#3f9e4d',
    leafDark: '#2c7a38',
    days: 2,
    seedCost: 3,
    sell: 8,
    blurb: 'Fast & cheap — ready in 2 days',
  },
  tomato: {
    id: 'tomato',
    name: 'Tomato',
    plural: 'Tomatoes',
    color: '#e23b2e',
    darkColor: '#a81f16',
    leaf: '#2f8f3a',
    leafDark: '#1f6b28',
    days: 3,
    seedCost: 6,
    sell: 18,
    blurb: 'Steady earner — ready in 3 days',
  },
  sunflower: {
    id: 'sunflower',
    name: 'Sunflower',
    plural: 'Sunflowers',
    color: '#f7c948',
    darkColor: '#c98f1b',
    leaf: '#3f9e4d',
    leafDark: '#2c7a38',
    days: 4,
    seedCost: 10,
    sell: 30,
    blurb: 'Tall & bright — ready in 4 days',
  },
  pumpkin: {
    id: 'pumpkin',
    name: 'Pumpkin',
    plural: 'Pumpkins',
    color: '#f08c1e',
    darkColor: '#b25f0a',
    leaf: '#4d8a3a',
    leafDark: '#356b28',
    days: 6,
    seedCost: 15,
    sell: 55,
    blurb: 'Slow & precious — ready in 6 days',
  },
};

// Planting order, also the keyboard order (keys 1-4).
export const CROP_ORDER = ['carrot', 'tomato', 'sunflower', 'pumpkin'];

// Growth stages: 0 seed, 1 sprout, 2 growing, 3 mature, 4 ready to harvest.
export const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Mature', 'Ready!'];
export const STAGE_COUNT = 5;

export function growthStage(crop, growthDays) {
  if (growthDays >= crop.days) return 4;
  const stage = Math.floor((growthDays / crop.days) * STAGE_COUNT);
  return Math.max(0, Math.min(4, stage));
}

export function isReady(crop, growthDays) {
  return growthDays >= crop.days;
}

export function stageName(crop, growthDays) {
  return STAGE_NAMES[growthStage(crop, growthDays)];
}
