// Rich System Ep 5 "Mom's Setup" (2026-11-15): the champagne and the ride home.
// champagne-bottle (ROYAL RESERVE, gold foil), champagne-cart (gold-trimmed service cart on casters), champagne-flute,
// delivery-bike (pedal bike with a rack for the delivery-bag), bike-helmet, single-flower, kettle, fruit-bowl, kitchen-mug.
// Also the planar reflection used by neon-street and restaurant-hall (export planarReflector): a real mirror of the scene
// drawn on a floor or a wet road, smeared and rippled so it reads as a cartoon wet street, not a chrome mirror.
// Everything animates as a pure function of the shot clock (userData.update(sec) or timeHook), and every wheel turns by how far
// its prop has travelled (its world position), so a prop slid along by the player's from/move rolls without extra keys.
import { THREE, toon, toonGloss, glow, G, put, group, ctex, rng, timeHook, hex, lightBeam } from '../core.js';
import { register, raw } from '../registry.js';

const c01 = (t) => Math.max(0, Math.min(1, t));
const GOLD = 0xe6c25a, BRASS = 0xd9a441;
const goldM = () => toonGloss(GOLD, { cut: .9, gloss: 1.2 });
const brassM = () => toonGloss(BRASS, { cut: .9, gloss: 1.1 });
const chromeM = () => toonGloss(0xaeb4c6, { cut: .9, gloss: 1.4 });
const glassM = (o = {}) => toonGloss(0xdcecff, { cut: .9, gloss: 1.3, transparent: true, opacity: .5, depthWrite: false, emissive: 0x5a7090, ...o });

/** A thin cylinder from a to b (frame tubes, spokes, rails). */
function tube(parent, a, b, r, mat, o = {}) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length();
  const m = new THREE.Mesh(G.cyl(r, r, L, o.seg || 10), mat); m.position.copy(A).addScaledVector(d, .5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); m.castShadow = o.shadow !== false; m.receiveShadow = true; if (o.noInk) m.userData.noInk = true;
  parent.add(m); return m;
}
/** A hard white highlight streak (glossy parts, rule 23). */
function streak(parent, w, h, o = {}) { return put(parent, G.plane(w, h), glow(0xffffff, { transparent: true, opacity: o.opacity ?? .85, depthWrite: false }), { ...o, noInk: true, shadow: false }); }
/** How far an object has travelled along its own +x axis (world space): drives wheel spin with no extra keys. */
const _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _f = new THREE.Vector3();
function travel(o) { o.updateWorldMatrix(true, false); o.getWorldPosition(_p); o.getWorldQuaternion(_q); _f.set(1, 0, 0).applyQuaternion(_q); return _p.x * _f.x + _p.z * _f.z; }

// ---------- twinkling star sparkles (luxury read) ----------
let starT = null;
function starTex() { if (starT) return starT; starT = ctex(64, 64, (x, w) => { const c = w / 2; const r = x.createRadialGradient(c, c, 0, c, c, c); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,246,210,.6)'); r.addColorStop(1, 'rgba(255,240,200,0)'); x.fillStyle = r; x.fillRect(0, 0, w, w);
  x.fillStyle = '#fff'; x.beginPath(); x.moveTo(c, 2); x.lineTo(c + 3, c - 3); x.lineTo(w - 2, c); x.lineTo(c + 3, c + 3); x.lineTo(c, w - 2); x.lineTo(c - 3, c + 3); x.lineTo(2, c); x.lineTo(c - 3, c - 3); x.fill(); }, { key: 'ep05star' }); return starT; }
function sparkles(parent, { n = 7, box = [.4, .5, .4], y0 = 0, size = .07, seed = 3, color = 0xfff0c0 } = {}) {
  const r = rng(seed), S = [];
  for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex(), color: hex(color), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    s.position.set((r() - .5) * box[0], y0 + r() * box[1], (r() - .5) * box[2]); s.userData.noInk = true; s.userData.practical = true; s.renderOrder = 7; parent.add(s); S.push({ s, ph: r() * 6.28, sp: 1.6 + r() * 2.2, sz: size * (.6 + r() * .7) }); }
  const f = (sec) => S.forEach(({ s, ph, sp, sz }) => { const k = Math.max(0, Math.sin(sec * sp + ph)); s.scale.setScalar(Math.max(.0001, sz * k * k)); s.material.rotation = sec * .8 + ph; });
  f(0); return f;
}

// =====================================================================================================
// Planar reflection (wet roads, polished floors). Same maths as three's Reflector (not shipped in lib/addons), plus a
// downward smear and a ripple so a wet street reads painted, and a fresnel so it is strongest at grazing angles.
// =====================================================================================================
const REF_V = `uniform mat4 texM; varying vec4 vUv; varying vec2 vL; varying vec3 vW;
  void main(){ vUv = texM * vec4(position, 1.); vL = position.xy; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const REF_F = `uniform sampler2D tMap; uniform sampler2D tMask; uniform vec3 tint; uniform float opacity, ripple, smear, time, fres, useMask, maskLo; uniform vec2 size;
  varying vec4 vUv; varying vec2 vL; varying vec3 vW;
  void main(){
    vec4 uv = vUv;
    float wob = sin(vL.x * 5.3 + time * 1.4) * .6 + sin(vL.y * 9.1 - time * 1.1 + vL.x * 1.7) * .4;
    uv.x += wob * ripple * uv.w;
    vec3 c = vec3(0.); float tot = 0.;
    for (int i = 0; i < 7; i++) { float k = float(i) / 6.; float wt = 1. - k * .75; c += texture2DProj(tMap, uv + vec4(0., (k - .15) * smear * uv.w, 0., 0.)).rgb * wt; tot += wt; }
    c /= tot;
    vec3 V = normalize(cameraPosition - vW); float f = mix(1., .35 + .65 * pow(1. - abs(V.y), 1.6), fres);
    float m = 1.; if (useMask > .5) m = mix(maskLo, 1., texture2D(tMask, vL / size + .5).r);
    gl_FragColor = vec4(c * tint, clamp(opacity * f * m, 0., 1.));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;
/**
 * A horizontal mirror w x d metres (local origin at its centre, lying flat, facing +y). Put it 2-3 mm above the floor it glazes.
 * o: { opacity (.45), tint (0xffffff), res (.5 of the frame), ripple (0: screen-space wobble, wet .004), smear (0: downward streak, wet .05),
 *      fres (0..1, how much more it shows at grazing angles, .6), mask (a canvas texture: white = full reflection, black = maskLo), maskLo (.35) }
 * Returns a Group (its mesh renders the scene from the mirrored camera every frame; mesh.userData.reflector = true).
 */
export function planarReflector(w, d, o = {}) {
  const g = new THREE.Group();
  const rt = new THREE.WebGLRenderTarget(64, 64); rt.texture.colorSpace = THREE.SRGBColorSpace;
  const U = { tMap: { value: rt.texture }, tMask: { value: o.mask || null }, texM: { value: new THREE.Matrix4() }, tint: { value: new THREE.Color(hex(o.tint ?? 0xffffff)) },
    opacity: { value: o.opacity ?? .45 }, ripple: { value: o.ripple ?? 0 }, smear: { value: o.smear ?? 0 }, time: { value: 0 }, fres: { value: o.fres ?? .6 },
    useMask: { value: o.mask ? 1 : 0 }, maskLo: { value: o.maskLo ?? .35 }, size: { value: new THREE.Vector2(w, d) } };
  const mat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: REF_V, fragmentShader: REF_F, transparent: true, depthWrite: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); mesh.rotation.x = -Math.PI / 2; mesh.renderOrder = 1;
  mesh.castShadow = false; mesh.receiveShadow = false; mesh.userData.noInk = true; mesh.userData.reflector = true; g.add(mesh);
  const vcam = new THREE.PerspectiveCamera(), plane = new THREE.Plane(), N = new THREE.Vector3(), RP = new THREE.Vector3(), CP = new THREE.Vector3(), RM = new THREE.Matrix4(),
    LA = new THREE.Vector3(), clip = new THREE.Vector4(), view = new THREE.Vector3(), tgt = new THREE.Vector3(), q = new THREE.Vector4(), sz = new THREE.Vector2();
  const res = o.res ?? .5; let busy = false;
  mesh.onBeforeRender = (r, scene, camera) => {
    if (busy || scene.overrideMaterial || !camera.isPerspectiveCamera) return;
    RP.setFromMatrixPosition(mesh.matrixWorld); CP.setFromMatrixPosition(camera.matrixWorld); RM.extractRotation(mesh.matrixWorld);
    N.set(0, 0, 1).applyMatrix4(RM); view.subVectors(RP, CP); if (view.dot(N) > 0) return;
    view.reflect(N).negate(); view.add(RP);
    RM.extractRotation(camera.matrixWorld); LA.set(0, 0, -1).applyMatrix4(RM); LA.add(CP);
    tgt.subVectors(RP, LA); tgt.reflect(N).negate(); tgt.add(RP);
    vcam.position.copy(view); vcam.up.set(0, 1, 0).applyMatrix4(RM).reflect(N); vcam.lookAt(tgt); vcam.far = camera.far; vcam.updateMatrixWorld(); vcam.projectionMatrix.copy(camera.projectionMatrix);
    U.texM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(vcam.projectionMatrix).multiply(vcam.matrixWorldInverse).multiply(mesh.matrixWorld);
    plane.setFromNormalAndCoplanarPoint(N, RP).applyMatrix4(vcam.matrixWorldInverse);
    clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant); const P = vcam.projectionMatrix.elements;
    q.x = (Math.sign(clip.x) + P[8]) / P[0]; q.y = (Math.sign(clip.y) + P[9]) / P[5]; q.z = -1; q.w = (1 + P[10]) / P[14];
    clip.multiplyScalar(2 / clip.dot(q)); P[2] = clip.x; P[6] = clip.y; P[10] = clip.z + 1 - .003; P[14] = clip.w;
    r.getDrawingBufferSize(sz); const W = Math.max(64, Math.round(sz.x * res)), H = Math.max(64, Math.round(sz.y * res)); if (rt.width !== W || rt.height !== H) rt.setSize(W, H);
    busy = true; mesh.visible = false; const prev = r.getRenderTarget(), sa = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
    r.setRenderTarget(rt); r.state.buffers.depth.setMask(true); r.clear(); r.render(scene, vcam);
    r.setRenderTarget(prev); r.shadowMap.autoUpdate = sa; mesh.visible = true; busy = false;
  };
  timeHook(g, (sec) => { U.time.value = sec; });
  g.userData.reflector = mesh; return g;
}

// =====================================================================================================
// champagne-bottle
// =====================================================================================================
function labelTex(text) {
  return ctex(512, 256, (x, w, h) => {
    x.fillStyle = '#f6ecd2'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c99a2e'; x.lineWidth = 10; x.strokeRect(10, 10, w - 20, h - 20); x.lineWidth = 3; x.strokeRect(24, 24, w - 48, h - 48);
    // a little crown
    x.fillStyle = '#c99a2e'; x.beginPath(); const cx = w / 2, cy = 66; x.moveTo(cx - 40, cy + 18); x.lineTo(cx - 44, cy - 14); x.lineTo(cx - 20, cy + 2); x.lineTo(cx, cy - 22); x.lineTo(cx + 20, cy + 2); x.lineTo(cx + 44, cy - 14); x.lineTo(cx + 40, cy + 18); x.fill();
    x.fillStyle = '#7a1a2a'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const words = text.split(' '); x.font = '900 62px Georgia, serif'; x.fillText(words[0] || '', w / 2, 128, w - 70); x.font = '900 46px Georgia, serif'; x.fillText(words.slice(1).join(' '), w / 2, 180, w - 90);
    x.fillStyle = '#c99a2e'; x.font = 'bold 22px Georgia, serif'; x.fillText('BRUT  ·  1990', w / 2, 220);
  }, { key: 'champLabel' + text });
}
const BOT_PROFILE = [[0, 0], [.044, 0], [.047, .006], [.047, .19], [.044, .215], [.033, .245], [.021, .27], [.0165, .285], [.0165, .325], [.019, .33], [.019, .34], [0, .34]];
const FOIL_PROFILE = [[.0215, .262], [.018, .28], [.0185, .325], [.021, .33], [.021, .347], [.012, .352], [0, .352]];
function lathe(pts, s = 1, seg = 28) { return new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r * s, y * s)), seg); }

register('champagne-bottle', { inkWidth: .006,
  tags: ['champagne', 'bottle', 'drink', 'luxury', 'gold', 'restaurant', 'rich', 'rich-system', 'ep05'], aliases: ['royal-reserve', 'gold-bottle'],
  desc: 'A $90K champagne bottle: deep green glossy glass, gold foil over the neck and cork, a cream label with a gold crown and ROYAL RESERVE in red serif type (made-up), a gold neck band, a hard white highlight streak down the body. 0.34 m tall (size scales), origin at the base centre, label faces +z. Grip points: body y .10 (attach {cast, hand} with at [0, -.10*size, 0]), neck y .29. open: the foil torn back, no cork, a curl of cold mist at the mouth. pour: tilts it neck-down toward +x and runs a pale gold stream straight down (world) from the mouth, with drops. sparkle: twinkling stars round it. Reads in a hand, on the cart and poking out of an open delivery-bag.',
  opts: { size: 'scale (1 = 0.34 m)', open: 'true = foil torn, cork out, mist at the mouth', pour: 'true = tilt neck-down toward +x and pour a stream (or a number: the tilt in rad, 2.0)', pourLen: 'stream length m (.3)', label: "label text ('ROYAL RESERVE')", glass: 'bottle colour (deep green 0x1d5a3c)', sparkle: 'true = twinkling stars round it', mist: 'false = no mist when open' },
  build: ({ size = 1, open = false, pour = false, pourLen = .3, label = 'ROYAL RESERVE', glass = 0x1d5a3c, sparkle = false, mist = true } = {}) => {
    const g = new THREE.Group(), b = group(g, { s: size }), anims = [];
    put(b, lathe(BOT_PROFILE), toonGloss(glass, { cut: .88, gloss: 1.3 }), {});
    if (!open) put(b, lathe(FOIL_PROFILE), goldM(), {});
    else { put(b, lathe(FOIL_PROFILE.slice(0, 3).concat([[.0185, .3], [0, .3]])), goldM(), {}); put(b, G.torus(.0175, .004, 16), toonGloss(glass, { cut: .88 }), { y: .34, rx: Math.PI / 2, noInk: true });
      put(b, G.cyl(.0165, .0165, .002, 16), toon(0xf6e7a8), { y: .337, noInk: true }); }   // the gold liquid at the mouth
    put(b, G.cyl(.0215, .0225, .016, 24, 1), goldM(), { y: .248 });   // neck band
    // the label: a curved patch on the front of the body
    const lab = new THREE.CylinderGeometry(.0478, .0478, .1, 32, 1, true, -1.05, 2.1);
    put(b, lab, toon(0xffffff, { map: labelTex(label) }), { y: .105, noInk: true });
    // a small gold neck label (crest)
    const neck = new THREE.CylinderGeometry(.034, .04, .024, 24, 1, true, -.8, 1.6); put(b, neck, toonGloss(0xc99a2e, { cut: .9 }), { y: .232, noInk: true });
    // highlight streaks (glossy glass)
    streak(b, .008, .16, { x: -.03, y: .1, z: .036, ry: -.75 }); streak(b, .004, .05, { x: -.012, y: .3, z: .015, ry: -.6, opacity: .7 });
    if (open && mist) { const M = []; const mm = new THREE.MeshBasicMaterial({ color: 0xf2f6ff, transparent: true, opacity: .55, depthWrite: false });
      for (let i = 0; i < 4; i++) { const s = put(b, G.sph(.012 + i * .004, 10, 8), mm, { y: .35 + i * .018, noInk: true, shadow: false }); M.push(s); }
      anims.push((sec) => M.forEach((s, i) => { s.position.x = Math.sin(sec * 1.6 + i) * .006 * i; s.position.y = .35 + ((i * .018 + sec * .02) % .07); })); }
    if (pour) {
      g.rotation.z = -(typeof pour === 'number' ? pour : 2.0);   // neck tips down toward +x
      const st = new THREE.Group(); g.add(st);
      const liq = new THREE.MeshBasicMaterial({ color: 0xf6dd88, transparent: true, opacity: .82, toneMapped: false });
      put(st, G.cyl(.004, .006, pourLen, 8), liq, { y: -pourLen / 2, noInk: true, shadow: false });
      const drops = []; for (let i = 0; i < 4; i++) drops.push(put(st, G.sph(.006, 8, 6), liq, { noInk: true, shadow: false }));
      const mouth = new THREE.Vector3();
      g.userData.update = (sec) => { anims.forEach((f) => f(sec)); g.updateWorldMatrix(true, false); mouth.set(.0, .345 * size, 0).applyMatrix4(g.matrixWorld);
        const inv = g.matrixWorld.clone().invert(); st.position.copy(mouth.clone().applyMatrix4(inv)); g.getWorldQuaternion(_q); st.quaternion.copy(_q.invert());
        drops.forEach((d, i) => { d.position.set(Math.sin(i * 2.1) * .006, -((sec * 1.4 + i * .25) % 1) * pourLen, 0); }); };
    }
    if (sparkle) anims.push(sparkles(g, { n: 6, box: [.26, .42, .26], y0: .02, size: .06, seed: 5 }));
    if (!g.userData.update) g.userData.update = (sec) => anims.forEach((f) => f(sec));
    g.userData.grip = { body: [0, .1 * size, 0], neck: [0, .29 * size, 0], mouth: [0, .345 * size, 0] };
    return g;
  } });

// =====================================================================================================
// champagne-flute
// =====================================================================================================
register('champagne-flute', { inkWidth: .004,
  tags: ['champagne', 'flute', 'glass', 'drink', 'toast', 'restaurant', 'luxury', 'ep05'], aliases: ['flute'],
  desc: 'A tall champagne flute (0.23 m): clear glass with a hard highlight, a thin stem, pale gold champagne with bubbles that rise (animated). Origin at the foot. Hold it by the stem: attach {cast, hand} with at [0, -.07, 0].',
  opts: { fill: '0..1 champagne level (.7)', bubbles: 'false = still', clink: 'sec: a tiny sparkle at the rim (a toast)' },
  build: ({ fill = .7, bubbles = true, clink = null } = {}) => {
    const g = new THREE.Group(), gl = glassM();
    put(g, G.cyl(.034, .036, .006, 24), gl, { y: .003 }); put(g, G.cyl(.0045, .0045, .095, 8), gl, { y: .05, noInk: true });
    const bowl = [[.006, .098], [.016, .11], [.024, .14], [.027, .19], [.028, .232]]; put(g, new THREE.LatheGeometry(bowl.map(([r, y]) => new THREE.Vector2(r, y)), 24), gl, {});
    const B = [];
    if (fill > 0) { const top = .105 + .12 * fill; const pr = bowl.filter(([, y]) => y < top).map(([r, y]) => [r * .88, y]); pr.push([.025 * .88, top], [0, top]); pr.unshift([0, .1]);
      put(g, new THREE.LatheGeometry(pr.map(([r, y]) => new THREE.Vector2(r, y)), 20), new THREE.MeshBasicMaterial({ color: 0xf3d77a, transparent: true, opacity: .85, toneMapped: false }), { noInk: true, shadow: false });
      if (bubbles) { const bm = glow(0xfffbe8); for (let i = 0; i < 6; i++) B.push(put(g, G.sph(.0028, 6, 4), bm, { noInk: true, shadow: false })); }
      g.userData.top = top; }
    streak(g, .004, .1, { x: -.016, y: .17, z: .02, ry: -.7 });
    const sp = clink != null ? sparkles(g, { n: 3, box: [.08, .03, .08], y0: .23, size: .07, seed: 8 }) : null;
    g.userData.update = (sec) => { B.forEach((b, i) => { const u = (sec * .6 + i / 6) % 1; b.position.set(Math.sin(i * 2.4) * .01, .11 + u * ((g.userData.top || .19) - .115), Math.cos(i * 2.4) * .01); });
      if (sp) { const k = c01(1 - Math.abs(sec - clink) / .35); sp(sec * 3); g.children.forEach((c) => { if (c.isSprite) c.scale.multiplyScalar(k); }); } };
    g.userData.update(0); return g;
  } });

// =====================================================================================================
// champagne-cart (gueridon)
// =====================================================================================================
function clothTex() {
  return ctex(512, 256, (x, w, h) => {
    x.fillStyle = '#fbf8f0'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 12; i++) { const gx = i * w / 12; const gr = x.createLinearGradient(gx, 0, gx + w / 12, 0); gr.addColorStop(0, 'rgba(160,150,190,.18)'); gr.addColorStop(.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(160,150,190,.12)'); x.fillStyle = gr; x.fillRect(gx, 0, w / 12, h); }   // soft folds
    x.fillStyle = '#d9a441'; x.fillRect(0, h - 40, w, 10); x.fillRect(0, h - 22, w, 4);   // gold embroidered band
    x.fillStyle = '#c99a2e'; for (let X = 8; X < w; X += 24) { x.beginPath(); x.arc(X, h - 52, 5, 0, 7); x.fill(); }
    x.fillStyle = '#d9a441'; x.fillRect(0, 6, w, 5);
  }, { key: 'ep05cloth' });
}
register('champagne-cart', { inkWidth: .008,
  tags: ['champagne', 'cart', 'trolley', 'gueridon', 'restaurant', 'luxury', 'gold', 'service', 'rich-system', 'ep05'], aliases: ['service-cart', 'gold-cart', 'gueridon'],
  desc: 'A restaurant service cart (gueridon) for the $90K bottle: a white cloth top with a gold embroidered band hanging to a skirt, a polished brass frame, a lower brass shelf, four brass casters, a brass push bar at the back (-x end). On top a silver ice bucket with ice and the ROYAL RESERVE bottle tilted in it, two champagne flutes, a folded napkin and a small gold RESERVED tent card. Travels toward +x. The casters ROLL by themselves as the cart moves (they read its world position, so a from/move slide or a moving set rolls them); twinkling sparkles round the bottle. 1.0 m long (x), .56 wide, top .82 m. Origin on the floor at the centre. Pusher: stand at [-.95, 0, 0] (local) facing +x; the push bar is at [-.6, .95, 0] (grips at z +-.2).',
  opts: { bottle: "true | 'open' | false", flutes: 'number of flutes on top (2)', sparkle: 'false = no twinkles', spin: "'auto' (casters roll with travel) | rad/s | 0", cloth: 'cloth colour (white)', bucket: 'false = bottle stands on the cloth' },
  build: ({ bottle = true, flutes = 2, sparkle = true, spin = 'auto', cloth = 0xfbf8f0, bucket = true } = {}) => {
    const g = new THREE.Group(), br = brassM(), anims = [];
    const L = 1.0, W = .56, TOP = .82;
    // brass frame: four posts, a top rim, a lower shelf
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) tube(g, [sx * (L / 2 - .04), .1, sz * (W / 2 - .04)], [sx * (L / 2 - .04), TOP - .02, sz * (W / 2 - .04)], .016, br);
    put(g, G.box(L - .04, .025, W - .04), br, { y: .26 }); put(g, G.box(L - .1, .006, W - .1), toon(0x3a2a40), { y: .275, noInk: true });
    // the cloth: a top slab and a skirt that hangs to y .44 on all four sides
    put(g, G.box(L + .04, .03, W + .04), toon(cloth), { y: TOP });
    const ct = clothTex(); const skirtH = TOP - .44;
    for (const [w, x, z, ry] of [[L + .04, 0, W / 2 + .022, 0], [L + .04, 0, -W / 2 - .022, Math.PI], [W + .04, L / 2 + .022, 0, Math.PI / 2], [W + .04, -L / 2 - .022, 0, -Math.PI / 2]]) {
      put(g, G.box(w, skirtH, .006), toon(cloth, { map: ct }), { x, y: TOP - skirtH / 2, z, ry }); }
    put(g, G.box(L + .06, .02, W + .06), goldM(), { y: TOP + .018, noInk: false });   // gold edge on the top
    // casters
    const wheels = [];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const c = group(g, { x: sx * (L / 2 - .06), z: sz * (W / 2 - .06) });
      tube(c, [0, .1, 0], [0, .16, 0], .012, br); put(c, G.box(.05, .03, .06), br, { y: .1 });
      const wh = group(c, { y: .055 }); put(wh, G.cyl(.05, .05, .03, 18), toon(0x2a2430), { rx: Math.PI / 2 }); put(wh, G.cyl(.022, .022, .034, 12), br, { rx: Math.PI / 2, noInk: true });
      put(wh, G.box(.07, .008, .036), br, { noInk: true }); wheels.push(wh); }
    // push bar at the back
    for (const sz of [-1, 1]) tube(g, [-L / 2 + .02, TOP, sz * .2], [-L / 2 - .1, .95, sz * .2], .013, br);
    tube(g, [-L / 2 - .1, .95, -.24], [-L / 2 - .1, .95, .24], .018, br);
    streak(g, .5, .006, { x: -L / 2 - .1, y: .962, z: 0, ry: Math.PI / 2, opacity: .7 });
    // on top
    const top = group(g, { y: TOP + .03 });
    if (bucket) { const bk = group(top, { x: .18, z: -.02 }); const sil = chromeM();
      put(bk, G.cyl(.105, .082, .2, 28), sil, { y: .1 }); put(bk, G.torus(.105, .009, 28), sil, { y: .2, rx: Math.PI / 2 });
      for (const s of [-1, 1]) put(bk, G.torus(.03, .007, 12, Math.PI), sil, { y: .16, z: s * .105, ry: s > 0 ? 0 : Math.PI, noInk: true });
      streak(bk, .012, .16, { x: -.06, y: .1, z: .082, ry: -.6 });
      const ice = toonGloss(0xd8f0ff, { cut: .9, transparent: true, opacity: .9 }), r = rng(4); for (let i = 0; i < 9; i++) put(bk, G.box(.04, .035, .04), ice, { x: (r() - .5) * .14, y: .195 + r() * .02, z: (r() - .5) * .14, ry: r() * 3, rx: r(), noInk: true });
      if (bottle) { const bt = raw('champagne-bottle', { open: bottle === 'open', size: 1.05 }); bt.position.set(-.01, .07, 0); bt.rotation.z = .32; bk.add(bt); anims.push((s) => bt.userData.update?.(s)); }
    } else if (bottle) { const bt = raw('champagne-bottle', { open: bottle === 'open' }); bt.position.set(.18, 0, 0); top.add(bt); anims.push((s) => bt.userData.update?.(s)); }
    for (let i = 0; i < flutes; i++) { const f = raw('champagne-flute', { fill: 0 }); f.position.set(-.18 - (i % 2) * .02, 0, (i % 2 ? -1 : 1) * .13); top.add(f); }
    // folded napkin and the tent card
    put(top, G.box(.14, .02, .1), toon(0xfbf8f0), { x: -.36, y: .01, z: -.08 }); put(top, G.box(.14, .004, .02), goldM(), { x: -.36, y: .021, z: -.08, noInk: true });
    const card = group(top, { x: -.36, z: .14, ry: -Math.PI / 2 }); const ctx = ctex(256, 128, (x, w, h) => { x.fillStyle = '#1c1430'; x.fillRect(0, 0, w, h); x.strokeStyle = '#e6c25a'; x.lineWidth = 6; x.strokeRect(6, 6, w - 12, h - 12); x.fillStyle = '#e6c25a'; x.font = 'italic 900 40px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('RESERVED', w / 2, h / 2 + 2); }, { key: 'ep05tent' });
    for (const s of [-1, 1]) put(card, G.box(.14, .07, .004), toon(0xffffff, { map: ctx }), { y: .03, z: s * .012, rx: s * .18 });
    if (sparkle) anims.push(sparkles(g, { n: 8, box: [.5, .55, .45], y0: TOP + .1, size: .07, seed: 9 }));
    const R = .05, spinF = (sec) => (spin === 'auto' ? travel(g) / R : (+spin || 0) * sec);
    g.userData.update = (sec) => { const a = -spinF(sec); wheels.forEach((w) => { w.rotation.z = a; }); anims.forEach((f) => f(sec)); };
    g.userData.points = { pushBar: [-.6, .95, 0], gripL: [-.6, .95, -.2], gripR: [-.6, .95, .2], pusher: [-.95, 0, 0], bottle: [.18, TOP + .3, -.02], top: TOP };
    return g;
  } });

// =====================================================================================================
// delivery-bike
// =====================================================================================================
register('delivery-bike', { inkWidth: .007,
  tags: ['bike', 'bicycle', 'delivery', 'ride', 'street', 'vehicle', 'eats', 'rich-system', 'ep05'], aliases: ['bicycle', 'pedal-bike'],
  desc: 'A pedal delivery bike, side view friendly: teal steel frame, black tyres with silver rims and spokes (8 per wheel, so the spin reads), mudguards, a brown saddle, swept-back bars with black grips and a bell, a front headlight with a soft beam, a red rear reflector, a chain and cranks with pedals, a kickstand, and a flat rear rack with the orange EATS delivery-bag strapped on (bag: the existing delivery-bag; bottle: the ROYAL RESERVE neck poking out of the open bag). Faces +x (front wheel at x +.52). Wheels .34 m radius. The wheels and pedals TURN by themselves as the bike moves (world position along its +x), so a prop slid with from/move rides properly; or give spin in rad/s. ' +
    'Rider points (local, also in userData.points): saddle top [-.2, 1.0, 0]; grips L [.36, 1.06, -.25] R [.36, 1.06, .25] (L = rider\'s left = -z); crank centre [0, .3, 0], crank .16 m; pedal positions live in userData.pedalL/pedalR (Object3D, read getWorldPosition). Overall 1.75 m long, 1.12 m tall at the bars.',
  opts: { color: 'frame colour (teal 0x2f8f86)', spin: "'auto' (default: wheels roll with travel) | rad/s | 0", bag: 'true (default) = delivery-bag on the rack', bagOpen: 'true = the bag flap open', bottle: "true | 'open' = the champagne neck out of the bag", light: 'false = headlight off', beam: 'false = no headlight beam', kickstand: 'true = stand down (parked)', lean: 'rad of lean (+ toward +z)' },
  build: ({ color = 0x23b59a, spin = 'auto', bag = true, bagOpen = false, bottle = false, light = true, beam = true, kickstand = false, lean = 0 } = {}) => {
    const root = new THREE.Group(), g = group(root, { rx: lean }), fr = toonGloss(color, { cut: .9, gloss: 1.0 }), blk = toon(0x22202c), sil = chromeM(), anims = [];
    const R = .34, FX = .52, RX = -.52, BB = [0, .3, 0], ST = [-.15, .82, 0], HT = [.4, .86, 0], HB = [.45, .66, 0];
    // wheels
    const wheels = [];
    for (const x of [RX, FX]) { const w = group(g, { x, y: R });
      put(w, G.torus(R - .022, .024, 36), blk, {}); put(w, G.torus(R - .05, .008, 36), sil, { noInk: true });
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI; tube(w, [Math.cos(a) * -(R - .05), Math.sin(a) * -(R - .05), 0], [Math.cos(a) * (R - .05), Math.sin(a) * (R - .05), 0], .0035, sil, { noInk: true, seg: 5 }); }
      put(w, G.cyl(.03, .03, .09, 14), sil, { rx: Math.PI / 2 }); wheels.push(w);
      const fg = put(g, G.torus(R + .03, .018, 20, Math.PI * .62), fr, { x, y: R, rz: x > 0 ? Math.PI * .12 : Math.PI * .26 }); fg.scale.z = 2.2; }
    // frame tubes
    for (const [a, b, r] of [[BB, HB, .024], [ST, HT, .02], [BB, ST, .022], [HB, HT, .026]]) tube(g, a, b, r, fr);
    for (const s of [-1, 1]) { tube(g, [BB[0], BB[1], s * .02], [RX, R, s * .05], .013, fr); tube(g, [ST[0] + .01, ST[1] - .05, s * .02], [RX, R, s * .05], .012, fr); tube(g, [HB[0], HB[1], s * .02], [FX, R, s * .05], .014, fr); }
    // seat post and saddle
    tube(g, ST, [-.19, .96, 0], .014, sil); put(g, G.rbox(.24, .05, .13, .022), toonGloss(0x2a2230, { cut: .9 }), { x: -.2, y: .975 });
    // stem, bars, grips, bell
    tube(g, HT, [.38, 1.02, 0], .016, sil); tube(g, [.38, 1.02, -.27], [.38, 1.02, .27], .013, sil);
    for (const s of [-1, 1]) put(g, G.cyl(.019, .019, .1, 12), blk, { x: .37, y: 1.04, z: s * .25, rx: Math.PI / 2 });
    put(g, G.sph(.025, 12, 8), sil, { x: .38, y: 1.05, z: -.15, s: [1, .6, 1] });
    // headlight (+ beam) and the rear reflector
    put(g, G.cyl(.04, .032, .07, 16), blk, { x: .5, y: .86, rz: Math.PI / 2 }); if (light) { put(g, G.cyl(.032, .032, .006, 16), glow(0xfff4c8), { x: .537, y: .86, rz: Math.PI / 2, noInk: true }); put(g, G.sph(.03, 12, 8), glow(0xfff4c8), { x: .54, y: .86, s: [.6, 1, 1], noInk: true }).userData.practical = true;
      if (beam) g.add(lightBeam({ from: [.55, .86, 0], to: [2.6, .02, 0], r0: .04, r1: .6, color: 0xfff0b8, strength: .22, dust: 0, ends: [.02, .35], nearFade: 1.6 })); }
    put(g, G.box(.012, .05, .07), glow(0xff3a3a), { x: -.86, y: .74, noInk: true });
    // chain ring, chain, cranks and pedals
    put(g, G.torus(.09, .01, 24), sil, { x: BB[0], y: BB[1], z: .05, noInk: true }); put(g, G.cyl(.09, .09, .006, 24), toon(0x5a5e70), { x: BB[0], y: BB[1], z: .05, rx: Math.PI / 2, noInk: true });
    for (const dy of [.09, -.09]) tube(g, [BB[0], BB[1] + dy, .055], [RX, R + dy * .45, .055], .006, toon(0x3a3c48), { noInk: true, seg: 5 });
    const crank = group(g, { x: BB[0], y: BB[1] }); const pedals = {};
    for (const [s, n] of [[1, 'pedalR'], [-1, 'pedalL']]) { const arm = group(crank, { rz: s > 0 ? 0 : Math.PI }); tube(arm, [0, 0, s * .07], [0, -.16, s * .09], .011, sil);
      const pd = group(arm, { y: -.16, z: s * .13 }); put(pd, G.box(.09, .02, .08), blk, {}); pedals[n] = pd; }
    // kickstand
    if (kickstand) tube(g, [-.1, .3, .06], [-.25, 0, .22], .012, blk); else tube(g, [-.1, .3, .06], [-.42, .22, .07], .012, blk);
    // rear rack
    put(g, G.box(.5, .02, .26), blk, { x: -.62, y: .8 }); for (let i = 0; i < 4; i++) put(g, G.box(.5, .012, .012), sil, { x: -.62, y: .815, z: -.09 + i * .06, noInk: true });
    for (const s of [-1, 1]) { tube(g, [-.86, .8, s * .12], [RX, R, s * .06], .01, blk); tube(g, [-.38, .8, s * .12], [ST[0], ST[1] - .1, s * .03], .01, blk); }
    if (bag) { const S = 1.35, bg = raw('delivery-bag', { open: bagOpen }); bg.scale.setScalar(S); bg.position.set(-.62, .81 + .42 * S, 0); bg.rotation.y = 0; g.add(bg);
      for (const s of [-1, 1]) put(g, G.box(.012, .45, .02), toon(0x2a2430), { x: -.62 + s * .16, y: .81 + .2, z: 0, noInk: true, s: [1, 1, 18] });   // strap down round the bag
      if (bottle) { const bt = raw('champagne-bottle', { open: bottle === 'open', size: 1.15 }); bt.position.set(-.6, 1.02, .03); bt.rotation.z = .22; bt.rotation.x = .12; g.add(bt); anims.push((s) => bt.userData.update?.(s)); } }
    const spinF = (sec) => (spin === 'auto' ? travel(root) / R : (+spin || 0) * sec);
    root.userData.update = (sec) => { const a = -spinF(sec); wheels.forEach((w) => { w.rotation.z = a; }); crank.rotation.z = a * .42; for (const p of Object.values(pedals)) p.rotation.z = -crank.rotation.z - p.parent.rotation.z; anims.forEach((f) => f(sec)); };
    root.userData.pedalL = pedals.pedalL; root.userData.pedalR = pedals.pedalR;
    root.userData.points = { saddle: [-.2, 1.0, 0], gripL: [.36, 1.06, -.25], gripR: [.36, 1.06, .25], crank: [0, .3, 0], crankLen: .16, bagTop: [-.62, 1.24, 0] };
    return root;
  } });

// =====================================================================================================
// bike-helmet
// =====================================================================================================
register('bike-helmet', { inkWidth: .006,
  tags: ['helmet', 'bike', 'delivery', 'ride', 'ep05'], aliases: ['cycle-helmet'],
  desc: 'A bike helmet to carry under one arm: a rounded shell with three dark vent slots, a short brim at the front (+x), black straps with a buckle hanging below. 0.3 m long, 0.16 tall. Origin at the centre of the rim; held under the arm it sits about [0, -.05, 0] from the hand (attach {cast, hand}).',
  opts: { color: 'shell colour (0xef7d2a orange to match the EATS bag)' },
  build: ({ color = 0xef7d2a } = {}) => {
    const g = new THREE.Group(), sh = toon(color);
    const shell = put(g, new THREE.SphereGeometry(.13, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), sh, {}); shell.scale.set(1.18, 1.1, .92);
    put(g, G.torus(.128, .012, 28), toon(0x2a2430), { rx: Math.PI / 2, s: [1.18, .92, 1] });
    for (let i = -1; i <= 1; i++) put(g, G.box(.12, .012, .022), toon(0x2a2430), { x: -.01, y: .135, z: i * .045, noInk: true });
    const vz = put(g, new THREE.SphereGeometry(.16, 20, 4, Math.PI - .75, 1.5, Math.PI / 2 - .3, .3), toon(color, { side: THREE.DoubleSide }), { y: -.012, noInk: true }); vz.scale.set(1.22, .7, .95);   // visor lip at the front
    for (const s of [-1, 1]) tube(g, [.03, 0, s * .11], [.0, -.12, s * .02], .005, toon(0x22202c), { noInk: true, seg: 5 }); put(g, G.box(.03, .02, .02), toon(0x22202c), { y: -.125, noInk: true });
    streak(g, .012, .1, { x: -.03, y: .105, z: .085, rx: -.6, ry: -.4 });
    return g;
  } });

// =====================================================================================================
// single-flower
// =====================================================================================================
register('single-flower', { inkWidth: .004,
  tags: ['flower', 'rose', 'daisy', 'date', 'gift', 'romance', 'ep05'], aliases: ['rose', 'single-rose'],
  desc: 'One flower to hold: a red rose (layered petals, a green calyx) or a daisy, on a 0.4 m stem with two leaves and a thorn or two. Origin at the grip, one third up the stem; the bloom is at y .27. Attach {cast, hand} with at [0, 0, 0]; tip it with rz to hold it out. wrap: a twist of clear cellophane with a red ribbon round the grip.',
  opts: { kind: "'rose' (default) | 'daisy'", color: 'rose colour (0xd8202e)', wrap: 'true = cellophane and a ribbon', droop: 'rad the bloom nods (.15)' },
  build: ({ kind = 'rose', color = 0xd8202e, wrap = false, droop = .15 } = {}) => {
    const g = new THREE.Group(), stem = toon(0x3f8a45), leaf = toon(0x4f9c50);
    const pts = [[0, -.13, 0], [.005, .05, 0], [.01, .2, 0], [.02, .26, 0]].map((v) => new THREE.Vector3(...v)); put(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, .0045, 6), stem, {});
    for (const [y, s] of [[.02, 1], [.1, -1]]) { const l = put(g, G.sph(.03, 12, 8), leaf, { x: s * .022, y, rz: s * -.9, s: [1, .35, .55] }); l.position.z = .003; }
    for (const y of [-.06, .07]) put(g, G.cone(.004, .012, 6), stem, { x: .004, y, rz: -1.2, noInk: true });
    const head = group(g, { x: .02, y: .27, rz: -droop });
    if (kind === 'daisy') { head.rotation.x = .95; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; put(head, G.sph(.012, 10, 6), toon(0xfbfaf4), { x: Math.cos(a) * .026, y: .01, z: Math.sin(a) * .026, ry: -a, s: [2.2, .35, .9] }); }
      put(head, G.sph(.014, 14, 10), toon(0xf5c84a), { y: .014, s: [1, .6, 1] }); }
    else { const pm = toon(color), dk = toon(new THREE.Color(hex(color)).multiplyScalar(.62).getHex());
      put(head, G.cone(.02, .03, 12), toon(0x3f8a45), { y: .005, rx: Math.PI });
      for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; put(head, G.sph(.014, 8, 6), toon(0x3f8a45), { x: Math.cos(a) * .018, y: .006, z: Math.sin(a) * .018, s: [1.6, .4, .8], ry: -a, noInk: true }); }   // sepals
      put(head, G.cyl(.026, .02, .05, 16), dk, { y: .035 });                                     // the cup of the bloom
      for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; put(head, G.sph(.026, 14, 10), pm, { x: Math.cos(a) * .02, y: .04, z: Math.sin(a) * .02, ry: -a, s: [.55, 1.1, 1.05] }); }   // outer petals
      put(head, G.sph(.02, 12, 10), dk, { y: .06, s: [1, .8, 1] }); put(head, G.torus(.011, .005, 10), pm, { y: .07, rx: Math.PI / 2, noInk: true });   // the tight centre
      streak(head, .004, .022, { x: -.016, y: .045, z: .03, ry: -.5, opacity: .55 }); }
    if (wrap) { const cel = new THREE.MeshBasicMaterial({ color: 0xe8f4ff, transparent: true, opacity: .3, depthWrite: false, side: THREE.DoubleSide }); put(g, new THREE.ConeGeometry(.06, .2, 14, 1, true), cel, { y: .02, rx: Math.PI, noInk: true, shadow: false });
      put(g, G.torus(.012, .004, 10), toon(0xd8202e), { y: -.06, rx: Math.PI / 2 }); put(g, G.box(.04, .03, .004), toon(0xd8202e), { x: .015, y: -.075, rz: .5, noInk: true }); }
    return g;
  } });

// =====================================================================================================
// kitchen bits: kettle, fruit-bowl, kitchen-mug
// =====================================================================================================
register('kettle', { inkWidth: .006,
  tags: ['kettle', 'kitchen', 'stove', 'home', 'tea', 'ep05'], aliases: ['tea-kettle'],
  desc: 'A round enamel stove-top kettle (red by default) with a black knob on the lid, a curved spout toward +x, a black arched handle and a hard white highlight. 0.22 m tall, origin at the base. steam: wisps out of the spout.',
  opts: { color: 'enamel colour (0xd8342a)', steam: 'true = steam from the spout' },
  build: ({ color = 0xd8342a, steam = false } = {}) => {
    const g = new THREE.Group(), en = toon(color), blk = toon(0x22202c);
    put(g, lathe([[0, 0], [.085, 0], [.1, .03], [.1, .08], [.085, .12], [.05, .14], [0, .145]], 1, 28), en, {});
    put(g, G.cyl(.045, .05, .015, 20), en, { y: .145 }); put(g, G.sph(.018, 12, 8), blk, { y: .165 });
    tube(g, [.08, .05, 0], [.15, .12, 0], .016, en); tube(g, [.15, .12, 0], [.17, .135, 0], .012, en);
    put(g, G.torus(.075, .01, 16, Math.PI), blk, { y: .15 });
    streak(g, .01, .06, { x: -.055, y: .075, z: .086, ry: -.6 });
    if (steam) { const s = raw('steam', { h: .22, n: 3 }); s.position.set(.17, .14, 0); s.scale.setScalar(.7); g.add(s); }
    return g;
  } });

register('fruit-bowl', { inkWidth: .006,
  tags: ['fruit', 'bowl', 'kitchen', 'home', 'table', 'ep05'], aliases: ['bowl-of-fruit'],
  desc: 'A shallow blue-and-white bowl piled with fruit: oranges, a red apple, a green apple, a few grapes. 0.3 m across, origin at the base.',
  opts: { bowl: 'bowl colour (0x3f7aba)' },
  build: ({ bowl = 0x3f7aba } = {}) => {
    const g = new THREE.Group();
    put(g, lathe([[0, 0], [.06, 0], [.06, .01], [.15, .06], [.155, .075], [.14, .07], [.05, .02], [0, .02]], 1, 28), toonGloss(bowl, { cut: .92 }), {});
    put(g, G.torus(.148, .006, 28), toon(0xf6f2ea), { y: .07, rx: Math.PI / 2, noInk: true });
    for (const [x, z, c, r] of [[-.05, .02, 0xf28a1e, .042], [.05, -.03, 0xf28a1e, .04], [.0, -.07, 0xd8202e, .038], [.07, .05, 0x7bbf5a, .036], [-.02, .08, 0xf28a1e, .038]]) put(g, G.sph(r, 16, 12), toonGloss(c, { cut: .93, gloss: .7 }), { x, y: .06 + r * .7, z });
    for (let i = 0; i < 6; i++) put(g, G.sph(.014, 8, 6), toon(0x7a3a8a), { x: .08 + (i % 2) * .02, y: .1 + Math.floor(i / 2) * .012, z: -.07 + (i % 3) * .015, noInk: true });
    return g;
  } });

function mugTex(pattern, base) {
  return ctex(512, 160, (x, w, h) => {
    x.fillStyle = base; x.fillRect(0, 0, w, h);
    if (pattern === 'dots') { x.fillStyle = '#e2463b'; for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { x.beginPath(); x.arc(i * 32 + (j % 2) * 16 + 8, j * 40 + 20, 8, 0, 7); x.fill(); } }
    else if (pattern === 'stripes') { x.fillStyle = '#26337e'; for (let j = 0; j < 4; j++) x.fillRect(0, 18 + j * 38, w, 12); }
    else if (pattern === 'mom') { x.fillStyle = '#e2463b'; x.font = '900 70px Helvetica, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('#1 MOM', w * .44, h / 2 + 4);
      x.beginPath(); const cx = w * .44 + 140, cy = h / 2; x.moveTo(cx, cy + 22); x.bezierCurveTo(cx - 40, cy - 6, cx - 18, cy - 34, cx, cy - 12); x.bezierCurveTo(cx + 18, cy - 34, cx + 40, cy - 6, cx, cy + 22); x.fill(); }
    else if (pattern === 'flowers') { const r = rng(6); for (let i = 0; i < 14; i++) { const cx = r() * w, cy = 20 + r() * (h - 40); x.fillStyle = ['#f2a6b3', '#f5c84a', '#7ed3a0'][i % 3]; for (let k = 0; k < 5; k++) { x.beginPath(); x.arc(cx + Math.cos(k * 1.256) * 9, cy + Math.sin(k * 1.256) * 9, 7, 0, 7); x.fill(); } x.fillStyle = '#fff6e6'; x.beginPath(); x.arc(cx, cy, 5, 0, 7); x.fill(); } }
    x.fillStyle = 'rgba(0,0,0,.08)'; x.fillRect(0, h - 10, w, 10);
  }, { key: 'ep05mug' + pattern + base });
}
register('kitchen-mug', { inkWidth: .005,
  tags: ['mug', 'cup', 'kitchen', 'home', 'toast', 'mom', 'ep05'], aliases: ['mom-mug', 'mismatched-mug'],
  desc: 'A homely mug, 0.11 m tall, the handle toward +x: pattern "mom" (cream with a red #1 MOM and a heart), "dots" (white with red polka dots), "stripes" (yellow with navy bands), "flowers" (mint with little flowers), "plain". fill: champagne (pale gold with bubbles), coffee or tea showing at the rim. Origin at the base; hold it by the body with attach {cast, hand: "holdR"} at [-.06, -.05, 0] or by the handle. Two different patterns make the mismatched pair for the toast.',
  opts: { pattern: "'mom' | 'dots' | 'stripes' | 'flowers' | 'plain'", color: 'base colour (each pattern has its own)', fill: "'champagne' | 'coffee' | 'tea' | null", chip: 'true = a little chip out of the rim' },
  build: ({ pattern = 'mom', color = null, fill = null, chip = false } = {}) => {
    const g = new THREE.Group(), base = color != null ? '#' + new THREE.Color(hex(color)).getHexString() : { mom: '#f6eedc', dots: '#fbfaf4', stripes: '#f5c84a', flowers: '#bfe8d2', plain: '#7fb0e0' }[pattern] || '#f6eedc';
    const m = toon(base);
    put(g, G.cyl(.048, .044, .11, 28), m, { y: .055 });
    put(g, new THREE.CylinderGeometry(.0485, .0445, .1, 32, 1, true, -1.9, 3.8), toon(0xffffff, { map: mugTex(pattern, base) }), { y: .056, noInk: true });
    put(g, G.torus(.03, .011, 14), m, { x: .052, y: .06 });
    if (fill) { const col = { champagne: 0xf3d77a, coffee: 0x5a3220, tea: 0xb8743a }[fill] || 0xf3d77a; put(g, G.cyl(.042, .042, .004, 24), fill === 'champagne' ? glow(col) : toon(col), { y: .1, noInk: true });
      if (fill === 'champagne') for (let i = 0; i < 6; i++) put(g, G.sph(.004, 6, 4), glow(0xfffbe8), { x: Math.cos(i) * .025, y: .103, z: Math.sin(i * 1.7) * .025, noInk: true }); }
    if (chip) put(g, G.box(.016, .012, .01), toon(0x22202c), { x: -.03, y: .108, z: .036, ry: .6, noInk: true });
    streak(g, .006, .07, { x: -.03, y: .06, z: .042, ry: -.6, opacity: .8 });
    return g;
  } });
