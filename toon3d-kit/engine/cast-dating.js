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
