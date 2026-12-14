// Red Flag Tea cast (2026-11-13, The 37% Rule): the recurring "dating hack guy" and his dates. Flat 2D look, Rich System scale
// (height .86 guys, .8 girls, about 1.8 m and 1.7 m). Built on makeBean like the Rich System presets; nothing here changes them.
//   bean-hack   the hero: mustard hoodie with a small grid, neat dark side part, a phone always on him (phone-chat screen 'notes')
//   bean-date   the dates, one option picks who: n = 1 | 4 | 7 | 11 | 12 | 13 | 14 (14 is the twist: the warmest and most distinct)
// 2026-11-14 ("Her Family Laughed At His $40 Engagement Ring"): the family at the long table, all with the RICH FINISH on (shade + detail,
// see engine/character.js): bean-fiancee, bean-fam-sister, bean-fam-cousin, bean-fam-husband, bean-fam-uncle, bean-fam-aunt (free: true =
// year six, happier), bean-fam-boyfriend, bean-fam-kid (n 1..3). bean-hack takes shade / detail too (off by default: the 37% Rule is unchanged).
import { THREE, G, put, group, ctex, hex } from './core.js';
import { register, find } from './registry.js';
import { makeBean, EXPRESSIONS, RICH_FLAT_POSES, flatMat, inkPart } from './character.js';

// faces: the Rich System bigger shock/angry, plus a few for dating beats
const FACES = { shock: EXPRESSIONS.jolt, angry: EXPRESSIONS.fuming,
  polite: { eyes: 'happy', brows: [.06, .06], mouth: 'small', browY: -8 },          // the polite closed smile of someone who has already decided
  nervous: { eyes: 'shine', brows: [.46, .46], mouth: 'wavy', extra: ['sweat'], browY: -20 },
  smitten: { eyes: 'shine', brows: [.3, .3], mouth: 'smile', extra: ['blush'], browY: -18 },
  cackle: { eyes: 'closed', brows: [.3, .3], mouth: 'laugh', browY: -24, extra: ['blush'] },
  sorry: { eyes: 'happy', brows: [.42, .42], mouth: 'small', browY: -16 },           // kind, a little sorry for him
  blank: { eyes: 'dot', brows: [-.04, -.04], mouth: 'flat', browY: 4 },              // the stare at the bus stop
  yawn: { eyes: 'closed', brows: [.32, .32], mouth: 'o', browY: -14 },              // a big bored yawn (v2: Date 13)
  smug: EXPRESSIONS.smug };
// Poses for a date at a table, a sofa, a bed and a wall. Seated ones sit like Rich System's (legs 1.45, hips .46 in bean units).
export const DATING_POSES = {
  sit_table: { L: [.28, .95, 1.05], R: [.28, .95, 1.05], legs: 1.45, head: [.02, 0, 0] },                            // forearms on a table in front of the chest
  sit_chin: { L: [.28, .95, 1.05], R: [.45, .75, 2.35], legs: 1.45, head: [.06, 0, .12], reach: { R: 'chin' } },       // leaning on one hand, listening
  sit_laugh: { L: [.3, .8, 1.6], R: [.3, .8, 1.6], legs: 1.45, body: { rx: -.14 }, head: [-.42, 0, .08], laugh: 1, reach: { L: [-.1, .2, .3], R: [.1, .2, .3] } },   // head thrown back laughing, hands at the chest
  sit_lap: { L: [.3, .75, 1.7], R: [.3, .75, 1.7], legs: 1.45, head: [-.04, 0, 0], phone: { at: [0, .3, .4], pitch: .95 }, grip: ['L', 'R'] },   // phone low in the lap under the table, head UP (looking at her)
  sit_sneak: { L: [.28, .95, 1.05], R: [.35, .2, .5], legs: 1.45, head: [.02, 0, 0], phone: { at: [.44, .2, .26], pitch: -.7, yaw: Math.PI - .5 }, grip: ['R'] },   // one forearm on the table, the other hand low at his side holding the phone under the table edge, screen tilted up and out
  sit_notes: { L: [.3, .75, 1.7], R: [.3, .75, 1.7], legs: 1.45, head: [.34, 0, 0], phone: { at: [0, .44, .36], pitch: .85 }, grip: ['L', 'R'] },   // = sit_phone: head down at the notes app
  sit_show: { L: [.3, .9, 1.2], R: [.35, 1.05, 1.5], legs: 1.45, head: [-.04, 0, 0], phone: { at: [.14, .52, .5], pitch: -.25, yaw: Math.PI }, grip: ['L', 'R'] },   // both hands hold the phone up in front of the chest, screen turned to whoever is across
  sit_away: { L: [.2, .5, .6], R: [1.15, .55, .35], legs: 1.45, body: { rz: .05 }, head: [.0, -.28, -.08], phone: { at: [.62, .58, .22], pitch: -.05, yaw: Math.PI - .5 }, grip: ['R'] },   // the phone held out at arm's length (mom on speaker), leaning away from it
  sit_pocket: { L: [.28, .95, 1.05], R: [.2, .3, .4], legs: 1.45, head: [.0, 0, 0] },                               // one hand on the table, the other dropping the phone into a pocket
  sit_yawn: { L: [.28, .95, 1.05], R: [.45, .75, 2.35], legs: 1.45, body: { rx: -.06 }, head: [-.28, 0, 0], reach: { R: 'chin' } },   // a yawn behind one hand, head back (v2: Date 13)
  sit_wave: { L: [.3, 1.0, .5], R: [2.2, .2, 1.1], legs: 1.45, head: [-.04, 0, 0] },                                 // in the driver's seat, one hand on the wheel, waving out
  stand_show: { L: [.35, .7, 1.8], R: [.35, .9, 1.5], head: [.1, 0, 0], phone: { at: [.2, .6, .44], pitch: -.15, yaw: Math.PI }, grip: ['R'], reach: { L: [-.18, .42, .34] } },   // v3: standing, the phone held out at the chest with the screen to the front, a cup in the L hand (attach to holdL)
  give: { L: [.16, .25, .35], R: [.4, 1.25, .45], head: [.06, 0, 0] },                                               // standing, the right arm out handing something over (attach to holdR)
  hold2: { L: [.35, .7, 1.8], R: [.35, .7, 1.8], head: [.04, 0, 0], reach: { L: [-.14, .4, .32], R: [.14, .4, .32] } },   // standing, two cups held at the chest
  hold1: { L: [.16, .25, .35], R: [.35, .7, 1.8], head: [.1, 0, 0], reach: { R: [.16, .42, .34] } },              // one cup at the chest
  pin: { L: [.16, .25, .35], R: [2.15, .55, .55], head: [-.18, 0, 0], body: { rx: -.04 } },                           // reaching up to pin something on the wall in front
  pinPress: { L: [.16, .25, .35], R: [1.95, .7, .3], head: [-.14, 0, 0], body: { rx: .02 } },                         // the thumb pressing the pin in
  bed_sick: { L: [.2, .7, 1.3], R: [.3, .9, 1.9], legs: 1.77, knees: .05, body: { y: .2, rx: -.18 }, head: [-.1, 0, .14], reach: { R: [.12, .66, .36] } },   // propped up in bed, a tissue at the nose
  stand_noodle: { L: [.35, .9, 1.4], R: [.35, .9, 1.4], head: [.08, 0, 0], reach: { L: [-.1, .3, .36], R: [.1, .3, .36] } },   // standing, the noodle box held out in both hands
  stand_cross: { L: [.5, .9, 2.3], R: [.5, .9, 2.3], head: [0, 0, 0], reach: { L: [.14, .36, .26], R: [-.14, .36, .26] } },   // arms folded
  sofa_show: { L: [.3, .8, 1.1], R: [1.05, 1.0, .65], legs: 1.45, body: { rz: .04 }, head: [-.04, -.3, 0], phone: { at: [.55, .85, .36], pitch: -.08, yaw: Math.PI - .7 }, grip: ['R'] },   // on a sofa, holding his phone up and out toward the other end
  sofa_phone: { L: [.3, .75, 1.7], R: [.3, .75, 1.7], legs: 1.45, head: [.36, 0, 0], phone: { at: [0, .42, .36], pitch: .85 }, grip: ['L', 'R'] },
  // ---- 2026-11-14, the family at the long table (forty-dollar-ring). Seated ones: long-table stools (seat .48): put the root at y .1.
  sit_toast: { L: [.28, .95, 1.05], R: [.7, 1.4, 1.2], legs: 1.45, body: { rx: -.06 }, head: [-.14, 0, 0], reach: { R: [.46, .92, .26] } },          // the uncle's toast: a glass raised high (attach it to holdR)
  sit_puff: { L: [.95, -.35, 2.0], R: [.95, -.35, 2.0], legs: 1.45, body: { rx: -.16 }, head: [-.2, 0, 0] },                                      // chest out, hands on the hips, chin up
  stand_puff: { L: [.95, -.35, 2.0], R: [.95, -.35, 2.0], body: { rx: -.13 }, head: [-.2, 0, 0] },
  sit_flash: { L: [1.2, .9, 2.2], R: [.28, .95, 1.05], legs: 1.45, head: [-.04, .2, .06], reach: { L: [-.3, .8, .3] } },                         // the back of her ring hand up by her face, rock to the camera
