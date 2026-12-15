/* 遥感数字图像处理 · 复习手册 —— 应用逻辑 */
'use strict';

/* ---------- 图标 ---------- */
const ICON = {
  home: 'M3 11 12 3l9 8M5 10v10h5v-6h4v6h5V10',
  book: 'M4 5c3-2 5-2 8 0 3-2 5-2 8 0v14c-3-2-5-2-8 0-3-2-5-2-8 0ZM12 5v14',
  formula: 'M18 4H7l7 8-7 8h12M18 4v3m0 13v-3',
  flask: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3M7.5 15h9',
  alert: 'M12 3 2.5 20h19ZM12 9v5M12 17v.3',
  quiz: 'M8 4H5v17h14V4h-3M9 3h6v3H9zM8.5 13l2.5 2.5 4.5-5M8.5 18h7',
  file: 'M6 3h8l4 4v14H6ZM14 3v5h4M9 12h6M9 16h6',
  search: 'M17.5 10.5a7 7 0 1 0-14 0 7 7 0 0 0 14 0ZM15.5 15.5 21 21',
  bookmark: 'M6 4h12v17l-6-4-6 4Z',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'm5 5 14 14M19 5 5 19',
  check: 'm4 12.5 5 5L20 6',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  chevron: 'm6 9 6 6 6-6',
  play: 'M8 5v14l11-7Z',
  eye: 'M2 12c3-6 7-8 10-8s7 2 10 8c-3 6-7 8-10 8s-7-2-10-8ZM15 12a3 3 0 1 0-6 0 3 3 0 0 0 6 0Z',
  bulb: 'M9 18h6M10 21h4M8.5 14.5C7 13.4 6 11.7 6 9.5a6 6 0 1 1 12 0c0 2.2-1 3.9-2.5 5-.8.6-1.2 1.2-1.2 2.5h-4.6c0-1.3-.4-1.9-1.2-2.5ZM12 3V1M4.5 5 3 3.5M19.5 5 21 3.5',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 11v6M12 7.2v.3',
  warning: 'M12 3 2.5 20h19ZM12 9v5M12 17v.3',
  reset: 'M4 11a8 8 0 1 1 2.2 6.5M4 5v6h6',
  layers: 'm12 3 9 5-9 5-9-5ZM3 12l9 5 9-5M3 16l9 5 9-5',
  target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9ZM12 12h.1',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3.5 2',
  spark: 'm12 2 2.2 6.3L21 10l-5.6 2.2L14 19l-2.5-5.4L5 12l5.9-1.9ZM19 17l.8 2.2L22 20l-1.8.8L19 23l-.8-2.2L16 20l2.2-.8Z',
  book2: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3ZM5 17a3 3 0 0 1 3-3h11'
};
function icon(n, cls = '') { return `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n] || ICON.info}"/></svg>`; }

/* ---------- 状态 ---------- */
const $ = (q, root = document) => root.querySelector(q);
const $$ = (q, root = document) => [...root.querySelectorAll(q)];
const STORE = 'rs-review-v1';
let store = { done: [], saved: [], wrong: [], last: '2' };
let memory = false;
try { const old = JSON.parse(localStorage.getItem(STORE) || '{}'); if (old && typeof old === 'object') Object.assign(store, old); } catch { memory = true; }
function saveStore() { try { localStorage.setItem(STORE, JSON.stringify(store)); } catch { memory = true; } }
const main = $('#main'), aside = $('#sidebar'), dialog = $('#popup');
const CN = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
const PAGES = [['home', 'home', '复习地图'], ['lesson', 'book', '章节精讲'], ['formulas', 'formula', '公式速查'], ['lab', 'flask', '交互实验室'], ['traps', 'alert', '易错辨析'], ['quiz', 'quiz', '自测']];
const CH = id => CHAPTERS.find(c => c.id === id);
const chapterTitle = ch => ch.id === '13a' ? '第13章（上）' : ch.id === '13b' ? '第13章（下）' : `第${ch.id}章`;
const chapterShort = ch => `${chapterTitle(ch)} ${ch.short}`;
let route = 'home', curCh = null, lessonTab = 0, formulaFilter = 'all', trapFilter = 'all', curLab = null, quizState = null, pendingTrap = null, pendingFormula = null, toastTimer = null;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plain = s => String(s).replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&minus;/g, '−').replace(/\s+/g, ' ').trim();
const srcEl = s => `<span class="src">${icon('file')}${s}</span>`;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 2000); }
function toggle(arr, v) { const i = arr.indexOf(v); if (i < 0) arr.push(v); else arr.splice(i, 1); }
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function quizOf(chId) { return QUIZ.filter(q => q.ch === chId); }

/* ---------- 顶栏 & 侧栏 ---------- */
function chrome() {
  const nav = $('#mainnav');
  nav.innerHTML = PAGES.map(([r, ic, label]) => `<a href="#${r === 'lesson' ? 'lesson/' + (store.last || '2') : r}" class="${route === r ? 'active' : ''}">${icon(ic)}<span>${label}</span></a>`).join('');
  const saved = $('#savedbtn'); saved.classList.toggle('on', route === 'saved'); saved.title = `我的公式收藏（${store.saved.length}）`; saved.innerHTML = icon('bookmark');
  if (route === 'home') { aside.innerHTML = ''; return; }
  const done = store.done.length, total = CHAPTERS.length, pct = Math.round(done / total * 100);
  const asideOpen = {};
  aside.innerHTML = `<div class="side-progress"><div class="sp-row"><b>${pct}<span>%</span></b><span>已掌握 ${done} / ${total}</span></div><p>${done === total ? '全部专题已标记掌握，去自测巩固一下。' : done === 0 ? '每掌握一章，就在这里点亮一格。' : '保持节奏，继续把地图点亮。'}</p><div class="sp-track"><i style="width:${pct}%"></i></div></div>
    <div class="side-title">章节目录</div>
    ${PARTS.map((p, pi) => { const chs = CHAPTERS.filter(c => c.part === pi); return `<details class="side-group" open><summary><span>${p.no} · ${p.name}</span>${icon('chevron')}</summary><div class="side-chapters">${chs.map(c => { const on = route === 'lesson' && curCh && curCh.id === c.id; const ok = store.done.includes(c.id); return `<a class="side-ch ${on ? 'active' : ''}" href="#lesson/${c.id}"><em>${c.no}</em><span>${c.short}</span>${ok ? icon('check') : (on ? '<i class="dot"></i>' : '')}</a>`; }).join('')}</div></details>`; }).join('')}
    <div class="side-quick">
      <a href="#formulas">${icon('formula')}公式速查<b>${FORMULAS.length}</b></a>
      <a href="#lab">${icon('flask')}交互实验室<b>${LABS.length}</b></a>
      <a href="#traps">${icon('alert')}易错辨析<b>${TRAPS.length}</b></a>
      <a href="#quiz">${icon('quiz')}随堂自测<b>${QUIZ.length}</b></a>
      <a href="#saved">${icon('bookmark')}我的收藏<b>${store.saved.length}</b></a>
      <a href="#sources">${icon('file')}资料索引与说明</a>
    </div>`;
}

/* ---------- 首页 ---------- */
function nextChapter() { return CHAPTERS.find(c => !store.done.includes(c.id)) || CH(store.last) || CHAPTERS[0]; }
function heroMarkup() {
  const nxt = nextChapter();
  return `<section class="hero">
    <div class="hero-copy">
      <span class="hero-eyebrow"><i></i>REMOTE SENSING · 复习资料汇编 664 页</span>
      <h1>把 664 页课件，<br>读成一张<em>复习地图</em>。</h1>
      <p class="hero-lead">依据《遥感数字图像处理_复习资料汇编》整理的 ${CHAPTERS.length} 个专题：从直方图与拉伸，到辐射/几何校正、空间与频率域滤波，再到影像匹配、目标提取、云计算与深度学习。每个公式可溯源，每个易错点先辨析，每个抽象概念都能动手调参数。</p>
      <div class="hero-cta">
        <a class="btn primary" href="#lesson/${nxt.id}">${store.done.length ? '继续复习' : '开始复习'} · ${chapterShort(nxt)} ${icon('arrow')}</a>
        <a class="btn ghost" href="#lab">${icon('flask')} 打开交互实验室</a>
      </div>
      <div class="hero-note"><span>${icon('check')} 公式逐条标注来源</span><span>${icon('check')} 资料缺口与冲突不硬补</span><span>${icon('check')} 无外部字体与装饰大图</span></div>
    </div>
    <div class="hero-panel">
      <div class="hp-head"><span>COURSE PIPELINE</span><b>一条主线看懂课程</b></div>
      <div class="sig-grid">
        <a class="sig" href="#lesson/2"><small>01 · FOUNDATION</small><b>图像基础与显示</b><p>像元 · 存储 · 统计 · 直方图</p></a>
        <a class="sig" href="#lesson/4"><small>02 · RADIOMETRIC</small><b>辐射传输与校正</b><p>定标 · 大气 · 地形 · 太阳高度角</p></a>
        <a class="sig" href="#lesson/5"><small>03 · GEOMETRIC</small><b>几何校正</b><p>GCP · 多项式 · 重采样</p></a>
        <a class="sig" href="#lesson/6"><small>04 · ENHANCEMENT</small><b>空间域 / 频率域</b><p>卷积 · 形态学 · 滤波器</p></a>
        <a class="sig" href="#lesson/10"><small>05 · EXTRACTION</small><b>匹配 · 分割 · 对象提取</b><p>同名点 · 阈值 · 形态学 · 区域</p></a>
        <a class="sig" href="#lesson/13a"><small>06 · INTELLIGENCE</small><b>从 CNN 到遥感时序</b><p>注意力 · 检测 · 变化检测 · SSM</p></a>
        <a class="sig wide" href="#lab/curve"><div><small>LIGHTROOM 类比 · 第3章</small><b>对数拉伸 = 把暗部拉开、亮部压平</b></div>${icon('bulb')}</a>
      </div>
    </div>
  </section>`;
}
function stageMarkup(p, pi) {
  const chs = CHAPTERS.filter(c => c.part === pi); const first = chs[0];
  return `<a class="stage" href="#lesson/${first.id}"><span class="num">STAGE ${p.no}</span><h3>${p.full}</h3><p>${p.desc}</p><div class="chips">${chs.map(c => `<span class="chip grey">${c.no} · ${c.short}</span>`).join('')}</div></a>`;
}
function chCard(ch) {
  const done = store.done.includes(ch.id), qn = quizOf(ch.id).length; const lead = plain(ch.lead); const shortLead = lead.length > 70 ? lead.slice(0, 68) + '…' : lead;
  return `<a class="chcard ${done ? 'done' : ''}" href="#lesson/${ch.id}">
    <div class="cc-top"><span class="cc-num">${chapterTitle(ch)} · ${ch.en}</span>${done ? `<span class="chip green">${icon('check')} 已掌握</span>` : `<span class="chip grey">汇编 ${ch.ppt}</span>`}</div>
    <h3>${ch.title}</h3><p>${shortLead}</p>
    <div class="cc-foot"><span class="chip teal">${ch.formulas.length} 个公式</span><span class="chip grey">${qn} 题自测</span><span class="src">${ch.source}</span></div>
    <div class="cc-track"><i style="width:${done ? 100 : 0}%"></i></div>
  </a>`;
}
function labCard(lab) {
  return `<a class="labcard" href="#lab/${lab.id}"><div class="lc-top">${labGlyph(lab.id)}<span class="lc-no">${lab.no}</span></div><div class="lc-body"><span class="chip teal" style="align-self:flex-start">${lab.tag}</span><h3>${lab.title}</h3><p>${lab.desc}</p><div class="lc-go"><span>${lab.hook}</span>${icon('arrow')}</div></div></a>`;
}
const HOT = [['spatial', '空间分辨率', 'R = Rₛ·H / f'], ['histeq', '直方图均衡化', 'sₖ = int[(L−1)Σnⱼ/N]'], ['corr', '皮尔逊相关系数', 'R = Cov(Bₚ,Bq)/(σₚσq)'], ['sobel', 'Sobel 梯度幅值', 'g = √(dx² + dy²)'], ['homomorphic', '同态滤波', 'H = (rH−rL)[1−e^(−cD²/D₀²)] + rL'], ['attention', '自注意力', 'softmax(QKᵀ/√dₖ)V']];
const BOUNDARY_GLOBAL = [
  ['缺章', '资料目录中的<b>第1章（AIGC 时代下学习遥感数字图像处理）</b>、<b>第8章（图像变换及其应用）</b>、原目录中的<b>第11章（遥感图像分类）</b>没有独立讲义，本汇编未收录，本站不补写。', '说明_README.md｜汇编 P.2'],
  ['冲突', '第4章辐射传输公式中，邻近反射与大气程辐射的编号 L₂/L₃ 在 P.189、P.193、P.194 前后不一致；答题请按所在页记法或写文字名称。', '复习.pdf p.215、p.222、p.224'],
  ['冲突', '第6章中值滤波页同时列了“卷积滤波”与“非线性滤波”；中值滤波按“排序取中值”定义，应属非线性滤波。', '复习.pdf p.342｜汇编 P.291'],
  ['未给公式', '二维 DFT 显式求和式、重采样显式插值公式、GLCM 统计量显式公式、Roberts 模板、Harris/SIFT 显式公式、带阻/陷波传递函数、LSTM 门控方程、形态学边界提取公式等内容，资料未给出显式式子；本站不自行补全。', '详见各章“资料边界”与资料索引']
];
function viewHome() {
  main.innerHTML = `${heroMarkup()}
    <section class="home-sec"><div class="sec-head"><div><div class="kicker">STUDY ROADMAP</div><h2>四步复习路线</h2><p>先打地基，再学“校正 → 增强 → 提取”的主链条。点任一阶段直接进入该部分第一章。</p></div><a href="#sources">先看资料范围 ${icon('arrow')}</a></div>
      <div class="roadmap">${PARTS.map((p, i) => stageMarkup(p, i)).join('')}</div></section>
    <section class="home-sec"><div class="sec-head"><div><div class="kicker">CHAPTER MAP</div><h2>${CHAPTERS.length} 个专题，一张地图</h2><p>覆盖汇编第2–7章、第9–13章；每章标出公式数、自测题数与原始出处。</p></div><a href="#lesson/${nextChapter().id}">从下一章继续 ${icon('arrow')}</a></div>
      <div class="chapter-grid">${CHAPTERS.map(chCard).join('')}</div></section>
    <section class="home-sec home-split">
      <div><div class="sec-head"><div><div class="kicker">FORMULA HIGHLIGHTS</div><h2>先啃这 6 组高频公式</h2><p>不是“押题”，而是后续章节反复调用的工具。点开可看变量说明与资料原页。</p></div><a href="#formulas">全部 ${FORMULAS.length} 组 ${icon('arrow')}</a></div>
        <div class="hot-list">${HOT.map(([k, name, f], i) => `<a class="hot" href="#formulas/${k}"><span class="hn">${String(i + 1).padStart(2, '0')}</span><span><b>${name}</b><small>${FMAP[k].src}</small></span><span class="hx">${f}</span>${icon('chevron')}</a>`).join('')}</div></div>
      <div><div class="sec-head"><div><div class="kicker">READ THE BOUNDARY</div><h2>先说明：资料的边界</h2><p>宁可标注“资料未覆盖/待核对”，也不编造公式和结论。</p></div></div>
        <div class="boundary-card"><h3>${icon('warning')} 使用前请先知道</h3><ul>${BOUNDARY_GLOBAL.map(b => `<li><b>${b[0]}：</b>${b[1]}</li>`).join('')}</ul><a href="#sources">打开完整资料索引与待核对清单 ${icon('arrow')}</a></div></div>
    </section>
    <section class="home-sec"><div class="sec-head"><div><div class="kicker">INTERACTIVE LAB</div><h2>9 个交互实验，把公式调出来</h2><p>每个实验只用前面学过的公式；演示数据若为合成，界面中会明确标注。</p></div><a href="#lab">进入实验室 ${icon('arrow')}</a></div>
      <div class="featured-labs">${['curve', 'histeq', 'corr'].map(id => LABS.find(l => l.id === id)).map(labCard).join('')}</div></section>`;
}

/* ---------- 公式卡片 ---------- */
function formulaCard(f, opts = {}) {
  const on = store.saved.includes(f.key);
  return `<article class="fcard" id="f-${f.key}">
    <div class="fc-head"><div class="fc-title">${icon('formula')}<div><h3>${f.name}</h3><div class="fc-ch">${chapterTitle(CH(f.ch))} · ${f.src.split('｜')[0]}</div></div></div>
      <button class="bookmark ${on ? 'on' : ''}" data-do="mark" data-key="${f.key}" aria-pressed="${on}" aria-label="${on ? '取消收藏' : '收藏公式'}" title="${on ? '取消收藏' : '收藏公式'}">${icon('bookmark')}</button></div>
    ${f.imgOnly ? `<div class="m onlyimg"><img width="960" height="540" loading="lazy" src="${f.imgOnly}" alt="${esc(f.name)} 资料原页"></div>` : `<div class="m">${f.expr}</div>`}
    <div class="vars">${f.vars.map(v => `<div><b>${v[0]}</b><span>${v[1]}</span></div>`).join('')}</div>
    <div class="fc-note">${f.note}</div>
    <div class="fc-foot">${srcEl('来源：' + f.src)}${f.proof ? `<button class="fc-btn" data-do="proof" data-key="${f.key}">${icon('eye')}查看资料原页</button>` : ''}</div>
  </article>`;
}
function fchips(keys) { return `<div class="fchips">${keys.map(k => { const f = FMAP[k]; return f ? `<button class="fchip" data-do="formula" data-key="${k}">${icon('formula')}${f.name}<span>↗</span></button>` : ''; }).join('')}</div>`; }

/* ---------- 章节渲染 ---------- */
function renderBlock(b, i) {
  const num = String(i + 1).padStart(2, '0');
  if (b.t === 'callout') return `<div class="callout ${b.tone || 'info'}">${icon(b.tone === 'warn' ? 'warning' : b.tone === 'boundary' ? 'info' : b.tone === 'good' ? 'check' : 'bulb')}<div><b>${b.title}</b><div>${b.x}</div>${b.src ? `<span class="src">${icon('file')}${b.src}</span>` : ''}</div></div>`;
  if (b.t === 'example') return `<section class="block"><div class="example"><h4>${icon('spark')}${b.title}</h4>${b.body}${srcEl(b.src)}</div></section>`;
  if (b.t === 'flow') return `<section class="block"><div class="flow">${b.steps.map(s => `<div class="flow-step"><div class="fs-n">${s.n}</div><b>${s.t}</b><p>${s.d}</p></div>`).join('')}</div><div class="bsrc" style="display:flex">${srcEl(b.src)}</div></section>`;
  if (b.t === 'code') return `<section class="block"><h3><span class="bnum">${num}</span>${b.title}</h3><pre class="codeblock">${b.code}</pre>${b.note ? `<p class="lp-note">${b.note}</p>` : ''}${b.src ? `<div class="bsrc">${srcEl(b.src)}</div>` : ''}</section>`;
  if (b.t === 'table') return `<section class="block"><h3><span class="bnum">${num}</span>${b.h || '对比与要点'}</h3><div class="tbl"><table><thead><tr>${b.head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${b.rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${b.note ? `<p class="lp-note" style="margin-top:10px">${b.note}</p>` : ''}${b.fc ? fchips(b.fc) : ''}<div class="bsrc">${srcEl(b.src)}</div></section>`;
  if (b.t === 'h') return `<section class="block"><h3><span class="bnum">${num}</span>${b.h}</h3></section>`;
  return `<section class="block"><h3><span class="bnum">${num}</span>${b.h || '知识要点'}</h3><p>${b.x}</p>${b.fc ? fchips(b.fc) : ''}<div class="bsrc">${srcEl(b.src)}</div></section>`;
}
function trapCard(t) {
  return `<details class="trap" id="trap-${t.id}" ${pendingTrap === t.id ? 'open' : ''}><summary><span class="t-ico">${icon('warning')}</span><span class="t-main"><b>${t.wrong}</b><small><span class="trap-tag">${t.tag}</span>${chapterTitle(CH(t.ch))} · 点击查看辨析</small></span>${icon('chevron', 't-arrow')}</summary><div class="trap-body"><div class="trap-ans"><div class="no"><span class="lab">错在哪</span><span>${t.wrong}</span></div><div class="yes"><span class="lab">正确表述</span><span>${t.right}</span></div></div><p style="font-size:13.5px;line-height:1.85;color:#52697c"><b>为什么：</b>${t.why}</p>${srcEl(t.src)}</div></details>`;
}
function lessonSide(ch) {
  const labMap = { '2': '', '3': 'curve', '4': '', '5': '', '6': 'conv', '7': 'freq', '9': '', '10': 'otsu', '11': '', '12': '', '13a': 'convcalc', '13b': '' };
  return `<div class="side-card"><h3>${icon('formula')}本章公式 · ${ch.formulas.length} 组</h3>${ch.formulas.length ? `<div class="side-formulas">${ch.formulas.map(k => `<button data-do="formula" data-key="${k}"><span>${FMAP[k].name}</span>${icon('chevron')}</button>`).join('')}</div>` : `<p>本章资料未给出显式公式，只考概念、指标与流程。详见正文“资料边界”。</p>`}${labMap[ch.id] ? `<a class="btn soft sm" style="margin-top:9px;width:100%" href="#lab/${labMap[ch.id]}">${icon('flask')} 去实验室验证</a>` : ''}</div>
    <div class="side-card"><h3>${icon('file')}出处与页码</h3><p><b>原始出处：</b>${ch.source}<br><b>汇编页码：</b>${ch.ppt}（${ch.pages} 张内容页）</p><div class="side-pages">${ch.proofPages.map(p => `<span>P.${p}</span>`).join('')}</div></div>
    ${ch.boundary && ch.boundary.length ? `<div class="side-card"><h3>${icon('warning')}资料边界 / 待核对</h3><ul style="margin:0;padding-left:17px;display:flex;flex-direction:column;gap:6px">${ch.boundary.map(b => `<li style="font-size:12.5px;line-height:1.7;color:#6f5b46">${b}</li>`).join('')}</ul></div>` : ''}`;
}
function renderLessonTab() {
  const ch = curCh, tabs = [['book', '知识精讲'], ['formula', '公式与例题'], ['warning', '易错提醒'], ['quiz', '随堂自测']];
  $$('.tabs button', main).forEach((b, i) => b.classList.toggle('active', i === lessonTab));
  const box = $('#tabbody', main);
  if (lessonTab === 0) {
    box.innerHTML = `<div class="lesson-grid"><div class="lesson-main">${ch.blocks.map(renderBlock).join('')}</div><div class="lesson-side">${lessonSide(ch)}</div></div>`;
  } else if (lessonTab === 1) {
    box.innerHTML = ch.formulas.length ? `<div class="demo-tip">${icon('bulb')} 点书签可收藏；点“查看资料原页”可核对公式截图。所有公式来自资料，未给出的不硬补。</div><div class="fgrid" style="margin-top:12px">${ch.formulas.map(k => formulaCard(FMAP[k])).join('')}</div>${ch.trapIds.length ? `<div style="margin-top:14px" class="demo-tip">${icon('flask')} 想验证公式？<a href="#lab" style="color:#0e7075;font-weight:650">打开交互实验室</a></div>` : ''}` : `<div class="callout boundary">${icon('info')}<div><b>本章资料未给显式公式</b><div>本章以概念、分类、性能指标与流程为主。为避免编造，这里不设置公式卡。${ch.boundary.map(b => `<br>· ${b}`).join('')}</div></div></div>`;
  } else if (lessonTab === 2) {
    const traps = ch.trapIds.map(id => TRAPS.find(t => t.id === id)).filter(Boolean);
    box.innerHTML = `<div class="demo-tip">${icon('warning')} 先看“错误说法”，想一想再点开；考试前把这 ${traps.length} 条过一遍。</div><div class="traps" style="margin-top:12px">${traps.map(trapCard).join('')}</div>`;
  } else {
    box.innerHTML = `<div class="demo-tip">${icon('quiz')} 本章 ${quizOf(ch.id).length} 题 · 即时判分与解析，答对的错题会自动移出错题本。</div><div id="quizroot" style="margin-top:12px"></div>`;
    quizState = { pool: shuffle(quizOf(ch.id)), idx: 0, score: 0, answered: false, scope: ch.id, mode: 'chapter' }; renderQuiz('#quizroot', true);
  }
}
function viewLesson(id) {
  const ch = CH(id) || CH(store.last) || CHAPTERS[0]; curCh = ch; store.last = ch.id; saveStore(); lessonTab = Math.min(3, Math.max(0, lessonTab));
  const idx = CHAPTERS.findIndex(c => c.id === ch.id), prev = CHAPTERS[idx - 1], next = CHAPTERS[idx + 1], done = store.done.includes(ch.id);
  main.innerHTML = `<div class="crumb"><a href="#home">复习地图</a>${icon('chevron')}<span>${PARTS[ch.part].full}</span>${icon('chevron')}<b>${chapterTitle(ch)}</b></div>
    <div class="lesson-head"><div class="lh-main"><div class="eyebrow" style="display:inline-flex;align-items:center;gap:8px;font:700 11px/1.4 var(--mono);letter-spacing:.12em;color:var(--teal)">CHAPTER ${ch.no} · ${ch.en}</div><h1>${ch.title}</h1><p class="lead">${ch.lead}</p>
      <div class="lesson-meta"><span class="chip teal">${icon('file')} ${ch.source}</span><span class="chip grey">汇编 ${ch.ppt}</span><span class="chip grey">${ch.formulas.length} 个公式</span><span class="chip grey">${quizOf(ch.id).length} 题自测</span></div></div>
      <div class="lesson-tools"><button class="btn ghost donebtn ${done ? 'yes' : ''}" data-do="done" data-id="${ch.id}">${icon('check')} ${done ? '已掌握' : '标为已掌握'}</button></div></div>
    <div class="tabs" role="tablist">${[['book', '知识精讲'], ['formula', '公式与例题'], ['warning', '易错提醒'], ['quiz', '随堂自测']].map(([ic, label], i) => `<button role="tab" data-do="ltab" data-i="${i}" class="${i === lessonTab ? 'active' : ''}">${icon(ic)}${label}${i === 1 ? `<b>${ch.formulas.length}</b>` : i === 2 ? `<b>${ch.trapIds.length}</b>` : i === 3 ? `<b>${quizOf(ch.id).length}</b>` : ''}</button>`).join('')}</div>
    <div id="tabbody"></div>
    <div class="paging" style="display:flex;justify-content:space-between;gap:14px;margin-top:28px;flex-wrap:wrap">${prev ? `<a class="btn ghost" href="#lesson/${prev.id}">← ${chapterShort(prev)}</a>` : `<a class="btn ghost" href="#home">← 回到复习地图</a>`}${next ? `<a class="btn ghost" href="#lesson/${next.id}">${chapterShort(next)} →</a>` : `<a class="btn primary" href="#quiz">去做综合自测 ${icon('arrow')}</a>`}</div>`;
  renderLessonTab();
}

/* ---------- 公式速查 / 收藏 ---------- */
function viewFormulas() {
  const keys = FORMULAS.map(f => f.key); let list = keys.filter(k => formulaFilter === 'all' || (formulaFilter === 'saved' ? store.saved.includes(k) : FMAP[k].ch === formulaFilter));
  const chFilters = CHAPTERS.filter(c => c.formulas.length);
  main.innerHTML = `<div class="pagehead"><div class="eyebrow">FORMULA INDEX</div><h1>公式速查</h1><p class="lead">共 ${FORMULAS.length} 组课程公式，全部注明来源。点书签收藏，点“查看资料原页”核对截图；资料没给出的显式公式不在这里硬凑。</p><div class="meta"><span class="chip teal">全部来源可追溯</span><span class="chip grey">${FORMULAS.length} 组公式</span><span class="chip grey">${store.saved.length} 组已收藏</span></div></div>
    <div class="filters"><button data-do="ffilter" data-k="all" class="${formulaFilter === 'all' ? 'active' : ''}">全部 ${FORMULAS.length}</button>${chFilters.map(c => `<button data-do="ffilter" data-k="${c.id}" class="${formulaFilter === c.id ? 'active' : ''}">${chapterTitle(c)} ${c.short} ${c.formulas.length}</button>`).join('')}<button data-do="ffilter" data-k="saved" class="${formulaFilter === 'saved' ? 'active' : ''}">${icon('bookmark')} 我的收藏 ${store.saved.length}</button></div>
    <div id="flist"></div>`;
  const draw = () => {
    if (!list.length) { $('#flist').innerHTML = `<div class="callout info">${icon('info')}<div><b>还没有收藏公式</b><div>点任意公式卡片右上角的书签即可加入收藏；也可以切换到“全部”浏览。</div></div></div>`; return; }
    if (formulaFilter === 'all' || formulaFilter === 'saved') {
      const groups = {}; list.forEach(k => { (groups[FMAP[k].ch] = groups[FMAP[k].ch] || []).push(k); });
      $('#flist').innerHTML = Object.keys(groups).map(chId => `<div class="fgroup"><h2 class="grouphead">${chapterTitle(CH(chId))} ${CH(chId).short}<span>${groups[chId].length}</span><a href="#lesson/${chId}">回章节 ${icon('arrow')}</a></h2><div class="fgrid">${groups[chId].map(k => formulaCard(FMAP[k])).join('')}</div></div>`).join('');
    } else $('#flist').innerHTML = `<div class="fgrid">${list.map(k => formulaCard(FMAP[k])).join('')}</div>`;
  };
  draw();
}
function viewSaved() {
  main.innerHTML = `<div class="pagehead"><div class="eyebrow">MY BOOKMARKS</div><h1>我的公式收藏</h1><p class="lead">${store.saved.length ? `已收藏 ${store.saved.length} 组公式 · 保存在当前浏览器中` : '还没有收藏。去公式速查里点书签，把最容易混的公式收进来。'}</p></div>${store.saved.length ? `<div class="fgrid">${FORMULAS.filter(f => store.saved.includes(f.key)).map(f => formulaCard(f)).join('')}</div>` : `<div class="callout info">${icon('bookmark')}<div><b>收藏夹是空的</b><div>点击公式卡片右上角的书签即可加入收藏；收藏会保存在本机浏览器。</div><a class="btn primary sm" style="margin-top:10px" href="#formulas">去公式速查 ${icon('arrow')}</a></div></div>`}`;
}

/* ---------- 易错辨析 ---------- */
function viewTraps() {
  const chFilters = CHAPTERS.filter(c => TRAPS.some(t => t.ch === c.id)); const list = TRAPS.filter(t => trapFilter === 'all' || t.ch === trapFilter);
  main.innerHTML = `<div class="pagehead"><div class="eyebrow">COMMON TRAPS</div><h1>易错辨析</h1><p class="lead">${TRAPS.length} 条“错误说法 vs 正确表述”。每条都先自己判断，再点开看“错在哪、为什么”。标记为“资料冲突/待核对”的条目，考试前尤其要按老师口径确认。</p><div class="meta"><span class="chip orange">先判断，再展开</span><span class="chip grey">${TRAPS.length} 条辨析</span></div></div>
    <div class="filters"><button data-do="tfilter" data-k="all" class="${trapFilter === 'all' ? 'active' : ''}">全部 ${TRAPS.length}</button>${chFilters.map(c => `<button data-do="tfilter" data-k="${c.id}" class="${trapFilter === c.id ? 'active' : ''}">${chapterTitle(c)} ${c.short} ${TRAPS.filter(t => t.ch === c.id).length}</button>`).join('')}</div>
    <div class="traps">${list.map(trapCard).join('')}</div>`;
}
let trapRevealed = false;

/* ---------- 实验室 ---------- */
function viewLabs() {
  main.innerHTML = `<div class="pagehead"><div class="eyebrow">INTERACTIVE LAB</div><h1>交互实验室</h1><p class="lead">${LABS.length} 个可调节实验：曲线拉伸、直方图均衡/匹配、相关系数、卷积、频率域滤波器、Otsu、形态学与卷积输出尺寸。公式都来自资料；演示数据与自行设定的参数在界面中明确标注。</p><div class="meta"><span class="chip teal">无需插件</span><span class="chip grey">纯 Canvas / DOM</span><span class="chip grey">${LABS.length} 个实验</span></div></div>
    <div class="labgrid">${LABS.map(l => `<a class="labrow" href="#lab/${l.id}"><span class="lr-no">${l.no}</span><span><span class="chip grey" style="margin-bottom:4px">${l.tag}</span><h3>${l.title}</h3><p>${l.desc}</p></span><span class="lr-go">${icon('arrow')}</span></a>`).join('')}</div>`;
}
function viewLab(id) {
  const lab = LABS.find(l => l.id === id) || LABS[0]; curLab = lab.id;
  main.innerHTML = `<div class="crumb"><a href="#home">复习地图</a>${icon('chevron')}<a href="#lab">交互实验室</a>${icon('chevron')}<b>${lab.no} ${lab.title}</b></div>
    <div class="labview" id="labview"></div>
    <div style="display:flex;justify-content:space-between;gap:12px;margin-top:18px;flex-wrap:wrap"><a class="btn ghost" href="#lab">← 全部实验</a>${LABS[LABS.findIndex(l => l.id === lab.id) + 1] ? `<a class="btn ghost" href="#lab/${LABS[LABS.findIndex(l => l.id === lab.id) + 1].id}">下一个实验 →</a>` : `<a class="btn ghost" href="#quiz">去做自测 →</a>`}</div>`;
  mountLab(lab.id, $('#labview'));
  document.title = `${lab.title} · 交互实验室 · 遥感数字图像处理`;
}

/* ---------- 自测 ---------- */
function quizModeButtons(scope) {
  if (scope !== 'page') return '';
  return `<div class="quiz-modes"><button class="btn ghost sm active" data-do="qstart" data-mode="all">综合练习（${QUIZ.length} 题）</button><button class="btn ghost sm" data-do="qstart" data-mode="wrong">错题重练（${store.wrong.length} 题）</button></div>`;
}
function viewQuiz() {
  main.innerHTML = `<div class="pagehead"><div class="eyebrow">SELF CHECK</div><h1>随堂自测</h1><p class="lead">共 ${QUIZ.length} 题，按章节覆盖全部专题。选完立即判分并给出解析与出处；答错的题进入错题本，答对后自动移出。自测题为复习改编，不是原卷。</p><div class="meta"><span class="chip teal">即时解析</span><span class="chip grey">错题自动归档</span><span class="chip orange" id="wrongcount">错题 ${store.wrong.length}</span></div></div>
    <div id="quizroot"></div>`;
  const mode = new URLSearchParams((location.hash.split('?')[1] || '')).get('mode') === 'wrong' && store.wrong.length ? 'wrong' : 'all';
  quizState = { pool: mode === 'wrong' ? shuffle(QUIZ.filter(q => store.wrong.includes(q.id))) : shuffle(QUIZ), idx: 0, score: 0, answered: false, scope: 'page', mode }; renderQuiz('#quizroot');
}
function startQuizMode(mode) {
  const pool = mode === 'wrong' ? shuffle(QUIZ.filter(q => store.wrong.includes(q.id))) : shuffle(QUIZ);
  quizState = { pool, idx: 0, score: 0, answered: false, scope: 'page', mode }; renderQuiz('#quizroot');
}
function renderQuiz(sel, chapterMode) {
  const host = $(sel); if (!host || !quizState) return;
  const qz = quizState, top = chapterMode ? '' : quizModeButtons('page');
  if (!qz.pool.length) { host.innerHTML = top + `<div class="quizbox"><h2>当前没有错题</h2><p style="color:#61788a;font-size:14px;line-height:1.8">可以切回综合练习，或者从左侧目录进入章节做随堂自测。</p><div class="quiz-actions" style="justify-content:flex-start;margin-top:14px"><button class="btn primary sm" data-do="qstart" data-mode="all">做综合练习</button></div></div>`; return; }
  if (qz.idx >= qz.pool.length) {
    const n = qz.pool.length, pct = Math.round(qz.score / n * 100), msg = pct >= 90 ? '很稳！可以专攻错题和易错辨析。' : pct >= 75 ? '基础不错，把错题过一遍再练一次。' : pct >= 60 ? '有框架了，回到错题对应章节补一补。' : '别急，先回章节精讲和交互实验室把概念过一遍。';
    host.innerHTML = top + `<div class="quizbox quiz-result"><div class="score">${qz.score}<span> / ${n}</span></div><h2>本轮答对 ${qz.score} 题 · 正确率 ${pct}%</h2><p>${msg}</p><div class="quiz-actions"><button class="btn primary" data-do="qstart" data-mode="${qz.mode || 'all'}">${icon('reset')} 再练一次</button>${store.wrong.length ? `<button class="btn ghost" data-do="qstart" data-mode="wrong">只练错题（${store.wrong.length}）</button>` : ''}${chapterMode ? `<a class="btn ghost" href="#lesson/${curCh.id}">回到章节</a>` : `<a class="btn ghost" href="#lesson/${nextChapter().id}">去复习薄弱章节</a>`}</div></div>`; return;
  }
  const q = qz.pool[qz.idx], ch = CH(q.ch), progress = qz.idx / qz.pool.length * 100;
  host.innerHTML = `${top}<div class="quizbox" data-qid="${q.id}">
    <div class="quiztop"><span><span class="chip teal">${chapterTitle(ch)} ${ch.short}</span>　第 ${qz.idx + 1} / ${qz.pool.length} 题</span><span>当前答对 ${qz.score} 题</span></div>
    <div class="quizbar"><i style="width:${progress}%"></i></div>
    <h2>${q.q}</h2>
    <div class="opts">${q.opts.map((o, i) => `<button class="opt" data-do="answer" data-i="${i}"><em>${'ABCD'[i]}</em><span>${o}</span></button>`).join('')}</div>
    <div id="feedback"></div>
  </div>`;
}
function answerQuiz(i) {
  const qz = quizState; if (!qz || qz.answered) return; const q = qz.pool[qz.idx]; if (!q) return; qz.answered = true; const ok = i === q.a;
  if (ok) { qz.score++; if (store.wrong.includes(q.id)) { toggle(store.wrong, q.id); } } else if (!store.wrong.includes(q.id)) store.wrong.push(q.id);
  saveStore(); const wc = $('#wrongcount'); if (wc) wc.textContent = `错题 ${store.wrong.length}`;
  const host = $(`[data-qid="${q.id}"]`); if (!host) return;
  $$('.opt', host).forEach((b, j) => { b.disabled = true; if (j === q.a) b.classList.add('good'); else if (j === i) b.classList.add('bad'); else b.classList.add('dim'); });
  const fb = $('#feedback', host); fb.innerHTML = `<div class="quizfb"><h3 class="${ok ? 'ok' : 'no'}">${icon(ok ? 'check' : 'warning')}${ok ? '回答正确' : '正确答案是 ' + 'ABCD'[q.a] + '：' + q.opts[q.a]}</h3><p>${q.e}</p><div class="fbrow">${srcEl('出处：' + q.src)}<button class="btn ${ok ? 'dark' : 'primary'} sm" data-do="qnext">${qz.idx + 1 === qz.pool.length ? '查看本轮成绩' : '下一题'} ${icon('arrow')}</button></div></div>`;
  const nextBtn = $('[data-do="qnext"]', fb); if (nextBtn) nextBtn.focus({ preventScroll: true });
  chrome();
}

/* ---------- 资料索引 ---------- */
function viewSources() {
  const rows = [
    ['第2章 数字图像基础与图像显示', '复习.pdf p.4–113｜汇编 P.26–116', '91 页（79 矢量文字 + 12 纯图）', '文字取自 PDF 文本层，公式/示意保留原页图'],
    ['第3章 图像显示与直方图变换', '复习.pdf p.115–182｜汇编 P.117–166', '50 页', '含均衡化推导、算例与直方图匹配'],
    ['第4章 辐射传输与辐射校正', '复习.pdf p.188–245｜汇编 P.167–213', '47 页', '含统计模型、6S、MODTRAN、地形与太阳高度角'],
    ['第5章 几何校正', '复习.pdf p.246–310｜汇编 P.214–264', '51 页', '含多项式、GCP、重采样、配准与镶嵌'],
    ['第6章 空间域滤波与纹理特征', '复习.pdf p.314–378｜汇编 P.265–322', '58 页', '含噪声、卷积、平滑/锐化与 GLCM'],
    ['第7章 图像频率域滤波', '复习.pdf p.382–415｜汇编 P.323–354', '32 页', '含 DFT、低通/高通/带阻/陷波与同态滤波'],
    ['第9章 影像匹配', '第9章 影像匹配.pdf p.3–38｜汇编 P.355–390', '36 页', '原 PDF 为整页位图，无文字层'],
    ['第10章 感兴趣目标及对象提取', '第10章 …提取.pdf p.4–78｜汇编 P.391–459', '69 页', '原 PDF 为整页位图，无文字层'],
    ['第11章 遥感云计算', '第11章 遥感云计算.pdf p.3–24｜汇编 P.460–481', '22 页', '原 PDF 为整页位图，无文字层'],
    ['第12章 深度学习与遥感图像处理', '第12章 …处理.pdf p.3–24｜汇编 P.482–502', '21 页', '原 PDF 为整页位图，无文字层'],
    ['第13章 深度学习与遥感图像处理', '13-1～13-4 PDF + 复习.pdf p.417–461｜汇编 P.503–664', '162 页（35 矢量文字 + 127 纯图）', '13.1–13.4 为整页位图；13.5 有文本层；导航编号按文件名 13.1–13.4 编排']
  ];
  const audits = [
    ['fine', '资料收录范围', '本网站只基于《遥感数字图像处理_复习资料汇编.pptx》与同目录原始讲义（《复习.pdf》及第9–13章各 PDF）。第1章、第8章、原目录第11章“遥感图像分类”在资料目录中没有独立讲义，本汇编未收录，本站不补写。', '说明_README.md｜汇编 P.2'],
    ['fine', '整页位图章节的核对方式', '第9–13章原始 PDF 每页只有整页位图，无文字层。本站对关键公式与结论采用“原页图像逐页核对”的方式整理，并保留对应原页截图供回查；若与任课老师口径不同，请以原始讲义与老师说明为准。', '说明_README.md｜第9–13章 PDF'],
    ['conflict', 'L₂ / L₃ 符号冲突', '三部分辐射（直接反射、邻近反射、大气程辐射）的物理概念一致，但编号在资料内部冲突：汇编 P.189 记 L₂=邻近反射、L₃=大气程辐射；P.193 把大气程辐射记作 L₂；P.194 把邻近反射记作 L₃。本站公式卡保留 P.215 记法并逐处标注。', '复习.pdf p.215、p.222、p.224｜汇编 P.189、P.193–194'],
    ['conflict', '中值滤波的“卷积/非线性”表述', '汇编 P.291 同时列出“卷积滤波”和“非线性滤波”。中值滤波按“排序取中值”定义，并非卷积；本站按“非线性滤波”讲解，并建议向老师确认。', '复习.pdf p.342｜汇编 P.291'],
    ['conflict', '直方图均衡化 int 与算例取整', '公式写作 int[(L−1)Σnⱼ/N]，但算例把 1.4→2、3.5→4、5.18→6、6.3→7、6.72→7，实际为向上取整。本站交互实验按算例口径（向上取整）实现并显著标注，建议核对符号约定。', '复习.pdf p.158、p.161–164｜汇编 P.151–152'],
    ['conflict', 'RMS 原式未含 1/N 平均', '资料给出的几何校正 RMS 为 √[(xᵣ−xᵢ)²+(yᵣ−yᵢ)²]（单点形式，像元），未写 1/N 求和。本站保留资料原式并提醒：若按统计教材的均方根误差定义，口径需向老师确认。', '复习.pdf p.275｜汇编 P.232'],
    ['conflict', '同态滤波中 c 的取值说明', '资料原文写“c 介于 rH 和 rL 之间，且 rL<1，rH>1”，但图中示例 rL<1<rH；c 作为常数控制过渡的说明以老师口径为准。', '复习.pdf p.413｜汇编 P.352'],
    ['fine', '资料未给显式公式的内容（不补写）', '① 二维 DFT 的显式求和公式（P.326 只给性质，未印公式）；② 重采样（最近邻/双线性/三次卷积）的显式插值权值公式；③ GLCM 各统计量（对比度、熵、角二阶矩等）的显式公式；④ Roberts 算子模板；⑤ 第9章相似性度量、Harris 响应 R、SIFT 描述子的显式公式；⑥ 带阻/陷波滤波器的显式传递函数；⑦ LSTM 门控方程；⑧ LoG、Canny、形态学梯度的完整显式公式；⑨ 形态学边界提取 β(A)=A−(A⊖B)（第10章 P.458 讲的是递归搜索矢量边界）。以上仅在资料出现处讲概念与流程，不自行补公式。', '各章对应页｜详见各章“资料边界”'],
    ['fine', '资料未附答案的题目', '汇编 P.165（第3章）三道思考题、汇编 P.502（第12章）课后思考题，资料中未见参考答案。本站只转述问题或提示思考方向，不把推测写成标准答案。', '复习.pdf p.179、p.182；第12章 …处理.pdf p.24'],
    ['fine', 'GEE 代码与平台数字', '第11章 GEE 示例按汇编 P.475–476 逐行转录；平台数据量（如 GEE 超过 40PB、Landsat 1972 年至今等）为资料原文表述，未另行联网更新。', '第11章 遥感云计算.pdf p.13、p.18–19｜汇编 P.470、P.475–476']
  ];
  main.innerHTML = `<div class="pagehead"><div class="eyebrow">SOURCES & AUDIT</div><h1>资料索引与说明</h1><p class="lead">本站不是“另一本教材”，而是对给定复习资料的重新组织与交互化。下面列出每章出处、缺章范围、资料内部冲突与未给公式的内容，方便逐条回查。</p></div>
    <section class="home-sec" style="margin-top:0"><div class="sec-head"><div><div class="kicker">SOURCE MAP</div><h2>章节与出处对照</h2><p>“汇编 P.”是《遥感数字图像处理_复习资料汇编.pptx》的实际幻灯片序号，不是页脚原稿编号。</p></div></div>
      <div class="tbl src-table"><table><thead><tr><th>章节</th><th>原始出处 / 汇编页码</th><th>内容页</th><th>说明</th></tr></thead><tbody>${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('')}</tbody></table></div></section>
    <section class="home-sec"><div class="sec-head"><div><div class="kicker">AUDIT LIST</div><h2>待核对 / 资料未覆盖清单</h2><p>凡是资料没有、前后冲突或只有图示没有显式公式的地方，都在这里明示。</p></div></div>
      <div class="audit-list">${audits.map(a => `<div class="audit ${a[0]}"><span class="au-ico">${icon(a[0] === 'fine' ? 'check' : 'warning')}</span><div><h4>${a[1]}</h4><p>${a[2]}</p>${srcEl(a[3])}</div></div>`).join('')}</div></section>
    <section class="home-sec"><div class="callout info">${icon('info')}<div><b>关于交互演示与自测</b><div>交互演示中的合成场景、演示参数（如对数变换的 a、b，平滑/相关系数演示数据）均在界面中标注为演示设定，不冒充资料原图或原参数；自测题为复习改编，不是原卷。网站不加载外部字体、统计脚本或追踪代码；进度、收藏与错题只保存在当前浏览器的 localStorage 中。</div></div></div></section>`;
}

/* ---------- 弹窗：原页 / 公式 / 搜索 ---------- */
function pop(title, body, cls = '') {
  dialog.className = cls; dialog.innerHTML = `<div class="dlg"><div class="dlg-head"><h2>${title}</h2><button data-do="close" aria-label="关闭">${icon('close')}</button></div><div class="dlg-body">${body}</div></div>`;
  if (!dialog.open) dialog.showModal();
}
function closePop() { if (dialog.open) dialog.close(); }
function openFormula(key) {
  const f = FMAP[key]; if (!f) return; const ch = CH(f.ch), on = store.saved.includes(f.key);
  pop(`${icon('formula')} ${f.name}`, `<div class="fcard" style="border:0;padding:0"><div class="m">${f.expr || `<img width="960" height="540" src="${f.imgOnly}" alt="">`}</div><div class="vars">${f.vars.map(v => `<div><b>${v[0]}</b><span>${v[1]}</span></div>`).join('')}</div><div class="fc-note">${f.note}</div><div class="fc-foot">${srcEl('来源：' + f.src)}<span style="display:flex;gap:6px;flex-wrap:wrap">${f.proof ? `<button class="fc-btn" data-do="proof" data-key="${f.key}">${icon('eye')}查看资料原页</button>` : ''}<button class="fc-btn" data-do="mark" data-key="${f.key}">${icon('bookmark')}${on ? '取消收藏' : '收藏'}</button><a class="fc-btn" href="#formulas/${f.key}" data-do="golink">${icon('arrow')}在公式速查中打开</a></span></div></div>`);
}
function openProof(key) {
  const f = FMAP[key]; if (!f || !f.proof) return;
  pop(`${icon('eye')} ${f.name} · 资料原页`, `<img class="proofimg" src="${f.proof}" alt="${esc(f.name)} 资料原页截图" loading="lazy"><div class="proofcap">${f.proofCap}。${f.src}</div><div class="proofmeta">${srcEl('截图仅用于核对公式与表述')}<a class="btn dark sm" href="#formulas/${f.key}" data-do="golink">在公式速查中查看 ${icon('arrow')}</a></div>`);
}
function openLab(id) {
  const lab = LABS.find(l => l.id === id); if (!lab) return;
  pop(`${icon('flask')} ${lab.no} · ${lab.title}`, `<div class="labview" id="popLab"></div>`, 'fullview');
  mountLab(lab.id, $('#popLab'));
}
let searchIndex = null;
function buildSearchIndex() {
  if (searchIndex) return searchIndex; const idx = [];
  CHAPTERS.forEach(ch => {
    idx.push({ kind: 'ch', k: '章节', title: `${chapterTitle(ch)} ${ch.title}`, sub: `${ch.source} · 汇编 ${ch.ppt}`, text: [ch.short, ch.lead, ch.hook, ...ch.blocks.map(b => [b.h, b.x, b.title, b.desc, b.body, ...(b.items || []), ...(b.rows || []).flat(), ...(b.steps || []).map(s => s.t + ' ' + s.d)].join(' ')), ...ch.boundary].join(' '), url: `#lesson/${ch.id}`, plain: '' });
  });
  FORMULAS.forEach(f => idx.push({ kind: 'fm', k: '公式', title: f.name, sub: `${chapterTitle(CH(f.ch))} · ${f.src}`, text: [f.name, plain(f.expr || ''), ...f.vars.flat(), f.note].join(' '), url: `#formulas/${f.key}` }));
  TRAPS.forEach(t => idx.push({ kind: 'tr', k: '易错', title: t.wrong, sub: t.right, text: [t.wrong, t.right, t.why, t.tag].join(' '), url: `#traps/${t.id}` }));
  LABS.forEach(l => idx.push({ kind: 'lb', k: '实验', title: l.title, sub: l.tag, text: [l.title, l.desc, l.hook, l.tag].join(' '), url: `#lab/${l.id}` }));
  searchIndex = idx.map(x => ({ ...x, plain: plain(x.title + ' ' + x.sub + ' ' + x.text), titlePlain: plain(x.title), subPlain: plain(x.sub) })); return searchIndex;
}
function hl(text, tokens) { let out = esc(text); tokens.forEach(t => { if (!t) return; const re = new RegExp('(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi'); out = out.replace(re, '<mark>$1</mark>'); }); return out; }
function searchPopup() {
  pop(`${icon('search')} 搜索全站`, `<div class="searchinput">${icon('search')}<input id="q" type="search" placeholder="试试：直方图均衡、Otsu、同态滤波、LSTM、重采样…" autocomplete="off" aria-label="搜索全站"></div><div class="searchhint"><button data-q="直方图">直方图</button><button data-q="Otsu">Otsu</button><button data-q="同态">同态滤波</button><button data-q="GCP">GCP</button><button data-q="注意力">注意力</button><button data-q="YOLO">YOLO</button><button data-q="待核对">待核对</button></div><div class="results" id="results"></div>`);
  const inp = $('#q'), res = $('#results'), idx = buildSearchIndex();
  function run() {
    const raw = inp.value.trim().toLowerCase(), tokens = raw.split(/\s+/).filter(Boolean);
    if (!tokens.length) { res.innerHTML = `<div class="noresult" style="text-align:left;line-height:1.9">输入关键词搜索章节、公式、易错点与交互实验。<br>支持多个词（如“辐射 校正”），按 <kbd>/</kbd> 可随时打开搜索，<kbd>Esc</kbd> 关闭。</div>`; return; }
    const hits = idx.map(x => { const hay = x.plain.toLowerCase(); if (!tokens.every(t => hay.includes(t))) return null; let score = 0; const tp = x.titlePlain.toLowerCase(); tokens.forEach(t => { if (tp.includes(t)) score += 6; if (tp.startsWith(t)) score += 2; }); if (x.kind === 'fm') score += 2; return { x, score }; }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 28);
    if (!hits.length) { res.innerHTML = `<div class="noresult">没有找到“${esc(inp.value.trim())}”。试试更短的关键词，或去<a href="#sources" style="color:#0e7075;font-weight:650">资料索引</a>看看是否属于资料未覆盖内容。</div>`; return; }
    res.innerHTML = `<div style="font-size:11.5px;color:#8194a1;margin:0 4px 6px">找到 ${hits.length} 条结果</div>` + hits.map(({ x }) => { const mainT = hl(x.titlePlain.length > 60 ? x.titlePlain.slice(0, 58) + '…' : x.titlePlain, tokens), subT = hl(x.subPlain.length > 90 ? x.subPlain.slice(0, 88) + '…' : x.subPlain, tokens); return `<a class="result" href="${x.url}" data-do="golink"><span class="r-kind ${x.kind}">${x.k}</span><span><b>${mainT}</b><small>${subT}</small></span></a>`; }).join('');
  }
  inp.addEventListener('input', run); $$('.searchhint button', dialog).forEach(b => b.onclick = () => { inp.value = b.dataset.q; run(); inp.focus(); });
  run(); setTimeout(() => inp.focus(), 30);
}

/* ---------- 路由 ---------- */
function parseHash() {
  const h = location.hash.replace(/^#/, ''); const [rawPath, sub] = h.split('/'); const path = rawPath.split('?')[0];
  let r = ['home', 'lesson', 'formulas', 'lab', 'traps', 'quiz', 'sources', 'saved'].includes(path) ? path : 'home';
  return { r, sub: decodeURIComponent(sub || '') };
}
function render() {
  closePop(); document.body.classList.remove('drawer', 'no-scroll', 'full');
  const { r, sub } = parseHash(); let redirect = null;
  if (r === 'lesson') { const ch = CH(sub); if (!ch) redirect = `#lesson/${store.last && CH(store.last) ? store.last : CHAPTERS[0].id}`; else { if (curCh && curCh.id === ch.id) { /* 同一章重新进入时保留 tab？ */ } else lessonTab = 0; curCh = ch; store.last = ch.id; saveStore(); } }
  route = r; pendingTrap = null; pendingFormula = null;
  if (r === 'formulas') { pendingFormula = sub || null; if (pendingFormula && FMAP[pendingFormula] && formulaFilter !== 'all' && formulaFilter !== FMAP[pendingFormula].ch) formulaFilter = 'all'; }
  if (r === 'traps') { if (sub && TRAPS.find(t => t.id === sub)) { pendingTrap = sub; trapFilter = 'all'; } }
  if (r === 'lab') curLab = sub || null;
  document.body.classList.toggle('full', r === 'home');
  chrome();
  ({ home: viewHome, lesson: () => viewLesson(CH(sub) ? sub : store.last), formulas: viewFormulas, lab: () => viewLab(sub || ''), traps: viewTraps, quiz: viewQuiz, sources: viewSources, saved: viewSaved })[r]();
  const titles = { home: '复习地图', lesson: curCh ? `${chapterTitle(curCh)} ${curCh.title}` : '章节精讲', formulas: '公式速查', lab: curLab ? (LABS.find(l => l.id === curLab) || LABS[0]).title : '交互实验室', traps: '易错辨析', quiz: '随堂自测', sources: '资料索引与说明', saved: '我的公式收藏' };
  document.title = `${titles[r] || '复习地图'} · 遥感数字图像处理`;
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  if (pendingTrap) { const el = document.getElementById('trap-' + pendingTrap); if (el) { el.open = true; el.scrollIntoView({ block: 'center', behavior: 'instant' }); } }
  if (pendingFormula) { const jump = () => { const el = document.getElementById('f-' + pendingFormula); if (el) el.scrollIntoView({ block: 'start', behavior: 'instant' }); else toast('没有找到该公式'); }; requestAnimationFrame(jump); setTimeout(jump, 180); }
  const active = $('.side-ch.active'); if (active) { const r = active.getBoundingClientRect(); if (r.bottom > innerHeight - 20 || r.top < 90) active.scrollIntoView({ block: 'center', behavior: 'instant' }); }
  if (redirect) location.hash = redirect;
}

/* ---------- 事件 ---------- */
document.addEventListener('click', e => {
  const a = e.target.closest('a');
  if (a && a.getAttribute('href') && a.getAttribute('href').startsWith('#')) {
    const h = a.getAttribute('href');
    if (a.dataset.do === 'golink') { closePop(); if (h === location.hash) { render(); e.preventDefault(); } return; }
    if (h === location.hash && !h.includes('?')) { /* let hashchange or re-render */ }
    if (dialog.open) closePop();
    document.body.classList.remove('drawer');
    return;
  }
  const b = e.target.closest('[data-do]'); if (!b) return; const cmd = b.dataset.do, key = b.dataset.key, n = +(b.dataset.i || b.dataset.n || 0);
  switch (cmd) {
    case 'menu': document.body.classList.toggle('drawer'); break;
    case 'search': searchPopup(); break;
    case 'saved': if (location.hash === '#saved') render(); else location.hash = 'saved'; break;
    case 'close': closePop(); break;
    case 'ltab': lessonTab = n; renderLessonTab(); break;
    case 'done': { const id = b.dataset.id || (curCh && curCh.id); if (!id) break; toggle(store.done, id); saveStore(); const yes = store.done.includes(id); b.classList.toggle('yes', yes); b.innerHTML = icon('check') + (yes ? '已掌握' : '标为已掌握'); chrome(); if (route === 'lesson' && curCh) { const badge = $(`.tabs button[data-i="0"]`); } toast(yes ? '已标记为掌握' : '已取消掌握'); if (route === 'home') viewHome(); if (route === 'quiz') { /* noop */ } break; }
    case 'mark': { toggle(store.saved, key); saveStore(); const on = store.saved.includes(key); $$(`.bookmark[data-key="${key}"]`).forEach(x => { x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); x.title = on ? '取消收藏' : '收藏公式'; }); const popBtn = $('.fc-btn[data-do="mark"]', dialog); if (popBtn) popBtn.innerHTML = icon('bookmark') + (on ? '取消收藏' : '收藏'); chrome(); if (route === 'saved') viewSaved(); if (route === 'formulas') { const cur = formulaFilter; formulaFilter = cur; /* refresh filter counts only */ const cnt = $('.filters [data-k="saved"]', main); if (cnt) cnt.innerHTML = `${icon('bookmark')} 我的收藏 ${store.saved.length}`; } toast(on ? (memory ? '已临时收藏（浏览器无法持久保存）' : '已加入我的收藏') : '已取消收藏'); break; }
    case 'formula': openFormula(key); break;
    case 'proof': { const f = FMAP[key]; if (f && f.proof) { if (f.imgOnly && f.proof === f.imgOnly) { /* still open */ } openProof(key); } else toast('该公式资料未附原页截图'); break; }
    case 'ffilter': formulaFilter = b.dataset.k; viewFormulas(); break;
    case 'tfilter': trapFilter = b.dataset.k; pendingTrap = null; viewTraps(); break;
    case 'qstart': startQuizMode(b.dataset.mode || 'all'); break;
    case 'answer': answerQuiz(n); break;
    case 'qnext': if (quizState) { quizState.idx++; quizState.answered = false; renderQuiz(quizState.scope === 'page' ? '#quizroot' : '#quizroot', quizState.scope !== 'page'); } break;
    case 'about': pop('资料与使用说明', `<div class="readme"><p>本站依据《遥感数字图像处理_复习资料汇编.pptx》及同目录原始讲义整理，共 ${CHAPTERS.length} 个专题、${FORMULAS.length} 组公式、${TRAPS.length} 条易错辨析、${QUIZ.length} 道改编自测题与 ${LABS.length} 个交互实验。</p><p>公式、术语、参数与结论均标注出处；“资料未覆盖/待核对”内容在对应章节与资料索引中明确列出，不自行补全。自测题为复习改编，并非原卷；交互演示中的合成数据与演示参数均在界面中标注。</p><p>按 <b>/</b> 搜索，点击公式卡片书签收藏，在章节标题旁标记掌握情况。${memory ? '当前浏览器无法持久保存记录，刷新后会重置。' : '进度、收藏与错题只保存在本机浏览器。'}</p></div>`); break;
  }
});
document.addEventListener('change', e => { /* details toggle for traps just uses native open */ });
document.addEventListener('keydown', e => {
  if (e.key === '/' && !dialog.open && !/^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || ''))) { e.preventDefault(); searchPopup(); }
  if (e.key === 'Escape') document.body.classList.remove('drawer');
});
window.addEventListener('hashchange', render);
try { $$('#topbar [data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon)); } catch { }
if ($('.searchbtn .ico-slot')) $('.searchbtn .ico-slot').innerHTML = icon('search');
$('#menu').innerHTML = icon('menu');
render();
