// The Last Light — canvas painting. One painted scene: a lighthouse keeper's cottage
// at night, rain on the window, a ship's lantern out at sea. Everything is drawn with
// canvas shapes and gradients — no image files, no network requests. Hotspots glow and
// carry labels so they look usable; the inventory strip and dialogue box are drawn at
// the bottom of the same canvas.
import { VIEW_W, VIEW_H, HOTSPOTS, ITEMS } from './game.js';

const DLG_Y = 356; // dialogue box top

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align = 'left', bold = false) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fit() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    return dpr;
  }

  function draw(state, time) {
    fit();
    const scale = Math.min(canvas.width / VIEW_W, canvas.height / VIEW_H);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, VIEW_W, VIEW_H);
    drawRoom(state, time);
    drawCharacter(state, time);
    if (state.screen === 'play') {
      drawHotspots(state, time);
      drawDialogue(state);
      drawInventory(state);
      text(ctx, state.hint, 20, 446, 15, '#cbb98a');
    } else if (state.screen === 'title') {
      drawTitle(state);
    } else if (state.screen === 'win') {
      drawWin(state);
    }
  }

  function drawRoom(state, time) {
    // Cottage walls and floor.
    ctx.fillStyle = '#5a3d24';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#6b4a2c';
    for (let y = 30; y < 452; y += 30) ctx.fillRect(0, y, VIEW_W, 2);
    ctx.fillStyle = '#3d2812';
    ctx.fillRect(0, 452, VIEW_W, 88);
    ctx.fillStyle = '#7a2e2e';
    rr(ctx, 330, 470, 300, 56, 8);
    ctx.fill();
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 2;
    ctx.strokeRect(340, 478, 280, 40);

    // Framed storm window (left): night sky, moon, sea and the ship's lantern.
    ctx.save();
    ctx.beginPath();
    ctx.rect(48, 68, 174, 134);
    ctx.clip();
    const sky = ctx.createLinearGradient(0, 68, 0, 202);
    sky.addColorStop(0, '#0a1230');
    sky.addColorStop(1, '#1d2f55');
    ctx.fillStyle = sky;
    ctx.fillRect(48, 68, 174, 134);
    ctx.fillStyle = '#e8e4c8';
    ctx.beginPath();
    ctx.arc(196, 92, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0e1a33';
    ctx.fillRect(48, 160, 174, 42);
    ctx.strokeStyle = '#2c4a72';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(48, 170 + i * 9);
      ctx.bezierCurveTo(110, 166 + i * 9, 160, 174 + i * 9, 222, 170 + i * 9);
      ctx.stroke();
    }
    const bob = Math.sin(time / 700) * 3;
    ctx.fillStyle = '#3a2c1c';
    ctx.fillRect(96, 176 + bob, 52, 10);
    ctx.fillRect(116, 166 + bob, 8, 12);
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.arc(120, 163 + bob, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 215, 106, 0.3)';
    ctx.beginPath();
    ctx.arc(120, 163 + bob, 12, 0, Math.PI * 2);
    ctx.fill();
    // Rain streaks on the glass.
    ctx.strokeStyle = 'rgba(200, 220, 255, 0.35)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 8; i += 1) {
      const rx = 56 + i * 20 + Math.sin(time / 900 + i) * 2;
      ctx.beginPath();
      ctx.moveTo(rx, 72 + (i % 3) * 10);
      ctx.lineTo(rx - 4, 100 + (i % 3) * 10);
      ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = '#2e1d0c';
    ctx.lineWidth = 8;
    ctx.strokeRect(48, 68, 174, 134);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(135, 68);
    ctx.lineTo(135, 202);
    ctx.moveTo(48, 135);
    ctx.lineTo(222, 135);
    ctx.stroke();
    text(ctx, 'the storm sea', 135, 216, 13, '#cbb98a', 'center');
  }

  // Desk (left) with the brass key, shelf (right) with the oil can, the lamp-room
  // door (centre) and the great lamp mounted above it.
  function drawFurniture(state, time) {
    // Desk.
    ctx.fillStyle = '#4a2f18';
    ctx.fillRect(80, 400, 170, 14);
    ctx.fillRect(88, 414, 12, 38);
    ctx.fillRect(230, 414, 12, 38);
    ctx.fillStyle = '#6b4a2c';
    ctx.fillRect(96, 384, 60, 16);
    ctx.fillStyle = '#d9a441';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('·', 126, 392);
    // Brass key on the desk, unless taken.
    if (!state.flags.keyTaken) {
      const pulse = 1 + Math.sin(time / 400) * 0.08;
      ctx.save();
      ctx.translate(150, 392);
      ctx.scale(pulse, pulse);
      ctx.strokeStyle = '#ffd76a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(-8, 0, 7, 0, Math.PI * 2);
      ctx.moveTo(0, 0);
      ctx.lineTo(22, 0);
      ctx.moveTo(16, 0);
      ctx.lineTo(16, 7);
      ctx.moveTo(22, 0);
      ctx.lineTo(22, 7);
      ctx.stroke();
      ctx.restore();
    }
    // Shelf with the oil can.
    ctx.fillStyle = '#4a2f18';
    ctx.fillRect(730, 224, 150, 10);
    ctx.fillStyle = '#6b4a2c';
    ctx.fillRect(736, 200, 40, 24);
    ctx.fillRect(800, 196, 26, 28);
    if (!state.flags.oilTaken) {
      const pulse = 1 + Math.sin(time / 400 + 1) * 0.08;
      ctx.save();
      ctx.translate(796, 176);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = '#7fa8c9';
      rr(ctx, -16, -14, 32, 28, 5);
      ctx.fill();
      ctx.strokeStyle = '#3d5a73';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(14, -8);
      ctx.quadraticCurveTo(28, -12, 26, 2);
      ctx.stroke();
      ctx.fillStyle = '#d9a441';
      ctx.fillRect(-4, -20, 8, 8);
      ctx.restore();
    }
    // Lamp-room door.
    ctx.fillStyle = state.flags.doorOpen ? '#1a1208' : '#3d2812';
    rr(ctx, 408, 150, 144, 210, 6);
    ctx.fill();
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 3;
    ctx.strokeRect(416, 158, 128, 194);
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(480, 158);
    ctx.lineTo(480, 352);
    ctx.stroke();
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(528, 262, 6, 0, Math.PI * 2);
    ctx.fill();
    if (state.flags.doorOpen) {
      ctx.fillStyle = 'rgba(255, 215, 106, 0.35)';
      ctx.fillRect(420, 162, 120, 186);
      text(ctx, 'open', 480, 260, 14, '#ffe9a8', 'center', true);
    }
    // The great lamp above the door.
    const lit = state.screen === 'win' || state.flags.lampOiled;
    if (state.screen === 'win' || lit) {
      const glow = ctx.createRadialGradient(480, 66, 6, 480, 66, 130);
      glow.addColorStop(0, 'rgba(255, 215, 106, 0.55)');
      glow.addColorStop(1, 'rgba(255, 215, 106, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(330, -40, 300, 220);
    }
    ctx.fillStyle = '#2e1d0c';
    ctx.fillRect(462, 14, 36, 10);
    ctx.fillStyle = '#d9a441';
    rr(ctx, 428, 24, 104, 74, 10);
    ctx.fill();
    ctx.fillStyle = lit ? '#ffe9a8' : '#8a7a55';
    rr(ctx, 438, 32, 84, 58, 8);
    ctx.fill();
    if (state.screen === 'win') {
      ctx.strokeStyle = 'rgba(255, 233, 168, 0.9)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * Math.PI * 2 + time / 3000;
        ctx.beginPath();
        ctx.moveTo(480 + Math.cos(a) * 62, 61 + Math.sin(a) * 62);
        ctx.lineTo(480 + Math.cos(a) * 78, 61 + Math.sin(a) * 78);
        ctx.stroke();
      }
    }
  }

  // Pip, the apprentice, in a yellow raincoat — and Miso the cat, asleep by the fire.
  function drawCharacter(state, time) {
    drawFurniture(state, time);
    const sway = Math.sin(time / 900) * 2;
    // Pip, standing left of the door.
    ctx.fillStyle = '#e8c33a';
    rr(ctx, 300 + sway, 300, 56, 96, 14);
    ctx.fill();
    ctx.fillStyle = '#c9a52c';
    ctx.fillRect(300 + sway, 340, 56, 8);
    ctx.fillStyle = '#f2c9a0';
    ctx.beginPath();
    ctx.arc(328 + sway, 282, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8c33a';
    ctx.beginPath();
    ctx.arc(328 + sway, 276, 22, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(306 + sway, 268, 44, 8);
    ctx.fillStyle = '#2b2118';
    ctx.beginPath();
    ctx.arc(321 + sway, 280, 2.5, 0, Math.PI * 2);
    ctx.arc(335 + sway, 280, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2b2118';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(328 + sway, 288, 6, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = '#3d2812';
    ctx.fillRect(306 + sway, 396, 18, 30);
    ctx.fillRect(332 + sway, 396, 18, 30);
    text(ctx, 'Pip', 328 + sway, 252, 13, '#e8d9a0', 'center', true);
    // Miso the cat, sitting on the floor under the storm window, watching the rain.
    ctx.fillStyle = '#5a5a66';
    ctx.beginPath();
    ctx.ellipse(118, 330, 42, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(158, 320, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(148, 308);
    ctx.lineTo(152, 296);
    ctx.lineTo(158, 306);
    ctx.moveTo(162, 306);
    ctx.lineTo(168, 296);
    ctx.lineTo(170, 308);
    ctx.fill();
    ctx.strokeStyle = '#5a5a66';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(84, 334, 13, Math.PI * 0.9, Math.PI * 1.7);
    ctx.stroke();
  }

  function drawHotspots(state, time) {
    const pulse = 0.55 + Math.sin(time / 350) * 0.25;
    for (const id of Object.keys(HOTSPOTS)) {
      const h = HOTSPOTS[id];
      if (id === 'key' && state.flags.keyTaken) continue;
      if (id === 'oil' && state.flags.oilTaken) continue;
      ctx.strokeStyle = `rgba(255, 215, 106, ${pulse})`;
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      rr(ctx, h.x, h.y, h.w, h.h, 10);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(20, 14, 6, 0.75)';
      const lw = ctx.measureText(h.label).width + 16;
      // The lamp sits at the top of the wall, so its label goes to its right;
      // the door's label below it would otherwise print on top of it.
      if (id === 'lamp') {
        rr(ctx, h.x + h.w + 8, h.y + h.h / 2 - 9, lw, 18, 9);
        ctx.fill();
        text(ctx, h.label, h.x + h.w + 8 + lw / 2, h.y + h.h / 2, 12, '#ffd76a', 'center', true);
        continue;
      }
      const ly = h.y < 30 ? h.y + h.h + 14 : h.y - 13;
      rr(ctx, h.x + h.w / 2 - lw / 2, ly - 9, lw, 18, 9);
      ctx.fill();
      text(ctx, h.label, h.x + h.w / 2, ly, 12, '#ffd76a', 'center', true);
    }
  }

  function drawDialogue(state) {
    if (!state.dialogue) return;
    ctx.fillStyle = 'rgba(16, 12, 6, 0.88)';
    rr(ctx, 20, DLG_Y, VIEW_W - 40, 78, 10);
    ctx.fill();
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, state.dialogue.speaker, 40, DLG_Y + 20, 16, '#ffd76a', 'left', true);
    wrapText(state.dialogue.text, 40, DLG_Y + 46, VIEW_W - 80, 17, '#f5eeda');
  }

  function wrapText(s, x, y, maxW, size, color) {
    ctx.fillStyle = color;
    ctx.font = `${size}px Georgia, 'Times New Roman', serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const words = s.split(' ');
    let line = '';
    let ly = y;
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, x, ly);
        line = w;
        ly += size + 4;
      } else line = test;
    }
    ctx.fillText(line, x, ly);
  }

  function drawInventory(state) {
    ctx.fillStyle = 'rgba(16, 12, 6, 0.9)';
    rr(ctx, 20, 452, VIEW_W - 40, 70, 10);
    ctx.fill();
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, 'Inventory', 40, 470, 14, '#cbb98a', 'left', true);
    state.inventory.forEach((id, i) => {
      const x = 150 + i * 86;
      const item = ITEMS[id];
      const selected = state.selected === id;
      ctx.fillStyle = selected ? '#3d2f14' : '#241a0c';
      rr(ctx, x, 462, 76, 52, 8);
      ctx.fill();
      ctx.strokeStyle = selected ? '#ffd76a' : '#8a6a3a';
      ctx.lineWidth = selected ? 3 : 2;
      ctx.stroke();
      ctx.fillStyle = item.color;
      ctx.beginPath();
      ctx.arc(x + 20, 488, 12, 0, Math.PI * 2);
      ctx.fill();
      text(ctx, item.glyph, x + 20, 488, 14, '#241a0c', 'center', true);
      text(ctx, item.name, x + 36, 488, 12, '#f5eeda');
    });
    text(ctx, 'click an item, then a hotspot, to use it', 620, 488, 13, '#cbb98a');
  }

  function drawTitle(state) {
    ctx.fillStyle = 'rgba(8, 10, 24, 0.72)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    text(ctx, 'THE LAST LIGHT', VIEW_W / 2, 190, 56, '#ffd76a', 'center', true);
    text(ctx, 'a point and click adventure', VIEW_W / 2, 240, 22, '#f5eeda', 'center');
    text(ctx, 'The lamp is dark. A ship is coming for the rocks.', VIEW_W / 2, 300, 19, '#cbb98a', 'center');
    text(ctx, 'Find the key. Oil the lamp. Light it before midnight.', VIEW_W / 2, 330, 19, '#cbb98a', 'center');
    ctx.fillStyle = '#d9a441';
    rr(ctx, VIEW_W / 2 - 110, 370, 220, 48, 10);
    ctx.fill();
    text(ctx, 'Click to begin', VIEW_W / 2, 394, 20, '#241a0c', 'center', true);
  }

  function drawWin(state) {
    ctx.fillStyle = 'rgba(8, 10, 24, 0.55)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    text(ctx, 'THE LIGHT SHINES AGAIN', VIEW_W / 2, 190, 44, '#ffd76a', 'center', true);
    text(ctx, 'The beam sweeps the sea — and out there, the ship turns away from the rocks.', VIEW_W / 2, 250, 19, '#f5eeda', 'center');
    text(ctx, `You did it in ${state.moves} clicks, Pip.`, VIEW_W / 2, 285, 19, '#cbb98a', 'center');
    ctx.fillStyle = '#d9a441';
    rr(ctx, VIEW_W / 2 - 110, 330, 220, 48, 10);
    ctx.fill();
    text(ctx, 'Play again', VIEW_W / 2, 354, 20, '#241a0c', 'center', true);
  }

  return { draw };
}
