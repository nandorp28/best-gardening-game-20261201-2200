// render.js — every pixel of Sunpetal Acres, drawn in code on one canvas.
// Layout (1280x800): header bar, season calendar strip, left tool + seed
// shop panel, the garden beds as the hero in the middle, right harvest +
// season-bonus panel, and a message log along the bottom.

import { CROPS, CROP_ORDER, growthStage, stageName } from './crops.js';
import { seasonOf, dayInSeason, SEASON_LENGTH, seasonBonusMultiplier, nextSeasonName, SEASONS, seasonIndexOf } from './seasons.js';
import { soilLabel, soilFillColor, moistureBarColor } from './soil.js';
import { toolName, toolHint, toolKey, TOOL_CAN, TOOL_HAND } from './tools.js';
import { totalHarvest } from './inventory.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;

// Garden grid: 4 columns x 3 rows of beds.
export const PLOT_W = 196;
export const PLOT_H = 168;
export const PLOT_GAP = 14;
export const GARDEN_X = 232;
export const GARDEN_Y = 122;

export function plotRect(col, row) {
  return {
    x: GARDEN_X + col * (PLOT_W + PLOT_GAP),
    y: GARDEN_Y + row * (PLOT_H + PLOT_GAP),
    w: PLOT_W,
    h: PLOT_H,
  };
}

export function plotAt(x, y) {
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      const r = plotRect(col, row);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        return { index: row * 4 + col, col, row, rect: r };
      }
    }
  }
  return null;
}

// Buttons the input layer hit-tests: End Day, and the seed-shop buy buttons.
export function endDayButtonRect() {
  return { x: 1108, y: 10, w: 158, h: 40 };
}

export function shopBuyRect(cropId) {
  const i = CROP_ORDER.indexOf(cropId);
  return { x: 158, y: 396 + i * 62, w: 44, h: 30 };
}

export function toolButtonRect(tool) {
  const order = ['carrot', 'tomato', 'sunflower', 'pumpkin', TOOL_CAN, TOOL_HAND];
  const i = order.indexOf(tool);
  if (i < 0) return null;
  if (i < 4) return { x: 14, y: 396 + i * 62, w: 140, h: 52 };
  return { x: 14, y: 156 + (i - 4) * 56, w: 188, h: 48 };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight = 'bold', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Trebuchet MS, Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// ---------------------------------------------------------------- crops

// Draw one plant at a growth stage, rooted at (x, y) on the soil line.
// Each species keeps its own silhouette at every stage so it is
// recognisable even when small: carrot = orange root + feathery top,
// tomato = vine with red rounds, sunflower = tall stem + yellow face,
// pumpkin = low vine with a big ribbed fruit.
export function drawCrop(ctx, crop, stage, x, y, s) {
  const L = crop.leaf;
  const Ld = crop.leafDark;
  if (stage === 0) {
    // Seed: three tiny dots in a row on the soil.
    circle(ctx, x - 8 * s, y, 2.5 * s, crop.darkColor);
    circle(ctx, x, y, 2.5 * s, crop.darkColor);
    circle(ctx, x + 8 * s, y, 2.5 * s, crop.darkColor);
    return;
  }
  if (stage === 1) {
    // Sprout: two fresh leaves.
    ctx.strokeStyle = L;
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x - 9 * s, y - 12 * s, x - 13 * s, y - 18 * s);
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 9 * s, y - 12 * s, x + 13 * s, y - 18 * s);
    ctx.stroke();
    ellipse(ctx, x - 12 * s, y - 18 * s, 5 * s, 3 * s, L);
    ellipse(ctx, x + 12 * s, y - 18 * s, 5 * s, 3 * s, L);
    return;
  }
  if (crop.id === 'carrot') {
    if (stage === 2) {
      drawLeafTuft(ctx, x, y, s, L, Ld, 16);
    } else if (stage === 3) {
      drawLeafTuft(ctx, x, y, s, L, Ld, 24);
      ellipse(ctx, x, y - 2 * s, 9 * s, 5 * s, crop.color);
    } else {
      drawLeafTuft(ctx, x, y, s, L, Ld, 30);
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.moveTo(x - 12 * s, y - 4 * s);
      ctx.quadraticCurveTo(x - 13 * s, y + 12 * s, x, y + 20 * s);
      ctx.quadraticCurveTo(x + 13 * s, y + 12 * s, x + 12 * s, y - 4 * s);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = crop.darkColor;
      ctx.lineWidth = 1.5 * s;
      ctx.beginPath();
      ctx.moveTo(x - 6 * s, y + 6 * s);
      ctx.lineTo(x + 6 * s, y + 6 * s);
      ctx.moveTo(x - 5 * s, y + 13 * s);
      ctx.lineTo(x + 5 * s, y + 13 * s);
      ctx.stroke();
    }
    return;
  }
  if (crop.id === 'tomato') {
    ctx.strokeStyle = crop.leafDark;
    ctx.lineWidth = 4 * s;
    const h = stage === 2 ? 26 : stage === 3 ? 38 : 46;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x - 6 * s, y - h * 0.6 * s, x + 2 * s, y - h * s);
    ctx.stroke();
    ellipse(ctx, x - 8 * s, y - h * 0.5 * s, 8 * s, 4 * s, L);
    ellipse(ctx, x + 9 * s, y - h * 0.75 * s, 8 * s, 4 * s, L);
    if (stage === 2) {
      circle(ctx, x - 6 * s, y - 10 * s, 4 * s, '#7fae5a');
      circle(ctx, x + 8 * s, y - 16 * s, 4 * s, '#7fae5a');
    } else if (stage === 3) {
      circle(ctx, x - 8 * s, y - 12 * s, 6 * s, '#c94f43');
      circle(ctx, x + 9 * s, y - 20 * s, 6 * s, '#c94f43');
    } else {
      circle(ctx, x - 11 * s, y - 10 * s, 9 * s, crop.color);
      circle(ctx, x + 11 * s, y - 18 * s, 9 * s, crop.color);
      circle(ctx, x, y - 28 * s, 9 * s, crop.color);
      circle(ctx, x - 8 * s, y - 12 * s, 2.5 * s, '#ffb3ab');
      circle(ctx, x + 14 * s, y - 20 * s, 2.5 * s, '#ffb3ab');
    }
    return;
  }
  if (crop.id === 'sunflower') {
    ctx.strokeStyle = crop.leafDark;
    ctx.lineWidth = 4 * s;
    const h = stage === 2 ? 30 : stage === 3 ? 52 : 66;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - h * s);
    ctx.stroke();
    ellipse(ctx, x - 10 * s, y - h * 0.45 * s, 10 * s, 4 * s, L);
    ellipse(ctx, x + 10 * s, y - h * 0.65 * s, 10 * s, 4 * s, L);
    if (stage === 2) {
      ellipse(ctx, x, y - h * s, 6 * s, 5 * s, '#7fae5a');
    } else {
      const r = stage === 3 ? 11 : 16;
      const fy = y - h * s;
      for (let p = 0; p < 10; p++) {
        const a = (p / 10) * Math.PI * 2;
        ellipse(ctx, x + Math.cos(a) * (r + 5) * s, fy + Math.sin(a) * (r + 5) * s, 5 * s, 3 * s, crop.color);
      }
      circle(ctx, x, fy, r * s, '#8a5a1d');
      ctx.fillStyle = '#5d3a10';
      for (let p = 0; p < 6; p++) {
        const a = (p / 6) * Math.PI * 2 + 0.4;
        circle(ctx, x + Math.cos(a) * r * 0.45 * s, fy + Math.sin(a) * r * 0.45 * s, 1.6 * s, '#5d3a10');
      }
    }
    return;
  }
  // pumpkin
  ctx.strokeStyle = crop.leafDark;
  ctx.lineWidth = 4 * s;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x - 18 * s, y - 8 * s, x - 26 * s, y - 2 * s);
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 18 * s, y - 8 * s, x + 26 * s, y - 2 * s);
  ctx.stroke();
  ellipse(ctx, x - 16 * s, y - 8 * s, 9 * s, 5 * s, L);
  ellipse(ctx, x + 16 * s, y - 8 * s, 9 * s, 5 * s, L);
  if (stage === 2) {
    circle(ctx, x, y - 4 * s, 4 * s, '#7fae5a');
  } else if (stage === 3) {
    ellipse(ctx, x, y - 2 * s, 13 * s, 10 * s, '#e8a34d');
    ctx.strokeStyle = crop.darkColor;
    ctx.lineWidth = 1.5 * s;
    ctx.beginPath();
    ctx.moveTo(x, y - 11 * s);
    ctx.lineTo(x, y + 7 * s);
    ctx.stroke();
  } else {
    ellipse(ctx, x, y - 2 * s, 22 * s, 17 * s, crop.color);
    ctx.strokeStyle = crop.darkColor;
    ctx.lineWidth = 2 * s;
    for (const off of [-11, 0, 11]) {
      ctx.beginPath();
      ctx.moveTo(x + off * s, y - 18 * s);
      ctx.quadraticCurveTo(x + off * 1.3 * s, y - 2 * s, x + off * s, y + 14 * s);
      ctx.stroke();
    }
    ctx.strokeStyle = crop.leafDark;
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(x, y - 18 * s);
    ctx.quadraticCurveTo(x + 4 * s, y - 26 * s, x + 10 * s, y - 26 * s);
    ctx.stroke();
  }
}

function drawLeafTuft(ctx, x, y, s, L, Ld, h) {
  ctx.strokeStyle = Ld;
  ctx.lineWidth = 3 * s;
  for (const [dx, dy] of [[-10, -h], [-3, -h - 6], [4, -h - 4], [11, -h + 2]]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + dx * 0.5 * s, y + dy * 0.6 * s, x + dx * s, y + dy * s);
    ctx.stroke();
  }
  ellipse(ctx, x - 10 * s, y - h * s, 6 * s, 3 * s, L);
  ellipse(ctx, x + 10 * s, y - h * s + 2 * s, 6 * s, 3 * s, L);
  ellipse(ctx, x, y - (h + 5) * s, 6 * s, 3 * s, L);
}

// ---------------------------------------------------------------- tools

export function drawWateringCan(ctx, x, y, s, tilt = -0.25) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.fillStyle = '#3f7fb8';
  roundRect(ctx, -14 * s, -10 * s, 26 * s, 20 * s, 4 * s);
  ctx.fill();
  ctx.fillStyle = '#2c5f8f';
  roundRect(ctx, -14 * s, -10 * s, 26 * s, 6 * s, 3 * s);
  ctx.fill();
  ctx.strokeStyle = '#2c5f8f';
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.moveTo(12 * s, -6 * s);
  ctx.lineTo(26 * s, 2 * s);
  ctx.stroke();
  circle(ctx, 28 * s, 4 * s, 4 * s, '#2c5f8f');
  ctx.beginPath();
  ctx.moveTo(-14 * s, -8 * s);
  ctx.quadraticCurveTo(-26 * s, -8 * s, -24 * s, 4 * s);
  ctx.stroke();
  ctx.fillStyle = '#7fc4f0';
  circle(ctx, 31 * s, 8 * s, 2 * s, '#7fc4f0');
  circle(ctx, 34 * s, 12 * s, 1.6 * s, '#7fc4f0');
  ctx.restore();
}

function drawHand(ctx, x, y, s) {
  ctx.fillStyle = '#f2c79b';
  ellipse(ctx, x, y, 11 * s, 9 * s, '#f2c79b');
  ctx.fillStyle = '#e8b083';
  for (let f = 0; f < 4; f++) {
    roundRect(ctx, x - 9 * s + f * 5 * s, y - 14 * s, 4 * s, 8 * s, 2 * s);
    ctx.fill();
  }
}

// The gardener stands at the edge of the hovered plot, holding the tool.
function drawGardener(ctx, x, y, s, tool, cropId) {
  // straw hat
  ellipse(ctx, x, y - 52 * s, 20 * s, 6 * s, '#e8c85a');
  circle(ctx, x, y - 56 * s, 10 * s, '#e8c85a');
  ctx.fillStyle = '#7a9e4d';
  ctx.fillRect(x - 10 * s, y - 58 * s, 20 * s, 3 * s);
  // face + body
  circle(ctx, x, y - 42 * s, 9 * s, '#f2c79b');
  ctx.fillStyle = '#5a8a3c';
  roundRect(ctx, x - 11 * s, y - 34 * s, 22 * s, 24 * s, 6 * s);
  ctx.fill();
  ctx.fillStyle = '#7a5a34';
  ctx.fillRect(x - 10 * s, y - 12 * s, 8 * s, 12 * s);
  ctx.fillRect(x + 2 * s, y - 12 * s, 8 * s, 12 * s);
  // arm + held tool
  const hx = x + 16 * s;
  const hy = y - 24 * s;
  ctx.strokeStyle = '#f2c79b';
  ctx.lineWidth = 5 * s;
  ctx.beginPath();
  ctx.moveTo(x + 8 * s, y - 28 * s);
  ctx.lineTo(hx, hy);
  ctx.stroke();
  if (tool === TOOL_CAN) drawWateringCan(ctx, hx + 12 * s, hy + 2 * s, s * 0.9);
  else if (tool === TOOL_HAND) drawHand(ctx, hx + 8 * s, hy, s);
  else if (cropId) {
    const crop = CROPS[cropId];
    circle(ctx, hx + 6 * s, hy - 2 * s, 5 * s, crop.darkColor);
    circle(ctx, hx + 14 * s, hy + 2 * s, 5 * s, crop.darkColor);
    text(ctx, 'seeds', hx + 22 * s, hy + 5 * s, 10 * s, '#fff');
  }
}

// ---------------------------------------------------------------- frame

export function drawGame(ctx, state) {
  const { inventory, day, tool, plots, log, mouse, demoCursor } = state;
  const season = seasonOf(day);
  const bonusCrop = CROPS[season.bonus];
  const cursor = demoCursor || mouse;

  // sky + grass
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#8fc96a';
  ctx.fillRect(0, 104, VIEW_W, VIEW_H - 104);
  ctx.fillStyle = '#7cb85a';
  for (let i = 0; i < 40; i++) {
    const gx = (i * 137) % VIEW_W;
    const gy = 120 + ((i * 89) % 560);
    ctx.fillRect(gx, gy, 3, 6);
  }

  drawHeader(ctx, state, season);
  drawCalendarStrip(ctx, state, season);
  drawToolPanel(ctx, state);
  drawGarden(ctx, state);
  drawRightPanel(ctx, state, season, bonusCrop);
  drawLogBar(ctx, state);
  drawGardenerAtCursor(ctx, state, cursor);
  drawCursorTool(ctx, state, cursor);
}

function drawHeader(ctx, state, season) {
  const { inventory, day, tool } = state;
  ctx.fillStyle = '#2e5d23';
  ctx.fillRect(0, 0, VIEW_W, 56);
  ctx.fillStyle = '#3a7030';
  ctx.fillRect(0, 52, VIEW_W, 4);
  // sunflower mark + title
  drawCrop(ctx, CROPS.sunflower, 4, 34, 44, 0.45);
  text(ctx, 'SUNPETAL ACRES', 56, 37, 26, '#ffe9a8');
  text(ctx, 'a little garden game', 322, 37, 13, '#cfe8b8', 'normal');
  // coins
  circle(ctx, 500, 28, 13, '#f7c948');
  circle(ctx, 500, 28, 8, '#e0a92e');
  text(ctx, `${inventory.coins}`, 520, 36, 24, '#ffffff');
  text(ctx, 'coins', 520 + String(inventory.coins).length * 14, 36, 13, '#cfe8b8', 'normal');
  // day + season
  text(ctx, `Day ${day}  ·  ${season.name}`, 660, 36, 22, '#ffffff', 'bold', 'left');
  text(ctx, `Season bonus: ${CROPS[season.bonus].name} x2`, 660, 52, 12, season.color, 'normal');
  // tool in hand
  roundRect(ctx, 880, 8, 200, 40, 8);
  ctx.fillStyle = '#1e4a17';
  ctx.fill();
  ctx.strokeStyle = '#7ec850';
  ctx.lineWidth = 2;
  ctx.stroke();
  if (state.tool === TOOL_CAN) drawWateringCan(ctx, 906, 30, 0.8);
  else if (state.tool === TOOL_HAND) drawHand(ctx, 906, 28, 0.8);
  else drawCrop(ctx, CROPS[state.tool], 1, 906, 40, 0.8);
  text(ctx, 'IN HAND:', 928, 24, 11, '#9ed184');
  text(ctx, toolName(tool), 928, 41, 15, '#ffffff');
  // End Day button
  const b = endDayButtonRect();
  roundRect(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.fillStyle = '#f2b234';
  ctx.fill();
  ctx.strokeStyle = '#c98f1b';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'END DAY  »', b.x + b.w / 2, b.y + 27, 18, '#5d3a10', 'bold', 'center');
}

function drawCalendarStrip(ctx, state, season) {
  const day = state.day;
  const current = dayInSeason(day);
  ctx.fillStyle = 'rgba(46, 93, 35, 0.92)';
  roundRect(ctx, 14, 64, 1252, 40, 10);
  ctx.fill();
  text(ctx, `${season.name.toUpperCase()} CALENDAR`, 30, 90, 14, '#ffe9a8');
  const cellW = 34;
  const startX = 230;
  for (let d = 1; d <= SEASON_LENGTH; d++) {
    const x = startX + (d - 1) * (cellW + 8);
    const isToday = d === current;
    const isPast = d < current;
    roundRect(ctx, x, 70, cellW, 28, 6);
    ctx.fillStyle = isToday ? '#f7c948' : isPast ? '#4a7a3c' : '#2e5d23';
    ctx.fill();
    ctx.strokeStyle = isToday ? '#fff' : '#7ec850';
    ctx.lineWidth = isToday ? 2.5 : 1;
    ctx.stroke();
    text(ctx, String(d), x + cellW / 2, 90, 14, isToday ? '#5d3a10' : '#eaf6df', 'bold', 'center');
  }
  const infoX = startX + SEASON_LENGTH * (cellW + 8) + 16;
  text(ctx, `Day ${current} of ${SEASON_LENGTH}  ·  ${SEASON_LENGTH - current} day${SEASON_LENGTH - current === 1 ? '' : 's'} left`, infoX, 90, 15, '#ffffff');
  const nextSeason = SEASONS[(seasonIndexOf(day) + 1) % SEASONS.length];
  text(ctx, `Next: ${nextSeason.name} — ${CROPS[nextSeason.bonus].name} sells x2`, infoX + 330, 90, 13, nextSeason.color);
}

function drawToolPanel(ctx, state) {
  const { inventory, tool } = state;
  ctx.fillStyle = 'rgba(255, 251, 235, 0.96)';
  roundRect(ctx, 8, 112, 204, 596, 12);
  ctx.fill();
  ctx.strokeStyle = '#c9b98a';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, 'TOOLS', 20, 138, 15, '#5d3a10');
  // can + hand buttons
  for (const t of [TOOL_CAN, TOOL_HAND]) {
    const r = toolButtonRect(t);
    const selected = tool === t;
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fillStyle = selected ? '#f7c948' : '#f0e6c8';
    ctx.fill();
    ctx.strokeStyle = selected ? '#c98f1b' : '#c9b98a';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.stroke();
    if (t === TOOL_CAN) drawWateringCan(ctx, r.x + 26, r.y + 26, 0.85);
    else drawHand(ctx, r.x + 26, r.y + 24, 0.85);
    text(ctx, toolName(t), r.x + 48, r.y + 21, 14, '#3a2a10');
    text(ctx, `key ${toolKey(t)}`, r.x + 48, r.y + 38, 11, '#8a7a55', 'normal');
  }
  text(ctx, 'SEEDS — click to plant', 20, 292, 13, '#5d3a10');
  text(ctx, 'BUY more with the + button', 20, 308, 11, '#8a7a55', 'normal');
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const r = toolButtonRect(id);
    const selected = tool === id;
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fillStyle = selected ? '#ffe9a8' : '#fbf6e3';
    ctx.fill();
    ctx.strokeStyle = selected ? '#c98f1b' : '#d8cba0';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.stroke();
    drawCrop(ctx, crop, 4, r.x + 26, r.y + 40, 0.5);
    text(ctx, crop.name, r.x + 48, r.y + 20, 14, '#3a2a10');
    text(ctx, `${crop.seedCost}c  ·  own ${inventory.seeds[id]}`, r.x + 48, r.y + 38, 11, '#8a7a55', 'normal');
    text(ctx, `key ${toolKey(id)}`, r.x + 48, r.y + 50, 10, '#b0a67e', 'normal');
    const buy = shopBuyRect(id);
    roundRect(ctx, buy.x, buy.y, buy.w, buy.h, 6);
    ctx.fillStyle = inventory.coins >= crop.seedCost ? '#5a8a3c' : '#b0a67e';
    ctx.fill();
    text(ctx, '+ BUY', buy.x + buy.w / 2, buy.y + 20, 12, '#fff', 'bold', 'center');
  }
  text(ctx, 'HOW TO PLAY', 20, 656, 13, '#5d3a10');
  const tips = [
    '1-4 pick seeds, 5 can, 6 hand',
    'Water daily — dry soil grows slow.',
    'Season crop sells x2 — plant it!',
  ];
  tips.forEach((t, i) => text(ctx, t, 20, 674 + i * 14, 11, '#6a5a35', 'normal'));
}

function drawGarden(ctx, state) {
  const { plots, day } = state;
  // garden fence backdrop
  roundRect(ctx, GARDEN_X - 12, GARDEN_Y - 12, 4 * PLOT_W + 3 * PLOT_GAP + 24, 3 * PLOT_H + 2 * PLOT_GAP + 24, 14);
  ctx.fillStyle = 'rgba(46, 93, 35, 0.35)';
  ctx.fill();
  plots.forEach((plot, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const r = plotRect(col, row);
    drawPlot(ctx, plot, r, day, state);
  });
}

function drawPlot(ctx, plot, r, day, state) {
  const hovered = state.hoverPlot === plot;
  roundRect(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fillStyle = soilFillColor(plot.moisture);
  ctx.fill();
  ctx.strokeStyle = hovered ? '#ffe9a8' : '#5d3a10';
  ctx.lineWidth = hovered ? 3 : 2;
  ctx.stroke();
  // soil furrows
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let f = 1; f <= 3; f++) {
    ctx.beginPath();
    ctx.moveTo(r.x + 12, r.y + (r.h / 4) * f);
    ctx.lineTo(r.x + r.w - 12, r.y + (r.h / 4) * f);
    ctx.stroke();
  }
  const cx = r.x + r.w / 2;
  const soilLine = r.y + r.h - 52;
  if (plot.crop) {
    const crop = CROPS[plot.crop];
    const stage = growthStage(crop, plot.growth);
    const ready = stage === 4;
    if (ready) {
      // golden glow on ready crops (no extra label — the stage line below says Ready!)
      ctx.save();
      ctx.globalAlpha = 0.35 + 0.1 * Math.sin(Date.now() / 300);
      circle(ctx, cx, soilLine - 20, 44, '#ffe9a8');
      ctx.restore();
    }
    drawCrop(ctx, crop, stage, cx, soilLine, 1.15);
    text(ctx, crop.name, cx, r.y + 22, 14, '#fff', 'bold', 'center');
    if (ready) {
      const mult = seasonBonusMultiplier(plot.crop, day);
      text(ctx, `Ready! · sells ${crop.sell * mult}c${mult === 2 ? '  x2 SEASON!' : ''}`, cx, r.y + 40, 12, '#ffe9a8', 'bold', 'center');
    } else {
      text(ctx, stageName(crop, plot.growth), cx, r.y + 40, 11, '#ffe9a8', 'normal', 'center');
    }
  } else {
    text(ctx, 'empty bed', cx, r.y + 30, 13, 'rgba(255,255,255,0.75)', 'normal', 'center');
    text(ctx, 'plant a seed here', cx, r.y + 48, 11, 'rgba(255,255,255,0.55)', 'normal', 'center');
  }
  // moisture bar
  const barX = r.x + 14;
  const barY = r.y + r.h - 22;
  const barW = r.w - 28;
  roundRect(ctx, barX, barY, barW, 10, 5);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fill();
  roundRect(ctx, barX, barY, barW * (plot.moisture / 100), 10, 5);
  ctx.fillStyle = moistureBarColor(plot.moisture);
  ctx.fill();
  text(ctx, `water ${Math.round(plot.moisture)}% · ${soilLabel(plot.moisture)}`, barX, barY - 4, 11, '#fff', 'normal');
}

function drawRightPanel(ctx, state, season, bonusCrop) {
  const { inventory, day } = state;
  ctx.fillStyle = 'rgba(255, 251, 235, 0.96)';
  roundRect(ctx, 1066, 112, 206, 596, 12);
  ctx.fill();
  ctx.strokeStyle = '#c9b98a';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, 'HARVEST BASKET', 1080, 138, 15, '#5d3a10');
  let y = 162;
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    drawCrop(ctx, crop, 4, 1100, y + 8, 0.42);
    text(ctx, crop.plural, 1122, y + 12, 13, '#3a2a10');
    text(ctx, `x ${inventory.harvest[id]}`, 1258, y + 12, 13, '#5d3a10', 'bold', 'right');
    y += 30;
  }
  text(ctx, `Total sold: ${inventory.sold}  ·  Earned: ${inventory.earned}c`, 1080, y + 12, 12, '#6a5a35', 'normal');
  const sy = y + 34;
  ctx.strokeStyle = '#d8cba0';
  ctx.beginPath();
  ctx.moveTo(1080, sy);
  ctx.lineTo(1258, sy);
  ctx.stroke();
  text(ctx, 'SEASON BONUS', 1080, sy + 26, 15, '#5d3a10');
  roundRect(ctx, 1080, sy + 36, 178, 74, 10);
  ctx.fillStyle = season.color;
  ctx.fill();
  drawCrop(ctx, bonusCrop, 4, 1112, sy + 92, 0.55);
  text(ctx, `${bonusCrop.name} sells x2`, 1136, sy + 66, 14, '#fff', 'bold');
  text(ctx, `${bonusCrop.sell * 2}c each in ${season.name}`, 1136, sy + 86, 12, '#fff', 'normal');
  text(ctx, `Ready in ${bonusCrop.days} days`, 1136, sy + 102, 11, 'rgba(255,255,255,0.9)', 'normal');
  const ty = sy + 134;
  text(ctx, 'GARDEN GOAL', 1080, ty, 15, '#5d3a10');
  const goalLines = [
    'Grow a full garden before',
    `${season.name} ends — ${7 - dayInSeason(day)} day${7 - dayInSeason(day) === 1 ? '' : 's'} left.`,
    '',
    'Pumpkins pay most but take',
    '6 days. Carrots are quick',
    'cash. Plant for the season!',
  ];
  goalLines.forEach((t, i) => text(ctx, t, 1080, ty + 20 + i * 15, 12, '#6a5a35', 'normal'));
  text(ctx, `Harvested: ${totalHarvest(inventory)} crops`, 1080, ty + 132, 12, '#5d3a10', 'bold');
}

function drawLogBar(ctx, state) {
  ctx.fillStyle = '#2e5d23';
  ctx.fillRect(0, 720, VIEW_W, 80);
  ctx.fillStyle = '#3a7030';
  ctx.fillRect(0, 720, VIEW_W, 3);
  const lines = state.log.slice(-3);
  lines.forEach((line, i) => {
    text(ctx, line, 20, 748 + i * 18, 13, i === lines.length - 1 ? '#ffe9a8' : '#cfe8b8', 'normal');
  });
  text(ctx, toolHint(state.tool), 760, 748, 13, '#9ed184', 'normal');
  text(ctx, 'Click a bed to use the tool in hand  ·  Space = End Day', 760, 770, 12, '#cfe8b8', 'normal');
}

// Gardener standing by the hovered plot (or the demo cursor), tool in hand.
function drawGardenerAtCursor(ctx, state, cursor) {
  if (!cursor) return;
  const hit = plotAt(cursor.x, cursor.y);
  if (!hit) return;
  const r = hit.rect;
  const gx = r.x + r.w - 8;
  const gy = r.y + r.h - 6;
  drawGardener(ctx, gx, gy, 0.9, state.tool, state.tool in CROPS ? state.tool : null);
}

// The tool follows the mouse so the watering can is visibly "in hand".
function drawCursorTool(ctx, state, cursor) {
  if (!cursor || state.demoCursor) {
    // In demo shots the gardener already holds the tool; still draw it
    // at the cursor so the can is unmistakable in the cover.
    if (state.demoCursor) {
      const c = state.demoCursor;
      if (state.tool === TOOL_CAN) drawWateringCan(ctx, c.x + 18, c.y - 6, 1.0);
      else if (state.tool === TOOL_HAND) drawHand(ctx, c.x + 10, c.y, 1.0);
    }
    return;
  }
  if (state.tool === TOOL_CAN) drawWateringCan(ctx, cursor.x + 16, cursor.y - 4, 1.0);
  else if (state.tool === TOOL_HAND) drawHand(ctx, cursor.x + 8, cursor.y, 1.0);
  else if (state.tool in CROPS) {
    circle(ctx, cursor.x + 8, cursor.y, 5, CROPS[state.tool].darkColor);
    circle(ctx, cursor.x + 18, cursor.y + 4, 5, CROPS[state.tool].darkColor);
  }
}
