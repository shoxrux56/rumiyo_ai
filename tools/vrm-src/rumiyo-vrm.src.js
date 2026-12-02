import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { VRMLoaderPlugin, VRMUtils } from "@pixiv/three-vrm";
import { VRMAnimationLoaderPlugin, createVRMAnimationClip } from "@pixiv/three-vrm-animation";

// Rumiyo 3D ustoz. Avvalgi (protsedural) harakatlar + VRMA harakat yozuvlari (turish, salom, poza, V-belgi, ta'zim).
const eo = THREE.WebGLRenderer, to = THREE.Scene, xt = THREE.PerspectiveCamera, Ei = THREE.DirectionalLight, po = THREE.AmbientLight,
  nt = THREE.Object3D, b = THREE.Vector3, Ht = THREE.Box3, at = THREE.MathUtils, vt = THREE.SRGBColorSpace,
  Eo = GLTFLoader, Nd = VRMLoaderPlugin, nn = VRMUtils;
const Zt = (i, e, t) => Math.max(e, Math.min(t, i));
const vs = {idle:{angry:0,happy:0,sad:0,relaxed:.35,surprised:0,shake:0,bob:.1,flush:0,head:0},speak:{angry:0,happy:.22,sad:0,relaxed:.18,surprised:0,shake:0,bob:.25,flush:.08,head:0},angry:{angry:1,happy:0,sad:0,relaxed:0,surprised:0,shake:1,bob:.2,flush:1,head:.05},laugh:{angry:0,happy:1,sad:0,relaxed:0,surprised:0,shake:0,bob:1,flush:.2,head:-.05},cry:{angry:0,happy:0,sad:1,relaxed:0,surprised:0,shake:.15,bob:.2,flush:.1,head:.18},happy:{angry:0,happy:.85,sad:0,relaxed:.3,surprised:0,shake:0,bob:.6,flush:.1,head:-.04},warm:{angry:0,happy:.45,sad:0,relaxed:.4,surprised:0,shake:0,bob:.35,flush:0,head:-.02}};
const gy = ["angry", "happy", "sad", "relaxed", "surprised"];
const DEF_ANIMS = { idle: "vrm/anim/idle.vrma?v=1", idle2: "vrm/anim/idle2.vrma?v=1", greet: "vrm/anim/greet.vrma?v=1",
  pose: "vrm/anim/pose.vrma?v=2", vsign: "vrm/anim/vsign.vrma?v=2", bow: "vrm/anim/bow.vrma?v=2" };
// Talking Tom uslubidagi qo'shimcha harakatlar (Mixamo/VRoid yozuvlari, siqilgan)
for (const k of ["idle3", "talk", "cheer", "victory", "thanks", "salute", "hello2", "lookaway", "dismiss", "crazy", "handup", "reach", "showoff", "shoot", "spin", "squat"])
  DEF_ANIMS[k] = "vrm/anim/" + k + ".vrma?v=1";
for (const k of ["idle", "idle2", "greet"]) DEF_ANIMS[k] = DEF_ANIMS[k].replace("?v=1", "?v=2");
const ANIM_SKIP = { greet: 2.3 };

// ---------- Qo'lda yozilgan harakatlar (litsenziyasiz, o'zimizniki). Burchaklar: [x, y, z]; y/z VRM0 uchun avtomatik teskari ----------
const AL = [0, 0.15, -1.25], AR = [0, -0.15, 1.25];          // tinch: qo'llar pastda
const mir = (a) => [a[0], -a[1], -a[2]];
function rep(n, f) { const o = []; for (let k = 0; k < n; k++) o.push(...f(k)); return o; }
const SYN = {
  clap: () => { const op = { leftUpperArm: [0, 0.95, -1.05], rightUpperArm: [0, -0.95, 1.05], leftLowerArm: [0, 1.25, 0], rightLowerArm: [0, -1.25, 0] },
    cl = { leftUpperArm: [0, 1.2, -1.0], rightUpperArm: [0, -1.2, 1.0], leftLowerArm: [0, 1.45, 0], rightLowerArm: [0, -1.45, 0] };
    return [[0, {}], [0.35, op], ...rep(5, (k) => [[0.5 + k * 0.36, cl], [0.68 + k * 0.36, op]]), [2.6, {}]]; },
  // chapakning boshqa turlari (har safar bir xil bo'lmasin)
  clap2: () => { const op = { leftUpperArm: [0, 1.0, -0.62], rightUpperArm: [0, -1.0, 0.62], leftLowerArm: [0, 1.85, 0], rightLowerArm: [0, -1.85, 0], head: [0.06, 0, 0.1], spine: [0.04, 0, 0] },
    cl = Object.assign({}, op, { leftUpperArm: [0, 1.22, -0.58], rightUpperArm: [0, -1.22, 0.58], leftLowerArm: [0, 2.0, 0], rightLowerArm: [0, -2.0, 0], spine: [-0.02, 0, 0] });
    return [[0, {}], [0.3, op], ...rep(4, (k) => [[0.42 + k * 0.26, cl], [0.55 + k * 0.26, op]]), [1.9, op], [2.3, {}]]; },
  clap3: () => { const op = { leftUpperArm: [0, 0.8, -1.15], rightUpperArm: [0, -0.8, 1.15], leftLowerArm: [0, 1.1, 0], rightLowerArm: [0, -1.1, 0], head: [-0.1, 0, -0.12] },
    cl = Object.assign({}, op, { leftUpperArm: [0, 1.02, -1.12], rightUpperArm: [0, -1.02, 1.12], leftLowerArm: [0, 1.25, 0], rightLowerArm: [0, -1.25, 0], head: [-0.16, 0, -0.12] });
    return [[0, {}], [0.4, op], ...rep(4, (k) => [[0.6 + k * 0.45, cl], [0.8 + k * 0.45, op]]), [2.6, {}]]; },
  think: () => { const p = { rightUpperArm: [0, -0.75, 1.15], rightLowerArm: [0, -2.35, 0], leftUpperArm: [0, 0.75, -1.2], leftLowerArm: [0, 1.5, 0], head: [-0.12, 0.12, 0.14], neck: [-0.05, 0.05, 0.04] };
    return [[0, {}], [0.5, p], [1.4, Object.assign({}, p, { head: [-0.16, 0.2, 0.18] })], [2.6, p], [3.1, {}]]; },
  shrug: () => { const p = { leftUpperArm: [0, 0.35, -0.85], rightUpperArm: [0, -0.35, 0.85], leftLowerArm: [0, 1.3, 0], rightLowerArm: [0, -1.3, 0], leftShoulder: [0, 0, 0.18], rightShoulder: [0, 0, -0.18], head: [0, 0, 0.16] };
    return [[0, {}], [0.4, p], [1.3, p], [1.8, {}]]; },
  yes: () => [[0, {}], ...rep(3, (k) => [[0.2 + k * 0.42, { head: [0.28, 0, 0], neck: [0.1, 0, 0] }], [0.41 + k * 0.42, { head: [-0.05, 0, 0] }]]), [1.6, {}]],
  no: () => [[0, {}], ...rep(3, (k) => [[0.2 + k * 0.4, { head: [0, 0.38, 0], neck: [0, 0.1, 0] }], [0.4 + k * 0.4, { head: [0, -0.38, 0], neck: [0, -0.1, 0] }]]), [1.6, {}]],
  cheeks: () => { const p = { leftUpperArm: [0, 0.75, -0.75], rightUpperArm: [0, -0.75, 0.75], leftLowerArm: [0, 2.2, 0], rightLowerArm: [0, -2.2, 0], head: [0.05, 0, 0.12] };
    return [[0, {}], [0.45, p], [1.0, Object.assign({}, p, { head: [0.05, 0, -0.12] })], [1.6, Object.assign({}, p, { head: [0.05, 0, 0.12] })], [2.2, p], [2.7, {}]]; },
  facepalm: () => { const p = { rightUpperArm: [0, -0.7, 0.75], rightLowerArm: [0, -2.45, 0], head: [0.3, 0, 0], neck: [0.12, 0, 0], leftUpperArm: AL };
    return [[0, {}], [0.45, p], [1.0, Object.assign({}, p, { head: [0.3, -0.15, 0] })], [1.5, Object.assign({}, p, { head: [0.3, 0.15, 0] })], [1.9, p], [2.4, {}]]; },
  dance: () => rep(4, (k) => { const s = k % 2 ? 1 : -1;
      return [[k * 0.9, { hips: [0, 0.2 * s, 0.08 * s], spine: [0, -0.1 * s, -0.1 * s], head: [0, 0.15 * s, 0.12 * s], leftUpperArm: [0, 0.3, s > 0 ? 0.6 : -0.6], rightUpperArm: [0, -0.3, s > 0 ? 0.6 : -0.6], leftLowerArm: [0, 0.9, 0], rightLowerArm: [0, -0.9, 0] }],
        [k * 0.9 + 0.45, { hips: [0, 0, 0], spine: [0.05, 0, 0], head: [-0.05, 0, 0], leftUpperArm: [0, 0.3, -0.3], rightUpperArm: [0, -0.3, 0.3], leftLowerArm: [0, 1.2, 0], rightLowerArm: [0, -1.2, 0] }]]; }).concat([[3.8, {}]]),
  wave1: () => { const up = { rightUpperArm: [0, -0.25, -0.75], rightLowerArm: [0, -0.35, 0.35] }, up2 = { rightUpperArm: [0, -0.25, -0.75], rightLowerArm: [0, -0.35, -0.35] };
    return [[0, {}], [0.35, up], ...rep(3, (k) => [[0.55 + k * 0.4, up2], [0.75 + k * 0.4, up]]), [2.0, up], [2.4, {}]]; },
  // pastdagi «Darslar» tugmasini ko'rsatish: chap qo'li pastga-o'ngga cho'zilgan, boshi o'sha tomonga egilgan, barmog'i bilan ikki marta "u yerda!" qiladi
  pointdown: () => { const p = { leftUpperArm: [0, 0.75, -0.4], leftLowerArm: [0, 0.15, 0], leftHand: [0, 0, 0.2], head: [-0.18, 0.18, 0.12], neck: [-0.05, 0.05, 0], spine: [0, 0.06, 0.05] };
    const q = Object.assign({}, p, { leftUpperArm: [0, 0.82, -0.52] });
    return [[0, {}], [0.4, p], [0.7, q], [1.0, p], [1.3, q], [1.6, p], [2.4, p], [2.9, {}]]; },
  // yig'lash: ikki qo'l bilan ko'zini artadi, boshi egilgan, yelkalari hiqillab silkinadi
  cry: () => { const p = { leftUpperArm: [0, 0.5, -0.12], rightUpperArm: [0, -0.5, 0.12], leftLowerArm: [0, 2.55, 0], rightLowerArm: [0, -2.55, 0], head: [-0.22, 0, 0], neck: [-0.08, 0, 0], spine: [-0.05, 0, 0] };
    const q = Object.assign({}, p, { head: [-0.3, 0, 0.04], spine: [-0.1, 0, 0], leftShoulder: [0, 0, 0.1], rightShoulder: [0, 0, -0.1] });
    return [[0, {}], [0.45, p], ...rep(5, (k) => [[0.75 + k * 0.42, q], [0.96 + k * 0.42, p]]), [3.0, p], [3.5, {}]]; },
  // qah-qah kulish: orqaga tashlanadi, bir qo'li qornida, ikkinchisi og'zida, yelkalari silkinadi
  laughb: () => { const p = { rightUpperArm: [0.2, -0.55, 1.0], rightLowerArm: [0, -1.75, 0], leftUpperArm: [0, 0.72, -0.85], leftLowerArm: [0, 2.25, 0], head: [0.2, 0, 0.06], spine: [0.08, 0, 0] };
    const q = Object.assign({}, p, { head: [0.08, 0, 0.1], spine: [-0.02, 0, 0], leftShoulder: [0, 0, 0.08], rightShoulder: [0, 0, -0.08] });
    return [[0, {}], [0.35, p], ...rep(5, (k) => [[0.55 + k * 0.3, q], [0.7 + k * 0.3, p]]), [2.3, p], [2.8, {}]]; },
  point: () => { const p = { rightUpperArm: [0, -1.2, 0.35], rightLowerArm: [0, -0.15, 0], head: [-0.05, 0, 0] };
    return [[0, {}], [0.35, p], [1.6, p], [2.0, {}]]; },
};
function synClip(name, vrm, I) {
  const ks = SYN[name](), bones = new Set();
  ks.forEach(([, p]) => Object.keys(p).forEach((b) => bones.add(b)));
  const tracks = [];
  bones.forEach((bn) => {
    const node = vrm.humanoid.getNormalizedBoneNode(bn);
    if (!node) return;
    const rest = bn === "leftUpperArm" ? AL : bn === "rightUpperArm" ? AR : [0, 0, 0];
    const times = [], vals = [], e = new THREE.Euler(), q = new THREE.Quaternion();
    ks.forEach(([t, p]) => { const a = p[bn] || rest; e.set(a[0], I * a[1], I * a[2]); q.setFromEuler(e); times.push(t); vals.push(q.x, q.y, q.z, q.w); });
    tracks.push(new THREE.QuaternionKeyframeTrack(node.name + ".quaternion", times, vals));
  });
  return new THREE.AnimationClip("syn_" + name, ks[ks.length - 1][0], tracks);
}

// ---------- Yuz ifodalari: ko'z qisish, til chiqarish, uyalib qizarish, hayratda ko'zni katta ochish ----------
const FACE_OFF = { mouth: [0, -0.002, 0.1], cheekL: [0.032, 0.033, 0.094], cheekR: [-0.032, 0.033, 0.094], tearL: [0.037, 0.044, 0.094], tearR: [-0.037, 0.044, 0.094] };
function tearTex() {
  const c = document.createElement("canvas"); c.width = 32; c.height = 48; const x = c.getContext("2d");
  const gr = x.createLinearGradient(0, 0, 0, 48); gr.addColorStop(0, "rgba(150,210,255,.2)"); gr.addColorStop(1, "rgba(120,195,255,.95)");
  x.fillStyle = gr; x.beginPath(); x.moveTo(16, 2); x.bezierCurveTo(22, 20, 28, 28, 28, 35); x.arc(16, 35, 12, 0, Math.PI); x.bezierCurveTo(4, 28, 10, 20, 16, 2); x.fill();
  x.fillStyle = "rgba(255,255,255,.85)"; x.beginPath(); x.arc(12, 33, 3.5, 0, 7); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function cheekTex() {
  const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d");
  const gr = x.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, "rgba(255,80,110,.95)"); gr.addColorStop(0.55, "rgba(255,105,130,.55)"); gr.addColorStop(1, "rgba(255,120,140,0)");
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = 2; for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(20 + k * 9, 40); x.lineTo(26 + k * 9, 26); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function makeFaceFx(vrm) {
  const head = vrm.humanoid.getRawBoneNode("head");
  if (!head) return null;
  vrm.scene.updateMatrixWorld(!0);
  const H = new THREE.Vector3(); head.getWorldPosition(H);
  const put = (obj, off) => { const w = H.clone().add(new THREE.Vector3(off[0], off[1], off[2])); head.add(obj); obj.position.copy(head.worldToLocal(w)); const q = new THREE.Quaternion(); head.getWorldQuaternion(q); obj.quaternion.copy(q.invert()); };
  const tex = cheekTex();
  const cheeks = ["cheekL", "cheekR"].map((k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.046, 0.03), new THREE.MeshBasicMaterial({ map: tex, transparent: !0, opacity: 0, depthWrite: !1 }));
    m.renderOrder = 5; put(m, FACE_OFF[k]); m.visible = !1; return m;
  });
  const tg = new THREE.Mesh(new THREE.SphereGeometry(0.013, 16, 10), new THREE.MeshStandardMaterial({ color: 0xff5f7e, roughness: 0.45 }));
  tg.scale.set(1, 0.42, 1.25); const tw = new THREE.Group(); tw.add(tg); put(tw, FACE_OFF.mouth); tw.visible = !1;
  const tt = tearTex();
  const tears = ["tearL", "tearR"].map((k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.009, 0.0135), new THREE.MeshBasicMaterial({ map: tt, transparent: !0, opacity: 0, depthWrite: !1 }));
    m.renderOrder = 6; put(m, FACE_OFF[k]); m.userData.y0 = m.position.clone(); m.visible = !1; return m;
  });
  return { cheeks, tongue: tw, tg, tears };
}
const fxEnv = (f) => (f ? Math.min(1, f.t / 0.15, Math.max(0, f.T - f.t) / 0.25) : 0);
// harakat fayllari model turgan joydan olinadi (masalan, GitHub Pages: .../rumiyo3d/anim/...)
function baseAnims(e) {
  const u = (e && e.url) || "", b = e && e.base ? e.base : /^https?:\/\//.test(u) ? u.replace(/[?#].*$/, "").replace(/[^/]*$/, "") : "";
  if (!b) return DEF_ANIMS;
  const o = {}; for (const k in DEF_ANIMS) o[k] = DEF_ANIMS[k].replace(/^vrm\//, b); return o;
}
// harakat amplitudasini kamaytiradi: har kadrdagi burilishni trekning o'rtacha holatiga k darajada yaqinlashtiradi (k=0.42 -> 42% harakat qoladi)
function calmClip(clip, k) {
  const q = new THREE.Quaternion(), m = new THREE.Quaternion();
  for (const t of clip.tracks) {
    if (!/\.quaternion$/.test(t.name)) continue;
    const v = t.values, n = v.length / 4; if (n < 2) continue;
    let x = 0, y = 0, z = 0, w = 0;
    for (let i = 0; i < n; i++) { const s = v[i * 4 + 3] * v[3] + v[i * 4] * v[0] + v[i * 4 + 1] * v[1] + v[i * 4 + 2] * v[2] < 0 ? -1 : 1; x += s * v[i * 4]; y += s * v[i * 4 + 1]; z += s * v[i * 4 + 2]; w += s * v[i * 4 + 3]; }
    m.set(x, y, z, w).normalize();
    for (let i = 0; i < n; i++) { q.fromArray(v, i * 4); m.clone().slerp(q, k).toArray(v, i * 4); }
  }
}
function dirOf(u) { return String(u).replace(/[?#].*$/, "").replace(/[^/]*$/, ""); }
// .vrm/.vrma faylining .gz nusxasini olib, brauzerning o'zida ochadi. Bo'lmasa null (oddiy fayl yuklanadi)
async function fetchGz(url) {
  if (typeof DecompressionStream === "undefined" || !/\.vrma?(\?|#|$)/.test(url)) return null;
  try {
    const r = await fetch(String(url).replace(/(\.vrma?)(\?|#|$)/, "$1.gz$2"));
    if (!r.ok) return null;
    const ab = await r.arrayBuffer(), u8 = new Uint8Array(ab, 0, 2);
    if (u8[0] !== 0x1f || u8[1] !== 0x8b) return ab;           // server o'zi ochib bergan
    return await new Response(new Blob([ab]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  } catch (e) { return null; }
}
function setRot(o, x, y, z) { o.rotation.set(x, y, z); }
function addRot(o, x, y, z) { o.rotation.x += x; o.rotation.y += y; o.rotation.z += z; }

function _y(i, e = {}) {
  let t = e.url || "vrm/rumiyo.vrm";
  i.style.position = "relative";
  let n = document.createElement("canvas");
  (n.style.cssText =
    "width:100%;height:100%;display:block;touch-action:manipulation"),
    i.appendChild(n);
  let s = document.createElement("div");
  (s.style.cssText =
    "position:absolute;inset:0;pointer-events:none;opacity:0;background:radial-gradient(circle at 50% 45%,rgba(255,40,30,.0) 30%,rgba(255,30,20,.55) 100%);mix-blend-mode:multiply"),
    i.appendChild(s);
  let r = document.createElement("div");
  (r.textContent = "\u{1F4A2}"),
    (r.style.cssText =
      "position:absolute;right:12%;top:10%;font-size:34px;opacity:0;pointer-events:none;transform-origin:center"),
    i.appendChild(r);
  let o = [0, 1].map((O) => {
      let ee = document.createElement("div");
      return (
        (ee.textContent = "\u{1F4A7}"),
        (ee.style.cssText = `position:absolute;top:31%;${O ? "right" : "left"}:35%;font-size:18px;opacity:0;pointer-events:none`),
        i.appendChild(ee),
        ee
      );
    }),
    a = new eo({
      canvas: n,
      alpha: !0,
      antialias: !0,
      powerPreference: "default",
    }),
    l = [2, 1.5, 1, 0.8, 0.62],     // aniqlik: avval yuqori (telefon ekranida tiniq), sekin bo'lsa o'zi pasayadi
    c = 0;
  a.setPixelRatio(Math.min(window.devicePixelRatio || 1, l[0])),
    (a.outputColorSpace = vt);
  let u = new to(),
    h = new xt(24, 1, 0.1, 20),
    d = new Ei(16774642, 1.45);                       // asosiy yorug'lik: biroz iliq
  d.position.set(0.6, 1.2, 1.4), u.add(d);
  let f = new Ei(15265535, 0.55);                   // yumshoq to'ldiruvchi: salqin
  f.position.set(-1, 0.4, 1), u.add(f), u.add(new po(16777215, 0.5));
  u.add(new THREE.HemisphereLight(14741503, 16764108, 0.35));   // osmon/yer: tabiiy rang
  { const rim = new Ei(16777215, 0.9); rim.position.set(-0.4, 1.6, -1.6); u.add(rim);   // orqadan: soch va yelka chetida yorqin chiziq
    const rim2 = new Ei(16766166, 0.5); rim2.position.set(0.9, 1.2, -1.2); u.add(rim2); }
  let _ = new nt();
  u.add(_);
  let v = null,
    m = !1,
    p = !1,
    S = {},
    T = {};
  for (let O in vs.idle) (S[O] = vs.idle[O]), (T[O] = vs.idle[O]);
  let g = {
      emo: "idle",
      talking: !1,
      ana: null,
      buf: null,
      lvl: 0,
      open: 0,
      blink: 0,
      nextBlink: 1.6,
      look: { x: 0, y: 0 },
      lookT: { x: 0, y: 0 },
      intro: 0,
      wave: 0,
      hold: 0,
      pokeEmo: null,
      t0: performance.now(),
      last: performance.now(),
      raf: 0,
      onFail: null,
      view: "face",
      g: 0,
      tilt: 0,
      nod: 0,
    },
    P = null,
    w = 0,
    R = 1.4,
    I = 1,
    E = {
      face: null,
      body: null,
      bust: { p: new b(), l: new b() },
      cp: new b(),
      cl: new b(),
    };
  const FX = { o: null };       // yuz ifodalari: { wink|tongue|blush|wow: {t, T} }
  // ---------- VRMA (haqiqiy harakat yozuvlari) qatlami ----------
  let AN = {
    on: !1, mx: null, idle: [], cur: null, curName: "", busy: 0, idleT: 18,
    clips: {}, vrma: {}, list: Object.assign({}, baseAnims(e), e.anims || {}), last: {},
  };
  const animLoader = new Eo();
  animLoader.register((Q) => new VRMAnimationLoaderPlugin(Q));
  function loadVrma(name) {
    if (AN.vrma[name]) return AN.vrma[name];
    const url = AN.list[name];
    if (!url) return Promise.resolve(null);
    AN.vrma[name] = new Promise((res) => {
      const ok = (g) => res((g.userData.vrmAnimations || [])[0] || null), bad = () => res(null);
      fetchGz(url).then((buf) => { if (buf) animLoader.parse(buf, dirOf(url), ok, bad); else animLoader.load(url, ok, void 0, bad); });
    });
    return AN.vrma[name];
  }
  function clipOf(name) {
    if (!v || !AN.mx) return Promise.resolve(null);
    if (AN.clips[name] && AN.clips[name].vrm === v) return Promise.resolve(AN.clips[name].act);
    if (SYN[name]) {      // qo'lda yozilgan harakat: fayl yuklanmaydi
      try {
        const clip = THREE.AnimationUtils.makeClipAdditive(synClip(name, v, I), 0);   // asosiy harakat ustiga qo'shiladi (oyoq-tana joyida qoladi)
        const act = AN.mx.clipAction(clip); act.blendMode = THREE.AdditiveAnimationBlendMode; act.syn = !0;
        AN.clips[name] = { vrm: v, act }; return Promise.resolve(act);
      }
      catch (err) { console.warn("SYN:", name, err); return Promise.resolve(null); }
    }
    return loadVrma(name).then((va) => {
      if (!va || !v || !AN.mx) return null;
      try {
        const clip = createVRMAnimationClip(va, v);
        // ifoda (yuz) va qarash treklari olib tashlanadi: yuz, og'iz va ko'zni o'zimiz boshqaramiz
        clip.tracks = clip.tracks.filter((t) => !/expression|lookAt/i.test(t.name) && !/\.position$/.test(t.name));   // joyidan siljimaydi, sakramaydi
        if (name === "talk") calmClip(clip, 0.42);     // gapirish yozuvi juda keng: qo'llar keng siltanib, tana yon tomonga og'ardi — muloyim qilamiz
        const act = AN.mx.clipAction(clip);
        AN.clips[name] = { vrm: v, act };
        return act;
      } catch (err) {
        console.warn("VRMA:", name, err);
        return null;
      }
    });
  }
  function playIdle(name) {
    clipOf(name).then((act) => {
      if (!act) return;
      AN.base = act; AN.baseName = name;
      if (AN.busy > 0 && AN.on) return;            // imo-ishora tugagach shu holatga qaytadi
      act.reset().setLoop(THREE.LoopRepeat, Infinity).setEffectiveWeight(1).play();
      if (AN.cur && AN.cur !== act) AN.cur.crossFadeTo(act, 0.8, !1);
      AN.cur = act; AN.curName = name; AN.on = !0;
    });
  }
  function playOnce(name, force) {
    if (!AN.on || (AN.busy > 0 && !force)) return !1;
    const now = performance.now();
    if (!force && AN.last[name] && now - AN.last[name] < 8000) return !1;
    if (force && AN.busy > 0 && AN.gest) { try { AN.gest.fadeOut(0.25); } catch {} }
    AN.last[name] = now;
    clipOf(name).then((act) => {
      if (!act || !AN.cur) return;
      if (act.syn) {         // qo'shimcha (additive) harakat: asosiy holat o'chmaydi
        act.reset().setLoop(THREE.LoopOnce, 1); act.clampWhenFinished = !1; act.setEffectiveWeight(1).fadeIn(0.15).play();
        AN.busy = act.getClip().duration;
        return;
      }
      const back = AN.base || AN.cur, backName = AN.baseName || AN.curName;
      AN.gest = act; const tok = (AN.gtok = (AN.gtok || 0) + 1);
      if (AN.base === act) return;
      act.reset().setLoop(THREE.LoopOnce, 1); act.clampWhenFinished = !0; act.setEffectiveWeight(1).play();
      act.time = ANIM_SKIP[name] || 0;      // ba'zi yozuvlar cho'kkalab boshlanadi: o'sha qismini o'tkazib yuboramiz
      (AN.cur || back).crossFadeTo(act, 0.35, !1);
      AN.busy = act.getClip().duration - (ANIM_SKIP[name] || 0);
      AN.cur = act;
      setTimeout(() => {
        if (!AN.mx || tok !== AN.gtok) return;       // orada boshqa harakat boshlangan
        const bk = AN.base || back, bkn = AN.baseName || backName;
        bk.reset().play(); act.crossFadeTo(bk, 0.5, !1); AN.cur = bk; AN.curName = bkn; AN.gest = null;
        setTimeout(() => { try { act.stop(); } catch {} }, 600);
      }, Math.max(300, (act.getClip().duration - (ANIM_SKIP[name] || 0) - 0.45) * 1e3));
    });
    return !0;
  }
  function startAnims() {
    AN.mx = new THREE.AnimationMixer(v.scene); AN.sq = null; AN.cur = null; AN.on = !1; AN.busy = 0; AN.clips = {};
    playIdle("idle");
    // fonda faqat eng kerakli harakatlar oldindan yuklanadi; qolganlari birinchi kerak bo'lganda (telefon internetini band qilmaydi)
    setTimeout(() => { ["talk", "greet", "idle2", "thanks", "cheer"].forEach((n, k) => setTimeout(() => loadVrma(n), k * 700)); }, 4000);
  }
  function y() {
    let O = i.clientWidth,
      ee = i.clientHeight;
    return !O || !ee
      ? !1
      : (n.width !== Math.round(O * a.getPixelRatio()) &&
          (a.setSize(O, ee, !1),
          (h.aspect = O / ee),
          h.updateProjectionMatrix()),
        !0);
  }
  function C() {
    let O = Math.tan(at.degToRad(12)),
      ee = h.aspect || 0.5,
      Q = Math.max(0.33 / (O * ee), 0.575 / O),
      ae = 2 * Q * O,
      he = R + 0.16,
      Pe = he - 0.23 * ae;
    E.bust.p.set(w, Pe, Q), E.bust.l.set(w, Pe, 0);
  }
  let k = !1,
    B = null;
  function W(O) {
    if (k) {
      B = O;
      return;
    }
    (k = !0), (p = !1), i.classList.remove("vrm-ready");
    let ee = () => {
      if (((k = !1), B)) {
        let Q = B;
        (B = null), W(Q);
      }
    };
    const ML = new Eo().register((Q) => new Nd(Q));
    const onOk =
        (Q) => {
          try {
            if (v) {
              u.remove(v.scene);
              try {
                nn.deepDispose(v.scene);
              } catch {}
              v = null;
            }
            (v = Q.userData.vrm),
              nn.removeUnnecessaryVertices(Q.scene),
              nn.combineSkeletons && nn.combineSkeletons(Q.scene),
              nn.rotateVRM0(v),
              u.add(v.scene),
              v.scene.traverse((Ze) => {
                (Array.isArray(Ze.material)
                  ? Ze.material
                  : Ze.material
                    ? [Ze.material]
                    : []
                ).forEach((pt) => {
                  pt.isMToonMaterial && pt.isOutline && (pt.visible = c < 2);   // anime chegara chizig'i: tiniq ko'rinish (sekin telefonda o'chadi)
                }),
                  (Ze.frustumCulled = !1);
              });
            let ae = v.humanoid.getNormalizedBoneNode("head");
            P = ae;
            let he = new b();
            ae.getWorldPosition(he),
              (R = he.y),
              (w = he.x),
              v.scene.updateMatrixWorld(!0);
            let Pe = new Ht().setFromObject(v.scene),
              Qe = Math.max(0.5, Pe.max.y - Pe.min.y),
              Ve = (Pe.min.y + Pe.max.y) / 2;
            (E.face = {
              p: new b(w, R + 0.01, 1.32),
              l: new b(w, R - 0.065, 0),
            }),
              (E.body = {
                p: new b(
                  w,
                  Ve + Qe * 0.04,
                  (Qe * 0.5) / Math.tan(at.degToRad(12)),
                ),
                l: new b(w, Ve, 0),
              }),
              (E.half = {      // gapirganda: boshdan sonning o'rtasigacha (yuz va og'iz kattaroq ko'rinadi, qo'llar ham ko'rinadi)
                p: new b(w, Pe.max.y - Qe * 0.3, (Qe * 0.66 * 0.5) / Math.tan(at.degToRad(12))),
                l: new b(w, Pe.max.y - Qe * 0.31, 0),
              }),
              g.view === "bust" && C(),
              E.cp.copy(E[g.view].p),
              E.cl.copy(E[g.view].l),
              h.position.copy(E.cp),
              h.lookAt(E.cl),
              v.lookAt && (v.lookAt.target = _),
              (I = v.meta && v.meta.metaVersion === "0" ? -1 : 1),
              (m = !1),
              (p = !0),
              (ve = performance.now() + 1500),
              (se = 0),
              (ie = 0),
              i.classList.add("vrm-ready"),
              (FX.o = (() => { try { return makeFaceFx(v); } catch (err) { console.warn("FX:", err); return null; } })()),
              startAnims();
          } catch (ae) {
            console.warn("VRM:", ae),
              (v = null),
              (m = !0),
              g.onFail && g.onFail();
          }
          ee();
        };
    const onErr = () => {
          (m = !0), g.onFail && g.onFail(), ee();
        };
    // siqilgan (.gz) nusxa 2.4 barobar kichik: 3.4 MB o'rniga 1.4 MB yuklanadi, brauzer o'zi ochadi
    fetchGz(O).then((buf) => { if (buf) ML.parse(buf, dirOf(O), onOk, onErr); else ML.load(O, onOk, void 0, onErr); });
  }
  W(t);
  function J(O) {
    vs[O] || (O = "speak"), (g.emo = O);
    (O === "laugh" || O === "happy") && Math.random() < 0.5 && playOnce("pose");
    for (let ee in vs[O]) T[ee] = vs[O][ee];
  }
  function X() {
    if (g.ana) {
      g.buf || (g.buf = new Uint8Array(g.ana.fftSize)),
        g.ana.getByteTimeDomainData(g.buf);
      let O = 0;
      for (let ee = 0; ee < g.buf.length; ee++) {
        let Q = (g.buf[ee] - 128) / 128;
        O += Q * Q;
      }
      return Zt(Math.sqrt(O / g.buf.length) * 6.5, 0, 1);
    }
    if (g.talking) {
      let O = (performance.now() - g.t0) / 1e3;
      return Zt(
        0.45 +
          0.4 * Math.sin(O * 13) * Math.sin(O * 5.3 + 1) +
          0.15 * Math.sin(O * 31),
        0.05,
        1,
      );
    }
    return 0;
  }
  function LF(t, dt) {
    let s =
      LF.s ||
      (LF.s = {
        p: 0,
        a: 0,
        gl: 0,
        gt: 4,
        gx: 0,
        gy: 0,
        sx: 0,
        sy: 0,
        nx: 0,
        ex: 0,
        ey: 0,
        et: 6,
        sr: 9,
        sk: 0,
      });
    let sp = g.talking || g.ana ? 1 : 0;
    s.gt -= dt;
    if (s.gt <= 0) {
      s.gt = 2.2 + Math.random() * 4;
      s.gl = 0.9 + Math.random() * 0.9;
      s.gx = (Math.random() - 0.5) * 1.5;
      s.gy = (Math.random() - 0.3) * 0.9;
    }
    s.gl > 0 && (s.gl -= dt);
    let gk = s.gl > 0 ? Math.sin(Math.min(1, s.gl / 1.3) * Math.PI) : 0;
    s.nx -= dt;
    if (s.nx <= 0) {
      s.nx = 0.35 + Math.random() * 1.5;
      s.sx = (Math.random() - 0.5) * 0.1;
      s.sy = (Math.random() - 0.5) * 0.055;
    }
    let kk = 1 - Math.exp(-dt * 28);
    s.ex += (s.sx - s.ex) * kk;
    s.ey += (s.sy - s.ey) * kk;
    let da = g.lvl - s.p;
    s.p = g.lvl;
    s.a += (Math.max(0, da * 10) - s.a) * (1 - Math.exp(-dt * 9));
    s.et -= dt;
    if (s.et <= 0) {
      s.et = 2.4 + Math.random() * 4.2;
      let r = Math.random();
      if (!(g.tilt > 0 || g.nod > 0 || g.wave > 0)) {
        r < 0.35
          ? (g.tilt = 1.4)
          : r < 0.7
            ? (g.nod = 1)
            : r < 0.82 && (s.shk = 1.1);
      }
    }
    s.sr -= dt;
    if (s.sr <= 0) {
      s.sr = 5 + Math.random() * 6;
      s.sk = 1;
    }
    s.sk > 0 && (s.sk = Math.max(0, s.sk - dt / 1.3));
    let shr = s.sk > 0 ? Math.sin(Math.min(1, s.sk) * Math.PI) * 0.1 : 0;
    s.shk > 0 && (s.shk = Math.max(0, s.shk - dt));
    let shkv =
      s.shk > 0
        ? Math.sin(Math.min(1, s.shk / 1.1) * Math.PI) * Math.sin(t * 10) * 0.11
        : 0;
    s.gs = s.gs || { t: 2, d: 0, k: 0, r: 0, l: 0 };
    let G = s.gs;
    G.t -= dt;
    if (G.t <= 0) {
      G.k = 1 + Math.floor(Math.random() * 7);
      G.d = 0.9 + Math.random() * 0.8;
      G.p = G.d;
      G.t = sp ? 0.7 + Math.random() * 1.5 : 3 + Math.random() * 4;
      G.amp = sp ? 1 : 0.6;
    }
    let ge = 0;
    G.d > 0 &&
      ((G.d -= dt),
      (ge = Math.sin(Math.min(1, Math.max(0, G.d / G.p)) * Math.PI) * G.amp));
    let gr = 0,
      gl = 0;
    G.k === 1
      ? (gr = ge)
      : G.k === 2
        ? (gl = ge)
        : G.k === 3
          ? ((gr = ge), (gl = ge * 0.85))
          : G.k === 4
            ? (gr = ge * 0.6)
            : G.k === 5
              ? ((gr = ge), (gl = ge * 0.35))
              : G.k === 6
                ? ((gl = ge), (gr = ge * 0.35))
                : ((gr = ge * 1.2), (gl = ge * 1.2));
    s.kr = (s.kr || 0) + (gr - (s.kr || 0)) * (1 - Math.exp(-dt * 10));
    s.kl = (s.kl || 0) + (gl - (s.kl || 0)) * (1 - Math.exp(-dt * 10));
    return {
      gr: s.kr,
      gl: s.kl,
      hx:
        Math.sin(t * 0.37) * 0.03 +
        Math.sin(t * 0.91 + 2) * 0.015 +
        gk * s.gy * 0.12 -
        s.a * 0.06 * sp,
      hy:
        Math.sin(t * 0.29 + 1) * 0.07 * (1 - 0.5 * sp) +
        Math.sin(t * 0.73) * 0.03 +
        gk * s.gx * 0.35 +
        Math.sin(t * 2.1) * 0.02 * sp +
        shkv,
      hz: Math.sin(t * 0.43 + 0.7) * 0.05 + s.a * Math.sin(t * 3) * 0.05 * sp,
      ex: s.ex + gk * s.gx * 0.5,
      ey: s.ey + gk * s.gy * 0.2,
      cz: Math.sin(t * 0.5) * 0.015,
      cy:
        Math.sin(t * 0.33) * 0.07 * (1 - 0.3 * sp) +
        (sp ? Math.sin(t * 1.1) * 0.03 : 0),
      sh: Math.sin(t * 1.9) * 0.025 + shr,
      wz: Math.sin(t * 0.21) * 0.05 + Math.sin(t * 0.57) * 0.02,
    };
  }
  let K = (O) => v && v.humanoid.getNormalizedBoneNode(O),
    z = 0,
    se = 0,
    ie = 0,
    ve = performance.now();
  function Be(O, ee) {
    if (!z || O - ve < 2500) return;
    let Q = O - z;
    if (!(Q > 1e3) && (se++, Q > ee * 1.7 && ie++, se >= 30)) {
      let ae = ie >= 12;
      (se = 0),
        (ie = 0),
        ae &&
          (c < l.length - 1
            ? (c++,
              a.setPixelRatio(Math.min(window.devicePixelRatio || 1, l[c])),
              (ve = O))
            : g.onFail && !m && ((m = !0), g.onFail("slow")));
    }
  }
  function $e(O) {
    if (((g.raf = requestAnimationFrame($e)), !v || document.hidden || !y())) {
      (g.last = O), (z = 0);
      return;
    }
    let Q =
      g.talking ||
      g.ana ||
      g.wave > 0 ||
      g.tilt > 0 ||
      g.nod > 0 ||
      g.hold > 0 ||
      g.intro > 0
        ? 33
        : 50;
    if (z && O - z < Q - 3) return;
    Be(O, Q), (z = O);
    let ae = Math.min(0.1, (O - g.last) / 1e3);
    g.last = O;
    let he = (O - g.t0) / 1e3,
      Pe = 1 - Math.exp(-ae * 8),
      LV = LF(he, ae);
    for (let Ie in S) S[Ie] += (T[Ie] - S[Ie]) * Pe;
    g.hold > 0 &&
      ((g.hold -= ae), g.hold <= 0 && ((g.hold = 0), J(g.pokeEmo || "idle"))),
      g.intro > 0 && (g.intro = Math.max(0, g.intro - ae)),
      g.wave > 0 && (g.wave = Math.max(0, g.wave - ae)),
      g.tilt > 0 && (g.tilt = Math.max(0, g.tilt - ae)),
      g.nod > 0 && (g.nod = Math.max(0, g.nod - ae));
    let Qe = g.intro > 0 ? Math.sin(Math.min(1, g.intro / 1) * Math.PI) : 0;
    if ((g.view === "bust" && C(), E[g.view])) {
      let Ie = 1 - Math.exp(-ae * 5);
      g.tz = g.tz || 0; g.tzT = g.tzT || 0;
      g.talking ? (g.tzT = 1.6) : (g.tzT = Math.max(0, g.tzT - ae));   // gap tugagach 1.6 s kutib, keyin qaytadi
      g.tz += ((g.view === "body" && g.zoomTalk && E.half && g.tzT > 0 ? 1 : 0) - g.tz) * (1 - Math.exp(-ae * 1.8));
      let tp = E[g.view].p, tl = E[g.view].l;
      if (g.tz > 0.001 && E.half) { tp = (g._tp || (g._tp = new b())).copy(tp).lerp(E.half.p, g.tz); tl = (g._tl || (g._tl = new b())).copy(tl).lerp(E.half.l, g.tz); }
      E.cp.lerp(tp, Ie),
        E.cl.lerp(tl, Ie),
        h.position.copy(E.cp),
        h.lookAt(E.cl);
    }
    if (AN.mx) {
      // three.js mikseri qiymat o'zgarmasa suyakka yozmaydi: identity() bilan tozalasak, harakat "qotgan" paytlarda qo'llar T-pozaga ketib qolardi.
      // Shuning uchun oldingi kadrdagi mikser natijasini qaytaramiz, keyin mikser yangilaydi va natijani saqlaymiz.
      const AB = ["neck", "head", "leftUpperArm", "rightUpperArm", "leftLowerArm", "rightLowerArm"], sq = AN.sq || (AN.sq = {});
      for (const nm of AB) { const bn = K(nm); bn && (sq[nm] ? bn.quaternion.copy(sq[nm]) : bn.quaternion.identity()); }
      AN.mx.update(ae);
      for (const nm of AB) { const bn = K(nm); bn && (sq[nm] || (sq[nm] = bn.quaternion.clone())).copy(bn.quaternion); }
      AN.busy > 0 && (AN.busy = Math.max(0, AN.busy - ae));
      const spk = g.lvl > 0.05;
      AN.spk = spk ? Math.min(2, (AN.spk || 0) + ae) : Math.max(-2, (AN.spk || 0) - ae * 1.2);
      if (AN.on && AN.spk > 0.6 && AN.baseName !== "talk") playIdle("talk");                 // gapira boshladi: qo'llari bilan gapiradi
      else if (AN.on && AN.spk < -0.8 && AN.baseName === "talk") playIdle(AN.rest || "idle"); // jim bo'ldi: tinch turishga qaytadi
      if (AN.on && !AN.busy && AN.baseName !== "talk") {
        AN.idleT -= ae;
        if (AN.idleT <= 0) {
          AN.idleT = 14 + Math.random() * 14;
          const r = Math.random();
          if (r < 0.12) FX.wink = { t: 0, T: 0.9 };
          else if (r < 0.3) playOnce("lookaway");
          else { const nx = ["idle", "idle2", "idle3"].filter((x) => x !== AN.baseName)[Math.random() < 0.5 ? 0 : 1]; AN.rest = nx; playIdle(nx); }
        }
      }
    }
    let Ve = X();
    g.lvl += (Ve - g.lvl) * (1 - Math.exp(-ae * 22));
    let Ze = g.lvl * 1.3;
    S.bob > 0.8 &&
      g.emo === "laugh" &&
      (Ze = 0.45 + 0.4 * Math.abs(Math.sin(he * 16))),
      (g.open += (Zt(Ze, 0, 1) - g.open) * (1 - Math.exp(-ae * 26)));
    let U = v.expressionManager,
      pt = 0.5 + 0.5 * Math.sin(he * 5.7),
      ze = 0.5 + 0.5 * Math.sin(he * 3.1 + 1.3);
    U.setValue("aa", Zt(g.open * (0.75 + 0.25 * pt), 0, 1)),
      U.setValue("oh", Zt(g.open * 0.45 * ze, 0, 1)),
      U.setValue("ih", Zt(g.open * 0.25 * (1 - pt), 0, 1)),
      U.setValue("ee", 0),
      U.setValue("ou", Zt(g.open * 0.15 * (1 - ze), 0, 1));
    for (let Ie of gy)
      U.setValue(Ie, Zt(S[Ie] + (Ie === "surprised" ? Qe * 0.9 : 0), 0, 1));
    (g.nextBlink -= ae),
      g.nextBlink <= 0 && g.blink === 0 && (g.blink = 1e-4),
      g.blink > 0 &&
        ((g.blink += ae / 0.15),
        g.blink >= 2 &&
          ((g.blink = 0),
          (g.nextBlink =
            Math.random() < 0.22 ? 0.28 : 1.6 + Math.random() * 3.8)));
    let We = g.blink > 0 ? (g.blink < 1 ? g.blink : 2 - g.blink) : 0;
    // TINGLASH: o'quvchi gapirayotganda ustoz diqqat bilan eshitadi
    g.lsn = g.lsn || 0; g.lsn += ((g.listenOn && !g.talking ? 1 : 0) - g.lsn) * (1 - Math.exp(-ae * 3));
    g.ul = (g.ul || 0) * Math.exp(-ae * 4);
    if (g.lsn > 0.05) {
      g.lnT = (g.lnT == null ? 1.5 : g.lnT) - ae;
      if (g.lnT <= 0 && !(g.nod > 0) && !(g.tilt > 0)) {        // har 1.8-3.5 soniyada: "ha-ha, tushunyapman" deb bosh irg'aydi yoki boshini egadi
        Math.random() < 0.7 ? (g.nod = 0.55) : (g.tilt = 1.4);
        g.lnT = 1.8 + Math.random() * 1.7;
      }
      if (g.nextBlink > 2.2) g.nextBlink = 0.8 + Math.random() * 1.4;   // eshitganda tez-tez pirpiraydi
    }
    const sq = g.lsn * (0.16 + 0.06 * Math.sin(he * 0.7));     // ko'zlar sal qisilgan, diqqatli
    U.setValue("blink", S.happy > 0.7 ? 0.6 : Math.max(We, sq));
    if (g.lsn > 0.05) U.setValue("happy", Math.max(S.happy || 0, 0.22 * g.lsn));      // yengil tabassum
    for (const k of ["wink", "tongue", "blush", "wow", "xd", "tears"]) if (FX[k]) { FX[k].t += ae; if (FX[k].t >= FX[k].T) FX[k] = null; }
    {
      const ew = fxEnv(FX.wink), et = fxEnv(FX.tongue), eb = fxEnv(FX.blush), eo = fxEnv(FX.wow), ex = fxEnv(FX.xd);
      if (ew > 0) { U.setValue("blink", 0); U.setValue(I < 0 ? "blinkLeft" : "blinkRight", ew); U.setValue("happy", Math.max(S.happy, 0.45 * ew)); }
      else { U.setValue("blinkLeft", 0); U.setValue("blinkRight", 0); }
      if (U.getExpression) { eo <= 0 && U.getExpression("Surprised") && U.setValue("Surprised", 0); U.getExpression("Extra") && U.setValue("Extra", ex); }
      if (ex > 0) { U.setValue("blink", 0); U.setValue("aa", Math.max(g.open * 0.75, 0.55 * ex)); }
      if (eo > 0) { U.getExpression && U.getExpression("Surprised") && U.setValue("Surprised", eo); 
        U.setValue("surprised", Math.max(S.surprised || 0, eo)); U.setValue("oh", Math.max(g.open * 0.45, 0.55 * eo)); U.setValue("blink", 0); }
      if (et > 0) { U.setValue("aa", Math.max(g.open * 0.75, 0.3 * et)); U.setValue("happy", Math.max(S.happy, 0.6 * et)); }
      if (FX.o) {
        FX.o.tongue.visible = et > 0.01; FX.o.tg.position.set(0, -0.009 * et, 0.024 * et); FX.o.tg.scale.set(et, 0.45 * et, 1.5 * et);
        FX.o.cheeks.forEach((c) => { c.visible = eb > 0.01; c.material.opacity = eb; });
        const er = fxEnv(FX.tears), tp = FX.tears ? FX.tears.t : 0;
        FX.o.tears.forEach((m, k) => {   // ko'z yoshi: ko'z ostidan yonoq bo'ylab oqib tushadi, qayta-qayta
          m.visible = er > 0.01; if (!m.visible) return;
          const ph = ((tp + k * 0.45) % 1.1) / 1.1; m.material.opacity = er * Math.min(1, ph * 6, (1 - ph) * 4);
          m.position.copy(m.userData.y0); m.position.y -= 0.03 * ph * ph;   // pastga tezlashib tushadi (bosh suyagi koordinatasida, taxminan)
        });
        if (er > 0) { U.setValue("sad", Math.max(S.sad || 0, 0.9 * er)); U.setValue("happy", 0); }
      }
      if (eb > 0) U.setValue("relaxed", Math.max(S.relaxed || 0, 0.5 * eb));
    }
    0,
      (g.look.x += (g.lookT.x - g.look.x) * (1 - Math.exp(-ae * 8))),
      (g.look.y += (g.lookT.y - g.look.y) * (1 - Math.exp(-ae * 8))),
      _.position.set(
        w + g.look.x * 0.6 + Math.sin(he * 0.7) * 0.05 + LV.ex,
        R - 0.1 - g.look.y * 0.35 + LV.ey,
        1.2,
      );
    let be = S.shake,
      Je = Math.sin(he * 46) * be * 0.035,
      Se = Math.abs(Math.sin(he * 14)) * S.bob * (g.emo === "laugh" ? 1 : 0),
      A = K("spine"),
      x = K("chest"),
      F = K("neck"),
      Z = K("head");
    !AN.on && A && (A.rotation.x = Math.sin(he * 1.6) * 0.012 + Se * 0.06),
      !AN.on && x &&
        ((x.rotation.x = Math.sin(he * 1.6 + 0.4) * 0.016 - g.lvl * 0.015),
        (x.rotation.z = Je * 0.4 + LV.cz),
        (x.rotation.y = LV.cy)),
      F && (AN.on ? ((F.rotation.x += S.head * 0.5), (F.rotation.y += g.look.x * 0.25)) : F.rotation.set(S.head * 0.5, g.look.x * 0.25, 0));
    let j = g.tilt > 0 ? Math.sin(Math.min(1, g.tilt / 1.4) * Math.PI) : 0,
      Y =
        g.nod > 0
          ? Math.sin((1 - g.nod / 1) * Math.PI * 4) *
            0.13 *
            Math.min(1, g.nod * 3)
          : 0;
    Z &&
      (AN.on ? addRot : setRot)(Z,
        Y +
          S.head * 0.5 +
          g.look.y * 0.12 +
          Math.sin(he * 1.1) * 0.015 +
          g.lvl * 0.03 +
          Se * 0.08 + (g.lsn || 0) * (0.06 + Math.sin(he * 2.1) * 0.025 + (g.ul || 0) * 0.04),
        g.look.x * 0.3 + Je + Math.sin(he * 0.8) * 0.03,
        j * 0.22 + (g.lsn || 0) * (0.1 + Math.sin(he * 0.5) * 0.03) +
          Math.sin(he * 13) * 0.05 * (g.emo === "laugh" ? 1 : 0) +
          Math.sin(he * 1.3) * 0.02 +
          Je * 0.5,
      ),
      Z &&
        ((Z.rotation.x += LV.hx),
        (Z.rotation.y += LV.hy),
        (Z.rotation.z += LV.hz));
    let _e = K("leftUpperArm"),
      le = K("rightUpperArm"),
      me = K("leftLowerArm"),
      De = K("rightLowerArm"),
      te = g.talking || g.ana ? Zt(g.lvl * 1.6, 0, 1) : 0;
    g.g += (te - g.g) * (1 - Math.exp(-ae * 5));
    let de = g.g,
      we = he * 2.3,
      Ce = de * (0.5 + 0.5 * Math.sin(we)),
      fe = de * (0.5 + 0.5 * Math.sin(we * 0.83 + 2.1));
    if (AN.on) {
      // haqiqiy harakat ustiga gapirganda yengil qo'l imo-ishorasi
      _e && (_e.rotation.x += -fe * 0.18), le && (le.rotation.x += -Ce * 0.22), De && (De.rotation.y += I * -Ce * 0.35), me && (me.rotation.y += I * fe * 0.3);
    } else if (
      (_e &&
        _e.rotation.set(
          -fe * 0.35 - LV.gl * 0.4,
          0,
          I * (-1.3 + fe * 0.28 + LV.gl * 0.5) + Math.sin(he * 1.6) * 0.012,
        ),
      le)
    ) {
      let Ie = g.wave > 0 ? Math.sin(Math.min(1, g.wave / 1.8) * Math.PI) : 0;
      le.rotation.set(
        -Ce * 0.45 - LV.gr * 0.4,
        0,
        I * (1.3 - Ie * 2 - Ce * 0.3 - LV.gr * 0.5),
      ),
        De &&
          De.rotation.set(
            0,
            I * (-Ce * 1.25 - LV.gr * 0.9),
            -I * Ie * (0.5 + 0.5 * Math.sin(he * 12)) * 0.9,
          );
    }
    !AN.on && me && me.rotation.set(0, I * (fe * 1.1 + LV.gl * 0.9), 0);
    let Xe = K("hips");
    !AN.on && Xe &&
      Xe.rotation.set(
        0,
        Math.sin(he * 0.55) * 0.05 + de * Math.sin(he * 1.7) * 0.03,
        Math.sin(he * 0.9) * 0.012 + LV.wz,
      );
    {
      let LS = K("leftShoulder"),
        RS = K("rightShoulder");
      !AN.on && LS && (LS.rotation.z = I * LV.sh), !AN.on && RS && (RS.rotation.z = -I * LV.sh);
    }
    if (AN.manual) for (const bn in AN.manual) { const bo = K(bn); bo && bo.rotation.set(AN.manual[bn][0], I * AN.manual[bn][1], I * AN.manual[bn][2]); }
    v.update(ae), (s.style.opacity = (S.flush * 0.75).toFixed(3));
    let Ue = g.view === "face" ? 1 : 0;
    (r.style.opacity = (Ue * Zt((S.angry - 0.5) * 2, 0, 1)).toFixed(3)),
      (r.style.transform = `scale(${1 + 0.18 * Math.sin(he * 12)}) rotate(${Math.sin(he * 5) * 9}deg)`),
      o.forEach((Ie, L) => {
        let oe = (he * 0.8 + L * 0.5) % 1;
        (Ie.style.opacity = (
          Ue *
          Zt(S.sad, 0, 1) *
          Math.sin(oe * Math.PI)
        ).toFixed(3)),
          (Ie.style.transform = `translateY(${oe * 34}px)`);
      }),
      a.render(u, h);
  }
  g.raf = requestAnimationFrame($e);
  function q(O) {
    let ee = i.getBoundingClientRect();
    ee.width &&
      ((g.lookT.x = Zt(
        (O.clientX - (ee.left + ee.width / 2)) /
          Math.max(180, window.innerWidth * 0.5),
        -1,
        1,
      )),
      (g.lookT.y = Zt(
        (O.clientY - (ee.top + ee.height / 2)) /
          Math.max(180, window.innerHeight * 0.5),
        -1,
        1,
      )));
  }
  return (
    window.addEventListener("pointermove", q, { passive: !0 }),
    (i.style.cursor = "pointer"),
    i.addEventListener("click", () => {
      if (g.friendly) {
        (g.pokeEmo = g.talking || g.ana ? "warm" : "idle"),
          J("laugh"),
          (g.hold = 1.2);
        return;
      }
      (g.pokeEmo =
        g.emo === "angry" ? "angry" : g.talking || g.ana ? "speak" : "idle"),
        J("angry"),
        (g.hold = 1.2);
    }),
    {
      set: J,
      setModel(O) {
        W(O);
      },
      friendly(O) {
        g.friendly = !!O;
      },
      react(O) {
        if (O === "cry") { FX.tears = { t: 0, T: 3.6 }; playOnce("cry", !0); return; }
        if (O === "laughb") { playOnce("laughb", !0) || (g.nod = 1); return; }
        if (["wink", "tongue", "blush", "wow", "xd"].indexOf(O) >= 0) { FX[O] = { t: 0, T: { wink: 0.9, tongue: 1.6, blush: 2.8, wow: 1.6, xd: 1.4 }[O] }; O === "blush" && (g.lookT.y = -0.25); return; }
        O === "wave"
          ? (playOnce(Math.random() < 0.5 ? "greet" : "hello2") || playOnce("greet") || (g.wave = 1.8))
          : O === "nod" && Math.random() < 0.5 && playOnce(["vsign", "cheer", "thanks", "victory"][Math.floor(Math.random() * 4)])
          ? 0
          : ["cheer", "victory", "thanks", "salute", "dismiss", "crazy", "handup", "reach", "lookaway", "pose", "vsign", "hello2", "greet", "showoff", "shoot", "spin", "squat", "bow"].indexOf(O) >= 0 || SYN[O]
          ? playOnce(O, !0)
          : O === "bow"
          ? playOnce("bow")
          : O === "tilt"
            ? (g.tilt = 1.4)
            : O === "nod"
              ? (g.nod = 1)
              : O === "surprise" && (g.intro = 1);
      },
      quality() {
        return c;
      },
      setView(O, zt) {
        (O === "body" || O === "face" || O === "bust" || O === "half") && (g.view = O);   // half: boshdan son o'rtasigacha (kichik ekranlarda yuz yaxshi ko'rinadi)
        g.zoomTalk = !!zt;
      },
      dbg: g,
      anim: () => (AN.on ? AN.curName : "") + (AN.busy > 0 ? "+gest" : ""),
      play: (n) => playOnce(n, !0),
      pose: (o) => { AN.manual = o || null; },
      fxbig: (k) => { if (!FX.o) return; FX.o.cheeks.forEach((c) => { c.scale.setScalar(k); }); FX.o.tg.parent.scale.setScalar(k); },
      exprs: () => (v && v.expressionManager ? v.expressionManager.expressions.map((x) => x.expressionName) : []),
      fxdbg: () => { if (!FX.o) return null; const f = (o) => { const w = new b(); o.getWorldPosition(w); const q = w.clone().project(h); return [+w.x.toFixed(3), +w.y.toFixed(3), +w.z.toFixed(3), +((q.x + 1) / 2).toFixed(2), +((1 - q.y) / 2).toFixed(2)]; };
        return { cL: f(FX.o.cheeks[0]), cR: f(FX.o.cheeks[1]), t: f(FX.o.tg), head: f(K("head")), cam: [h.position.x, h.position.y, h.position.z].map((x) => +x.toFixed(2)) }; },
      face(n, sec) { if (["wink", "tongue", "blush", "wow", "xd"].indexOf(n) < 0) return !1; FX[n] = { t: 0, T: sec || { wink: 0.9, tongue: 1.6, blush: 2.8, wow: 1.6, xd: 1.4 }[n] }; n === "blush" && (g.lookT.y = -0.25); return !0; },
      wp: (bn) => { const bo = K(bn); if (!bo) return null; const w = new b(); bo.getWorldPosition(w); const q = w.clone().project(h); return { x: +w.x.toFixed(3), y: +w.y.toFixed(3), z: +w.z.toFixed(3), sx: +((q.x + 1) / 2).toFixed(2), sy: +((1 - q.y) / 2).toFixed(2), I: I }; },
      // Talking Tom: ustozga tegilganda (x, y: 0..1, ekran bo'yicha). Qaytaradi: "head" | "body" | ""
      listening(on, lv) { g.listenOn = !!on; if (lv != null) g.ul = Math.max(g.ul || 0, +lv || 0); },
      poke(px, py) {
        if (!v) return "";
        const hd = K("head"), ch = K("chest") || K("spine");
        if (!hd) return "";
        const pr = (o) => { const w = new b(); o.getWorldPosition(w); w.project(h); return { x: (w.x + 1) / 2, y: (1 - w.y) / 2 }; };
        const H = pr(hd), C = ch ? pr(ch) : { x: H.x, y: H.y + 0.25 };
        const r = Math.max(0.06, Math.abs(C.y - H.y) * 0.7);
        const part = Math.hypot((px - H.x) * (i.clientWidth / i.clientHeight), py - H.y) < r ? "head" : (Math.abs(px - C.x) < r * 1.6 && py > H.y ? "body" : "");
        if (!part) return "";
        const t = performance.now();
        AN.pk = (AN.pk || []).filter((x) => t - x < 3500); AN.pk.push(t);
        if (AN.pk.length >= 5) { AN.pk = []; FX.xd = { t: 0, T: 1.4 }; J("angry"); setTimeout(() => J("idle"), 1800); playOnce("dismiss", !0) || playOnce("crazy", !0); return part; }
        if (part === "head") {
          const o = [["laugh", "lookaway"], ["happy", "cheeks"], ["laugh", "pose"], ["happy", "vsign"], ["laugh", "shoot"], ["happy", "thanks"]][AN.pkh = ((AN.pkh || 0) + 1) % 6];
          J(o[0]); setTimeout(() => J("idle"), 1600); playOnce(o[1], !0) || (g.tilt = 1.4);
          const fh = ["blush", "wink", "tongue", "blush", "xd", "wink"][AN.pkh]; FX[fh] = { t: 0, T: { wink: 0.9, tongue: 1.6, blush: 2.8, xd: 1.4 }[fh] };
        } else {
          const o = [["surprised", "crazy"], ["laugh", "cheer"], ["happy", "salute"], ["surprised", "facepalm"], ["laugh", "spin"], ["happy", "dance"], ["surprised", "shrug"]][AN.pkb = ((AN.pkb || 0) + 1) % 7];
          J(o[0] === "surprised" ? "happy" : o[0]); g.intro = 1; setTimeout(() => J("idle"), 1600); playOnce(o[1], !0) || (g.nod = 1);
          const fb = ["wow", "xd", "wink", "wow", "tongue", "wink", "wow"][AN.pkb]; FX[fb] = { t: 0, T: { wink: 0.9, tongue: 1.6, wow: 1.6, xd: 1.4 }[fb] };
        }
        return part;
      },
      talking: (O) => {
        g.talking = !!O;
      },
      analyser: (O) => {
        (g.ana = O || null), (g.buf = null);
      },
      enter() {
        (g.intro = 1),
          AN.on ? playOnce("greet") || (g.wave = 1.8) : (g.wave = 1.8),
          i.classList.remove("av-pop"),
          i.offsetWidth,
          i.classList.add("av-pop");
      },
      emotion: () => g.emo,
      isReady: () => p,
      hasFailed: () => m,
      onFail(O) {
        (g.onFail = O), m && O();
      },
      destroy() {
        AN.mx && AN.mx.stopAllAction(), (AN.mx = null),
        cancelAnimationFrame(g.raf),
          window.removeEventListener("pointermove", q);
        try {
          a.dispose();
        } catch {}
      },
    }
  );
}

export function create(i, e) { return _y(i, e); }
