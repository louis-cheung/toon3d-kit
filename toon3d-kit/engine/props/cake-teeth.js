// Free Birthday Cake v5 (2026-12-27, the episode chat owns this file): his false-looking real teeth, left standing in a slice. Origin = under them, faces +z.
import { THREE, toon, inkAll } from '../core.js';
import { register } from '../registry.js';
register('cake-teeth', { kind: 'prop', tags: ['teeth', 'denture', 'cake', 'free-birthday-cake', 'joke'], aliases: [],
  desc: 'CURRENT STYLE (Free Birthday Cake, 2026-12-27): a full set of teeth, upper and lower, pink gums, standing slightly open, .15 m wide. Made to stand in a slice of cake.', opts: { size: 'scale (1)', open: 'gap in m (.022)' },
  build: (o = {}) => { const g = new THREE.Group(), gum = toon(0xf0608a), white = toon(0xffffff), dark = toon(0x4a1230), gap = o.open ?? .05; const gums = new THREE.Group(); g.add(gums);
    for (const up of [1, -1]) { const y = .075 + up * (gap / 2 + .018), pts = Array.from({ length: 15 }, (_, i) => { const a = Math.PI * (i / 14); return new THREE.Vector3(Math.cos(a) * .085, y + up * .026, Math.sin(a) * .06 - .02); });
      gums.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .02, 12), gum));
      for (let i = 0; i < 6; i++) { const a = Math.PI * ((i + .5) / 6), m = new THREE.Mesh(new THREE.BoxGeometry(.031, .044, .014), white); m.position.set(Math.cos(a) * .088, y - up * .002, Math.sin(a) * .066 - .014); m.rotation.y = Math.PI / 2 - a; const t = new THREE.Group(); t.add(m); inkAll(t, .0022); g.add(t); } }
    const back = new THREE.Mesh(new THREE.BoxGeometry(.13, .1, .01), dark); back.position.set(0, .075, -.03); g.add(back); inkAll(gums, .005);
    g.scale.setScalar(o.size ?? 1); g.traverse((m) => { if (m.isMesh) m.castShadow = true; }); return g; } });
