// Rich System Ep 4 "Spend It All" (2026-11-15): the delivery girl, and the Bella Luna waiter. New file, nothing else changes.
// Designed from the beans (Louis: "design her from the beans"), Rich System scale (height .8, about 1.7 m), flat 2D look with the rich finish
// (shade + detail on: the drawn shadow pass on clothes, cap and bag, a contact shadow; the head stays flat white).
//   bean-delivery-girl  a coral-red delivery jacket (zip, a reflective silver stripe across the chest), a navy tee, navy trousers, a navy
//                       cap with an orange brim over a dark chestnut ponytail, a teal insulated delivery bag on her back (white band,
//                       a reflective strip, two shoulder straps), tired eye bags. Faces: tired, sigh, shock, stunned, joy (teary joy).
//   bean-waiter         Bella Luna waiter: a black waistcoat over a white shirt, a red bow tie, slick dark hair. seed 0..2 changes hair / skin
//                       detail so a room full of waiters is not one clone. Hold a tray (props 'serving-tray', attach to holdR).
import { THREE, hex } from './core.js';
import { register } from './registry.js';
import { makeBean, EXPRESSIONS, RICH_FLAT_POSES } from './character.js';
import { DATING_POSES } from './cast-dating.js';

const withHeadPt = (root) => { const rig = root.userData.rig; if (rig && rig.head) rig.headPt = { hand: rig.head }; return root; };
const BR = .42;   // the flat head radius (character.js FL.R)

// ---- faces (expression objects in the engine's face vocabulary) ----
export const GIRL_FACES = {
  shock: EXPRESSIONS.jolt, angry: EXPRESSIONS.fuming,
  tired: { eyes: 'bored', brows: [.22, .22], mouth: 'small', browY: -2 },             // end of a long shift: heavy lids, a small polite mouth
  sigh: { eyes: 'closed', brows: [.36, .36], mouth: 'o', browY: -10 },               // eyes shut, a little round sigh
  glum: { eyes: 'downcast', brows: [.42, .42], mouth: 'frown', browY: -8 },          // looking down at the $0.00 tip
  stunned: { eyes: 'pin', brows: [.5, .5], mouth: 'gasp', browY: -40 },              // the buzz: pin pupils, jaw dropped
  welling: { eyes: 'teary', brows: [.52, .52], mouth: 'wavy', browY: -18 },          // it sinks in: welling eyes, a wobbly mouth
  joy: { eyes: 'teary', brows: [.5, .5], mouth: 'grin', browY: -24, extra: ['blush', 'tear'] },   // teary joy: wet eyes, a huge grin, one tear, blush
