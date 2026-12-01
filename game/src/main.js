// main.js — boot Sunpetal Acres: read the ?shot= demo state, build the
// game, bind input, and paint every animation frame.

import { createGame, makeActions } from './game.js';
import { bindInput } from './input.js';
import { drawGame, VIEW_W, VIEW_H } from './render.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const state = createGame(shot);
const actions = makeActions(state);

const canvas = document.getElementById('garden');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');

bindInput(canvas, state, actions);

function frame() {
  drawGame(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
