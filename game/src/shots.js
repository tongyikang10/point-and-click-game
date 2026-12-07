// The screenshot scenes behind ?shot=start|play|end. Each one sets the real game
// state to that moment, so the frame is what a short game really looks like:
// start is the title over the fresh room, play is mid-puzzle (key and oil already
// collected, Miso mid-sentence, lamp room open), end is the win screen with the
// lamp lit. No randomness, so every seed gives the same frame.
import { ITEM_KEY, ITEM_OIL } from './game.js';

export function stageShot(name, game) {
  const st = game.state;
  if (name === 'play') {
    game.reset();
    st.flags.keyTaken = true;
    st.flags.oilTaken = true;
    st.flags.doorOpen = true;
    st.flags.catTalked = true;
    st.inventory = ['notebook', 'candle', ITEM_KEY, ITEM_OIL];
    st.moves = 4;
    game.say('Miso', 'Mrrp. The lamp has been dark an hour. The ship out there cannot see the rocks.');
    st.hint = 'The lamp room is open. Oil the great lamp, then light it.';
    return;
  }
  if (name === 'lamp') {
    // The lamp is oiled and glowing warm, one click from being lit.
    game.reset();
    st.flags.keyTaken = true;
    st.flags.oilTaken = true;
    st.flags.doorOpen = true;
    st.flags.lampOiled = true;
    st.flags.catTalked = true;
    st.inventory = ['notebook', 'candle', ITEM_KEY, ITEM_OIL];
    st.moves = 5;
    game.say('Pip', 'The wick drinks the oil. One spark and the night will have its light back.');
    st.hint = 'The lamp is oiled. Light it with your candle.';
    return;
  }
  if (name === 'end') {
    game.reset();
    st.flags.keyTaken = true;
    st.flags.oilTaken = true;
    st.flags.doorOpen = true;
    st.flags.lampOiled = true;
    st.flags.catTalked = true;
    st.inventory = ['notebook', 'candle', ITEM_KEY, ITEM_OIL];
    st.moves = 6;
    st.won = true;
    st.screen = 'win';
    game.say('Pip', 'Light! The beam sweeps the sea — and out there, the ship turns away from the rocks.');
    st.hint = 'You did it, Pip. The Last Light shines again.';
    return;
  }
  // start (and any other name): the title over the untouched room.
  st.screen = 'title';
  st.dialogue = null;
}
