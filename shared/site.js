(() => {
  'use strict';
  // 所有相对路径从站点根计算；保留 GitHub Pages 的仓库前缀。
  const root = document.currentScript.getAttribute('src').replace(/shared\/site\.js.*$/, '');
  const github = 'https://github.com/';
  const courses = [
    ['la', '线性代数', 'linearalgebra/index.html', '线代'],
    ['prob', '概率论与数理统计', 'probability-review.html', '概率统计'],
    ['rs', '遥感数字图像处理', 'RS_data_process/index.html', '遥感'],
    ['photo', '摄影测量学', 'photogrammetry/index.html', '摄影测量']
  ];
  const topSlot = document.querySelector('[data-study-top]');
  const footSlot = document.querySelector('[data-study-foot]');
  const page = topSlot.dataset.studyTop;
  const demo = page === 'demo';
  const current = demo ? 'photo' : page;
  const home = root + 'index.html';
  const link = (id, suffix = '') => root + courses.find(c => c[0] === id)[2] + suffix;
  const element = (type, text, parent) => {
    const node = document.createElement(type);
    node.textContent = text;
    parent.append(node);
    return node;
  };
  // 独立的样式和事件边界，避免课程脚本选中全站 nav、input 等元素。
  function mount(slot, html, side = '') {
    const shadow = slot.attachShadow({mode:'open'});
    shadow.innerHTML = `<link rel="stylesheet" href="${root}shared/chrome.css">${side ? `<style>${side}</style>` : ''}${html}`;
    shadow.addEventListener('keydown', e => e.stopPropagation());
    shadow.addEventListener('click', e => e.stopPropagation());
    return shadow;
  }
  const header = mount(topSlot, `
    ${demo ? '<button class="open" aria-expanded="false">☰ 导航</button>' : ''}
    <header><div class="inner bar">
      <a class="logo" href="${home}"><img width="34" height="34" alt="" src="${root}shared/mark.svg">复习自习室</a>
      <nav aria-label="全站导航"><a href="${home}" ${page === 'home' ? 'aria-current="page"' : ''}>首页</a></nav>
      <form role="search" aria-label="自习室搜索">
        <select aria-label="搜索范围"><option value="all">全站</option><option value="local">本页</option></select>
        <input type="search" aria-label="搜索概念、标题、关键词" placeholder="搜索概念、标题…" autocomplete="off" maxlength="80">
        <button aria-label="搜索" type="submit"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg></button>
        <div class="results" hidden aria-live="polite"></div>
      </form>
    </div></header>`);
  const nav = header.querySelector('nav');
  if (demo && self !== top) {topSlot.hidden = footSlot.hidden = true; return;}
  for (const [id, name, path, short] of courses) {
    const a = element('a', short, nav);
    a.title = name;
    a.href = root + path;
    if (id === current) a.setAttribute('aria-current','page');
  }
  const footer = mount(footSlot, `<footer><div class="inner">
    <div class="caption"><strong>友站与参考资料</strong><a href="${github}" target="_blank" rel="noopener noreferrer">GitHub ↗</a></div>
    <div class="groups"></div><div class="notes"></div>
  </div></footer>`);
  const groups = footer.querySelector('.groups');
  const notes = footer.querySelector('.notes');
  async function read(file) {
    if (location.protocol === 'file:') throw new Error('local');
    const response = await fetch(root + 'shared/' + file, {signal: AbortSignal.timeout(6000)});
    if (!response.ok) throw new Error(response.status);
    return response.text();
  }
  function friends(text) {
    const [links, ...remarks] = text.trim().split(/\r?\n\s*\r?\n/);
    let row;
    let pending;
    for (const raw of links.split(/\r?\n/)) {
      const line = raw.trim();
      if (!line) continue;
      const match = line.match(/^(.*?)(https?:\/\/\S+|[\w.-]+\.[a-z]{2,}(?:\/\S*)?)$/i);
      if (!match) {
        row = element('div', '', groups);
        pending = element('b', line, row);
        continue;
      }
      const label = match[1].trim() || pending?.textContent || match[2];
      const a = element('a', label, row || groups);
      a.href = /^https?:/i.test(match[2]) ? match[2] : 'https://' + match[2];
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      pending = null;
    }
    for (const note of remarks.join('\n').split(/\r?\n/)) element('span', note, notes);
  }
  read('friends.txt').then(friends).catch(() => {
    element('a', '查看友站链接与备注 ↗', groups).href = root + 'shared/friends.txt';
  });

  const form = header.querySelector('form');
  const scope = form.querySelector('select');
  const input = form.querySelector('input');
  const results = form.querySelector('.results');
  let index, revision = 0;
  function close() { revision++; results.hidden = true; }
  function jump(node) {
    close();
    if (demo) setPanel(false);
    node.scrollIntoView({block:'center'});
    node.animate([{outline:'3px solid #ed963b'}, {outline:'3px solid transparent'}], 1800);
  }
  function localResults(test) {
    const content = document.querySelector('main') || document.querySelector('#app');
    const found = new Map();
    const selector = 'h1,h2,h3,h4,h5,p,li,dt,dd,summary,td,th,pre,label,button,a,.case,.tip,.callout,.warn,.words,.ex,.lab-intro,.ex-step-body,[data-study-text]';
    for (const node of content.querySelectorAll(selector)) {
      const text = node.textContent.replace(/\s+/g,' ').trim();
      if (!text || !test(text) || !node.getClientRects().length || found.has(text)) continue;
      const start = Math.max(0, text.toLowerCase().indexOf(input.value.trim().toLowerCase()) - 15);
      const title = (start ? '…' : '') + text.slice(start,start+72) + (text.length>start+72?'…':'');
      found.set(text, {title, node});
      if (found.size === 24) break;
    }
    return [...found.values()];
  }
  async function search() {
    const token = ++revision;
    const words = input.value.toLowerCase().trim().split(/\s+/);
    if (!words[0]) return close();
    const test = text => words.every(w => text.toLowerCase().includes(w));
    let hits, fallback = false;
    if (scope.value === 'all') {
      try {
        index ??= read('search.json').then(JSON.parse);
        const rows = await index;
        if (token !== revision) return;
        hits = rows.map(([id,title,suffix,tags]) => {
          const course = courses.find(c => c[0] === id);
          if (!course || !test([title, tags, course[1], course[3]].join(' '))) return null;
          return {title, name:course[3], href:link(id,suffix), score:Number(test(title))};
        }).filter(Boolean).sort((a,b) => b.score-a.score).slice(0,24);
      } catch {
        index = null;
        fallback = true;
      }
    }
    if (token !== revision) return;
    hits ??= localResults(test);
    if (!fallback && scope.value === 'all') {
      const courseHits = courses.filter(([,name]) => test(name)).map(([id,name]) => ({title:name,name:'科目入口',href:link(id),courseEntry:true,courseId:id,score:1}));
      hits = [...courseHits,...hits].slice(0,24);
    }
    results.replaceChildren();
    const message = fallback ? '全站索引不可用，已搜索本页 · ' : '';
    element('small', message + (hits.length ? '选择结果跳转' : '没有匹配项，试试其他关键词'), results);
    for (const hit of hits) {
      const item = element(hit.node ? 'button' : 'a', hit.title, results);
      if (hit.courseEntry) {
        item.href = link(hit.courseId);
        if (demo) item.target = '_top';
        element('span', '科目入口', item);
      } else if (hit.node) {
        item.type = 'button';
        item.onclick = () => jump(hit.node);
      } else {
        item.href = hit.href;
        if (demo) item.target = '_top';
        element('span', hit.name, item);
        item.onclick = e => {
          close();
          if (item.href === location.href) {e.preventDefault();location.reload();}
        };
      }
    }
    results.hidden = false;
  }
  form.onsubmit = e => { e.preventDefault(); input.focus(); search(); };
  input.oninput = input.onfocus = scope.onchange = search;
  form.onkeydown = e => { if (e.key === 'Escape') close(); };
  form.onfocusout = e => { if (!form.contains(e.relatedTarget)) close(); };
  document.addEventListener('pointerdown', e => { if (!e.composedPath().includes(form)) close(); });
  window.addEventListener('hashchange', close);
  // 概率页没有 hash 路由；只在带指定参数的入口调用页面原有导航。
  if (page === 'prob') {
    const id = new URLSearchParams(location.search).get('review');
    const jump = () => {
      if (!/^\d+$/.test(id) || !window.MathJax?.startup || typeof window.go !== 'function') return;
      window.MathJax.startup.promise.then(() => window.go(Number(id)));
    };
    if (document.readyState === 'complete') jump();
    else window.addEventListener('load', jump, {once:true});
  }
  // 全屏演示依赖完整视口坐标；导航按需展开，不移动画布。
  function setPanel(open) {
    topSlot.toggleAttribute('data-open', open);
    footSlot.hidden = !open;
    header.querySelector('.open').textContent = open ? '× 收起' : '☰ 导航';
    header.querySelector('.open').setAttribute('aria-expanded', String(open));
  }
  if (demo) {
    setPanel(false);
    header.querySelector('.open').onclick = () => setPanel(footSlot.hidden);
    document.addEventListener('pointerdown', e => {
      if (!e.composedPath().includes(topSlot) && !e.composedPath().includes(footSlot)) setPanel(false);
    });
  }
})();
