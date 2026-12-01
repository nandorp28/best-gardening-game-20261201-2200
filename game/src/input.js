// input.js — mouse and keyboard for the garden.
// Clicks hit-test plots, tool buttons, seed-shop buy buttons and the
// End Day button. Keys 1-6 pick tools, Space / Enter ends the day.

import { plotAt, endDayButtonRect, shopBuyRect, toolButtonRect } from './render.js';
import { toolForKey } from './tools.js';
import { CROPS, CROP_ORDER } from './crops.js';

function inside(x, y, r) {
  return r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function bindInput(canvas, state, actions) {
  canvas.addEventListener('mousemove', (event) => {
    const pos = canvasPos(canvas, event);
    state.mouse = pos;
    const hit = plotAt(pos.x, pos.y);
    state.hoverPlot = hit ? state.plots[hit.index] : null;
  });

  canvas.addEventListener('mouseleave', () => {
    state.mouse = null;
    state.hoverPlot = null;
  });

  canvas.addEventListener('click', (event) => {
    const pos = canvasPos(canvas, event);
    handleClick(state, actions, pos.x, pos.y);
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const tool = toolForKey(event.key);
    if (tool) {
      actions.selectTool(tool);
      return;
    }
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      actions.endDay();
    }
  });
}

function canvasPos(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 800,
  };
}

export function handleClick(state, actions, x, y) {
  if (inside(x, y, endDayButtonRect())) {
    actions.endDay();
    return;
  }
  for (const id of CROP_ORDER) {
    if (inside(x, y, shopBuyRect(id))) {
      actions.buySeed(id);
      return;
    }
  }
  const tools = [...CROP_ORDER, 'can', 'hand'];
  for (const t of tools) {
    if (inside(x, y, toolButtonRect(t))) {
      actions.selectTool(t);
      return;
    }
  }
  const hit = plotAt(x, y);
  if (hit) {
    actions.useToolOnPlot(hit.index);
  }
}
