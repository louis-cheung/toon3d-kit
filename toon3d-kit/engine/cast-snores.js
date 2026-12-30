// The Girlfriend Who Snores (2026-12-27): THE CAST. Owner B, see episodes/the-girlfriend-who-snores/ASSET-BRIEF.md
//   bean-sn-you    YOU: bean-boi's exact head and height, mustard T-shirt, blue plaid pyjama trousers, bare feet; hair blown straight back
//   bean-sn-mia    MIA: bean-nora-pj, bare feet, and the snore itself on her face (snore: the breath)
//   bean-sn-kevin  KEVIN: bean-kevin's exact head; robe | yard; his leaf blower and its plug are part of him (blower: true), so his hands never leave them
//   bean-sn-cop    the police officer
// On every preset here (and as addons on any flat bean: addons: [...snKit]):
//   bodyKeys  [[sec, P, ease], ...] the whole body anywhere, at any angle: P = { head | at | waist: [x, y, z] world, up: [..], front: [..] } | null (its own at / ry) | fn(sec, root) -> P.
//             eases 'smooth' | 'in' (gravity) | 'out' | 'lin'. Poses then only shape the limbs and the head. This is how they lie, slide, tumble and fly.
//   holds     [{ hand: 'R', who: 'MIA', part: 'footR', off, at: [[sec, 0 | 1], ...] } | { hand, to: [x, y, z] | fn(sec) }] a hand that stays on somebody or something.
//             Parts: hand wrist elbow shoulder ankle foot knee cheek waist + L | R, chin, mouth, chest, back, belt. Any cast order works.
//   wind      the breath (cycles | fn): hair, robe and belt move by themselves.
// SN_SHOTS.* at the bottom: a tested cast list for every contact of the film. Pure functions of the shot second.
import { THREE, G, put, group, ctex, hex, rng } from './core.js';
import { register, find } from './registry.js';
import { addPoses, beatAt, EXTRA_POSES, EXPRESSIONS, FLAT_POSES, RICH_FLAT_POSES, POSES } from './character.js';
import { pledgeBean, noClip, BLDof, sleeves, PLEDGE_COMMON, PLEDGE_SKIN as SKIN, tubeMesh, setTube, evenCurve, pledgeMotion } from './cast-pledge.js';
import { bodyPoint, rushAnchors } from './cast-rush.js';
import { countHand } from './cast-tiktok.js';
import { asWind } from './props/snores-wind.js';
import { makeBlower, makePlug, cordMesh, makeCuff, chainLinks, makeShade } from './props/snores-bits.js';
import { realInk } from './props/real-home.js';

