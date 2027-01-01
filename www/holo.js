/* 闪卡引擎（由 holo-card.html 提取）：作用域到传入的容器，window.HoloCard.init(el) 启动一次 */
window.HoloCard = (function () {
let _done = false;
let cur = null;   // 当前已初始化的引擎实例对外暴露的 API（setState / exportState / renderMini）
function main(root, opts) {
opts = opts || {};
function __byId(id) { return root.querySelector('#' + id); }

const PERSP = 900;
const CARD_SCALE = 1.45;     // 正常模式下闪卡的显示放大倍数
const CARD_SHIFT_Y = -100;   // 正常模式下闪卡整体上下偏移的像素数（负数=往上挪；小窗口会被自动夹紧防溢出）
const PREVIEW_SCALE = 0.85;  // 层级设置里左上角小预览的缩放
/* 材质库在 BG_PRESETS 里的起始下标。这里先给一个"不会命中"的哨兵值：
   初始化阶段会先渲染一次（importStateObj → applyLayers），那时下面还没执行到赋值，
   用 var + 哨兵可以安全跳过，不会触发暂时性死区。 */
var MAT_START = 99999;

/* 内置的默认抠图（显卡图形）：贴纸层初始就带一张；src 为 null 的图片都用它渲染 */
const DEFAULT_SVG = `<svg viewBox="0 0 240 200" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="gpuBody" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f6f9fd"/><stop offset="0.5" stop-color="#b8c6dd"/><stop offset="1" stop-color="#6a7d9a"/>
    </linearGradient>
    <linearGradient id="gpuFan" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#4d5b78"/><stop offset="1" stop-color="#141824"/>
    </linearGradient>
    <linearGradient id="gpuEdge" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#7fe6ff"/><stop offset="0.5" stop-color="#7b61ff"/><stop offset="1" stop-color="#ff5aa0"/>
    </linearGradient>
    <radialGradient id="gpuGlow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#7fe6ff" stop-opacity=".8"/><stop offset="1" stop-color="#7fe6ff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect x="18" y="52" width="204" height="96" rx="12" fill="url(#gpuBody)"/>
  <rect x="18" y="52" width="204" height="96" rx="12" fill="none" stroke="#ffffff" stroke-opacity=".85" stroke-width="1.5"/>
  <rect x="18" y="52" width="204" height="96" rx="12" fill="none" stroke="#1c2333" stroke-width="1" opacity=".3"/>
  <circle cx="76" cy="100" r="36" fill="url(#gpuGlow)" opacity=".35"/>
  <circle cx="164" cy="100" r="36" fill="url(#gpuGlow)" opacity=".35"/>
  <circle cx="76" cy="100" r="33" fill="url(#gpuFan)"/>
  <circle cx="76" cy="100" r="33" fill="none" stroke="url(#gpuEdge)" stroke-width="2.5"/>
  <g stroke="#9fb0c8" stroke-width="2.5" opacity=".85">
    <path d="M76 100 L96 76 M76 100 L106 88 M76 100 L96 124 M76 100 L46 112 M76 100 L56 76"/>
  </g>
  <circle cx="76" cy="100" r="9" fill="#cfd8e5"/>
  <circle cx="164" cy="100" r="33" fill="url(#gpuFan)"/>
  <circle cx="164" cy="100" r="33" fill="none" stroke="url(#gpuEdge)" stroke-width="2.5"/>
  <g stroke="#9fb0c8" stroke-width="2.5" opacity=".85">
    <path d="M164 100 L184 76 M164 100 L194 88 M164 100 L184 124 M164 100 L134 112 M164 100 L144 76"/>
  </g>
  <circle cx="164" cy="100" r="9" fill="#cfd8e5"/>
  <rect x="46" y="148" width="148" height="12" rx="4" fill="#c9a55e"/>
  <rect x="46" y="148" width="148" height="12" rx="4" fill="url(#gpuEdge)" opacity=".35"/>
  <rect x="18" y="40" width="204" height="15" rx="7" fill="url(#gpuEdge)" opacity=".92"/>
</svg>`;

/* 图片条目：x/y 是相对"本层中心"的百分比偏移；rot 平面旋转；scale 这张图自身的缩放。
   src=null 时用 svg（内置图形）渲染；svg 也是 null 就退回默认的显卡图 */
let imgSeq = 0;
const newImg = (src, name, svg) => ({ id: ++imgSeq, src: src || null, svg: svg || null,
  name: name || '图片', x: 0, y: 0, rot: 0, scale: 1 });

const P = {
  tiltMax: 12, lvlScale: 1, invertTilt: false,
  /* size = 整层大小（右侧滑杆）；imgs = 这一层里的抠图/图片列表（每一层都能放） */
  layers: {
    /* preset = 本层"材质预设"的序号（bg=背景底 / glass=玻璃光照 / foil=镭射材质）
       glass.texPreset = 玻璃"表面纹理"预设的序号（与光照预设相互独立，可自由搭配） */
    bg:      { size: 100, lvl: 0,  ltilt: 12, opacity: 1, preset: 0, texPreset: 0, imgs: [] },
    sticker: { size: 100, lvl: 30, ltilt: 12, opacity: 1, imgs: [newImg(null)] },
    foil:    { size: 100, lvl: 16, ltilt: 12, opacity: 1, preset: 0, imgs: [] },
    text:    { size: 100, lvl: 55, ltilt: 12, opacity: 1, imgs: [] },
    glass:   { size: 100, lvl: 85, ltilt: 12, opacity: 1, preset: 0, texPreset: 0, imgs: [] }
  },
  /* 玻璃：glassLit = 「光照强度」(整层光照的 opacity)；glassTexA = 「纹理强度」(纹理浓度的倍率) */
  glassLit: 1, glassTexA: 1,
  /* tex = 镭射"纹理图案"的序号（每个镭射预设对应一整套图案，不是同一条光带换强度） */
  tex: 0,
  /* spark = "星点闪烁预设"的序号；星点拆成两类：star=星光(细密星尘) / glint=十字闪(四向星芒)，
     各有密度和显现强度（starI / glintI），starSpeed 两者共用 */
  spark: 0,
  /* beamW = 「光带宽度」：单条扫光光带的胖瘦；sweepF = 「光带频率」：光带道数/间距（1 = 原来那样） */
  foil: 0.85, stripe: 0.55, star: 0.90, starI: 1, glint: 0.50, glintI: 1,
  starSpeed: 1.00, sweep: 0.26, sweepF: 1.00, beamW: 1.00, view: 1,
  txtFont: '"Microsoft YaHei", "PingFang SC", sans-serif',
  txtColor: '#ffffff',
  txtScale: 1,
  /* 卡片背面：两种显示（logo / detail），内容全部由用户自己填 */
  backMode: 'logo',
  backLogo: 'D.', backLogoSize: 120,
  backDetail: '', backDetailSize: 12, backAlign: 'left',
  /* 文字层：useTemplate=true 用预设模板（位置固定、内容可改、不能再加文本框）；
     false 用自定义文本（自己加文本框）。tplScheme = 模板排版方案；textMode = 画布在操作文字还是在操作贴纸 */
  useTemplate: true,
  tplScheme: 'list',
  tplData: defaultTplData(),
  textMode: 'text',
  /* bg / foil / glass 也分「本层材质模式 / 贴纸模式」（贴纸层只有贴纸，没有材质模式） */
  mode: { bg: 'base', foil: 'base', glass: 'base' },
  /* 每一段文字的"单独样式"（键 = 模板字段名 / 'box:<id>'）；没设置的字段就走整层默认值 */
  txtStyle: {},
  selField: null,        // 画布里当前选中的那段文字
  snap: null,            // 进层级设置那一刻的参数快照（用来判断中间有没有改动过）
  boxes: [],
  seq: 0,
  /* 统一光源：所有层（材质高光 / 卡面内阴影 / 玻璃高光 / 镭射着色器）都由这一组参数推导。
     az = 水平方位角（0 = 正前方，负 = 偏左），el = 光源高度角，i = 强度。 */
  light: { az: -38, el: 42, i: 1 },
  /* 素材库版本：2 = 只保留材质库（旧的彩色底色/纹理/玻璃预设已移除）。
     老存档没有这个字段，读进来时会把下标统一重置，避免显示成错的材质。 */
  matLib: 2
};
/* ---- 状态进出：默认与 localStorage('diy_holo_card') 互通；
   传 opts.initialState / opts.onSave 时改为由外部提供（整机预设里每张卡各存各的） ---- */
const HOLO_KEY = 'diy_holo_card';
/* 出厂默认状态（P 刚建好、还没并入任何存档时的样子）：setState(null) 重置用 */
const P_DEFAULT = JSON.parse(JSON.stringify(P));
/* 层序要声明在状态读写之前：否则 loadState 里碰 order 会撞暂时性死区（旧版一直在静默失败） */
let order = ['foil', 'sticker', 'text', 'glass'];
/* 把一份存档对象合并进 P（不认识/缺字段的照旧），order 一并恢复 */
function importStateObj(o) {
  if (o.P) Object.keys(o.P).forEach((k) => {
    if (k === 'layers' && o.P.layers) Object.keys(o.P.layers).forEach((lk) => {
      if (P.layers[lk]) Object.assign(P.layers[lk], o.P.layers[lk]);
    });
    else if (k in P) P[k] = o.P[k];
  });
  if (Array.isArray(o.order) && o.order.length) {
    order.length = 0;
    o.order.forEach((x) => { if (x !== 'bg') order.push(x); });
  }
  /* 素材库 v2：底色 / 贴图 / 玻璃光照 / 玻璃纹理 四组预设已整体替换，
     老存档里的下标对不上新清单，统一回到每组第 1 项。 */
  if (P.matLib !== 2) {
    P.layers.bg.preset = 0;
    P.layers.bg.texPreset = 0;
    P.layers.glass.preset = 0;
    P.layers.glass.texPreset = 0;
    P.matLib = 2;
  }
  /* 统一光源：老存档没有这一项，补上默认值（左上方的摄影棚主光） */
  if (!P.light || typeof P.light.az !== 'number') P.light = { az: -38, el: 42, i: 1 };
}
function loadState() {
  try {
    const raw = localStorage.getItem(HOLO_KEY); if (!raw) return;
    const o = JSON.parse(raw); if (o) importStateObj(o);
  } catch (e) {}
}
/* 导出当前状态（去掉 snap / selField 这类运行时字段），外部存进对应预设 */
function exportState() {
  const cp = JSON.parse(JSON.stringify(P));
  delete cp.snap; delete cp.selField;
  return { P: cp, order: order.slice() };
}
function saveState() {
  if (typeof opts.onSave === 'function') { try { opts.onSave(exportState()); } catch (e) {} return; }
  try {
    localStorage.setItem(HOLO_KEY, JSON.stringify({ P: P, order: order.slice() }));
  } catch (e) {}
}
/* 切换到另一份状态（整机预设点开某张卡时用）：并入 → 收掉可能开着的层级设置 → 全量刷新 */
function setState(o) {
  /* 换卡先回到默认背面设置，再用存档覆盖（老存档没有背面字段 → 保持默认） */
  P.backMode = 'logo'; P.backLogo = 'D.'; P.backLogoSize = 120;
  P.backDetail = ''; P.backDetailSize = 12; P.backAlign = 'left';
  importStateObj(o && o.P ? o : { P: JSON.parse(JSON.stringify(P_DEFAULT)) });
  P.snap = null; P.selField = null;
  /* 换卡回到正面，并刷新背面的信息 */
  flipTarget = 0; flipCur = 0;
  if (activeLayer) closeLayerEditor();
  syncSizeCap(); refreshSliders(); applyOrder();
  applyLayers(); applyTextMode(); renderImgs(); renderTextBoxes(); renderBackFace(); syncBackUI();
}
/* 所有渲染入口最后都会走 applyLayers：包一层自动落盘 */
function applyLayers() { __applyLayers__.apply(this, arguments); saveState(); }
if (opts.initialState) importStateObj(opts.initialState); else loadState();
;
/* 预设模板的文字内容（换排版方案时共用这一份，所以你填的字不会丢） */
function defaultTplData() {
  return {
    title: '第一套预设', sub: 'GAMING · 游戏战神', flabel: '整机总价', price: '¥10,081',
    cats:   ['CPU', '内存', '硬盘', '显卡', '电源', '散热', '机箱', '风扇'],
    models: ['i5-14600KF', 'DDR5 6000 16G×2', '1TB PCIe4.0 NVMe', 'RTX 4070 Super',
             '额定 750W 金牌', '360 一体式水冷', '中塔侧透机箱', 'ARGB 120mm ×3']
  };
}
/* 预设模板的三种排版方案 */
const TPLS = [
  { key: 'list', name: '经典列表' },
  { key: 'grid', name: '双栏居中' },
  { key: 'hero', name: '大字价格' }
];
const LAYER_CN = { bg: '背景层', sticker: '贴纸层', foil: '镭射层', text: '文字层', glass: '玻璃罩' };

const stage = root.querySelector('#stage');
const card  = root.querySelector('#card');
const leftCol = root.querySelector('#leftCol');
/* 透视中心每帧在 frame() 里对齐"卡片实际中心"（随自适应缩放/上移动态变化），
   否则 translateZ 变大时，各层会被透视从舞台中心往外顶：lvl 越大的层顶得越明显 */
const LAYER_EL = {
  bg:      root.querySelector('#ly-bg'),
  sticker: root.querySelector('#ly-sticker'),
  foil:    root.querySelector('#ly-foil'),
  text:    root.querySelector('#ly-text'),
  glass:   root.querySelector('#ly-glass')
};
/* 统一光源的高光单独放一个元素：只重绘它自己，不会带着 .layer-bg 的外阴影一起重绘。
   之前高光写在 .layer-bg 的 background 上，倾斜时每帧重绘会让阴影"一闪一闪"。 */
const bgLightEl = document.createElement('div');
bgLightEl.className = 'bg-light';
LAYER_EL.bg.appendChild(bgLightEl);

/* ============ 卡面 PBR：逐像素算光 ============
   CSS 只能"画"光：固定的渐变、画上去的高光，转动时不会真的变化。
   这一层用 WebGL 按物理公式算：GGX 微表面高光（粗糙度决定高光形状）、
   菲涅尔（斜看边缘更亮）、金属工作流（金属无漫反射、只剩反射）、
   解析式摄影棚环境（金属能反射出灯箱，转动时亮带会滑）。
   只作用于「卡面材质」这一层，文字 / 贴纸 / 玻璃仍是原来的 DOM 层。 */
const faceCv = document.createElement('canvas');
faceCv.className = 'bg-pbr';
LAYER_EL.bg.insertBefore(faceCv, LAYER_EL.bg.firstChild);

let faceGL = null, faceOK = false, faceU = {};

const FACE_VS = [
  'attribute vec2 aPos;',
  'varying vec2 vUv;',
  'varying vec2 vPx;',
  'uniform vec2 uHalf;',
  'void main(){',
  '  vUv = aPos * 0.5 + 0.5;',
  '  vPx = aPos * uHalf;',
  '  gl_Position = vec4(aPos, 0.0, 1.0);',
  '}'
].join('\n');

const FACE_FS = [
  'precision highp float;',
  'varying vec2 vUv;',
  'varying vec2 vPx;',
  'uniform mat3 uRot;',
  'uniform vec3 uBase;',
  'uniform vec3 uLight;',
  'uniform float uMetal, uRough, uBrush, uInten, uAlpha, uPure;',
  'uniform vec2 uSize;',
  'uniform float uRadius;',

  'float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
  'float vnoise(vec2 p){',
  '  vec2 i = floor(p), f = fract(p);',
  '  f = f * f * (3.0 - 2.0 * f);',
  '  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),',
  '             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);',
  '}',
  /* 解析式摄影棚：上方冷白柔光 + 左上一块主灯箱 + 右侧补光 */
  'vec3 envColor(vec3 d){',
  /* 平滑摄影棚：从下暗到上亮的连续渐变，只叠两块「很大很软」的反光，
     不再用高次的硬斑 —— 这样金属反射出来是连续的，不会出现一块块割裂的色块 */
  '  float t = d.y * 0.5 + 0.5;',
  '  t = t * t * (3.0 - 2.0 * t);',
  '  vec3 sky = mix(vec3(0.030, 0.038, 0.052), vec3(0.50, 0.56, 0.66), t);',
  '  float k = pow(max(d.y, 0.0), 1.7);',
  '  sky += vec3(1.0, 0.98, 0.94) * k * 0.42;',
  '  float f = pow(max(d.x + 0.35, 0.0), 2.2);',
  '  sky += vec3(0.31, 0.43, 0.62) * f * 0.20;',
  '  return sky;',
  '}',
  'float D_GGX(float NoH, float a){',
  '  float a2 = a * a;',
  '  float d = NoH * NoH * (a2 - 1.0) + 1.0;',
  '  return a2 / (3.14159265 * d * d + 1e-6);',
  '}',
  'float V_Smith(float NoV, float NoL, float a){',
  '  float a2 = a * a;',
  '  float gv = NoL * sqrt(NoV * NoV * (1.0 - a2) + a2);',
  '  float gl = NoV * sqrt(NoL * NoL * (1.0 - a2) + a2);',
  '  return 0.5 / max(gv + gl, 1e-4);',
  '}',
  'vec3 F_Schlick(vec3 f0, float u){ return f0 + (1.0 - f0) * pow(1.0 - u, 5.0); }',

  'void main(){',
  /* 只保留圆角裁切；表面是平面卡 —— 法线就朝正前方，不做任何倒角 / 圆润边缘。
     真的实体闪卡是一张平整薄卡，边缘是利落的直角切面，不会有圆弧高光带 */
  '  vec2 hs = uSize * 0.5;',
  '  vec2 q = abs(vPx) - (hs - vec2(uRadius));',
  '  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;',
  '  if (d > 0.0) discard;',
  '  vec3 Nl = vec3(0.0, 0.0, 1.0);',
  /* 拉丝：沿 X 的高频微扰，把高光拉成横向丝纹（只动一点朝向，不平滑成本体倒角） */
  '  float br = (vnoise(vec2(vUv.x * 260.0, vUv.y * 9.0)) - 0.5) * uBrush;',
  '  Nl = normalize(Nl + vec3(0.0, br * 0.22, 0.0));',

  '  vec3 N = normalize(uRot * Nl);',
  '  vec3 V = vec3(0.0, 0.0, 1.0);',
  '  vec3 L = normalize(uLight);',
  '  vec3 H = normalize(L + V);',
  '  float NoL = max(dot(N, L), 0.0);',
  '  float NoV = max(dot(N, V), 1e-4);',
  '  float NoH = max(dot(N, H), 0.0);',
  '  float VoH = max(dot(V, H), 0.0);',

  '  float a = max(uRough * uRough, 0.002);',
  '  vec3 f0 = mix(vec3(0.035), uBase, uMetal);',
  '  vec3 F = F_Schlick(f0, VoH);',
  '  float D = D_GGX(NoH, a);',
  '  float Vis = V_Smith(NoV, NoL, a);',
  '  vec3 spec = F * (D * Vis) * NoL * uInten * 3.14159265;',
  '  vec3 diff = uBase * (1.0 - uMetal) * NoL / 3.14159265;',

  '  vec3 R = reflect(-V, N);',
  '  vec3 Rd = normalize(mix(R, N, uRough * 0.85));',
  '  vec3 Fr = F_Schlick(f0, NoV);',
  '  vec3 refl = envColor(Rd) * Fr * (1.0 - uRough * 0.55);',
  '  vec3 amb = envColor(N) * uBase * (1.0 - uMetal) * 0.85;',

  '  vec3 col = diff * uInten + spec + refl + amb;',
  /* 刀切边：只在离边界极近的一两像素处轻微压暗，模拟薄卡的切面厚度；不做圆弧倒角高光 */
  '  col *= mix(0.86, 1.0, smoothstep(0.0, 0.015, -d));',
  '  col = col / (col + vec3(0.85));',
  '  col = pow(max(col, 0.0), vec3(1.0 / 2.2));',
  '  if (uPure > 0.5) col = vec3(0.0);',

  '  float alpha = uAlpha;',
  /* 玻璃：整体很透，只有掠射角才出现反射，边缘才看得见 */
  '  if (uAlpha < 0.99) alpha = clamp(0.10 + Fr.g * 0.55, 0.06, 0.75);',
  '  gl_FragColor = vec4(col, alpha);',
  '}'
].join('\n');

function initFaceGL(){
  try {
    const g = faceCv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false });
    if (!g) return;
    function cs(type, src){
      const s = g.createShader(type);
      g.shaderSource(s, src); g.compileShader(s);
      if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s));
      return s;
    }
    const p = g.createProgram();
    g.attachShader(p, cs(g.VERTEX_SHADER, FACE_VS));
    g.attachShader(p, cs(g.FRAGMENT_SHADER, FACE_FS));
    g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p));
    g.useProgram(p);
    const buf = g.createBuffer();
    g.bindBuffer(g.ARRAY_BUFFER, buf);
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), g.STATIC_DRAW);
    const loc = g.getAttribLocation(p, 'aPos');
    g.enableVertexAttribArray(loc);
    g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);
    g.enable(g.BLEND);
    g.blendFunc(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA);
    ['uRot','uBase','uLight','uMetal','uRough','uBrush','uInten','uAlpha','uPure','uSize','uRadius','uHalf']
      .forEach((n) => { faceU[n] = g.getUniformLocation(p, n); });
    faceGL = g; faceOK = true;
  } catch (e) {
    /* 老机器没有可用的 WebGL：静默退回 CSS 材质，不影响卡片显示 */
    faceOK = false;
  }
}
initFaceGL();

function rot3(axd, ayd){
  const a = axd * Math.PI / 180, b = ayd * Math.PI / 180;
  const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
  return new Float32Array([cb, sa * sb, -ca * sb, 0, ca, sa, sb, -sa * cb, ca * cb]);
}

function drawFace(){
  if (!faceOK) return;
  /* 面板被隐藏时不浪费这一遍渲染 */
  if (faceCv.offsetParent === null) return;
  const mat = (BG_PRESETS[P.layers.bg.preset] || {}).pbr;
  const g = faceGL;
  if (!mat){
    faceCv.style.display = 'none';
    LAYER_EL.bg.classList.remove('has-pbr');
    return;
  }
  faceCv.style.display = 'block';
  LAYER_EL.bg.classList.add('has-pbr');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(1, Math.round(300 * dpr)), h = Math.max(1, Math.round(440 * dpr));
  if (faceCv.width !== w || faceCv.height !== h){
    faceCv.width = w; faceCv.height = h;
    g.viewport(0, 0, w, h);
  }
  g.clearColor(0, 0, 0, 0);
  g.clear(g.COLOR_BUFFER_BIT);
  g.uniformMatrix3fv(faceU.uRot, false, rot3(curX, curY));
  g.uniform3fv(faceU.uBase, mat.base);
  g.uniform1f(faceU.uMetal, mat.metal);
  g.uniform1f(faceU.uRough, mat.rough);
  g.uniform1f(faceU.uBrush, mat.brush || 0);
  g.uniform1f(faceU.uInten, 1.15);
  g.uniform1f(faceU.uAlpha, mat.glass ? 0.4 : 1.0);
  g.uniform1f(faceU.uPure, mat.pure ? 1.0 : 0.0);
  g.uniform2f(faceU.uSize, 3.0, 4.4);
  g.uniform2f(faceU.uHalf, 1.5, 2.2);
  g.uniform1f(faceU.uRadius, 0.24);
  const LT = P.light || { az: -38, el: 42, i: 1 };
  const ar = LT.az * Math.PI / 180, er = (LT.el == null ? 42 : LT.el) * Math.PI / 180;
  g.uniform3f(faceU.uLight, Math.sin(ar) * Math.cos(er), Math.sin(er), Math.cos(ar) * Math.cos(er));
  g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
}
/* 玻璃"光照"那一层（.glass 里的子容器，用它的 opacity 做「光照强度」） */
const GLASS_LIT = root.querySelector('#ly-glass .glass-lit');
const LAYER_KEYS = ['bg', 'sticker', 'foil', 'text', 'glass'];
/* 镭射层"层级设置"里那块材质模拟预览：一套独立的小 WebGL 渲染（和主卡共用同一套着色器）。
   它被挂进画布时就在那儿实时画；没挂进去（编辑别的层）时留在内存里不渲染 */
const lcFoilCanvas = document.createElement('canvas');
lcFoilCanvas.className = 'foil';
let lcGLr = null;

let pickLayer = null;     // 正在等"选择文件"对话框的是哪一层

let targetX = 0, targetY = 0, curX = 0, curY = 0;
let activeLayer = null;
/* 鼠标是否落在卡片的"检测范围"内：在 → 跟鼠标做 3D 互动；不在 → 卡片自己走待机动态 */
let hovering = false;

stage.addEventListener('pointerenter', () => { hovering = true; });
stage.addEventListener('pointermove', (e) => {
  hovering = true;
  if (activeLayer) return;
  const r = stage.getBoundingClientRect();
  const px = (e.clientX - r.left) / r.width;
  const py = (e.clientY - r.top) / r.height;
  const sway = P.invertTilt ? -1 : 1;
  targetX = sway * (0.5 - py) * 2 * P.tiltMax;
  targetY = sway * (px - 0.5) * 2 * P.tiltMax;
});
stage.addEventListener('pointerleave', () => { hovering = false; targetX = 0; targetY = 0; });
/* 双击卡片翻面 / 翻回（层级设置里不响应） */
stage.addEventListener('dblclick', (e) => {
  if (leftCol.classList.contains('layer-mode')) return;
  if (e.target.closest && e.target.closest('#holoEditBtn, #holoSwitchBtn')) return;
  e.preventDefault();   // 阻止浏览器双击选中贴图/文字（否则会出现蓝色选取框）
  toggleFlip();
});

function layerTransform(levelRaw, sizePct, ex, ey) {
  const z = levelRaw * P.lvlScale;
  const cs = (PERSP - z) / PERSP;
  return 'translateZ(' + z.toFixed(2) + 'px) ' +
         'rotateX(' + (ex || 0).toFixed(2) + 'deg) rotateY(' + (ey || 0).toFixed(2) + 'deg) ' +
         'scale(' + ((sizePct / 100) * cs).toFixed(4) + ')';
}
function layerExtra(key, x, y) {
  const base = P.tiltMax > 0 ? P.tiltMax : 12;
  const want = (P.layers[key].ltilt == null) ? P.tiltMax : P.layers[key].ltilt;
  const k = want / base - 1;
  return [x * k, y * k];
}
/* 整卡倾斜幅度变化时，把各层的「交互倾斜角度」按同比例缩放 ——
   这样各层相对整卡的"跟随比例"不变，不会突然跟不上 */
function scaleLtilt(f) {
  LAYER_KEYS.forEach((k) => {
    const t = P.layers[k].ltilt;
    if (t == null) return;
    P.layers[k].ltilt = Math.max(0, Math.min(30, Math.round(t * f * 10) / 10));
  });
}
function applyLayerTransforms() {
  /* 层级设置预览里 stage 是 perspective:none（正交投影），translateZ 不再产生深度，
     但 layerTransform 里的透视补偿系数 cs=(PERSP-z)/PERSP 仍会按各自 lvl 把层缩小，
     于是预览中各层"大小不一"（lvl 越大缩得越多）。预览下各层只体现「大小」滑杆。 */
  const layerMode = leftCol.classList.contains('layer-mode');
  LAYER_KEYS.forEach((k) => {
    const L = P.layers[k];
    if (layerMode) { LAYER_EL[k].style.transform = 'scale(' + (L.size / 100).toFixed(4) + ')'; return; }
    const ex = layerExtra(k, curX, curY);
    LAYER_EL[k].style.transform = layerTransform(L.lvl, L.size, ex[0], ex[1]);
  });
}
function __applyLayers__() {
  applyLayerTransforms();
  /* 背景：底色写进 .layer-bg，纹理（+浓度）写进它的 --bg-tex / --bg-tex-o */
  LAYER_EL.bg.style.background = bgPresetCss();
  bgLightEl.style.background = bgLightCss();
  /* 「无背景」时把底纹、颗粒、投影一起收掉（只留这一层里的抠图） */
  LAYER_EL.bg.classList.toggle('bg-none', !!(BG_PRESETS[P.layers.bg.preset] || BG_PRESETS[0]).none);
  LAYER_EL.bg.style.setProperty('--bg-tex', bgTexCss());
  LAYER_EL.bg.style.setProperty('--bg-tex-o', String(bgTexOpacity()));
  /* 玻璃：光照（材质预设 + 光照强度）写进 .glass-lit，表面纹理写进 .glass 的 custom property */
  LAYER_EL.glass.style.setProperty('--glass-lit-o', String(P.glassLit));
  LAYER_EL.glass.style.setProperty('--glass-tex', glassTexCss());
  LAYER_EL.glass.style.setProperty('--glass-tex-o', String(glassTexOpacity()));
  GLASS_LIT.style.background = glassPresetCss();
  LAYER_KEYS.forEach((k) => {
    const L = P.layers[k];
    LAYER_EL[k].style.setProperty('--layer-o', L.opacity == null ? '1' : String(L.opacity));
  });
  LAYER_EL.text.style.setProperty('--txt-font', P.txtFont);
  LAYER_EL.text.style.setProperty('--txt-color', P.txtColor);
  LAYER_EL.text.style.setProperty('--txt-fs', String(P.txtScale));
}

/* ---------------- 层里的抠图 / 图片（每一层都能放） ---------------- */
function itemStyle(it) {
  return 'left:' + (50 + it.x) + '%;top:' + (50 + it.y) + '%;' +
         '--im-rot:' + it.rot + 'deg;--im-scale:' + it.scale + ';';
}
function applyItemStyle(el, it) {
  el.style.left = (50 + it.x) + '%';
  el.style.top  = (50 + it.y) + '%';
  el.style.setProperty('--im-rot', it.rot + 'deg');
  el.style.setProperty('--im-scale', String(it.scale));
}
/* 内置 SVG 统一转成 data URI 用 <img> 渲染 —— 每个 SVG 都是独立文档、独立的 id 作用域。
   不能用内联 SVG：url(#id) 是整页全局查找的，主卡 / 编辑画布 / 迷你卡 / 抠图库缩略图
   会同时出现同名渐变（gpuBody 等），重复 id 互相覆盖，引用落到隐藏的副本上时渐变失效，
   整块填充色就"消失"（显卡几乎全是渐变，所以最明显）。 */
function svgDataUri(svg) {
  return svg ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) : '';
}
function itemHtml(it, handles) {
  const src = it.src || svgDataUri(it.svg || DEFAULT_SVG);
  return '<div class="img-item" data-item="' + it.id + '" style="' + itemStyle(it) + '">' +
    '<img src="' + src + '" alt="">' +
    (handles ? '<span class="eh eh-rot" data-h="rot"></span><span class="eh eh-scale" data-h="scale"></span>' +
               '<span class="eh eh-del" data-h="del" title="删除这张图">✕</span>' : '') +
  '</div>';
}
/* 主卡上所有层的图片：只显示，不可拖（要改就去"层级设置"画布） */
function renderImgs() {
  LAYER_KEYS.forEach((k) => {
    const c = __byId('im-' + k);
    if (c) c.innerHTML = P.layers[k].imgs.map((it) => itemHtml(it, false)).join('');
  });
}
/* 卡片背面：两种显示（Logo / 详情），内容全部来自用户设置 */
function renderBackFace() {
  const box = __byId('backFace');
  if (!box) return;
  const mode = P.backMode === 'detail' ? 'detail' : 'logo';
  box.classList.toggle('mode-logo', mode === 'logo');
  box.classList.toggle('mode-detail', mode === 'detail');
  const lsize = Math.max(60, Math.min(200, Number(P.backLogoSize) || 120));
  const dsize = Math.max(10, Math.min(20, Number(P.backDetailSize) || 12));
  const align = P.backAlign === 'center' ? 'center' : 'left';
  const txt = String(P.backDetail || '');
  box.innerHTML =
    '<div class="bf-logo-pane"><div class="bf-logo-text" style="font-size:' + lsize + 'px">' +
      escapeHtml(P.backLogo || 'D.') + '</div></div>' +
    '<div class="bf-detail-pane"><div class="bf-detail-text' + (txt.trim() ? '' : ' empty') +
      '" style="font-size:' + dsize + 'px;text-align:' + align + '">' +
      (txt.trim() ? escapeHtml(txt).replace(/\n/g, '<br>') : '（在右侧输入详情内容）') + '</div></div>';
}
/* 翻面：双击卡片触发，flipTarget 在 0° / 180° 之间切换，frame() 里做缓动 */
let flipTarget = 0, flipCur = 0;
function toggleFlip() {
  if (activeLayer) return;                 // 层级设置里不翻面
  flipTarget = flipTarget ? 0 : 180;
  if (flipTarget) renderBackFace();
  syncBackUI();
}
/* 背面 UI：右侧面板跟随翻面/模式自动切换，并同步「切」按钮显隐 */
function syncBackUI() {
  const back = flipTarget > 0;
  root.classList.toggle('back-showing', back);
  const pm = __byId('panelMain'), pb = __byId('panelBack');
  if (!activeLayer) {
    if (pm) pm.classList.toggle('hide', back);
    if (pb) pb.classList.toggle('hide', !back);
  }
  const isLogo = (P.backMode !== 'detail');
  const bl = __byId('bp-mode-logo'), bd = __byId('bp-mode-detail');
  if (bl) bl.classList.toggle('on', isLogo);
  if (bd) bd.classList.toggle('on', !isLogo);
  const lb = __byId('bpLogoBox'), db = __byId('bpDetailBox');
  if (lb) lb.classList.toggle('hide', !isLogo);
  if (db) db.classList.toggle('hide', isLogo);
  /* 输入控件同步当前值 */
  const li = __byId('bp-logo'); if (li) li.value = P.backLogo || '';
  const ls = __byId('bp-logo-size'); if (ls) { ls.value = Math.max(60, Math.min(200, Number(P.backLogoSize) || 120)); }
  const vs = __byId('v-bp-logo-size'); if (vs) vs.textContent = Math.round(Number(P.backLogoSize) || 120);
  const dt = __byId('bp-detail'); if (dt) dt.value = P.backDetail || '';
  const ds = __byId('bp-detail-size'); if (ds) { ds.value = Math.max(10, Math.min(20, Number(P.backDetailSize) || 12)); }
  const vd = __byId('v-bp-detail-size'); if (vd) vd.textContent = Math.round(Number(P.backDetailSize) || 12);
  const al = __byId('bp-align-left'), ac = __byId('bp-align-center');
  if (al) al.classList.toggle('on', P.backAlign !== 'center');
  if (ac) ac.classList.toggle('on', P.backAlign === 'center');
}
function setBackMode(m) {
  P.backMode = (m === 'detail') ? 'detail' : 'logo';
  renderBackFace(); syncBackUI(); saveState();
}
function setBackAlign(a) {
  P.backAlign = (a === 'center') ? 'center' : 'left';
  renderBackFace(); syncBackUI(); saveState();
}
/* 背面设置面板的事件绑定（面板是静态 DOM，只需绑一次） */
function bindBackPanel() {
  const logo = __byId('bp-logo'), lsize = __byId('bp-logo-size');
  const detail = __byId('bp-detail'), dsize = __byId('bp-detail-size');
  if (logo) logo.addEventListener('input', () => { P.backLogo = logo.value; renderBackFace(); saveState(); });
  if (lsize) lsize.addEventListener('input', () => {
    P.backLogoSize = Number(lsize.value) || 120;
    const v = __byId('v-bp-logo-size'); if (v) v.textContent = lsize.value;
    renderBackFace();
  });
  if (detail) detail.addEventListener('input', () => { P.backDetail = detail.value; renderBackFace(); saveState(); });
  if (dsize) dsize.addEventListener('input', () => {
    P.backDetailSize = Number(dsize.value) || 12;
    const v = __byId('v-bp-detail-size'); if (v) v.textContent = dsize.value;
    renderBackFace();
  });
  const bl = __byId('bp-mode-logo'), bd = __byId('bp-mode-detail');
  if (bl) bl.addEventListener('click', () => setBackMode('logo'));
  if (bd) bd.addEventListener('click', () => setBackMode('detail'));
  const al = __byId('bp-align-left'), ac = __byId('bp-align-center');
  if (al) al.addEventListener('click', () => setBackAlign('left'));
  if (ac) ac.addEventListener('click', () => setBackAlign('center'));
  const close = __byId('bpClose');
  if (close) close.addEventListener('click', () => { if (flipTarget) toggleFlip(); });
}
/* 「切」按钮：背面 Logo ↔ 详情 */
window.__holoSwitchClick = function () { if (flipTarget) setBackMode(P.backMode === 'detail' ? 'logo' : 'detail'); };
/* 拖动画布里的某一张图时，主卡上的同一张图跟着动 */
function syncItem(it, exceptEl) {
  root.querySelectorAll('.img-item[data-item="' + it.id + '"]').forEach((el) => {
    if (el !== exceptEl) applyItemStyle(el, it);
  });
}
/* 把某一层的图片渲染进指定容器；interactive=true 时才挂拖拽手柄（文字层的"贴纸模式"才为 true） */
function renderImgsInto(container, key, refEl, interactive) {
  if (!container) return;
  container.innerHTML = P.layers[key].imgs.map((it) => itemHtml(it, !!interactive)).join('');
  if (!interactive) return;
  container.querySelectorAll('.img-item').forEach((el) => {
    const it = P.layers[key].imgs.find((x) => x.id === Number(el.dataset.item));
    if (!it) return;
    /* 图上右上角的 ✕：点一下删掉这一张（按下时拦住冒泡，免得被当成拖动） */
    const del = el.querySelector('.eh-del');
    if (del) {
      del.addEventListener('pointerdown', (e) => { e.stopPropagation(); });
      del.addEventListener('click', (e) => { e.stopPropagation(); removeImg(key, it.id); });
    }
    /* scale 字段 = 这张图自身的缩放（与整层大小无关）；限位 = 鼠标被夹在卡片轮廓内 */
    makeDraggable(el, it, () => { applyItemStyle(el, it); syncItem(it, el); }, refEl, 'scale', true);
  });
}

/* ---------------- 层序（只有背景层锁死最底） ---------------- */
const ORDER_NAME = { foil: '镭射层', sticker: '贴纸层', text: '文字层', glass: '玻璃层' };
function applyOrder() {
  LAYER_EL.bg.style.zIndex = 1;
  order.forEach((k, i) => { if (LAYER_EL[k]) LAYER_EL[k].style.zIndex = 10 + i; });
  renderOrderBox();
}
function renderOrderBox() {
  const box = root.querySelector('#orderBox');
  box.innerHTML = '<div class="orderRow"><em>1. 背景层（锁死最底，不可调整）</em></div>' +
    order.map((k, i) =>
      '<div class="orderRow"><span>' + (i + 2) + '. ' + ORDER_NAME[k] + '</span>' +
      '<button data-up="' + k + '"' + (i === 0 ? ' disabled' : '') + '>↑</button>' +
      '<button data-dn="' + k + '"' + (i === order.length - 1 ? ' disabled' : '') + '>↓</button></div>').join('');
  box.querySelectorAll('button[data-up]').forEach((b) => b.addEventListener('click', () => moveLayer(b.dataset.up, -1)));
  box.querySelectorAll('button[data-dn]').forEach((b) => b.addEventListener('click', () => moveLayer(b.dataset.dn, +1)));
}
function moveLayer(key, dir) {
  const i = order.indexOf(key), j = i + dir;
  if (i < 0 || j < 0 || j >= order.length) return;
  const kA = order[i], kB = order[j];
  [order[i], order[j]] = [order[j], order[i]];
  const la = P.layers[kA], lb = P.layers[kB];
  const tl = la.lvl; la.lvl = lb.lvl; lb.lvl = tl;
  syncLvlSliders();
  applyLayers();
  applyOrder();
}
function syncLvlSliders() {
  order.forEach((k) => {
    const s = __byId('p-lvl-' + k);
    if (!s) return;
    s.value = P.layers[k].lvl;
    __byId('v-lvl-' + k).textContent = String(P.layers[k].lvl);
  });
}

/* ---------------- 文字层：预设模板 + 自定义文本框 ---------------- */
/* 一段模板文字：字段名 + 可选的"单独样式" + 选中态（Q = 可选状态源，迷你卡渲染时传那一份） */
function tfHtml(f, tag, cls, text, Q) {
  Q = Q || P;
  const st = Q.txtStyle[f];
  const c = ((cls || '') + (Q.selField === f ? ' sel' : '')).trim();
  return '<' + tag + (c ? ' class="' + c + '"' : '') + ' data-tf="' + f + '"' +
    (st ? ' style="' + tfCss(st) + '"' : '') + '>' + escapeHtml(text) + '</' + tag + '>';
}
/* 预设模板的内容渲染（排版方案由外层 .text-template 上的 tpl-xxx 类决定） */
function tplInnerHtml(Q) {
  Q = Q || P;
  const T = Q.tplData;
  return tfHtml('title', 'div', 't-name', T.title, Q) +
    tfHtml('sub', 'div', 't-sub', T.sub, Q) +
    '<div class="t-list">' +
      T.models.map((m, i) =>
        '<div class="t-row">' + tfHtml('c' + i, 'span', 't-cat', T.cats[i], Q) +
        tfHtml('m' + i, 'span', 't-model', m, Q) + '</div>').join('') +
    '</div>' +
    '<div class="t-foot">' + tfHtml('flabel', 'span', '', T.flabel, Q) +
    tfHtml('price', 'b', '', T.price, Q) + '</div>';
}
/* 主卡上的模板：用预设模板方式时显示，自定义文本方式时藏起来 */
function applyTextMode() {
  const el = root.querySelector('#textTemplate');
  el.className = 'text-template tpl-' + P.tplScheme + (P.useTemplate ? '' : ' hide');
  el.innerHTML = tplInnerHtml();
}
/* 预设模板里的文字：画布里点进去直接改，改完同时写回 tplData 与主卡 */
function bindTplEdit(container) {
  if (!container) return;
  container.querySelectorAll('[data-tf]').forEach((el) => {
    el.setAttribute('contenteditable', 'true');
    el.addEventListener('input', () => setTplField(el.dataset.tf, el.textContent));
    /* 点哪段就选中哪段（只改 class 与右侧面板，不重建画布，免得打断输入光标） */
    el.addEventListener('pointerdown', () => selectField(el.dataset.tf));
  });
}
function setTplField(f, val) {
  const T = P.tplData, i = Number(f.slice(1));
  if (f === 'title') T.title = val;
  else if (f === 'sub') T.sub = val;
  else if (f === 'flabel') T.flabel = val;
  else if (f === 'price') T.price = val;
  else if (f[0] === 'c') T.cats[i] = val;
  else if (f[0] === 'm') T.models[i] = val;
  const el = root.querySelector('#textTemplate [data-tf="' + f + '"]');
  if (el) el.textContent = val;
}

/* ---------- 每一段文字的单独样式：颜色 / 透明度 / 辉光 / 阴影 / 字间距 ---------- */
const TF_NAME = { title: '标题', sub: '副标题', flabel: '总价标签', price: '总价' };
function fieldLabel(f) {
  if (TF_NAME[f]) return TF_NAME[f];
  if (f.indexOf('box:') === 0) return '文本框';
  const i = Number(f.slice(1)) + 1;
  if (f[0] === 'c') return '配件名 ' + i;
  if (f[0] === 'm') return '型号 ' + i;
  return f;
}
/* 把一段文字的样式拼成内联 CSS。
   一层 text-shadow 的黑度上限就是 rgba(...,1.0)，所以「加深」要靠【叠加层数】——
   CSS 会把多层阴影逐层合成，同样范围下叠得越多就越黑越实。
   · 0~50%：1 层，浓度 0 → 0.5（每级只涨 1%，前段很好细调）
   · 50~100%：层数 1 → 4，浓度 0.5 → 1.0
   全程位置（下偏移 2px）和模糊半径（10px）都不变，所以只是"更深"，不是"更大"。
   50% 正好等于整层默认的「0 2px 10px rgba(0,0,0,.50)」，选中某段时画面不跳。
   辉光用这段文字自己的颜色。 */
const SHADOW_DY = 2, SHADOW_BLUR = 10;
function tfCss(st) {
  const sh = [];
  if (st.shadow > 0) {
    const a = Math.min(1, st.shadow / 100).toFixed(2);
    const n = st.shadow <= 50 ? 1 : Math.min(4, 1 + Math.floor((st.shadow - 50) / (50 / 3)));
    const one = '0 ' + SHADOW_DY + 'px ' + SHADOW_BLUR + 'px rgba(0,0,0,' + a + ')';
    for (let i = 0; i < n; i += 1) sh.push(one);
  }
  if (st.glow > 0) sh.push('0 0 ' + st.glow + 'px ' + st.color);
  return 'color:' + st.color + ';opacity:' + st.opacity +
    ';letter-spacing:' + st.ls + 'px' +
    ';text-shadow:' + (sh.length ? sh.join(', ') : 'none') + ';';
}
/* 取这一段文字的样式；还没设过就按"整层默认值"给一份，改的时候才真正建条目
   （这样"点一下选中"不会算成改动） */
function tfDefaults() { return { color: P.txtColor, opacity: 1, glow: 0, shadow: 50, ls: 0 }; }
function ensureTfStyle(f) {
  if (!P.txtStyle[f]) P.txtStyle[f] = tfDefaults();
  return P.txtStyle[f];
}
function tfStyleTargets(f) {
  if (f.indexOf('box:') === 0) {
    return root.querySelectorAll('.ebox[data-id="' + f.slice(4) + '"] .ebox-txt');
  }
  return root.querySelectorAll('[data-tf="' + f + '"]');
}
/* 只改目标元素的内联样式、不重建画布 —— 正在输入的光标不会丢 */
function applyFieldStyle(f) {
  const st = P.txtStyle[f];
  tfStyleTargets(f).forEach((el) => {
    if (st) el.style.cssText = tfCss(st); else el.removeAttribute('style');
  });
}
function syncSelClass() {
  root.querySelectorAll('#lcContent [data-tf]').forEach((el) => {
    el.classList.toggle('sel', el.dataset.tf === P.selField);
  });
  root.querySelectorAll('#lcContent .ebox').forEach((el) => {
    el.classList.toggle('sel', ('box:' + el.dataset.id) === P.selField);
  });
}
function selectField(f) {
  if (P.selField === f) return;
  P.selField = f;
  syncSelClass();
  if (activeLayer === 'text') renderLayerPanel('text');
}
function clearFieldSel() {
  P.selField = null;
  syncSelClass();
  renderLayerPanel('text');
}
/* 右侧「选中文字样式」那一组 */
function fieldStyleHtml() {
  const f = P.selField;
  if (!f) {
    return '<div class="note" style="margin-top:0">在左边画布里<b>点一下某段文字</b>，就能单独调它的' +
      '颜色 / 透明度 / 辉光 / 阴影 / 字间距。没单独调过的段落跟着上面的「整层」设置走。</div>';
  }
  const st = P.txtStyle[f] || tfDefaults();
  return '<div class="note" style="margin-top:0">正在编辑：<b>' + escapeHtml(fieldLabel(f)) + '</b>' +
      '<button type="button" class="grp-reset" id="fs-clear">取消选中</button></div>' +
    '<div class="row"><label>文字颜色</label><div class="swatches">' +
      TXT_COLORS.map((c) => '<span class="swatch' + (st.color === c ? ' on' : '') +
        '" data-fscolor="' + c + '" style="background:' + c + '"></span>').join('') +
      '<input type="color" id="fs-color" value="' + st.color + '" title="自定义颜色">' +
    '</div></div>' +
    '<div class="row"><label>透明度</label><input type="range" id="fs-op" min="0" max="1" step="0.01" value="' + st.opacity + '">' +
      '<output id="fsv-op">' + Math.round(st.opacity * 100) + '%</output></div>' +
    '<div class="row"><label>辉光强度</label><input type="range" id="fs-glow" min="0" max="24" step="0.5" value="' + st.glow + '">' +
      '<output id="fsv-glow">' + st.glow + '</output></div>' +
    '<div class="row"><label>阴影深度</label><input type="range" id="fs-shadow" min="0" max="100" step="1" value="' + st.shadow + '">' +
      '<output id="fsv-shadow">' + Math.round(st.shadow) + '%</output></div>' +
    '<div class="note" style="border-top:none;padding-top:0">阴影的位置和大小全程不变。深度先加<b>浓度</b>（每级很小、好细调），' +
      '过一半后靠<b>叠加多层阴影</b>继续加深，所以拉到最深处是真的更黑更实，而不是变大。</div>' +
    '<div class="row"><label>字间距</label><input type="range" id="fs-ls" min="-2" max="10" step="0.5" value="' + st.ls + '">' +
      '<output id="fsv-ls">' + st.ls + 'px</output></div>' +
    '<div class="toggles" style="margin-top:6px"><button id="fs-reset">这一段恢复默认</button></div>';
}
/* 绑定「选中文字样式」里的控件 */
function bindFieldStyle() {
  const f = P.selField;
  if (!f) return;
  const R = (id, key, fmt) => {
    const inp = __byId(id);
    if (!inp) return;
    inp.addEventListener('input', () => {
      const st = ensureTfStyle(f);
      st[key] = Number(inp.value);
      __byId(id.replace('fs-', 'fsv-')).textContent = fmt(st[key]);
      applyFieldStyle(f);
    });
  };
  R('fs-op', 'opacity', (v) => Math.round(v * 100) + '%');
  R('fs-glow', 'glow', (v) => String(v));
  R('fs-shadow', 'shadow', (v) => Math.round(v) + '%');
  R('fs-ls', 'ls', (v) => v + 'px');
  root.querySelectorAll('#lpBody .swatch[data-fscolor]').forEach((s) => {
    s.addEventListener('click', () => {
      ensureTfStyle(f).color = s.dataset.fscolor;
      applyFieldStyle(f);
      root.querySelectorAll('#lpBody .swatch[data-fscolor]').forEach((x) => x.classList.toggle('on', x === s));
    });
  });
  const cp = root.querySelector('#fs-color');
  if (cp) cp.addEventListener('input', () => {
    ensureTfStyle(f).color = cp.value;
    applyFieldStyle(f);
    root.querySelectorAll('#lpBody .swatch[data-fscolor]').forEach((x) => x.classList.remove('on'));
  });
  const rc = root.querySelector('#fs-clear');
  if (rc) rc.addEventListener('click', () => clearFieldSel());
  const rr = root.querySelector('#fs-reset');
  if (rr) rr.addEventListener('click', () => {
    delete P.txtStyle[f];
    applyFieldStyle(f);
    renderCanvas('text'); renderLayerPanel('text');
  });
}
function escapeHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function boxStyle(b) {
  return 'left:' + (50 + b.x) + '%;top:' + (50 + b.y) + '%;' +
         '--bx-rot:' + b.rot + 'deg;--bx-scale:' + b.scale;
}
function buildBoxes(container, editable, refEl) {
  if (!container) return;
  container.innerHTML = P.boxes.map((b) => {
    const st = P.txtStyle['box:' + b.id];
    return '<div class="ebox' + (P.selField === 'box:' + b.id ? ' sel' : '') + '" data-id="' + b.id + '" style="' + boxStyle(b) + '">' +
      '<div class="ebox-bar" data-h="move"></div>' +
      '<div class="ebox-txt"' + (editable ? ' contenteditable="true"' : '') +
        (st ? ' style="' + tfCss(st) + '"' : '') + '>' + escapeHtml(b.text) + '</div>' +
      '<span class="eh eh-rot" data-h="rot"></span>' +
      '<span class="eh eh-scale" data-h="scale"></span>' +
    '</div>';
  }).join('');
  if (!editable) return;   // 主卡上的文本框只显示，编辑都在"层级设置"画布里
  container.querySelectorAll('.ebox').forEach((el) => {
    const b = P.boxes.find((x) => x.id === Number(el.dataset.id));
    if (!b) return;
    el.addEventListener('pointerdown', () => selectField('box:' + b.id));
    const txt = el.querySelector('.ebox-txt');
    txt.addEventListener('input', () => {
      b.text = txt.textContent;
      root.querySelectorAll('.ebox[data-id="' + b.id + '"] .ebox-txt').forEach((t2) => {
        if (t2 !== txt) t2.textContent = b.text;
      });
    });
    makeDraggable(el, b, () => {
      el.style.left = (50 + b.x) + '%';
      el.style.top  = (50 + b.y) + '%';
      el.style.setProperty('--bx-rot', b.rot + 'deg');
      el.style.setProperty('--bx-scale', b.scale);
    }, refEl);
  });
}
function renderTextBoxes() {
  const c = root.querySelector('#textBoxes');
  /* 用预设模板方式时不能自己加文本框：自定义文本框整块藏掉（数据仍保留，切回来还在） */
  if (P.useTemplate) { c.innerHTML = ''; return; }
  buildBoxes(c, false, card);
}

/* ---------------- 单层层级设置 ---------------- */
function lcFrameEl() { return root.querySelector('.lc-frame'); }
/* 贴纸层的画布顶部提示语（其余层按"当前模式"走 BASE_MODE_HINT / STICKER_MODE_HINT） */
const LAYER_HINT = {
  sticker: '本层可以放抠图/图片：拖图=挪位置（鼠标被限制在轮廓内），拖右下角=改这张图自身的大小，拖顶部圆点=旋转，点图上右上角 ✕ = 删掉这一张。'
};
const STICKER_MODE_HINT = '贴纸模式：只能操作本层的抠图/图片 —— 拖动=挪位置（鼠标被限制在轮廓内）、右下角=缩放、顶部圆点=旋转、右上角 ✕=删除。';
const BASE_MODE_HINT = {
  bg:    '背景模式：在右侧选背景底预设；要放 / 要动本层抠图，先切到「贴纸模式」。',
  foil:  '镭射模式：画布上这块就是材质的实时预览（它会自己缓慢摆动，方便看光效）—— 右侧换「镭射图案 / 星点闪烁」预设，数值在「光效参数」「星光 · 十字闪」里调；要放 / 要动本层抠图，先切到「贴纸模式」。',
  glass: '玻璃模式：在右侧选玻璃材质预设；要放 / 要动本层抠图，先切到「贴纸模式」。'
};
function lcHintText(key) {
  if (key === 'sticker') return LAYER_HINT.sticker;
  if (layerMode(key) === 'sticker') {
    return STICKER_MODE_HINT + ' 要换本层材质，先切回「' + (MODE_LABEL[key] || '材质模式') + '」。';
  }
  if (key === 'text') {
    return P.useTemplate
      ? '文字模式 · 预设模板：排版位置固定，直接点画布里的文字就能改内容；这种方式不能再自己加文本框。'
      : '文字模式 · 自定义文本：点右侧「＋ 添加文本框」自己加；拖动=挪位置、右下角=缩放、顶部圆点=旋转。';
  }
  return BASE_MODE_HINT[key] || '';
}
function refreshLcHint(key) { root.querySelector('#lcHint').textContent = lcHintText(key); }
function openLayerEditor(key) {
  activeLayer = key;
  /* 层级设置里卡片是静态小预览，先回到正面；背面设置面板同时收起 */
  flipTarget = 0; flipCur = 0;
  root.classList.remove('back-showing');
  const bp = __byId('panelBack'); if (bp) bp.classList.add('hide');
  card.classList.remove('editing');
  root.querySelectorAll('.sel').forEach((m) => m.classList.remove('sel'));

  leftCol.classList.add('layer-mode');
  targetX = 0; targetY = 0; curX = 0; curY = 0;
  root.querySelector('#layerCanvas').classList.remove('hide');
  root.querySelector('#lcTitle').textContent = LAYER_CN[key] + ' · 层级设置';
  P.textMode = 'text';                 // 一进层级设置默认在"材质模式"（贴纸层无影响）
  if (key !== 'text' && P.mode[key]) P.mode[key] = 'base';
  P.selField = null;                    // 也没有选中的文字段
  P.snap = snapState(key);              // 拍一张快照：退出时对比是否动过（只用于提醒，不用于回滚）
  refreshLcHint(key);
  /* 右侧面板整个换成"这一层的专属设置" */
  root.querySelector('#panelMain').classList.add('hide');
  root.querySelector('#panelLayer').classList.remove('hide');
  renderLayerPanel(key);
  renderCanvasTools(key);
  renderCanvas(key);
  applyLayers();
}
function closeLayerEditor() {
  activeLayer = null;
  P.selField = null;
  leftCol.classList.remove('layer-mode');
  root.querySelector('#layerCanvas').classList.add('hide');
  root.querySelector('#lcContent').innerHTML = '';
  /* 右侧面板换回整卡设置：正面回参数调节，背面回背面设置 */
  root.querySelector('#panelLayer').classList.add('hide');
  const back = flipTarget > 0;
  root.querySelector('#panelMain').classList.toggle('hide', back);
  const bp = __byId('panelBack'); if (bp) bp.classList.toggle('hide', !back);
  refreshSliders();      // 层级设置里用 lp- 滑杆改过参数的话，整卡面板的滑杆位置要同步过来
  renderImgs();
  renderTextBoxes();
}
function renderCanvasTools(key) {
  const box = root.querySelector('#lcTools');
  box.classList.remove('hide');
  /* 有"本层材质"的层（文字/背景/镭射/玻璃）顶部都有：材质模式 / 贴纸模式 */
  const mLab = MODE_LABEL[key], m = layerMode(key);
  let html = '';
  if (mLab) {
    html += '<button id="lc-mode-base" class="' + (m === 'sticker' ? '' : 'on') + '">' + mLab + '</button>' +
            '<button id="lc-mode-sticker" class="' + (m === 'sticker' ? 'on' : '') + '">贴纸模式</button>' +
            '<span class="lc-sep"></span>';
  }
  html += '<button id="lc-pick">＋ 选择抠图…</button>';
  box.innerHTML = html;
  root.querySelector('#lc-pick').addEventListener('click', () => pickImage(key));
  const mb = root.querySelector('#lc-mode-base'), ms = root.querySelector('#lc-mode-sticker');
  if (mb) mb.addEventListener('click', () => setLayerMode(key, key === 'text' ? 'text' : 'base'));
  if (ms) ms.addEventListener('click', () => setLayerMode(key, 'sticker'));
}
function renderCanvas(key) {
  const c = root.querySelector('#lcContent');
  const isText = (key === 'text');
  /* 每一层都分「本层材质模式 / 贴纸模式」：只有贴纸模式里图片才能被拖动、缩放、删除 */
  const stickerMode = (layerMode(key) === 'sticker');
  /* 图片在最下面，文字内容压在图片上面（与主卡顺序一致） */
  let html = '<div class="imgs" id="lcImgs"></div>';
  if (isText) {
    /* 画布里只放"文字层自己"的东西：不铺背景、不显示其他层（透明格子底 + 本层文字/贴图） */
    if (P.useTemplate) html += '<div class="text-template tpl-' + P.tplScheme + '">' + tplInnerHtml() + '</div>';
    else html += '<div class="text-boxes" id="lcBoxes"></div>';
  } else if (key === 'bg') {
    html = '<div class="layer-bg' + ((BG_PRESETS[P.layers.bg.preset] || BG_PRESETS[0]).none ? ' bg-none' : '') +
           '" style="position:absolute;inset:0;border-radius:24px;background:' + bgPresetCss() +
           ';--bg-tex:' + bgTexCss() + ';--bg-tex-o:' + bgTexOpacity() + '"></div>' + html;
  } else if (key === 'glass') {
    /* 画布里的玻璃预览也要带上"光照 + 表面纹理"两维：光照进 .glass-lit，纹理走 --glass-tex */
    html = '<div class="glass" style="position:absolute;inset:0;--glass-lit-o:' + P.glassLit +
           ';--glass-tex:' + glassTexCss() + ';--glass-tex-o:' + glassTexOpacity() + '">' +
           '<div class="glass-lit" style="background:' + glassPresetCss() + '"></div></div>' + html;
  } else if (key === 'foil') {
    /* 镭射是 WebGL 整版材质：画布上不放说明文字，直接把材质本身画出来（下面挂进来的预览 canvas） */
  }
  c.innerHTML = html;
  /* 镭射预览 canvas 挂在最前面（在抠图下面，和实装的层序一致），由 frame() 每帧实时画 */
  if (key === 'foil') {
    if (!lcGLr) lcGLr = makeGL(lcFoilCanvas);
    if (lcGLr) c.insertBefore(lcFoilCanvas, c.firstChild);
    else c.insertAdjacentHTML('afterbegin', '<div class="lc-note">当前环境不支持 WebGL，看不到镭射材质预览。</div>');
  }
  /* 把文字层的"颜色 / 字体 / 字号"带给画布，这样编辑态 = 实装态 */
  c.style.setProperty('--txt-color', P.txtColor);
  c.style.setProperty('--txt-font', P.txtFont);
  c.style.setProperty('--txt-fs', String(P.txtScale));
  renderImgsInto(root.querySelector('#lcImgs'), key, lcFrameEl(), stickerMode);
  if (isText) {
    if (P.useTemplate) { if (!stickerMode) bindTplEdit(c.querySelector('.text-template')); }
    else buildBoxes(root.querySelector('#lcBoxes'), !stickerMode, lcFrameEl());
  }
}
/* 层级设置画布里的"本层材质预览"：配套参数一变就只改那几个值（不整块重画，免得图片来回重建） */
function updateCanvasPreview(key) {
  if (activeLayer !== key) return;
  const c = root.querySelector('#lcContent');
  if (!c) return;
  if (key === 'bg') {
    const el = c.querySelector('.layer-bg');
    if (!el) return;
    el.style.background = bgPresetCss();
    el.style.setProperty('--bg-tex', bgTexCss());
    el.style.setProperty('--bg-tex-o', String(bgTexOpacity()));
  } else if (key === 'glass') {
    const el = c.querySelector('.glass');
    if (!el) return;
    el.style.setProperty('--glass-lit-o', String(P.glassLit));
    el.style.setProperty('--glass-tex', glassTexCss());
    el.style.setProperty('--glass-tex-o', String(glassTexOpacity()));
    const lit = el.querySelector('.glass-lit');
    if (lit) lit.style.background = glassPresetCss();
  }
}
function addBox() {
  P.seq += 1;
  P.boxes.push({ id: P.seq, text: '点这里输入文字', x: 0, y: 0, scale: 1, rot: 0 });
  renderTextBoxes();
  if (activeLayer === 'text') renderCanvas('text');
}

/* ---------------- 往某一层加 / 删抠图 ---------------- */
function pickImage(key) { pickLayer = key; filePick.value = ''; filePick.click(); }
function removeImg(key, id) {
  P.layers[key].imgs = P.layers[key].imgs.filter((x) => x.id !== id);
  renderImgs();
  renderCanvas(key);
  renderLayerPanel(key);
}

/* ============ 层级设置面板：右侧换成"当前层的专属设置" ============ */

/* 内置抠图库：7 张全部按"高级闪卡"质感重做 —— 深色底壳 + 真渐变高光 + 微发光细节，
   统一配色（青蓝 / 紫 / 金）。渲染时统一转成 data URI 的 <img>，SVG 内部的渐变 id 天然隔离 */
const LIB = [
  { name: '显卡', svg: DEFAULT_SVG },
  { name: 'CPU', svg: `<svg viewBox="0 0 240 200" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="cpuBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#a9bcd6"/><stop offset="1" stop-color="#5c6f8c"/>
        </linearGradient>
        <linearGradient id="cpuDie" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#f2f7ff"/><stop offset="1" stop-color="#b3c2d9"/>
        </linearGradient>
        <linearGradient id="cpuPin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#c9a55e"/><stop offset="1" stop-color="#8a6d33"/>
        </linearGradient>
      </defs>
      <rect x="58" y="38" width="124" height="124" rx="12" fill="url(#cpuBody)"/>
      <rect x="58" y="38" width="124" height="124" rx="12" fill="none" stroke="#d8e1ee" stroke-width="1.5" opacity=".6"/>
      <rect x="76" y="56" width="88" height="88" rx="8" fill="url(#cpuDie)"/>
      <rect x="76" y="56" width="88" height="88" rx="8" fill="none" stroke="#8ea0b8" stroke-width="1.5"/>
      <rect x="94" y="74" width="52" height="52" rx="5" fill="#1c2333"/>
      <rect x="94" y="74" width="52" height="52" rx="5" fill="none" stroke="#7fe6ff" stroke-width="1.5" opacity=".55"/>
      <path d="M58 60 h-14 M58 86 h-14 M58 112 h-14 M58 138 h-14 M196 60 h14 M196 86 h14 M196 112 h14 M196 138 h14 M84 38 v-14 M112 38 v-14 M140 38 v-14 M168 38 v-14 M84 162 v14 M112 162 v14 M140 162 v14 M168 162 v14"
        stroke="url(#cpuPin)" stroke-width="6" stroke-linecap="round"/>
      <circle cx="120" cy="100" r="3" fill="#7fe6ff"/>
    </svg>` },
  { name: '水冷头', svg: `<svg viewBox="0 0 240 200" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="wcBody" cx="0.5" cy="0.4" r="0.6">
          <stop offset="0" stop-color="#4d5b78"/><stop offset="1" stop-color="#141824"/>
        </radialGradient>
        <linearGradient id="wcRing" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#7fe6ff"/><stop offset="1" stop-color="#7b61ff"/>
        </linearGradient>
        <radialGradient id="wcCore" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stop-color="#7fe6ff" stop-opacity=".9"/><stop offset="1" stop-color="#7fe6ff" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <circle cx="120" cy="100" r="64" fill="url(#wcBody)"/>
      <circle cx="120" cy="100" r="64" fill="none" stroke="url(#wcRing)" stroke-width="3"/>
      <circle cx="120" cy="100" r="50" fill="#20283a"/>
      <circle cx="120" cy="100" r="50" fill="none" stroke="#3d4a63" stroke-width="1"/>
      <circle cx="120" cy="100" r="46" fill="url(#wcCore)" opacity=".5"/>
      <path d="M120 100 L120 56 A44 44 0 0 1 156 70 Z" fill="#7fe6ff" opacity=".55"/>
      <path d="M120 100 L120 144 A44 44 0 0 1 84 130 Z" fill="#7b61ff" opacity=".55"/>
      <path d="M120 100 L156 130 A44 44 0 0 1 120 144 Z" fill="#ff5aa0" opacity=".4"/>
      <circle cx="120" cy="100" r="12" fill="#8fa4c2"/>
      <circle cx="120" cy="100" r="12" fill="none" stroke="#d8e1ee" stroke-width="1.5" opacity=".7"/>
    </svg>` },
  { name: '机箱', svg: `<svg viewBox="0 0 240 200" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="caseBody" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#3d4a63"/><stop offset="0.5" stop-color="#1f2637"/><stop offset="1" stop-color="#141824"/>
        </linearGradient>
        <linearGradient id="caseEdge" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#7fe6ff"/><stop offset="1" stop-color="#7b61ff"/>
        </linearGradient>
        <linearGradient id="caseGlass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#4d5b78" stop-opacity=".5"/><stop offset="1" stop-color="#141824" stop-opacity=".85"/>
        </linearGradient>
      </defs>
      <rect x="76" y="18" width="110" height="164" rx="10" fill="url(#caseBody)"/>
      <rect x="76" y="18" width="110" height="164" rx="10" fill="none" stroke="url(#caseEdge)" stroke-width="2.5" opacity=".8"/>
      <rect x="86" y="30" width="90" height="140" rx="6" fill="url(#caseGlass)"/>
      <rect x="86" y="30" width="90" height="140" rx="6" fill="none" stroke="#7fe6ff" stroke-width="1" opacity=".4"/>
      <rect x="98" y="42" width="66" height="44" rx="4" fill="#141824"/>
      <circle cx="131" cy="120" r="24" fill="#20283a"/>
      <circle cx="131" cy="120" r="24" fill="none" stroke="url(#caseEdge)" stroke-width="2"/>
      <circle cx="131" cy="120" r="8" fill="#8fa4c2"/>
      <rect x="98" y="150" width="66" height="6" rx="3" fill="#7fe6ff" opacity=".45"/>
      <rect x="98" y="160" width="40" height="4" rx="2" fill="#7b61ff" opacity=".45"/>
    </svg>` },
  { name: '风扇', svg: `<svg viewBox="0 0 240 200" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="fanBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#3d4a63"/><stop offset="1" stop-color="#141824"/>
        </linearGradient>
        <radialGradient id="fanHub" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stop-color="#8fa4c2"/><stop offset="1" stop-color="#3d4a63"/>
        </radialGradient>
        <linearGradient id="fanBlade1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#7fe6ff"/><stop offset="1" stop-color="#4ab8e6"/>
        </linearGradient>
        <linearGradient id="fanBlade2" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#7b61ff"/><stop offset="1" stop-color="#9d7bff"/>
        </linearGradient>
        <linearGradient id="fanBlade3" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#ff5aa0"/><stop offset="1" stop-color="#ff8ab5"/>
        </linearGradient>
      </defs>
      <rect x="44" y="24" width="152" height="152" rx="18" fill="url(#fanBody)"/>
      <rect x="44" y="24" width="152" height="152" rx="18" fill="none" stroke="#7fe6ff" stroke-width="2.5" opacity=".7"/>
      <circle cx="120" cy="100" r="58" fill="#141824"/>
      <circle cx="120" cy="100" r="58" fill="none" stroke="#3d4a63" stroke-width="1.5"/>
      <g>
        <path d="M120 100 C152 76 174 88 166 108 C156 130 134 126 120 100 Z" fill="url(#fanBlade1)" opacity=".85"/>
        <path d="M120 100 C96 132 84 154 106 162 C130 170 134 148 120 100 Z" fill="url(#fanBlade2)" opacity=".85"/>
        <path d="M120 100 C88 76 66 88 74 108 C84 130 106 126 120 100 Z" fill="url(#fanBlade3)" opacity=".85"/>
      </g>
      <circle cx="120" cy="100" r="14" fill="url(#fanHub)"/>
      <circle cx="120" cy="100" r="14" fill="none" stroke="#d8e1ee" stroke-width="1.5" opacity=".8"/>
      <circle cx="120" cy="100" r="4" fill="#7fe6ff"/>
    </svg>` },
  { name: '电源', svg: `<svg viewBox="0 0 240 200" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="psuBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#4a5568"/><stop offset="1" stop-color="#2b3346"/>
        </linearGradient>
        <linearGradient id="psuEdge" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#7fe6ff"/><stop offset="1" stop-color="#7b61ff"/>
        </linearGradient>
        <radialGradient id="psuGrill" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stop-color="#3d4a63"/><stop offset="1" stop-color="#141824"/>
        </radialGradient>
      </defs>
      <rect x="34" y="46" width="172" height="108" rx="10" fill="url(#psuBody)"/>
      <rect x="34" y="46" width="172" height="108" rx="10" fill="none" stroke="url(#psuEdge)" stroke-width="2.5" opacity=".75"/>
      <rect x="34" y="46" width="46" height="108" rx="10" fill="#4a5568" opacity=".4"/>
      <circle cx="140" cy="100" r="40" fill="url(#psuGrill)"/>
      <circle cx="140" cy="100" r="40" fill="none" stroke="url(#psuEdge)" stroke-width="2" opacity=".8"/>
      <g stroke="#8fa4c2" stroke-width="3" opacity=".8">
        <path d="M140 66 v68 M106 100 h68 M116 76 v48 M164 76 v48 M116 124 h48"/>
      </g>
      <rect x="46" y="62" width="20" height="76" rx="4" fill="#1c2333"/>
      <rect x="46" y="62" width="20" height="76" rx="4" fill="none" stroke="#7fe6ff" stroke-width="1.5" opacity=".55"/>
      <path d="M56 70 v60" stroke="#7fe6ff" stroke-width="2" opacity=".7"/>
    </svg>` },
  { name: '内存', svg: `<svg viewBox="0 0 240 200" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="ramBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#3d8a70"/><stop offset="1" stop-color="#1f4538"/>
        </linearGradient>
        <linearGradient id="ramChip" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#3d4a63"/><stop offset="1" stop-color="#141824"/>
        </linearGradient>
        <linearGradient id="ramPin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#c9a55e"/><stop offset="1" stop-color="#8a6d33"/>
        </linearGradient>
        <linearGradient id="ramHeat" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#7fe6ff"/><stop offset="1" stop-color="#7b61ff"/>
        </linearGradient>
      </defs>
      <rect x="20" y="72" width="200" height="56" rx="6" fill="url(#ramBody)"/>
      <rect x="20" y="72" width="200" height="56" rx="6" fill="none" stroke="url(#ramHeat)" stroke-width="2.5" opacity=".8"/>
      <rect x="38" y="84" width="30" height="14" rx="3" fill="url(#ramChip)"/>
      <rect x="74" y="84" width="30" height="14" rx="3" fill="url(#ramChip)"/>
      <rect x="110" y="84" width="30" height="14" rx="3" fill="url(#ramChip)"/>
      <rect x="146" y="84" width="30" height="14" rx="3" fill="url(#ramChip)"/>
      <rect x="182" y="84" width="24" height="14" rx="3" fill="url(#ramChip)" opacity=".6"/>
      <path d="M42 128 v12 M66 128 v12 M90 128 v12 M114 128 v12 M138 128 v12 M162 128 v12 M186 128 v12"
        stroke="url(#ramPin)" stroke-width="5" stroke-linecap="round"/>
      <rect x="20" y="100" width="200" height="3" fill="url(#ramHeat)" opacity=".35"/>
    </svg>` }
];

const TXT_COLORS = ['#ffffff', '#ffe680', '#7fd8ff', '#ff8ab5', '#8affc1', '#c9a55f', '#ff7a5c', '#b28dff', '#111111'];
const FONTS = [
  { n: '微软雅黑', v: '"Microsoft YaHei", "PingFang SC", sans-serif' },
  { n: '黑体',     v: 'SimHei, "Microsoft YaHei", sans-serif' },
  { n: '宋体',     v: 'SimSun, serif' },
  { n: '楷体',     v: 'KaiTi, STKaiti, serif' },
  { n: '仿宋',     v: 'FangSong, STFangsong, serif' },
  { n: 'Arial',    v: 'Arial, Helvetica, sans-serif' },
  { n: 'Georgia',  v: 'Georgia, serif' }
];

/* ---- 每层的「材质预设」：第 1 个就是这张卡当前正在用的材质 ---- */
const BG_PRESETS = [
  /* 卡面材质：卡片最底层「材质本身」，不含任何图案。
     纹理在下面按工艺用 Canvas 生成，这里先放同色系的占位渐变兜底。 */
  { name: '拉丝铝',   sheen: 0.34, pbr:{ base:[0.74,0.77,0.80], metal:1.0, rough:0.34, brush:0.55 }, css: 'linear-gradient(160deg,#d3d8de,#c2c8cf)' },
  { name: '喷砂铝',   sheen: 0.16, pbr:{ base:[0.66,0.69,0.73], metal:1.0, rough:0.58, brush:0.14 }, css: 'linear-gradient(160deg,#c2c8d0,#b3bac2)' },
  { name: '镜面钢',   sheen: 0.55, pbr:{ base:[0.86,0.89,0.93], metal:1.0, rough:0.09, brush:0.10 }, css: 'linear-gradient(160deg,#d3dbe5,#7c8691)' },
  { name: '阳极氧化·深空灰', sheen: 0.20, pbr:{ base:[0.13,0.15,0.18], metal:1.0, rough:0.42, brush:0.30 }, css: 'linear-gradient(160deg,#3b4149,#31363d)' },
  { name: '阳极氧化·香槟金', sheen: 0.26, pbr:{ base:[0.85,0.68,0.42], metal:1.0, rough:0.24, brush:0.25 }, css: 'linear-gradient(160deg,#c9b691,#bca780)' },
  { name: '钛金属',   sheen: 0.32, pbr:{ base:[0.52,0.55,0.60], metal:1.0, rough:0.30, brush:0.45 }, css: 'linear-gradient(160deg,#9aa0a8,#5c626b)' },
  { name: '碳纤维',   sheen: 0.40, pbr:{ base:[0.05,0.06,0.07], metal:0.25, rough:0.42, brush:0.0 }, css: 'linear-gradient(160deg,#1a1f27,#0b0e12)' },
  { name: '哑光黑',   sheen: 0.10, pbr:{ base:[0.045,0.05,0.06], metal:0.0, rough:0.80, brush:0.0 }, css: 'linear-gradient(160deg,#1b1f25,#0a0d11)' },
  { name: '陶瓷白',   sheen: 0.30, pbr:{ base:[0.90,0.92,0.94], metal:0.0, rough:0.20, brush:0.0 }, css: 'linear-gradient(160deg,#fbfcfd,#e6eaef)' },
  { name: '实木木纹', sheen: 0.14, pbr:{ base:[0.42,0.26,0.14], metal:0.0, rough:0.55, brush:0.0 }, css: 'linear-gradient(160deg,#7b5533,#5d3d22)' },
  { name: '高透玻璃', sheen: 0.22, pbr:{ base:[0.85,0.90,0.95], metal:0.0, rough:0.06, brush:0.0, glass:true }, css: 'rgba(226,234,243,.16)' },
  { name: '纯黑',     sheen: 0.06, pbr:{ base:[0.0,0.0,0.0], metal:0.0, rough:0.9, brush:0.0, pure:true }, css: 'linear-gradient(#000,#000)' }
];

/* ================= 材质纹理：Canvas 按真实工艺在本地生成 =================
   拉丝铝 → 单向发丝痕；喷砂铝 → 均匀砂面；镜面钢 → 棚拍反射带；
   碳纤维 → 2×2 斜织；木纹 → 年轮 + 导管孔……
   不依赖任何外部素材，打包后也不需要资源文件。
   生成结果写回各条 preset 的 css；第一次用到时才生成（约 0.3~0.5 秒），之后直接用缓存。 */
MAT_START = 0;
const MAT_TEX_SIZE = 640;

function matCanvas(draw) {
  const c = document.createElement('canvas');
  c.width = c.height = MAT_TEX_SIZE;
  draw(c.getContext('2d'), MAT_TEX_SIZE, MAT_TEX_SIZE);
  return c;
}
/* 逐像素微颗粒：材质表面的细砂感 */
function matGrain(x, w, h, amt) {
  const img = x.getImageData(0, 0, w, h), d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() * 2 - 1) * amt;
    d[i] += n; d[i + 1] += n; d[i + 2] += n;
  }
  x.putImageData(img, 0, 0);
}
/* 定向刷痕：金属拉丝的关键 */
function matBrush(x, w, h, count, strength, vertical, thin) {
  for (let i = 0; i < count; i++) {
    const p = Math.random() * (vertical ? w : h);
    const s = Math.random() * (vertical ? h : w);
    const len = 10 + Math.random() * (vertical ? h : w) * .45;
    const a = Math.random() * strength;
    const up = Math.random() > .5;
    x.strokeStyle = 'rgba(' + (up ? '255,255,255' : '0,0,0') + ',' + a.toFixed(3) + ')';
    x.lineWidth = thin ? 1 : (Math.random() < .82 ? 1 : 2);
    x.beginPath();
    if (vertical) { x.moveTo(p, s); x.lineTo(p, s + len); }
    else { x.moveTo(s, p); x.lineTo(s + len, p); }
    x.stroke();
  }
}
function matLin(x, stops, vertical) {
  const g = vertical === false
    ? x.createLinearGradient(0, 0, x.canvas.width, 0)
    : x.createLinearGradient(0, 0, 0, x.canvas.height);
  stops.forEach((s) => g.addColorStop(s[0], s[1]));
  return g;
}

/* 每种材质的画法，顺序必须与上面的 push 顺序一致 */
const MAT_DRAW = [
  /* 拉丝铝：极细的横向发丝纹，明暗差很小 */
  (x, w, h) => {
    x.fillStyle = matLin(x, [[0,'#cfd4da'],[.29,'#c8cdd3'],[.52,'#d2d7dd'],[.77,'#c5cad0'],[1,'#ccd1d7']]);
    x.fillRect(0, 0, w, h);
    matBrush(x, w, h, 22000, .032, false, true);
    matGrain(x, w, h, 2);
  },
  /* 喷砂铝：均匀细砂面，没有方向性 */
  (x, w, h) => {
    x.fillStyle = matLin(x, [[0,'#c6ccd3'],[.5,'#b3bac2'],[1,'#c4cad2']]);
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 30000; i++) {
      const up = Math.random() > .5;
      x.fillStyle = 'rgba(' + (up ? '255,255,255' : '0,0,0') + ',' + (.02 + Math.random() * .075).toFixed(3) + ')';
      x.beginPath(); x.arc(Math.random() * w, Math.random() * h, .45 + Math.random() * .85, 0, 6.2832); x.fill();
    }
    matGrain(x, w, h, 5);
  },
  /* 镜面钢：大片柔和的棚拍反射带 */
  (x, w, h) => {
    x.fillStyle = matLin(x, [[0,'#6d7681'],[.16,'#d3dbe5'],[.33,'#8a94a0'],[.5,'#f2f6fa'],
      [.64,'#7c8691'],[.82,'#dde5ee'],[1,'#5f6873']]);
    x.fillRect(0, 0, w, h);
    matBrush(x, w, h, 900, .05, true);
    matGrain(x, w, h, 2);
  },
  /* 阳极氧化·深空灰：磨砂哑面，无拉丝方向 */
  (x, w, h) => {
    x.fillStyle = matLin(x, [[0,'#3b4149'],[.36,'#343a42'],[.62,'#3d434b'],[.86,'#31363d'],[1,'#383e46']]);
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 24000; i++) {
      const up = Math.random() > .5;
      x.fillStyle = 'rgba(' + (up ? '210,225,245' : '0,0,0') + ',' + (.015 + Math.random() * .05).toFixed(3) + ')';
      x.beginPath(); x.arc(Math.random() * w, Math.random() * h, .4 + Math.random() * .8, 0, 6.2832); x.fill();
    }
    const rg = x.createRadialGradient(w * .3, h * .12, 0, w * .3, h * .12, h * .9);
    rg.addColorStop(0, 'rgba(180,205,235,.07)');
    rg.addColorStop(1, 'rgba(180,205,235,0)');
    x.fillStyle = rg; x.fillRect(0, 0, w, h);
    matGrain(x, w, h, 3);
  },
  /* 阳极氧化·香槟金：纵向拉丝，和拉丝铝（横向）区分开 */
  (x, w, h) => {
    x.fillStyle = matLin(x, [[0,'#c9b691'],[.32,'#c2ae88'],[.56,'#cebc98'],[.8,'#bca780'],[1,'#c6b28b']]);
    x.fillRect(0, 0, w, h);
    matBrush(x, w, h, 14000, .045, true, true);
    x.fillStyle = matLin(x, [[0,'rgba(255,244,220,.05)'],[.5,'rgba(255,244,220,0)'],[1,'rgba(0,0,0,.02)']], false);
    x.fillRect(0, 0, w, h);
    matGrain(x, w, h, 2);
  },
  /* 钛金属：冷灰、更密的细刷痕、底部一点暖反射 */
  (x, w, h) => {
    x.fillStyle = matLin(x, [[0,'#9aa0a8'],[.3,'#6b717a'],[.52,'#b0b6be'],[.78,'#5c626b'],[1,'#8d9299']]);
    x.fillRect(0, 0, w, h);
    matBrush(x, w, h, 7600, .09, false);
    const rg = x.createRadialGradient(w * .5, h * 1.05, 0, w * .5, h * 1.05, h * .7);
    rg.addColorStop(0, 'rgba(198,168,120,.10)');
    rg.addColorStop(1, 'rgba(198,168,120,0)');
    x.fillStyle = rg; x.fillRect(0, 0, w, h);
    matGrain(x, w, h, 6);
  },
  /* 碳纤维：2×2 斜织，编织块 15px */
  (x, w, h) => {
    const s = 15;
    x.fillStyle = '#0e1116'; x.fillRect(0, 0, w, h);
    for (let by = 0; by < h / s; by++) {
      for (let bx = 0; bx < w / s; bx++) {
        const horiz = ((bx + by) % 4) < 2;
        const g = horiz
          ? x.createLinearGradient(bx * s, by * s, bx * s, by * s + s)
          : x.createLinearGradient(bx * s, by * s, bx * s + s, by * s);
        g.addColorStop(0, '#0b0e12');
        g.addColorStop(.42, '#282f38');
        g.addColorStop(.58, '#2f3741');
        g.addColorStop(1, '#0b0e12');
        x.fillStyle = g; x.fillRect(bx * s, by * s, s, s);
        for (let k = 0; k < 3; k++) {
          x.strokeStyle = 'rgba(255,255,255,' + (.012 + Math.random() * .035).toFixed(3) + ')';
          x.lineWidth = .8;
          x.beginPath();
          if (horiz) {
            const yy = by * s + 1.5 + Math.random() * (s - 3);
            x.moveTo(bx * s, yy); x.lineTo(bx * s + s, yy);
          } else {
            const xx = bx * s + 1.5 + Math.random() * (s - 3);
            x.moveTo(xx, by * s); x.lineTo(xx, by * s + s);
          }
          x.stroke();
        }
        x.strokeStyle = 'rgba(0,0,0,.28)'; x.lineWidth = .8;
        x.strokeRect(bx * s + .4, by * s + .4, s - .8, s - .8);
      }
    }
    x.fillStyle = matLin(x, [[0,'rgba(255,255,255,.09)'],[.38,'rgba(255,255,255,0)'],
      [.62,'rgba(255,255,255,.06)'],[1,'rgba(255,255,255,0)']], false);
    x.fillRect(0, 0, w, h);
    matGrain(x, w, h, 3);
  },
  /* 哑光黑：只有颗粒，没有刷痕 */
  (x, w, h) => {
    x.fillStyle = matLin(x, [[0,'#1b1f25'],[.45,'#0d1015'],[1,'#070a0e']]);
    x.fillRect(0, 0, w, h);
    matGrain(x, w, h, 9);
    const rg = x.createRadialGradient(w * .5, h * -.1, 0, w * .5, h * -.1, h * .9);
    rg.addColorStop(0, 'rgba(255,255,255,.055)');
    rg.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = rg; x.fillRect(0, 0, w, h);
  },
  /* 陶瓷白：近乎均匀，细微釉面颗粒 */
  (x, w, h) => {
    x.fillStyle = matLin(x, [[0,'#fbfcfd'],[.42,'#eef1f5'],[.72,'#f7f9fb'],[1,'#e6eaef']]);
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) {
      x.fillStyle = 'rgba(0,0,0,' + (.01 + Math.random() * .035).toFixed(3) + ')';
      x.beginPath(); x.arc(Math.random() * w, Math.random() * h, .5 + Math.random() * .9, 0, 6.2832); x.fill();
    }
    matGrain(x, w, h, 2);
    const rg = x.createRadialGradient(w * .3, h * .18, 0, w * .3, h * .18, h * .8);
    rg.addColorStop(0, 'rgba(255,255,255,.75)');
    rg.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = rg; x.fillRect(0, 0, w, h);
  },
  /* 实木木纹：年轮宽带 + 起伏纹理线 + 导管孔 */
  (x, w, h) => {
    x.fillStyle = matLin(x, [[0,'#7b5533'],[.35,'#6a4728'],[.6,'#8a6038'],[.85,'#5d3d22'],[1,'#714c2c']]);
    x.fillRect(0, 0, w, h);
    for (let b = 0; b < 44; b++) {
      x.fillStyle = 'rgba(' + (Math.random() > .5 ? '255,220,170' : '40,20,8') + ',' +
        (.02 + Math.random() * .05).toFixed(3) + ')';
      x.fillRect(0, Math.random() * h, w, 8 + Math.random() * 46);
    }
    for (let i = 0; i < 240; i++) {
      const base = Math.random() * h, amp = 2 + Math.random() * 7;
      const freq = .004 + Math.random() * .01, ph = Math.random() * 6.2832;
      x.strokeStyle = 'rgba(45,24,10,' + (.04 + Math.random() * .15).toFixed(3) + ')';
      x.lineWidth = .6 + Math.random() * 2.1;
      x.beginPath(); x.moveTo(0, base);
      for (let s = 0; s < w; s += 8) x.lineTo(s, base + Math.sin(s * freq + ph) * amp);
      x.stroke();
    }
    for (let k = 0; k < 1300; k++) {
      const px = Math.random() * w, py = Math.random() * h, l = 2 + Math.random() * 7;
      x.strokeStyle = 'rgba(32,17,7,' + (.05 + Math.random() * .11).toFixed(3) + ')';
      x.lineWidth = .8 + Math.random() * 1;
      x.beginPath(); x.moveTo(px, py); x.lineTo(px + l, py + (Math.random() - .5) * 1.6); x.stroke();
    }
    matGrain(x, w, h, 3);
  },
  /* 高透玻璃：正式软件里没有 WebGL 卡体垫底，所以留一层很淡的玻璃本色，
     避免整层透明露出页面背景（那样会像个洞） */
  (x, w, h) => {
    x.clearRect(0, 0, w, h);
    x.fillStyle = 'rgba(226,234,243,.16)';
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      const cx = Math.random() * w, cy = Math.random() * h, r = 60 + Math.random() * 140;
      const rg = x.createRadialGradient(cx, cy, 0, cx, cy, r);
      rg.addColorStop(0, 'rgba(255,255,255,' + (.02 + Math.random() * .035).toFixed(3) + ')');
      rg.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = rg; x.beginPath(); x.arc(cx, cy, r, 0, 6.2832); x.fill();
    }
    const img = x.getImageData(0, 0, w, h), d = img.data;
    for (let j = 0; j < d.length; j += 4) {
      const n = (Math.random() * 2 - 1) * 4;
      d[j] += n; d[j + 1] += n; d[j + 2] += n;
    }
    x.putImageData(img, 0, 0);
  }
];

let MAT_TEX_READY = false;
function ensureMatTextures() {
  if (MAT_TEX_READY) return;
  MAT_TEX_READY = true;
  for (let i = 0; i < MAT_DRAW.length; i++) {
    try {
      const c = matCanvas(MAT_DRAW[i]);
      /* 高透玻璃带透明通道，只能存 PNG；其余不透明，用 JPEG 省内存和编码时间 */
      const url = (i === 10) ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.9);
      BG_PRESETS[MAT_START + i].css = 'url("' + url + '") center/cover no-repeat';
    } catch (e) {
      /* 极老机器上 Canvas 2D 不可用时保留占位渐变，不影响卡片渲染 */
    }
  }
}


/* 背景「纹理」预设：叠在底色上的肌理（css 直接写进 .layer-bg::before 的 background 简写，可自带 position/size）
   op = 该纹理的默认显现浓度；第 1 个是"无纹理"（op=0），保证默认卡片还是原来的样子 */
const BG_TEX_PRESETS = [
  { name: '无贴图', op: 0,
    css: 'linear-gradient(rgba(0,0,0,0), rgba(0,0,0,0))' },
  { name: '直纹拉丝', op: 0.70,
    css: 'repeating-linear-gradient(90deg, rgba(255,255,255,.070) 0 1px, rgba(0,0,0,.050) 1px 2px, rgba(255,255,255,0) 2px 6px)' },
  { name: '斜纹罗纹', op: 0.55,
    css: 'repeating-linear-gradient(45deg, rgba(255,255,255,.055) 0 3px, rgba(255,255,255,0) 3px 7px),' +
         'repeating-linear-gradient(-45deg, rgba(255,255,255,.035) 0 3px, rgba(255,255,255,0) 3px 9px)' },
  { name: '细密方格', op: 0.50,
    css: 'repeating-linear-gradient(0deg, rgba(255,255,255,.050) 0 1px, rgba(255,255,255,0) 1px 10px),' +
         'repeating-linear-gradient(90deg, rgba(255,255,255,.050) 0 1px, rgba(255,255,255,0) 1px 10px)' },
  { name: '星点散布', op: 0.80,
    css: 'radial-gradient(circle, rgba(255,255,255,.20) 0 1.1px, rgba(255,255,255,0) 2px) 0 0/46px 46px,' +
         'radial-gradient(circle, rgba(255,255,255,.13) 0 .9px, rgba(255,255,255,0) 1.7px) 23px 17px/46px 46px' },
  { name: '蜂窝网', op: 0.45,
    css: 'repeating-linear-gradient(0deg, rgba(255,255,255,.070) 0 1px, rgba(255,255,255,0) 1px 14px),' +
         'repeating-linear-gradient(60deg, rgba(255,255,255,.070) 0 1px, rgba(255,255,255,0) 1px 14px),' +
         'repeating-linear-gradient(-60deg, rgba(255,255,255,.070) 0 1px, rgba(255,255,255,0) 1px 14px)' },
  { name: '电路走线', op: 0.55,
    css: 'repeating-linear-gradient(0deg, rgba(120,220,255,.16) 0 1px, rgba(0,0,0,0) 1px 26px),' +
         'repeating-linear-gradient(90deg, rgba(120,220,255,.16) 0 1px, rgba(0,0,0,0) 1px 34px),' +
         'radial-gradient(circle, rgba(120,220,255,.35) 0 1.6px, rgba(0,0,0,0) 2.4px) 12px 12px/34px 26px' },
  { name: '大理石纹', op: 0.60,
    css: 'repeating-radial-gradient(circle at 30% 20%, rgba(255,255,255,.10) 0 1px, rgba(0,0,0,0) 1px 18px),' +
         'repeating-radial-gradient(circle at 70% 70%, rgba(255,255,255,.08) 0 1px, rgba(0,0,0,0) 1px 26px)' },
  { name: '木纹', op: 0.55,
    css: 'repeating-linear-gradient(96deg, rgba(0,0,0,.10) 0 2px, rgba(255,255,255,.05) 2px 5px, rgba(0,0,0,0) 5px 9px)' },
  { name: '水波涟漪', op: 0.55,
    css: 'repeating-radial-gradient(circle at 28% 34%, rgba(255,255,255,.075) 0 1px, rgba(0,0,0,0) 1px 16px),' +
         'repeating-radial-gradient(circle at 74% 68%, rgba(255,255,255,.060) 0 1px, rgba(0,0,0,0) 1px 20px)' },
  { name: '斜向棱镜条', op: 0.60,
    css: 'repeating-linear-gradient(135deg, rgba(255,255,255,.090) 0 6px, rgba(255,255,255,0) 6px 14px)' }
];

/* 玻璃「光照」预设：打在玻璃上的光效（底渐变 / 高光 / 反光带），与下面的"表面纹理"独立搭配 */
const GLASS_PRESETS = [
  { name: '斜向清透',
    css: 'linear-gradient(var(--glass-deg,158deg), rgba(255,255,255,var(--glass-a,.14)) 0%,' +
         ' rgba(255,255,255,.035) 34%, rgba(255,255,255,.012) 62%, rgba(255,255,255,.11) 100%),' +
         'radial-gradient(72% 58% at 22% 14%, rgba(255,255,255,.14), rgba(255,255,255,0) 72%)' },
  { name: '顶光锐亮',
    css: 'linear-gradient(0deg, rgba(255,255,255,.015) 0%, rgba(255,255,255,var(--glass-a,.14)) 52%,' +
         ' rgba(255,255,255,.34) 86%, rgba(255,255,255,.52) 100%),' +
         'radial-gradient(92% 42% at 50% 0%, rgba(255,255,255,.26), rgba(255,255,255,0) 74%)' },
  { name: '中心晕光',
    css: 'radial-gradient(122% 94% at 50% 44%, rgba(255,255,255,var(--glass-a,.14)) 0%,' +
         ' rgba(255,255,255,.05) 48%, rgba(255,255,255,.012) 74%, rgba(255,255,255,.10) 100%)' },
  { name: '棱镜折射',
    css: 'conic-gradient(from var(--glass-deg,158deg), rgba(255,140,200,.12), rgba(255,225,140,.12),' +
         ' rgba(140,255,200,.12), rgba(140,200,255,.14), rgba(200,140,255,.12), rgba(255,140,200,.12)),' +
         'radial-gradient(120% 92% at 50% 42%, rgba(255,255,255,var(--glass-a,.14)), transparent 76%)' },
  { name: '磨砂雾面',
    css: 'radial-gradient(112% 92% at 50% 40%, rgba(255,255,255,.22),' +
         ' rgba(255,255,255,var(--glass-a,.14)) 62%, rgba(255,255,255,.05) 100%)' },
  { name: '冷调镜面',
    css: 'linear-gradient(var(--glass-deg,158deg), rgba(200,225,255,.26) 0%, rgba(255,255,255,.04) 38%,' +
         ' rgba(180,215,255,.03) 62%, rgba(255,255,255,.18) 100%),' +
         'radial-gradient(80% 62% at 76% 22%, rgba(190,220,255,.20), rgba(255,255,255,0) 74%)' },
  /* 「无光照」= 玻璃上不出现任何光效（边框等玻璃本身的材质不受影响） */
  { name: '无光照', none: true, css: 'transparent' }
];

/* 玻璃「表面纹理」预设：若隐若现的表面肌理，与光照预设自由搭配（css 直接写进 background 简写） */
const GLASS_TEX_PRESETS = [
  { name: '清透微痕', op: 0.70,
    css: 'repeating-linear-gradient(112deg, rgba(255,255,255,.055) 0 1px, rgba(255,255,255,0) 1px 7px),' +
         'repeating-linear-gradient(23deg, rgba(255,255,255,.04) 0 1px, rgba(255,255,255,0) 1px 11px)' },
  { name: '细磨砂雾', op: 0.55,
    css: 'repeating-linear-gradient(58deg, rgba(255,255,255,.05) 0 1px, rgba(255,255,255,0) 1px 3px) 0 0/4px 4px,' +
         'repeating-linear-gradient(-32deg, rgba(255,255,255,.035) 0 1px, rgba(255,255,255,0) 1px 4px) 0 0/5px 5px' },
  { name: '雨滴凝露', op: 0.85,
    css: 'radial-gradient(circle, rgba(255,255,255,.17) 0 1.6px, rgba(255,255,255,0) 2.5px) 0 0/34px 30px,' +
         'radial-gradient(circle, rgba(255,255,255,.10) 0 1.1px, rgba(255,255,255,0) 2px) 17px 15px/34px 30px,' +
         'radial-gradient(circle, rgba(255,255,255,.06) 0 .8px, rgba(255,255,255,0) 1.6px) 9px 23px/34px 30px' },
  { name: '单向拉丝', op: 0.50,
    css: 'repeating-linear-gradient(90deg, rgba(255,255,255,.07) 0 1px, rgba(255,255,255,0) 1px 4px),' +
         'repeating-linear-gradient(90deg, rgba(255,255,255,.04) 0 1px, rgba(255,255,255,0) 1px 9px)' },
  /* 「无纹理」= 玻璃表面没有任何肌理 */
  { name: '无纹理', none: true, op: 0, css: 'transparent' }
];

/* 镭射预设：每一项 = 一整套"纹理图案"（tex 交给 shader 走不同分支）+ 一组配套光效参数 */
const FOIL_PRESETS = [
  { name: '衍射光栅', tex: 0, foil: 0.85, stripe: 0.55, star: 0.90, starSpeed: 1.00, sweep: 0.26, view: 1.00,
    pv: 'conic-gradient(from 210deg, #ff5aa0, #ffd166, #7bf1a8, #3ea0ff, #7b61ff, #ff5aa0)' },
  { name: '蜂窝棱镜', tex: 1, foil: 0.95, stripe: 0.95, star: 0.55, starSpeed: 0.80, sweep: 0.30, view: 1.25,
    pv: 'repeating-conic-gradient(from 0deg at 50% 50%, #ff5aa0 0 15deg, #ffd166 15deg 30deg, #7bf1a8 30deg 45deg, #3ea0ff 45deg 60deg)' },
  { name: '丝绸编织', tex: 2, foil: 0.78, stripe: 1.15, star: 0.35, starSpeed: 0.85, sweep: 0.20, view: 1.10,
    pv: 'repeating-linear-gradient(60deg, #ff8a5a 0 6px, #ffd166 6px 12px, #7bf1a8 12px 18px, #3ea0ff 18px 24px, #7b61ff 24px 30px)' },
  { name: '几何棱面', tex: 3, foil: 1.05, stripe: 1.35, star: 0.45, starSpeed: 0.70, sweep: 0.34, view: 1.30,
    pv: 'repeating-linear-gradient(135deg, #5ac8ff 0 11px, #7b61ff 11px 22px, #ff5aa0 22px 33px)' },
  { name: '流水波纹', tex: 4, foil: 0.88, stripe: 0.70, star: 0.70, starSpeed: 1.15, sweep: 0.24, view: 1.15,
    pv: 'repeating-radial-gradient(circle at 50% 50%, #ff5aa0 0 8px, #ffd166 8px 16px, #7bf1a8 16px 24px, #3ea0ff 24px 32px)' },
  { name: '鱼鳞光斑', tex: 5, foil: 1.00, stripe: 1.55, star: 0.85, starSpeed: 1.05, sweep: 0.18, view: 0.95,
    pv: 'repeating-linear-gradient(0deg, #3ea0ff 0 7px, #7bf1a8 7px 14px, #ffd166 14px 21px)' },
  { name: '极光帘幕', tex: 6, foil: 1.15, stripe: 0.45, star: 0.30, starSpeed: 0.70, sweep: 0.42, view: 1.55,
    pv: 'linear-gradient(90deg, #7bf1a8, #3ea0ff 30%, #7b61ff 55%, #ff5aa0 80%, #ffd166)' },
  { name: '菱形晶格', tex: 7, foil: 0.92, stripe: 1.25, star: 0.60, starSpeed: 0.90, sweep: 0.22, view: 1.20,
    pv: 'repeating-linear-gradient(45deg, #ffd166 0 9px, #ff5aa0 9px 18px), repeating-linear-gradient(-45deg, rgba(62,160,255,.5) 0 9px, rgba(123,241,168,.5) 9px 18px)' },
  /* 「无镭射」= 只关掉镭射纹理与扫光（uFoil=0），星点闪烁保持不动 */
  { name: '无镭射', none: true, tex: 0, foil: 0, stripe: 0.55, sweep: 0, view: 0 }
];

/* 星点闪烁预设：只调「星光」（细密星尘）和「十字闪」（四向星芒）这两类星点的组合，
   图案/光效参数一概不动 —— 所以换这个预设不会影响镭射图案 */
const SPARK_PRESETS = [
  { name: '标准星尘', star: 0.90, starI: 1.00, glint: 0.50, glintI: 1.00, speed: 1.00,
    pv: 'radial-gradient(circle at 22% 30%, #fff 0 1.5px, rgba(255,255,255,0) 3.2px),' +
        'radial-gradient(circle at 60% 22%, #fff 0 1.1px, rgba(255,255,255,0) 2.6px),' +
        'radial-gradient(circle at 38% 62%, #fff 0 1.4px, rgba(255,255,255,0) 3px),' +
        'linear-gradient(#fff,#fff) 74% 46% / 11px 1px no-repeat,' +
        'linear-gradient(#fff,#fff) 74% 46% / 1px 11px no-repeat,' +
        'linear-gradient(#101528, #0a0e1a)' },
  { name: '密集星海', star: 0.98, starI: 1.25, glint: 0.42, glintI: 0.85, speed: 1.15,
    pv: 'radial-gradient(circle at 18% 24%, #fff 0 1.6px, rgba(255,255,255,0) 3.4px),' +
        'radial-gradient(circle at 46% 18%, #fff 0 1.2px, rgba(255,255,255,0) 2.8px),' +
        'radial-gradient(circle at 32% 52%, #fff 0 1.5px, rgba(255,255,255,0) 3.2px),' +
        'radial-gradient(circle at 70% 36%, #fff 0 1.3px, rgba(255,255,255,0) 3px),' +
        'radial-gradient(circle at 56% 76%, #fff 0 1.4px, rgba(255,255,255,0) 3px),' +
        'radial-gradient(circle at 82% 66%, #fff 0 1.1px, rgba(255,255,255,0) 2.6px),' +
        'linear-gradient(#101528, #0a0e1a)' },
  { name: '稀疏微光', star: 0.55, starI: 0.80, glint: 0.25, glintI: 0.60, speed: 0.80,
    pv: 'radial-gradient(circle at 34% 40%, rgba(255,255,255,.85) 0 1.4px, rgba(255,255,255,0) 3.4px),' +
        'radial-gradient(circle at 70% 64%, rgba(255,255,255,.6) 0 1.2px, rgba(255,255,255,0) 3px),' +
        'linear-gradient(#101528, #0a0e1a)' },
  { name: '十字星芒', star: 0.35, starI: 0.70, glint: 0.85, glintI: 1.40, speed: 1.10,
    pv: 'linear-gradient(#fff,#fff) 26% 34% / 13px 1px no-repeat,' +
        'linear-gradient(#fff,#fff) 26% 34% / 1px 13px no-repeat,' +
        'linear-gradient(#fff,#fff) 66% 58% / 16px 1px no-repeat,' +
        'linear-gradient(#fff,#fff) 66% 58% / 1px 16px no-repeat,' +
        'linear-gradient(#fff,#fff) 48% 80% / 10px 1px no-repeat,' +
        'linear-gradient(#fff,#fff) 48% 80% / 1px 10px no-repeat,' +
        'radial-gradient(circle at 84% 24%, rgba(255,255,255,.8) 0 1.2px, rgba(255,255,255,0) 3px),' +
        'linear-gradient(#101528, #0a0e1a)' },
  { name: '双闪交响', star: 0.85, starI: 1.10, glint: 0.80, glintI: 1.15, speed: 1.35,
    pv: 'radial-gradient(circle at 20% 28%, #fff 0 1.4px, rgba(255,255,255,0) 3px),' +
        'radial-gradient(circle at 44% 60%, #fff 0 1.3px, rgba(255,255,255,0) 3px),' +
        'radial-gradient(circle at 80% 30%, #fff 0 1.2px, rgba(255,255,255,0) 2.8px),' +
        'linear-gradient(#fff,#fff) 32% 74% / 12px 1px no-repeat,' +
        'linear-gradient(#fff,#fff) 32% 74% / 1px 12px no-repeat,' +
        'linear-gradient(#fff,#fff) 66% 52% / 14px 1px no-repeat,' +
        'linear-gradient(#fff,#fff) 66% 52% / 1px 14px no-repeat,' +
        'linear-gradient(#101528, #0a0e1a)' },
  { name: '银河淡影', star: 0.70, starI: 0.65, glint: 0.30, glintI: 0.50, speed: 0.70,
    pv: 'radial-gradient(circle at 28% 36%, rgba(255,255,255,.55) 0 1.5px, rgba(255,255,255,0) 3.6px),' +
        'radial-gradient(circle at 62% 68%, rgba(255,255,255,.4) 0 1.3px, rgba(255,255,255,0) 3.2px),' +
        'radial-gradient(circle at 78% 26%, rgba(255,255,255,.3) 0 1.1px, rgba(255,255,255,0) 2.8px),' +
        'linear-gradient(#101528, #0a0e1a)' },
  { name: '爆闪碎钻', star: 1.00, starI: 1.50, glint: 1.00, glintI: 1.60, speed: 1.60,
    pv: 'radial-gradient(circle at 16% 22%, #fff 0 1.7px, rgba(255,255,255,0) 3.6px),' +
        'radial-gradient(circle at 40% 16%, #fff 0 1.4px, rgba(255,255,255,0) 3px),' +
        'radial-gradient(circle at 28% 50%, #fff 0 1.6px, rgba(255,255,255,0) 3.4px),' +
        'radial-gradient(circle at 66% 32%, #fff 0 1.5px, rgba(255,255,255,0) 3.2px),' +
        'radial-gradient(circle at 52% 74%, #fff 0 1.6px, rgba(255,255,255,0) 3.4px),' +
        'radial-gradient(circle at 84% 62%, #fff 0 1.3px, rgba(255,255,255,0) 3px),' +
        'linear-gradient(#fff,#fff) 22% 78% / 12px 1px no-repeat,' +
        'linear-gradient(#fff,#fff) 22% 78% / 1px 12px no-repeat,' +
        'linear-gradient(#fff,#fff) 74% 18% / 14px 1px no-repeat,' +
        'linear-gradient(#fff,#fff) 74% 18% / 1px 14px no-repeat,' +
        'linear-gradient(#101528, #0a0e1a)' },
  { name: '静夜微芒', star: 0.45, starI: 0.90, glint: 0.18, glintI: 0.70, speed: 0.75,
    pv: 'radial-gradient(circle at 42% 44%, rgba(255,255,255,.9) 0 1.5px, rgba(255,255,255,0) 3.4px),' +
        'linear-gradient(#fff,#fff) 68% 68% / 9px 1px no-repeat,' +
        'linear-gradient(#fff,#fff) 68% 68% / 1px 9px no-repeat,' +
        'linear-gradient(#101528, #0a0e1a)' },
  /* 「无星点」= 星光 / 十字闪的显现强度都归零（密度保留，方便以后手动调回来） */
  { name: '无星点', none: true, star: 0.90, starI: 0, glint: 0.50, glintI: 0, speed: 1.00 }
];

const PRESETS = { bg: BG_PRESETS, bgTex: BG_TEX_PRESETS, glass: GLASS_PRESETS,
                  glassTex: GLASS_TEX_PRESETS, foil: FOIL_PRESETS, spark: SPARK_PRESETS };
const PRESET_LABEL = { bg: '卡面材质', bgTex: '表面贴图', glass: '玻璃光照预设',
                       glassTex: '玻璃表面纹理', foil: '镭射图案预设', spark: '星点闪烁预设' };
/* 有"本层材质模式"的层（贴纸层没有，它只有贴纸） */
const MODE_LABEL = { text: '文字模式', bg: '背景模式', foil: '镭射模式', glass: '玻璃模式' };

/* 这一层当前在操作「本层材质」还是「贴纸」 */
function layerMode(key) {
  if (key === 'text') return P.textMode;
  if (key === 'sticker') return 'sticker';
  return P.mode[key] || 'base';
}
function setLayerMode(key, m) {
  if (key === 'text') P.textMode = m; else P.mode[key] = m;
  renderCanvasTools(key); renderCanvas(key); refreshLcHint(key);
  if (activeLayer === key) renderLayerPanel(key);
}
/* 预设预览小图：玻璃光照预设带 var()，预览时替换成具体值才显示得出来；
   玻璃纹理是"白色纹理"，所以预览时垫一层深色底（简写里颜色只能放最后一层） */
function presetPreview(pk, s) {
  /* 「无」类选项：画一块斜线底纹表示"空"，避免出现空白按钮或无效样式 */
  if (s.none) return 'repeating-linear-gradient(45deg, rgba(255,255,255,.12) 0 1px, rgba(255,255,255,0) 1px 7px), #101725';
  if (pk === 'foil' || pk === 'spark') return s.pv;
  if (pk === 'glassTex' || pk === 'bgTex') return s.css + ', #0d1219';
  /* 玻璃光照预设：替换掉 var() 才显示得出来；再垫一层深色底（白色光效在浅底上看不清） */
  return s.css.replace(/var\(--glass-a,\s*[\d.]+\)/g, 'rgba(255,255,255,.24)')
               .replace(/var\(--glass-deg,\s*[\d.]+deg\)/g, '158deg') + ', #101725';
}
/* 以下取 CSS 的函数都带可选状态参 s：不传 = 读活卡的 P；传了 = 读传入的那份（迷你卡渲染用） */
function bgPresetCss(s) {
  s = s || P;
  const i = s.layers.bg.preset;
  /* 用到材质类预设时才生成纹理（只生成一次），避免每次启动都付这笔开销 */
  if (i >= MAT_START) ensureMatTextures();
  return (BG_PRESETS[i] || BG_PRESETS[0]).css;
}
/* 统一光源在卡面上的高光：位置由 --lx/--ly 驱动（每帧更新），浓度由 --la 决定
   （不同材质的反光强弱不同）。放在材质图之上、贴图之下。 */
function bgLightCss() {
  return 'radial-gradient(46% 40% at var(--lx,29%) var(--ly,22%), ' +
         'rgba(255,255,255,var(--la,.16)), rgba(255,255,255,0) 70%)';
}
/* 背景纹理：css 写进 .layer-bg::before 的 background，op 是该纹理的默认浓度 */
function bgTexCss(s) { s = s || P; return (BG_TEX_PRESETS[s.layers.bg.texPreset] || BG_TEX_PRESETS[0]).css; }
function bgTexOpacity(s) { s = s || P; return (BG_TEX_PRESETS[s.layers.bg.texPreset] || BG_TEX_PRESETS[0]).op; }
function glassPresetCss(s) { s = s || P; return (GLASS_PRESETS[s.layers.glass.preset] || GLASS_PRESETS[0]).css; }
/* 玻璃表面纹理：css 写进 .glass::before 的 background；
   opacity = 该纹理自身的浓度 × 「纹理强度」滑杆（所以强度只影响纹理，不动光照） */
function glassTexCss(s) { s = s || P; return (GLASS_TEX_PRESETS[s.layers.glass.texPreset] || GLASS_TEX_PRESETS[0]).css; }
function glassTexOpacity(s) { s = s || P; return (GLASS_TEX_PRESETS[s.layers.glass.texPreset] || GLASS_TEX_PRESETS[0]).op * s.glassTexA; }
/* pk = 预设种类（bg / bgTex / foil / spark / glass=玻璃光照 / glassTex=玻璃纹理）；
   两类"纹理"和"星点"不写回 layers[pk]，而是写进各自的承载字段 */
function applyPreset(pk, i) {
  const p = PRESETS[pk] && PRESETS[pk][i];
  if (!p) return;
  let key = pk;
  if (pk === 'glassTex') {                                  // 玻璃表面纹理 → glass.texPreset
    P.layers.glass.texPreset = i; key = 'glass';
  } else if (pk === 'bgTex') {                              // 背景纹理 → bg.texPreset
    P.layers.bg.texPreset = i; key = 'bg';
  } else if (pk === 'spark') {                              // 星点闪烁 → 只改星光/十字闪这两组参数
    P.spark = i;
    P.star = p.star; P.starI = p.starI; P.glint = p.glint; P.glintI = p.glintI; P.starSpeed = p.speed;
    key = 'foil';
  } else {
    P.layers[pk].preset = i;
    if (pk === 'foil') {
      P.tex = p.tex;                 // 换图案：shader 按 uTex 走不同分支
      P.foil = p.foil; P.stripe = p.stripe;
      P.sweep = p.sweep; P.view = p.view;
      /* 「无镭射」不动星点：密度/速度保持当前值，星点照旧闪烁 */
      if (!p.none) { P.star = p.star; P.starSpeed = p.starSpeed; }
    }
  }
  applyLayers();
  renderCanvas(key);
  renderLayerPanel(key);
}
/* 一组"点一下换上"的预设；玻璃面板要放两组（光照 + 纹理），所以拆出来复用 */
function presetGroupHtml(pk, cur, note) {
  const list = PRESETS[pk];
  return '<details class="grp" open><summary>' + PRESET_LABEL[pk] + '（点一下换上）</summary><div class="body">' +
    '<div class="libgrid">' + list.map((s, i) =>
      '<button class="libbtn preset' + (i === cur ? ' on' : '') + '" data-pk="' + pk + '" data-pi="' + i + '" title="' + s.name + '">' +
        '<span class="psw" style="background:' + presetPreview(pk, s) + '"></span>' +
        '<em>' + s.name + '</em>' +
      '</button>').join('') + '</div>' +
    (note ? '<div class="note">' + note + '</div>' : '') +
  '</div></details>';
}
/* ---- 层级设置面板里的滑杆 ----
   id 统一用 lp- 前缀，避免和整卡面板的 p- 滑杆混在一起。
   玻璃：整卡面板里也有同名的 p- 滑杆（两处同一个值，退出层级设置时 refreshSliders 会同步显示）；
   镭射：光效参数只在这一处（整卡面板不再重复放）。 */
const fmtPct = (v) => Math.round(v * 100) + '%';
const fmt2   = (v) => v.toFixed(2);
const fmtStarDens = (v) => (v >= 0.93 ? '高' : v >= 0.85 ? '中' : '低');
const LP_FIELD = { glasslit: 'glassLit', glasstex: 'glassTexA', foil: 'foil', stripe: 'stripe',
  star: 'star', stari: 'starI', glint: 'glint', glinti: 'glintI', starspeed: 'starSpeed',
  sweep: 'sweep', sweepf: 'sweepF', beamw: 'beamW', view: 'view' };
/* [id, 标签, min, max, step, 显示格式] */
const LP_ROWS = {
  glass:      [['glasslit', '光照强度', 0, 1, 0.01, fmtPct],
               ['glasstex', '纹理强度', 0, 1, 0.01, fmtPct]],
  foilBase:   [['foil', '镭射强度', 0, 1.6, 0.02, fmtPct],
               ['stripe', '条纹密度', 0.15, 1.8, 0.01, fmt2],
               ['sweep', '光带强度', 0, 0.6, 0.01, fmt2],
               ['sweepf', '光带频率', 0.6, 4, 0.05, fmt2],
               ['beamw', '光带宽度', 0.4, 2, 0.05, fmt2],
               ['view', '跟随旋转强度', 0, 3, 0.05, fmt2]],
  foilSpark:  [['star', '星光密度', 0, 1, 0.01, fmtStarDens],
               ['stari', '星光强度', 0, 2, 0.01, fmtPct],
               ['glint', '十字闪密度', 0, 1, 0.01, fmt2],
               ['glinti', '十字闪强度', 0, 2, 0.01, fmtPct],
               ['starspeed', '闪烁速度', 0.7, 3, 0.02, fmt2]]
};
/* id → 显示格式（拖动滑杆时实时刷新右边读数用） */
const LP_FMT = {};
Object.values(LP_ROWS).forEach((rows) => rows.forEach((r) => { LP_FMT[r[0]] = r[5]; }));
function lpSlidersHtml(group, title, note) {
  const rows = LP_ROWS[group] || [];
  let h = '<details class="grp" open><summary>' + title + '</summary><div class="body">';
  h += rows.map(([id, lab, min, max, step, fmt]) => {
    const v = P[LP_FIELD[id]];
    return '<div class="row"><label>' + lab + '</label>' +
      '<input type="range" id="lp-' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + v + '">' +
      '<output id="lpv-' + id + '">' + fmt(v) + '</output></div>';
  }).join('');
  if (note) h += '<div class="note">' + note + '</div>';
  return h + '</div></details>';
}
function presetPanelHtml(key) {
  const curOf = (v) => (v == null ? 0 : v);
  if (key === 'glass') {
    /* 玻璃分两块：① 打在玻璃上的光效 ② 玻璃表面的纹理（两者互不影响、自由搭配） */
    return presetGroupHtml('glass', curOf(P.layers.glass.preset),
             '① 玻璃上的光效：模拟打在玻璃上的反光、高光与折射。')
         + presetGroupHtml('glassTex', curOf(P.layers.glass.texPreset),
             '② 玻璃表面的纹理：若隐若现的表面肌理。和上面的光效互不影响，可以任意搭配。')
         + lpSlidersHtml('glass', '光照 · 纹理 的显现强度',
             '滑杆从 0%（完全不显现）到 100%（完全显现）；「光照强度」只管上面第 ① 组的光效，「纹理强度」只管第 ② 组的纹理 —— 两个各调各的、互不牵连。');
  }
  if (key === 'bg') {
    ensureMatTextures();   /* 材质缩略图要用生成好的纹理 */
    return presetGroupHtml('bg', curOf(P.layers.bg.preset),
             '① 卡面材质：拉丝铝、喷砂铝、镜面钢、碳纤维、木纹等，纹理按真实工艺生成。')
         + presetGroupHtml('bgTex', curOf(P.layers.bg.texPreset),
             '② 表面贴图：叠在材质上的图案（第 1 个是"无贴图"）。和材质互不影响，可以任意搭配。');
  }
  if (key === 'foil') {
    /* 镭射这边参数多：图案预设 + 星点预设 + 两组参数（把整卡面板里的那套原样搬过来） */
    return presetGroupHtml('foil', curOf(P.layers.foil.preset),
             '镭射图案（每套是一整套图案，不是同一条光换强度）。换图案会连带下面的光效参数一起换。')
         + presetGroupHtml('spark', curOf(P.spark),
             '星点闪烁：只组合「星光」和「十字闪」这两类星点，不改图案。')
         + lpSlidersHtml('foilBase', '光效参数',
             '镭射的光效参数就这一处（整卡面板不再重复放）。')
         + lpSlidersHtml('foilSpark', '星光 · 十字闪',
             '星光的密度/强度上下相邻，十字闪的也一样；「闪烁速度」这两类是共用的。');
  }
  return presetGroupHtml(key, curOf(P.layers[key].preset),
    '第 1 个就是这张卡当前在用的材质。' +
    ' 要放 / 要动本层的抠图，先切到画布顶部的「贴纸模式」。');
}

function addLibImg(key, i) {
  const s = LIB[i];
  if (!s) return;
  const it = newImg(null, s.name, s.svg);
  P.layers[key].imgs.push(it);
  renderImgs(); renderCanvas(key); renderLayerPanel(key);
}

function stickerLibHtml() {
  return '<details class="grp" open>' +
    '<summary>抠图库（点一下加进本层）</summary><div class="body">' +
      '<div class="libgrid">' + LIB.map((s, i) =>
        '<button class="libbtn" data-lib="' + i + '" title="' + s.name + '">' +
          '<img src="' + svgDataUri(s.svg) + '" alt="' + s.name + '"></button>').join('') + '</div>' +
      '<div class="toggles" style="margin-top:10px"><button id="lp-file">＋ 选择本地图片…</button></div>' +
      '<div class="note">加进来的图会出现在左边画布里：拖动=挪位置、拖右下角=缩放、拖顶部圆点=旋转；' +
        '要删掉就点图上<b>右上角的 ✕</b>。</div>' +
    '</div></details>';
}
/* 面板内容跟着"当前模式"走：材质模式 → 本层材质预设；贴纸模式 → 抠图库 */
function renderLayerPanel(key) {
  const stickerMode = (layerMode(key) === 'sticker');
  const BASE_NAME = { text: '文字设置', bg: '背景设置', foil: '镭射设置', glass: '玻璃设置' };
  let sub, body, name;
  if (key === 'sticker') {
    name = '高级设置';
    sub = '这一层专属的设置；大小、倾斜这些数值还是在整卡面板里调。';
    body = stickerLibHtml();
  } else if (stickerMode) {
    name = '贴纸设置';
    sub = '下面是这一层的贴纸设置；要换本层材质，请先在画布顶部切回「' + (MODE_LABEL[key] || '材质模式') + '」。';
    body = stickerLibHtml();
  } else if (key === 'text') {
    name = '文字设置';
    sub = '下面是这一层的文字设置；要放 / 要动抠图，请先在画布顶部切到「贴纸模式」。';
    body = textStyleHtml();
  } else {
    name = BASE_NAME[key] || '高级设置';
    sub = '下面是本层的材质预设；要放 / 要动抠图，请先在画布顶部切到「贴纸模式」。';
    body = presetPanelHtml(key);
  }
  root.querySelector('#lpTitle').textContent = LAYER_CN[key] + ' · ' + name;
  root.querySelector('#lpSub').textContent = sub;
  root.querySelector('#lpBody').innerHTML = body;
  bindLayerPanel(key);
}

function textStyleHtml() {
  /* 文字方式：预设模板（固定排版、内容可改）/ 自定义文本（自己加文本框） */
  let h = '<details class="grp" open><summary>文字方式</summary><div class="body">' +
    '<div class="toggles">' +
      '<button class="lp-way' + (P.useTemplate ? ' on' : '') + '" data-way="tpl">预设模板</button>' +
      '<button class="lp-way' + (P.useTemplate ? '' : ' on') + '" data-way="custom">自定义文本</button>' +
    '</div>';
  if (P.useTemplate) {
    h += '<div class="toggles" style="margin-top:10px">' +
      TPLS.map((t) => '<button class="lp-scheme' + (P.tplScheme === t.key ? ' on' : '') +
        '" data-scheme="' + t.key + '">' + t.name + '</button>').join('') + '</div>' +
      '<div class="note">预设模板方式：排版位置是定好的，<b>直接点画布里的文字就能改内容</b>；' +
        '这种方式<b>不能再自己加文本框</b>。换模板方案只换排版，你填的字会保留。</div>';
  } else {
    h += '<div class="toggles" style="margin-top:10px"><button id="lp-addbox">＋ 添加文本框</button></div>' +
      '<div class="note">自定义文本方式：自己加文本框、自己摆位置，内容自己填。</div>';
  }
  h += '</div></details>';

  /* 逐段文字的单独样式：点画布里哪段就调哪段 */
  h += '<details class="grp" open><summary>选中文字样式</summary><div class="body">' +
    fieldStyleHtml() + '</div></details>';

  h += '<details class="grp" open><summary>整层文字样式（默认）</summary><div class="body">' +
    '<div class="row"><label>文字颜色</label><div class="swatches">' +
      TXT_COLORS.map((c) => '<span class="swatch' + (P.txtColor === c ? ' on' : '') +
        '" data-color="' + c + '" style="background:' + c + '"></span>').join('') +
      '<input type="color" id="lp-color" value="' + P.txtColor + '" title="自定义颜色">' +
    '</div></div>' +
    '<div class="row"><label>字体</label><select id="lp-font">' +
      FONTS.map((f) => '<option value="' + f.v.replace(/"/g, '&quot;') + '"' +
        (P.txtFont === f.v ? ' selected' : '') + '>' + f.n + '</option>').join('') +
    '</select></div>' +
    '<div class="row"><label>字号</label><input type="range" id="lp-fs" min="0.7" max="1.6" step="0.02" value="' + P.txtScale + '">' +
      '<output id="lpv-fs">' + Math.round(P.txtScale * 100) + '%</output></div>' +
    '<div class="note">颜色 / 字体 / 字号作用于整个文字层。</div>' +
  '</div></details>';
  return h;
}

function bindLayerPanel(key) {
  root.querySelectorAll('#lpBody .libbtn[data-lib]').forEach((b) => {
    b.addEventListener('click', () => addLibImg(key, Number(b.dataset.lib)));
  });
  /* 玻璃面板会同时给出"光照"和"纹理"两组预设，所以用 data-pk（种类）+ data-pi（序号）区分 */
  root.querySelectorAll('#lpBody .libbtn[data-pk]').forEach((b) => {
    b.addEventListener('click', () => applyPreset(b.dataset.pk, Number(b.dataset.pi)));
  });
  const pf = root.querySelector('#lp-file');
  if (pf) pf.addEventListener('click', () => pickImage(key));
  /* 本层参数滑杆（lp- 前缀）：改的是 P 上的同一个字段，整卡面板 + 画布预览一起同步 */
  Object.keys(LP_FIELD).forEach((id) => {
    const s = __byId('lp-' + id);
    if (!s) return;
    const o = __byId('lpv-' + id);
    const fmt = LP_FMT[id];
    s.addEventListener('input', () => {
      const v = Number(s.value);
      P[LP_FIELD[id]] = v;
      if (o) o.textContent = fmt(v);
      applyLayers();
      updateCanvasPreview(key);
    });
  });
  if (key !== 'text') return;

  root.querySelectorAll('#lpBody .swatch').forEach((s) => {
    s.addEventListener('click', () => {
      P.txtColor = s.dataset.color;
      applyLayers();
      root.querySelectorAll('#lpBody .swatch').forEach((x) => x.classList.toggle('on', x === s));
    });
  });
  const cp = root.querySelector('#lp-color');
  if (cp) cp.addEventListener('input', () => {
    P.txtColor = cp.value;
    applyLayers();
    root.querySelectorAll('#lpBody .swatch').forEach((x) => x.classList.remove('on'));
  });
  const fo = root.querySelector('#lp-font');
  if (fo) fo.addEventListener('change', () => { P.txtFont = fo.value; applyLayers(); });
  const fs = root.querySelector('#lp-fs');
  if (fs) fs.addEventListener('input', () => {
    P.txtScale = Number(fs.value);
    root.querySelector('#lpv-fs').textContent = Math.round(P.txtScale * 100) + '%';
    applyLayers();
  });
  root.querySelectorAll('#lpBody .lp-way').forEach((b) => {
    b.addEventListener('click', () => {
      P.useTemplate = (b.dataset.way === 'tpl');
      applyTextMode(); renderTextBoxes();
      renderCanvasTools('text'); renderCanvas('text'); refreshLcHint('text'); renderLayerPanel(key);
    });
  });
  root.querySelectorAll('#lpBody .lp-scheme').forEach((b) => {
    b.addEventListener('click', () => {
      P.tplScheme = b.dataset.scheme;
      applyTextMode(); renderCanvas('text'); renderLayerPanel(key);
    });
  });
  const ab = root.querySelector('#lp-addbox');
  if (ab) ab.addEventListener('click', () => addBox());
  bindFieldStyle();
}

/* ---------------- 退出层级设置：有改动就先提醒 ---------------- */
/* 进来的那一刻把"这一层 + 相关参数"整份存下来，点 ✕ 时再存一份对比：
   两份不一样 = 中间动过 → 弹「确定保存」提醒，保存后退出（不再回滚，改动一律保留）。 */
function snapState(key) {
  return JSON.stringify({
    layer: P.layers[key],
    txtStyle: P.txtStyle, tplData: P.tplData, tplScheme: P.tplScheme, useTemplate: P.useTemplate,
    boxes: P.boxes, txtColor: P.txtColor, txtFont: P.txtFont, txtScale: P.txtScale,
    foil: [P.foil, P.stripe, P.star, P.starI, P.glint, P.glintI, P.starSpeed, P.sweep, P.sweepF, P.beamW, P.view, P.tex, P.spark],
    glassLit: P.glassLit, glassTexA: P.glassTexA
  });
}
function isLayerDirty() { return !!activeLayer && snapState(activeLayer) !== P.snap; }
function hideAsk() { root.querySelector('#askModal').classList.add('hide'); }
/* 右上角 ✕：没改过就直接退出；改过就先问一句 */
function tryExitLayer() {
  if (isLayerDirty()) root.querySelector('#askModal').classList.remove('hide');
  else closeLayerEditor();
}
root.querySelector('#lpClose').addEventListener('click', tryExitLayer);
/* 宿主页的「返回主卡」也要能收掉层级设置（这时改动已即时保存，不再弹提醒） */
window.__holoExitLayer = () => { if (activeLayer) closeLayerEditor(); };
/* 继续调整 = 留在层级设置里接着改（改动保留） */
root.querySelector('#askBack').addEventListener('click', hideAsk);
/* 确定保存 = 把当前整份状态写回这张预设再退出。
   拖动/缩放/旋转贴纸、增删贴纸这些操作不走 applyLayers，不会自动落盘，所以这里强制写一次 */
root.querySelector('#askOk').addEventListener('click', () => {
  hideAsk();
  saveState();
  closeLayerEditor();
});

/* ---------------- 拖拽 / 缩放 / 平面旋转 ----------------
   scaleField：缩放值存在哪个字段（图片 'scale'；文本框 'scale'）
   limitPointer：true 时，拖动期间把【鼠标指针】夹在参照框（卡片轮廓）内 —— 图片专用 */
function makeDraggable(rootEl, model, onChange, refEl, scaleField, limitPointer) {
  const sf = scaleField || 'scale';
  const lo = (sf === 'size') ? 20 : 0.15;
  const hi = (sf === 'size') ? 260 : 6;
  let mode = null, sx = 0, sy = 0, sMx = 0, sMy = 0, sScale = 1, sDist = 1;
  rootEl.addEventListener('pointerdown', (e) => {
    if (!activeLayer) return;   // 只有"层级设置"画布里的元素能拖
    const tt = e.target.closest ? e.target.closest('.ebox-txt') : null;
    if (tt && tt.isContentEditable) return;
    e.preventDefault();
    e.stopPropagation();
    const h = e.target.dataset ? e.target.dataset.h : null;
    if (h === 'del') return;   // 右上角的删除按钮不参与拖动
    const r = rootEl.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    sx = e.clientX; sy = e.clientY;
    sMx = model.x; sMy = model.y;
    const sv = model[sf];
    sScale = (typeof sv === 'number' && !isNaN(sv)) ? sv : 1;
    sDist = Math.max(6, Math.hypot(e.clientX - cx, e.clientY - cy));
    mode = h === 'scale' ? 'scale' : h === 'rot' ? 'rot' : 'move';
    if (mode !== 'move') { rootEl.dataset.cx = cx; rootEl.dataset.cy = cy; }
    root.querySelectorAll('.sel').forEach((m) => m.classList.remove('sel'));
    rootEl.classList.add('sel');
    try { rootEl.setPointerCapture(e.pointerId); } catch (err) {}
  });
  rootEl.addEventListener('pointermove', (e) => {
    if (!mode) return;
    const cr = (refEl || card).getBoundingClientRect();
    if (mode === 'move') {
      let mx = e.clientX, my = e.clientY;
      if (limitPointer) {
        mx = Math.min(cr.right, Math.max(cr.left, mx));
        my = Math.min(cr.bottom, Math.max(cr.top, my));
      }
      model.x = sMx + (mx - sx) / cr.width * 100;
      model.y = sMy + (my - sy) / cr.height * 100;
    } else if (mode === 'scale') {
      const cx = Number(rootEl.dataset.cx), cy = Number(rootEl.dataset.cy);
      const d = Math.hypot(e.clientX - cx, e.clientY - cy);
      model[sf] = Math.min(hi, Math.max(lo, sScale * d / sDist));
    } else {
      const r = rootEl.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      model.rot = Math.atan2(e.clientX - cx, cy - e.clientY) * 180 / Math.PI;
    }
    onChange();
  });
  const end = () => { mode = null; };
  rootEl.addEventListener('pointerup', end);
  rootEl.addEventListener('pointercancel', end);
}

/* ---------------- 参数绑定 ---------------- */
function syncSizeCap() {
  const cap = Math.max(60, Math.round(P.layers.bg.size * 1.25));
  ['sticker', 'text', 'glass', 'foil'].forEach((k) => {
    const s = __byId('p-size-' + k);
    if (!s) return;
    s.max = cap;
    if (Number(s.value) > cap) { s.value = cap; P.layers[k].size = cap; }
    __byId('v-size-' + k).textContent = s.value + '%';
  });
}

/* 各滑杆当前值的读取器：refreshSliders 用它把 P 的值回填到滑杆上。
   必须声明在 BIND 之前 —— BIND.forEach 初始化时 p-tilt 的处理函数就会调 refreshSliders，
   若 SLIDER_GET 还没初始化会触发暂时性死区报错（Cannot access before initialization） */
const SLIDER_GET = {
  'p-tilt':         () => P.tiltMax,
  'p-strength':     () => P.lvlScale,
  'p-size-bg':      () => P.layers.bg.size,
  'p-ltilt-bg':     () => P.layers.bg.ltilt,
  'p-lvl-sticker':  () => P.layers.sticker.lvl,
  'p-size-sticker': () => P.layers.sticker.size,
  'p-op-sticker':   () => P.layers.sticker.opacity,
  'p-ltilt-sticker':() => P.layers.sticker.ltilt,
  'p-lvl-text':     () => P.layers.text.lvl,
  'p-size-text':    () => P.layers.text.size,
  'p-ltilt-text':   () => P.layers.text.ltilt,
  'p-lvl-glass':    () => P.layers.glass.lvl,
  'p-size-glass':   () => P.layers.glass.size,
  'p-glasslit':     () => P.glassLit,
  'p-glasstex':     () => P.glassTexA,
  'p-ltilt-glass':  () => P.layers.glass.ltilt,
  'p-lvl-foil':     () => P.layers.foil.lvl,
  'p-size-foil':    () => P.layers.foil.size,
  'p-ltilt-foil':   () => P.layers.foil.ltilt
};

const BIND = [
  ['p-tilt','v-tilt',(v)=>{
    const old = P.tiltMax || 12;
    P.tiltMax = v;
    /* 各层的「交互倾斜角度」是相对整卡幅度的：等于整卡 = 完全跟着歪。
       所以整卡幅度一改，各层的值要按同比例跟着走，否则它们会突然"跟不上"整卡。 */
    if (old !== v && old > 0) { scaleLtilt(v / old); refreshSliders(); }
    return v + '°';
  }],
  ['p-strength','v-strength',(v)=>{P.lvlScale=v;return v.toFixed(2);}],
  ['p-size-bg','v-size-bg',(v)=>{P.layers.bg.size=v;syncSizeCap();return v+'%';}],
  ['p-ltilt-bg','v-ltilt-bg',(v)=>{P.layers.bg.ltilt=v;return v+'°';}],
  ['p-lvl-sticker','v-lvl-sticker',(v)=>{P.layers.sticker.lvl=v;return String(v);}],
  ['p-size-sticker','v-size-sticker',(v)=>{P.layers.sticker.size=v;return v+'%';}],
  ['p-op-sticker','v-op-sticker',(v)=>{P.layers.sticker.opacity=v;return Math.round(v*100)+'%';}],
  ['p-ltilt-sticker','v-ltilt-sticker',(v)=>{P.layers.sticker.ltilt=v;return v+'°';}],
  ['p-lvl-text','v-lvl-text',(v)=>{P.layers.text.lvl=v;return String(v);}],
  ['p-size-text','v-size-text',(v)=>{P.layers.text.size=v;return v+'%';}],
  ['p-ltilt-text','v-ltilt-text',(v)=>{P.layers.text.ltilt=v;return v+'°';}],
  ['p-lvl-glass','v-lvl-glass',(v)=>{P.layers.glass.lvl=v;return String(v);}],
  ['p-size-glass','v-size-glass',(v)=>{P.layers.glass.size=v;return v+'%';}],
  ['p-glasslit','v-glasslit',(v)=>{P.glassLit=v;return Math.round(v*100)+'%';}],
  ['p-glasstex','v-glasstex',(v)=>{P.glassTexA=v;return Math.round(v*100)+'%';}],
  ['p-ltilt-glass','v-ltilt-glass',(v)=>{P.layers.glass.ltilt=v;return v+'°';}],
  ['p-lvl-foil','v-lvl-foil',(v)=>{P.layers.foil.lvl=v;return String(v);}],
  ['p-size-foil','v-size-foil',(v)=>{P.layers.foil.size=v;return v+'%';}],
  ['p-ltilt-foil','v-ltilt-foil',(v)=>{P.layers.foil.ltilt=v;return v+'°';}]
];
BIND.forEach(([sid,vid,fn])=>{
  const s=__byId(sid), o=__byId(vid);
  const run=()=>{o.textContent=fn(Number(s.value)); applyLayers();};
  s.addEventListener('input',run); run();
});

/* ===================== 一键恢复默认 ===================== */
const DEFAULTS = {
  tiltMax: 12, lvlScale: 1, invertTilt: false, glassLit: 1, glassTexA: 1,
  tex: 0, spark: 0,
  foil: 0.85, stripe: 0.55, star: 0.90, starI: 1, glint: 0.50, glintI: 1,
  starSpeed: 1.00, sweep: 0.26, sweepF: 1.00, beamW: 1.00, view: 1,
  txtFont: '"Microsoft YaHei", "PingFang SC", sans-serif', txtColor: '#ffffff', txtScale: 1,
  useTemplate: true, tplScheme: 'list', textMode: 'text',
  layers: {
    bg:      { size: 100, lvl: 0,  ltilt: 12, opacity: 1, preset: 0, texPreset: 0 },
    sticker: { size: 100, lvl: 30, ltilt: 12, opacity: 1 },
    foil:    { size: 100, lvl: 16, ltilt: 12, opacity: 1, preset: 0 },
    text:    { size: 100, lvl: 55, ltilt: 12, opacity: 1 },
    glass:   { size: 100, lvl: 85, ltilt: 12, opacity: 1, preset: 0, texPreset: 0 }
  },
  order: ['foil', 'sticker', 'text', 'glass']
};
/* 恢复某一层的默认参数，但【保留该层已放的抠图】 */
function resetLayer(k) {
  const kept = P.layers[k].imgs;
  Object.assign(P.layers[k], DEFAULTS.layers[k]);
  P.layers[k].imgs = kept;
}

const RESET = {
  overall: () => {
    const old = P.tiltMax || 12;
    P.tiltMax = DEFAULTS.tiltMax;
    if (old !== P.tiltMax && old > 0) scaleLtilt(P.tiltMax / old);   // 各层跟随比例保持不变
    P.lvlScale = DEFAULTS.lvlScale; P.invertTilt = DEFAULTS.invertTilt;
    invBtn.classList.toggle('on', P.invertTilt);
  },
  bg:      () => { resetLayer('bg'); },
  sticker: () => { resetLayer('sticker'); },
  text:    () => {
    resetLayer('text');
    P.txtFont = DEFAULTS.txtFont; P.txtColor = DEFAULTS.txtColor; P.txtScale = DEFAULTS.txtScale;
    P.useTemplate = DEFAULTS.useTemplate; P.tplScheme = DEFAULTS.tplScheme; P.tplData = defaultTplData();
    P.txtStyle = {}; P.selField = null;
  },
  glass:   () => { resetLayer('glass'); P.glassLit = DEFAULTS.glassLit; P.glassTexA = DEFAULTS.glassTexA; },
  foil:    () => {
    resetLayer('foil');
    P.tex = DEFAULTS.tex; P.spark = DEFAULTS.spark;
    P.foil = DEFAULTS.foil; P.stripe = DEFAULTS.stripe; P.star = DEFAULTS.star;
    P.starI = DEFAULTS.starI; P.glint = DEFAULTS.glint; P.glintI = DEFAULTS.glintI;
    P.starSpeed = DEFAULTS.starSpeed; P.sweep = DEFAULTS.sweep; P.sweepF = DEFAULTS.sweepF;
    P.beamW = DEFAULTS.beamW; P.view = DEFAULTS.view;
  },
  order:   () => {
    order = DEFAULTS.order.slice();
    DEFAULTS.order.forEach((k) => { P.layers[k].lvl = DEFAULTS.layers[k].lvl; });
  },
  view:    () => {
    auto = false; autoBtn.classList.remove('on');
    ['bg','sticker','foil','text','glass'].forEach((k) => LAYER_EL[k].classList.remove('hide'));
    ['t-bg','t-sticker','t-foil','t-text','t-glass'].forEach((id) => __byId(id).classList.add('on'));
  }
};

function refreshSliders() {
  BIND.forEach(([sid, vid, fn]) => {
    const s = __byId(sid);
    if (!s) return;
    const val = SLIDER_GET[sid] ? SLIDER_GET[sid]() : Number(s.value);
    s.value = val;
    __byId(vid).textContent = fn(val);
  });
}

root.querySelectorAll('.grp-reset').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.preventDefault(); e.stopPropagation();
    const fn = RESET[btn.dataset.reset];
    if (!fn) return;
    fn();
    refreshSliders();
    applyLayers();
    applyOrder();
    applyTextMode();
    renderImgs();
    renderTextBoxes();
    if (activeLayer) renderCanvas(activeLayer);
  });
});

/* ---------------- 显隐开关 ---------------- */
function bindToggle(btnId, key) {
  const btn = __byId(btnId);
  btn.addEventListener('click', () => {
    const hidden = LAYER_EL[key].classList.toggle('hide');
    btn.classList.toggle('on', !hidden);
  });
}
bindToggle('t-bg','bg'); bindToggle('t-sticker','sticker'); bindToggle('t-text','text');
bindToggle('t-glass','glass'); bindToggle('t-foil','foil');

const invBtn = root.querySelector('#t-invert');
invBtn.addEventListener('click', () => { P.invertTilt = !P.invertTilt; invBtn.classList.toggle('on', P.invertTilt); });

let auto = false;  /* 待机自动摆动默认关闭：卡片静止，只有鼠标进入时做 3D 跟随 */
const autoBtn = root.querySelector('#t-auto');
autoBtn.addEventListener('click', () => { auto = !auto; autoBtn.classList.toggle('on', auto); });

/* ---------------- 层级设置按钮 ---------------- */
root.querySelectorAll('.lc-open').forEach((b) => {
  b.addEventListener('click', () => openLayerEditor(b.dataset.layer));
});
root.querySelector('#lcDone').addEventListener('click', closeLayerEditor);

/* ---------------- 选图 ---------------- */
const filePick = root.querySelector('#filePick');
filePick.addEventListener('change', () => {
  const f = filePick.files && filePick.files[0];
  if (!f || !pickLayer) return;
  const key = pickLayer;
  const rd = new FileReader();
  rd.onload = () => {
    const nm = (f.name || '图片').replace(/\.[^.]+$/, '');
    P.layers[key].imgs.push(newImg(rd.result, nm));
    renderImgs();
    if (activeLayer === key) { renderCanvas(key); renderLayerPanel(key); }
    pickLayer = null;
  };
  rd.readAsDataURL(f);
});

/* ---------------- WebGL 镭射 ---------------- */
const canvas = root.querySelector('#foil');
let gl = null, prog = null, u = {}, glOK = false;

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform float uTime, uFoil, uStripe, uStar, uStarI, uGlint, uGlintI, uStarSpeed, uSweep, uSweepF, uBeamW, uTex;
uniform vec2  uView;
/* 统一光源方向（卡片局部坐标系，指向光源）。和材质高光、卡面阴影、玻璃高光共用同一组参数 */
uniform vec3  uLight;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float hash2(vec2 p){ return fract(sin(dot(p, vec2(269.5, 183.3))) * 43758.3471); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.55;
  for (int i = 0; i < 4; i++){ v += a * noise(p); p = p * 2.03 + 13.7; a *= 0.5; }
  return v;
}
/* 薄膜干涉：红/绿/蓝三通道相位不同 —— 膜厚一变就整片换色，这是真全息膜的成色原理 */
vec3 thinFilm(float thick){
  vec3 lambda = vec3(0.62, 0.51, 0.43);
  return 0.5 + 0.5 * cos(6.28318 * thick / lambda + vec3(0.62, 2.10, 3.70));
}
/* 细密星尘（沿用原有的 Voronoi 边缘闪点）；密度 = uStar，显现强度在 main 里乘 uStarI */
float star(vec2 p){
  vec2 q = p * 105.0, id = floor(q), f = fract(q);
  float first = 9.0, second = 9.0;
  for (int y = -1; y <= 1; y++){
    for (int x = -1; x <= 1; x++){
      vec2 g = vec2(float(x), float(y));
      vec2 o = vec2(hash(id + g), hash(id + g + 43.3));
      float d = length(g + o - f);
      if (d < first) { second = first; first = d; } else { second = min(second, d); }
    }
  }
  float edge = 1.0 - smoothstep(0.01, 0.035, second - first);
  float sparse = step(1.0 - uStar, hash(id + 8.8));
  float tw = pow(clamp(0.5 + 0.5 * sin(uTime * uStarSpeed + hash(id) * 30.0 + uView.x * 4.0 + uView.y * 3.0), 0.0, 1.0), 6.0);
  return edge * sparse * tw;
}
/* 十字星芒：更稀、更亮的闪点，带四向光刺 —— 像真卡面反光里那种"闪一下"的点
   密度 = uGlint（和星光各自独立），显现强度在 main 里乘 uGlintI */
float glint(vec2 p){
  vec2 q = p * 30.0, id = floor(q), f = fract(q);
  vec2 o = vec2(hash2(id) * 0.8 + 0.1, hash2(id + 21.7) * 0.8 + 0.1);
  vec2 d = f - o;
  float core = 1.0 - smoothstep(0.0, 0.13, length(d));
  float hx = max(0.0, 1.0 - abs(d.x) * 9.0) * max(0.0, 1.0 - abs(d.y) * 2.4);
  float vy = max(0.0, 1.0 - abs(d.y) * 9.0) * max(0.0, 1.0 - abs(d.x) * 2.4);
  float tw = pow(clamp(0.5 + 0.5 * sin(uTime * uStarSpeed * 0.8 + hash2(id) * 44.0), 0.0, 1.0), 8.0);
  float sparse = step(1.0 - uGlint, hash2(id + 5.5));
  return (core * 1.5 + max(hx, vy) * 0.6) * tw * sparse;
}

/* 纹理图案：每个镭射预设换的是一整套图案，而不是同一条光带换强度
   uTex: 0 衍射光栅 / 1 蜂窝棱镜 / 2 丝绸编织 / 3 几何棱面 / 4 流水波纹 / 5 鱼鳞光斑 / 6 极光帘幕 / 7 菱形晶格 */
float texPat(vec2 uv, vec2 p, float ang, float grain){
  float st = max(uStripe, 0.05);
  if (uTex < 0.5) {
    float gp = dot(p, normalize(vec2(0.84, -0.54)));
    return 0.5 + 0.5 * sin((gp * st * 22.0 + ang * 1.5 + grain * 1.8) * 6.28318);
  } else if (uTex < 1.5) {
    vec2 v = (uv - 0.5) * (st * 13.0) + vec2(ang * 0.35, 0.0);
    float a1 = sin(v.x * 6.28318);
    float a2 = sin((v.x * 0.5 + v.y * 0.86603) * 6.28318);
    float a3 = sin((v.x * 0.5 - v.y * 0.86603) * 6.28318);
    return (a1 + a2 + a3) * 0.16667 + 0.5;
  } else if (uTex < 2.5) {
    float k = st * 15.0;
    return sin((uv.x * k + ang * 0.9) * 6.28318) * sin((uv.y * k * 0.86 - ang * 0.7) * 6.28318) * 0.5 + 0.5;
  } else if (uTex < 3.5) {
    float f = clamp(fbm(uv * (st * 6.0) + ang * 0.3), 0.0, 1.0);
    return clamp((floor(f * 6.0) + smoothstep(0.40, 0.60, fract(f * 6.0)) * 0.6) / 6.0, 0.0, 1.0);
  } else if (uTex < 4.5) {
    float r = length(p * vec2(1.0, 0.86));
    return 0.5 + 0.5 * sin((r * st * 26.0 - uTime * 0.45 + ang * 0.9 + grain * 0.8) * 6.28318);
  } else if (uTex < 5.5) {
    vec2 s = vec2(uv.x * st * 16.0, uv.y * st * 16.0 * 1.25);
    s.x += mod(floor(s.y), 2.0) * 0.5;
    return 0.5 + 0.5 * sin((s.x + ang * 0.8) * 6.28318);
  } else if (uTex < 6.5) {
    float d = fbm(uv * 2.2 + 3.7) * 1.8;
    return 0.5 + 0.5 * sin((uv.x * st * 5.0 + d + ang * 0.9) * 6.28318);
  }
  float lat = abs(p.x + 0.5) + abs(p.y + 0.5);
  return 0.5 + 0.5 * sin((lat * st * 20.0 + ang * 1.1) * 6.28318);
}

void main(){
  vec2 uv = vUv;
  vec2 p  = uv - 0.5;

  /* 视角量：倾斜卡片时它变化，整片干涉色跟着流动 */
  float ang  = uView.x * 1.35 + uView.y * 0.95 + uLight.x * 0.30 - uLight.y * 0.22;
  float vlen = clamp(0.18 + length(uView) * 0.30, 0.0, 1.0);

  vec2  gdir = normalize(vec2(0.84, -0.54));
  float gp   = dot(p, gdir);
  float grain = fbm(uv * 3.4 + 5.1);

  /* ① 纹理图案：由 uTex 决定走哪一支（每个预设 = 一整套图案，不是同一条光换强度） */
  float pat = texPat(uv, p, ang, grain);
  /* ② 大尺度色带：让彩虹成片，不做成细线 */
  float band = 0.5 + 0.5 * sin((gp * uStripe * 2.1 + uv.y * 0.35 + ang * 0.75) * 6.28318);

  /* ③ 干涉色（加一点饱和度，避免发灰） */
  float thick = 0.08 + pat * 0.44 + band * 0.26 + grain * 0.14 + vlen * 0.26;
  vec3 col = thinFilm(thick);
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  col = clamp(mix(vec3(lum), col, 1.45), 0.0, 1.0);

  /* ④ 各向异性金属光泽：掠射时整片泛白，像真镭射纸 */
  float metal = pow(clamp(0.35 * pat + 0.65 * band, 0.0, 1.0), 2.4);
  col += vec3(1.0, 0.97, 0.92) * metal * (0.08 + vlen * 0.28) * uFoil;

  /* ⑤ 扫光：一族等距光带（柔光带 + 锐利高光核），随视角横扫。
     两个参数彻底解耦、谁都不去改对方的量：
       uSweepF = 光带频率：只管"共几条 / 彼此间距多大"（越大条数越多、间距越小）
       uBeamW = 光带宽度：只管"单条自身多胖"（绝对半宽，与频率无关）
     做法：按间距算出"到最近一条光带中心的绝对距离"，再拿一个绝对半宽去卡剖面 ——
     间距只由频率定、半宽只由宽度定；所以拉宽度不会改条数，拉频率也不会改单条粗细。
     默认 uSweepF=1、uBeamW=1 时，下面这条曲线与原来的 sin^4 / sin^26 完全等价（观感不变）。
     注：频率拉得很高又同时把宽度拉得很宽时，相邻光带自然挨到一起（就是一片光），符合直觉。 */
  float sw  = dot(p, vec2(0.86, 0.32)) + ang * 2.1;
  float per = 1.0 / max(uSweepF, 0.2);   // 光带间距：只由「频率」决定（默认 1.0 = 和原来那一道重合）
  float dc  = abs(fract(sw / per + 0.25) - 0.5) * per;   // 到最近一条光带中心的绝对距离
                                                         // （+0.25 是把带心对齐到 sw 的 sin 峰位，默认 1.0 时逐点吻合）
  float hw  = max(0.25 * uBeamW, 0.002); // 单条光带的半宽：只由「宽度」决定（绝对量，绝不随频率变）
  float sv  = clamp(cos(1.5708 * min(dc, hw) / hw), 0.0, 1.0);  // min(dc,hw)：超过半宽就直接归零，
                                                                // 保证每条光带"只活自己那一格"、不冒出鬼影
  float s14 = pow(sv, 4.0);
  float s26 = pow(sv, 26.0);
  col += vec3(1.0) * s26 * uSweep * 1.5 * uFoil;
  float a = uFoil * (0.05 + s14 * uSweep * 0.85 + s26 * uSweep * 1.6);

  /* ⑥ 星尘 + 十字星芒：密度与强度各自独立；这里不再乘 uFoil ——
     否则选「无镭射」(uFoil=0) 连星点一起关掉。星点只由 uStarI / uGlintI 控制 */
  float st = star(uv);
  float gl = glint(uv);
  col += vec3(1.0) * (st * 1.30 * uStarI + gl * 0.95 * uGlintI);
  a += (st * 0.80 * uStarI + gl * 0.90 * uGlintI);

  /* ⑦ 边缘：只做极窄的一圈暗角/亮边收边（模拟箔纸贴到卡边），不再是一大圈「圆润反光」 */
  vec2 e = min(uv, 1.0 - uv);
  float edge = 1.0 - smoothstep(0.0, 0.05, min(e.x, e.y));
  col *= mix(0.94, 1.0, edge);
  a += edge * uFoil * 0.06;

  /* ⑦ 统一光源：卡面朝向光源时更亮、翻过去变暗；薄膜的明暗跟随同一个光，
     不再和材质、玻璃各算各的 */
  float ndl = clamp(uLight.z, 0.0, 1.0);
  col *= mix(0.74, 1.20, ndl);
  a *= mix(0.86, 1.0, ndl);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), clamp(a, 0.0, 0.95));
}`;

/* 编译着色器：上下文要从参数传进来（现在主卡和预览各有一套 GL） */
function compile(g, type, src) {
  const s = g.createShader(type);
  g.shaderSource(s, src); g.compileShader(s);
  if (!g.getShaderParameter(s, g.COMPILE_STATUS)) { console.error('shader error:', g.getShaderInfoLog(s)); return null; }
  return s;
}
/* 建一套最小 GL 渲染器（全屏四边形 + 同一套镭射着色器）——
   主卡和"镭射层层级设置"里的材质预览各用一套，参数共用同一份 P */
const FOIL_UNIFORMS = ['uTime','uFoil','uStripe','uStar','uStarI','uGlint','uGlintI','uStarSpeed','uSweep','uSweepF','uBeamW','uTex','uView','uLight'];
function makeGL(cv) {
  const g = cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false });
  if (!g) return null;
  const vs = compile(g, g.VERTEX_SHADER, VERT), fs = compile(g, g.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const p = g.createProgram();
  g.attachShader(p, vs); g.attachShader(p, fs); g.linkProgram(p);
  if (!g.getProgramParameter(p, g.LINK_STATUS)) { console.error(g.getProgramInfoLog(p)); return null; }
  g.useProgram(p);
  const buf = g.createBuffer();
  g.bindBuffer(g.ARRAY_BUFFER, buf);
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]), g.STATIC_DRAW);
  const loc = g.getAttribLocation(p, 'aPos');
  g.enableVertexAttribArray(loc);
  g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);
  const uu = {};
  FOIL_UNIFORMS.forEach((n) => { uu[n] = g.getUniformLocation(p, n); });
  g.enable(g.BLEND);
  g.blendFunc(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA);
  g.clearColor(0, 0, 0, 0);
  return { gl: g, prog: p, u: uu };
}
/* 把镭射参数 + 视角一次性写进某套渲染器 —— S 为状态源（缺省=活卡的 P，迷你卡传各自的 Q） */
function pushFoilUniforms(g, uu, time, vx, vy, S, lv) {
  S = S || P;
  g.uniform1f(uu.uTime, time);
  g.uniform1f(uu.uFoil, S.foil);
  g.uniform1f(uu.uStripe, S.stripe);
  g.uniform1f(uu.uStar, S.star);
  g.uniform1f(uu.uStarI, S.starI);
  g.uniform1f(uu.uGlint, S.glint);
  g.uniform1f(uu.uGlintI, S.glintI);
  g.uniform1f(uu.uStarSpeed, S.starSpeed);
  g.uniform1f(uu.uSweep, S.sweep);
  g.uniform1f(uu.uSweepF, S.sweepF);
  g.uniform1f(uu.uBeamW, S.beamW);
  g.uniform1f(uu.uTex, S.tex);
  g.uniform2f(uu.uView, vx, vy);
  const LV = lv || LIGHT_VEC;
  if (uu.uLight) g.uniform3f(uu.uLight, LV[0], LV[1], LV[2]);
}
function initGL() {
  const r = makeGL(canvas);
  if (!r) return false;
  gl = r.gl; prog = r.prog; u = r.u;
  return true;
}
function resizeCanvas() {
  if (!gl) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
  const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
}

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const RAD = Math.PI / 180;
let t0 = performance.now(), elapsed = 0;
/* 统一光源在"卡片坐标系"里的方向，每帧由固定世界光源 + 卡片倾角算出，镭射着色器共用 */
let LIGHT_VEC = [0, 0.4, 0.9];
/* 栅格锁定：首帧让浏览器按实际显示尺寸拍清晰底图，之后加 raster-lock 防止倾斜时反复重拍；
   窗口尺寸变化（fitScale 变了）临时解锁 3 帧，重拍后再锁上 */
let lastFit = 0, rasterRelock = 0;

function frame(now) {
  /* 宿主 DOM 被 Vue 重建（切换模块页）后，旧的渲染循环立即自杀，避免僵尸循环叠加 */
  if (!document.contains(stage)) return;
  const dt = Math.min((now - t0) / 1000, 0.1) || 0;
  t0 = now;
  if (!document.hidden) elapsed += dt;
  /* 整页被藏起来时（比如正看着预设列表）不画 WebGL、不更新变换，省掉无谓的 GPU/CPU */
  if (!root.offsetWidth || !root.offsetHeight) { requestAnimationFrame(frame); return; }

  /* 待机动态：只有鼠标不在检测范围内（且没在层级设置里）时才自己摆动；
     鼠标一进来就交给 pointermove 跟鼠标互动，离开后再自动接回待机摆动 */
  if (auto && !activeLayer && !hovering) {
    targetX = Math.sin(elapsed * 0.85) * (P.tiltMax * 0.66);
    targetY = Math.sin(elapsed * 0.65) * (P.tiltMax * 0.89);
  }
  const ease = reduced ? 1 : 1 - Math.exp(-dt * 14);   // 跟随速度：14 比 9 明显跟手
  curX += (targetX - curX) * ease;
  curY += (targetY - curY) * ease;
  /* 翻面缓动：和倾斜独立，翻到一半也仍然可以做 3D 互动 */
  flipCur += (flipTarget - flipCur) * (1 - Math.exp(-dt * 8));
  if (Math.abs(flipTarget - flipCur) < 0.05) flipCur = flipTarget;

  const layerMode = leftCol.classList.contains('layer-mode');
  if (layerMode) { curX = 0; curY = 0; }
  /* 自适应：窗口变窄/变矮时自动缩小卡片，并把上移幅度夹紧——
     卡片顶部永远不低于左栏顶部 8px，绝不上溢盖住页头文字。
     最小缩放设为 0.55（比原来的 0.9 放宽很多），小窗口下也能缩得够小 */
  const fitScale = Math.max(0.55, Math.min(CARD_SCALE,
    (leftCol.clientWidth - 40) / 300, (leftCol.clientHeight - 40) / 440));
  /* 显示尺寸变了才重拍：解锁 3 帧让 Chrome 按新尺寸重新栅格化，再锁回去 */
  if (Math.abs(fitScale - lastFit) > 0.02) {
    lastFit = fitScale;
    card.classList.remove('raster-lock');
    rasterRelock = 3;
  } else if (rasterRelock > 0) {
    rasterRelock -= 1;
    if (rasterRelock === 0) card.classList.add('raster-lock');
  }
  const shiftY = Math.max(CARD_SHIFT_Y, 8 + 220 * fitScale - leftCol.clientHeight / 2);
  /* 透视中心必须对齐"卡片实际中心"（卡片被 shiftY 上移过），否则 translateZ 变大时各层会被透视顶偏 */
  stage.style.perspectiveOrigin = '50% ' + (stage.clientHeight / 2 + shiftY) + 'px';
  card.style.transform = layerMode
    ? ('scale(' + PREVIEW_SCALE + ')')
    : ('translateY(' + shiftY.toFixed(1) + 'px) scale(' + fitScale.toFixed(3) + ') rotateX(' + curX.toFixed(2) + 'deg) rotateY(' + (curY + flipCur).toFixed(2) + 'deg)');
  applyLayerTransforms();

  const tilt = Math.min(1, (Math.abs(curX) + Math.abs(curY)) / Math.max(1, P.tiltMax * 2));
  /* ---- 统一光源：固定世界光源 + 卡片当前倾角 → 所有层共用同一份光场 ---- */
  const LT = P.light || { az: -38, el: 42, i: 1 };
  const LI = Math.max(0, Math.min(2, LT.i == null ? 1 : LT.i));
  const azR = LT.az * RAD, elR = (LT.el == null ? 42 : LT.el) * RAD;
  /* 世界坐标里"指向光源"的方向（z 轴朝屏幕外） */
  const Wx = Math.sin(azR) * Math.cos(elR);
  const Wy = Math.sin(elR);
  const Wz = Math.cos(azR) * Math.cos(elR);
  /* 反向旋到卡片局部坐标（先逆 Y 再逆 X），得到光相对卡面的方向 */
  const ca = Math.cos(-curX * RAD), sa = Math.sin(-curX * RAD);
  const cb = Math.cos(-curY * RAD), sb = Math.sin(-curY * RAD);
  const lX = Wx * cb - Wz * sb;
  const lZ1 = Wx * sb + Wz * cb;
  const lY = Wy * ca - lZ1 * sa;
  const lZ = Wy * sa + lZ1 * ca;
  LIGHT_VEC = [lX, lY, lZ];
  /* 受光量：正面朝向光源时最亮，翻过去变暗 */
  const ndl = Math.max(0, Math.min(1, lZ));
  /* 高光落点（百分比）：卡面把光"接住"的位置 */
  const lxp = Math.max(2, Math.min(98, 50 + lX * 52));
  const lyp = Math.max(2, Math.min(98, 50 - lY * 52));
  const fres = Math.min(1, 0.12 + tilt * 1.5);
  const bgSheen = (BG_PRESETS[P.layers.bg.preset] || {}).sheen || 0.2;
  card.style.setProperty('--lx', lxp.toFixed(1) + '%');
  card.style.setProperty('--ly', lyp.toFixed(1) + '%');
  /* 高光浓度只看受光量，不再叠加倾斜幅度 —— 否则鼠标悬停时亮度会跟着一涨一落 */
  card.style.setProperty('--la', (bgSheen * LI * (0.55 + ndl * 0.45)).toFixed(3));
  /* 玻璃：底白 / 渐变角 / 高光点 / 高光强度，全部由同一个光源推导 */
  LAYER_EL.glass.style.setProperty('--glass-deg', (158 + (LT.az + 38)).toFixed(1) + 'deg');
  LAYER_EL.glass.style.setProperty('--glass-a', (0.14 + fres * 0.10).toFixed(3));
  LAYER_EL.glass.style.setProperty('--gx', lxp.toFixed(1) + '%');
  LAYER_EL.glass.style.setProperty('--gy', lyp.toFixed(1) + '%');
  LAYER_EL.glass.style.setProperty('--gsp', (0.24 + fres * 0.30).toFixed(2));

  /* 卡面材质：每个都换成 WebGL 实算（文字/贴纸/玻璃不受影响） */
  drawFace();

  /* 主卡镭射 + "镭射层层级设置"里的材质预览：各画各的，共用同一份参数 */
  const ftime = reduced && !auto ? 0 : elapsed;
  if (glOK) {
    resizeCanvas();
    const a = curX * RAD, b = curY * RAD;
    const vz = Math.max(Math.abs(Math.cos(a) * Math.cos(b)), 0.35);
    gl.clear(gl.COLOR_BUFFER_BIT);
    pushFoilUniforms(gl, u, ftime, -Math.cos(a) * Math.sin(b) / vz * P.view, -Math.sin(a) / vz * P.view);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }
  /* 预览：层级设置里整卡不跟随鼠标，所以让它自己缓慢摆动，一眼就能看出光效是"活的" */
  if (lcGLr && lcFoilCanvas.parentNode) {
    const g = lcGLr.gl;
    const r = lcFoilCanvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
    if (lcFoilCanvas.width !== w || lcFoilCanvas.height !== h) { lcFoilCanvas.width = w; lcFoilCanvas.height = h; }
    g.viewport(0, 0, w, h);
    g.clear(g.COLOR_BUFFER_BIT);
    pushFoilUniforms(g, lcGLr.u, ftime,
      Math.sin(elapsed * 0.45) * 0.30 * P.view, Math.sin(elapsed * 0.29 + 1.1) * 0.26 * P.view);
    g.drawArrays(g.TRIANGLES, 0, 6);
  }
  requestAnimationFrame(frame);
}

/* ---------------- 迷你闪卡（整机预设列表用）：和主卡完全同一套渲染 ----------------
   DOM 结构 / CSS 与主卡逐层一致（同一套 .holo-scope 样式），镭射层用真 WebGL：
   全部迷你卡共享一个离屏 GL 画布，逐卡渲染后拷贝到各自的 2D canvas ——
   只占一个 WebGL 上下文，铺多少张都不怕；参数改动后下次渲染即生效。
   el = 挂载容器；o = { P, order }（缺省字段落到出厂默认） */
const MINI_W = 300, MINI_H = 440;   // 逻辑尺寸（CSS 布局用，与主卡一致）
const MINI_SS = 2;                  // 物理超采样倍数：画布内部按 2 倍渲染，缩小显示后依然锐利
let miniGLr = null;                       // 共享渲染器 { gl, prog, u }
const miniGLcv = document.createElement('canvas');   // 离屏画布
const miniCards = [];                     // [{ cv, ctx, Q }]
let miniLoopOn = false, miniT0 = 0, miniClock = 0;
/* ---- 迷你卡卡面 PBR：主卡的 FACE 着色器（GGX 高光 + 菲涅尔 + 金属 + 解析式摄影棚环境）。
   迷你卡虽平放不倾斜，也照常逐像素实算光：边缘倒角高光、拉丝各向异性、掠射菲涅尔亮边、
   金属反射出的灯箱亮带，全部保留 —— 取代原先"平贴材质图 + 一个固定软高光"的塑料底。
   与镭射层同一策略：所有迷你卡共享一个离屏 GL，逐卡烘进各自的 2D 画布，只占一个 WebGL 上下文。 */
const MINI_FACE_W = MINI_W * MINI_SS, MINI_FACE_H = MINI_H * MINI_SS;
const miniFaceCv = document.createElement('canvas');
miniFaceCv.width = MINI_FACE_W; miniFaceCv.height = MINI_FACE_H;
let miniFaceGL = null;
const FACE_UNIFORMS = ['uRot','uBase','uLight','uMetal','uRough','uBrush','uInten','uAlpha','uPure','uSize','uRadius','uHalf'];
function ensureMiniFaceGL() {
  if (miniFaceGL) return true;
  try {
    const g = miniFaceCv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false });
    if (!g) return false;
    const vs = compile(g, g.VERTEX_SHADER, FACE_VS), fs = compile(g, g.FRAGMENT_SHADER, FACE_FS);
    if (!vs || !fs) return false;
    const p = g.createProgram();
    g.attachShader(p, vs); g.attachShader(p, fs); g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) return false;
    g.useProgram(p);
    const buf = g.createBuffer();
    g.bindBuffer(g.ARRAY_BUFFER, buf);
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), g.STATIC_DRAW);
    const loc = g.getAttribLocation(p, 'aPos');
    g.enableVertexAttribArray(loc);
    g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);
    g.enable(g.BLEND);
    g.blendFunc(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA);
    g.clearColor(0, 0, 0, 0);
    const uu = {};
    FACE_UNIFORMS.forEach((n) => { uu[n] = g.getUniformLocation(p, n); });
    miniFaceGL = { gl: g, prog: p, u: uu, rot0: new Float32Array([1,0,0, 0,1,0, 0,0,1]) };
    return true;
  } catch (e) { return false; }
}
/* 把一块卡面材质烘到 miniFaceCv（静态平放、固定光源）；返回是否画上了 */
function bakeMiniFace(mat, light) {
  const r = miniFaceGL; if (!r || !mat) return false;
  const g = r.gl;
  g.viewport(0, 0, MINI_FACE_W, MINI_FACE_H);
  g.clear(g.COLOR_BUFFER_BIT);
  g.uniformMatrix3fv(r.u.uRot, false, r.rot0);
  g.uniform3fv(r.u.uBase, mat.base);
  g.uniform3fv(r.u.uLight, light);
  g.uniform1f(r.u.uMetal, mat.metal);
  g.uniform1f(r.u.uRough, mat.rough);
  g.uniform1f(r.u.uBrush, mat.brush || 0);
  g.uniform1f(r.u.uInten, 1.15);
  g.uniform1f(r.u.uAlpha, mat.glass ? 0.4 : 1.0);
  g.uniform1f(r.u.uPure, mat.pure ? 1.0 : 0.0);
  g.uniform2f(r.u.uSize, 3.0, 4.4);
  g.uniform2f(r.u.uHalf, 1.5, 2.2);
  g.uniform1f(r.u.uRadius, 0.24);
  g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
  return true;
}
function ensureMiniGL() {
  if (miniGLr) return true;
  miniGLcv.width = MINI_W * MINI_SS; miniGLcv.height = MINI_H * MINI_SS;
  miniGLr = makeGL(miniGLcv);
  return !!miniGLr;
}
/* 迷你卡渲染循环：待机扫光让光效"活"起来；卡片被隐藏（v-show）或移出 DOM 就跳过/清理 */
function miniLoop(now) {
  if (!miniCards.length) { miniLoopOn = false; return; }
  if (!document.hidden && miniGLr) {
    const dt = Math.min((now - miniT0) / 1000, 0.1) || 0;
    miniT0 = now; miniClock += dt;
    const g = miniGLr.gl;
    const PW = MINI_W * MINI_SS, PH = MINI_H * MINI_SS;
    g.viewport(0, 0, PW, PH);
    for (let i = miniCards.length - 1; i >= 0; i--) {
      const m = miniCards[i];
      if (!m.cv.isConnected) { miniCards.splice(i, 1); continue; }   // 旧画布已被重铺替换 → 清理
      if (m.cv.offsetParent === null) continue;                      // 整卡被隐藏时不浪费渲染
      g.clear(g.COLOR_BUFFER_BIT);
      pushFoilUniforms(g, miniGLr.u, miniClock, 0, 0, m.Q, [0, 0.4, 0.9]);
      g.drawArrays(g.TRIANGLES, 0, 6);
      m.ctx.clearRect(0, 0, PW, PH);
      m.ctx.drawImage(miniGLcv, 0, 0, PW, PH);
    }
  } else miniT0 = now;
  requestAnimationFrame(miniLoop);
}
/* 迷你卡的层变换：和主卡 applyLayerTransforms 的静态中位（不倾斜）一致 —— Z 轴层深 + 大小。
   注意：不用 translateZ（那会触发 3D 合成层，文字被先栅格化再缩小而发糊）；
   静态平放时 translateZ(z) 在 900px 透视下的视觉效果恰好 = scale((900-z)/900)，
   直接用 scale 表达，视觉完全一致，但整卡按真实分辨率清晰渲染 */
function miniLayerT(Q, k) {
  const L = Q.layers[k];
  const z = (L.lvl == null ? 0 : L.lvl) * (Q.lvlScale == null ? 1 : Q.lvlScale);
  const cs = (PERSP - z) / PERSP;
  return 'scale(' + (((L.size == null ? 100 : L.size) / 100) * cs).toFixed(4) + ');';
}
function renderMini(el, o) {
  if (!el) return;
  /* 以出厂默认为底 → 并入传入状态，全程不碰活卡的 P */
  const Q = JSON.parse(JSON.stringify(P_DEFAULT));
  const merge = (src) => {
    if (!src || !src.P) return;
    Object.keys(src.P).forEach((k) => {
      if (k === 'layers' && src.P.layers) Object.keys(src.P.layers).forEach((lk) => {
        if (Q.layers[lk]) Object.assign(Q.layers[lk], src.P.layers[lk]);
      });
      else if (k in Q) Q[k] = src.P[k];
    });
  };
  merge(o);
  const ord = (Array.isArray(o && o.order) && o.order.length) ? o.order.filter((x) => x !== 'bg') : order.slice();
  const fontCss = String(Q.txtFont || '').replace(/"/g, "'");
  const imgHtml = (k) => (Q.layers[k].imgs || []).map((it) => itemHtml(it, false)).join('');
  const lo = (k) => '--layer-o:' + (Q.layers[k].opacity == null ? 1 : Q.layers[k].opacity) + ';';
  /* 卡面材质：有 pbr 数据且 WebGL 可用时，走主卡同款逐像素 PBR（边缘倒角 / 拉丝 / 菲涅尔 / 环境反射），
     否则退回 CSS 材质纹理 + 软高光兜底 */
  const bgMat = BG_PRESETS[Q.layers.bg.preset] || BG_PRESETS[0];
  const faceMat = bgMat.pbr || null;
  const useFace = !!(faceMat && !bgMat.none && ensureMiniFaceGL());
  const faceLT = Q.light || { az: -38, el: 42, i: 1 };
  const far = (faceLT.az == null ? -38 : faceLT.az) * RAD, fer = (faceLT.el == null ? 42 : faceLT.el) * RAD;
  const faceLight = [Math.sin(far) * Math.cos(fer), Math.sin(fer), Math.cos(far) * Math.cos(fer)];
  let html = '<div class="mini-scale"><div class="card mini-flat">';
  /* 背景层永远最底（主卡的 bg 也带层深，这里同样套变换） */
  html += '<div class="layer layer-bg' + (bgMat.none ? ' bg-none' : '') + (useFace ? ' has-pbr' : '') +
    '" style="z-index:1;' + miniLayerT(Q, 'bg') +
    'background:' + bgPresetCss(Q) + ';--bg-tex:' + bgTexCss(Q) + ';--bg-tex-o:' + bgTexOpacity(Q) +
    '">' + (useFace ? '<canvas class="bg-pbr" width="' + MINI_FACE_W + '" height="' + MINI_FACE_H + '"></canvas>' : '') +
    '<div class="bg-light" style="background:' + bgLightCss() + '"></div><div class="imgs">' + imgHtml('bg') + '</div></div>';
  ord.forEach((k, i) => {
    const z = 10 + i, L = Q.layers[k];
    if (k === 'foil') {
      /* 镭射：真 WebGL 渲染（canvas 先占位，innerHTML 落地后接 2D ctx 拷贝） */
      html += '<div class="layer layer-foil" style="z-index:' + z + ';' + miniLayerT(Q, 'foil') + lo('foil') + '">' +
        '<canvas class="foil" width="' + (MINI_W * MINI_SS) + '" height="' + (MINI_H * MINI_SS) + '"></canvas>' +
        '<div class="imgs">' + imgHtml('foil') + '</div></div>';
    } else if (k === 'text') {
      html += '<div class="layer layer-text" style="z-index:' + z + ';' + miniLayerT(Q, 'text') + lo('text') +
        '--txt-font:' + fontCss + ';--txt-color:' + (Q.txtColor || '#fff') + ';--txt-fs:' + (Q.txtScale == null ? 1 : Q.txtScale) + '">' +
        '<div class="imgs">' + imgHtml('text') + '</div>' +
        '<div class="text-template tpl-' + (Q.tplScheme || 'list') + (Q.useTemplate === false ? ' hide' : '') + '">' + tplInnerHtml(Q) + '</div>' +
        '<div class="text-boxes">' + (Q.useTemplate === false ? (Q.boxes || []).map((b) => {
          const st = Q.txtStyle['box:' + b.id];
          return '<div class="ebox" style="' + boxStyle(b) + '"><div class="ebox-txt"' +
            (st ? ' style="' + tfCss(st) + '"' : '') + '>' + escapeHtml(b.text) + '</div></div>';
        }).join('') : '') + '</div></div>';
    } else if (k === 'glass') {
      /* 玻璃：变量不给 --gx/--gy/--gsp/--glass-deg 时 CSS 走默认值 = 主卡静止中位的样子 */
      html += '<div class="layer glass" style="z-index:' + z + ';' + miniLayerT(Q, 'glass') + lo('glass') +
        '--glass-lit-o:' + (Q.glassLit == null ? 1 : Q.glassLit) + ';--glass-tex:' + glassTexCss(Q) +
        ';--glass-tex-o:' + glassTexOpacity(Q) + '">' +
        '<div class="glass-lit" style="background:' + glassPresetCss(Q) + '"></div>' +
        '<div class="imgs">' + imgHtml('glass') + '</div></div>';
    } else {
      html += '<div class="layer layer-sticker" style="z-index:' + z + ';' + miniLayerT(Q, k) + lo(k) + '">' +
        '<div class="imgs">' + imgHtml(k) + '</div></div>';
    }
  });
  html += '</div></div>';
  el.innerHTML = html;
  /* 卡面 PBR：烘一次进各自的 2D 画布（静态平放，之后不需要每帧重算；效果与主卡静止时一致） */
  if (useFace) {
    el.querySelectorAll('canvas.bg-pbr').forEach((cv) => {
      if (bakeMiniFace(faceMat, faceLight)) {
        const ctx = cv.getContext('2d');
        if (ctx) ctx.drawImage(miniFaceCv, 0, 0, MINI_FACE_W, MINI_FACE_H);
      }
    });
  }
  /* 把新铺的镭射 canvas 接进共享渲染队列（移出 DOM 的旧画布由循环自动清理） */
  if (ensureMiniGL()) {
    el.querySelectorAll('canvas.foil').forEach((cv) => {
      const ctx = cv.getContext('2d');
      if (ctx) { miniCards.push({ cv: cv, ctx: ctx, Q: Q }); miniT0 = performance.now(); }
    });
    if (!miniLoopOn) { miniLoopOn = true; requestAnimationFrame(miniLoop); }
  }
}

glOK = initGL();
if (!glOK) {
  canvas.classList.add('hide');
  const b = root.querySelector('#t-foil');
  b.classList.remove('on'); b.disabled = true; b.textContent = '镭射层(不支持)';
}
syncSizeCap();
applyOrder();
applyLayers();
applyTextMode();
renderImgs();
renderTextBoxes();
renderBackFace();
bindBackPanel();
syncBackUI();
requestAnimationFrame(frame);

/* 引擎就绪：把实例级 API 挂到 cur，供外部（整机预设的迷你卡 / 换卡）调用 */
cur = { setState: setState, exportState: exportState, renderMini: renderMini, saveState: saveState };
}
return {
  init: function (el, o) {
  /* 以元素上的标记为准：Vue 切换模块页会重建 DOM，新节点没有标记则重新初始化；
     初始化抛错时清掉标记并上抛，让调用方把错误显示出来，方便定位 */
  if (!el || el.__holoInited) return;
  el.__holoInited = true;
  try { main(el, o); } catch (e) { delete el.__holoInited; throw e; }
  },
  /* ---- 以下 API 仅在 init 之后可用 ---- */
  setState: function (o) { if (cur) cur.setState(o); },               // 切到另一份卡状态
  exportState: function () { return cur ? cur.exportState() : null; }, // 导出当前卡状态
  renderMini: function (el, o) { if (cur) cur.renderMini(el, o); },     // 静态渲染一张迷你卡
  saveNow: function () { if (cur) cur.saveState(); }                    // 立即整份落盘（退出闪卡视图时兜底）
};
})();
