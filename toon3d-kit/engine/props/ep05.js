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
