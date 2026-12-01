// inventory.js — coins, seed packets and the harvest basket.
// Seeds are bought in the shop; harvested crops sell at once for coins,
// doubled when the crop is the season's rewarded one.

import { CROPS } from './crops.js';
import { seasonBonusMultiplier } from './seasons.js';

export function makeInventory() {
  return {
    coins: 60,
    seeds: { carrot: 3, tomato: 2, sunflower: 1, pumpkin: 0 },
    harvest: { carrot: 0, tomato: 0, sunflower: 0, pumpkin: 0 },
    earned: 0,
    sold: 0,
  };
}

export function buySeed(inventory, cropId) {
  const crop = CROPS[cropId];
  if (!crop) return { ok: false, why: 'No such seed.' };
  if (inventory.coins < crop.seedCost) {
    return { ok: false, why: `Need ${crop.seedCost} coins for ${crop.name} seeds.` };
  }
  inventory.coins -= crop.seedCost;
  inventory.seeds[cropId] += 1;
  return { ok: true, why: `Bought 1 ${crop.name} seed for ${crop.seedCost} coins.` };
}

export function spendSeed(inventory, cropId) {
  if (inventory.seeds[cropId] <= 0) return false;
  inventory.seeds[cropId] -= 1;
  return true;
}

// Selling happens the moment a crop is harvested.
export function sellHarvest(inventory, cropId, day) {
  const crop = CROPS[cropId];
  const multiplier = seasonBonusMultiplier(cropId, day);
  const price = crop.sell * multiplier;
  inventory.harvest[cropId] += 1;
  inventory.coins += price;
  inventory.earned += price;
  inventory.sold += 1;
  return { price, multiplier };
}

export function totalSeeds(inventory) {
  return Object.values(inventory.seeds).reduce((a, b) => a + b, 0);
}

export function totalHarvest(inventory) {
  return Object.values(inventory.harvest).reduce((a, b) => a + b, 0);
}
