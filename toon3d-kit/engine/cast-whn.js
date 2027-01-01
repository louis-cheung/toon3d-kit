// What's His Name (2027-01-01), asset builder A: THE PEOPLE AND THE FACE. Brief: episodes/whats-his-name/ASSET-BRIEF.md. Cheat sheet: episodes/whats-his-name/CHEATSHEET-A.md
//   whn-you     YOU: bean-boi's exact head and height. look day | winter | party | best
//   whn-friend  BEST FRIEND: huge, soft, curly, big nose. look jacket | winter | party | groom. The face on his T-shirt and the tattoo are a photo of YOUR real head
//   whn-jess    JESS: messy bun with a pencil. look barista | jacket | party | bride
//   whn-mom     MOM: tiny, his hair gone grey, his nose, a cardigan
// THE STUCK GRIN: expression whn_grin | whn_grin_l | _r | _up | _away, the same drawing on YOU, the T-shirt, the tattoo and MOM.
// Contact moves: engine/cast-whn-moves.js (re-exported here). Everything is a pure function of the shot second.
import { THREE, G, put, group, ctex, hex } from './core.js';
import { register, find } from './registry.js';
import { limbTubeGeo, EXPRESSIONS, RICH_FLAT_POSES, makeBean } from './character.js';
import { pledgeBean, noClip, BLDof, clothTex, sleeves, dress, PLEDGE_COMMON, PLEDGE_SKIN as SKIN, tubeMesh, setTube, evenCurve } from './cast-pledge.js';
import { layer, cl, S01, mix, win, wob, snap } from './cast-whn-moves.js';
export * from './cast-whn-moves.js';

const PI = Math.PI, TAU = PI * 2, V3 = THREE.Vector3, INK = '#241726', HR = .42, HS = [1, 1.04, .93];
const css = (c) => '#' + new THREE.Color(hex(c)).getHexString(), dark = (c, k) => new THREE.Color(hex(c)).multiplyScalar(k).getHex(), shade = (c, k) => css(dark(c, k));

