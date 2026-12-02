// Rich System Ep 6 "Grandma's House" (2026-11-15): the Thanksgiving family. Flat 2D look, Rich System scale, the RICH FINISH on
// (shade + detail) like the bean-fam-* family in cast-dating.js, but a new family: new colours, outfits and hair on everyone.
//   bean-ray       Uncle Ray (50s, loud, smug): forest-green cable-knit quarter-zip over a white collared shirt, a big steel watch,
//                  dark slicked-back thinning hair with a hard shine, a chunky dark goatee and moustache. Taller and wider.
//   bean-grandma   Grandma (80s), the shortest adult: silver-white bun, round gold glasses, a raspberry ribbed cardigan over a sky-blue
//                  floral dress, a gold brooch, pearl earrings. apron: true = her bright flowered apron.
//   bean-ray-son   Ray's son, a teen: navy letterman jacket with cream sleeves stripes and a big felt letter, red cap on backwards, phone in hand.
//   bean-dale      Dale the condo developer: yellow hard hat with a shine, hi-vis orange vest with silver stripes over a shirt and tie, phone.
//   bean-tg-family the other relatives, n 0..7 (two aunts, an uncle, a great-uncle, two kids, a toddler, a teen girl). Autumn palette.
// apron: true works on bean-ray and bean-grandma (the SAME flowered apron). folded-apron is the apron folded, as a held prop.
// Poses: GRANDMA_POSES (standing, seated) below; every preset here also takes every RICH_FLAT_POSES and DATING_POSES name.
import { THREE, G, put, group, ctex, hex } from './core.js';
import { register } from './registry.js';
import { makeBean, EXPRESSIONS, RICH_FLAT_POSES, flatMat, inkPart } from './character.js';
import { DATING_POSES } from './cast-dating.js';

const css = (c) => '#' + new THREE.Color(hex(c)).getHexString();
const shade = (c, k) => '#' + new THREE.Color(hex(c)).multiplyScalar(k).getHexString();
const lighten = (c, k) => '#' + new THREE.Color(hex(c)).lerp(new THREE.Color(1, 1, 1), k).getHexString();
const INK = '#341e24';
const withHeadPt = (root) => { const rig = root.userData.rig; if (rig && rig.head) rig.headPt = { hand: rig.head }; return root; };
/** Swap the body's drawn outfit for one of ours (a clone of its flat material, so no other character changes). */
function reskin(root, tex) { const body = root.userData.rig?.body; if (!body) return; body.material = body.material.clone(); body.material.map = tex; body.material.needsUpdate = true; }

