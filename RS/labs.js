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
  { id: 'convcalc', no: '09', tag: '第13章 · CNN', title: '卷积输出尺寸计算器', hook: '向下取整，不是四舍五入', desc: '拖动输入尺寸、卷积核、填充与步长，自动代入 n_out=⌊(n_in+2p−f)/s+1⌋，并显示尺寸变化示意。', src: '公式见 13-2 卷积神经网络基础.pdf p.12｜汇编 P.541' }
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
    convcalc: `<g stroke="rgba(255,255,255,.34)" fill="none"><rect x="24" y="22" width="60" height="46"/><rect x="46" y="32" width="16" height="24" stroke="rgba(246,197,111,.85)" stroke-width="2"/></g><path d="M108 46 h44 m-8 -7 8 7 -8 7" stroke="rgba(255,255,255,.6)" stroke-width="2" fill="none"/><g stroke="rgba(255,255,255,.4)" fill="none"><rect x="180" y="30" width="40" height="30"/><rect x="200" y="40" width="12" height="10" stroke="rgba(246,197,111,.85)" stroke-width="2"/></g>`
  };
  return `<svg class="lc-glyph" viewBox="0 0 300 84" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${g[id] || g.curve}</svg>`;
}
