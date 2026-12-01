// game.js — the state of Sunpetal Acres and the day loop.
// Plant, water, harvest; end the day and growth, moisture and the season
// all move on. Demo states (?shot=cover|planting|harvest) seed fixed
// gardens so screenshots show the game at its best.

import { CROPS, isReady } from './crops.js';
import { makePlot, waterPlot, drySoilOvernight, growthForDay } from './soil.js';
import { seasonOf, dayInSeason, SEASON_LENGTH } from './seasons.js';
import { makeInventory, buySeed, spendSeed, sellHarvest } from './inventory.js';
import { TOOL_CAN, TOOL_HAND, toolName } from './tools.js';

export function createGame(shot) {
  const state = {
    day: 1,
    plots: Array.from({ length: 12 }, () => makePlot()),
    inventory: makeInventory(),
    tool: TOOL_CAN,
    log: ['Welcome to Sunpetal Acres! Plant seeds, water them, harvest when READY.'],
    mouse: null,
    hoverPlot: null,
    demoCursor: null,
  };
  if (shot === 'cover') seedCoverState(state);
  else if (shot === 'planting') seedPlantingState(state);
  else if (shot === 'harvest') seedHarvestState(state);
  return state;
}

function setPlot(state, index, cropId, growth, moisture) {
  const plot = state.plots[index];
  plot.crop = cropId;
  plot.growth = growth;
  plot.moisture = moisture;
}

// The cover: a rich mid-game Summer garden — crops at every stage,
// the watering can in hand over a thirsty bed, full baskets, calendar
// on Day 5 of Summer with the tomato bonus live.
function seedCoverState(state) {
  state.day = 12; // Summer, day 5 of 7
  state.tool = TOOL_CAN;
  state.inventory.coins = 342;
  state.inventory.seeds = { carrot: 4, tomato: 3, sunflower: 2, pumpkin: 1 };
  state.inventory.harvest = { carrot: 6, tomato: 5, sunflower: 2, pumpkin: 1 };
  state.inventory.earned = 214;
  state.inventory.sold = 14;
  // Row 1: carrot sprout, tomato growing, sunflower mature, pumpkin ready
  setPlot(state, 0, 'carrot', 0.6, 82);
  setPlot(state, 1, 'tomato', 1.4, 64);
  setPlot(state, 2, 'sunflower', 3.1, 55);
  setPlot(state, 3, 'pumpkin', 6.0, 48);
  // Row 2: tomato ready (season bonus!), carrot mature, pumpkin growing, sunflower sprout
  setPlot(state, 4, 'tomato', 3.0, 71);
  setPlot(state, 5, 'carrot', 1.6, 38);
  setPlot(state, 6, 'pumpkin', 2.4, 66);
  setPlot(state, 7, 'sunflower', 0.8, 90);
  // Row 3: one empty bed (thirsty, waiting for the can), carrot seed, tomato mature, pumpkin seed
  setPlot(state, 8, null, 0, 12);
  setPlot(state, 9, 'carrot', 0.1, 44);
  setPlot(state, 10, 'tomato', 2.2, 58);
  setPlot(state, 11, 'pumpkin', 0.2, 40);
  // Cursor + gardener over the thirsty empty bed, can in hand.
  state.demoCursor = { x: 560, y: 560 };
  state.log = [
    'Day 12 — Summer sun! Tomatoes sell x2 all season.',
    'Pumpkin in bed 4 is READY — harvest it for 55c!',
    'Bed 9 is parched — water it before the day ends.',
  ];
}

// Early game: Day 1 of Spring, first seeds just planted.
function seedPlantingState(state) {
  state.day = 1;
  state.tool = 'carrot';
  state.inventory.coins = 48;
  state.inventory.seeds = { carrot: 4, tomato: 2, sunflower: 1, pumpkin: 0 };
  setPlot(state, 0, 'carrot', 0.1, 78);
  setPlot(state, 1, 'carrot', 0.0, 78);
  setPlot(state, 4, 'tomato', 0.0, 70);
  state.demoCursor = { x: 750, y: 200 };
  state.log = [
    'Day 1 — Spring! Carrots sell x2 this season.',
    'Planted 2 carrot seeds and 1 tomato. Water them!',
    'Pick a seed (keys 1-4), click an empty bed to plant.',
  ];
}

// Harvest time: Day 19, Autumn — beds full of ready pumpkins and more.
function seedHarvestState(state) {
  state.day = 19; // Autumn, day 5 of 7
  state.tool = TOOL_HAND;
  state.inventory.coins = 486;
  state.inventory.seeds = { carrot: 2, tomato: 1, sunflower: 3, pumpkin: 2 };
  state.inventory.harvest = { carrot: 11, tomato: 8, sunflower: 5, pumpkin: 3 };
  state.inventory.earned = 512;
  state.inventory.sold = 27;
  setPlot(state, 0, 'pumpkin', 6.0, 30);
  setPlot(state, 1, 'pumpkin', 6.0, 28);
  setPlot(state, 2, 'sunflower', 4.0, 34);
  setPlot(state, 3, 'tomato', 3.0, 40);
  setPlot(state, 4, 'pumpkin', 6.0, 22);
  setPlot(state, 5, 'sunflower', 4.0, 30);
  setPlot(state, 6, 'tomato', 3.0, 44);
  setPlot(state, 7, 'carrot', 2.0, 36);
  setPlot(state, 8, 'pumpkin', 5.2, 52);
  setPlot(state, 9, 'sunflower', 2.6, 60);
  setPlot(state, 10, 'tomato', 1.8, 48);
  setPlot(state, 11, 'carrot', 1.2, 55);
  state.demoCursor = { x: 420, y: 260 };
  state.log = [
    'Day 19 — Autumn harvest! Pumpkins sell x2 this season.',
    'Four pumpkins READY — 110c each with the season bonus!',
    'Harvest with the hand (key 6), then plant for Winter.',
  ];
}

// ---------------------------------------------------------------- actions

export function makeActions(state) {
  return {
    selectTool(tool) {
      state.tool = tool;
      pushLog(state, `Holding: ${toolName(tool)}.`);
      beep(660, 0.05);
    },
    buySeed(cropId) {
      const result = buySeed(state.inventory, cropId);
      pushLog(state, result.why);
      if (result.ok) beep(880, 0.06);
    },
    useToolOnPlot(index) {
      const plot = state.plots[index];
      if (state.tool === TOOL_CAN) {
        const before = plot.moisture;
        waterPlot(plot);
        pushLog(state, `Watered bed ${index + 1}: ${Math.round(before)}% -> ${Math.round(plot.moisture)}% moisture.`);
        beep(520, 0.07);
        return;
      }
      if (state.tool === TOOL_HAND) {
        if (!plot.crop) {
          pushLog(state, `Bed ${index + 1} is empty — nothing to harvest.`);
          return;
        }
        const crop = CROPS[plot.crop];
        if (!isReady(crop, plot.growth)) {
          pushLog(state, `${crop.name} in bed ${index + 1} is not ready yet — ${crop.days - Math.floor(plot.growth)} day(s) to go.`);
          return;
        }
        const sale = sellHarvest(state.inventory, plot.crop, state.day);
        pushLog(state, `Harvested ${crop.name} from bed ${index + 1} — sold for ${sale.price}c${sale.multiplier === 2 ? ' (season x2!)' : ''}.`);
        plot.crop = null;
        plot.growth = 0;
        beep(990, 0.09);
        return;
      }
      // A seed tool: plant it.
      const cropId = state.tool;
      const crop = CROPS[cropId];
      if (plot.crop) {
        pushLog(state, `Bed ${index + 1} already has ${CROPS[plot.crop].name} growing.`);
        return;
      }
      if (!spendSeed(state.inventory, cropId)) {
        pushLog(state, `No ${crop.name} seeds left — buy more in the shop!`);
        return;
      }
      plot.crop = cropId;
      plot.growth = 0;
      pushLog(state, `Planted ${crop.name} in bed ${index + 1}. Ready in ${crop.days} watered days.`);
      beep(740, 0.06);
    },
    endDay() {
      endDay(state);
    },
  };
}

// One day passes: watered crops grow, dry ones creep, soil dries out,
// and the season may turn.
export function endDay(state) {
  const seasonBefore = seasonOf(state.day);
  let grew = 0;
  let ready = 0;
  for (const plot of state.plots) {
    if (plot.crop) {
      plot.growth += growthForDay(plot);
      if (isReady(CROPS[plot.crop], plot.growth)) ready += 1;
      grew += 1;
    }
    drySoilOvernight(plot);
  }
  state.day += 1;
  const season = seasonOf(state.day);
  const turned = season.name !== seasonBefore.name;
  pushLog(
    state,
    `Day ${state.day} — ${season.name}, day ${dayInSeason(state.day)} of ${SEASON_LENGTH}.` +
      (grew ? ` ${grew} crop(s) grew, ${ready} ready.` : ' Nothing planted yet.') +
      (turned ? ` Season turned to ${season.name} — ${CROPS[season.bonus].name} now sells x2!` : ''),
  );
  beep(440, 0.1);
}

function pushLog(state, line) {
  state.log.push(line);
  if (state.log.length > 40) state.log.splice(0, state.log.length - 40);
}

// Tiny WebAudio blip, generated in code — no sound files.
let audioCtx = null;
function beep(freq, seconds) {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') void audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.frequency.value = freq;
    osc.type = 'sine';
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + seconds);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + seconds);
  } catch (err) {
    // Sound is garnish; a silent browser still plays fine.
  }
}
