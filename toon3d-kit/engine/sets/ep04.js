// Rich System Ep 4 "Spend It All" (2026-11-15): three new sets. New file; nothing else in the engine changes.
//   ethan-kitchen   Ethan's cramped kitchen at 6 PM: the kitchen-nook run on the back wall, a tiny two-seat table under a pendant lamp
//                   (a visible warm beam and a pool on the table), a window onto the dusk city, a door with his EATS bag on a hook.
//                   Dressed x -5..5 so a 16:9 re-render has room (rule 15).
//   mall-hall       a huge bright two-storey mall hall under a glass roof: a glossy cream-and-white marble floor with light streaks (it
//                   reads as a reflection), shopfronts both sides (the KICKS sneaker store first on the right), a glass balcony upstairs,
//                   palms in planters, benches, hanging banners, sun shafts with dust. The hall runs along -z from z 6 to z -44.
//                   Behind the KICKS front (x 5..13) is the store inside: a lit wall of sneakers, a glass display case with the gold watch,
//                   the counter with the card terminal.
//   marina-night    marina-yacht at night (11 PM): the same yacht and dock under a starry navy sky with the city lit across the water,
//                   dark water with long light reflections, cool moonlight, warm deck light. Everything else as marina-yacht.
import { THREE, toon, toonGloss, glow, G, put, group, ctex, rng, pointLight, lightBeam, lightPool, dustMotes } from '../core.js';
import { register, raw, find } from '../registry.js';

// =====================================================================================================================
// ethan-kitchen
// =====================================================================================================================
const lino = () => ctex(512, 512, (x, w) => { const n = 8, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 2 ? '#e8dcc4' : '#b84a3c'; x.fillRect(i * s, j * s, s, s); }
  x.fillStyle = 'rgba(0,0,0,.06)'; for (let i = 0; i < 40; i++) x.fillRect((i * 97) % w, (i * 53) % w, 30, 3); }, { key: 'k4-lino', repeat: [6, 5] });
const kWall = () => ctex(512, 512, (x, w, h) => { x.fillStyle = '#f0b84a'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.16)'; for (let i = 0; i < 16; i++) x.fillRect(i * 32 + 10, 0, 8, h);
  x.fillStyle = '#c9862a'; x.fillRect(0, h * .78, w, h * .22); x.fillStyle = '#fff2d8'; x.fillRect(0, h * .77, w, 8); }, { key: 'k4-wall', repeat: [3, 1] });
const duskCity = () => ctex(512, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3a2a8a'); g.addColorStop(.55, '#ff6a8a'); g.addColorStop(.8, '#ffb36a'); g.addColorStop(1, '#ffd88a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const r = rng(4); for (let i = 0; i < 9; i++) { const bw = 40 + r() * 60, bh = 140 + r() * 240, bx = i * 60 - 20; x.fillStyle = i % 2 ? '#2a1f5a' : '#33276a'; x.fillRect(bx, h - bh, bw, bh); for (let j = 0; j < 18; j++) if (r() < .5) { x.fillStyle = '#ffd88a'; x.fillRect(bx + 6 + (j % 3) * 12, h - bh + 10 + Math.floor(j / 3) * 22, 7, 10); } } }, { key: 'k4-city' });
register('ethan-kitchen', {
  kind: 'set', tags: ['kitchen', 'apartment', 'home', 'evening', 'rich-system'], aliases: ['tiny-kitchen-set'],
