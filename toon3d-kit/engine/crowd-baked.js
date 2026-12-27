// crowd-baked (TikTok Pledge, 2026-12-22): a seated crowd that can change what it is doing. Shared by real-cafeteria and real-lecture.
//
// Same method as the crowd in sets/real-lecture.js (copied, not moved: that one is untouched, so every old lecture frame stays the same):
// real beans (the cast rig, body build, small head) are posed once and their meshes merged per material, so a person has no rig, light or
// face work per frame. New here: the arms are baked as four rigid pieces (upper arm and forearm, left and right) and the rig's own joint
// angles are recorded for a small book of poses, so hands can eat, write, pound a table or cover a mouth. The faces of every mood are
// drawn once at the build. Everything is a pure function of the second.
//
//   mood: 'busy' | [[sec, 'busy' | 'stare' | 'laugh' | 'bite'], ...]
//     busy   heads down over the plate or the page, small real hand movement, never in unison (a few chat or glance up)
//     stare  every head snaps to the stare point at once, each at most .12 s apart; the hands freeze where they were; stunned faces
//     laugh  heads back or bent over, mouths wide open, eyes happily shut, shoulders shaking, some pounding the table
//     bite   holding a laugh in: a sleeve at the mouth, shoulders trembling, eyes on the stare point
import { THREE, group, put, G, timeHook, rng, clamp01, toon, toonGloss } from './core.js';
import { raw } from './registry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { seatPlace, seatTick, defSeats } from './acting.js';

