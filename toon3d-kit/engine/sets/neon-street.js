// Rich System Ep 5 "Mom's Setup" (2026-11-15): a wet night street full of neon, for the bike ride home (row 17).
// Layout (1 unit = 1 m). The road runs along x and is dressed from x -36 to 36 (72 m), so a camera can track a bike for 40 m+.
//   Far side: shopfronts with neon along z -10 (sidewalk z -10..-6.6, kerb at -6.6). Road z -6.6..3 (two lanes, dashes at z -1.8).
//   Near side: kerb at z 3, sidewalk to z 6.6, shopfronts along z 6.6 facing the road (seen in wide and reverse shots).
//   The bike lane is z .6 (spots lane, laneStart x -20, laneEnd x 20). The track camera stands on the near sidewalk at z 5.6, bike height.
//   Near-kerb posts (parking meters, lamp posts, a hydrant, planters) at z 3.3 sweep through the foreground of a track shot.
// The road is a real planar mirror (engine/props/ep05.js planarReflector), smeared down and rippled with puddle patches, so every
// neon sign, lamp and the bike itself reflect on the wet road. Lamp beams, puddles, a steaming manhole, festoon lights across the street.
import { THREE, toon, toonGloss, glow, G, put, group, ctex, rng, pointLight, lightBeam, lightPool, timeHook } from '../core.js';
import { register, raw } from '../registry.js';
import { planarReflector } from '../props/ep05.js';

const X0 = -36, X1 = 36, LEN = X1 - X0;
const FAR = -10, KERB_F = -6.6, KERB_N = 3, NEAR = 6.6, LANE = .6;

// ---------- textures ----------
const roadTex = () => ctex(1024, 256, (x, w, h) => {   // u = x (along the road, 12 m per tile), v = z (road width 9.6 m)
  x.fillStyle = '#23254a'; x.fillRect(0, 0, w, h); const r = rng(8);
  for (let i = 0; i < 900; i++) { x.fillStyle = r() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,30,.12)'; x.fillRect(r() * w, r() * h, 2 + r() * 3, 2 + r() * 3); }
  const dz = (-1.8 - KERB_F) / (KERB_N - KERB_F) * h; x.fillStyle = '#e8d070'; for (let i = 0; i < 4; i++) x.fillRect(i * 256 + 30, dz - 5, 150, 10);   // centre dashes
  x.fillStyle = 'rgba(232,232,240,.7)'; x.fillRect(0, h - 10, w, 5); x.fillRect(0, 5, w, 5);   // edge lines
  x.strokeStyle = 'rgba(10,10,30,.45)'; x.lineWidth = 3; for (let i = 0; i < 6; i++) { x.beginPath(); let px = r() * w, py = r() * h; x.moveTo(px, py); for (let k = 0; k < 5; k++) { px += (r() - .5) * 80; py += (r() - .5) * 30; x.lineTo(px, py); } x.stroke(); }   // cracks
}, { key: 'nsRoad', repeat: [LEN / 12, 1] });
const walkTex = () => ctex(256, 256, (x, w) => { x.fillStyle = '#4a4a78'; x.fillRect(0, 0, w, w); x.strokeStyle = '#363660'; x.lineWidth = 5; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * w / 4, 0); x.lineTo(i * w / 4, w); x.stroke(); x.beginPath(); x.moveTo(0, i * w / 4); x.lineTo(w, i * w / 4); x.stroke(); }
  const r = rng(4); x.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 30; i++) { x.beginPath(); x.arc(r() * w, r() * w, 2 + r() * 4, 0, 7); x.fill(); } }, { key: 'nsWalk', repeat: [LEN / 2, 2] });
