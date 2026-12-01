// tools.js — the tool in the gardener's hand.
// Planting tools are the seed packets (keys 1-4), then the watering can
// (key 5) and the harvest hand (key 6). The selected tool is drawn held
// by the gardener and by the cursor, and named in the HUD.

import { CROPS, CROP_ORDER } from './crops.js';

export const TOOL_CAN = 'can';
export const TOOL_HAND = 'hand';

export function isSeedTool(tool) {
  return tool in CROPS;
}

export function toolName(tool) {
  if (tool === TOOL_CAN) return 'Watering Can';
  if (tool === TOOL_HAND) return 'Harvest Hand';
  if (tool in CROPS) return `${CROPS[tool].name} Seeds`;
  return 'Tool';
}

export function toolHint(tool) {
  if (tool === TOOL_CAN) return 'Click a bed to water it (+45 moisture)';
  if (tool === TOOL_HAND) return 'Click a ready crop to harvest & sell it';
  if (tool in CROPS) return `Click an empty bed to plant ${CROPS[tool].name}`;
  return '';
}

export function toolForKey(key) {
  if (key >= '1' && key <= '4') return CROP_ORDER[Number(key) - 1];
  if (key === '5') return TOOL_CAN;
  if (key === '6') return TOOL_HAND;
  return null;
}

// Short key label shown on each tool button.
export function toolKey(tool) {
  if (tool in CROPS) return String(CROP_ORDER.indexOf(tool) + 1);
  if (tool === TOOL_CAN) return '5';
  if (tool === TOOL_HAND) return '6';
  return '';
}
