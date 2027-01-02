// What's His Name (2027-01-01, asset builder C owns this file): the crowd. The same 14 guests at the birthday party and in the church.
//
// ONE PERSON   { asset: 'whn-crowd', variant: 0..13, look: 'party' | 'church', expression: 'warm', ... }: a real bean, any pose, face, seat.
// THE CROWD    props: [whnCrowd({ look: 'party', where: 'party', at: [0, 0, 0], ry: 0, mood: 'sing', shut: 1.4, turnTo: [x, y, z] })]
//              props: [whnCrowd({ look: 'church', where: 'pews', turnAt: 1.1, turnTo: [x, y, z] })]
//   The crowd is baked: each guest is built once, posed, and merged into a few rigid pieces (legs, chest, head, arms), so 40 of them cost about
//   what three real beans cost and nothing is solved per frame. Faces are drawn once. Everything is a pure function of the shot second.
import { THREE, G, put, group, ctex, hex, rng, timeHook, clamp01, INK as INKW } from './core.js';
import { register, raw } from './registry.js';
import { addPoses } from './character.js';
import { noClip, PLEDGE_SKIN as SKIN } from './cast-pledge.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { seatPlace, seatTick, defSeats } from './acting.js';
import { PEW_SEATS } from './sets/whn-church.js';

const PI = Math.PI, V3 = THREE.Vector3, INK = '#241726';
const css = (c) => '#' + new THREE.Color(hex(c)).getHexString(), shade = (c, k) => '#' + new THREE.Color(hex(c)).multiplyScalar(k).getHexString();

