// real-diner-front (2026-11-23): EXT. DINER - MORNING, the street in front of real-diner. A Downtown kit building front with a
// mint-and-white striped awning over the ground floor, real glass in the shop windows and the door (the kit's opaque glass and
// painted interior are hidden) and the diner built behind it with its own props: mint booths at the windows, globe pendants,
// the counter at the back. The kit sidewalk and road, bollards, two street lamps (off by day).
//
// Light (RULES L15): the same low morning sun as the interior ([-12, 3.6, 7], from the front left), so the facade, the awning
// and the cast throw long shadows along the pavement to the right; the sun also falls through the windows onto the booths inside.
//
// Layout: the facade runs along x at z 0 facing +z; sidewalk z 0..3 (top at y 0), road 3..9. The entrance is at x 0; windows
// either side.
import { THREE, toon, G, put, group } from '../core.js';
import { register, raw } from '../registry.js';
import { kit } from './real-living.js';
import { preloadRealDiner } from './real-diner.js';
import { realInk, part } from '../props/real-home.js';
import { DIN } from '../props/real-diner.js';

const PI = Math.PI;
const GLASS = 0x0a0b0c, INTERIOR = 0x0b0c0d;   // marker colours: the kit's glass and fake-interior materials, swapped below
const FRONT = { '-10': 'Brick_BottomTrim', '-8': 'Trim_FirstFloor_Window_001', '-6': 'Brick_BottomTrim', '-4': 'Trim_FirstFloor_Window_001', '-2': 'Trim_FirstFloor_Window_001',
  0: 'DoorFrame_Trim', 2: 'Trim_FirstFloor_Window_001', 4: 'Trim_FirstFloor_Window_001', 6: 'Brick_BottomTrim', 8: 'Trim_FirstFloor_Window_001', 10: 'Brick_BottomTrim' };
const SUN = [-12, 3.6, 7.0];

