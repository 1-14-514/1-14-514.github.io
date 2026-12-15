/* 遥感数字图像处理 · 交互实验室
   所有演示数据若为合成/设定，均在界面中明确标注；公式来自 data.js 的课程资料。 */
'use strict';

const LABS = [
  { id: 'curve', no: '01', tag: '第3章 · 灰度变换', title: '曲线拉伸：像 Lightroom 一样拉曲线', hook: '对数拉伸 = 把暗部拉开、把亮部压扁', desc: '切换线性、分段、反比、幂次、对数、反对数六种变换，观察曲线、直方图与图像明暗如何一起变化。', src: '公式见 复习.pdf p.119–125｜汇编 P.120–126' },
  { id: 'histeq', no: '02', tag: '第3章 · 直方图均衡化', title: '直方图均衡化：把累积概率摊平', hook: '跟着资料算例，一行一行算 s_k', desc: '内置课件 8 级灰度算例和两组对比分布，实时展示 p(r)、累积概率、(L−1)C 与向上取整后的新灰度，直方图前后对照。', src: '公式与算例见 复习.pdf p.157–164｜汇编 P.143、P.150–152' },
  { id: 'histmatch', no: '03', tag: '第3章 · 直方图匹配', title: '直方图匹配：累计概率就近配对', hook: '原图拉平 → 向参考图的累计曲线看齐', desc: '选择源分布与参考分布，观察两条累计概率曲线，自动生成“原灰度 → 输出灰度”的映射与匹配后的直方图。', src: '步骤与映射见 复习.pdf p.170–175｜汇编 P.157、P.162' },
  { id: 'corr', no: '04', tag: '第2章 · 统计参数', title: '相关系数实验室：咸度、销量与剩饭', hook: '协方差怕换单位，相关系数不怕', desc: '用资料里的食堂例子，切换变量组合与“整体×10 / 仅一个变量×10”，看协方差、方差和相关系数怎样变。', src: '例子见 复习.pdf p.68–72、p.98–106｜汇编 P.81–85、P.106–113' },
  { id: 'conv', no: '05', tag: '第6章 · 空间域滤波', title: '卷积与滤波：3×3 窗口在做什么', hook: '乘加求和 / 排序取中值 / 差分找边缘', desc: '点击 7×7 像素网格改数值，选择均值、中值、Sobel、Laplacian 等模板，逐步查看中心像元的卷积计算与输出网格。', src: '模板见 复习.pdf p.339–364｜汇编 P.288–310' },
  { id: 'freq', no: '06', tag: '第7章 · 频率域滤波', title: '频率域滤波器：理想、巴特沃斯、高斯', hook: '同一个 D₀，过渡带越陡，振铃风险越高', desc: '调节截止频率 D₀、阶数 n 与低通/高通，实时看二维传递函数热图与一维剖面曲线如何变化。', src: '公式见 复习.pdf p.394–411｜汇编 P.333–350' },
  { id: 'otsu', no: '07', tag: '第10章 · 阈值分割', title: 'Otsu 阈值搜索：让类间方差最大', hook: '最佳阈值不是“最中间的灰”，而是 G 的峰值', desc: '拖动阈值 T，实时查看目标/背景概率、均值与类间方差 G；一键跳到 Otsu 最优阈值并查看分割结果。', src: '公式见 第10章 …提取.pdf p.14–15｜汇编 P.400–401' },
  { id: 'morph', no: '08', tag: '第10章 · 数学形态学', title: '形态学沙盘：腐蚀、膨胀、开、闭', hook: '先瘦再胖去碎块，先胖再瘦补空洞', desc: '点击 9×9 二值网格编辑目标，切换十字/方形结构元素与四种运算，比较前后像元数量和形状变化。', src: '公式见 第10章 …提取.pdf p.23–30｜汇编 P.408–415' },
  { id: 'convcalc', no: '09', tag: '第13章 · CNN', title: '卷积输出尺寸计算器', hook: '向下取整，不是四舍五入', desc: '拖动输入尺寸、卷积核、填充与步长，自动代入 n_out=⌊(n_in+2p−f)/s+1⌋，并显示尺寸变化示意。', src: '公式见 13-2 卷积神经网络基础.pdf p.12｜汇编 P.541' },
  { id: 'rf', no: '10', tag: '第13章 · 感受野（重点）', title: '感受野逐层动画与计算器', hook: '越深越大；步长越靠前，放大越明显', desc: '编辑卷积核 k、步长 s、空洞率 d、填充 p 与层数，逐层播放感受野扩张动画，同步核对 r_l、累计步长 J_l、输出尺寸与闭式结果。', src: '课程定性结论：汇编 P.541｜递推/闭式为资料未覆盖的补充内容：Araujo, Norris & Sim (2019), Distill（CC BY 4.0）' },
  { id: 'convslide', no: '11', tag: '第13章 · 卷积/空洞', title: '卷积滑动与空洞卷积动画', hook: '看卷积核一步步扫过输入，空洞在哪里', desc: '调节卷积核 k、步长 s、填充 p 与空洞率 d，播放卷积核滑动，实时生成输出特征图，并观察单层感受野跨度 k_eff=d(k−1)+1。', src: '单层输出尺寸：汇编 P.541｜空洞等效核为补充：Araujo, Norris & Sim (2019), Distill（CC BY 4.0）' }
];
const LAB_RENDERERS = {};

/* ---------- 小工具 ---------- */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt = (v, d = 2) => (Math.abs(v) < 1e-12 ? 0 : v).toFixed(d);
function cvs(cv, w, h) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  cv.style.aspectRatio = w + ' / ' + h; cv.style.width = '100%';
  const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}
function paintGray(ctx, arr, w, h, x, y, dw, dh) {
  const tmp = document.createElement('canvas'); tmp.width = w; tmp.height = h;
  const tc = tmp.getContext('2d'); const id = tc.createImageData(w, h);
  for (let i = 0; i < w * h; i++) { const v = clamp(Math.round(arr[i] || 0), 0, 255); id.data[i * 4] = v; id.data[i * 4 + 1] = v; id.data[i * 4 + 2] = v; id.data[i * 4 + 3] = 255; }
  tc.putImageData(id, 0, 0);
  ctx.imageSmoothingEnabled = false; ctx.drawImage(tmp, x, y, dw, dh);
}
function makeScene(w = 96, h = 54) {
  const a = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let v = 10 + 58 * (x / (w - 1)) + 7 * Math.sin(y * 0.45 + x * 0.12);
    // 暗水体
    if (y > 36 && x < 36 && (y - 36) < 0.34 * x) v = 6 + 3 * Math.sin(x * 0.5) + 2 * Math.sin(y * 0.8);
    // 亮田块 / 建筑
    if (x >= 22 && x < 36 && y >= 16 && y < 32) v = 96 + 5 * Math.sin((x + y) * 0.7);
    if (x >= 48 && x < 66 && y >= 25 && y < 43) v = 170 + 62 * ((x - 48) / 18) + 6 * Math.sin(y * 0.9);
    if (x >= 73 && x < 88 && y >= 8 && y < 23) v = 128 + 22 * ((y - 8) / 15) + 4 * Math.sin(x * 1.1);
    if (x >= 42 && x < 45 && y >= 8 && y < 34) v = 225;
    a[y * w + x] = clamp(v, 0, 255);
  }
  return { data: a, w, h, prof: Array.from({ length: 256 }, (_, k) => k) };
}
function sceneProfile(scene) { const c = new Uint16Array(256); scene.data.forEach(v => c[clamp(Math.round(v), 0, 255)]++); return c; }
function drawHist(ctx, W, H, counts, opt = {}) {
  const L = counts.length, padL = 40, padR = 14, padT = 18, padB = 34;
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#f5f8f7'; ctx.fillRect(0, 0, W, H);
  const max = Math.max(1, ...counts);
  ctx.strokeStyle = '#d6e2de'; ctx.lineWidth = 1;
  for (let g = 0; g <= 4; g++) { const y = padT + (H - padT - padB) * g / 4; ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke(); }
  const bw = (W - padL - padR) / L;
  counts.forEach((c, i) => {
    const bh = (H - padT - padB) * c / max; const x = padL + i * bw;
    ctx.fillStyle = opt.colors ? opt.colors[i] : (opt.color || '#1b8f90');
    ctx.globalAlpha = opt.muted ? 0.45 : 1;
    ctx.fillRect(x + Math.max(0.8, bw * 0.08), H - padB - bh, Math.max(1.2, bw * 0.84), bh);
  });
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#728693'; ctx.font = '10.5px "Segoe UI",sans-serif'; ctx.textAlign = 'center';
  for (let g = 0; g <= 4; g++) {
    const idx = Math.round((L - 1) * g / 4); const val = opt.labels ? (opt.labels[idx] ?? Math.round((L - 1) * idx / (L - 1))) : idx;
    ctx.fillText(String(val), padL + (idx + 0.5) * bw, H - 13);
  }
  ctx.textAlign = 'left'; ctx.fillStyle = '#8b9ba6'; ctx.font = '10px "Segoe UI",sans-serif';
  ctx.fillText(opt.ytitle || '频数', 6, padT + 2);
  ctx.textAlign = 'center'; ctx.fillText(opt.xtitle || '灰度值', W / 2, H - 2);
}

/* ==================== 01 曲线拉伸 ==================== */
LAB_RENDERERS.curve = function (host) {
  host.innerHTML = `<div class="lab-intro"><div><h2>曲线拉伸：像 Lightroom 一样拉曲线</h2><p>${LABS[0].desc} 对数曲线“左陡右平”，所以能拉开暗部、压平亮部；拉伸只改变灰度映射，不创造新信息。</p><div class="src">${LABS[0].src}</div></div></div>
  <div class="lab-controls">
    <div class="ctrl"><span class="clab">变换类型</span><div class="seg" id="c-mode"></div></div>
    <div id="c-params" style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-end"></div>
  </div>
  <div class="lab-stage three">
    <div class="lab-panel"><div class="lp-head"><h4>原始场景</h4><span class="tag">合成 96×54</span></div><canvas id="c-orig"></canvas></div>
    <div class="lab-panel"><div class="lp-head"><h4>变换后</h4><span class="tag" id="c-fml">y = f(x)</span></div><canvas id="c-out"></canvas></div>
    <div class="lab-panel"><div class="lp-head"><h4>曲线与直方图</h4><span class="tag">横轴 0–255</span></div><canvas id="c-curve"></canvas><div class="legendbar"><span>黑</span><span class="legend-grad"></span><span>白</span></div></div>
  </div>
  <div class="lab-explain" id="c-note"></div>`;
  const scene = makeScene();
  const modes = {
    linear: { label: '线性', fml: 'y = 2.55x', sliders: [], fn: x => ({ y: clamp(2.55 * x, 0, 255), raw: 2.55 * x }), note: '资料图 b 的具体公式 <b>y=2.55x</b>。演示中 x∈[0,100] 时 y 落在 0–255；x&gt;100 的部分超出显示上限，演示截断到 255，所以亮块会“过曝”。' },
    piecewise: { label: '分段线性', fml: '三段折线（断点 50、100）', sliders: [], fn: x => ({ y: x < 50 ? 2 * x : (x < 100 ? x + 50 : 0.5 * x + 100), raw: null }), note: '资料图 c：0–50 斜率 2、50–100 斜率 1、100–255 斜率 0.5。低灰度被拉伸、中段保持、高灰度被压缩。' },
    inverse: { label: '反比', fml: 'y = 255 − x', sliders: [], fn: x => ({ y: 255 - x, raw: null }), note: '按资料 <b>y = x_max + x_min − x</b>，演示取 x_min=0、x_max=255，即 y=255−x。暗区变亮、亮区变暗；适合找暗背景里的浅色细节。' },
    power: { label: '幂次', fml: 'y = 255·(x/255)^a（b=1）', sliders: [{ k: 'a', min: 0.2, max: 4, step: 0.05, val: 2.2 }], fn: (x, p) => { const y = 255 * Math.pow(x / 255, p.a); return { y, raw: y }; }, note: '<b>a&gt;1</b> 时高值区被拉伸、低值区被压缩，图像整体偏暗；<b>a&lt;1</b> 时低值区被拉伸，图像变亮。资料原式是 y=b x^a，未给具体 a,b；演示把输入输出归一化到 0–255 并取 b=1，仅用于观察曲线形态。' },
    logtrans: { label: '对数', fml: 'y = b·log₁₀x', sliders: [{ k: 'b', min: 25, max: 140, step: 1, val: 106 }], fn: (x, p) => { const raw = p.b * Math.log10(Math.max(1, x)); return { y: clamp(raw, 0, 255), raw }; }, note: '资料 <b>y=b log_a x</b>（a,b&gt;0，x&gt;0）：低灰度拉伸、高灰度压缩。演示固定 a=10、取 log₁₀x，b 作为纵向增益可调；a、b 的具体值资料未给，这里是演示设定。' },
    antilog: { label: '反对数', fml: 'y = a^x（归一化显示）', sliders: [{ k: 'a', min: 1.02, max: 1.2, step: 0.01, val: 1.08 }], fn: (x, p) => { const raw = Math.pow(p.a, x); const lo = 1, hi = Math.pow(p.a, 255); return { y: 255 * (raw - lo) / (hi - lo), raw }; }, note: '资料 <b>y=a^x</b>（a&gt;0，x&gt;0）：高灰度拉伸、低灰度压缩。直接算 a^255 数值极大，演示按最小–最大值把它线性映射到 0–255 便于显示；a 取 1.02–1.20 是演示范围，资料未给具体值。' }
  };
  let mode = 'logtrans'; const params = {};
  Object.keys(modes).forEach(k => modes[k].sliders.forEach(s => params[k + '.' + s.k] = s.val));
  const modeBox = host.querySelector('#c-mode'), paramBox = host.querySelector('#c-params');
  modeBox.innerHTML = Object.keys(modes).map(k => `<button data-m="${k}">${modes[k].label}</button>`).join('');
  function render() {
    modeBox.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
    const m = modes[mode];
    paramBox.innerHTML = m.sliders.map(s => `<div class="ctrl"><label>${s.k === 'a' ? (mode === 'power' ? '指数 a' : '底数 a') : '纵向系数 b'} <output>${fmt(params[mode + '.' + s.k], s.step < 0.1 ? 2 : 0)}</output></label><div class="range"><input type="range" data-p="${s.k}" min="${s.min}" max="${s.max}" step="${s.step}" value="${params[mode + '.' + s.k]}"></div></div>`).join('') || '<span class="lp-note" style="margin:0">该变换为资料中的固定公式，无额外参数。</span>';
    paramBox.querySelectorAll('input').forEach(inp => inp.oninput = () => { params[mode + '.' + inp.dataset.p] = +inp.value; render(); });
    const p = {}; m.sliders.forEach(s => p[s.k] = params[mode + '.' + s.k]);
    const out = new Float32Array(scene.data.length); for (let i = 0; i < out.length; i++) out[i] = m.fn(scene.data[i], p).y;
    host.querySelector('#c-fml').textContent = m.fml;
    const c1 = cvs(host.querySelector('#c-orig'), 384, 216); paintGray(c1, scene.data, scene.w, scene.h, 0, 0, 384, 216);
    const c2 = cvs(host.querySelector('#c-out'), 384, 216); paintGray(c2, out, scene.w, scene.h, 0, 0, 384, 216);
    // 曲线图
    const W = 384, H = 248, cv = host.querySelector('#c-curve'), ctx = cvs(cv, W, H);
    ctx.fillStyle = '#f5f8f7'; ctx.fillRect(0, 0, W, H);
    const pl = 38, pr = 14, pt = 14, pb = 30, iw = W - pl - pr, ih = H - pt - pb;
    const hist = sceneProfile(scene); const hmax = Math.max(...hist);
    ctx.fillStyle = 'rgba(47,179,173,.18)';
    for (let k = 0; k < 256; k++) { const bh = ih * hist[k] / hmax; ctx.fillRect(pl + k * iw / 256, pt + ih - bh, iw / 256 + .4, bh); }
    ctx.strokeStyle = '#d3e0dc'; ctx.lineWidth = 1;
    for (let g = 0; g <= 4; g++) { const yy = pt + ih * g / 4; ctx.beginPath(); ctx.moveTo(pl, yy); ctx.lineTo(W - pr, yy); ctx.stroke(); const xx = pl + iw * g / 4; ctx.beginPath(); ctx.moveTo(xx, pt); ctx.lineTo(xx, pt + ih); ctx.stroke(); }
    ctx.strokeStyle = '#df5f12'; ctx.lineWidth = 2.6; ctx.beginPath();
    for (let x = 0; x <= 255; x += 1) {
      let v = m.fn(x, p).y; if (mode === 'linear' && x > 100) v = 255;
      const px = pl + iw * x / 255, py = pt + ih * (1 - clamp(v, 0, 255) / 255);
      x === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.fillStyle = '#5e7485'; ctx.font = '10.5px "Segoe UI",sans-serif'; ctx.textAlign = 'center';
    for (let g = 0; g <= 4; g++) ctx.fillText(String(g * 63 + (g === 4 ? 2 : 0)).replace('254', '255'), pl + iw * g / 4, H - 10);
    ctx.textAlign = 'left'; ctx.fillText('输入 x', 4, pt + 10); ctx.save(); ctx.translate(11, H - 20); ctx.rotate(-Math.PI / 2); ctx.fillText('输出 y', 0, 0); ctx.restore();
    host.querySelector('#c-note').innerHTML = `<b>${m.label}：</b>${m.note}<br><span style="color:#8092a0;font-size:12px">演示场景由程序合成，仅用于观察映射趋势；曲线图背景的浅色柱为原图直方图。</span><div class="src">公式来源：复习.pdf p.117–125｜汇编 P.118–126</div>`;
  }
  modeBox.onclick = e => { const b = e.target.closest('button'); if (!b) return; mode = b.dataset.m; render(); };
  render();
};

/* ==================== 02 直方图均衡化 ==================== */
LAB_RENDERERS.histeq = function (host) {
  host.innerHTML = `<div class="lab-intro"><div><h2>直方图均衡化：把累积概率摊平</h2><p>${LABS[1].desc}</p><div class="src">${LABS[1].src}</div></div></div>
  <div class="lab-controls"><div class="ctrl"><span class="clab">选择分布（N=500，L=8）</span><div class="seg" id="h-preset"></div></div></div>
  <div class="lab-stage">
    <div class="lab-panel"><div class="lp-head"><h4>均衡化前直方图</h4><span class="tag" id="h-tag1">原始</span></div><canvas id="h-before"></canvas></div>
    <div class="lab-panel"><div class="lp-head"><h4>均衡化后直方图</h4><span class="tag" id="h-tag2">新灰度合并</span></div><canvas id="h-after"></canvas></div>
    <div class="lab-panel wide"><div class="lp-head"><h4>逐级计算表</h4><span class="tag">s_k = int[(L−1)·C_k]，按资料算例向上取整</span></div><div class="tablewrap"><table class="minitable" id="h-table"></table></div></div>
  </div>
  <div class="lab-explain" id="h-note"></div>`;
  const presets = {
    course: { name: '课件算例', counts: [100, 150, 120, 30, 20, 30, 30, 20], note: '资料 P.160–164 算例：映射 0→2、1→4、2→6、3→6、4→6、5→7、6→7、7→7；合并后新直方图为 2:100、4:150、6:170、7:80，对应频次 0.20、0.30、0.34、0.16。' },
    low: { name: '低对比度（中间集中）', counts: [0, 0, 40, 160, 180, 100, 20, 0], note: '演示分布：像元集中在 2–5 级，均衡化后会被拉开到较宽的灰度范围。' },
    dark: { name: '整体偏暗', counts: [130, 150, 95, 55, 35, 20, 10, 5], note: '演示分布：低灰度占比大，均衡化后暗部被拉开，新灰度向高值扩展。' }
  };
  let key = 'course';
  const box = host.querySelector('#h-preset');
  box.innerHTML = Object.entries(presets).map(([k, p]) => `<button data-k="${k}">${p.name}</button>`).join('');
  function render() {
    box.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.k === key));
    const preset = presets[key], counts = preset.counts, N = counts.reduce((a, b) => a + b, 0), L = counts.length;
    const p = counts.map(c => c / N); let cum = 0; const cums = p.map(v => (cum += v));
    const raw = cums.map(c => (L - 1) * c); const s = raw.map(v => Math.min(L - 1, Math.ceil(v - 1e-9)));
    const out = Array(L).fill(0); counts.forEach((c, i) => out[s[i]] += c);
    const c1 = cvs(host.querySelector('#h-before'), 480, 230), c2 = cvs(host.querySelector('#h-after'), 480, 230);
    drawHist(c1, 480, 230, counts, { ytitle: '像元数' }); drawHist(c2, 480, 230, out, { color: '#df5f12', ytitle: '像元数' });
    host.querySelector('#h-tag1').textContent = `N=${N}，L=${L}`; host.querySelector('#h-tag2').textContent = `N=${N}，L=${L}`;
    host.querySelector('#h-table').innerHTML = `<thead><tr><th>灰度 k</th><th>像元数 n_k</th><th>频次 p_k</th><th>累积 C_k</th><th>(L−1)·C_k</th><th>向上取整 s_k</th><th>新灰度像元数</th></tr></thead><tbody>${counts.map((c, k) => `<tr class="${s[k] === k ? '' : ''}"><td>${k}</td><td>${c}</td><td>${fmt(p[k], 2)}</td><td>${fmt(cums[k], 2)}</td><td>${fmt(raw[k], 2)}</td><td><b style="color:#df5f12">${s[k]}</b></td><td>${out[k]}</td></tr>`).join('')}</tbody>`;
    host.querySelector('#h-note').innerHTML = `<b>${preset.name}：</b>${preset.note} 注意：公式印的是 <b>int[...]</b>，但资料算例 1.4→2、3.5→4、5.18→6、6.3→7、6.72→7 是<b>向上取整</b>；本演示按算例口径实现。` + (key === 'course' ? '' : ' 该组为演示设定的对比分布，不是课件原图数据。') + `<div class="src">公式与算例：复习.pdf p.157–164｜汇编 P.143、P.150–152</div>`;
  }
  box.onclick = e => { const b = e.target.closest('button'); if (!b) return; key = b.dataset.k; render(); };
  render();
};

/* ==================== 03 直方图匹配 ==================== */
LAB_RENDERERS.histmatch = function (host) {
  host.innerHTML = `<div class="lab-intro"><div><h2>直方图匹配：累计概率就近配对</h2><p>${LABS[2].desc}</p><div class="src">${LABS[2].src}</div></div></div>
  <div class="lab-controls">
    <div class="ctrl"><span class="clab">原图分布（N=500，L=8）</span><div class="seg" id="m-src"></div></div>
    <div class="ctrl"><span class="clab">参考图分布（N=500，L=8）</span><div class="seg" id="m-ref"></div></div>
  </div>
  <div class="lab-stage">
    <div class="lab-panel"><div class="lp-head"><h4>累计概率曲线</h4><span class="tag">找最接近的 CP</span></div><canvas id="m-curve"></canvas><div class="lp-note">拖动/点击下方按钮切换分布，观察两条累计曲线的“就近配对”。</div></div>
    <div class="lab-panel"><div class="lp-head"><h4>匹配前后直方图</h4><span class="tag">映射后重新统计</span></div><canvas id="m-hist"></canvas><div class="lp-note" id="m-stat"></div></div>
    <div class="lab-panel wide"><div class="lp-head"><h4>映射表</h4><span class="tag">z = G⁻¹[T(r)]，离散就近实现</span></div><div class="tablewrap"><table class="minitable" id="m-table"></table></div></div>
  </div>
  <div class="lab-explain"><b>怎么看：</b>对原图每个灰度 r，先算它的累计概率 CP<sub>O</sub>(r)；再到参考图的累计概率 CP<sub>R</sub> 中找与它<b>最接近</b>的灰度 z，把原图中灰度 r 的像元全部改成 z。匹配后的直方图不会与参考图逐柱完全相等（离散取整与就近配对会带来误差），但整体分布会更接近参考图。<div class="src">步骤与就近原则：复习.pdf p.170–175｜汇编 P.157、P.162；分布数据为演示设定，非课件原图。</div></div>`;
  const sources = { A: [100, 150, 120, 30, 20, 30, 30, 20], B: [0, 20, 70, 160, 150, 70, 25, 5] };
  const refs = { bright: [20, 30, 50, 80, 120, 100, 60, 40], bimodal: [170, 110, 65, 40, 25, 30, 35, 25], dark: [140, 130, 90, 60, 35, 20, 15, 10] };
  const srcNames = { A: '课件均衡化分布', B: '偏中低灰度' }, refNames = { bright: '偏亮（右移）', bimodal: '双峰', dark: '偏暗（左移）' };
  let sk = 'A', rk = 'bright';
  const sbox = host.querySelector('#m-src'), rbox = host.querySelector('#m-ref');
  sbox.innerHTML = Object.entries(srcNames).map(([k, n]) => `<button data-k="${k}">${n}</button>`).join(''); rbox.innerHTML = Object.entries(refNames).map(([k, n]) => `<button data-k="${k}">${n}</button>`).join('');
  const cp = a => { const N = a.reduce((x, y) => x + y, 0); let s = 0; return a.map(v => (s += v / N)); };
  function render() {
    sbox.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.k === sk)); rbox.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.k === rk));
    const a = sources[sk], b = refs[rk], L = a.length, ca = cp(a), cb = cp(b);
    const map = ca.map(v => { let best = 0, bd = Infinity; cb.forEach((u, j) => { const d = Math.abs(v - u); if (d < bd - 1e-12) { bd = d; best = j; } }); return best; });
    const out = Array(L).fill(0); a.forEach((c, i) => out[map[i]] += c);
    // 累计曲线
    const W = 480, H = 300, cv = host.querySelector('#m-curve'), ctx = cvs(cv, W, H);
    ctx.fillStyle = '#f5f8f7'; ctx.fillRect(0, 0, W, H);
    const pl = 42, pr = 18, pt = 20, pb = 38, iw = W - pl - pr, ih = H - pt - pb;
    ctx.strokeStyle = '#d5e2de'; ctx.lineWidth = 1;
    for (let g = 0; g <= 4; g++) { const yy = pt + ih * (1 - g / 4); ctx.beginPath(); ctx.moveTo(pl, yy); ctx.lineTo(W - pr, yy); ctx.stroke(); const xx = pl + iw * g / 4; ctx.beginPath(); ctx.moveTo(xx, pt); ctx.lineTo(xx, pt + ih); ctx.stroke(); ctx.fillStyle = '#7d909e'; ctx.font = '10.5px "Segoe UI",sans-serif'; ctx.textAlign = 'center'; ctx.fillText(g * 0.25 === 0 ? '0' : (g === 4 ? '1.0' : g * 0.25), pl - 16, yy + 3.5); }
    for (let g = 0; g < L; g++) { ctx.textAlign = 'center'; ctx.fillText(String(g), pl + iw * g / (L - 1), H - 16); }
    const line = (arr, color, dash) => { ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 2.4; if (dash) ctx.setLineDash([6, 5]); ctx.beginPath(); arr.forEach((v, i) => { const x = pl + iw * i / (L - 1), y = pt + ih * (1 - v); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); ctx.restore(); arr.forEach((v, i) => { const x = pl + iw * i / (L - 1), y = pt + ih * (1 - v); ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, 3.4, 0, 7); ctx.fill(); }); };
    line(ca, '#0e8585', false); line(cb, '#df5f12', true);
    ctx.font = '11.5px "Segoe UI",sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#0e8585'; ctx.fillText('● 原图累计 CP_O', pl + 6, pt + 2); ctx.fillStyle = '#df5f12'; ctx.fillText('┄ 参考图累计 CP_R', pl + 132, pt + 2);
    ctx.fillStyle = '#7a8e9b'; ctx.fillText('累计概率', 4, pt - 6); ctx.fillText('灰度级', W / 2, H - 2);
    // 映射线
    ctx.strokeStyle = 'rgba(223,95,18,.22)'; ctx.lineWidth = 1;
    ca.forEach((v, i) => { const j = map[i]; const x1 = pl + iw * i / (L - 1), y1 = pt + ih * (1 - v); const x2 = pl + iw * j / (L - 1), y2 = pt + ih * (1 - cb[j]); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); });
    // 直方图前后
    const c2 = cvs(host.querySelector('#m-hist'), 480, 300);
    const W2 = 480, H2 = 300, padL = 44, padR = 14, padT = 24, padB = 38; c2.fillStyle = '#f5f8f7'; c2.fillRect(0, 0, W2, H2);
    const max = Math.max(...a, ...out, 1), bw = (W2 - padL - padR) / L;
    c2.strokeStyle = '#d5e2de'; for (let g = 0; g <= 4; g++) { const yy = padT + (H2 - padT - padB) * g / 4; c2.beginPath(); c2.moveTo(padL, yy); c2.lineTo(W2 - padR, yy); c2.stroke(); }
    for (let i = 0; i < L; i++) {
      const x = padL + i * bw; const bh1 = (H2 - padT - padB) * a[i] / max; const bh2 = (H2 - padT - padB) * out[i] / max;
      c2.fillStyle = 'rgba(14,133,133,.55)'; c2.fillRect(x + bw * .08, H2 - padB - bh1, bw * .38, bh1);
      c2.fillStyle = 'rgba(223,95,18,.85)'; c2.fillRect(x + bw * .5, H2 - padB - bh2, bw * .38, bh2);
      c2.fillStyle = '#748895'; c2.font = '10.5px "Segoe UI",sans-serif'; c2.textAlign = 'center'; c2.fillText(String(i), x + bw / 2, H2 - 16);
    }
    c2.textAlign = 'left'; c2.fillStyle = '#0e8585'; c2.fillText('■ 原图', padL + 4, 14); c2.fillStyle = '#df5f12'; c2.fillText('■ 匹配后', padL + 62, 14); c2.fillStyle = '#7a8e9b'; c2.fillText('像元数', 5, 14);
    host.querySelector('#m-stat').innerHTML = `<b>映射：</b>${Array.from({ length: L }, (_, i) => `${i}→${map[i]}`).join('，')}　（源 ${srcNames[sk]} → 参考 ${refNames[rk]}）`;
    host.querySelector('#m-table').innerHTML = `<thead><tr><th>原灰度 r</th><th>原图像元数</th><th>CP<sub>O</sub>(r)</th><th>配到的参考灰度 z</th><th>CP<sub>R</sub>(z)</th><th>|差|</th><th>映射后像元数</th></tr></thead><tbody>${Array.from({ length: L }, (_, i) => `<tr><td>${i}</td><td>${a[i]}</td><td>${fmt(ca[i], 3)}</td><td><b style="color:#df5f12">${map[i]}</b></td><td>${fmt(cb[map[i]], 3)}</td><td>${fmt(Math.abs(ca[i] - cb[map[i]]), 3)}</td><td>${out[i]}</td></tr>`).join('')}</tbody>`;
  }
  sbox.onclick = e => { const b = e.target.closest('button'); if (!b) return; sk = b.dataset.k; render(); };
  rbox.onclick = e => { const b = e.target.closest('button'); if (!b) return; rk = b.dataset.k; render(); };
  render();
};

/* ==================== 04 相关系数 ==================== */
LAB_RENDERERS.corr = function (host) {
  host.innerHTML = `<div class="lab-intro"><div><h2>相关系数实验室：咸度、销量与剩饭</h2><p>${LABS[3].desc} 先看协方差，再看相关系数：后者把量纲“除掉”了。</p><div class="src">${LABS[3].src}</div></div></div>
  <div class="lab-controls">
    <div class="ctrl"><span class="clab">变量组合（5 天数据）</span><div class="seg" id="r-pair"></div></div>
    <div class="ctrl"><span class="clab">缩放方式</span><div class="seg" id="r-scale"></div></div>
  </div>
  <div class="lab-stage">
    <div class="lab-panel"><div class="lp-head"><h4>散点图</h4><span class="tag" id="r-axes">5 个样本点</span></div><canvas id="r-scatter"></canvas></div>
    <div class="lab-panel"><div class="lp-head"><h4>统计读数</h4><span class="tag">样本协方差除以 N−1</span></div><div class="readouts" id="r-read"></div><div class="lp-note" id="r-msg"></div></div>
    <div class="lab-panel wide"><div class="lp-head"><h4>三变量协方差矩阵 / 相关系数矩阵</h4><span class="tag" id="r-mtag">原始数据</span></div><div class="lab-stage" style="gap:12px"><div><canvas id="r-covm"></canvas></div><div><canvas id="r-corrm"></canvas></div></div><div class="lp-note">每格用热色深浅表示数值；相关系数矩阵对角线上恒为 1。</div></div>
  </div>
  <div class="lab-explain"><b>生活化理解：</b>协方差像“用斤两报体重”——换个单位数字就变；相关系数像“先统一换算成标准分，再量两条曲线是否同步起伏”，所以整体乘 10 时：<b>协方差 ×100，方差 ×100，相关系数不变</b>；“仅第二个变量 ×10”时：<b>对应协方差 ×10，该变量方差 ×100，相关系数仍不变</b>。资料中的例子：Cov=16.1667，σ<sub>B1</sub>≈5.3774，σ<sub>B2</sub>≈3.1091，R≈0.967。<div class="src">例子与公式：复习.pdf p.68–72、p.98–106｜汇编 P.81–85、P.106–113；本页数据按资料食堂例子整理。</div></div>`;
  const base = {
    drink: { name: '咸度 × 矿泉水销量', xl: '咸度', yl: '矿泉水销量', x: [1, 2, 3, 4, 5], y: [10, 20, 30, 40, 50] },
    left: { name: '咸度 × 剩余饭菜量', xl: '咸度', yl: '剩余饭菜量', x: [1, 2, 3, 4, 5], y: [50, 40, 30, 20, 10] },
    dl: { name: '矿泉水销量 × 剩余饭菜量', xl: '矿泉水销量', yl: '剩余饭菜量', x: [10, 20, 30, 40, 50], y: [50, 40, 30, 20, 10] }
  };
  const scales = { raw: '原始数据', all10: '整体 ×10', y10: '第二个变量 ×10' };
  let pk = 'drink', sk = 'raw';
  const pbox = host.querySelector('#r-pair'), sbox = host.querySelector('#r-scale');
  pbox.innerHTML = Object.entries(base).map(([k, p]) => `<button data-k="${k}">${p.name}</button>`).join(''); sbox.innerHTML = Object.entries(scales).map(([k, n]) => `<button data-k="${k}">${n}</button>`).join('');
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  const cov = (a, b) => { const ma = mean(a), mb = mean(b); return a.reduce((s, v, i) => s + (v - ma) * (b[i] - mb), 0) / (a.length - 1); };
  const std = a => Math.sqrt(cov(a, a));
  const corr = (a, b) => cov(a, b) / (std(a) * std(b));
  function heatColor(v, mx) { const t = clamp(v / (mx || 1), 0, 1); const c1 = [255, 244, 232], c2 = [47, 179, 173], c3 = [13, 34, 56]; let r, g, b; if (t < .5) { const u = t / .5; r = c1[0] + (c2[0] - c1[0]) * u; g = c1[1] + (c2[1] - c1[1]) * u; b = c1[2] + (c2[2] - c1[2]) * u; } else { const u = (t - .5) / .5; r = c2[0] + (c3[0] - c2[0]) * u; g = c2[1] + (c3[1] - c2[1]) * u; b = c2[2] + (c3[2] - c2[2]) * u; } return `rgb(${r | 0},${g | 0},${b | 0})`; }
  function drawMatrix(cv, title, labels, M, signed) {
    const W = 480, H = 220, ctx = cvs(cv, W, H); ctx.fillStyle = '#f5f8f7'; ctx.fillRect(0, 0, W, H);
    const cell = 54, x0 = 110, y0 = 44; ctx.font = '600 12px "Segoe UI",sans-serif'; ctx.fillStyle = '#173c52'; ctx.textAlign = 'left'; ctx.fillText(title, 10, 18);
    ctx.font = '11.5px "Segoe UI",sans-serif'; ctx.fillStyle = '#6a8090'; labels.forEach((l, i) => { ctx.textAlign = 'center'; ctx.fillText(l, x0 + cell * i + cell / 2, y0 - 9); ctx.textAlign = 'right'; ctx.fillText(l, x0 - 9, y0 + cell * i + cell / 2 + 4); });
    let mx = 0; M.forEach(row => row.forEach(v => mx = Math.max(mx, Math.abs(v))));
    M.forEach((row, i) => row.forEach((v, j) => {
      const x = x0 + j * cell, y = y0 + i * cell; ctx.fillStyle = signed && v < 0 ? heatColor(Math.abs(v), mx) : heatColor(Math.max(0, v), mx);
      ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2); const t = mx ? Math.abs(v) / mx : 0; ctx.fillStyle = t > .55 ? '#fff' : '#163b50'; ctx.font = '600 11.5px "Cascadia Mono",Consolas,monospace'; ctx.textAlign = 'center'; ctx.fillText(v.toFixed(2), x + cell / 2, y + cell / 2 + 4);
    }));
  }
  function render() {
    pbox.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.k === pk)); sbox.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.k === sk));
    const p = base[pk]; let x = p.x.slice(), y = p.y.slice();
    if (sk === 'all10') { x = x.map(v => v * 10); y = y.map(v => v * 10); } else if (sk === 'y10') { y = y.map(v => v * 10); }
    const mx = mean(x), my = mean(y), vx = cov(x, x), vy = cov(y, y), cvXY = cov(x, y), r = corr(x, y);
    host.querySelector('#r-read').innerHTML = `<div class="ro"><small>x̄ 与 ȳ</small><b>${fmt(mx, 2)} , ${fmt(my, 2)}</b></div><div class="ro"><small>Var(x) / Var(y)</small><b>${fmt(vx, 2)} / ${fmt(vy, 2)}</b></div><div class="ro hot"><small>Cov(x, y)</small><b>${fmt(cvXY, 2)}</b></div><div class="ro"><small>σx · σy</small><b>${fmt(std(x) * std(y), 2)}</b></div><div class="ro ${r > 0 ? 'good' : (r < 0 ? 'bad' : '')}"><small>R = Cov / (σxσy)</small><b>${fmt(r, 3)}</b></div>`;
    const scaleNote = sk === 'raw' ? '原始数据：协方差为 ' + fmt(cvXY, 2) + '。' : (sk === 'all10' ? '整体 ×10：两个变量方差与协方差都是原来的 100 倍，相关系数保持 ' + fmt(r, 3) + '。' : '只把第二个变量 ×10：方差(y) 变为 100 倍，协方差变为 10 倍，相关系数仍是 ' + fmt(r, 3) + '。');
    host.querySelector('#r-msg').innerHTML = `<b>${p.name}</b>（${scales[sk]}）：${scaleNote} ${r > .99 ? '数据完全同向变化，R=1。' : (r < -.99 ? '数据完全反向变化，R=−1。' : (Math.abs(r) < .05 ? '几乎没有线性相关，R≈0。' : ''))}`;
    // 散点图
    const W = 440, H = 300, cv = host.querySelector('#r-scatter'), ctx = cvs(cv, W, H); ctx.fillStyle = '#f5f8f7'; ctx.fillRect(0, 0, W, H);
    const pl = 52, pr = 22, pt = 20, pb = 40, iw = W - pl - pr, ih = H - pt - pb;
    const xmin = Math.min(...x), xmax = Math.max(...x), ymin = Math.min(...y), ymax = Math.max(...y); const xp = xmin === xmax ? 1 : xmax - xmin, yp = ymin === ymax ? 1 : ymax - ymin; const X0 = xmin - xp * .15, X1 = xmax + xp * .15, Y0 = ymin - yp * .18, Y1 = ymax + yp * .18;
    const sx = v => pl + (v - X0) / (X1 - X0) * iw, sy = v => pt + ih - (v - Y0) / (Y1 - Y0) * ih;
    ctx.strokeStyle = '#d5e2de'; ctx.lineWidth = 1; for (let g = 0; g <= 4; g++) { const yy = pt + ih * g / 4; ctx.beginPath(); ctx.moveTo(pl, yy); ctx.lineTo(W - pr, yy); ctx.stroke(); const xx = pl + iw * g / 4; ctx.beginPath(); ctx.moveTo(xx, pt); ctx.lineTo(xx, pt + ih); ctx.stroke(); }
    ctx.strokeStyle = '#aebfca'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(pl, pt); ctx.lineTo(pl, pt + ih); ctx.lineTo(W - pr, pt + ih); ctx.stroke();
    // 均值线
    ctx.save(); ctx.setLineDash([4, 4]); ctx.strokeStyle = 'rgba(223,95,18,.55)'; ctx.beginPath(); ctx.moveTo(sx(mx), pt); ctx.lineTo(sx(mx), pt + ih); ctx.moveTo(pl, sy(my)); ctx.lineTo(W - pr, sy(my)); ctx.stroke(); ctx.restore();
    // 点
    x.forEach((v, i) => { const px = sx(v), py = sy(y[i]); ctx.fillStyle = '#0d2238'; ctx.beginPath(); ctx.arc(px, py, 5.2, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.fillStyle = '#e36414'; ctx.beginPath(); ctx.arc(px, py, 2.1, 0, 7); ctx.fill(); });
    ctx.fillStyle = '#61788a'; ctx.font = '11px "Segoe UI",sans-serif'; ctx.textAlign = 'center'; for (let g = 0; g <= 4; g++) { ctx.fillText(fmt(X0 + (X1 - X0) * g / 4, 0), pl + iw * g / 4, H - 19); ctx.textAlign = 'right'; ctx.fillText(fmt(Y0 + (Y1 - Y0) * g / 4, 0), pl - 7, pt + ih - ih * g / 4 + 4); ctx.textAlign = 'center'; }
    ctx.fillStyle = '#3f5c70'; ctx.font = '600 11.5px "Segoe UI",sans-serif'; ctx.fillText(p.xl + '（' + scales[sk] + '）', pl + iw / 2, H - 3); ctx.save(); ctx.translate(13, pt + ih / 2); ctx.rotate(-Math.PI / 2); ctx.fillText(p.yl, 0, 0); ctx.restore();
    host.querySelector('#r-axes').textContent = '5 个样本点 · 虚线为均值';
    // 三变量矩阵
    const mult = sk === 'all10' ? 10 : 1; const data3 = [[1, 2, 3, 4, 5].map(v => v * mult), [10, 20, 30, 40, 50].map(v => v * mult), [50, 40, 30, 20, 10].map(v => v * mult)]; const labels = ['咸度', '矿泉水', '剩饭'];
    const covM = data3.map(a => data3.map(b => cov(a, b))); const corM = data3.map(a => data3.map(b => corr(a, b)));
    drawMatrix(host.querySelector('#r-covm'), '协方差矩阵 Cov(·,·)', labels, covM, true); drawMatrix(host.querySelector('#r-corrm'), '相关系数矩阵 R(·,·)', labels, corM, true);
    host.querySelector('#r-mtag').textContent = sk === 'y10' ? '矩阵按原始数据展示（仅单变量缩放时请看上方读数）' : (sk === 'all10' ? '整体 ×10：协方差矩阵 ×100，相关矩阵不变' : '原始数据');
  }
  pbox.onclick = e => { const b = e.target.closest('button'); if (!b) return; pk = b.dataset.k; render(); }; sbox.onclick = e => { const b = e.target.closest('button'); if (!b) return; sk = b.dataset.k; render(); };
  render();
};

/* ==================== 05 卷积与滤波 ==================== */
LAB_RENDERERS.conv = function (host) {
  host.innerHTML = `<div class="lab-intro"><div><h2>卷积与滤波：3×3 窗口在做什么</h2><p>${LABS[4].desc}</p><div class="src">${LABS[4].src}</div></div></div>
  <div class="lab-controls"><div class="ctrl"><span class="clab">选择 3×3 模板 / 运算</span><div class="seg" id="v-kernel"></div></div><button class="btn ghost sm" id="v-reset">重置像素</button></div>
  <div class="lab-stage">
    <div class="lab-panel"><div class="lp-head"><h4>输入图像（7×7，点击格子 +1）</h4><span class="tag">0–9 灰度</span></div><div class="pxgrid" id="v-in" style="grid-template-columns:repeat(7,1fr)"></div><div class="lp-note">橙色描边 = 当前查看的中心像元；边界外按 0 填充（仅演示设定）。</div></div>
    <div class="lab-panel"><div class="lp-head"><h4>输出图像（3×3 模板遍历）</h4><span class="tag" id="v-otag">原始响应值</span></div><div class="pxgrid" id="v-out" style="grid-template-columns:repeat(7,1fr)"></div><div class="lp-note" id="v-onote">颜色深浅按当前输出最大值归一化，格内数字为实际计算值。</div></div>
    <div class="lab-panel wide"><div class="lp-head"><h4>选中像元的计算过程</h4><span class="tag" id="v-sel">中心 (3, 3)</span></div><div class="kernelbox" id="v-step"></div></div>
  </div>
  <div class="lab-explain" id="v-note"></div>`;
  const W = 7, init = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 7, 7, 7, 1, 1, 1, 1, 7, 9, 7, 1, 1, 1, 1, 7, 7, 7, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
  let grid = init.slice(), kernel = 'mean', sel = [3, 3];
  const K = {
    mean: { name: '均值滤波', m: [[1 / 9, 1 / 9, 1 / 9], [1 / 9, 1 / 9, 1 / 9], [1 / 9, 1 / 9, 1 / 9]], kind: 'linear', label: '原始值（0–9）', desc: '线性卷积：9 个邻域值的加权平均。均值滤波能平滑噪声，但也会把边缘和细节一起变模糊。' },
    median: { name: '中值滤波', kind: 'median', label: '原始值（0–9）', desc: '非线性：把 9 个邻域值从小到大排序，取正中间（第 5 个）作为输出。个别特别大或特别小的噪声（如 9 和 0）不会直接拉偏结果。' },
    sobelx: { name: 'Sobel d_x（资料“垂直方向”）', m: [[-1, -2, -1], [0, 0, 0], [1, 2, 1]], kind: 'linear', label: '带符号响应', desc: 'Sobel 的 d_x 模板：中心权重 2，用来加强中心点的重要性并带一定平滑效果；对水平方向灰度变化敏感。' },
    sobely: { name: 'Sobel d_y（资料“水平方向”）', m: [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], kind: 'linear', label: '带符号响应', desc: 'Sobel 的 d_y 模板：与 d_x 配合可计算梯度幅值 g=√(d_x²+d_y²)。' },
    sobelmag: { name: 'Sobel 梯度幅值 g', kind: 'mag', label: '幅值', desc: '分别用 d_x、d_y 两个模板计算响应，再取 g=√(d_x²+d_y²)。幅值越大，说明该位置灰度变化越剧烈。' },
    laplacian: { name: 'Laplacian 算子', m: [[0, 1, 0], [1, -4, 1], [0, 1, 0]], kind: 'linear', label: '带符号响应', desc: '二阶微分模板：中心 4 减去上下左右四邻域。它对细节和突变敏感，响应可正可负。' }
  };
  const kbox = host.querySelector('#v-kernel');
  kbox.innerHTML = Object.entries(K).map(([k, v]) => `<button data-k="${k}">${v.name.replace(/（.*?）/g, '')}</button>`).join('');
  function val(r, c) { r = clamp(r, 0, W - 1); c = clamp(c, 0, W - 1); return (r < 0 || c < 0 || r >= W || c >= W) ? 0 : grid[r * W + c]; }
  function sample(r, c) { return (r < 0 || c < 0 || r >= W || c >= W) ? 0 : grid[r * W + c]; }
  function linearAt(r, c, m) { let s = 0; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) s += sample(r + i, c + j) * m[i + 1][j + 1]; return s; }
  function medianAt(r, c) { const a = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) a.push(sample(r + i, c + j)); a.sort((x, y) => x - y); return a[4]; }
  function compute() {
    const k = K[kernel], out = [];
    for (let r = 0; r < W; r++) for (let c = 0; c < W; c++) {
      if (k.kind === 'linear') out.push(linearAt(r, c, k.m));
      else if (k.kind === 'median') out.push(medianAt(r, c));
      else { const dx = linearAt(r, c, K.sobelx.m), dy = linearAt(r, c, K.sobely.m); out.push(Math.sqrt(dx * dx + dy * dy)); }
    }
    return out;
  }
  function cellColor(t, signed) { t = clamp(t, 0, 1); const a = signed ? [255, 240, 226] : [13, 34, 56], b = [47, 179, 173], c = [255, 232, 184]; let r, g, bl; if (t < .55) { const u = t / .55; r = a[0] + (b[0] - a[0]) * u; g = a[1] + (b[1] - a[1]) * u; bl = a[2] + (b[2] - a[2]) * u; } else { const u = (t - .55) / .45; r = b[0] + (c[0] - b[0]) * u; g = b[1] + (c[1] - b[1]) * u; bl = b[2] + (c[2] - b[2]) * u; } return `rgb(${r | 0},${g | 0},${bl | 0})`; }
  function render() {
    kbox.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.k === kernel));
    const k = K[kernel], out = compute(), oMax = Math.max(1e-9, ...out.map(v => Math.abs(v)));
    const inBox = host.querySelector('#v-in'), outBox = host.querySelector('#v-out');
    inBox.innerHTML = grid.map((v, i) => { const r = Math.floor(i / W), c = i % W, t = v / 9; return `<button class="pxcell ${r === sel[0] && c === sel[1] ? 'sel' : ''}" data-r="${r}" data-c="${c}" style="background:${cellColor(t, false)};color:${t > .48 ? '#0d2238' : '#fff'}">${v}</button>`; }).join('');
    const [sr, sc] = sel; const signed = kernel === 'sobelx' || kernel === 'sobely' || kernel === 'laplacian';
    outBox.innerHTML = out.map((v, i) => { const r = Math.floor(i / W), c = i % W; const t = (kernel === 'mean' || kernel === 'median') ? clamp(v / 9, 0, 1) : Math.abs(v) / oMax; const txt = (kernel === 'mean') ? v.toFixed(1) : (kernel === 'median' ? String(v) : (kernel === 'sobelmag' ? v.toFixed(1) : v.toFixed(0))); const cur = (r === sr && c === sc); return `<div class="pxcell ${cur ? 'sel' : ''}" style="background:${cellColor(t, false)};color:${t > .5 ? '#0d2238' : '#fff'};cursor:default">${txt}</div>`; }).join('');
    host.querySelector('#v-otag').textContent = k.label; host.querySelector('#v-sel').textContent = `选中中心 (${sr}, ${sc})`;
    // 步骤
    let step = '';
    if (k.kind === 'median') {
      const arr = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) arr.push(sample(sr + i, sc + j)); const sorted = arr.slice().sort((a, b) => a - b);
      step = `<div class="kgrid">${arr.map((v, i) => `<span class="${v === 0 ? 'zero' : ''}" title="邻域位置">${v}</span>`).join('')}</div><div class="kformula">排序：[ ${sorted.join(', ')} ]<br>第 5 个 = <b style="color:#df5f12">${sorted[4]}</b><small>中值滤波：邻域 9 个数排序后取中间值，当前输出 = ${out[sr * W + sc]}。</small></div>`;
    } else if (k.kind === 'mag') {
      const dx = linearAt(sr, sc, K.sobelx.m), dy = linearAt(sr, sc, K.sobely.m);
      step = `<div class="kgrid">${K.sobelx.m.flat().map(v => `<span class="${v === 0 ? 'zero' : ''}">${v}</span>`).join('')}</div><div class="kformula">d<sub>x</sub> = ${fmt(dx, 1)}，d<sub>y</sub>（用 d_y 模板）= ${fmt(dy, 1)}<br>g = √(d<sub>x</sub>² + d<sub>y</sub>²) = <b style="color:#df5f12">${fmt(Math.sqrt(dx * dx + dy * dy), 2)}</b><small>左图为 d_x 模板；d_y 模板为 [[−1,0,1],[−2,0,2],[−1,0,1]]。</small></div>`;
    } else {
      const nn = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) nn.push({ v: sample(sr + i, sc + j), k: k.m[i + 1][j + 1] });
      const terms = nn.map(o => o.k === 0 ? null : `${o.v}×(${o.k})`).filter(Boolean).join(' + ');
      step = `<div class="kgrid">${k.m.flat().map(v => `<span class="${v === 0 ? 'zero' : ''}">${v === 0 ? 0 : (Math.abs(v) < 1 && v !== 0 ? '1/9' : v)}</span>`).join('')}</div><div class="kformula">${terms}<br>= <b style="color:#df5f12">${out[sr * W + sc].toFixed(kindCheck(k) ? 1 : 2)}</b><small>${k.kind === 'linear' ? '模板与 3×3 邻域对应位置相乘后求和（边界外取 0）。' : ''}</small></div>`;
    }
    host.querySelector('#v-step').innerHTML = step;
    host.querySelector('#v-note').innerHTML = `<b>${k.name}：</b>${k.desc}<div class="src">模板与定义：复习.pdf p.336–364｜汇编 P.285–310；当前输入为演示数据（含一个 9 噪声、一个 0 空洞和亮块边缘）。</div>`;
  }
  function kindCheck(k) { return k.kind === 'linear' && kernel === 'mean'; }
  host.querySelector('#v-in').onclick = e => { const b = e.target.closest('button'); if (!b) return; const r = +b.dataset.r, c = +b.dataset.c; grid[r * W + c] = (grid[r * W + c] + 1) % 10; sel = [r, c]; render(); };
  kbox.onclick = e => { const b = e.target.closest('button'); if (!b) return; kernel = b.dataset.k; render(); };
  host.querySelector('#v-reset').onclick = () => { grid = init.slice(); sel = [3, 3]; kernel = 'mean'; render(); };
  render();
};

/* ==================== 06 频率域滤波器 ==================== */
LAB_RENDERERS.freq = function (host) {
  host.innerHTML = `<div class="lab-intro"><div><h2>频率域滤波器：理想、巴特沃斯、高斯</h2><p>${LABS[5].desc} 中心亮点是低频（D 小），越往边缘频率越高（D 大）。低通保留中心、高通保留外围。</p><div class="src">${LABS[5].src}</div></div></div>
  <div class="lab-controls">
    <div class="ctrl"><span class="clab">滤波器类型</span><div class="seg" id="f-type"></div></div>
    <div class="ctrl"><span class="clab">模式</span><div class="seg" id="f-mode"></div></div>
    <div class="ctrl"><label>截止频率 D₀ <output id="f-d0v"></output></label><div class="range"><input type="range" id="f-d0" min="0.06" max="0.6" step="0.01" value="0.25"></div></div>
    <div class="ctrl" id="f-nwrap"><label>阶数 n <output id="f-nv"></output></label><div class="range"><input type="range" id="f-n" min="1" max="8" step="1" value="2"></div></div>
  </div>
  <div class="lab-stage">
    <div class="lab-panel"><div class="lp-head"><h4>二维传递函数 H(u,v)</h4><span class="tag">中心为频率原点</span></div><canvas id="f-2d"></canvas><div class="legendbar"><span>0（阻断）</span><span class="legend-grad"></span><span>1（通过）</span></div></div>
    <div class="lab-panel"><div class="lp-head"><h4>一维剖面 H(D)</h4><span class="tag" id="f-proftag">D₀ 处 →</span></div><canvas id="f-1d"></canvas><div class="readouts" id="f-read"></div></div>
  </div>
  <div class="lab-explain" id="f-note"></div>`;
  let type = 'butter', mode = 'low', d0 = .25, n = 2;
  const tbox = host.querySelector('#f-type'), mbox = host.querySelector('#f-mode');
  tbox.innerHTML = [['ideal', '理想'], ['butter', '巴特沃斯'], ['gauss', '高斯']].map(([k, v]) => `<button data-k="${k}">${v}</button>`).join('');
  mbox.innerHTML = [['low', '低通'], ['high', '高通']].map(([k, v]) => `<button data-k="${k}">${v}</button>`).join('');
  const H = d => {
    if (type === 'ideal') return mode === 'low' ? (d <= d0 + 1e-12 ? 1 : 0) : (d <= d0 + 1e-12 ? 0 : 1);
    if (type === 'butter') return mode === 'low' ? 1 / (1 + Math.pow(d / d0, 2 * n)) : 1 / (1 + Math.pow(d0 / Math.max(d, 1e-6), 2 * n));
    const g = Math.exp(-(d * d) / (2 * d0 * d0)); return mode === 'low' ? g : 1 - g;
  };
  function heat(t) { t = clamp(t, 0, 1); const stops = [[13, 30, 52], [18, 80, 104], [35, 155, 150], [116, 210, 190], [246, 197, 111], [255, 247, 226]]; const p = t * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(p)), u = p - i; return [stops[i][0] + (stops[i + 1][0] - stops[i][0]) * u, stops[i][1] + (stops[i + 1][1] - stops[i][1]) * u, stops[i][2] + (stops[i + 1][2] - stops[i][2]) * u]; }
  function render() {
    tbox.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.k === type)); mbox.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.k === mode));
    host.querySelector('#f-d0v').textContent = d0.toFixed(2); host.querySelector('#f-nv').textContent = n; host.querySelector('#f-nwrap').style.opacity = type === 'butter' ? 1 : .35; host.querySelector('#f-n').disabled = type !== 'butter';
    // 2D
    const N = 161, cv = host.querySelector('#f-2d'), ctx = cvs(cv, 360, 360); const id = ctx.createImageData(N, N);
    for (let iy = 0; iy < N; iy++) for (let ix = 0; ix < N; ix++) { const u = -1 + 2 * (ix + .5) / N, v = -1 + 2 * (iy + .5) / N; const h = H(Math.sqrt(u * u + v * v)); const c = heat(h); const o = (iy * N + ix) * 4; id.data[o] = c[0]; id.data[o + 1] = c[1]; id.data[o + 2] = c[2]; id.data[o + 3] = 255; }
    const tmp = document.createElement('canvas'); tmp.width = N; tmp.height = N; tmp.getContext('2d').putImageData(id, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(tmp, 0, 0, 360, 360);
    // 中心标记和 D0 圆
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(180, 180, d0 * 180, 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(180, 180, 2.6, 0, 7); ctx.fill(); ctx.font = '11px "Segoe UI",sans-serif'; ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.textAlign = 'left'; ctx.fillText('D₀ 等值圆', 10, 18);
    // 1D
    const W = 360, H1 = 270, cv1 = host.querySelector('#f-1d'), c1 = cvs(cv1, W, H1); c1.fillStyle = '#f5f8f7'; c1.fillRect(0, 0, W, H1);
    const pl = 42, pr = 16, pt = 20, pb = 38, iw = W - pl - pr, ih = H1 - pt - pb, dmax = 1.15;
    c1.strokeStyle = '#d5e2de'; c1.lineWidth = 1; for (let g = 0; g <= 4; g++) { const yy = pt + ih * g / 4; c1.beginPath(); c1.moveTo(pl, yy); c1.lineTo(W - pr, yy); c1.stroke(); c1.fillStyle = '#7d909e'; c1.font = '10.5px "Segoe UI",sans-serif'; c1.textAlign = 'right'; c1.fillText(String(1 - g / 4), pl - 6, yy + 4); }
    c1.strokeStyle = '#aebfca'; c1.beginPath(); c1.moveTo(pl, pt); c1.lineTo(pl, pt + ih); c1.lineTo(W - pr, pt + ih); c1.stroke();
    // D0 line
    const xd0 = pl + iw * d0 / dmax; c1.save(); c1.setLineDash([5, 4]); c1.strokeStyle = 'rgba(223,95,18,.7)'; c1.beginPath(); c1.moveTo(xd0, pt); c1.lineTo(xd0, pt + ih); c1.stroke(); c1.restore(); c1.fillStyle = '#b74b0e'; c1.font = '11px "Segoe UI",sans-serif'; c1.textAlign = 'center'; c1.fillText('D₀=' + d0.toFixed(2), xd0, pt - 6);
    c1.strokeStyle = '#df5f12'; c1.lineWidth = 2.6; c1.beginPath(); for (let i = 0; i <= 240; i++) { const d = dmax * i / 240, x = pl + iw * d / dmax, y = pt + ih * (1 - H(d)); i ? c1.lineTo(x, y) : c1.moveTo(x, y); } c1.stroke();
    c1.fillStyle = '#63798b'; c1.font = '11px "Segoe UI",sans-serif'; c1.textAlign = 'center'; for (let g = 0; g <= 4; g++) c1.fillText(fmt(dmax * g / 4, 2), pl + iw * g / 4, H1 - 20); c1.fillText('D(u,v)（归一化频率距离）', pl + iw / 2, H1 - 4);
    host.querySelector('#f-read').innerHTML = `<div class="ro"><small>H(0) 低频中心</small><b>${fmt(H(0), 3)}</b></div><div class="ro hot"><small>H(D₀) 截止处</small><b>${fmt(H(d0), 3)}</b></div><div class="ro"><small>H(1.0) 高频外围</small><b>${fmt(H(1), 3)}</b></div>`;
    const tn = { ideal: '理想', butter: '巴特沃斯', gauss: '高斯' }[type];
    let note = type === 'ideal' ? '理想滤波器在 D₀ 处从 1 突变到 0（或反过来），过渡最尖锐；资料指出过渡越尖锐，振铃效应越值得注意。' : (type === 'butter' ? '巴特沃斯滤波器在 D=D₀ 时 H=0.5（无论 n 取多少）；n 越大，曲线在 D₀ 附近越陡，n 越小平滑。' : '高斯滤波器过渡最平缓，曲线呈钟形（低通）或反向钟形（高通）。');
    if (mode === 'high') note += ' 当前为高通：阻止中心低频、通过外围高频；截止处 H(D₀) 与低通互补。'; else note += ' 当前为低通：保留中心低频、抑制外围高频，去噪的同时会平滑边缘。';
    host.querySelector('#f-note').innerHTML = `<b>当前：${tn}${mode === 'low' ? '低通' : '高通'}。</b>${note}<div class="src">公式：复习.pdf p.394–411｜汇编 P.333–350；热图与剖面由公式实时计算。</div>`;
  }
  tbox.onclick = e => { const b = e.target.closest('button'); if (b) { type = b.dataset.k; render(); } }; mbox.onclick = e => { const b = e.target.closest('button'); if (b) { mode = b.dataset.k; render(); } };
  host.querySelector('#f-d0').oninput = e => { d0 = +e.target.value; render(); }; host.querySelector('#f-n').oninput = e => { n = +e.target.value; render(); };
  render();
};

/* ==================== 07 Otsu 阈值搜索 ==================== */
LAB_RENDERERS.otsu = function (host) {
  host.innerHTML = `<div class="lab-intro"><div><h2>Otsu 阈值搜索：让类间方差最大</h2><p>${LABS[6].desc} 公式：G = p₁(μ₁−μ)² + p₂(μ₂−μ)²，其中 1 为目标（f≥T），2 为背景（f&lt;T）。</p><div class="src">${LABS[6].src}</div></div></div>
  <div class="lab-controls">
    <div class="ctrl" style="flex:1;min-width:220px"><label>阈值 T：<output id="o-tv"></output></label><div class="range"><input type="range" id="o-t" min="1" max="254" step="1" value="96"></div></div>
    <button class="btn primary sm" id="o-best">跳到 Otsu 最优阈值</button>
  </div>
  <div class="lab-stage">
    <div class="lab-panel"><div class="lp-head"><h4>分割预览</h4><span class="tag" id="o-tag"></span></div><canvas id="o-img"></canvas><div class="lp-note">白色 = 目标（f≥T），深色 = 背景（f&lt;T）。演示图为合成双峰影像，非课件原图。</div></div>
    <div class="lab-panel"><div class="lp-head"><h4>直方图与类间方差 G(T)</h4><span class="tag">橙色：G 曲线 · 绿色虚线：最优 T</span></div><canvas id="o-chart"></canvas></div>
    <div class="lab-panel wide"><div class="readouts" id="o-read"></div><div class="lp-note" id="o-note" style="margin-top:8px"></div></div>
  </div>
  <div class="lab-explain"><b>为什么不是“波谷”？</b>直方图波谷法凭人眼找谷底（资料示例为 149）；Otsu 法有明确目标函数——让两类均值离整体均值越远越好，即 G 最大，资料算例最优阈值为 139。<div class="src">阈值公式与算例：第10章 …提取.pdf p.7–8、p.14–15｜汇编 P.393–394、P.400–401；本页直方图与分割图为程序合成演示数据。</div></div>`;
  // 合成双峰数据
  let seed = 20261215; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const W = 84, H = 44, img = new Uint8Array(W * H), counts = new Array(256).fill(0);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const target = ((x > 30 && x < 58 && y > 13 && y < 32) || (x > 62 && x < 76 && y > 8 && y < 21) || (x > 8 && x < 24 && y > 25 && y < 37));
    const noise = (rnd() + rnd() + rnd() + rnd() - 2) * 16;
    const v = clamp(Math.round((target ? 178 : 76) + noise + (target ? 0 : (x - W / 2) * 0.22)), 0, 255);
    img[y * W + x] = v; counts[v]++;
  }
  const N = W * H, meanAll = counts.reduce((s, c, v) => s + c * v, 0) / N;
  const G = new Float64Array(256); let bestT = 1, bestG = -1;
  for (let T = 1; T <= 254; T++) {
    let n1 = 0, s1 = 0, n0 = 0, s0 = 0;
    for (let v = T; v <= 255; v++) { n1 += counts[v]; s1 += counts[v] * v; }
    for (let v = 0; v < T; v++) { n0 += counts[v]; s0 += counts[v] * v; }
    const p1 = n1 / N, p0 = n0 / N, m1 = n1 ? s1 / n1 : 0, m0 = n0 ? s0 / n0 : 0;
    G[T] = p1 * (m1 - meanAll) ** 2 + p0 * (m0 - meanAll) ** 2; if (G[T] > bestG) { bestG = G[T]; bestT = T; }
  }
  const tIn = host.querySelector('#o-t'), Gmax = Math.max(...G);
  function stats(T) {
    let n1 = 0, s1 = 0, n0 = 0, s0 = 0; for (let v = T; v <= 255; v++) { n1 += counts[v]; s1 += counts[v] * v; } for (let v = 0; v < T; v++) { n0 += counts[v]; s0 += counts[v] * v; }
    const p1 = n1 / N, p0 = n0 / N, m1 = n1 ? s1 / n1 : 0, m0 = n0 ? s0 / n0 : 0; return { n1, n0, p1, p0, m1, m0, g: p1 * (m1 - meanAll) ** 2 + p0 * (m0 - meanAll) ** 2 };
  }
  function render() {
    const T = +tIn.value, st = stats(T); host.querySelector('#o-tv').textContent = T + (T === bestT ? '（Otsu 最优）' : '');
    const cv = host.querySelector('#o-img'), ctx = cvs(cv, 420, 220); const seg = new Float32Array(W * H); for (let i = 0; i < W * H; i++) seg[i] = img[i] >= T ? 250 : 28; paintGray(ctx, seg, W, H, 0, 0, 420, 220);
    // 图例小字
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.font = '11px "Segoe UI",sans-serif'; ctx.textAlign = 'left'; ctx.fillText(`T = ${T}`, 9, 18);
    host.querySelector('#o-tag').textContent = `N=${N} 像元`;
    // 图表
    const CW = 520, CH = 300, c1 = cvs(host.querySelector('#o-chart'), CW, CH); c1.fillStyle = '#f5f8f7'; c1.fillRect(0, 0, CW, CH);
    const pl = 44, pr = 44, pt = 22, pb = 38, iw = CW - pl - pr, ih = CH - pt - pb; const hmax = Math.max(...counts);
    c1.strokeStyle = '#d5e2de'; c1.lineWidth = 1; for (let g = 0; g <= 4; g++) { const yy = pt + ih * g / 4; c1.beginPath(); c1.moveTo(pl, yy); c1.lineTo(CW - pr, yy); c1.stroke(); }
    for (let v = 0; v < 256; v++) { const bh = ih * counts[v] / hmax; c1.fillStyle = 'rgba(47,179,173,.34)'; c1.fillRect(pl + v * iw / 256, pt + ih - bh, iw / 256 + .45, bh); }
    // G curve
    c1.strokeStyle = '#df5f12'; c1.lineWidth = 2.4; c1.beginPath(); for (let v = 1; v <= 254; v++) { const x = pl + iw * v / 255, y = pt + ih * (1 - G[v] / Gmax); v === 1 ? c1.moveTo(x, y) : c1.lineTo(x, y); } c1.stroke();
    // bestT and current T
    const xb = pl + iw * bestT / 255; c1.save(); c1.setLineDash([5, 4]); c1.strokeStyle = '#16855f'; c1.lineWidth = 1.8; c1.beginPath(); c1.moveTo(xb, pt); c1.lineTo(xb, pt + ih); c1.stroke(); c1.restore();
    const xt = pl + iw * T / 255; c1.strokeStyle = '#b3401b'; c1.lineWidth = 2; c1.beginPath(); c1.moveTo(xt, pt); c1.lineTo(xt, pt + ih); c1.stroke(); c1.fillStyle = '#b3401b'; c1.beginPath(); c1.arc(xt, pt + ih * (1 - G[T] / Gmax), 4.2, 0, 7); c1.fill();
    c1.fillStyle = '#5d7486'; c1.font = '11px "Segoe UI",sans-serif'; c1.textAlign = 'center'; for (let g = 0; g <= 5; g++) c1.fillText(String(Math.round(g * 255 / 5)), pl + iw * g / 5, CH - 18);
    c1.fillText('灰度值 T', pl + iw / 2, CH - 3); c1.textAlign = 'left'; c1.fillStyle = '#e36414'; c1.fillText('G(T)', 5, pt + 10); c1.fillStyle = '#1b8f90'; c1.fillText('频数', 5, pt + 25);
    c1.textAlign = 'right'; c1.fillStyle = '#667d8e'; c1.fillText('最优 T=' + bestT, CW - 6, pt + 11);
    host.querySelector('#o-read').innerHTML = `<div class="ro hot"><small>阈值 T</small><b>${T}</b></div><div class="ro"><small>p₁ 目标（f≥T）</small><b>${fmt(st.p1, 3)}</b></div><div class="ro"><small>p₂ 背景（f&lt;T）</small><b>${fmt(st.p0, 3)}</b></div><div class="ro"><small>μ₁ 目标均值</small><b>${fmt(st.m1, 1)}</b></div><div class="ro"><small>μ₂ 背景均值</small><b>${fmt(st.m0, 1)}</b></div><div class="ro hot"><small>类间方差 G</small><b>${fmt(st.g, 1)}</b></div><div class="ro good"><small>最优 T / Gmax</small><b>${bestT} / ${fmt(bestG, 1)}</b></div>`;
    host.querySelector('#o-note').innerHTML = `整幅图像灰度均值 μ = <b>${fmt(meanAll, 2)}</b>。当前 T=${T} 时 G=${fmt(st.g, 1)}，与最大值 ${fmt(bestG, 1)} 相差 ${fmt(bestG - st.g, 1)}。${T === bestT ? ' 当前正好在 G 的峰值上，即 Otsu 最优阈值。' : ' 点击上方按钮可跳到最优阈值。'}`;
  }
  tIn.oninput = render; host.querySelector('#o-best').onclick = () => { tIn.value = bestT; render(); }; render();
};

/* ==================== 08 形态学沙盘 ==================== */
LAB_RENDERERS.morph = function (host) {
  host.innerHTML = `<div class="lab-intro"><div><h2>形态学沙盘：腐蚀、膨胀、开、闭</h2><p>${LABS[7].desc}</p><div class="src">${LABS[7].src}</div></div></div>
  <div class="lab-controls">
    <div class="ctrl"><span class="clab">运算</span><div class="seg" id="s-op"></div></div>
    <div class="ctrl"><span class="clab">结构元素 B（原点在中心）</span><div class="seg" id="s-se"></div></div>
    <button class="btn ghost sm" id="s-reset">重置目标</button>
  </div>
  <div class="lab-stage">
    <div class="lab-panel"><div class="lp-head"><h4>输入 A（9×9，点击格子切换 0/1）</h4><span class="tag">深色 = 1</span></div><div class="pxgrid" id="s-in" style="grid-template-columns:repeat(9,1fr);max-width:380px"></div></div>
    <div class="lab-panel"><div class="lp-head"><h4>输出（B 作用后的结果）</h4><span class="tag">橙框 = 发生变化的格子</span></div><div class="pxgrid" id="s-out" style="grid-template-columns:repeat(9,1fr);max-width:380px"></div></div>
    <div class="lab-panel wide"><div class="readouts" id="s-read"></div><div class="lp-note" id="s-note" style="margin-top:8px"></div></div>
  </div>
  <div class="lab-explain"><b>结构元素：</b>十字 = 原点与上下左右 4 邻域，共 5 个 1；方形 = 3×3 全 1，共 9 个 1。<b>边界外按背景 0 处理</b>（演示约定）：腐蚀要求结构元素覆盖处全为 1；膨胀只要有至少一个 1 就输出 1。<div class="src">定义：第10章 …提取.pdf p.23–30｜汇编 P.408–415；网格为演示数据。</div></div>`;
  const W = 9, init = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 0, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  const SE = { cross: [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]], square: [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 0], [0, 1], [1, -1], [1, 0], [1, 1]] };
  const OP = { erode: '腐蚀 A⊖B', dilate: '膨胀 A⊕B', open: '开运算 (A⊖B)⊕B', close: '闭运算 (A⊕B)⊖B' };
  let grid = init.slice(), op = 'erode', se = 'cross';
  const ob = host.querySelector('#s-op'), sb = host.querySelector('#s-se'); ob.innerHTML = Object.entries(OP).map(([k, v]) => `<button data-k="${k}">${v.split(' ')[0]}</button>`).join(''); sb.innerHTML = `<button data-k="cross">十字（5 格）</button><button data-k="square">方形（9 格）</button>`;
  const at = (g, r, c) => (r < 0 || c < 0 || r >= W || c >= W) ? 0 : g[r * W + c];
  const erode = g => g.map((_, i) => { const r = Math.floor(i / W), c = i % W; return SE[se].every(([dr, dc]) => at(g, r + dr, c + dc) === 1) ? 1 : 0; });
  const dilate = g => g.map((_, i) => { const r = Math.floor(i / W), c = i % W; return SE[se].some(([dr, dc]) => at(g, r + dr, c + dc) === 1) ? 1 : 0; });
  function render() {
    ob.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.k === op)); sb.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.k === se));
    let out; if (op === 'erode') out = erode(grid); else if (op === 'dilate') out = dilate(grid); else if (op === 'open') out = dilate(erode(grid)); else out = erode(dilate(grid));
    const inBox = host.querySelector('#s-in'), outBox = host.querySelector('#s-out');
    inBox.innerHTML = grid.map((v, i) => `<button class="pxcell" data-i="${i}" style="background:${v ? '#0d3a50' : '#edf2f0'};color:${v ? '#fff' : '#8ea0ac'};font-size:12px">${v}</button>`).join('');
    outBox.innerHTML = out.map((v, i) => { const ch = v !== grid[i]; return `<div class="pxcell" style="background:${v ? '#0e8585' : '#edf2f0'};color:${v ? '#fff' : '#8ea0ac'};cursor:default;font-size:12px;${ch ? 'box-shadow:inset 0 0 0 2px #df5f12' : ''}">${v}</div>`; }).join('');
    const b = grid.reduce((a, v) => a + v, 0), a = out.reduce((x, v) => x + v, 0); const add = out.filter((v, i) => v === 1 && grid[i] === 0).length, rem = out.filter((v, i) => v === 0 && grid[i] === 1).length;
    host.querySelector('#s-read').innerHTML = `<div class="ro"><small>运算</small><b style="font-size:13.5px">${OP[op]}</b></div><div class="ro"><small>输入目标像元数</small><b>${b}</b></div><div class="ro"><small>输出目标像元数</small><b>${a}</b></div><div class="ro good"><small>新增 1（0→1）</small><b>+${add}</b></div><div class="ro bad"><small>消失 1（1→0）</small><b>−${rem}</b></div>`;
    const tips = { erode: '腐蚀让边界向内收缩，细小的突出、孤立小块容易消失，内部小空洞会变大。', dilate: '膨胀让边界向外扩张，内部小空洞容易被填上，小碎块也会变大。', open: '开运算 = 先腐蚀再膨胀：细长的“小尾巴”和孤立碎块会被去掉，大的主体基本保留。', close: '闭运算 = 先膨胀再腐蚀：主体内部的小空洞会被补上，物体的整体轮廓基本保留。' };
    host.querySelector('#s-note').innerHTML = `<b>${tips[op]}</b> 当前结构元素：${se === 'cross' ? '十字（5 格）' : '方形 3×3（9 格）'}。试试切换开/闭运算，观察中间空洞与细线、孤立块的变化。`;
  }
  host.querySelector('#s-in').onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; grid[i] = grid[i] ? 0 : 1; render(); };
  ob.onclick = e => { const b = e.target.closest('button'); if (b) { op = b.dataset.k; render(); } }; sb.onclick = e => { const b = e.target.closest('button'); if (b) { se = b.dataset.k; render(); } };
  host.querySelector('#s-reset').onclick = () => { grid = init.slice(); op = 'erode'; se = 'cross'; render(); };
  render();
};

/* ==================== 09 卷积输出尺寸计算器 ==================== */
LAB_RENDERERS.convcalc = function (host) {
  host.innerHTML = `<div class="lab-intro"><div><h2>卷积输出尺寸计算器</h2><p>${LABS[8].desc} 公式来自汇编 P.541：n<sub>out</sub> = ⌊(n<sub>in</sub> + 2p − f) / s + 1⌋。</p><div class="src">${LABS[8].src}</div></div></div>
  <div class="lab-controls">
    <div class="ctrl" style="min-width:180px"><label>输入尺寸 n_in：<output id="cc-ninv"></output></label><div class="range"><input type="range" id="cc-nin" min="8" max="64" step="1" value="32"></div></div>
    <div class="ctrl"><span class="clab">卷积核 f</span><div class="seg" id="cc-f"></div></div>
    <div class="ctrl" style="min-width:150px"><label>单侧填充 p：<output id="cc-pv"></output></label><div class="range"><input type="range" id="cc-p" min="0" max="4" step="1" value="1"></div></div>
    <div class="ctrl"><span class="clab">步长 s</span><div class="seg" id="cc-s"></div></div>
  </div>
  <div class="lab-stage">
    <div class="lab-panel"><div class="lp-head"><h4>代入公式</h4><span class="tag">⌊·⌋ 向下取整</span></div><div class="m" id="cc-math" style="font-size:20px"></div><div class="readouts" id="cc-read"></div></div>
    <div class="lab-panel"><div class="lp-head"><h4>尺寸变化示意</h4><span class="tag">方格示意，不按真实比例</span></div><canvas id="cc-canvas"></canvas></div>
  </div>
  <div class="lab-explain" id="cc-note"></div>`;
  let nin = 32, f = 3, p = 1, s = 2; const fbox = host.querySelector('#cc-f'), sbox = host.querySelector('#cc-s');
  fbox.innerHTML = [1, 3, 5, 7].map(v => `<button data-v="${v}">${v}×${v}</button>`).join(''); sbox.innerHTML = [1, 2, 3, 4].map(v => `<button data-v="${v}">${v}</button>`).join('');
  function render() {
    fbox.querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.v === f)); sbox.querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.v === s));
    host.querySelector('#cc-ninv').textContent = nin; host.querySelector('#cc-pv').textContent = p;
    const num = nin + 2 * p - f, raw = num / s + 1, nout = Math.floor(raw + 1e-12);
    host.querySelector('#cc-math').innerHTML = `<span class="mrow">n<sub>out</sub> = ⌊ ${fr(nin + ' + 2×' + p + ' − ' + f, s)} + 1 ⌋</span><span class="mrow">= ⌊ ${fr(num, s)} + 1 ⌋ = ⌊ ${fmt(raw, 2)} ⌋ = <b style="color:#df5f12;font-style:normal">${nout}</b></span>`;
    host.querySelector('#cc-read').innerHTML = `<div class="ro hot"><small>输出尺寸</small><b>${nout} × ${nout}</b></div><div class="ro"><small>有效覆盖长度</small><b>${num}</b></div><div class="ro"><small>取整前</small><b>${fmt(raw, 3)}</b></div><div class="ro"><small>边长变化</small><b>${nout - nin > 0 ? '+' : ''}${nout - nin}</b></div>`;
    const cv = host.querySelector('#cc-canvas'), W = 520, H = 280, ctx = cvs(cv, W, H); ctx.fillStyle = '#f5f8f7'; ctx.fillRect(0, 0, W, H);
    const drawMap = (x0, y0, size, cells, fill, stroke, label) => { const cs = size / cells; ctx.fillStyle = fill; ctx.fillRect(x0, y0, size, size); ctx.strokeStyle = stroke; ctx.lineWidth = cs > 5 ? 1 : .5; for (let i = 0; i <= cells; i++) { const x = x0 + i * cs; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 + size); ctx.stroke(); const y = y0 + i * cs; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + size, y); ctx.stroke(); } ctx.strokeStyle = '#0d2238'; ctx.lineWidth = 1.6; ctx.strokeRect(x0, y0, size, size); ctx.fillStyle = '#173c52'; ctx.font = '600 12px "Segoe UI",sans-serif'; ctx.textAlign = 'center'; ctx.fillText(label, x0 + size / 2, y0 + size + 20); };
    const maxSide = Math.min(200, 420 * .46), sin = 190, sout = Math.max(10, Math.round(sin * nout / nin)); const xin = 52, xout = 330, yin = (H - sin) / 2 - 10, yout = (H - sout) / 2 - 10;
    drawMap(xin, yin, sin, nin, '#e9f3f1', '#b8d2cc', `输入 ${nin}×${nin}`); drawMap(xout, yout, sout, nout, '#fff0e2', '#e7b58e', `输出 ${nout}×${nout}`);
    // 箭头
    ctx.strokeStyle = '#738b9d'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(262, H / 2 - 10); ctx.lineTo(298, H / 2 - 10); ctx.stroke(); ctx.beginPath(); ctx.moveTo(292, H / 2 - 17); ctx.lineTo(300, H / 2 - 10); ctx.lineTo(292, H / 2 - 3); ctx.stroke();
    ctx.fillStyle = '#63798b'; ctx.font = '11.5px "Segoe UI",sans-serif'; ctx.textAlign = 'center'; ctx.fillText(`f=${f}, p=${p}, s=${s}`, 282, H / 2 - 26);
    const exact = Math.abs(raw - Math.round(raw)) < 1e-9;
    host.querySelector('#cc-note').innerHTML = `<b>为什么向下取整？</b>卷积核必须完整落在输入（含填充）范围内，最后不足一个步长的位置不能算一个完整输出。当前 (n_in+2p−f)/s+1 = ${fmt(raw, 3)}，${exact ? '恰好是整数，没有浪费。' : '不是整数，向下取整后为 ' + nout + '；余下的 ' + fmt((raw - nout) * s, 1) + ' 个位置不足以再滑动出一个完整窗口。'}<div class="src">公式与取整：13-2 卷积神经网络基础.pdf p.12｜汇编 P.541；示意为演示图形。</div>`;
  }
  host.querySelector('#cc-nin').oninput = e => { nin = +e.target.value; render(); }; host.querySelector('#cc-p').oninput = e => { p = +e.target.value; render(); };
  fbox.onclick = e => { const b = e.target.closest('button'); if (b) { f = +b.dataset.v; render(); } }; sbox.onclick = e => { const b = e.target.closest('button'); if (b) { s = +b.dataset.v; render(); } };
  render();
};

/* ==================== 10 感受野逐层动画与计算器 ==================== */
LAB_RENDERERS.rf = function (host) {
  const DISTILL = 'https://distill.pub/2019/computing-receptive-fields/';
  const PRESETS = {
    three: { name: '三层 3×3', layers: [{ k: 3, s: 1, d: 1, p: 1 }, { k: 3, s: 1, d: 1, p: 1 }, { k: 3, s: 1, d: 1, p: 1 }] },
    five: { name: '五层 3×3', layers: [{ k: 3, s: 1, d: 1, p: 1 }, { k: 3, s: 1, d: 1, p: 1 }, { k: 3, s: 1, d: 1, p: 1 }, { k: 3, s: 1, d: 1, p: 1 }, { k: 3, s: 1, d: 1, p: 1 }] },
    front: { name: 's=2 放第 1 层', layers: [{ k: 3, s: 2, d: 1, p: 1 }, { k: 3, s: 1, d: 1, p: 1 }, { k: 3, s: 1, d: 1, p: 1 }] },
    back: { name: 's=2 放最后层', layers: [{ k: 3, s: 1, d: 1, p: 1 }, { k: 3, s: 1, d: 1, p: 1 }, { k: 3, s: 2, d: 1, p: 1 }] },
    dilated: { name: '三层空洞 d=2', layers: [{ k: 3, s: 1, d: 2, p: 2 }, { k: 3, s: 1, d: 2, p: 2 }, { k: 3, s: 1, d: 2, p: 2 }] }
  };
  host.innerHTML = `<div class="lab-intro"><div><h2>感受野逐层动画与计算器</h2><p>一个输出单元到底“看到”输入图像的哪一块？点击播放，看感受野怎样一层一层扩大；改 k、s、d、p 或层数，表格会同步给出 r<sub>l</sub>、累计步长 J<sub>l</sub> 与输出尺寸。</p><div class="src">${LABS.find(l => l.id === 'rf').src}</div></div></div>
  <div class="lab-controls">
    <div class="ctrl" style="flex:1;min-width:280px"><span class="clab">预设网络</span><div class="seg" id="rf-presets"></div></div>
    <div class="ctrl" style="min-width:170px"><label>输入尺寸 n<sub>in</sub>：<output id="rf-nv">32</output></label><div class="range"><input type="range" id="rf-n" min="16" max="64" step="2" value="32"></div></div>
  </div>
  <div class="demo-tip">${icon('bulb')} 重点：普通 3×3 每加一层只多 2；把步长放在靠前的层，会放大后面各层的增量；空洞卷积不增加参数，却把等效核从 k 扩大到 d(k−1)+1。</div>
  <div class="lab-stage">
    <div class="lab-panel">
      <div class="lp-head"><h4>感受野扩张动画</h4><span class="tag" id="rf-animtag">第 0 / L 层</span></div>
      <canvas id="rf-canvas"></canvas>
      <div class="lab-playbar"><button class="btn primary sm" id="rf-play">▶ 播放动画</button><button class="btn ghost sm" id="rf-prev">← 上一层</button><button class="btn ghost sm" id="rf-next">下一层 →</button><button class="btn ghost sm" id="rf-reset">${icon('reset')} 重置</button></div>
    </div>
    <div class="lab-panel">
      <div class="lp-head"><h4>当前层读数与代入</h4><span class="tag">逐层递推（补充）</span></div>
      <div class="m" id="rf-live" style="font-size:17px"></div>
      <div class="readouts" id="rf-read"></div>
      <div class="lp-note" id="rf-layer-note"></div>
    </div>
    <div class="lab-panel wide">
      <div class="lp-head"><h4>逐层计算表（点击任一行跳到该层）</h4><span class="tag">r<sub>l</sub> = r<sub>l−1</sub> + d<sub>l</sub>(k<sub>l</sub>−1)·J<sub>l−1</sub>　·　J<sub>l</sub> = J<sub>l−1</sub>·s<sub>l</sub></span></div>
      <div class="tablewrap"><table class="minitable rf-table" id="rf-table"></table></div>
      <div class="lp-note" id="rf-check"></div>
    </div>
    <div class="lab-panel wide">
      <div class="lp-head"><h4>层编辑器（1–5 层）</h4><button class="btn ghost sm" id="rf-add">+ 添加一层</button></div>
      <div class="layeredit" id="rf-layers"></div>
      <div class="lp-note">k = 卷积核边长（1/3/5/7），s = 步长（1/2/3），d = 空洞率（1 即普通卷积），p = 单侧填充（0–3）。修改任一项会立即重算并重置动画；输入尺寸较小时，若某层输出尺寸不足则标为“无效”。</div>
    </div>
  </div>
  <div class="lab-explain"><b>为什么感受野会逐层变大？</b>第 l 层的一个输出单元由上一层一个 k<sub>l</sub>×k<sub>l</sub> 邻域算出；上一层每个单元本身又覆盖 r<sub>l−1</sub> 的区域。相邻两个卷积核位置在输入上相隔 J<sub>l−1</sub>=s<sub>1</sub>…s<sub>l−1</sub> 个像素，所以本层把 r 增加 (k<sub>eff,l</sub>−1)·J<sub>l−1</sub>。<b>资料边界：</b>课程资料 P.541 只给定性结论（越深层、步长越大，感受野越大）与单层输出尺寸公式，没有给多层递推/闭式；本实验的递推式、闭式与空洞等效核补充自 <a href="${DISTILL}" target="_blank" rel="noopener noreferrer">Araujo, Norris & Sim (2019), <i>Computing Receptive Fields of Convolutional Neural Networks</i>, Distill（CC BY 4.0）</a>。padding 只影响输出尺寸，不影响感受野大小。<div class="src">课程依据：13-2 卷积神经网络基础.pdf p.5–15｜汇编 P.534–544　｜　补充来源：Distill, DOI: 10.23915/distill.00021</div></div>`;

  const state = { preset: 'three', n: 32, layers: PRESETS.three.layers.map(x => ({ ...x })) };
  let rows = [];
  const anim = { layer: 0, progress: 1, playing: false, last: 0 };
  const $h = id => host.querySelector('#' + id);
  const segPresets = $h('rf-presets');
  segPresets.innerHTML = Object.entries(PRESETS).map(([k, p]) => `<button data-p="${k}">${p.name}</button>`).join('') + `<button data-p="custom">自定义</button>`;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

  function compute() {
    let r = 1, J = 1, n = state.n, ok = true; const out = [];
    state.layers.forEach((L, idx) => {
      const keff = L.d * (L.k - 1) + 1, nin = n, num = nin + 2 * L.p - keff;
      let nout = 0, valid = true;
      if (num < 0) { valid = false; nout = 0; } else { nout = Math.floor(num / L.s) + 1; if (nout <= 0) { valid = false; nout = 0; } }
      const rPrev = r, jPrev = J;
      r = r + (keff - 1) * J; J = J * L.s;
      out.push({ idx: idx + 1, ...L, keff, nin, nout, valid, rPrev, jPrev, r, J });
      n = valid ? nout : 0; if (!valid) ok = false;
    });
    return { rows: out, ok, nout: n, rf: r, jump: J };
  }

  function drawCanvas() {
    const cv = $h('rf-canvas'); if (!cv) return;
    const W = 640, H = 480, ctx = cvs(cv, W, H), N = state.n, L = rows.length, layer = anim.layer, prog = clamp(anim.progress, 0, 1);
    ctx.fillStyle = '#f5f8f7'; ctx.fillRect(0, 0, W, H);
    const prevR = layer > 1 ? rows[layer - 2].r : 1, targetR = layer > 0 ? rows[layer - 1].r : 1;
    const rDraw = layer > 0 ? prevR + (targetR - prevR) * ease(prog) : 1;
    const cx = N / 2, cy = N / 2;
    const cell = Math.min((W - 36) / N, (H - 108) / N), grid = cell * N, gx = (W - grid) / 2, gy = 48 + (H - 86 - grid) / 2;
    const inside = (i, R) => { const lo = cx - R / 2, hi = cx + R / 2; return (i + 0.5) >= lo - 1e-9 && (i + 0.5) < hi - 1e-9; };
    // 网格
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const inNew = inside(x, rDraw) && inside(y, rDraw), inPrev = layer > 0 && inside(x, prevR) && inside(y, prevR);
      if (inNew && inPrev) ctx.fillStyle = 'rgba(47,179,173,.55)';
      else if (inNew) ctx.fillStyle = 'rgba(223,95,18,.72)';
      else ctx.fillStyle = '#eef4f2';
      ctx.fillRect(gx + x * cell, gy + y * cell, Math.ceil(cell), Math.ceil(cell));
    }
    // 网格线
    ctx.strokeStyle = N <= 40 ? 'rgba(89,118,128,.28)' : 'rgba(89,118,128,.15)'; ctx.lineWidth = 1;
    for (let i = 0; i <= N; i++) { const xx = gx + i * cell, yy = gy + i * cell; ctx.beginPath(); ctx.moveTo(xx, gy); ctx.lineTo(xx, gy + grid); ctx.stroke(); ctx.beginPath(); ctx.moveTo(gx, yy); ctx.lineTo(gx + grid, yy); ctx.stroke(); }
    ctx.strokeStyle = '#0d2238'; ctx.lineWidth = 1.4; ctx.strokeRect(gx, gy, grid, grid);
    // 中心标记：放在当前高亮区域的正中（偶数边长 RF 会偏移半格，符合取整后的实际覆盖）
    const rangeFor = R => { let mn = null, mx = null; for (let i = 0; i < N; i++) if (inside(i, R)) { if (mn === null) mn = i; mx = i; } return mn === null ? [cx, cx] : [mn, mx]; };
    const xr = rangeFor(rDraw), yr = rangeFor(rDraw); const ccx = gx + (xr[0] + xr[1] + 1) / 2 * cell, ccy = gy + (yr[0] + yr[1] + 1) / 2 * cell;
    ctx.strokeStyle = '#0d2238'; ctx.lineWidth = Math.max(1.2, cell * .08); ctx.beginPath(); ctx.arc(ccx, ccy, Math.max(2.6, cell * .22), 0, 7); ctx.stroke();
    ctx.fillStyle = '#0d2238'; ctx.beginPath(); ctx.arc(ccx, ccy, Math.max(1.4, cell * .09), 0, 7); ctx.fill();
    // 顶部文字
    ctx.textAlign = 'left'; ctx.fillStyle = '#173c52'; ctx.font = '600 13px "Segoe UI","Microsoft YaHei",sans-serif'; ctx.fillText(`输入 ${N}×${N} 网格 · 第 ${layer} / ${L} 层输出单元的感受野`, 16, 22);
    ctx.textAlign = 'right'; ctx.fillStyle = '#df5f12'; ctx.font = '700 16px "Cascadia Mono",Consolas,monospace'; ctx.fillText(`RF = ${rDraw.toFixed(2)} × ${rDraw.toFixed(2)}`, W - 16, 23);
    // 底部图例
    const ly = H - 24; ctx.textAlign = 'left'; ctx.font = '12px "Segoe UI","Microsoft YaHei",sans-serif';
    ctx.fillStyle = 'rgba(47,179,173,.75)'; ctx.fillRect(18, ly - 10, 12, 12); ctx.fillStyle = '#516a7d'; ctx.fillText(layer > 0 ? '上一层已有的感受野' : '输入层：1 个像元', 36, ly);
    ctx.fillStyle = 'rgba(223,95,18,.8)'; ctx.fillRect(190, ly - 10, 12, 12); ctx.fillStyle = '#516a7d'; ctx.fillText(layer > 0 ? '本层新增覆盖' : '等待第 1 层', 208, ly);
    ctx.textAlign = 'right'; ctx.fillStyle = '#5f7486'; ctx.fillText(layer > 0 ? `J_${layer - 1} = ${rows[layer - 1] ? rows[layer - 1].jPrev : 1} → J_${layer} = ${rows[layer - 1] ? rows[layer - 1].J : 1}` : 'r₀ = 1，J₀ = 1', W - 16, ly);
    if (layer > 0 && targetR > N) { ctx.textAlign = 'center'; ctx.fillStyle = '#b3401b'; ctx.font = '600 12px "Segoe UI","Microsoft YaHei",sans-serif'; ctx.fillText(`理论 RF = ${targetR} 已超过输入边长 ${N}，实际只能覆盖整幅输入`, W / 2, H - 42); }
    else if (layer > 0 && rows[layer - 1] && rows[layer - 1].d > 1) { ctx.textAlign = 'center'; ctx.fillStyle = '#94652f'; ctx.font = '12px "Segoe UI","Microsoft YaHei",sans-serif'; ctx.fillText(`本层空洞率 d=${rows[layer - 1].d}：外框表示感受野跨度，单层采样点之间有空隙`, W / 2, H - 42); }
  }

  function syncLayerUI() {
    const L = rows.length, layer = clamp(anim.layer, 0, L), cur = layer > 0 ? rows[layer - 1] : null;
    $h('rf-animtag').textContent = `第 ${layer} / ${L} 层`;
    $h('rf-play').innerHTML = anim.playing ? '⏸ 暂停动画' : (layer >= L ? '▶ 再播一次' : '▶ 播放动画');
    // 当前读数
    const rfVal = cur ? cur.r : 1, jVal = cur ? cur.J : 1, nVal = cur ? cur.nout : state.n, keff = cur ? cur.keff : '—';
    $h('rf-read').innerHTML = `<div class="ro hot"><small>当前层 l</small><b>${layer} / ${L}</b></div><div class="ro hot"><small>感受野 r<sub>l</sub></small><b>${rfVal} × ${rfVal}</b></div><div class="ro"><small>累计步长 J<sub>l</sub></small><b>${jVal}</b></div><div class="ro"><small>本层输出 n<sub>l</sub></small><b>${cur ? (cur.valid ? cur.nout + ' × ' + cur.nout : '无效') : state.n + ' × ' + state.n}</b></div><div class="ro"><small>等效核跨度 k<sub>eff,l</sub></small><b>${keff}</b></div>`;
    if (!cur) {
      $h('rf-live').innerHTML = `${mrow('r<sub>0</sub> = 1, &nbsp; J<sub>0</sub> = 1')}`;
      $h('rf-layer-note').innerHTML = '输入层的 1 个像元就是最小感受野（1×1）。点“播放动画”或“下一层”，看第 1 层卷积把它扩大到 k<sub>1</sub>×k<sub>1</sub>（普通卷积 d=1、s 无关）。';
    } else {
      $h('rf-live').innerHTML = `${mrow(`r<sub>${cur.idx}</sub> = r<sub>${cur.idx - 1}</sub> + d<sub>${cur.idx}</sub>(k<sub>${cur.idx}</sub>−1)·J<sub>${cur.idx - 1}</sub>`)}${mrow(`= ${cur.rPrev} + ${cur.d}×(${cur.k}−1)×${cur.jPrev} = <b style="color:#df5f12;font-style:normal">${cur.r}</b>`)}`;
      const extra = cur.d > 1 ? ` 本层 d=${cur.d}，所以等效核跨度 k<sub>eff</sub>=${cur.d}×(${cur.k}−1)+1=<b>${cur.keff}</b>；这正是空洞卷积“不增参数却扩大跨度”的原因。` : '';
      $h('rf-layer-note').innerHTML = `第 ${cur.idx} 层：r<sub>${cur.idx}</sub>=${cur.r}，J<sub>${cur.idx}</sub>=${cur.J}（下一步每个输入像素的间距）。${extra}${cur.d > 1 ? '' : cur.s > 1 ? ` 本层步长 s=${cur.s}，不会改变本层 r，但会把 J 从 ${cur.jPrev} 放大到 ${cur.J}，让后面各层每层增量乘上 ${cur.J}。` : ''}`;
    }
    // 表格高亮
    host.querySelectorAll('#rf-table tbody tr').forEach(tr => tr.classList.toggle('hot', +tr.dataset.layer === layer));
    drawCanvas();
  }

  function renderTable() {
    const tb = $h('rf-table');
    tb.innerHTML = `<thead><tr><th>层 l</th><th>k</th><th>s</th><th>d</th><th>k<sub>eff</sub></th><th>p</th><th>n<sub>in</sub> → n<sub>out</sub></th><th>r<sub>l−1</sub> → r<sub>l</sub></th><th>J<sub>l</sub></th></tr></thead><tbody>${rows.map(r => `<tr data-layer="${r.idx}" class="clickable ${r.idx === anim.layer ? 'hot' : ''}"><td>L${r.idx}</td><td>${r.k}</td><td>${r.s}</td><td>${r.d}</td><td>${r.keff}</td><td>${r.p}</td><td>${r.valid ? `${r.nin} → ${r.nout}` : `<span style="color:#b3401b">${r.nin} → 无效</span>`}</td><td>${r.rPrev} → <b>${r.r}</b></td><td>${r.J}</td></tr>`).join('')}</tbody>`;
    // 闭式核对
    const terms = rows.map((r, i) => { const prod = rows.slice(0, i).reduce((a, x) => a * x.s, 1); return `(${r.keff}−1)×${prod}`; });
    const sum = rows.reduce((a, r, i) => a + (r.keff - 1) * rows.slice(0, i).reduce((x, y) => x * y.s, 1), 0);
    let note = `<b>闭式核对：</b>r₀ = 1 + Σ (k<sub>eff,l</sub>−1)·∏<sub>i&lt;l</sub>s<sub>i</sub> = 1 + ${terms.join(' + ')} = <b>${1 + sum}</b>，与逐层递推的 r<sub>L</sub>=<b>${rows.length ? rows[rows.length - 1].r : 1}</b> 一致。`;
    if (rows.some(r => !r.valid)) note += ` <span style="color:#b3401b">注意：输入尺寸 n<sub>in</sub>=${state.n} 过小，至少一层的输出尺寸无效（被填充/空洞跨度“撑不下”），请增大输入或调整 k、p、s、d。</span>`;
    if (rows.length && rows[rows.length - 1].r > state.n) note += ` <span style="color:#94652f">最终理论感受野 ${rows[rows.length - 1].r} 已大于输入边长 ${state.n}，实际有效覆盖受输入边界限制；闭式仍按理论跨度计。</span>`;
    note += `<br><span style="color:#7c8f9c">闭式与递推为【资料未覆盖·补充】，来源：<a href="${DISTILL}" target="_blank" rel="noopener noreferrer" style="color:#0e7075;font-weight:650">Distill (2019)，CC BY 4.0</a>；资料 P.541 只给定性结论与单层输出尺寸公式。</span>`;
    $h('rf-check').innerHTML = note;
  }

  function renderEditor() {
    const opts = (arr, cur) => arr.map(v => `<option value="${v}" ${v === cur ? 'selected' : ''}>${v}</option>`).join('');
    $h('rf-layers').innerHTML = state.layers.map((L, i) => `<div class="lrow"><b>L${i + 1}</b><label>k <select data-i="${i}" data-f="k">${opts([1, 3, 5, 7], L.k)}</select></label><label>s <select data-i="${i}" data-f="s">${opts([1, 2, 3], L.s)}</select></label><label>d <select data-i="${i}" data-f="d">${opts([1, 2, 3], L.d)}</select></label><label>p <select data-i="${i}" data-f="p">${opts([0, 1, 2, 3], L.p)}</select></label><span class="lrow-out">n<sub>out</sub> = ${rows[i] ? (rows[i].valid ? rows[i].nout : '无效') : '—'}　·　r<sub>${i + 1}</sub> = ${rows[i] ? rows[i].r : '—'}</span><button class="lr-del" data-del="${i}" title="删除这一层" ${state.layers.length <= 1 ? 'disabled' : ''}>×</button></div>`).join('');
    $h('rf-add').disabled = state.layers.length >= 5;
    segPresets.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.p === state.preset));
  }

  function refreshAll(resetAnim = true) {
    const res = compute(); rows = res.rows;
    if (resetAnim) { anim.playing = false; anim.layer = 0; anim.progress = 1; anim.last = 0; }
    anim.layer = clamp(anim.layer, 0, rows.length);
    $h('rf-nv').textContent = state.n; $h('rf-n').value = state.n;
    renderTable(); renderEditor(); syncLayerUI();
  }

  function tick(ts) {
    const cv = $h('rf-canvas'); if (!cv || !cv.isConnected) { anim.playing = false; return; }
    if (!anim.playing) return;
    if (!anim.last) anim.last = ts;
    const dt = Math.min(64, ts - anim.last); anim.last = ts;
    const L = rows.length;
    if (anim.progress >= 1) {
      if (anim.layer >= L) { anim.playing = false; anim.progress = 1; syncLayerUI(); return; }
      anim.layer++; anim.progress = 0; syncLayerUI();
    }
    anim.progress = Math.min(1, anim.progress + dt / 760);
    drawCanvas();
    if (anim.layer >= L && anim.progress >= 1) { anim.playing = false; anim.progress = 1; syncLayerUI(); return; }
    requestAnimationFrame(tick);
  }

  segPresets.onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.p; if (!PRESETS[k]) return; state.preset = k; state.layers = PRESETS[k].layers.map(x => ({ ...x })); refreshAll(true); };
  $h('rf-n').oninput = e => { state.n = +e.target.value; refreshAll(true); };
  $h('rf-layers').onchange = e => { const sel = e.target.closest('select'); if (!sel) return; state.layers[+sel.dataset.i][sel.dataset.f] = +sel.value; state.preset = 'custom'; refreshAll(true); };
  $h('rf-layers').onclick = e => { const b = e.target.closest('[data-del]'); if (!b || state.layers.length <= 1) return; state.layers.splice(+b.dataset.del, 1); state.preset = 'custom'; refreshAll(true); };
  $h('rf-add').onclick = () => { if (state.layers.length >= 5) return; state.layers.push({ k: 3, s: 1, d: 1, p: 1 }); state.preset = 'custom'; refreshAll(true); };
  $h('rf-table').onclick = e => { const tr = e.target.closest('tr[data-layer]'); if (!tr) return; anim.playing = false; anim.layer = +tr.dataset.layer; anim.progress = 1; anim.last = 0; syncLayerUI(); };
  $h('rf-play').onclick = () => {
    if (anim.playing) { anim.playing = false; syncLayerUI(); return; }
    if (anim.layer >= rows.length && anim.progress >= 1) { anim.layer = 0; anim.progress = 1; }
    anim.playing = true; anim.last = 0; syncLayerUI(); requestAnimationFrame(tick);
  };
  $h('rf-next').onclick = () => { anim.playing = false; if (anim.layer < rows.length) { anim.layer++; anim.progress = 0; anim.last = 0; anim.playing = true; syncLayerUI(); requestAnimationFrame(tick); } };
  $h('rf-prev').onclick = () => { anim.playing = false; if (anim.layer > 0) { anim.layer--; anim.progress = 1; anim.last = 0; syncLayerUI(); } };
  $h('rf-reset').onclick = () => { anim.playing = false; anim.layer = 0; anim.progress = 1; anim.last = 0; syncLayerUI(); };
  refreshAll(true);
};

/* ==================== 11 卷积滑动与空洞卷积动画 ==================== */
LAB_RENDERERS.convslide = function (host) {
  const DISTILL = 'https://distill.pub/2019/computing-receptive-fields/';
  const IN = 9, base = [
    [0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 1, 1, 1, 1, 1, 1, 1, 0],
    [0, 1, 1, 1, 1, 1, 1, 1, 0],
    [0, 1, 1, 0, 0, 0, 1, 1, 0],
    [0, 1, 1, 0, 1, 0, 1, 1, 0],
    [0, 1, 1, 0, 0, 0, 1, 1, 0],
    [0, 1, 1, 1, 1, 1, 1, 1, 0],
    [0, 1, 1, 1, 1, 1, 1, 1, 0],
    [0, 0, 0, 0, 0, 0, 0, 0, 0]
  ];
  const PRESETS = {
    normal: { name: '3×3 · s1 · p1 · d1', k: 3, s: 1, p: 1, d: 1 },
    stride: { name: '3×3 · s2 · p1 · d1', k: 3, s: 2, p: 1, d: 1 },
    dilated: { name: '3×3 · s1 · p2 · d2（空洞）', k: 3, s: 1, p: 2, d: 2 },
    k5: { name: '5×5 · s1 · p2 · d1', k: 5, s: 1, p: 2, d: 1 },
    k1: { name: '1×1 · s1 · p0 · d1', k: 1, s: 1, p: 0, d: 1 }
  };
  const state = { preset: 'normal', k: 3, s: 1, p: 1, d: 1, playing: false, step: 0, progress: 1, last: 0 };
  let geo = { keff: 3, nout: 9, total: 81, invalid: false, offsets: [] };
  host.innerHTML = `<div class="lab-intro"><div><h2>卷积滑动与空洞卷积动画</h2><p>看一个卷积核如何按步长扫过 9×9 输入（含 padding），每停一次就算出一个输出值；切换空洞率 d，会看到采样点之间出现空洞，等效核跨度变为 k<sub>eff</sub>=d(k−1)+1。</p><div class="src">${LABS.find(l => l.id === 'convslide').src}</div></div></div>
  <div class="lab-controls">
    <div class="ctrl" style="flex:1;min-width:260px"><span class="clab">预设</span><div class="seg" id="cs-presets"></div></div>
    <div class="ctrl"><label>卷积核 k</label><div class="seg" id="cs-k"></div></div>
    <div class="ctrl"><label>步长 s</label><div class="seg" id="cs-s"></div></div>
    <div class="ctrl"><label>单侧填充 p</label><div class="seg" id="cs-p"></div></div>
    <div class="ctrl"><label>空洞率 d</label><div class="seg" id="cs-d"></div></div>
  </div>
  <div class="lab-stage">
    <div class="lab-panel">
      <div class="lp-head"><h4>输入 9×9 + 填充（浅灰格）</h4><span class="tag" id="cs-pos">位置 1 / 1</span></div>
      <canvas id="cs-canvas"></canvas>
      <div class="lab-playbar"><button class="btn primary sm" id="cs-play">▶ 播放滑动</button><button class="btn ghost sm" id="cs-prev">← 上一步</button><button class="btn ghost sm" id="cs-next">下一步 →</button><button class="btn ghost sm" id="cs-reset">${icon('reset')} 重置</button></div>
    </div>
    <div class="lab-panel">
      <div class="lp-head"><h4>输出特征图</h4><span class="tag" id="cs-otag">正在计算…</span></div>
      <canvas id="cs-out"></canvas>
      <div class="readouts" id="cs-read"></div>
      <div class="m" id="cs-live" style="font-size:17px;margin-top:9px"></div>
    </div>
  </div>
  <div class="lab-explain"><b>看动画时注意三件事：</b>① 橙色圈出的是本步实际参与乘加求和的输入格；空洞率 d=2 时，3×3 卷积核的 9 个采样点跨度为 5×5，但中间有些格子不被采样，所以<b>单层感受野跨度 k<sub>eff</sub>=5，但本层真正读到的位置有空洞</b>；② padding 格是补出来的 0，不参与真实输入的感受野大小；③ 输出边长用 k<sub>eff</sub> 代入：n<sub>out</sub>=⌊(n<sub>in</sub>+2p−k<sub>eff</sub>)/s+1⌋。单层输出尺寸公式来自汇编 P.541（原式为普通卷积核 f）；用 k<sub>eff</sub>=d(k−1)+1 替换 k 的做法补充自 <a href="${DISTILL}" target="_blank" rel="noopener noreferrer">Araujo, Norris & Sim (2019), Distill（CC BY 4.0）</a>，不属于课程资料原式。<div class="src">输入图案与输出数值由程序现场计算（0/1 图案，输出为采样到的 1 的个数）。</div></div>`;

  const $h = id => host.querySelector('#' + id);
  const pbox = $h('cs-presets'); pbox.innerHTML = Object.entries(PRESETS).map(([k, p]) => `<button data-p="${k}">${p.name}</button>`).join('') + `<button data-p="custom">自定义</button>`;
  const mk = (id, arr, key) => { $(id).innerHTML = arr.map(v => `<button data-v="${v}">${v}</button>`).join(''); };
  mk('#cs-k', [1, 3, 5, 7], 'k'); mk('#cs-s', [1, 2, 3], 's'); mk('#cs-p', [0, 1, 2, 3], 'p'); mk('#cs-d', [1, 2, 3], 'd');
  function geoCompute() {
    const keff = state.d * (state.k - 1) + 1, total = (IN + 2 * state.p - keff);
    const nout = total < 0 ? 0 : Math.floor(total / state.s) + 1;
    const offs = [], c = (state.k - 1) / 2;
    for (let dy = 0; dy < state.k; dy++) for (let dx = 0; dx < state.k; dx++) offs.push([Math.round((dx - c) * state.d), Math.round((dy - c) * state.d), dy * state.k + dx]);
    return { keff, nout, avail: total, total, invalid: nout <= 0, offsets: offs };
  }
  const cellValue = (pr, pc) => { const ir = pr - state.p, ic = pc - state.p; return (ir < 0 || ic < 0 || ir >= IN || ic >= IN) ? 0 : base[ir][ic]; };
  const isPad = (pr, pc) => (pr < state.p || pc < state.p || pr >= state.p + IN || pc >= state.p + IN);
  function outputAt(oi, oj) { let s = 0, cnt = 0; for (const [dx, dy] of geo.offsets) { const pr = oi * state.s + dx + (geo.keff - 1) / 2, pc = oj * state.s + dy + (geo.keff - 1) / 2; if (!isPad(pr, pc)) { s += cellValue(pr, pc); cnt++; } } return { sum: s, count: cnt }; }
  // Precompute output values
  let out = [];
  function recompute() {
    geo = geoCompute(); out = [];
    if (!geo.invalid) for (let i = 0; i < geo.nout; i++) { const row = []; for (let j = 0; j < geo.nout; j++) row.push(outputAt(i, j)); out.push(row); }
    geo.total = geo.invalid ? 0 : geo.nout * geo.nout;
    state.step = clamp(state.step, 0, Math.max(0, geo.total - 1)); state.progress = 1; state.playing = false; state.last = 0;
  }
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  function stepToRC(step) { return geo.nout > 0 ? [Math.floor(step / geo.nout), step % geo.nout] : [0, 0]; }
  function drawInput() {
    const cv = $h('cs-canvas'), W = 580, H = 440, ctx = cvs(cv, W, H); ctx.fillStyle = '#f5f8f7'; ctx.fillRect(0, 0, W, H);
    const Np = IN + 2 * state.p, cell = Math.min((W - 48) / Np, (H - 86) / Np), grid = cell * Np, gx = (W - grid) / 2, gy = 54 + (H - 80 - grid) / 2;
    const keff = geo.keff, actualCells = IN + 2 * state.p;
    // 方格
    for (let r = 0; r < Np; r++) for (let c = 0; c < Np; c++) {
      const pad = isPad(r, c), v = cellValue(r, c);
      ctx.fillStyle = pad ? '#eef2f4' : (v ? '#cfe9e4' : '#ffffff');
      ctx.fillRect(gx + c * cell, gy + r * cell, Math.ceil(cell), Math.ceil(cell));
    }
    ctx.strokeStyle = 'rgba(70,98,112,.28)'; ctx.lineWidth = 1;
    for (let i = 0; i <= Np; i++) { const xx = gx + i * cell, yy = gy + i * cell; ctx.beginPath(); ctx.moveTo(xx, gy); ctx.lineTo(xx, gy + grid); ctx.stroke(); ctx.beginPath(); ctx.moveTo(gx, yy); ctx.lineTo(gx + grid, yy); ctx.stroke(); }
    ctx.strokeStyle = '#0d2238'; ctx.lineWidth = 1.3; ctx.strokeRect(gx, gy, grid, grid);
    // 数字
    if (cell >= 18) { ctx.font = `600 ${Math.min(12, cell * .4)}px "Cascadia Mono",Consolas,monospace`; ctx.textAlign = 'center'; for (let r = 0; r < Np; r++) for (let c = 0; c < Np; c++) { const pad = isPad(r, c); if (pad) continue; const v = cellValue(r, c); ctx.fillStyle = v ? '#0e6b6e' : '#9aabb6'; ctx.fillText(String(v), gx + (c + .5) * cell, gy + (r + .5) * cell + 4); } }
    // 卷积核位置（带动画）
    if (!geo.invalid) {
      const nout = geo.nout, total = geo.total, st = clamp(state.step, 0, Math.max(0, total - 1)), prog = clamp(state.progress, 0, 1);
      const posAt = s => { const [r, c] = stepToRC(clamp(s, 0, total - 1)); const tl = (geo.keff - 1) / 2; return { r: r * state.s + tl, c: c * state.s + tl }; };
      // if step=0 & progress<1 no previous; use a->a. For playback, progress<1 means moving from step-1? We define step = target step; anim progress from previous to target.
      const cur = posAt(st), prev = posAt(Math.max(0, st - 1));
      const t = ease(prog), kr = (st === 0 ? cur.r : prev.r + (cur.r - prev.r) * t), kc = (st === 0 ? cur.c : prev.c + (cur.c - prev.c) * t);
      // 输出位置高亮框（实际卷积核覆盖的外接矩形）
      const x0 = gx + (kc - (keff - 1) / 2) * cell, y0 = gy + (kr - (keff - 1) / 2) * cell;
      ctx.save(); ctx.setLineDash([6, 4]); ctx.strokeStyle = '#df5f12'; ctx.lineWidth = 2; ctx.strokeRect(x0 + 1, y0 + 1, keff * cell - 2, keff * cell - 2); ctx.restore();
      // 采样点
      for (const [dx, dy] of geo.offsets) {
        const pr = Math.round((st === 0 ? cur.r : kr) + dx), pc = Math.round((st === 0 ? cur.c : kc) + dy);
        if (pr < 0 || pc < 0 || pr >= Np || pc >= Np) continue;
        const pad = isPad(pr, pc); ctx.fillStyle = pad ? 'rgba(223,95,18,.28)' : 'rgba(223,95,18,.34)'; ctx.fillRect(gx + pc * cell + 1, gy + pr * cell + 1, cell - 2, cell - 2);
        ctx.strokeStyle = '#df5f12'; ctx.lineWidth = Math.min(2.2, Math.max(1.2, cell * .09)); ctx.strokeRect(gx + pc * cell + 1.4, gy + pr * cell + 1.4, cell - 2.8, cell - 2.8);
      }
      // 顶部
      const [sr, sc] = stepToRC(st); ctx.textAlign = 'left'; ctx.fillStyle = '#173c52'; ctx.font = '600 13px "Segoe UI","Microsoft YaHei",sans-serif'; ctx.fillText(`k=${state.k}, s=${state.s}, p=${state.p}, d=${state.d}　→　k_eff=${keff}，n_out=${nout}`, 16, 22);
      ctx.textAlign = 'right'; ctx.fillStyle = '#df5f12'; ctx.font = '700 15px "Cascadia Mono",Consolas,monospace'; ctx.fillText(`输出 (${sr}, ${sc})`, W - 16, 23);
      ctx.textAlign = 'left'; ctx.fillStyle = '#738694'; ctx.font = '11.5px "Segoe UI","Microsoft YaHei",sans-serif'; ctx.fillText(`输入 ${IN}×${IN}，四周各补 ${state.p} 格 0（浅灰格，不印数字）`, 16, H - 16);
    } else { ctx.textAlign = 'center'; ctx.fillStyle = '#b3401b'; ctx.font = '600 15px "Segoe UI","Microsoft YaHei",sans-serif'; ctx.fillText(`有效核跨度 k_eff=${keff} 超过 n_in+2p=${IN + 2 * state.p}，无法放置卷积核`, W / 2, H / 2); }
  }
  function drawOutput() {
    const cv = $h('cs-out'), W = 500, H = 260, ctx = cvs(cv, W, H); ctx.fillStyle = '#f5f8f7'; ctx.fillRect(0, 0, W, H);
    if (geo.invalid) { ctx.textAlign = 'center'; ctx.fillStyle = '#b3401b'; ctx.font = '600 14px "Segoe UI","Microsoft YaHei",sans-serif'; ctx.fillText('当前参数组合输出尺寸无效', W / 2, H / 2); return; }
    const n = geo.nout, cell = Math.min((W - 50) / n, (H - 56) / n), grid = cell * n, gx = (W - grid) / 2, gy = 26 + (H - 40 - grid) / 2;
    const [curR, curC] = stepToRC(clamp(state.step, 0, geo.total - 1)), showStep = state.step, maxVal = state.k * state.k;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const idx = r * n + c, done = idx <= showStep, val = out[r][c].sum, t = clamp(val / maxVal, 0, 1);
      ctx.fillStyle = !done ? '#eef3f1' : (t < .5 ? `rgba(47,179,173,${.25 + t * .9})` : `rgba(223,95,18,${.35 + (t - .5) * .9})`);
      ctx.fillRect(gx + c * cell, gy + r * cell, Math.ceil(cell), Math.ceil(cell));
      ctx.strokeStyle = 'rgba(80,110,120,.28)'; ctx.lineWidth = 1; ctx.strokeRect(gx + c * cell + .5, gy + r * cell + .5, cell - 1, cell - 1);
      if (done && cell >= 17) { ctx.fillStyle = t > .55 ? '#fff' : '#173c52'; ctx.font = `600 ${Math.min(12, cell * .4)}px "Cascadia Mono",Consolas,monospace`; ctx.textAlign = 'center'; ctx.fillText(String(val), gx + (c + .5) * cell, gy + (r + .5) * cell + 4); }
    }
    if (cell >= 16) { ctx.strokeStyle = '#df5f12'; ctx.lineWidth = 2.6; ctx.strokeRect(gx + curC * cell + 1.4, gy + curR * cell + 1.4, cell - 2.8, cell - 2.8); }
    ctx.textAlign = 'left'; ctx.fillStyle = '#718694'; ctx.font = '11.5px "Segoe UI","Microsoft YaHei",sans-serif'; ctx.fillText(`输出 ${n}×${n}　·　色越暖 = 采到的 1 越多（0–${maxVal}）`, 12, H - 10);
  }
  function sync() {
    const pbox2 = $h('cs-presets'); pbox2.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.p === state.preset));
    [['#cs-k', 'k'], ['#cs-s', 's'], ['#cs-p', 'p'], ['#cs-d', 'd']].forEach(([id, key]) => $(id).querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.v === state[key])));
    const total = geo.total, st = geo.invalid ? 0 : clamp(state.step, 0, Math.max(0, total - 1));
    $h('cs-pos').textContent = geo.invalid ? '参数无效' : `第 ${st + 1} / ${total} 个输出位置`;
    $h('cs-play').innerHTML = state.playing ? '⏸ 暂停滑动' : (total > 0 && st >= total - 1 ? '▶ 再播一次' : '▶ 播放滑动');
    $h('cs-next').disabled = geo.invalid || st >= total - 1; $h('cs-prev').disabled = geo.invalid || st <= 0;
    $h('cs-otag').textContent = geo.invalid ? '无效' : (out[stepToRC(st)[0]] && st === total - 1 && state.progress >= 1 ? '全部输出已算出' : '按行优先逐格填充');
    if (geo.invalid) {
      $h('cs-read').innerHTML = `<div class="ro bad"><small>有效核跨度 k_eff</small><b>${geo.keff}</b></div><div class="ro bad"><small>可用跨度 n_in+2p</small><b>${IN + 2 * state.p}</b></div>`;
      $h('cs-live').innerHTML = `${mrow('k<sub>eff</sub> = ' + geo.keff + ' &gt; n<sub>in</sub> + 2p = ' + (IN + 2 * state.p) + ' ⟹ 无效')}`;
    } else {
      const [r, c] = stepToRC(st), cur = out[r][c];
      $h('cs-read').innerHTML = `<div class="ro hot"><small>输出坐标 (行,列)</small><b>(${r}, ${c})</b></div><div class="ro hot"><small>本步乘加结果</small><b>${cur.sum}</b></div><div class="ro"><small>参与真实输入格</small><b>${cur.count} / ${state.k * state.k}</b></div><div class="ro"><small>等效核跨度 k_eff</small><b>${geo.keff} × ${geo.keff}</b></div><div class="ro"><small>输出尺寸 n_out</small><b>${geo.nout} × ${geo.nout}</b></div><div class="ro"><small>空洞率 d / 步长 s</small><b>${state.d} / ${state.s}</b></div>`;
      $h('cs-live').innerHTML = `${mrow(`k<sub>eff</sub> = ${state.d}×(${state.k}−1)+1 = ${geo.keff}`)}${mrow(`n<sub>out</sub> = ⌊(${IN} + 2×${state.p} − ${geo.keff}) / ${state.s} + 1⌋ = ⌊${fmt(geo.avail / state.s + 1, 2)}⌋ = ${geo.nout}`)}`;
    }
    drawInput(); drawOutput();
  }
  function recomputeAndSync() { recompute(); sync(); }
  // 事件
  pbox.onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.p; if (!PRESETS[k]) return; Object.assign(state, PRESETS[k], { preset: k, step: 0, progress: 1, playing: false }); recomputeAndSync(); };
  [['#cs-k', 'k'], ['#cs-s', 's'], ['#cs-p', 'p'], ['#cs-d', 'd']].forEach(([id, key]) => $(id).onclick = e => { const b = e.target.closest('button'); if (!b) return; state[key] = +b.dataset.v; state.preset = 'custom'; state.step = 0; state.progress = 1; state.playing = false; recomputeAndSync(); });
  const tick = ts => {
    const cv = $h('cs-canvas'); if (!cv || !cv.isConnected) { state.playing = false; return; }
    if (!state.playing || geo.invalid) return; if (!state.last) state.last = ts; const dt = Math.min(64, ts - state.last); state.last = ts;
    const st = clamp(state.step, 0, geo.total - 1);
    if (state.progress >= 1) { if (st >= geo.total - 1) { state.playing = false; sync(); return; } state.step = st + 1; state.progress = 0; sync(); }
    state.progress = Math.min(1, state.progress + dt / 700); drawInput();
    if (state.step >= geo.total - 1 && state.progress >= 1) { state.playing = false; sync(); return; }
    requestAnimationFrame(tick);
  };
  $h('cs-play').onclick = () => { if (geo.invalid) return; if (state.playing) { state.playing = false; sync(); return; } if (state.step >= geo.total - 1 && state.progress >= 1) { state.step = 0; state.progress = 1; } state.playing = true; state.last = 0; sync(); requestAnimationFrame(tick); };
  $h('cs-next').onclick = () => { if (geo.invalid || state.step >= geo.total - 1) return; state.playing = false; state.step++; state.progress = 0; state.last = 0; state.playing = true; sync(); requestAnimationFrame(tick); };
  $h('cs-prev').onclick = () => { if (geo.invalid || state.step <= 0) return; state.playing = false; state.step--; state.progress = 1; state.last = 0; sync(); };
  $h('cs-reset').onclick = () => { if (geo.invalid) return; state.playing = false; state.step = 0; state.progress = 1; state.last = 0; sync(); };
  recomputeAndSync();
};

/* ---------- 实验室挂载与首页小图形 ---------- */
function mountLab(id, host) { (LAB_RENDERERS[id] || LAB_RENDERERS.curve)(host); }
function labGlyph(id) {
  const g = {
    curve: `<path d="M18 78 C80 68 130 38 280 18" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2"/><path d="M18 78 C120 76 180 70 280 48" fill="none" stroke="rgba(246,197,111,.55)" stroke-width="2" stroke-dasharray="5 5"/><g fill="rgba(255,255,255,.22)"><rect x="30" y="46" width="8" height="32"/><rect x="44" y="38" width="8" height="40"/><rect x="58" y="52" width="8" height="26"/><rect x="72" y="58" width="8" height="20"/></g>`,
    histeq: `<g fill="rgba(255,255,255,.22)"><rect x="26" y="44" width="10" height="34"/><rect x="44" y="26" width="10" height="52"/><rect x="62" y="36" width="10" height="42"/><rect x="80" y="56" width="10" height="22"/></g><g fill="rgba(246,197,111,.42)"><rect x="170" y="36" width="10" height="42"/><rect x="188" y="26" width="10" height="52"/><rect x="206" y="22" width="10" height="56"/><rect x="224" y="30" width="10" height="48"/></g><path d="M100 60 C130 60 140 26 250 24" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="2"/>`,
    histmatch: `<path d="M20 72 C55 70 76 40 122 32 S178 48 210 28 S252 18 288 18" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2"/><path d="M20 76 C70 76 86 60 130 48 S190 38 226 36 S260 26 288 22" fill="none" stroke="rgba(246,197,111,.68)" stroke-width="2" stroke-dasharray="6 5"/><circle cx="122" cy="32" r="4" fill="#fff"/><circle cx="130" cy="48" r="4" fill="#f6c56f"/>`,
    corr: `<g fill="rgba(255,255,255,.65)"><circle cx="42" cy="62" r="4"/><circle cx="84" cy="54" r="4"/><circle cx="126" cy="44" r="4"/><circle cx="168" cy="34" r="4"/><circle cx="210" cy="22" r="4"/></g><path d="M28 70 L228 18" stroke="rgba(246,197,111,.6)" stroke-width="2" stroke-dasharray="5 4"/>`,
    conv: `<g stroke="rgba(255,255,255,.28)" fill="none"><rect x="26" y="22" width="72" height="46"/><rect x="52" y="34" width="24" height="24" stroke="rgba(246,197,111,.8)" stroke-width="2"/></g><path d="M118 46 h44 m-8 -7 8 7 -8 7" stroke="rgba(255,255,255,.6)" stroke-width="2" fill="none"/><g stroke="rgba(255,255,255,.4)" fill="none"><rect x="184" y="30" width="54" height="30"/><rect x="204" y="38" width="14" height="14" stroke="rgba(246,197,111,.85)" stroke-width="2"/></g>`,
    freq: `<g stroke="rgba(255,255,255,.3)" fill="none"><circle cx="80" cy="46" r="32"/><circle cx="80" cy="46" r="20"/><circle cx="80" cy="46" r="9"/></g><g fill="rgba(246,197,111,.55)"><circle cx="206" cy="46" r="5"/><circle cx="224" cy="38" r="4"/><circle cx="242" cy="46" r="5"/><circle cx="224" cy="55" r="4"/></g><path d="M20 74 H280" stroke="rgba(255,255,255,.16)"/>`,
    otsu: `<path d="M18 78 L18 64 C40 62 54 20 78 20 C100 20 110 60 130 64 C145 67 154 66 165 52 C176 34 190 32 206 44 C222 56 236 68 280 74" fill="rgba(255,255,255,.16)" stroke="rgba(255,255,255,.55)" stroke-width="2"/><path d="M130 64 C150 76 204 76 228 62" fill="none" stroke="rgba(246,197,111,.7)" stroke-width="2" stroke-dasharray="5 4"/>`,
    morph: `<g stroke="rgba(255,255,255,.4)" fill="none">${Array.from({ length: 4 }, (_, r) => Array.from({ length: 8 }, (_, c) => `<rect x="${34 + c * 27}" y="${17 + r * 15}" width="27" height="15" fill="${(r >= 1 && r <= 2 && c >= 1 && c <= 3) || (r === 2 && c === 5) ? 'rgba(246,197,111,.45)' : 'none'}"/>`).join('')).join('')}</g>`,
    convcalc: `<g stroke="rgba(255,255,255,.34)" fill="none"><rect x="24" y="22" width="60" height="46"/><rect x="46" y="32" width="16" height="24" stroke="rgba(246,197,111,.85)" stroke-width="2"/></g><path d="M108 46 h44 m-8 -7 8 7 -8 7" stroke="rgba(255,255,255,.6)" stroke-width="2" fill="none"/><g stroke="rgba(255,255,255,.4)" fill="none"><rect x="180" y="30" width="40" height="30"/><rect x="200" y="40" width="12" height="10" stroke="rgba(246,197,111,.85)" stroke-width="2"/></g>`,
    rf: `<g fill="none" stroke="rgba(255,255,255,.28)"><rect x="96" y="14" width="84" height="56"/><rect x="118" y="22" width="40" height="40" stroke="rgba(47,179,173,.75)" stroke-width="1.6"/><rect x="130" y="30" width="16" height="24" stroke="rgba(246,197,111,.95)" stroke-width="2"/></g><g stroke="rgba(255,255,255,.5)" stroke-width="1.6" fill="none"><path d="M222 26 h34 v32 h-34z"/><path d="M234 34 h10 v16 h-10z" stroke="rgba(246,197,111,.95)"/><path d="M196 42 h18 m-5 -4 5 4 -5 4"/></g>`,
    convslide: `<g stroke="rgba(255,255,255,.24)" fill="none">${Array.from({ length: 5 }, (_, r) => Array.from({ length: 7 }, (_, c) => `<rect x="${30 + c * 23}" y="${12 + r * 12}" width="23" height="12"/>`).join('')).join('')}</g><g fill="rgba(246,197,111,.85)"><circle cx="99" cy="36" r="3"/><circle cx="122" cy="36" r="3"/><circle cx="145" cy="36" r="3"/><circle cx="99" cy="48" r="3"/><circle cx="145" cy="48" r="3"/><circle cx="99" cy="60" r="3"/><circle cx="122" cy="60" r="3"/><circle cx="145" cy="60" r="3"/></g><rect x="96" y="33" width="52" height="30" fill="none" stroke="rgba(246,197,111,.95)" stroke-width="2"/>`
  };
  return `<svg class="lc-glyph" viewBox="0 0 300 84" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${g[id] || g.curve}</svg>`;
}
