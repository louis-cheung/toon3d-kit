// Guest in Your Own House (2026-12-27, asset builder D owns this file): THE SANTA PHOTO.
//   bean-guest-teen    YOU at thirteen: bean-boi's head, hair and eyes, braces, a sweater vest, far too big for Santa's lap
//   bean-guest-santa   the weary mall Santa: small, round, dead eyes
//   guest-santa-photo  the set: both of them staged and frozen in a red velvet chair, flash photo light, camera `photo`
// The PNG for the frame on the table is episodes/guest-in-your-own-house/photo/santa.png (3:4, cut from the set's `photo` camera).
import { THREE, G, put, group, ctex, hex, rng, toon, toonGloss, glow } from './core.js';
import { register, asset } from './registry.js';
import { pledgeBean, noClip, BLDof, sleeves } from './cast-pledge.js';
import { part, rb, realInk, rmat } from './props/real-home.js';
import { preloadRealLiving } from './sets/real-living.js';

const PI = Math.PI, V3 = THREE.Vector3, INK = '#241726', HR = .42, SKIN = 0xfbf8f4;
const css = (c) => '#' + new THREE.Color(hex(c)).getHexString(), shade = (c, k) => '#' + new THREE.Color(hex(c)).multiplyScalar(k).getHexString();
const irisOf = (o, iris) => (o.anime === true || o.anime === undefined ? { anime: { iris } } : {});
const reTex = (root, tex) => { const b = root.userData.rig.body; b.material = b.material.clone(); b.material.map = tex; b.material.needsUpdate = true; return root; };
const PT = (k, par, geo, c, q = {}, w = .012) => { const m = noClip(put(par, geo, k.flatMat(c, { tint: k.tint }), q)); if (w) k.inkPart(m, w); else m.userData.noInk = true; return m; };

