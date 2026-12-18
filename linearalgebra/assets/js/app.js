/* =========================================================
   线性代数 · 自习室  |  app.js
   单页应用：路由、章节、背诵、题库、实验室、学习记录、维护
   ========================================================= */
(function () {
  'use strict';

  const LA = window.LA = window.LA || {};
  const BASE_LIB = window.LA_LIBRARY || { meta: {}, questions: [] };
  const STORE_KEY = 'la_progress_v2';
  const CUSTOM_KEY = 'la_custom_questions_v1';

  /* ---------------- 基础工具 ---------------- */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const stripTags = (s) => String(s == null ? '' : s).replace(/<[^>]+>/g, ' ');
  function plainText(s) {
    return stripTags(s)
      .replace(/\$\$?/g, ' ')
      .replace(/\\[a-zA-Z]+/g, ' ')
      .replace(/\\[{}|,;!]/g, ' ')
      .replace(/[{}^_]/g, ' ')
      .replace(/&[a-z]+;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  /* 关键：HTML 中的 LaTeX 若含裸 <（如 $r(A)<n$、$a<b$），浏览器会把它当成标签开头。
     在写入 innerHTML 前，把 $...$ / $$...$$ 内的 & < > 转成实体；MathJax 读取 DOM 文本时仍是正确的 < >。 */
  function protectMath(html) {
    if (typeof html !== 'string' || html.indexOf('$') < 0) return html;
    const escMath = (s) => s
      .replace(/&(?!(?:[a-zA-Z]+|#\d+|#x[0-9a-fA-F]+);)/g, '&amp;')
      .replace(/</g, '&lt;').replace(/>/g, '&gt;');
    let out = '', i = 0; const n = html.length;
    while (i < n) {
      if (html[i] === '\\' && html[i + 1] === '$') { out += '\\$'; i += 2; continue; }
      if (html[i] === '$') {
        if (html[i + 1] === '$') {
          let j = i + 2; while (j < n - 1 && !(html[j] === '$' && html[j + 1] === '$')) j++;
          if (j < n - 1) { out += '$$' + escMath(html.slice(i + 2, j)) + '$$'; i = j + 2; continue; }
        } else {
          let j = i + 1, found = -1;
          while (j < n) { if (html[j] === '\\') { j += 2; continue; } if (html[j] === '$') { found = j; break; } j++; }
          if (found > 0) { out += '$' + escMath(html.slice(i + 1, found)) + '$'; i = found + 1; continue; }
        }
      }
      out += html[i]; i++;
    }
    return out;
  }
  function mapStrings(obj, fn) { const r = {}; Object.keys(obj || {}).forEach(k => r[k] = typeof obj[k] === 'string' ? fn(obj[k]) : obj[k]); return r; }
  function sanitizeQuestion(q) {
    return Object.assign({}, q, {
      stem: protectMath(q.stem || ''), answer: protectMath(q.answer || ''), keyPoint: protectMath(q.keyPoint || ''),
      options: mapStrings(q.options || {}, protectMath),
      steps: (q.steps || []).map(s => ({ title: protectMath(s.title || '步骤'), html: protectMath(s.html || '') })),
      pitfalls: (q.pitfalls || []).map(protectMath),
      wrongOptions: mapStrings(q.wrongOptions || {}, protectMath)
    });
  }
  function sanitizeSection(sec) {
    sec.content = protectMath(sec.content || '');
    sec.intro = protectMath(sec.intro || '');
    sec.recite = (sec.recite || []).map(r => ({ q: protectMath(r.q || ''), a: protectMath(r.a || '') }));
    sec.examples = (sec.examples || []).map(ex => Object.assign({}, ex, {
      title: protectMath(ex.title || ''), prompt: protectMath(ex.prompt || ''), steps: (ex.steps || []).map(protectMath),
      answer: protectMath(ex.answer || ''), tip: protectMath(ex.tip || '')
    }));
    sec.objectives = (sec.objectives || []).map(protectMath);
    sec.pitfalls = (sec.pitfalls || []).map(protectMath);
    sec.summary = (sec.summary || []).map(protectMath);
    return sec;
  }
  function truncate(s, n) { s = String(s == null ? '' : s); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function escapeReg(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function highlight(text, kw) {
    const safe = esc(text);
    if (!kw) return safe;
    try { return safe.replace(new RegExp(escapeReg(esc(kw)), 'gi'), m => '<mark>' + m + '</mark>'); } catch (e) { return safe; }
  }
  function fmtDate(ts) {
    const d = new Date(ts || Date.now());
    const p = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function todayKey() { return fmtDate(Date.now()); }
  function debounce(fn, ms) { let t; return function () { const a = arguments, c = this; clearTimeout(t); t = setTimeout(() => fn.apply(c, a), ms); }; }
  let toastTimer = null;
  function toast(msg) {
    const el = $('#toast'); if (!el) return;
    el.textContent = msg; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }
  function typeset(el) {
    if (!window.MathJax) return Promise.resolve();
    const target = el || $('#app');
    const run = () => {
      try {
        if (MathJax.typesetClear) { /* 无需清理旧节点，节点已被替换 */ }
        return MathJax.typesetPromise([target]).catch(err => console.warn('MathJax typeset error', err));
      } catch (e) { console.warn(e); return Promise.resolve(); }
    };
    if (MathJax.startup && MathJax.startup.promise) return MathJax.startup.promise.then(run);
    return run();
  }
  function download(filename, text, mime) {
    const blob = new Blob([text], { type: (mime || 'application/json') + ';charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 200);
  }

  /* ---------------- 数据准备 ---------------- */
  const CHAPTER_MAP = {};
  const SECTION_MAP = {};
  const FLAT_SECTIONS = [];
  (LA.chapters || []).forEach(ch => {
    CHAPTER_MAP[ch.id] = ch;
    (ch.sections || []).forEach((sec, idx) => {
      sanitizeSection(sec);
      sec.chapterId = ch.id; sec.chapterTitle = ch.title; sec.chapterNum = ch.num; sec.color = ch.color; sec._idx = idx;
      SECTION_MAP[sec.id] = sec; FLAT_SECTIONS.push(sec);
    });
  });
  const SECTION_CHAPTER_BY_PREFIX = { det: 'ch1', mat: 'ch2', eq: 'ch3', vec: 'ch4', eig: 'ch5', quad: 'ch6', app: 'ch7' };
  const KAOYAN_SECTION_MAP_JS = {
    'math2-2026|9': 'mat-3', 'math2-2026|16': 'quad-3', 'math2-2026|22': 'vec-3',
    'math2-2025|8': 'eig-1', 'math2-2025|9': 'mat-4', 'math2-2025|16': 'eq-3', 'math2-2025|22': 'quad-3',
    'math2-2024|9': 'mat-3', 'math2-2023|22': 'eig-2', 'math2-2022|8': 'eig-2'
  };
  const CHAPTER_FALLBACK_JS = { '行列式': 'det-1', '矩阵': 'mat-1', '向量组与线性方程组': 'vec-1', '特征值与特征向量': 'eig-1', '二次型': 'quad-1' };

  function loadProgress() {
    const def = { version: 2, sections: {}, recited: {}, questions: {}, visits: {}, lastSection: null };
    try {
      const raw = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
      if (raw && typeof raw === 'object') return Object.assign(def, raw, {
        sections: raw.sections || {}, recited: raw.recited || {}, questions: raw.questions || {}, visits: raw.visits || {}
      });
    } catch (e) { /* ignore */ }
    return def;
  }
  function saveProgress() { try { localStorage.setItem(STORE_KEY, JSON.stringify(progress)); } catch (e) { /* ignore quota */ } }
  function loadCustom() {
    try { const a = JSON.parse(localStorage.getItem(CUSTOM_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
  }
  function saveCustom(arr) { try { localStorage.setItem(CUSTOM_KEY, JSON.stringify(arr)); } catch (e) { toast('浏览器存储空间不足，自定义题库未保存'); } }

  const progress = loadProgress();
  const state = {
    questions: [], finalPapers: [], kaoyanPapers: [], custom: loadCustom(),
    ui: { openChapters: {}, current: '', learnTocHandler: null, cleanups: [] }
  };

  function logVisit() {
    const k = todayKey(); progress.visits[k] = (progress.visits[k] || 0) + 1; saveProgress();
  }
  function rebuildData() {
    const base = BASE_LIB.questions || [];
    const customMap = new Map(state.custom.map(q => [q.id, q]));
    const baseMetaFinal = {}; (BASE_LIB.meta.finalPapers || []).forEach(m => baseMetaFinal[m.paperId] = m);
    const baseMetaKao = {}; (BASE_LIB.meta.kaoyanPapers || []).forEach(m => baseMetaKao[m.paperId] = m);
    const qs = base.filter(q => !customMap.has(q.id)).concat(state.custom).map(sanitizeQuestion);
    state.questions = qs;
    // 期末卷元数据
    const fMap = {};
    qs.filter(q => q.examType === 'final').forEach(q => {
      if (!fMap[q.paperId]) {
        const bm = baseMetaFinal[q.paperId] || {};
        fMap[q.paperId] = { paperId: q.paperId, title: bm.title || q.paperTitle || q.paperId, shortTitle: bm.shortTitle || q.paperShort || q.paperId, subtitle: bm.subtitle || (q.examType === 'final' ? '期末模拟卷' : ''), source: bm.source || '', order: bm.order || q.paperOrder || 99, count: 0 };
      }
      fMap[q.paperId].count++;
    });
    state.finalPapers = Object.values(fMap).sort((a, b) => (a.order - b.order) || a.paperId.localeCompare(b.paperId));
    // 考研卷元数据
    const kMap = {};
    qs.filter(q => q.examType === 'kaoyan').forEach(q => {
      if (!kMap[q.paperId]) {
        const bm = baseMetaKao[q.paperId] || {};
        kMap[q.paperId] = { paperId: q.paperId, title: bm.title || q.paperTitle || q.paperId, shortTitle: bm.shortTitle || q.paperShort || q.paperId, year: q.year || bm.year || 0, subject: q.subject || bm.subject || '', order: (q.paperOrder != null ? q.paperOrder : (bm.order != null ? bm.order : 0)), count: 0 };
      }
      kMap[q.paperId].count++;
    });
    state.kaoyanPapers = Object.values(kMap).sort((a, b) => (b.year - a.year) || a.paperId.localeCompare(b.paperId));
  }

  function questionsBySection(secId) { return state.questions.filter(q => q.sectionRef === secId); }
  function finalCount() { return state.questions.filter(q => q.examType === 'final').length; }
  function kaoyanCount() { return state.questions.filter(q => q.examType === 'kaoyan').length; }
  function totalRecite() { let n = 0; FLAT_SECTIONS.forEach(s => n += (s.recite || []).length); return n; }
  function recitedCount() { let n = 0; FLAT_SECTIONS.forEach((s, si) => (s.recite || []).forEach((_, i) => { if (progress.recited[s.id + '#' + i]) n++; })); return n; }
  function doneSectionsCount() { return FLAT_SECTIONS.filter(s => progress.sections[s.id] && progress.sections[s.id].done).length; }
  function questionStats(list) {
    const st = { known: 0, fuzzy: 0, unknown: 0, attempted: 0, fav: 0 };
    (list || state.questions).forEach(q => { const p = progress.questions[q.id]; if (!p) return; if (p.fav) st.fav++; if (p.status && p.status !== 'none') { st[p.status] = (st[p.status] || 0) + 1; st.attempted++; } });
    return st;
  }
  function chapterStats(ch) {
    const secs = ch.sections || [];
    const doneSec = secs.filter(s => progress.sections[s.id] && progress.sections[s.id].done).length;
    let recTotal = 0, recDone = 0;
    secs.forEach(s => (s.recite || []).forEach((_, i) => { recTotal++; if (progress.recited[s.id + '#' + i]) recDone++; }));
    const qs = state.questions.filter(q => q.chapter === ch.id);
    const qst = questionStats(qs);
    return { totalSec: secs.length, doneSec, recTotal, recDone, qTotal: qs.length, qKnown: qst.known, qAttempted: qst.attempted };
  }
  function typeLabel(t) { return t === '选择' ? '选择题' : t === '填空' ? '填空题' : '解答题'; }
  function stars(n) { n = Math.max(1, Math.min(3, n || 1)); return '★'.repeat(n) + '☆'.repeat(3 - n); }

  /* ---------------- 路由 ---------------- */
  function parseRoute() {
    let hash = location.hash || '#/home';
    if (!hash.startsWith('#')) hash = '#' + hash;
    let body = hash.slice(1);
    if (!body.startsWith('/')) body = '/' + body;
    const qi = body.indexOf('?');
    const path = qi >= 0 ? body.slice(0, qi) : body;
    const qs = new URLSearchParams(qi >= 0 ? body.slice(qi + 1) : '');
    const parts = path.split('/').filter(Boolean).map(p => { try { return decodeURIComponent(p); } catch (e) { return p; } });
    return { path: parts, query: qs, raw: hash };
  }
  function navigate(hash, replace) {
    if (!hash.startsWith('#')) hash = '#' + hash;
    if (location.hash === hash) { renderRoute(); return; }
    if (replace && history.replaceState) { history.replaceState(null, '', hash); renderRoute(); }
    else location.hash = hash;
  }
  function qsBuild(params) {
    const p = new URLSearchParams();
    Object.keys(params).forEach(k => { const v = params[k]; if (v !== undefined && v !== null && v !== '' && v !== 'all') p.set(k, v); });
    const s = p.toString(); return s ? '?' + s : '';
  }
  function runCleanups() {
    (state.ui.cleanups || []).forEach(fn => { try { fn(); } catch (e) { /* ignore */ } });
    state.ui.cleanups = [];
  }
  function onRouteChange() {
    runCleanups();
    document.body.classList.remove('nav-open');
    logVisit();
    renderRoute();
  }

  /* ---------------- 侧边栏 ---------------- */
  function navLink(href, label, icon, active, count) {
    return '<a class="nav-link' + (active ? ' active' : '') + '" href="' + href + '"><span class="ico">' + icon + '</span><span>' + label + '</span>' + (count !== undefined && count !== null ? '<span class="count">' + count + '</span>' : '') + '</a>';
  }
  function renderSidebar(route) {
    route = route || parseRoute();
    const path = route.path[0] || 'home';
    const q = route.query;
    const activeSec = path === 'learn' ? route.path[1] : '';
    let h = '';
    h += '<div class="nav-group-label">开始</div>';
    h += navLink('#/home', '学习首页', '⌂', path === 'home');
    h += navLink('#/progress', '学习记录', '◔', path === 'progress');
    h += '<div class="nav-group-label">章节精讲</div>';
    LA.chapters.forEach(ch => {
      const containsActive = ch.id === (SECTION_MAP[activeSec] && SECTION_MAP[activeSec].chapterId);
      const open = containsActive || state.ui.openChapters[ch.id];
      const done = (ch.sections || []).filter(s => progress.sections[s.id] && progress.sections[s.id].done).length;
      h += '<div class="chapter-nav' + (open ? ' open' : '') + '" data-chapter="' + ch.id + '">';
      h += '<button class="chapter-toggle" type="button" aria-expanded="' + (open ? 'true' : 'false') + '"><span class="ch-num">' + esc(ch.num.replace('第', '').replace('章', '')) + '章</span><span>' + esc(ch.title) + '</span><span class="chev">▸</span></button>';
      h += '<div class="sub">';
      (ch.sections || []).forEach(sec => {
        const sd = progress.sections[sec.id];
        h += '<a class="nav-link' + (sec.id === activeSec ? ' active' : '') + (sd && sd.done ? ' done' : '') + '" href="#/learn/' + sec.id + '"><span class="dot"></span><span>' + esc(sec.num) + ' ' + esc(sec.title) + '</span></a>';
      });
      h += '</div></div>';
    });
    h += '<div class="nav-group-label">题库与工具</div>';
    h += navLink('#/exams?tab=final', '期末题库', '▤', path === 'exams' && (q.get('tab') || 'final') === 'final', finalCount());
    h += navLink('#/exams?tab=kaoyan', '考研题库', '◆', path === 'exams' && q.get('tab') === 'kaoyan', kaoyanCount());
    h += navLink('#/recite', '概念背诵', '✎', path === 'recite');
    h += navLink('#/labs', '交互实验室', '⚗', path === 'labs');
    h += navLink('#/admin', '更新维护', '⚙', path === 'admin');
    const box = $('#sidebarNav'); box.innerHTML = h;
    // 当前章节默认展开
    if (activeSec && SECTION_MAP[activeSec]) state.ui.openChapters[SECTION_MAP[activeSec].chapterId] = true;
    $$('.chapter-toggle', box).forEach(btn => {
      btn.addEventListener('click', () => {
        const wrap = btn.closest('.chapter-nav'); const id = wrap.getAttribute('data-chapter');
        const willOpen = !wrap.classList.contains('open');
        wrap.classList.toggle('open', willOpen); state.ui.openChapters[id] = willOpen; btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      });
    });
  }

  /* =========================================================
     首页
     ========================================================= */
  function viewHome() {
    const stats = questionStats();
    const totalQ = state.questions.length;
    const nextSec = FLAT_SECTIONS.find(s => !(progress.sections[s.id] && progress.sections[s.id].done)) || FLAT_SECTIONS[0];
    const lastSec = progress.lastSection && SECTION_MAP[progress.lastSection] ? SECTION_MAP[progress.lastSection] : null;
    const doneSec = doneSectionsCount(), totalSec = FLAT_SECTIONS.length, recDone = recitedCount(), recTotal = totalRecite();
    let h = '';
    h += '<section class="hero">';
    h += '<div class="eyebrow">线性代数 · 期末与考研 · 零基础友好</div>';
    h += '<h1>把线代学成一张地图，<br>从“看懂”到“会做”。</h1>';
    h += '<p class="hero-lead">每一节都从大白话和生活案例讲起，重点概念配可拖动的 JS 实验；概念背诵、例题练习、期末模拟卷与考研真题分开练。不贴 PPT 原图，公式本地渲染，打开就能学。</p>';
    h += '<div class="hero-actions">';
    h += '<a class="btn primary" href="#/learn/' + nextSec.id + '">' + (doneSec > 0 ? '继续学习：' + esc(nextSec.num) + ' ' + esc(nextSec.title) : '从 1.1 开始学习') + ' →</a>';
    if (lastSec) h += '<a class="btn ghost" href="#/learn/' + lastSec.id + '">上次学到 ' + esc(lastSec.num) + '</a>';
    h += '<a class="btn warm" href="#/exams?tab=final">刷期末模拟卷</a><a class="btn ghost" href="#/recite">背概念卡片</a></div>';
    h += '<div class="hero-stats">';
    h += '<div class="hero-stat"><b>' + LA.chapters.length + ' 章 ' + totalSec + ' 节</b><span>概念 + 生活案例 + 实验</span></div>';
    h += '<div class="hero-stat"><b>' + finalCount() + ' 道</b><span>期末模拟题（5 套）</span></div>';
    h += '<div class="hero-stat"><b>' + kaoyanCount() + ' 道</b><span>考研真题（2022–2026）</span></div>';
    h += '<div class="hero-stat"><b>' + recTotal + ' 张</b><span>概念背诵卡片</span></div>';
    h += '</div></section>';

    h += '<section class="home-section"><div class="home-section-head"><div><h2>一条不绕弯的复习路线</h2><p>先理解，再背诵，再动手，最后上真题。每一步都在本站内完成。</p></div></div>';
    h += '<div class="route-grid">';
    const routes = [
      ['01', '搭框架', '按“行列式 → 矩阵 → 方程组 → 向量组 → 特征值 → 二次型”的顺序学，每节先看大白话，再拖动实验找感觉。', '#/learn/det-1'],
      ['02', '背概念', '用“概念背诵”卡片自测：先自己说一遍，再点开核对。通勤、排队时都能背，背熟的自动打勾。', '#/recite'],
      ['03', '做例题', '每节的例题可以一步一步展开，不跳步；先自己写，再点“下一步”核对，卡住就回到概念卡。', '#/learn/eq-1'],
      ['04', '刷真题', '期末 5 套模拟卷 + 2022–2026 考研真题；按卷、按章节、按掌握程度筛选，逐步展开解析。', '#/exams?tab=final']
    ];
    routes.forEach(r => { h += '<a class="route-card" href="' + r[4] + '" style="text-decoration:none;color:inherit"><span class="route-arrow">↗</span><div class="route-num">' + r[0] + '</div><h3>' + r[1] + '</h3><p>' + r[2] + '</p></a>'; });
    h += '</div></section>';

    h += '<section class="home-section"><div class="home-section-head"><div><h2>七章内容地图</h2><p>点击章节卡片进入学习；右上角显示你的学习进度。</p></div><a class="btn sm ghost" href="#/progress">查看学习记录 →</a></div>';
    h += '<div class="chapter-grid">';
    LA.chapters.forEach(ch => {
      const cs = chapterStats(ch);
      const pct = cs.totalSec ? Math.round(cs.doneSec / cs.totalSec * 100) : 0;
      const targetSec = (ch.sections || []).find(s => !(progress.sections[s.id] && progress.sections[s.id].done)) || (ch.sections || [])[0];
      h += '<a class="chapter-card" href="#/learn/' + targetSec.id + '" style="--ch-color:' + ch.color + '">';
      h += '<div class="chapter-card-top"><span class="ch-tag">' + esc(ch.num) + '</span><span class="small muted">' + cs.totalSec + ' 节 · ' + cs.qTotal + ' 道相关真题</span></div>';
      h += '<h3>' + esc(ch.title) + '</h3><p class="ch-sub">' + esc(ch.subtitle || '') + '</p>';
      h += '<div class="ch-topics">' + (ch.topics || []).slice(0, 4).map(t => '<span>' + esc(t) + '</span>').join('') + '</div>';
      h += '<div class="ch-foot"><div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div><span>' + cs.doneSec + '/' + cs.totalSec + ' 节</span><span class="ch-cta">' + (cs.doneSec === cs.totalSec ? '复习 →' : (cs.doneSec > 0 ? '继续 →' : '开始 →')) + '</span></div>';
      h += '</a>';
    });
    h += '</div></section>';

    h += '<section class="home-section"><div class="overview-grid">';
    h += '<div class="card panel"><div class="panel-head"><h3>题库速览</h3><a class="small" href="#/exams?tab=final">进入题库 →</a></div>';
    h += '<div class="stat-row" style="margin-bottom:14px"><div class="stat-box"><b>' + finalCount() + '</b><span>期末题</span></div><div class="stat-box"><b>' + kaoyanCount() + '</b><span>考研题</span></div><div class="stat-box"><b>' + stats.known + '</b><span>已掌握</span></div><div class="stat-box"><b>' + (stats.fuzzy + stats.unknown) + '</b><span>需复习</span></div></div>';
    h += '<div class="paper-list">';
    state.finalPapers.forEach(p => {
      const list = state.questions.filter(q => q.examType === 'final' && q.paperId === p.paperId); const st = questionStats(list);
      h += '<a class="paper-row" href="#/exams?tab=final&paper=' + encodeURIComponent(p.paperId) + '"><div class="pr-main"><div class="pr-title">' + esc(p.title) + '</div><div class="pr-sub">' + p.count + ' 题 · 已掌握 ' + st.known + ' · 需复习 ' + (st.fuzzy + st.unknown) + '</div></div><span class="pr-go">去练习 →</span></a>';
    });
    state.kaoyanPapers.forEach(p => {
      const list = state.questions.filter(q => q.examType === 'kaoyan' && q.paperId === p.paperId); const st = questionStats(list);
      h += '<a class="paper-row" href="#/exams?tab=kaoyan&year=' + encodeURIComponent(p.year) + '"><div class="pr-main"><div class="pr-title">' + esc(p.title) + '</div><div class="pr-sub">' + p.count + ' 题 · 已掌握 ' + st.known + ' · 需复习 ' + (st.fuzzy + st.unknown) + '</div></div><span class="pr-go">去练习 →</span></a>';
    });
    h += '</div></div>';
    h += '<div class="stack">';
    h += '<div class="card panel"><div class="panel-head"><h3>你的学习进度</h3><a class="small" href="#/progress">详细统计 →</a></div>';
    h += '<div class="ch-progress-list">';
    const rows = [['章节学完', doneSec, totalSec], ['概念背熟', recDone, recTotal], ['题目掌握', stats.known, totalQ], ['题目练习过', stats.attempted, totalQ]];
    rows.forEach(r => { const pct = r[2] ? Math.round(r[1] / r[2] * 100) : 0; h += '<div class="ch-progress-row"><span class="cpr-name">' + r[0] + '</span><div class="progress-track"><div class="progress-fill' + (r[0] === '概念背熟' ? ' warm' : '') + '" style="width:' + pct + '%"></div></div><span class="cpr-val">' + r[1] + ' / ' + r[2] + '</span></div>'; });
    h += '</div><div class="row" style="margin-top:14px"><a class="btn sm primary" href="#/recite">继续背概念</a><a class="btn sm" href="#/exams?tab=final&status=review">复习需巩固的题</a></div></div>';
    h += '<div class="card panel"><div class="panel-head"><h3>使用小贴士</h3></div><ul class="check-list" style="margin:0"><li>公式显示不出来？确认 <span class="code-inline">assets/vendor/tex-svg.js</span> 没有被删除。</li><li>学习记录只存在当前浏览器；换设备前可在“学习记录”里导出 JSON。</li><li>新增试卷：看“更新维护”页，或运行 <span class="code-inline">python tools/update.py add-kaoyan 新卷.json</span>。</li></ul></div>';
    h += '</div></div></section>';
    return h;
  }

  /* =========================================================
     章节学习页
     ========================================================= */
  function goExam(tab, id, secId) {
    const args = { tab: tab, focus: id }; if (secId) args.sec = secId;
    return '#/exams' + qsBuild(args);
  }
  function viewLearn(secId, query) {
    const sec = SECTION_MAP[secId];
    if (!sec) return '<div class="empty-state"><b>没有找到这一节</b>它可能已被移动。 <a href="#/home">回到首页</a></div>';
    const ch = CHAPTER_MAP[sec.chapterId];
    const idx = FLAT_SECTIONS.indexOf(sec);
    const prev = idx > 0 ? FLAT_SECTIONS[idx - 1] : null;
    const next = idx < FLAT_SECTIONS.length - 1 ? FLAT_SECTIONS[idx + 1] : null;
    const sd = progress.sections[sec.id] || {};
    const rel = questionsBySection(sec.id);
    // 记录最近学习
    progress.lastSection = sec.id; saveProgress();
    let h = '<div class="learn-layout"><div class="learn-main">';
    h += '<header class="learn-head">';
    h += '<div class="section-kicker"><span class="eyebrow">' + esc(ch.num) + ' · ' + esc(ch.title) + '</span><span class="chip">' + esc(sec.num) + '</span><span class="chip">约 ' + (sec.minutes || 15) + ' 分钟</span><span class="chip amber">重要度 ' + stars(sec.importance) + '</span></div>';
    h += '<h1>' + esc(sec.num) + ' ' + esc(sec.title) + '</h1>';
    h += '<p class="subtitle">' + esc(sec.subtitle || '') + '</p>';
    h += '<div class="learn-meta">' + (sec.tags || []).map(t => '<span class="chip">#' + esc(t) + '</span>').join('') + '</div>';
    h += '<div class="learn-actions"><button class="btn ' + (sd.done ? '' : 'primary') + '" type="button" id="markDoneBtn">' + (sd.done ? '✓ 已学完（点击取消）' : '标记本节已学完') + '</button><a class="btn" href="#reciteSec" data-scroll="reciteSec">去背概念</a><a class="btn" href="#examplesSec" data-scroll="examplesSec">去做例题</a><a class="btn ghost" href="#relatedSec" data-scroll="relatedSec">相关真题 ' + rel.length + ' 道 →</a></div>';
    h += '</header>';
    h += '<div class="learn-intro"><p class="lead">' + (sec.intro || '') + '</p>' + ((sec.objectives || []).length ? '<ul class="objectives">' + sec.objectives.map(o => '<li>' + o + '</li>').join('') + '</ul>' : '') + '</div>';
    h += '<div class="prose" id="conceptProse">' + (sec.content || '') + '</div>';

    // 概念背诵
    h += '<section class="content-block" id="reciteSec"><h2 class="block-title"><span class="bt-num">背</span>概念背诵</h2><p class="block-desc">先遮住答案，用自己的话回答一遍，再点“看答案”核对；会的点右上角 ✓，不会的回到上面概念精读。</p>';
    h += '<div class="recite-grid" id="secReciteGrid">';
    (sec.recite || []).forEach((r, i) => {
      const key = sec.id + '#' + i; const ok = !!progress.recited[key];
      h += '<div class="recite-card' + (ok ? ' recited' : '') + '" data-rkey="' + key + '"><div class="corner-act"><button class="icon-btn star' + (ok ? ' on' : '') + '" type="button" data-recite-check="' + key + '" title="我背熟了" aria-label="我背熟了">✓</button></div>';
      h += '<div class="recite-q"><span class="rq-no">' + (i + 1) + '.</span> ' + r.q + '</div>';
      h += '<div class="recite-actions"><button class="btn xs" type="button" data-reveal="' + key + '">看答案</button><span class="recite-hint">点击卡片也可展开</span></div>';
      h += '<div class="recite-back">' + r.a + '</div></div>';
    });
    h += '</div></section>';

    // 例题练习
    h += '<section class="content-block" id="examplesSec"><h2 class="block-title"><span class="bt-num">例</span>例题练习</h2><p class="block-desc">先自己在草稿纸上做，再逐步点开步骤核对；每一步都写全了，不跳步。做错时回到对应概念卡。</p>';
    (sec.examples || []).forEach((ex, ei) => {
      h += '<article class="example-card" data-ex="' + ei + '">';
      h += '<div class="example-head"><span class="ex-tag">例 ' + (ei + 1) + '</span><div><h4>' + (ex.title || '') + '</h4></div></div>';
      h += '<div class="example-body"><div class="example-prompt">' + ex.prompt + '</div><div class="example-steps" data-role="steps"></div><div class="example-answer" data-role="answer" hidden><b>答案：</b>' + ex.answer + (ex.tip ? '<div class="example-tip"><b>方法提示：</b>' + ex.tip + '</div>' : '') + '</div>';
      h += '<div class="example-foot"><button class="btn sm primary" type="button" data-ex-next>开始第 1 步</button><button class="btn sm" type="button" data-ex-all>显示全部步骤</button><button class="btn sm ghost" type="button" data-ex-reset>重做</button><span class="example-progress" data-role="progress">共 ' + (ex.steps || []).length + ' 步</span></div></div></article>';
    });
    h += '</section>';

    // 易错与小结
    h += '<section class="content-block" id="summarySec"><h2 class="block-title"><span class="bt-num">结</span>易错点与本节小结</h2>';
    if ((sec.pitfalls || []).length) h += '<div class="callout warn"><span class="callout-label">易错提醒</span><ul>' + sec.pitfalls.map(p => '<li>' + p + '</li>').join('') + '</ul></div>';
    if ((sec.summary || []).length) h += '<div class="formula-card"><div class="fc-title">本节必须带走</div><ul style="margin:.2em 0;padding-left:1.25em">' + sec.summary.map(s => '<li>' + s + '</li>').join('') + '</ul></div>';
    h += '</section>';

    // 相关真题
    h += '<section class="content-block" id="relatedSec"><h2 class="block-title"><span class="bt-num">真</span>相关真题与练习</h2><p class="block-desc">这些题直接用到本节知识；点击去题库，答案与逐步解析已展开，建议先自己做再核对。</p>';
    if (rel.length) {
      h += '<div class="related-list">';
      rel.forEach(q => {
        h += '<a class="related-item" href="' + goExam(q.examType, q.id, sec.id) + '"><div class="rel-main"><div class="rel-title"><span class="chip ' + (q.examType === 'final' ? 'warm' : 'blue') + '">' + (q.examType === 'final' ? '期末' : '考研') + '</span> ' + esc(q.label) + ' · ' + typeLabel(q.type) + '</div><div class="rel-stem">' + q.stem + '</div></div><span class="rel-go">去做 →</span></a>';
      });
      h += '</div>';
    } else {
      h += '<div class="empty-state">本节暂无直接关联的真题；可以先去“交互实验室”或“概念背诵”巩固。</div>';
    }
    h += '</section>';

    // 笔记
    h += '<section class="content-block" id="notesSec"><h2 class="block-title"><span class="bt-num">记</span>我的笔记</h2><div class="notes-box"><textarea id="secNote" placeholder="写下自己的理解、易错点、记忆口诀……（自动保存在本机浏览器）">' + esc(sd.note || '') + '</textarea><div class="notes-meta"><span id="noteStatus">' + (sd.note ? '已保存 · 最后更新 ' + fmtDate(sd.updated) : '还没有笔记') + '</span><span>只保存在本机</span></div></div></section>';

    // 上/下一节
    h += '<nav class="sec-nav">';
    if (prev) h += '<a href="#/learn/' + prev.id + '"><span class="sn-label">← 上一节</span><span class="sn-title">' + esc(prev.num) + ' ' + esc(prev.title) + '</span></a>'; else h += '<span class="placeholder"></span>';
    if (next) h += '<a class="next" href="#/learn/' + next.id + '"><span class="sn-label">下一节 →</span><span class="sn-title">' + esc(next.num) + ' ' + esc(next.title) + '</span></a>'; else h += '<a class="next" href="#/exams?tab=final"><span class="sn-label">全部学完 →</span><span class="sn-title">去刷期末模拟卷</span></a>';
    h += '</nav></div>';

    // 右侧 TOC
    h += '<aside class="learn-toc" id="learnToc"><div class="toc-title">本节导航</div><a href="javascript:void(0)" data-toc="conceptProse">概念精讲</a><a href="javascript:void(0)" data-toc="reciteSec">概念背诵</a><a href="javascript:void(0)" data-toc="examplesSec">例题练习</a><a href="javascript:void(0)" data-toc="summarySec">易错与小结</a><a href="javascript:void(0)" data-toc="relatedSec">相关真题</a><a href="javascript:void(0)" data-toc="notesSec">我的笔记</a><div id="tocSub" style="margin-top:6px;border-top:1px dashed var(--line);padding-top:6px"></div></aside>';
    h += '</div>';
    return h;
  }

  function initLearn(secId) {
    const sec = SECTION_MAP[secId]; if (!sec) return;
    // 给概念区 h3 加编号与 id，生成子目录
    const prose = $('#conceptProse'); const subToc = $('#tocSub');
    if (prose) {
      let n = 0;
      $$('h3', prose).forEach(h3 => {
        n++; h3.id = 'concept-h-' + n;
        if (!h3.querySelector('.h-num')) { const span = document.createElement('span'); span.className = 'h-num'; span.textContent = '0' + n; h3.insertBefore(span, h3.firstChild); }
        if (subToc) { const a = document.createElement('a'); a.href = 'javascript:void(0)'; let t = plainText(h3.textContent).replace(/^0?\d+\s*/, '').replace(/\s+/g, ' ').trim(); a.textContent = t.slice(0, 26); a.title = t; a.setAttribute('data-toc', 'concept-h-' + n); subToc.appendChild(a); }
      });
    }
    // 目录点击：只滚动，不改变 hash 路由（避免 href="#..." 把单页路由带偏）
    const tocClick = (e) => { const a = e.target.closest && e.target.closest('#learnToc a'); if (!a) return; e.preventDefault(); const el = document.getElementById(a.getAttribute('data-toc')); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    const tocBox = $('#learnToc'); if (tocBox) tocBox.addEventListener('click', tocClick);
    // 平滑滚动按钮
    $$('[data-scroll]', $('#app')).forEach(a => a.addEventListener('click', (e) => { e.preventDefault(); const id = a.getAttribute('data-scroll'); const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }));

    // 标记完成
    const markBtn = $('#markDoneBtn');
    if (markBtn) markBtn.addEventListener('click', () => {
      const cur = progress.sections[secId] || {};
      cur.done = !cur.done; cur.updated = Date.now(); progress.sections[secId] = cur; saveProgress();
      markBtn.textContent = cur.done ? '✓ 已学完（点击取消）' : '标记本节已学完';
      markBtn.classList.toggle('primary', !cur.done);
      renderSidebar(); toast(cur.done ? '已标记本节学完，进度已保存' : '已取消“学完”标记');
    });

    // 背诵卡
    $$('#secReciteGrid .recite-card').forEach(card => {
      const back = $('.recite-back', card);
      const toggle = () => { card.classList.toggle('revealed'); const btn = $('[data-reveal]', card); if (btn) btn.textContent = card.classList.contains('revealed') ? '收起答案' : '看答案'; if (card.classList.contains('revealed')) typeset(back); };
      card.addEventListener('click', (e) => { if (e.target.closest('button')) return; toggle(); });
      const rb = $('[data-reveal]', card); if (rb) rb.addEventListener('click', (e) => { e.stopPropagation(); toggle(); });
      const cb = $('[data-recite-check]', card); if (cb) cb.addEventListener('click', (e) => {
        e.stopPropagation(); const key = cb.getAttribute('data-recite-check');
        if (progress.recited[key]) delete progress.recited[key]; else progress.recited[key] = true;
        saveProgress(); const ok = !!progress.recited[key]; card.classList.toggle('recited', ok); cb.classList.toggle('on', ok);
        toast(ok ? '已记为“背熟了”' : '已取消“背熟了”标记');
      });
    });

    // 例题逐步展开
    const examples = sec.examples || [];
    $$('.example-card', $('#examplesSec')).forEach(card => {
      const ei = parseInt(card.getAttribute('data-ex'), 10); const ex = examples[ei];
      const stepsBox = $('[data-role=steps]', card), ansBox = $('[data-role=answer]', card), progEl = $('[data-role=progress]', card);
      const nextBtn = $('[data-ex-next]', card), allBtn = $('[data-ex-all]', card), resetBtn = $('[data-ex-reset]', card);
      let shown = 0; const total = (ex.steps || []).length;
      function updateUI() {
        const remain = total - shown;
        progEl.textContent = total ? '已展开 ' + shown + ' / ' + total + ' 步' : '暂无步骤';
        nextBtn.disabled = shown >= total;
        nextBtn.textContent = shown === 0 ? '开始第 1 步' : (shown < total ? '下一步（第 ' + (shown + 1) + ' 步）→' : '已全部展开');
        allBtn.disabled = shown >= total;
        if (shown >= total) ansBox.hidden = false;
      }
      function showNext(count) {
        const target = Math.min(total, shown + (count || 1));
        for (let i = shown; i < target; i++) {
          const d = document.createElement('div'); d.className = 'ex-step'; d.innerHTML = '<div class="ex-step-title">第 ' + (i + 1) + ' 步</div><div class="ex-step-body">' + ex.steps[i] + '</div>';
          stepsBox.appendChild(d); typeset(d);
        }
        shown = target;
        if (shown >= total) { ansBox.hidden = false; typeset(ansBox); }
        updateUI();
      }
      nextBtn.addEventListener('click', () => showNext(1));
      allBtn.addEventListener('click', () => showNext(total - shown));
      resetBtn.addEventListener('click', () => { shown = 0; stepsBox.innerHTML = ''; ansBox.hidden = true; nextBtn.textContent = '开始第 1 步'; updateUI(); });
      updateUI();
    });

    // 笔记自动保存
    const noteEl = $('#secNote'); const noteStatus = $('#noteStatus');
    if (noteEl) {
      const saveNote = debounce(() => {
        const cur = progress.sections[secId] || {}; cur.note = noteEl.value; cur.updated = Date.now(); progress.sections[secId] = cur; saveProgress();
        if (noteStatus) noteStatus.textContent = '已保存 · 最后更新 ' + fmtDate(cur.updated);
      }, 450);
      noteEl.addEventListener('input', saveNote);
    }

    // TOC 高亮
    const tocLinks = $$('#learnToc a');
    const targets = tocLinks.map(a => document.getElementById(a.getAttribute('data-toc'))).filter(Boolean);
    let ticking = false;
    const onScroll = () => {
      if (ticking) return; ticking = true;
      requestAnimationFrame(() => {
        ticking = false; let active = null;
        targets.forEach(el => { const r = el.getBoundingClientRect(); if (r.top <= 120) active = el.id; });
        tocLinks.forEach(a => a.classList.toggle('active', a.getAttribute('data-toc') === active));
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true }); state.ui.cleanups.push(() => window.removeEventListener('scroll', onScroll));
    onScroll();
    // 如果有锚点 query.anchor，滚动
    const anchor = new URLSearchParams(location.hash.split('?')[1] || '').get('anchor');
    if (anchor) { const el = document.getElementById(anchor); if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120); }
  }

  /* =========================================================
     概念背诵页
     ========================================================= */
  function viewRecite(query) {
    const q0 = query.get('q') || '';
    let h = '<div class="page-head"><div class="eyebrow">概念背诵手册</div><h1>先背下来，再做题</h1><p>把每一节最重要的问题做成卡片：先自己回答，再点“看答案”。会的打 ✓，不会的回到对应小节；背熟状态会自动保存。</p></div>';
    h += '<div class="recite-toolbar"><div class="row"><span class="small"><b id="reciteDoneCount">' + recitedCount() + '</b> / ' + totalRecite() + ' 张已背熟</span><div class="progress-track" style="max-width:220px"><div class="progress-fill warm" id="reciteProgressBar" style="width:' + (totalRecite() ? Math.round(recitedCount() / totalRecite() * 100) : 0) + '%"></div></div><span class="small muted" id="reciteFound"></span><span class="grow"></span><button class="btn sm" type="button" id="revealAllBtn">全部显示答案</button><button class="btn sm ghost" type="button" id="hideAllBtn">全部收起</button></div>';
    h += '<div class="row" style="margin-top:6px"><div class="chips" id="reciteChapterFilter"><button class="chip active" data-ch="all" type="button">全部章节</button>' + LA.chapters.map(ch => '<button class="chip" data-ch="' + ch.id + '" type="button">' + esc(ch.num) + ' ' + esc(ch.title) + '</button>').join('') + '</div><input type="search" id="reciteSearch" placeholder="搜索概念关键词…" value="' + esc(q0) + '" style="height:34px;border:1px solid var(--line-strong);border-radius:99px;padding:0 14px;background:#fff;font-size:.86rem;min-width:200px;flex:1;max-width:300px"></div></div>';
    h += '<div id="reciteList">';
    LA.chapters.forEach(ch => {
      let chHtml = '<section class="recite-sec" data-ch="' + ch.id + '"><div class="recite-sec-head"><span class="rsh-num">' + esc(ch.num) + '</span><h3>' + esc(ch.title) + '</h3><a href="#/learn/' + ch.sections[0].id + '">进入章节 →</a></div>';
      ch.sections.forEach(sec => {
        chHtml += '<div class="recite-group" data-ch="' + ch.id + '" data-sec="' + sec.id + '"><div class="recite-sec-head" style="margin-top:18px"><span class="rsh-num">' + esc(sec.num) + '</span><h3 style="font-size:.98rem">' + esc(sec.title) + '</h3><a href="#/learn/' + sec.id + '">回看概念 →</a></div><div class="recite-grid">';
        (sec.recite || []).forEach((r, i) => {
          const key = sec.id + '#' + i; const ok = !!progress.recited[key];
          chHtml += '<div class="recite-card' + (ok ? ' recited' : '') + '" data-rkey="' + key + '" data-search="' + esc(plainText(r.q + ' ' + r.a) + ' ' + sec.title + ' ' + sec.num) + '"><div class="corner-act"><button class="icon-btn star' + (ok ? ' on' : '') + '" type="button" data-recite-check="' + key + '" title="我背熟了">✓</button></div>';
          chHtml += '<div class="recite-q"><span class="rq-no">' + esc(sec.num) + ' · ' + (i + 1) + '</span>' + r.q + '</div>';
          chHtml += '<div class="recite-actions"><button class="btn xs" type="button" data-reveal="' + key + '">看答案</button></div>';
          chHtml += '<div class="recite-back">' + r.a + '</div></div>';
        });
        chHtml += '</div></div>';
      });
      chHtml += '</section>'; h += chHtml;
    });
    h += '</div>';
    return h;
  }

  function currentReciteQuery() { const p = new URLSearchParams(location.hash.split('?')[1] || ''); return p.get('q') || ''; }
  function filterRecite() {
    const kw = ($('#reciteSearch') && $('#reciteSearch').value || '').trim().toLowerCase();
    const ch = state.ui.reciteChapter || 'all';
    let found = 0;
    $$('#reciteList .recite-group').forEach(group => {
      const gch = group.getAttribute('data-ch'); let visible = 0;
      $$('.recite-card', group).forEach(card => {
        const matchCh = ch === 'all' || gch === ch;
        const matchKw = !kw || (card.getAttribute('data-search') || '').toLowerCase().includes(kw);
        const show = matchCh && matchKw; card.style.display = show ? '' : 'none'; if (show) { visible++; found++; }
      });
      group.style.display = visible ? '' : 'none';
      // 检查该 section group 的标题（在 group 内）
    });
    // 章节标题：看该章是否还有可见卡片
    $$('#reciteList .recite-sec').forEach(secEl => {
      const anyCard = $$('.recite-card', secEl).some(c => c.style.display !== 'none');
      secEl.style.display = anyCard ? '' : 'none';
    });
    const foundEl = $('#reciteFound'); if (foundEl) foundEl.textContent = '当前显示 ' + found + ' 张';
  }
  function updateReciteCounters() {
    const total = totalRecite(), done = recitedCount();
    const dc = $('#reciteDoneCount'), bar = $('#reciteProgressBar'); if (dc) dc.textContent = done; if (bar) bar.style.width = (total ? Math.round(done / total * 100) : 0) + '%';
  }
  function initRecite() {
    state.ui.reciteChapter = 'all';
    const search = $('#reciteSearch'); if (search) { search.addEventListener('input', debounce(filterRecite, 120)); }
    $$('#reciteChapterFilter .chip').forEach(btn => btn.addEventListener('click', () => { state.ui.reciteChapter = btn.getAttribute('data-ch'); $$('#reciteChapterFilter .chip').forEach(b => b.classList.toggle('active', b === btn)); filterRecite(); }));
    const revealAll = $('#revealAllBtn'), hideAll = $('#hideAllBtn');
    function setAll(open) {
      $$('#reciteList .recite-card').forEach(card => { if (card.style.display === 'none') return; card.classList.toggle('revealed', open); const b = $('[data-reveal]', card); if (b) b.textContent = open ? '收起答案' : '看答案'; if (open) typeset($('.recite-back', card)); });
    }
    if (revealAll) revealAll.addEventListener('click', () => setAll(true));
    if (hideAll) hideAll.addEventListener('click', () => setAll(false));
    $$('#reciteList .recite-card').forEach(card => {
      const back = $('.recite-back', card);
      const toggle = () => { card.classList.toggle('revealed'); const btn = $('[data-reveal]', card); if (btn) btn.textContent = card.classList.contains('revealed') ? '收起答案' : '看答案'; if (card.classList.contains('revealed')) typeset(back); };
      card.addEventListener('click', e => { if (e.target.closest('button')) return; toggle(); });
      const rb = $('[data-reveal]', card); if (rb) rb.addEventListener('click', e => { e.stopPropagation(); toggle(); });
      const cb = $('[data-recite-check]', card); if (cb) cb.addEventListener('click', e => {
        e.stopPropagation(); const key = cb.getAttribute('data-recite-check');
        if (progress.recited[key]) delete progress.recited[key]; else progress.recited[key] = true;
        saveProgress(); const ok = !!progress.recited[key]; card.classList.toggle('recited', ok); cb.classList.toggle('on', ok); updateReciteCounters();
      });
    });
    filterRecite();
  }

  /* =========================================================
     题库页（期末 + 考研）
     ========================================================= */
  function examParams() {
    const p = new URLSearchParams(location.hash.split('?')[1] || '');
    return {
      tab: p.get('tab') === 'kaoyan' ? 'kaoyan' : 'final', paper: p.get('paper') || 'all', year: p.get('year') || 'all',
      type: p.get('type') || 'all', chapter: p.get('chapter') || 'all', status: p.get('status') || 'all',
      fav: p.get('fav') === '1' ? '1' : '', sec: p.get('sec') || '', q: p.get('q') || '',
      focus: p.get('focus') || '', page: Math.max(1, parseInt(p.get('page') || '1', 10) || 1)
    };
  }
  function examHash(patch, base) {
    const cur = base || examParams(); const p = Object.assign({}, cur, patch);
    // 切换试卷/年份时清空页码与焦点
    if (patch && ('tab' in patch || 'paper' in patch || 'year' in patch || 'type' in patch || 'chapter' in patch || 'status' in patch || 'fav' in patch || 'sec' in patch || 'q' in patch) && !('focus' in patch)) { p.focus = ''; if (!('page' in patch)) p.page = 1; }
    const out = {};
    if (p.tab && p.tab !== 'final') out.tab = p.tab;
    ['paper', 'year', 'type', 'chapter', 'status', 'sec', 'q', 'focus', 'page'].forEach(k => { const v = p[k]; if (v && v !== 'all' && !(k === 'page' && Number(v) === 1)) out[k] = v; });
    if (p.fav === '1') out.fav = '1';
    if (out.paper === 'all') delete out.paper; if (out.year === 'all') delete out.year;
    return '#/exams' + qsBuild(out);
  }
  function filterQuestions(p) {
    let list = state.questions.filter(q => q.examType === p.tab);
    if (p.tab === 'final') { if (p.paper !== 'all') list = list.filter(q => q.paperId === p.paper); }
    else { if (p.year !== 'all') list = list.filter(q => String(q.year) === String(p.year)); }
    if (p.type !== 'all') list = list.filter(q => q.type === p.type);
    if (p.chapter !== 'all') list = list.filter(q => q.chapter === p.chapter);
    if (p.sec) list = list.filter(q => q.sectionRef === p.sec);
    if (p.status === 'review') list = list.filter(q => { const s = progress.questions[q.id] && progress.questions[q.id].status; return s === 'fuzzy' || s === 'unknown'; });
    else if (p.status === 'todo') list = list.filter(q => !(progress.questions[q.id] && progress.questions[q.id].status));
    else if (p.status !== 'all') list = list.filter(q => progress.questions[q.id] && progress.questions[q.id].status === p.status);
    if (p.fav === '1') list = list.filter(q => progress.questions[q.id] && progress.questions[q.id].fav);
    const kw = (p.q || '').trim().toLowerCase();
    if (kw) list = list.filter(q => plainText([q.label, q.stem, q.answer, q.keyPoint, (q.tags || []).join(' '), q.knowledgePoint || ''].join(' ')).toLowerCase().includes(kw) || (q.tags || []).some(t => String(t).toLowerCase().includes(kw)));
    if (p.tab === 'final') list.sort((a, b) => (a.paperOrder - b.paperOrder) || (a.id.localeCompare(b.id, 'zh', { numeric: true })));
    else list.sort((a, b) => ((b.year || 0) - (a.year || 0)) || (Number(a.no) - Number(b.no)));
    return list;
  }
  function optionKeys(opts) { return Object.keys(opts || {}); }
  function renderQuestionCard(q) {
    const pq = progress.questions[q.id] || {};
    const isFinal = q.examType === 'final';
    let h = '<article class="q-card" id="q-' + esc(q.id) + '" data-qid="' + esc(q.id) + '">';
    h += '<div class="q-head">';
    h += '<span class="chip ' + (isFinal ? 'warm' : 'blue') + '">' + (isFinal ? '期末' : '考研') + '</span>';
    h += '<span class="chip">' + esc(q.paperShort || q.paperId) + '</span>';
    h += '<span class="chip">第 ' + esc(q.no) + ' 题</span>';
    h += '<span class="chip">' + typeLabel(q.type) + (q.score ? ' · ' + q.score + ' 分' : '') + '</span>';
    h += '<span class="chip amber" title="难度">' + stars(q.difficulty) + '</span>';
    h += '<span class="q-id">' + esc(q.id) + '</span>';
    h += '<button class="icon-btn star' + (pq.fav ? ' on' : '') + '" type="button" data-qfav="' + esc(q.id) + '" title="收藏这题" aria-label="收藏这题">★</button>';
    h += '</div><div class="q-body">';
    h += '<div class="q-stem">' + String(q.stem || '').replace(/\n+/g, '<br>') + '</div>';
    const keys = optionKeys(q.options);
    if (keys.length) h += '<div class="q-options">' + keys.map(k => '<div class="q-option"><span class="opt-key">' + esc(k) + '.</span><span>' + q.options[k] + '</span></div>').join('') + '</div>';
    h += '<div class="q-toolbar"><button class="btn sm primary" type="button" data-qtoggle="' + esc(q.id) + '">查看答案与解析</button>';
    h += '<span class="small muted">' + (q.sectionRef && SECTION_MAP[q.sectionRef] ? '关联：<a href="#/learn/' + q.sectionRef + '">' + esc(SECTION_MAP[q.sectionRef].num + ' ' + SECTION_MAP[q.sectionRef].title) + '</a>' : '') + '</span>';
    h += '<div class="q-status-group" role="group" aria-label="掌握程度"><button class="q-status-btn known' + (pq.status === 'known' ? ' on' : '') + '" type="button" data-qstatus="known" data-qid="' + esc(q.id) + '">会做</button><button class="q-status-btn fuzzy' + (pq.status === 'fuzzy' ? ' on' : '') + '" type="button" data-qstatus="fuzzy" data-qid="' + esc(q.id) + '">卡壳</button><button class="q-status-btn unknown' + (pq.status === 'unknown' ? ' on' : '') + '" type="button" data-qstatus="unknown" data-qid="' + esc(q.id) + '">不会</button></div>';
    h += '</div>';
    // 解析区
    const steps = q.steps || [];
    h += '<div class="q-solution" data-solution="' + esc(q.id) + '" hidden>';
    h += '<div class="ans-box"><span class="ans-label">答案</span>' + q.answer + '</div>';
    if (q.keyPoint) h += '<div class="keypoint-box"><span class="kp-label">关键思路</span>' + q.keyPoint + '</div>';
    if (steps.length) {
      h += '<div class="sol-steps" data-solsteps="' + esc(q.id) + '">';
      steps.forEach((s, i) => { h += '<div class="sol-step" data-step="' + i + '" hidden><div class="ss-title"><span class="ss-dot">' + (i + 1) + '</span>' + esc(s.title || ('第 ' + (i + 1) + ' 步')) + '</div><div class="ss-body">' + s.html + '</div></div>'; });
      h += '</div><div class="sol-more"><button class="btn xs primary" type="button" data-solnext="' + esc(q.id) + '">展开下一步</button><button class="btn xs" type="button" data-solall="' + esc(q.id) + '">展开全部步骤</button><span class="small muted" data-solprog="' + esc(q.id) + '">0 / ' + steps.length + ' 步</span></div>';
    } else { h += '<div class="small muted" style="margin-top:8px">本题暂无分步解析。</div>'; }
    if ((q.pitfalls || []).length) h += '<div class="pitfalls"><b>易错提醒</b><ul>' + q.pitfalls.map(p => '<li>' + p + '</li>').join('') + '</ul></div>';
    const wkeys = optionKeys(q.wrongOptions);
    if (wkeys.length) h += '<details class="wrong-opt" style="margin-top:10px"><summary style="cursor:pointer;font-weight:700;color:var(--ink-soft)">其他选项为什么错？</summary><div style="margin-top:6px">' + wkeys.map(k => '<div><b>' + esc(k) + '：</b>' + q.wrongOptions[k] + '</div>').join('') + '</div></details>';
    h += '</div></div></article>';
    return h;
  }
  function viewExams() {
    const p = examParams();
    const list = filterQuestions(p);
    const isFinal = p.tab === 'final';
    const perPage = 8;
    let focusIndex = -1; if (p.focus) focusIndex = list.findIndex(q => q.id === p.focus);
    let page = focusIndex >= 0 ? Math.floor(focusIndex / perPage) + 1 : p.page;
    const totalPages = Math.max(1, Math.ceil(list.length / perPage));
    if (page > totalPages) page = totalPages;
    const pageList = list.slice((page - 1) * perPage, page * perPage);
    const st = questionStats(list);
    let h = '<div class="page-head"><div class="eyebrow">题库中心</div><h1>期末题 · 考研题，分开刷</h1><p>期末题来自上传的 5 套模拟卷（A1、A2、B1、B2、B3）；考研题来自“轲说专项练习卷”2022–2026 年数学二。每题都有答案、关键思路与逐步解析，建议先自己做再展开。</p></div>';
    h += '<div class="tabs"><a class="tab' + (isFinal ? ' active' : '') + '" href="' + examHash({ tab: 'final', paper: 'all', year: 'all', focus: '' }, { tab: 'final', paper: 'all', year: 'all', type: 'all', chapter: 'all', status: 'all', fav: '', sec: '', q: '', focus: '', page: 1 }) + '" style="text-decoration:none">期末题库<span class="tcount">' + finalCount() + '</span></a><a class="tab' + (!isFinal ? ' active' : '') + '" href="' + examHash({ tab: 'kaoyan', paper: 'all', year: 'all', focus: '' }, { tab: 'kaoyan', paper: 'all', year: 'all', type: 'all', chapter: 'all', status: 'all', fav: '', sec: '', q: '', focus: '', page: 1 }) + '" style="text-decoration:none">考研题库<span class="tcount">' + kaoyanCount() + '</span></a></div>';
    // 筛选面板
    h += '<div class="filter-panel">';
    h += '<div class="filter-row"><span class="filter-label">' + (isFinal ? '试卷' : '年份') + '</span><div class="chips">';
    if (isFinal) {
      h += '<a class="chip' + (p.paper === 'all' ? ' active' : '') + '" href="' + examHash({ paper: 'all' }) + '" style="text-decoration:none">全部 ' + finalCount() + '</a>';
      state.finalPapers.forEach(fp => { const cnt = state.questions.filter(q => q.examType === 'final' && q.paperId === fp.paperId).length; h += '<a class="chip' + (p.paper === fp.paperId ? ' active' : '') + '" href="' + examHash({ paper: fp.paperId }) + '" style="text-decoration:none">' + esc(fp.shortTitle || fp.paperId) + ' · ' + cnt + '</a>'; });
    } else {
      h += '<a class="chip' + (p.year === 'all' ? ' active' : '') + '" href="' + examHash({ year: 'all' }) + '" style="text-decoration:none">全部 ' + kaoyanCount() + '</a>';
      state.kaoyanPapers.forEach(kp => { h += '<a class="chip' + (String(p.year) === String(kp.year) ? ' active' : '') + '" href="' + examHash({ year: String(kp.year) }) + '" style="text-decoration:none">' + esc(kp.year) + ' ' + esc(kp.subject || '') + ' · ' + kp.count + '</a>'; });
    }
    h += '</div></div>';
    h += '<div class="filter-row"><span class="filter-label">筛选</span>';
    h += '<select id="fType" aria-label="题型"><option value="all">全部题型</option>' + ['选择', '填空', '解答'].map(t => '<option value="' + t + '"' + (p.type === t ? ' selected' : '') + '>' + typeLabel(t) + '</option>').join('') + '</select>';
    h += '<select id="fChapter" aria-label="章节"><option value="all">全部章节</option>' + LA.chapters.map(ch => '<option value="' + ch.id + '"' + (p.chapter === ch.id ? ' selected' : '') + '>' + esc(ch.num + ' ' + ch.title) + '</option>').join('') + '</select>';
    h += '<select id="fStatus" aria-label="掌握状态"><option value="all">全部状态</option><option value="todo"' + (p.status === 'todo' ? ' selected' : '') + '>未标记</option><option value="known"' + (p.status === 'known' ? ' selected' : '') + '>会做</option><option value="fuzzy"' + (p.status === 'fuzzy' ? ' selected' : '') + '>卡壳</option><option value="unknown"' + (p.status === 'unknown' ? ' selected' : '') + '>不会</option><option value="review"' + (p.status === 'review' ? ' selected' : '') + '>需复习（卡壳+不会）</option></select>';
    h += '<label class="filter-check"><input type="checkbox" id="fFav"' + (p.fav === '1' ? ' checked' : '') + '> 只看收藏</label>';
    h += '<input type="search" id="fQ" placeholder="在本类题中搜索…" value="' + esc(p.q) + '" aria-label="搜索题目">';
    h += '<button class="btn xs ghost" type="button" id="fReset">清空筛选</button></div>';
    if (p.sec && SECTION_MAP[p.sec]) h += '<div class="filter-row"><span class="filter-label">关联小节</span><span class="chip active">' + esc(SECTION_MAP[p.sec].num + ' ' + SECTION_MAP[p.sec].title) + '</span><a class="btn xs" href="' + examHash({ sec: '' }) + '">取消小节筛选</a></div>';
    h += '</div>';
    h += '<div class="exam-summary"><span>共 <b id="examTotal">' + list.length + '</b> 题 · 当前第 ' + page + ' / ' + totalPages + ' 页</span><span>已掌握 <b id="sumKnown">' + st.known + '</b> · 卡壳 <b id="sumFuzzy">' + st.fuzzy + '</b> · 不会 <b id="sumUnknown">' + st.unknown + '</b> · 未标记 <b id="sumTodo">' + (list.length - st.attempted) + '</b></span></div>';
    if (!list.length) {
      h += '<div class="empty-state"><b>没有符合条件的题目</b>试试清空筛选，或换一个试卷 / 年份。<div style="margin-top:12px"><button class="btn primary" type="button" id="emptyReset">清空全部筛选</button></div></div>';
    } else {
      h += '<div class="q-list">' + pageList.map(renderQuestionCard).join('') + '</div>';
      if (totalPages > 1) {
        h += '<div class="pagination">';
        const mk = (pg, label, disabled, active) => '<a class="page-btn' + (active ? ' active' : '') + '"' + (disabled ? ' aria-disabled="true" style="pointer-events:none;opacity:.4"' : ' href="' + examHash({ page: pg, focus: '' }) + '"') + '>' + label + '</a>';
        h += mk(page - 1, '← 上一页', page <= 1, false);
        const start = Math.max(1, page - 2), end = Math.min(totalPages, page + 2);
        if (start > 1) h += mk(1, '1', false, page === 1) + (start > 2 ? '<span class="small muted">…</span>' : '');
        for (let i = start; i <= end; i++) h += mk(i, String(i), false, i === page);
        if (end < totalPages) h += (end < totalPages - 1 ? '<span class="small muted">…</span>' : '') + mk(totalPages, String(totalPages), false, page === totalPages);
        h += mk(page + 1, '下一页 →', page >= totalPages, false);
        h += '</div>';
      }
    }
    return h;
  }

  function initExams() {
    const p = examParams();
    let list = filterQuestions(p);
    const perPage = 8; let focusIndex = p.focus ? list.findIndex(q => q.id === p.focus) : -1;
    let page = focusIndex >= 0 ? Math.floor(focusIndex / perPage) + 1 : p.page;
    const totalPages = Math.max(1, Math.ceil(list.length / perPage)); if (page > totalPages) page = totalPages;
    const pageList = list.slice((page - 1) * perPage, page * perPage);
    const focusQ = p.focus ? state.questions.find(q => q.id === p.focus) : null;
    const focusOnPage = focusQ && pageList.some(q => q.id === focusQ.id) ? focusQ : null;

    function go(patch) { navigate(examHash(patch)); }
    const fType = $('#fType'), fChapter = $('#fChapter'), fStatus = $('#fStatus'), fFav = $('#fFav'), fQ = $('#fQ');
    if (fType) fType.addEventListener('change', () => go({ type: fType.value }));
    if (fChapter) fChapter.addEventListener('change', () => go({ chapter: fChapter.value }));
    if (fStatus) fStatus.addEventListener('change', () => go({ status: fStatus.value }));
    if (fFav) fFav.addEventListener('change', () => go({ fav: fFav.checked ? '1' : '' }));
    if (fQ) {
      const submitQ = () => { const v = fQ.value.trim(); if (v !== p.q) go({ q: v }); };
      fQ.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); submitQ(); } });
      fQ.addEventListener('change', submitQ);
    }
    const reset = () => navigate('#/exams?tab=' + p.tab);
    const fReset = $('#fReset'), emptyReset = $('#emptyReset');
    if (fReset) fReset.addEventListener('click', reset); if (emptyReset) emptyReset.addEventListener('click', reset);

    function refreshSummary() {
      const st = questionStats(list);
      const map = { sumKnown: st.known, sumFuzzy: st.fuzzy, sumUnknown: st.unknown, sumTodo: list.length - st.attempted };
      Object.keys(map).forEach(id => { const el = document.getElementById(id); if (el) el.textContent = map[id]; });
      $$('.paper-row .pr-sub').forEach(() => {}); // 首页统计在重新进入时刷新
    }
    function openSolution(card) {
      const sol = $('[data-solution]', card); if (!sol) return;
      sol.hidden = false; typeset(sol);
      const steps = $$('.sol-step', sol); let shown = steps.filter(s => !s.hidden).length;
      if (steps.length && shown === 0) { steps[0].hidden = false; shown = 1; typeset(steps[0]); }
      updateStepUI(card, shown, steps.length);
      const btn = $('[data-qtoggle]', card); if (btn) btn.textContent = '收起答案与解析';
    }
    function closeSolution(card) {
      const sol = $('[data-solution]', card); if (sol) sol.hidden = true;
      const btn = $('[data-qtoggle]', card); if (btn) btn.textContent = '查看答案与解析';
    }
    function updateStepUI(card, shown, total) {
      const sol = $('[data-solution]', card); if (!sol) return;
      const next = $('[data-solnext]', sol), all = $('[data-solall]', sol), prog = $('[data-solprog]', sol);
      if (next) { next.disabled = shown >= total; next.textContent = shown >= total ? '已全部展开' : '展开下一步（第 ' + (shown + 1) + ' 步）'; }
      if (all) all.disabled = shown >= total;
      if (prog) prog.textContent = shown + ' / ' + total + ' 步';
    }
    function toggleStep(card, count) {
      const sol = $('[data-solution]', card); const steps = $$('.sol-step', sol); let shown = 0;
      steps.forEach((s, i) => { if (!s.hidden) shown++; });
      const target = Math.min(steps.length, shown + count);
      for (let i = shown; i < target; i++) { steps[i].hidden = false; typeset(steps[i]); }
      updateStepUI(card, target, steps.length);
    }
    $$('.q-card', $('#app')).forEach(card => {
      const qid = card.getAttribute('data-qid');
      const toggleBtn = $('[data-qtoggle]', card);
      if (toggleBtn) toggleBtn.addEventListener('click', () => { const sol = $('[data-solution]', card); if (sol.hidden) openSolution(card); else closeSolution(card); });
      const nextBtn = $('[data-solnext]', card); if (nextBtn) nextBtn.addEventListener('click', () => toggleStep(card, 1));
      const allBtn = $('[data-solall]', card); if (allBtn) allBtn.addEventListener('click', () => toggleStep(card, 999));
      $$('[data-qstatus]', card).forEach(btn => btn.addEventListener('click', () => {
        const status = btn.getAttribute('data-qstatus'); const cur = progress.questions[qid] || {};
        cur.status = cur.status === status ? 'none' : status; cur.updated = Date.now(); progress.questions[qid] = cur; saveProgress();
        $$('[data-qstatus]', card).forEach(b => b.classList.toggle('on', b.getAttribute('data-qstatus') === cur.status));
        refreshSummary();
        const qNow = list.find(x => x.id === qid); if (qNow) qNow._statusUpdated = true;
      }));
      const favBtn = $('[data-qfav]', card); if (favBtn) favBtn.addEventListener('click', () => {
        const cur = progress.questions[qid] || {}; cur.fav = !cur.fav; cur.updated = Date.now(); progress.questions[qid] = cur; saveProgress();
        favBtn.classList.toggle('on', !!cur.fav); toast(cur.fav ? '已收藏' : '已取消收藏');
      });
    });
    // 聚焦题目：自动展开解析
    if (focusOnPage) {
      const card = document.getElementById('q-' + focusOnPage.id);
      if (card) {
        card.classList.add('focused'); openSolution(card);
        setTimeout(() => { const r = card.getBoundingClientRect(); if (r.top < 70 || r.top > window.innerHeight * 0.55) card.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 160);
      }
    }
  }

  /* =========================================================
     交互实验室页
     ========================================================= */
  const LAB_INFO = [
    ['det-area', '行列式 = 有向面积', '1.1 行列式的概念', '拖动 2×2 矩阵元素，看平行四边形面积与 det 的关系，体会 det=0 的“压扁”。'],
    ['det-rowops', '化上三角算行列式', '1.2 行列式的性质', '一步步做倍加行变换，看行列式为什么保持不变。'],
    ['cofactor-explorer', '代数余子式删行删列', '1.3 按行（列）展开', '点击 3×3 矩阵任意格子，自动高亮余子式并计算代数余子式。'],
    ['matrix-multiply', '矩阵乘法点积器', '2.1 矩阵与运算', '修改 A、B，点击 C 的格子查看“行 × 列”的点积过程。'],
    ['transform-2d', '矩阵乘法就是平面变换', '2.1 矩阵与运算', '旋转、拉伸、剪切、镜像、压扁：看基向量和单位正方形怎么变。'],
    ['inverse-lab', '逆矩阵是撤销键', '2.2 逆矩阵', '拖动 2×2 矩阵，查看 det 与 A⁻¹；det=0 时逆矩阵消失。'],
    ['rank-lab', '向量张成的空间与秩', '2.3 矩阵的秩 / 4.2 线性相关', '拖动两个向量：不共线张成平面（秩 2），共线只张成直线（秩 1）。'],
    ['gauss-elim', '高斯消元逐步演示', '3.1–3.2 线性方程组', '切换唯一解、无穷多解、无解三个方程组，一步一步看增广矩阵化简。'],
    ['solution-structure', '通解 = 特解 + 齐次通解', '3.3 解的结构', '拖动参数 t，看解点沿直线 x+y=1 平移，齐次解方向如何决定这条直线。'],
    ['span-lab', '用两个向量拼出目标', '4.1 线性表示', '拖动系数 c₁、c₂ 拼出目标向量 b，再点“自动求解系数”。'],
    ['basis-lab', '换一组基，坐标怎么变', '4.4 基与坐标', '选择斜基，拖动目标点，看新坐标和坐标网格的变化。'],
    ['gram-schmidt', '施密特正交化：减去投影', '4.5 正交化', '拖动 v₁、v₂，看投影与正交分量如何构造出垂直方向。'],
    ['eigen-lab', '特征向量：方向不变的方向', '5.1–5.3 特征值', '旋转单位向量 v，观察 Av 何时与 v 共线；绿色/金色虚线是实特征方向。'],
    ['quadratic-lab', '二次型的图像与正定性', '第 6 章 二次型', '拖动 a、b、c，看椭圆、双曲线、平行直线与特征值符号的关系。'],
    ['markov-lab', '马尔可夫链与稳定分布', '7.1 应用', '调整留下率并播放迁移，看城市/郊区人口比例趋向特征向量 π。']
  ];
  function viewLabs(query) {
    const active = query.get('lab') || '';
    let h = '<div class="page-head"><div class="eyebrow">交互实验室</div><h1>拖动一下，比看十遍公式更懂</h1><p>下面 15 个实验全部用原生 JS + SVG 编写，不依赖任何外部插件，也不含 PPT 原图。每个实验也嵌入在对应章节里，可以单独打开反复玩。</p></div>';
    if (active && LA.labs[active]) {
      h += '<div class="lab-active" id="activeLab"><div class="row between" style="margin-bottom:8px"><span class="chip active">正在实验：' + esc(LA.labs[active].title) + '</span><a class="btn xs ghost" href="#/labs">关闭实验 ↑</a></div><div id="activeLabMount"></div></div>';
    }
    h += '<div class="lab-gallery">';
    LAB_INFO.forEach(info => {
      if (!LA.labs[info[0]]) return;
      h += '<a class="lab-gallery-item" href="#/labs?lab=' + info[0] + '"' + (active === info[0] ? ' style="border-color:var(--accent);box-shadow:var(--shadow-sm)"' : '') + '><h4><span class="lg-ico">✦</span>' + esc(info[1]) + '</h4><p>' + esc(info[3]) + '</p><div class="row between" style="margin-top:4px"><span class="small muted">' + esc(info[2]) + '</span><span class="lg-go">' + (active === info[0] ? '正在显示' : '打开实验 →') + '</span></div></a>';
    });
    h += '</div>';
    return h;
  }
  function initLabs(query) {
    const active = query.get('lab') || '';
    if (active && LA.labs[active]) {
      const mount = $('#activeLabMount'); if (mount) LA.mountLab(active, mount);
    }
  }

  /* =========================================================
     学习记录页
     ========================================================= */
  function viewProgress() {
    const st = questionStats(); const totalQ = state.questions.length;
    const doneSec = doneSectionsCount(), totalSec = FLAT_SECTIONS.length, recDone = recitedCount(), recTotal = totalRecite();
    let h = '<div class="page-head"><div class="eyebrow">学习记录</div><h1>你的复习进度与薄弱点</h1><p>这里汇总章节、背诵和刷题情况，并列出需要复习的题。数据只保存在当前浏览器（localStorage），换设备前可以导出 JSON。</p></div>';
    h += '<div class="progress-grid">';
    const cards = [
      ['章节学完', doneSec + ' / ' + totalSec, Math.round(doneSec / Math.max(1, totalSec) * 100) + '%', '点击章节页的“标记本节已学完”累计'],
      ['概念背熟', recDone + ' / ' + recTotal, Math.round(recDone / Math.max(1, recTotal) * 100) + '%', '在“概念背诵”或章节里点 ✓'],
      ['题目已掌握', st.known + ' / ' + totalQ, Math.round(st.known / Math.max(1, totalQ) * 100) + '%', '题库里标记“会做”的题目'],
      ['需要复习', String(st.fuzzy + st.unknown), '卡壳 ' + st.fuzzy + ' · 不会 ' + st.unknown, '优先重做这些题，再看解析']
    ];
    cards.forEach(c => { h += '<div class="pstat"><div class="p-label">' + c[0] + '</div><div class="p-num">' + c[1] + '</div><div class="p-sub">' + c[2] + ' · ' + c[3] + '</div></div>'; });
    h += '</div>';
    h += '<div class="overview-grid"><div class="card panel"><div class="panel-head"><h3>各章进度</h3><span class="small muted">章节 / 背诵 / 题目</span></div><div class="ch-progress-list">';
    LA.chapters.forEach(ch => {
      const cs = chapterStats(ch); const pct = Math.round(cs.doneSec / Math.max(1, cs.totalSec) * 100);
      h += '<div style="padding:8px 0;border-bottom:1px dashed var(--line)"><div class="ch-progress-row"><span class="cpr-name">' + esc(ch.num + ' ' + ch.title) + '</span><div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div><span class="cpr-val">' + cs.doneSec + '/' + cs.totalSec + ' 节</span></div><div class="small muted" style="margin:4px 0 0 162px">背诵 ' + cs.recDone + '/' + cs.recTotal + ' · 相关题掌握 ' + cs.qKnown + '/' + cs.qTotal + '</div></div>';
    });
    h += '</div></div>';
    h += '<div class="stack"><div class="card panel"><div class="panel-head"><h3>需要复习的题</h3><span class="small muted">卡壳 + 不会</span></div>';
    const review = state.questions.filter(q => { const s = progress.questions[q.id] && progress.questions[q.id].status; return s === 'fuzzy' || s === 'unknown'; }).sort((a, b) => { const sa = progress.questions[a.id].status === 'unknown' ? 0 : 1; const sb = progress.questions[b.id].status === 'unknown' ? 0 : 1; return sa - sb; });
    if (review.length) { h += '<div class="review-list">' + review.slice(0, 14).map(q => '<a class="review-item" href="' + goExam(q.examType, q.id) + '"><span class="chip ' + (progress.questions[q.id].status === 'unknown' ? 'red' : 'amber') + '">' + (progress.questions[q.id].status === 'unknown' ? '不会' : '卡壳') + '</span><span class="ri-main">' + esc(q.label) + ' · ' + plainText(q.stem).slice(0, 38) + '…</span><span class="ri-go">重做 →</span></a>').join('') + '</div>'; if (review.length > 14) h += '<div class="small muted" style="margin-top:8px">还有 ' + (review.length - 14) + ' 道，去题库筛选“需复习”查看全部。</div>'; }
    else h += '<div class="empty-state" style="padding:20px">还没有标记为“卡壳/不会”的题。<br>去题库做几题，把不会的标出来，这里会自动汇总。</div>';
    h += '</div>';
    h += '<div class="card panel"><div class="panel-head"><h3>我的收藏</h3><span class="small muted">按 ★ 收藏</span></div>';
    const favs = state.questions.filter(q => progress.questions[q.id] && progress.questions[q.id].fav);
    if (favs.length) h += '<div class="review-list">' + favs.slice(0, 12).map(q => '<a class="review-item" href="' + goExam(q.examType, q.id) + '"><span class="chip">★</span><span class="ri-main">' + esc(q.label) + ' · ' + plainText(q.stem).slice(0, 38) + '…</span><span class="ri-go">查看 →</span></a>').join('') + '</div>';
    else h += '<div class="empty-state" style="padding:20px">还没有收藏题目。点题目右上角的 ★ 即可收藏，方便考前集中回看。</div>';
    h += '</div></div></div>';
    // 最近 14 天访问
    h += '<div class="card panel" style="margin-top:16px"><div class="panel-head"><h3>最近 14 天打开记录</h3><span class="small muted">仅记录打开页面的次数</span></div><div class="visit-bars">';
    const days = []; for (let i = 13; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days.push(fmtDate(d.getTime())); }
    const maxV = Math.max(1, ...days.map(d => progress.visits[d] || 0));
    days.forEach(d => { const v = progress.visits[d] || 0; const hh = Math.round(v / maxV * 54) + (v ? 4 : 0); h += '<div class="visit-col" title="' + d + '：' + v + ' 次"><div class="visit-bar" style="height:' + hh + 'px"></div><span>' + d.slice(5) + '</span></div>'; });
    h += '</div></div>';
    h += '<div class="card panel" style="margin-top:16px"><div class="panel-head"><h3>数据管理</h3></div><div class="row"><button class="btn" type="button" id="exportProgress">导出学习记录 JSON</button><label class="btn" style="margin:0">导入学习记录<input type="file" id="importProgress" accept="application/json,.json" style="display:none"></label><span class="grow"></span><button class="btn ghost" type="button" id="resetProgress" style="color:var(--red)">重置全部进度</button></div><div class="small muted" style="margin-top:8px">重置不会删除你的自定义题库；只清空学习进度（章节完成、背诵、题目状态、笔记、访问记录）。</div></div>';
    return h;
  }
  function initProgress() {
    const exp = $('#exportProgress'); if (exp) exp.addEventListener('click', () => { download('线性代数学习记录-' + todayKey() + '.json', JSON.stringify({ kind: 'la.progress', exportedAt: new Date().toISOString(), progress: progress }, null, 2)); toast('学习记录已导出'); });
    const imp = $('#importProgress'); if (imp) imp.addEventListener('change', () => {
      const f = imp.files && imp.files[0]; if (!f) return; const r = new FileReader();
      r.onload = () => { try { const d = JSON.parse(r.result); const p = d.progress || d; if (!p || typeof p !== 'object' || !p.questions) throw new Error('格式不正确'); Object.keys(progress).forEach(k => delete progress[k]); Object.assign(progress, { version: 2, sections: {}, recited: {}, questions: {}, visits: {}, lastSection: null }, p); saveProgress(); toast('学习记录已导入'); renderRoute(); } catch (e) { toast('导入失败：' + e.message); } };
      r.readAsText(f, 'utf-8');
    });
    const reset = $('#resetProgress'); if (reset) reset.addEventListener('click', () => { if (!confirm('确定重置全部学习进度吗？此操作不可撤销（建议先导出备份）。')) return; progress.sections = {}; progress.recited = {}; progress.questions = {}; progress.visits = {}; progress.lastSection = null; saveProgress(); toast('已重置学习进度'); renderRoute(); });
  }

  /* =========================================================
     搜索页
     ========================================================= */
  function viewSearch(query) {
    const kw = (query.get('q') || '').trim();
    let h = '<div class="page-head"><div class="eyebrow">站内搜索</div><h1>' + (kw ? '搜索：“' + esc(kw) + '”' : '想找什么？') + '</h1><p>可以搜索概念名、公式关键词、题型（如“正交变换”“秩”“正定”）或真题题号（如“A1-01”）。</p></div>';
    if (!kw) return h + '<div class="empty-state">在顶部搜索框输入关键词后回车，例如：特征值、施密特、二次型、A1、2025。</div>';
    const k = kw.toLowerCase();
    const secHits = [];
    FLAT_SECTIONS.forEach(sec => {
      const text = plainText([sec.num, sec.title, sec.subtitle, sec.intro, (sec.tags || []).join(' '), (sec.objectives || []).join(' '), sec.content, (sec.recite || []).map(r => r.q + ' ' + r.a).join(' '), (sec.examples || []).map(e => e.title + ' ' + e.prompt + ' ' + (e.steps || []).join(' ')).join(' ')].join(' '));
      if (text.toLowerCase().includes(k)) secHits.push({ sec, text });
    });
    const qHits = state.questions.filter(q => plainText([q.id, q.label, q.stem, q.answer, q.keyPoint, (q.tags || []).join(' '), q.knowledgePoint || ''].join(' ')).toLowerCase().includes(k));
    const cardHits = [];
    FLAT_SECTIONS.forEach(sec => (sec.recite || []).forEach((r, i) => { if ((plainText(r.q + ' ' + r.a) + ' ' + sec.title).toLowerCase().includes(k)) cardHits.push({ sec, i, r }); }));
    h += '<div class="row small muted" style="margin-bottom:6px">找到 ' + secHits.length + ' 个小节、' + cardHits.length + ' 张概念卡、' + qHits.length + ' 道题。</div>';
    if (secHits.length) {
      h += '<div class="search-group"><h3>📖 章节与概念 <span class="small muted">' + secHits.length + '</span></h3><div class="search-result-list">';
      secHits.slice(0, 14).forEach(({ sec, text }) => {
        const i = text.toLowerCase().indexOf(k); const start = Math.max(0, i - 36); const snip = (start > 0 ? '…' : '') + text.slice(start, start + 130) + '…';
        h += '<a class="search-result" href="#/learn/' + sec.id + '"><div class="sr-title">' + esc(sec.num) + ' ' + esc(sec.title) + ' <span class="small muted">· ' + esc(sec.chapterTitle) + '</span></div><div class="sr-snippet">' + highlight(snip, kw) + '</div></a>';
      });
      h += '</div></div>';
    }
    if (cardHits.length) {
      h += '<div class="search-group"><h3>✎ 概念背诵卡 <span class="small muted">' + cardHits.length + '</span></h3><div class="search-result-list">';
      cardHits.slice(0, 12).forEach(({ sec, i, r }) => { h += '<a class="search-result" href="#/recite?q=' + encodeURIComponent(kw) + '"><div class="sr-title">' + esc(sec.num) + ' ' + esc(sec.title) + ' · 卡片 ' + (i + 1) + '</div><div class="sr-snippet">' + highlight(plainText(r.q).slice(0, 110), kw) + '</div></a>'; });
      h += '</div></div>';
    }
    if (qHits.length) {
      h += '<div class="search-group"><h3>▤ 题库 <span class="small muted">' + qHits.length + '</span></h3><div class="search-result-list">';
      qHits.slice(0, 20).forEach(q => { h += '<a class="search-result" href="' + goExam(q.examType, q.id) + '"><div class="sr-title"><span class="chip ' + (q.examType === 'final' ? 'warm' : 'blue') + '">' + (q.examType === 'final' ? '期末' : '考研') + '</span> ' + esc(q.label) + ' · ' + typeLabel(q.type) + '</div><div class="sr-snippet">' + highlight(plainText(q.stem).slice(0, 140), kw) + '</div></a>'; });
      h += '</div></div>';
    }
    if (!secHits.length && !cardHits.length && !qHits.length) h += '<div class="empty-state"><b>没有找到相关内容</b>试试更短的关键词，比如把“正交变换化二次型”换成“正交变换”或“二次型”。</div>';
    return h;
  }

  /* =========================================================
     更新维护页
     ========================================================= */
  function normalizeClientType(t) { t = String(t || ''); if (t.includes('选择')) return '选择'; if (t.includes('填空')) return '填空'; return '解答'; }
  function clientAnalysisToSteps(text, typeName) {
    if (!text) return [];
    text = String(text).replace(/\r\n/g, '\n').replace(/【分析】/g, '\n\n@@分析@@\n').replace(/【解答】/g, '\n\n@@解答@@\n');
    const blocks = text.split(/\n\s*\n/).map(s => s.trim()).filter(Boolean);
    const steps = []; let mode = '分析';
    blocks.forEach(b => {
      if (b === '@@分析@@') { mode = '分析'; return; } if (b === '@@解答@@') { mode = '解答'; return; }
      b = b.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(?<!\\)\n/g, '<br>');
      const plain = b.replace(/\*\*|<[^>]+>/g, '');
      let title = mode === '分析' ? '思路分析' : '解答步骤';
      const m = plain.match(/^第([一二三四五六七八九十]+)步/); if (m) title = '第' + m[1] + '步';
      const n = plain.match(/^[（(]\s*([1-4])\s*[）)]/); if (n) title = '第 ' + n[1] + ' 问';
      steps.push({ title: title, html: b });
    });
    return steps;
  }
  function importNormalize(obj) {
    const out = [];
    const now = Date.now();
    // 1) 原始“轲说专项练习卷”
    if (obj && (obj.kind === 'keshuo.math.exercise' || (Array.isArray(obj.questions) && obj.questions[0] && obj.questions[0].position !== undefined))) {
      (obj.questions || []).forEach(q => {
        const pid = q.paperId || ('math2-' + (q.year || 'new'));
        const idx = q.index != null ? q.index : q.position;
        const key = pid + '|' + idx;
        const sec = q.sectionRef || KAOYAN_SECTION_MAP_JS[key] || CHAPTER_FALLBACK_JS[q.chapter] || 'eq-3';
        const chapter = SECTION_CHAPTER_BY_PREFIX[sec.split('-')[0]] || 'ch2';
        const year = q.year || parseInt(String(pid).replace(/^[^0-9]*/, ''), 10) || 0;
        const subject = q.subject || '数学二';
        out.push({
          id: 'K-' + pid + '-' + idx, examType: 'kaoyan', paperId: pid, paperTitle: year + ' 年' + subject + ' · 线性代数真题（专项练习）', paperShort: year + ' ' + subject,
          year: year, subject: subject, paperOrder: -year, no: String(idx), label: year + ' ' + subject + ' 第 ' + idx + ' 题', type: normalizeClientType(q.type), score: 0,
          chapter: chapter, sectionRef: sec, difficulty: q.difficulty || (normalizeClientType(q.type) === '解答' ? 3 : 2),
          tags: [q.chapter, q.knowledgePoint].filter(Boolean), knowledgePoint: q.knowledgePoint || '', stem: q.stem || '', options: q.options || {}, answer: q.answer || '',
          keyPoint: q.keyPoint || '', steps: clientAnalysisToSteps(q.analysis || '', normalizeClientType(q.type)), pitfalls: q.pitfalls || [], wrongOptions: q.wrongOptions || {}, _sourceFile: '客户端导入'
        });
      });
      return out;
    }
    // 2) 期末卷对象
    if (obj && obj.paperId && Array.isArray(obj.questions)) {
      const pid = obj.paperId;
      obj.questions.forEach((q, i) => {
        const no = String(q.no != null ? q.no : (i + 1));
        const sec = q.sectionRef || 'mat-1'; const chapter = q.chapter || SECTION_CHAPTER_BY_PREFIX[sec.split('-')[0]] || 'ch2';
        const options = q.options || {};
        const steps = Array.isArray(q.steps) ? q.steps.map(s => typeof s === 'string' ? { title: '步骤', html: s } : { title: s.title || '步骤', html: s.html || '' }) : [];
        out.push({ id: q.id || (pid + '-' + String(i + 1).padStart(2, '0')), examType: 'final', paperId: pid, paperTitle: obj.title || ('线性代数期末模拟试卷（' + pid + '）'), paperShort: obj.shortTitle || ('期末模拟 ' + pid), paperOrder: obj.order || 99, no: no, label: no.match(/^\d+$/) ? pid + ' 第 ' + no + ' 题' : pid + ' ' + no, type: normalizeClientType(q.type), score: q.score || 0, chapter: chapter, sectionRef: sec, difficulty: q.difficulty || 2, tags: q.tags || [], stem: q.stem || '', options: options, answer: q.answer || '', keyPoint: q.keyPoint || '', steps: steps, pitfalls: q.pitfalls || [], _sourceFile: '客户端导入' });
      });
      return out;
    }
    // 3) 已规范化的题库数组 / {questions:[...]} 导出
    if (obj && Array.isArray(obj.questions)) {
      obj.questions.forEach(q => { if (q && q.id && q.examType && q.stem) out.push(q); });
      return out;
    }
    if (Array.isArray(obj)) {
      obj.forEach(q => { if (q && q.id && q.examType && q.stem) out.push(q); });
      return out;
    }
    return out;
  }
  function viewAdmin() {
    const meta = BASE_LIB.meta || {};
    const total = state.questions.length;
    let h = '<div class="page-head"><div class="eyebrow">更新维护</div><h1>题库怎么加新卷？</h1><p>本站的题库是“数据驱动”的：<span class="code-inline">sources/</span> 里每套卷一个 JSON 文件，运行一条命令重新生成 <span class="code-inline">data/library.js</span> 即可。也可以在下方直接把新 JSON 导入当前浏览器试用（存在 localStorage，适合临时预览）。</p></div>';
    h += '<div class="admin-grid">';
    // 左：导入 + 自定义题库
    h += '<div class="stack"><div class="card panel"><div class="panel-head"><h3>① 在浏览器中导入 JSON（预览 / 临时使用）</h3></div>';
    h += '<div class="drop-zone" id="dropZone"><b>把 JSON 文件拖到这里，或点击选择文件</b><br>支持：① 原始“轲说专项练习卷”格式（kind = keshuo.math.exercise）；② 本站期末卷格式（含 paperId、title、questions）；③ 本站导出的题库 JSON。<input type="file" id="adminFile" accept="application/json,.json" style="display:none"></div>';
    h += '<div id="importPreview" style="margin-top:12px"></div>';
    h += '<div class="small muted" style="margin-top:8px">导入的题会覆盖相同 id 的题目并保存在本机浏览器；清除浏览器数据会丢失。要永久发布到 GitHub Pages，请把 JSON 放进 <span class="code-inline">sources/</span> 后运行命令重建。</div></div>';
    h += '<div class="card panel"><div class="panel-head"><h3>② 当前浏览器里的自定义题目</h3><span class="small muted">' + state.custom.length + ' 题</span></div>';
    if (state.custom.length) {
      h += '<div class="overlay-list">' + state.custom.map(q => '<div class="overlay-item"><div class="oi-main"><b>' + esc(q.id) + '</b> · ' + (q.examType === 'final' ? '期末' : '考研') + ' · ' + typeLabel(q.type) + '<div class="oi-meta">' + esc(plainText(q.stem).slice(0, 64)) + '…</div></div><button class="btn xs ghost" type="button" data-delcustom="' + esc(q.id) + '" style="color:var(--red)">删除</button></div>').join('') + '</div>';
      h += '<div class="row" style="margin-top:12px"><button class="btn sm" type="button" id="exportCustom">导出全部自定义题目 JSON</button><button class="btn sm ghost" type="button" id="clearCustom" style="color:var(--red)">清空自定义题库</button></div>';
    } else {
      h += '<div class="empty-state" style="padding:20px">还没有自定义题目。<br>在线上方导入一份新卷 JSON 试试。</div>';
    }
    h += '</div></div>';
    // 右：当前题库状态 + 命令说明
    h += '<div class="stack"><div class="card panel"><div class="panel-head"><h3>③ 当前题库状态</h3><span class="chip green">校验通过</span></div>';
    h += '<div class="stat-row" style="grid-template-columns:repeat(3,1fr);margin-bottom:12px"><div class="stat-box"><b>' + finalCount() + '</b><span>期末题</span></div><div class="stat-box"><b>' + kaoyanCount() + '</b><span>考研题</span></div><div class="stat-box"><b>' + total + '</b><span>总题数</span></div></div>';
    h += '<div class="small muted" style="margin-bottom:8px">内置数据生成时间：' + esc(meta.builtAt || '未知') + ' · 校验提醒：' + ((meta.validation && meta.validation.warnings) || 0) + ' 条</div>';
    h += '<div class="table-scroll" style="margin-top:0"><table class="schema-table"><thead><tr><th>试卷</th><th>题数</th><th>来源文件</th></tr></thead><tbody>';
    state.finalPapers.forEach(fp => { const bm = (meta.finalPapers || []).find(x => x.paperId === fp.paperId); h += '<tr><td>' + esc(fp.shortTitle || fp.paperId) + '</td><td>' + fp.count + '</td><td>' + esc((bm && bm.file) || '自定义/浏览器导入') + '</td></tr>'; });
    state.kaoyanPapers.forEach(kp => { const bm = (meta.kaoyanPapers || []).find(x => x.paperId === kp.paperId); h += '<tr><td>' + esc(kp.title || kp.paperId) + '</td><td>' + kp.count + '</td><td>' + esc((bm && bm.file) || '自定义/浏览器导入') + '</td></tr>'; });
    h += '</tbody></table></div>';
    h += '<div class="row" style="margin-top:10px"><button class="btn sm" type="button" id="exportLibrary">下载当前合并题库 JSON</button></div></div>';
    h += '<div class="card panel"><div class="panel-head"><h3>④ 永久更新（GitHub Pages）</h3></div>';
    h += '<p class="small" style="margin-top:0">把新卷 JSON 放到网站根目录下任意位置，然后运行：</p>';
    h += '<div class="code-block"><span class="c"># 考研新卷（支持原始“轲说专项练习卷”JSON）</span>\npython tools/update.py add-kaoyan 新卷.json\n\n<span class="c"># 也可以直接把原始 JSON 放进 sources/kaoyan/ 再运行：</span>\npython tools/update.py build\n\n<span class="c"># 期末新卷（本站期末卷 JSON 格式）</span>\npython tools/update.py add-final 新期末卷.json\n\n<span class="c"># 只校验</span>\npython tools/update.py validate</div>';
    h += '<p class="small">脚本会自动把 JSON 写入 <span class="code-inline">sources/kaoyan/</span> 或 <span class="code-inline">sources/final/</span>，并重建 <span class="code-inline">data/library.js</span>。检查页面无误后，提交整个文件夹到 GitHub Pages 即可。</p>';
    h += '<p class="small"><b>期末卷 JSON 最少字段：</b></p><div class="table-scroll" style="margin-top:0"><table class="schema-table"><thead><tr><th>字段</th><th>说明</th></tr></thead><tbody><tr><td>paperId / title</td><td>试卷编号（如 A3）与标题</td></tr><tr><td>questions[].no / type</td><td>题号；选择 / 填空 / 解答</td></tr><tr><td>questions[].stem / options / answer</td><td>题干、选项对象（选择题）、答案</td></tr><tr><td>questions[].steps</td><td>[{title, html}]，逐步解析（HTML 中公式用 $...$）</td></tr><tr><td>questions[].sectionRef / chapter</td><td>关联小节（如 eq-3）与章节（如 ch3）</td></tr></tbody></table></div>';
    h += '<div class="callout warn" style="margin-top:12px"><span class="callout-label">转义提醒</span>手写 JSON 时，LaTeX 反斜杠必须双写：<span class="code-inline">"\\frac{1}{2}"</span>、<span class="code-inline">"\\begin{pmatrix}"</span>；单写 <span class="code-inline">"\\frac"</span> 在 JSON 中会变成换页符或报错。推荐让脚本或本站“下载当前合并题库 JSON”生成，避免手改。</div>';
    h += '</div></div></div>';
    return h;
  }
  function initAdmin() {
    let pending = null;
    const fileInput = $('#adminFile'), drop = $('#dropZone'), preview = $('#importPreview');
    function handleFile(file) {
      if (!file) return; const reader = new FileReader();
      reader.onload = () => {
        try {
          const obj = JSON.parse(String(reader.result).replace(/^\uFEFF/, ''));
          const qs = importNormalize(obj);
          if (!qs.length) throw new Error('没有识别到题目，请检查 JSON 结构（需要 kind=keshuo.math.exercise 或含 paperId、questions）');
          pending = qs;
          const byType = {}; qs.forEach(q => byType[q.examType] = (byType[q.examType] || 0) + 1);
          preview.innerHTML = '<div class="lab-msg ok"><b>识别成功：</b>共 ' + qs.length + ' 题（' + Object.keys(byType).map(k => (k === 'final' ? '期末 ' : '考研 ') + byType[k] + ' 题').join('，') + '）。<div class="row" style="margin-top:8px"><button class="btn sm primary" type="button" id="confirmImport">确认导入到浏览器（覆盖同 id 题）</button><button class="btn sm ghost" type="button" id="cancelImport">取消</button></div></div>';
          $('#confirmImport').addEventListener('click', () => {
            const map = new Map(state.custom.map(q => [q.id, q]));
            pending.forEach(q => map.set(q.id, q)); state.custom = Array.from(map.values()); saveCustom(state.custom); rebuildData(); renderSidebar(); toast('已导入 ' + pending.length + ' 道自定义题'); pending = null; renderRoute();
          });
          $('#cancelImport').addEventListener('click', () => { pending = null; preview.innerHTML = ''; if (fileInput) fileInput.value = ''; });
        } catch (e) { preview.innerHTML = '<div class="lab-msg warn">读取失败：' + esc(e.message || String(e)) + '</div>'; pending = null; }
      };
      reader.readAsText(file, 'utf-8');
    }
    if (fileInput) fileInput.addEventListener('change', () => handleFile(fileInput.files && fileInput.files[0]));
    if (drop) {
      drop.addEventListener('click', (e) => { if (e.target !== fileInput) fileInput.click(); });
      ['dragenter', 'dragover'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('drag'); }));
      ['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('drag'); }));
      drop.addEventListener('drop', e => { const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if (f) handleFile(f); });
    }
    $$('[data-delcustom]').forEach(btn => btn.addEventListener('click', () => { const id = btn.getAttribute('data-delcustom'); if (!confirm('删除自定义题目 ' + id + ' 吗？')) return; state.custom = state.custom.filter(q => q.id !== id); saveCustom(state.custom); rebuildData(); renderSidebar(); toast('已删除'); renderRoute(); }));
    const clearCustom = $('#clearCustom'); if (clearCustom) clearCustom.addEventListener('click', () => { if (!confirm('确定清空全部自定义题目吗？')) return; state.custom = []; saveCustom(state.custom); rebuildData(); renderSidebar(); toast('已清空自定义题库'); renderRoute(); });
    const expCustom = $('#exportCustom'); if (expCustom) expCustom.addEventListener('click', () => { download('linearalgebra-custom-questions.json', JSON.stringify({ kind: 'la.questions', exportedAt: new Date().toISOString(), questions: state.custom }, null, 2)); toast('自定义题目已导出'); });
    const expLib = $('#exportLibrary'); if (expLib) expLib.addEventListener('click', () => { download('linearalgebra-library-' + todayKey() + '.json', JSON.stringify({ kind: 'la.library', meta: Object.assign({}, BASE_LIB.meta, { counts: { total: state.questions.length, final: finalCount(), kaoyan: kaoyanCount() } }), questions: state.questions }, null, 2)); toast('合并题库已导出'); });
  }

  /* =========================================================
     路由渲染 & 全局初始化
     ========================================================= */
  function setTopTitle(title) {
    const el = $('#topTitle'); if (el) el.textContent = title;
    document.title = title + ' · 线性代数自习室';
  }
  function renderRoute() {
    const route = parseRoute(); const path = route.path[0] || 'home'; const app = $('#app');
    state.ui.current = route.raw;
    let html = '', title = '学习首页', narrow = false;
    try {
      if (path === 'learn') {
        const sec = SECTION_MAP[route.path[1]];
        title = sec ? sec.num + ' ' + sec.title : '章节学习';
        html = viewLearn(route.path[1], route.query);
      } else if (path === 'recite') { title = '概念背诵'; narrow = true; html = viewRecite(route.query); }
      else if (path === 'exams') { title = route.query.get('tab') === 'kaoyan' ? '考研题库' : '期末题库'; html = viewExams(); }
      else if (path === 'labs') { title = '交互实验室'; html = viewLabs(route.query); }
      else if (path === 'progress') { title = '学习记录'; narrow = true; html = viewProgress(); }
      else if (path === 'admin') { title = '更新维护'; narrow = true; html = viewAdmin(); }
      else if (path === 'search') { title = '站内搜索'; narrow = true; html = viewSearch(route.query); }
      else { title = '学习首页'; html = viewHome(); }
    } catch (err) {
      console.error('Render error', err);
      html = '<div class="empty-state"><b>页面渲染出错</b>' + esc(err.message || String(err)) + '<div style="margin-top:12px"><a class="btn primary" href="#/home">回到首页</a></div></div>';
    }
    app.className = 'page' + (narrow ? ' narrow' : '');
    app.innerHTML = html;
    window.scrollTo(0, 0);
    renderSidebar(route);
    setTopTitle(title);
    // 初始化交互
    LA.initLabs(app);
    if (path === 'learn') initLearn(route.path[1]);
    else if (path === 'recite') initRecite();
    else if (path === 'exams') initExams();
    else if (path === 'labs') initLabs(route.query);
    else if (path === 'progress') initProgress();
    else if (path === 'admin') initAdmin();
    typeset(app);
    // 首页/工具页的滚动到顶（learn 的 anchor 单独处理）
  }

  function initGlobal() {
    rebuildData();
    // 侧栏开关
    const menuBtn = $('#menuBtn'), scrim = $('#sidebarScrim');
    if (menuBtn) menuBtn.addEventListener('click', () => document.body.classList.toggle('nav-open'));
    if (scrim) scrim.addEventListener('click', () => document.body.classList.remove('nav-open'));
    // 顶栏搜索
    const form = $('#searchForm'), input = $('#searchInput');
    if (form) form.addEventListener('submit', e => { e.preventDefault(); const v = (input.value || '').trim(); if (!v) { navigate('#/search'); return; } navigate('#/search?q=' + encodeURIComponent(v)); document.body.classList.remove('nav-open'); });
    // 随机一题
    const randomBtn = $('#randomBtn');
    if (randomBtn) randomBtn.addEventListener('click', () => {
      const pool = state.questions; if (!pool.length) { toast('题库为空'); return; }
      // 优先抽“卡壳/不会/未做”的题
      const weak = pool.filter(q => { const s = progress.questions[q.id] && progress.questions[q.id].status; return !s || s === 'none' || s === 'fuzzy' || s === 'unknown'; });
      const arr = weak.length ? weak : pool; const q = arr[Math.floor(Math.random() * arr.length)];
      navigate('#/exams?tab=' + q.examType + '&focus=' + encodeURIComponent(q.id));
    });
    // 回到顶部
    const backTop = $('#backTop');
    window.addEventListener('scroll', () => { if (backTop) backTop.classList.toggle('show', window.scrollY > 500); }, { passive: true });
    if (backTop) backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    // 监听 hash；若点击同一 hash 的链接手动触发渲染
    window.addEventListener('hashchange', onRouteChange);
    document.addEventListener('click', e => {
      const a = e.target.closest && e.target.closest('a[href^="#/"]');
      if (!a) return;
      const href = a.getAttribute('href');
      if (href === location.hash) { e.preventDefault(); document.body.classList.remove('nav-open'); runCleanups(); renderRoute(); }
      else document.body.classList.remove('nav-open');
    });
    // 首次渲染（用 replaceState 避免多触发一次 hashchange）
    if (!location.hash) {
      try { history.replaceState(null, '', '#/home'); } catch (e) { location.hash = '#/home'; }
    }
    onRouteChange();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initGlobal); else initGlobal();
})();
