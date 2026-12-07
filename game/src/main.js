// Boot and the one loop: pointer input is read every frame and the renderer paints
// what is there. The game moves between three screens: title, play and win.
//
// ?shot=start|play|end (with &seed=N, ignored — this game is deterministic) stages
// that scene instead of running the loop, paints it twice and sets window.__shotReady
// for a screenshot. window.__game is exposed so a test can drive the real rules.
import { createGame, HOTSPOTS, ITEMS } from './game.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const game = createGame();
const renderer = createRenderer(canvas);
window.__game = game;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

/** Scene coordinates from a pointer event (the canvas is scaled to fill the window). */
function toScene(event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / 960, rect.height / 540);
  const ox = (rect.width - 960 * scale) / 2;
  const oy = (rect.height - 540 * scale) / 2;
  return { x: (event.clientX - rect.left - ox) / scale, y: (event.clientY - rect.top - oy) / scale };
}

function hotspotAt(x, y) {
  for (const id of Object.keys(HOTSPOTS)) {
    const h = HOTSPOTS[id];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return id;
  }
  return null;
}

function inventoryAt(x, y) {
  if (y < 462 || y > 514) return null;
  const index = Math.floor((x - 150) / 86);
  if (index < 0 || index >= game.state.inventory.length) return null;
  if (x < 150 + index * 86 || x > 150 + index * 86 + 76) return null;
  return game.state.inventory[index];
}

function announce(message) {
  status.textContent = message;
}

function onPointerDown(event) {
  const { x, y } = toScene(event);
  const st = game.state;
  if (st.screen === 'title') {
    if (x > 370 && x < 590 && y > 370 && y < 418) {
      st.screen = 'play';
      game.say('Pip', 'The lamp is dark and the ship is coming. Key first — it must be in the desk.');
      announce('Playing. Find the key, then the oil, then light the lamp.');
    }
    return;
  }
  if (st.screen === 'win') {
    if (x > 370 && x < 590 && y > 330 && y < 378) {
      game.reset();
      announce('Playing again.');
    }
    return;
  }
  const item = inventoryAt(x, y);
  if (item) {
    st.selected = st.selected === item ? null : item;
    announce(st.selected ? `${ITEMS[item].name} selected. Click a hotspot to use it.` : `${ITEMS[item].name} put away.`);
    return;
  }
  const hotspot = hotspotAt(x, y);
  if (hotspot) {
    if (st.selected) game.useItemOn(st.selected, hotspot);
    else game.clickHotspot(hotspot);
    if (st.dialogue) announce(`${st.dialogue.speaker}: ${st.dialogue.text}`);
    if (st.screen === 'win') announce('You win! The light shines again.');
  }
}

function onPointerMove(event) {
  if (game.state.screen !== 'play') {
    canvas.style.cursor = 'default';
    return;
  }
  const { x, y } = toScene(event);
  canvas.style.cursor = hotspotAt(x, y) || inventoryAt(x, y) ? 'pointer' : 'default';
}

function runShot(name) {
  stageShot(name, game);
  let painted = 0;
  function paint(now) {
    renderer.draw(game.state, now);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  announce('The Last Light. Click to begin.');
  function frame(now) {
    requestAnimationFrame(frame);
    renderer.draw(game.state, now);
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
