// The Last Light — game state and point-and-click rules (no drawing, no browser in it).
// You are Pip, the lighthouse keeper's apprentice. A storm is coming, the great lamp is
// dark, and a ship is heading for the rocks. Find the brass key, unlock the lamp room,
// oil the lamp and light it with your candle. Miso the cat knows more than she lets on.
//
// The scene is 960 x 540. Hotspots are rectangles with a label; clicking one runs its
// action. Clicking an inventory item selects it; clicking a hotspot with an item selected
// tries to use that item there. The lamp also works by plain clicking when the player
// already carries what it needs, so the puzzle never dead-ends on one missed click.

export const VIEW_W = 960;
export const VIEW_H = 540;

export const ITEM_NOTEBOOK = 'notebook';
export const ITEM_CANDLE = 'candle';
export const ITEM_KEY = 'key';
export const ITEM_OIL = 'oil';

export const ITEMS = {
  [ITEM_NOTEBOOK]: { name: 'Notebook', color: '#e8d9a0', glyph: 'N' },
  [ITEM_CANDLE]: { name: 'Candle', color: '#f5e6c8', glyph: 'C' },
  [ITEM_KEY]: { name: 'Brass key', color: '#d9a441', glyph: 'K' },
  [ITEM_OIL]: { name: 'Oil can', color: '#7fa8c9', glyph: 'O' },
};

// Hotspot rectangles in scene coordinates.
export const HOTSPOTS = {
  key: { x: 96, y: 392, w: 120, h: 66, label: 'Brass key' },
  oil: { x: 742, y: 150, w: 110, h: 74, label: 'Oil can' },
  door: { x: 408, y: 150, w: 144, h: 210, label: 'Lamp-room door' },
  cat: { x: 48, y: 280, w: 150, h: 64, label: 'Miso the cat' },
  lamp: { x: 408, y: 18, w: 144, h: 96, label: 'The great lamp' },
  window: { x: 40, y: 60, w: 190, h: 150, label: 'Storm window' },
};

export function createGame() {
  const state = {
    screen: 'title', // title | play | win
    inventory: [ITEM_NOTEBOOK, ITEM_CANDLE],
    selected: null,
    flags: { keyTaken: false, oilTaken: false, doorOpen: false, lampOiled: false, catTalked: false },
    dialogue: null, // { speaker, text }
    hint: 'Click a glowing hotspot to look closer.',
    won: false,
    moves: 0,
  };

  function say(speaker, text) {
    state.dialogue = { speaker, text };
  }

  function has(item) {
    return state.inventory.includes(item);
  }

  function take(item) {
    if (!has(item)) state.inventory.push(item);
  }

  /** The one rule every click goes through. Returns nothing; state changes tell the story. */
  function clickHotspot(id) {
    if (state.screen !== 'play') return;
    state.moves += 1;
    state.selected = null;
    const f = state.flags;
    if (id === 'key') {
      if (!f.keyTaken) {
        f.keyTaken = true;
        take(ITEM_KEY);
        say('Pip', 'A brass key! This must open the lamp-room door.');
        state.hint = 'You have the key. The lamp-room door is in the middle of the wall.';
      } else say('Pip', 'The desk drawer is empty now — just old charts and a pencil.');
    } else if (id === 'oil') {
      if (!f.oilTaken) {
        f.oilTaken = true;
        take(ITEM_OIL);
        say('Pip', 'The oil can — half full. Just enough for the lamp.');
        state.hint = 'You have the oil. The great lamp is above the door.';
      } else say('Pip', 'The shelf holds only dust and a chipped mug now.');
    } else if (id === 'door') {
      if (f.doorOpen) say('Pip', 'The lamp-room door stands open. The lamp is just above it.');
      else if (has(ITEM_KEY)) {
        f.doorOpen = true;
        say('Pip', 'The key turns with a rusty click! The lamp room is open.');
        state.hint = 'The lamp room is open. Oil the great lamp, then light it.';
      } else say('Pip', 'Locked tight. The lamp-room key must be somewhere in this room.');
    } else if (id === 'cat') {
      f.catTalked = true;
      say('Miso', 'Mrrp. The lamp has been dark an hour. The ship out there cannot see the rocks.');
      state.hint = 'Miso is right — find the key, then the oil. The ship will not wait.';
    } else if (id === 'window') {
      say('Pip', 'Rain hammers the glass. Out in the dark, a ship’s lantern bobs toward the rocks.');
      state.hint = 'The storm is getting worse. Light the lamp soon.';
    } else if (id === 'lamp') {
      useLamp();
    }
  }

  /** The lamp's own logic: oil it, then light it. Plain clicks work when the player carries the right things. */
  function useLamp() {
    const f = state.flags;
    if (!f.doorOpen) {
      say('Pip', 'The great lamp is up in the lamp room, behind the locked door.');
      return;
    }
    if (!f.lampOiled) {
      if (has(ITEM_OIL)) {
        f.lampOiled = true;
        say('Pip', 'The wick drinks the oil. One spark and the night will have its light back.');
        state.hint = 'The lamp is oiled. Light it with your candle.';
      } else say('Pip', 'The lamp is dry as bone. It needs oil first — there must be a can in here.');
      return;
    }
    if (has(ITEM_CANDLE)) {
      state.won = true;
      state.screen = 'win';
      say('Pip', 'Light! The beam sweeps the sea — and out there, the ship turns away from the rocks.');
      state.hint = 'You did it, Pip. The Last Light shines again.';
    }
  }

  /** Clicking a hotspot while an inventory item is selected tries to use that item there. */
  function useItemOn(item, hotspotId) {
    if (state.screen !== 'play') return;
    state.moves += 1;
    state.selected = null;
    if (item === ITEM_KEY && hotspotId === 'door') return clickHotspot('door');
    if (item === ITEM_OIL && hotspotId === 'lamp') return clickHotspot('lamp');
    if (item === ITEM_CANDLE && hotspotId === 'lamp') return clickHotspot('lamp');
    if (item === ITEM_NOTEBOOK) {
      say('Pip', 'My notebook: “Lamp oil — shelf. Key — desk drawer. Ship — due before midnight.”');
      return;
    }
    say('Pip', `That does not work on the ${HOTSPOTS[hotspotId].label.toLowerCase()}.`);
  }

  function reset() {
    state.screen = 'play';
    state.inventory = [ITEM_NOTEBOOK, ITEM_CANDLE];
    state.selected = null;
    state.flags = { keyTaken: false, oilTaken: false, doorOpen: false, lampOiled: false, catTalked: false };
    state.dialogue = null;
    state.hint = 'Click a glowing hotspot to look closer.';
    state.won = false;
    state.moves = 0;
  }

  return { state, say, has, clickHotspot, useItemOn, reset };
}
