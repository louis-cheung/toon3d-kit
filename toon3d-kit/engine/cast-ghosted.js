// Ghosted In Person (2026-11-23, asset builder): the new cast and Mia's two new looks, on the flat rig with the anime face (RULES L1).
//   bean-zoe        Mia's best friend: bubbly, short and bright. Honey-blonde high ponytail with a pink scrunchie, a hot-pink cropped blazer
//                   over a sunflower top, a pale denim mini skirt, gold hoops, freckles, green eyes. Nothing like Mia (dark bob, cream, blue).
//   bean-priest     older, kind: grey side-parted hair, round glasses, soft brows, laugh lines; a black clergy shirt with the white collar
//                   tab, a long black coat open over it, black shoes. Holds the bible and holy-water props.
//   bean-nora-pj    Mia (bean-nora) in pyjamas: lilac button-up with white piping and little stars, pink pyjama legs, the blue scarf off.
//   bean-nora-ski   Mia at 3:12 AM: a puffy coral ski jacket (quilted baffles in 3D) zipped to the chin, a mustard knit beanie with a
//                   pompom, big mustard mittens, pink pyjama legs. The cold-night look.
// Poses (every flat bean): hood_wave (the slow little wave out of a duvet hood: the forearm up in front of the chest), hood_hold (both hands
// holding the duvet closed at the chest), sit_hood_hold.
import { THREE, put, hex, ctex, group } from './core.js';
import { register, find } from './registry.js';
import { makeBean, EXPRESSIONS, RICH_FLAT_POSES, addPoses, ANIME_FACES } from './character.js';
// shock_terror (episode builder 2026-11-23, Ghosted In Person): plain horror for Zoe's ghost beats. shock_dread's grin and shock_gasp's open
// "wheeze" both read as a smile on her face, so this one has the dread's small pupils and pale blue shade with a down-turned scream mouth,
// sweat and a tremble, and a dark gloom backdrop for its reaction cut. Added to the anime library; nothing else in it changed.
ANIME_FACES.cold_chatter ??= { eyes: 'teary', brows: [.55, .55], browY: -8, mouth: 'grit', extra: ['tear', 'tremble'] };   // 3:12 AM: freezing, teeth chattering (episode builder 2026-11-23)
ANIME_FACES.shock_terror ??= { eyes: 'tiny', brows: [.5, .5], browY: -16, mouth: 'wailDown', extra: ['dreadShade', 'sweats', 'tremble'], fx: 'gloomAura', bubble: '!!' };

const css = (c) => '#' + new THREE.Color(hex(c)).getHexString();
const shade = (c, k) => '#' + new THREE.Color(hex(c)).multiplyScalar(k).getHexString();
const withHeadPt = (root) => { const rig = root.userData.rig; if (rig && rig.head) rig.headPt = { hand: rig.head }; return root; };
const irisOf = (o, iris) => (o.anime === true ? { anime: { iris } } : {});   // META.faces 'anime' passes anime: true; give it this cast's eye colour

