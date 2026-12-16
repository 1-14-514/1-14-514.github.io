/* =========================================================
   线性代数 · 自习室  |  labs.js
   所有交互实验：纯原生 JS + SVG，无外部依赖
   ========================================================= */
(function () {
  'use strict';
  const LA = window.LA = window.LA || {};
  LA.labs = LA.labs || {};

  /* ---------------- 工具函数 ---------------- */
  const fmt = (x, d) => {
    d = d === undefined ? 2 : d;
    if (!isFinite(x)) return '—';
    if (Math.abs(x) < 1e-9) return '0';
    const n = Number(x);
    if (Number.isInteger(n)) return String(n);
    return String(parseFloat(n.toFixed(d)));
  };
  const fmtFrac = (x, maxDen) => {
    maxDen = maxDen || 36;
    if (!isFinite(x)) return '—';
    if (Math.abs(x) < 1e-9) return '0';
    const sign = x < 0 ? '-' : '';
    const ax = Math.abs(x);
    let bestN = 1, bestD = 1, bestErr = Infinity;
    for (let d = 1; d <= maxDen; d++) {
      const n = Math.round(ax * d);
      const err = Math.abs(ax - n / d);
      if (err < bestErr - 1e-12) { bestErr = err; bestN = n; bestD = d; if (err < 1e-9) break; }
    }
    if (Math.abs(ax - Math.round(ax)) < 1e-9) return sign + Math.round(ax);
    if (bestErr < 1e-7) return sign + (bestD === 1 ? bestN : bestN + '/' + bestD);
    return sign + fmt(ax, 2);
  };
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function svgWrap(w, h, inner) {
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="交互图示" xmlns="http://www.w3.org/2000/svg">' + inner + '</svg>';
  }
  function arrowDefs(id, color) {
    return '<defs><marker id="' + id + '" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="' + color + '"/></marker></defs>';
  }
  function gridSVG(cx, cy, unit, xmin, xmax, ymin, ymax, w, h) {
    let s = '';
    for (let x = Math.ceil(xmin); x <= Math.floor(xmax); x++) {
      const px = cx + x * unit;
      const major = x === 0;
      s += '<line x1="' + px + '" y1="' + (cy - ymax * unit) + '" x2="' + px + '" y2="' + (cy - ymin * unit) + '" stroke="' + (major ? '#b8b1a2' : '#e9e3d7') + '" stroke-width="' + (major ? 1.4 : 1) + '"/>';
    }
    for (let y = Math.ceil(ymin); y <= Math.floor(ymax); y++) {
      const py = cy - y * unit;
      const major = y === 0;
      s += '<line x1="' + (cx + xmin * unit) + '" y1="' + py + '" x2="' + (cx + xmax * unit) + '" y2="' + py + '" stroke="' + (major ? '#b8b1a2' : '#e9e3d7') + '" stroke-width="' + (major ? 1.4 : 1) + '"/>';
    }
    return s;
  }
  function svgArrow(x1, y1, x2, y2, color, marker, width) {
    return '<line x1="' + x1.toFixed(2) + '" y1="' + y1.toFixed(2) + '" x2="' + x2.toFixed(2) + '" y2="' + y2.toFixed(2) + '" stroke="' + color + '" stroke-width="' + (width || 2.6) + '" stroke-linecap="round" marker-end="url(#' + marker + ')"/>';
  }
  function svgText(x, y, text, opts) {
    opts = opts || {};
    return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" fill="' + (opts.fill || '#33403f') + '" font-size="' + (opts.size || 12) + '" font-weight="' + (opts.weight || 600) + '" text-anchor="' + (opts.anchor || 'middle') + '" font-family="' + (opts.family || 'ui-sans-serif, system-ui, sans-serif') + '">' + esc(text) + '</text>';
  }

  /* 统一的实验外壳 */
  function mountLab(id, el) {
    const lab = LA.labs[id];
    if (!lab || !el) return;
    el.classList.add('lab-mount');
    el.innerHTML = '<div class="lab-card">' +
      '<div class="lab-head"><div class="lab-ico" aria-hidden="true">✦</div><div><h4>' + lab.title + '</h4><p>' + lab.desc + '</p></div></div>' +
      '<div class="lab-body"></div></div>';
    const body = el.querySelector('.lab-body');
    try { lab.mount(body); } catch (err) {
      console.error('Lab render error:', id, err);
      body.innerHTML = '<div class="lab-msg warn">这个实验暂时无法显示：' + esc(err.message || err) + '</div>';
    }
  }
  LA.mountLab = mountLab;
  LA.initLabs = function (root) {
    (root || document).querySelectorAll('[data-lab]').forEach(el => {
      if (el.getAttribute('data-lab-ready') === '1') return;
      el.setAttribute('data-lab-ready', '1');
      mountLab(el.getAttribute('data-lab'), el);
    });
  };

  /* 矩阵 HTML 小工具 */
  function matrixHTML(mat, opts) {
    opts = opts || {};
    const n = mat.length, m = mat[0].length;
    let cells = '';
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < m; j++) {
        const aug = opts.aug && j === m - 1;
        cells += '<span class="' + (aug ? 'cell aug' : 'cell') + '">' + (typeof mat[i][j] === 'number' ? fmt(mat[i][j]) : esc(mat[i][j])) + '</span>';
      }
    }
    return '<span class="matrix-table" style="grid-template-columns:repeat(' + m + ',minmax(24px,auto))">' + cells + '</span>';
  }

  /* =========================================================
     1. det-area
     ========================================================= */
  LA.labs['det-area'] = {
    title: '实验：行列式 = 有向面积',
    desc: '拖动矩阵四个元素，观察两个列向量张成的平行四边形面积怎样随行列式变化；当 det = 0 时图形被“压扁”。',
    mount(body) {
      let st = { a: 2, b: 1, c: 0.5, d: 1.5 };
      const presets = { '单位阵': [1, 0, 0, 1], '拉伸': [2, 0, 0, 1.5], '剪切': [1, 1, 0, 1], '压扁': [1.5, 0.75, 1, 0.5], '翻转': [1, 0, 0, -1] };
      body.innerHTML = '<div class="lab-layout"><div class="lab-stage" data-role="stage"></div><div class="lab-controls">' +
        '<div class="matrix-edit" data-role="inputs" style="grid-template-columns:repeat(2,auto);justify-content:start">' +
        '<input type="number" step="0.25" data-k="a"><input type="number" step="0.25" data-k="b">' +
        '<input type="number" step="0.25" data-k="c"><input type="number" step="0.25" data-k="d"></div>' +
        '<div class="lab-btn-row" data-role="presets"></div>' +
        '<div class="lab-readout">' +
        '<div class="lab-stat accent">det A = ad − bc<b data-role="det"></b></div>' +
        '<div class="lab-stat">平行四边形面积 |det A|<b data-role="area"></b></div>' +
        '<div class="lab-stat">是否可逆<b data-role="inv"></b></div>' +
        '<div class="lab-stat">列向量<b data-role="vecs"></b></div>' +
        '</div><div class="lab-msg" data-role="msg"></div></div></div>';
      const stage = body.querySelector('[data-role=stage]');
      const inputs = body.querySelectorAll('[data-role=inputs] input');
      const detEl = body.querySelector('[data-role=det]'), areaEl = body.querySelector('[data-role=area]');
      const invEl = body.querySelector('[data-role=inv]'), vecEl = body.querySelector('[data-role=vecs]'), msgEl = body.querySelector('[data-role=msg]');
      const presetBox = body.querySelector('[data-role=presets]');
      Object.keys(presets).forEach(name => { const b = document.createElement('button'); b.className = 'chip'; b.type = 'button'; b.textContent = name; b.onclick = () => { const p = presets[name]; st = { a: p[0], b: p[1], c: p[2], d: p[3] }; sync(); }; presetBox.appendChild(b); });
      inputs.forEach(inp => inp.addEventListener('input', () => { const k = inp.getAttribute('data-k'); st[k] = parseFloat(inp.value) || 0; draw(false); }));
      function sync() { inputs.forEach(inp => { inp.value = st[inp.getAttribute('data-k')]; }); draw(true); }
      function draw(updateInputs) {
        if (updateInputs) inputs.forEach(inp => { inp.value = st[inp.getAttribute('data-k')]; });
        const { a, b, c, d } = st; const det = a * d - b * c;
        const W = 380, H = 300, unit = 34, cx = 190, cy = 155;
        const P = (x, y) => [cx + x * unit, cy - y * unit];
        const u = [a, c], v = [b, d];
        let s = arrowDefs('da-u', '#1c655f') + arrowDefs('da-v', '#c4633a') + arrowDefs('da-w', '#6a4b88');
        s += gridSVG(cx, cy, unit, -5, 5, -4, 4, W, H);
        const p0 = P(0, 0), pu = P(u[0], u[1]), pv = P(v[0], v[1]), pw = P(u[0] + v[0], u[1] + v[1]);
        s += '<polygon points="' + [p0, pu, pw, pv].map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ') + '" fill="rgba(28,101,95,.16)" stroke="#1c655f" stroke-width="1.6" stroke-dasharray="' + (Math.abs(det) < 1e-9 ? '5 4' : '0') + '"/>';
        s += svgArrow(p0[0], p0[1], pu[0], pu[1], '#1c655f', 'da-u', 3);
        s += svgArrow(p0[0], p0[1], pv[0], pv[1], '#c4633a', 'da-v', 3);
        s += svgText(pu[0] + 10, pu[1] - 8, '列1 (' + fmt(u[0]) + ',' + fmt(u[1]) + ')', { fill: '#134c47', anchor: 'start' });
        s += svgText(pv[0] + 10, pv[1] - 8, '列2 (' + fmt(v[0]) + ',' + fmt(v[1]) + ')', { fill: '#9a4a27', anchor: 'start' });
        if (Math.abs(det) > 1e-9) s += '<circle cx="' + pw[0].toFixed(1) + '" cy="' + pw[1].toFixed(1) + '" r="3.5" fill="#6a4b88"/>';
        s += svgText(cx, 24, 'det = ' + fmt(a) + '×' + fmt(d) + ' − ' + fmt(b) + '×' + fmt(c) + ' = ' + fmt(det), { size: 13, fill: '#134c47' });
        stage.innerHTML = svgWrap(W, H, s);
        detEl.textContent = fmt(det); areaEl.textContent = fmt(Math.abs(det));
        invEl.textContent = Math.abs(det) > 1e-9 ? '可逆（满秩）' : '不可逆（降秩）';
        vecEl.textContent = 'u=(' + fmt(u[0]) + ',' + fmt(u[1]) + '), v=(' + fmt(v[0]) + ',' + fmt(v[1]) + ')';
        if (Math.abs(det) < 1e-9) { msgEl.className = 'lab-msg warn'; msgEl.textContent = 'det = 0：两个列向量共线，平行四边形被压成一条线段，矩阵不可逆。'; }
        else if (det < 0) { msgEl.className = 'lab-msg'; msgEl.textContent = 'det < 0：面积为 |det|，负号表示变换把平面“翻了个面”（定向反转）。'; }
        else { msgEl.className = 'lab-msg ok'; msgEl.textContent = 'det > 0：面积放大为原来的 ' + fmt(det) + ' 倍，定向保持不变。'; }
      }
      sync();
    }
  };

  /* =========================================================
     2. det-rowops
     ========================================================= */
  LA.labs['det-rowops'] = {
    title: '实验：用初等行变换把行列式化为上三角',
    desc: '一步步点击“下一步”，看倍加怎样在不改变行列式的前提下把主对角线下方消成 0。',
    mount(body) {
      const steps = [
        { op: '起始行列式', mat: [[1, 2, 3], [2, 5, 7], [3, 7, 11]], note: '目标：把主对角线下方元素消成 0，化成上三角。' },
        { op: 'r₂ − 2r₁，r₃ − 3r₁', mat: [[1, 2, 3], [0, 1, 1], [0, 1, 2]], note: '把第 1 行的倍数加到下面两行，行列式的值不变。' },
        { op: 'r₃ − r₂', mat: [[1, 2, 3], [0, 1, 1], [0, 0, 1]], note: '继续消去第 3 行第 2 列的元素，仍是倍加，值不变。' },
        { op: '上三角行列式 = 对角线相乘', mat: [[1, 2, 3], [0, 1, 1], [0, 0, 1]], note: 'D = 1 × 1 × 1 = 1。没有交换行，也没有某行乘倍数，所以没有额外的负号或系数。', done: true }
      ];
      let idx = 0;
      body.innerHTML = '<div class="lab-layout"><div class="lab-stage" data-role="stage" style="min-height:180px"></div><div class="lab-controls">' +
        '<div class="lab-readout"><div class="lab-stat accent">当前操作<b data-role="op"></b></div><div class="lab-stat">行列式的值<b data-role="val"></b></div></div>' +
        '<div class="lab-btn-row"><button class="btn sm primary" type="button" data-role="next">下一步 →</button><button class="btn sm" type="button" data-role="reset">重置</button></div>' +
        '<div class="lab-msg" data-role="msg"></div><div class="lab-note">记忆点：换行要变号，某行乘 k 要提系数，倍加不变。本题全程只用了倍加，所以符号始终为 +。</div></div></div>';
      const stage = body.querySelector('[data-role=stage]'), opEl = body.querySelector('[data-role=op]'), msgEl = body.querySelector('[data-role=msg]'), valEl = body.querySelector('[data-role=val]'), nextBtn = body.querySelector('[data-role=next]');
      function render() {
        const s = steps[idx];
        stage.innerHTML = '<div style="text-align:center"><div style="font-size:1.05rem;font-weight:700;color:#134c47;margin-bottom:8px">' + s.op + '</div>' + matrixHTML(s.mat) + '<div style="margin-top:10px;font-family:Georgia,serif;font-size:1.15rem;color:#202b2f">D = ' + (s.done ? '1×1×1 = 1' : '1') + '</div></div>';
        opEl.textContent = s.op; valEl.textContent = '1'; msgEl.className = 'lab-msg' + (s.done ? ' ok' : ''); msgEl.textContent = s.note;
        nextBtn.disabled = idx === steps.length - 1;
        nextBtn.textContent = idx === steps.length - 1 ? '已完成' : '下一步 →';
      }
      nextBtn.onclick = () => { if (idx < steps.length - 1) { idx++; render(); } };
      body.querySelector('[data-role=reset]').onclick = () => { idx = 0; render(); };
      render();
    }
  };

  /* =========================================================
     3. cofactor-explorer
     ========================================================= */
  LA.labs['cofactor-explorer'] = {
    title: '实验：点一点，看代数余子式怎样“删行删列”',
    desc: '点击 3×3 矩阵中的任意元素 aᵢⱼ，高亮它所在的 row 和 column，并自动算出余子式 Mᵢⱼ、符号 (−1)ⁱ⁺ʲ 与代数余子式 Aᵢⱼ。',
    mount(body) {
      const A = [[2, 1, 0], [1, 3, 1], [0, 1, 2]];
      let sel = [0, 0];
      body.innerHTML = '<div class="lab-layout"><div class="lab-stage" data-role="stage" style="min-height:210px"></div><div class="lab-controls">' +
        '<div class="lab-readout"><div class="lab-stat accent">选中的元素<b data-role="ae"></b></div><div class="lab-stat">符号 (−1)ⁱ⁺ʲ<b data-role="sign"></b></div><div class="lab-stat">余子式 Mᵢⱼ<b data-role="minor"></b></div><div class="lab-stat">代数余子式 Aᵢⱼ<b data-role="cof"></b></div></div>' +
        '<div class="lab-msg" data-role="msg"></div><div class="lab-note">余子式 Mᵢⱼ：划去第 i 行和第 j 列后剩下的 2 阶行列式。代数余子式 Aᵢⱼ = (−1)ⁱ⁺ʲ Mᵢⱼ，只差一个正负号。</div></div></div>';
      const stage = body.querySelector('[data-role=stage]'), msgEl = body.querySelector('[data-role=msg]');
      function minorOf(i, j) {
        const rows = [0, 1, 2].filter(r => r !== i), cols = [0, 1, 2].filter(c => c !== j);
        const a = A[rows[0]][cols[0]], b = A[rows[0]][cols[1]], c = A[rows[1]][cols[0]], d = A[rows[1]][cols[1]];
        return { rows, cols, m: a * d - b * c, vals: [[a, b], [c, d]] };
      }
      function render() {
        const [i, j] = sel; const mo = minorOf(i, j); const sign = ((i + j) % 2 === 0) ? 1 : -1; const cof = sign * mo.m;
        let s = arrowDefs('cof-a', '#1c655f');
        const x0 = 46, y0 = 38, cell = 54;
        s += '<rect x="' + (x0 - 8) + '" y="' + (y0 - 8) + '" width="' + (cell * 3 + 16) + '" height="' + (cell * 3 + 16) + '" rx="10" fill="#fff" stroke="#d5ccb8"/>';
        for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
          const active = r === i || c === j; const selected = r === i && c === j;
          s += '<rect data-cell="' + r + '-' + c + '" x="' + (x0 + c * cell + 3) + '" y="' + (y0 + r * cell + 3) + '" width="' + (cell - 6) + '" height="' + (cell - 6) + '" rx="8" fill="' + (selected ? '#1c655f' : active ? '#f1ede4' : '#fffdf8') + '" stroke="' + (selected ? '#134c47' : '#e0d8c8') + '" style="cursor:pointer"/>';
          s += '<text x="' + (x0 + c * cell + cell / 2) + '" y="' + (y0 + r * cell + cell / 2 + 6) + '" text-anchor="middle" font-size="17" font-weight="700" fill="' + (selected ? '#fff' : active ? '#9a917f' : '#202b2f') + '" style="pointer-events:none;font-family:Georgia,serif">' + A[r][c] + '</text>';
        }
        // right side: minor 2x2 with remaining rows/cols
        const mx = 250, my = 96, mc = 40;
        s += '<text x="' + (mx + mc) + '" y="62" text-anchor="middle" font-size="12" fill="#6d7878">删去第 ' + (i + 1) + ' 行、第 ' + (j + 1) + ' 列</text>';
        s += '<rect x="' + (mx - 8) + '" y="' + (my - 8) + '" width="' + (mc * 2 + 16) + '" height="' + (mc * 2 + 16) + '" rx="9" fill="#fff" stroke="#c4633a" stroke-width="1.5"/>';
        for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
          s += '<text x="' + (mx + c * mc + mc / 2) + '" y="' + (my + r * mc + mc / 2 + 5) + '" text-anchor="middle" font-size="16" font-weight="700" fill="#202b2f" style="font-family:Georgia,serif">' + mo.vals[r][c] + '</text>';
        }
        const bars = '<line x1="' + (mx - 4) + '" y1="' + (my - 4) + '" x2="' + (mx - 4) + '" y2="' + (my + mc * 2 + 4) + '" stroke="#c4633a" stroke-width="2"/><line x1="' + (mx + mc * 2 + 4) + '" y1="' + (my - 4) + '" x2="' + (mx + mc * 2 + 4) + '" y2="' + (my + mc * 2 + 4) + '" stroke="#c4633a" stroke-width="2"/>';
        s += bars;
        s += '<text x="' + (mx + mc) + '" y="' + (my + mc * 2 + 34) + '" text-anchor="middle" font-size="15" font-weight="700" fill="#134c47">M = ' + mo.m + '</text>';
        s += '<text x="' + (x0 + cell * 1.5) + '" y="' + (y0 + cell * 3 + 34) + '" text-anchor="middle" font-size="12" fill="#6d7878">点击任意格子切换</text>';
        stage.innerHTML = svgWrap(380, 250, s);
        stage.querySelectorAll('[data-cell]').forEach(el => el.addEventListener('click', () => { const p = el.getAttribute('data-cell').split('-').map(Number); sel = p; render(); }));
        body.querySelector('[data-role=ae]').textContent = 'a' + (i + 1) + (j + 1) + ' = ' + A[i][j];
        body.querySelector('[data-role=sign]').textContent = sign > 0 ? '+1（i+j 为偶数）' : '−1（i+j 为奇数）';
        body.querySelector('[data-role=minor]').textContent = mo.m;
        body.querySelector('[data-role=cof]').textContent = cof;
        msgEl.className = 'lab-msg ok'; msgEl.textContent = 'A' + (i + 1) + (j + 1) + ' = (−1)^(' + (i + 1) + '+' + (j + 1) + ') × ' + mo.m + ' = ' + (sign > 0 ? '+' : '−') + Math.abs(mo.m) + ' = ' + cof;
      }
      render();
    }
  };

  /* =========================================================
     4. matrix-multiply
     ========================================================= */
  LA.labs['matrix-multiply'] = {
    title: '实验：矩阵乘法点积器',
    desc: '修改 A、B 的元素，点击结果矩阵 C 的任意格子，观察它等于 A 的第 i 行与 B 的第 j 列的点积。',
    mount(body) {
      let A = [[1, 2], [3, 4]], B = [[5, 6], [7, 8]], sel = [0, 0];
      body.innerHTML = '<div class="lab-layout"><div class="lab-stage" data-role="stage" style="min-height:210px"></div><div class="lab-controls">' +
        '<div class="ctrl-row" style="gap:16px;align-items:flex-start"><div><div class="small muted" style="margin-bottom:4px">矩阵 A（2×2）</div><div data-role="A" class="matrix-edit" style="grid-template-columns:repeat(2,auto)"></div></div><div><div class="small muted" style="margin-bottom:4px">矩阵 B（2×2）</div><div data-role="B" class="matrix-edit" style="grid-template-columns:repeat(2,auto)"></div></div></div>' +
        '<div class="lab-msg ok" data-role="msg"></div><div class="lab-note">乘法规则：Cᵢⱼ = (A 第 i 行) · (B 第 j 列)。注意 AB 与 BA 一般不相同，可以先改一改 A、B 再点击 C 的格子观察。</div></div></div>';
      const stage = body.querySelector('[data-role=stage]'), msgEl = body.querySelector('[data-role=msg]');
      const aBox = body.querySelector('[data-role=A]'), bBox = body.querySelector('[data-role=B]');
      function buildInputs(box, M, which) {
        box.innerHTML = '';
        for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
          const inp = document.createElement('input'); inp.type = 'number'; inp.step = '1'; inp.value = M[i][j];
          inp.addEventListener('input', () => { M[i][j] = parseFloat(inp.value) || 0; render(); });
          box.appendChild(inp);
        }
      }
      function render() {
        const C = [[A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]], [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]]];
        const [si, sj] = sel;
        function matTable(M, role, hiRow, hiCol) {
          let s = '<div class="lab-mm-matrix ' + role + '">';
          for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
            const hl = role === 'A' ? (i === si) : role === 'B' ? (j === sj) : (i === si && j === sj);
            s += '<div class="mm-cell ' + (hl ? 'hl' : '') + '" ' + (role === 'C' ? 'data-c="' + i + '-' + j + '"' : '') + '>' + fmt(M[i][j]) + '</div>';
          }
          return s + '</div>';
        }
        let s = '<div class="mm-wrap">';
        s += '<div class="mm-item"><div class="mm-name">A</div>' + matTable(A, 'A') + '</div>';
        s += '<div class="mm-op">×</div><div class="mm-item"><div class="mm-name">B</div>' + matTable(B, 'B') + '</div>';
        s += '<div class="mm-op">=</div><div class="mm-item"><div class="mm-name">C</div>' + matTable(C, 'C') + '</div></div>';
        s += '<div class="mm-hint">点击右边 C 的任意格子，查看对应的“行 × 列”</div>';
        stage.innerHTML = s;
        stage.querySelectorAll('[data-c]').forEach(el => el.addEventListener('click', () => { sel = el.getAttribute('data-c').split('-').map(Number); render(); }));
        const i = si, j = sj;
        msgEl.innerHTML = 'c<sub>' + (i + 1) + (j + 1) + '</sub> = (' + fmt(A[i][0]) + ')×(' + fmt(B[0][j]) + ') + (' + fmt(A[i][1]) + ')×(' + fmt(B[1][j]) + ') = <b>' + fmt(C[i][j]) + '</b>';
      }
      buildInputs(aBox, A, 'A'); buildInputs(bBox, B, 'B'); render();
    }
  };

  /* =========================================================
     5. transform-2d
     ========================================================= */
  LA.labs['transform-2d'] = {
    title: '实验：矩阵乘法就是平面变换',
    desc: '选一个预设或拖动矩阵元素，观察单位正方形和基向量怎样被矩阵 A 拉伸、旋转、剪切；det 的绝对值就是面积缩放倍数。',
    mount(body) {
      let st = [1, 0, 0, 1], raf = null;
      const presets = {
        '旋转 30°': [Math.cos(Math.PI / 6), -Math.sin(Math.PI / 6), Math.sin(Math.PI / 6), Math.cos(Math.PI / 6)],
        '横向拉伸 2 倍': [2, 0, 0, 1], '剪切': [1, 1, 0, 1], '镜像（关于 y 轴）': [-1, 0, 0, 1], '压扁（det=0）': [1, 0.5, 2, 1], '复位': [1, 0, 0, 1]
      };
      body.innerHTML = '<div class="lab-layout"><div class="lab-stage" data-role="stage"></div><div class="lab-controls">' +
        '<div class="lab-btn-row" data-role="presets"></div>' +
        '<div class="lab-readout"><div class="lab-stat accent">det A<b data-role="det"></b></div><div class="lab-stat">面积缩放倍数<b data-role="area"></b></div><div class="lab-stat">A 的第 1 列<b data-role="c1"></b></div><div class="lab-stat">A 的第 2 列<b data-role="c2"></b></div></div>' +
        '<div class="lab-note">灰色虚线正方形是原来的单位正方形，绿色平行四边形是变换后的图形。旋转、镜像都不改变面积，所以 |det| = 1；压扁时 det = 0。</div></div></div>';
      const stage = body.querySelector('[data-role=stage]'), presetBox = body.querySelector('[data-role=presets]');
      Object.keys(presets).forEach(name => { const b = document.createElement('button'); b.className = 'chip'; b.type = 'button'; b.textContent = name; b.onclick = () => animateTo(presets[name]); presetBox.appendChild(b); });
      function animateTo(target) {
        if (raf) cancelAnimationFrame(raf);
        const start = st.slice(), t0 = performance.now(), dur = 420;
        function tick(now) {
          if (!document.body.contains(stage)) return;
          const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
          st = start.map((v, i) => v + (target[i] - v) * e);
          draw();
          if (k < 1) raf = requestAnimationFrame(tick); else { st = target.slice(); draw(); }
        }
        raf = requestAnimationFrame(tick);
      }
      function draw() {
        const [a, b, c, d] = st; const det = a * d - b * c;
        const W = 380, H = 300, unit = 38, cx = 190, cy = 160;
        const P = (x, y) => [cx + x * unit, cy - y * unit];
        let s = arrowDefs('tf-e1', '#1c655f') + arrowDefs('tf-e2', '#c4633a');
        s += gridSVG(cx, cy, unit, -4, 4, -3, 3, W, H);
        const sq = [P(0, 0), P(1, 0), P(1, 1), P(0, 1)];
        s += '<polygon points="' + sq.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ') + '" fill="none" stroke="#a9a191" stroke-width="1.5" stroke-dasharray="5 4"/>';
        const u = [a, c], v = [b, d];
        const q = [P(0, 0), P(u[0], u[1]), P(u[0] + v[0], u[1] + v[1]), P(v[0], v[1])];
        s += '<polygon points="' + q.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ') + '" fill="rgba(28,101,95,.18)" stroke="#1c655f" stroke-width="2"/>';
        const o = P(0, 0);
        s += svgArrow(o[0], o[1], q[1][0], q[1][1], '#1c655f', 'tf-e1', 3);
        s += svgArrow(o[0], o[1], q[3][0], q[3][1], '#c4633a', 'tf-e2', 3);
        s += svgText(q[1][0] + 8, q[1][1] - 7, 'Ae₁', { fill: '#134c47', anchor: 'start', size: 11 });
        s += svgText(q[3][0] + 8, q[3][1] - 7, 'Ae₂', { fill: '#9a4a27', anchor: 'start', size: 11 });
        s += svgText(W / 2, 22, 'A = [ ' + fmt(a, 2) + '  ' + fmt(b, 2) + ' ; ' + fmt(c, 2) + '  ' + fmt(d, 2) + ' ]', { size: 12, fill: '#134c47' });
        stage.innerHTML = svgWrap(W, H, s);
        body.querySelector('[data-role=det]').textContent = fmt(det, 2);
        body.querySelector('[data-role=area]').textContent = fmt(Math.abs(det), 2);
        body.querySelector('[data-role=c1]').textContent = '(' + fmt(a, 2) + ', ' + fmt(c, 2) + ')';
        body.querySelector('[data-role=c2]').textContent = '(' + fmt(b, 2) + ', ' + fmt(d, 2) + ')';
      }
      draw();
    }
  };

  /* =========================================================
     6. inverse-lab
     ========================================================= */
  LA.labs['inverse-lab'] = {
    title: '实验：逆矩阵是“撤销键”',
    desc: '拖动滑块改变 2×2 矩阵 A，查看 det A 与 A⁻¹；当 det = 0 时逆矩阵不存在。右侧演示先乘 A、再乘 A⁻¹ 回到原向量。',
    mount(body) {
      let st = { a: 2, b: 1, c: 0.5, d: 1 };
      const keys = ['a', 'b', 'c', 'd'], ranges = { a: [-2, 2], b: [-2, 2], c: [-2, 2], d: [-2, 2] };
      let html = '<div class="lab-layout"><div class="lab-stage" data-role="stage" style="min-height:220px;flex-direction:column;align-items:stretch"></div><div class="lab-controls">';
      keys.forEach(k => { html += '<div class="ctrl-row"><label>' + k + '</label><input type="range" data-k="' + k + '" min="-2" max="2" step="0.25" value="' + st[k] + '"><span class="val" data-v="' + k + '">' + fmt(st[k]) + '</span></div>'; });
      html += '<div class="lab-readout"><div class="lab-stat accent">det A<b data-role="det"></b></div><div class="lab-stat">可逆？<b data-role="inv"></b></div></div><div class="lab-msg" data-role="msg"></div><div class="lab-note">二阶求逆：主对角线交换，副对角线变号，再除以行列式。先 A 后 A⁻¹ 会把任意向量送回原处。</div></div></div>';
      body.innerHTML = html;
      const stage = body.querySelector('[data-role=stage]'), msgEl = body.querySelector('[data-role=msg]');
      body.querySelectorAll('input[type=range]').forEach(inp => inp.addEventListener('input', () => { const k = inp.getAttribute('data-k'); st[k] = parseFloat(inp.value); body.querySelector('[data-v=' + k + ']').textContent = fmt(st[k]); render(); }));
      function render() {
        const { a, b, c, d } = st, det = a * d - b * c, inv = Math.abs(det) > 1e-9;
        const W = 368, H = 220, unit = 34, cx = 172, cy = 112;
        const P = (x, y) => [cx + x * unit, cy - y * unit];
        let s = arrowDefs('inv-v', '#6a4b88') + arrowDefs('inv-av', '#c4633a');
        s += gridSVG(cx, cy, unit, -5, 5, -3, 3, W, H);
        const v = [1, 0.5], av = [a * v[0] + b * v[1], c * v[0] + d * v[1]];
        const o = P(0, 0), pv = P(v[0], v[1]), pav = P(clamp(av[0], -4.7, 4.7), clamp(av[1], -2.7, 2.7));
        s += svgArrow(o[0], o[1], pv[0], pv[1], '#6a4b88', 'inv-v', 2.8);
        s += svgArrow(o[0], o[1], pav[0], pav[1], '#c4633a', 'inv-av', 3);
        s += svgText(pv[0] + 6, pv[1] - 7, 'x = (1, 0.5)', { fill: '#573b72', anchor: 'start', size: 11 });
        s += svgText(pav[0] + 6, pav[1] - 7, 'Ax', { fill: '#9a4a27', anchor: 'start', size: 11 });
        s += svgText(W / 2, 18, '紫色 x  →  红色 Ax  →（再乘 A⁻¹）回到紫色 x', { size: 11, fill: '#6d7878' });
        let invTxt = inv ? 'A⁻¹ = ' + fmtFrac(d / det) + '  ' + fmtFrac(-b / det) + ' ; ' + fmtFrac(-c / det) + '  ' + fmtFrac(a / det) : 'A⁻¹ 不存在';
        stage.innerHTML = svgWrap(W, H, s) + '<div style="margin-top:8px;font-family:Georgia,serif;font-size:1.02rem;text-align:center;color:#134c47;font-weight:700">' + invTxt + '</div>';
        body.querySelector('[data-role=det]').textContent = fmt(det);
        body.querySelector('[data-role=inv]').textContent = inv ? '可逆' : '不可逆';
        if (inv) {
          const prod = 'A·A⁻¹ = [ ' + fmt(a * d / det + b * (-c / det)) + ', ' + fmt(a * (-b / det) + b * (a / det)) + ' ; ' + fmt(c * d / det + d * (-c / det)) + ', ' + fmt(c * (-b / det) + d * a / det) + ' ] = E';
          msgEl.className = 'lab-msg ok'; msgEl.textContent = prod + '，并且 A⁻¹(Ax) = x。';
        } else { msgEl.className = 'lab-msg warn'; msgEl.textContent = 'det A = 0：两个列向量共线，A 把平面压扁，信息丢失，无法撤销（不可逆）。'; }
      }
      render();
    }
  };

  /* =========================================================
     7. rank-lab
     ========================================================= */
  LA.labs['rank-lab'] = {
    title: '实验：向量张成的空间与秩',
    desc: '拖动两个向量的方向和长度：不共线时它们张成整个平面（秩 2），共线时只能张成一条直线（秩 1）。',
    mount(body) {
      let st = { a1: 25, a2: 110, l1: 1.6, l2: 1.4 };
      let html = '<div class="lab-layout"><div class="lab-stage" data-role="stage"></div><div class="lab-controls">';
      html += '<div class="ctrl-row"><label>u 方向</label><input type="range" data-k="a1" min="0" max="360" step="1" value="' + st.a1 + '"><span class="val" data-v="a1">' + st.a1 + '°</span></div>';
      html += '<div class="ctrl-row"><label>v 方向</label><input type="range" data-k="a2" min="0" max="360" step="1" value="' + st.a2 + '"><span class="val" data-v="a2">' + st.a2 + '°</span></div>';
      html += '<div class="ctrl-row"><label>u 长度</label><input type="range" data-k="l1" min="0.5" max="2" step="0.1" value="' + st.l1 + '"><span class="val" data-v="l1">' + st.l1 + '</span></div>';
      html += '<div class="ctrl-row"><label>v 长度</label><input type="range" data-k="l2" min="0.5" max="2" step="0.1" value="' + st.l2 + '"><span class="val" data-v="l2">' + st.l2 + '</span></div>';
      html += '<div class="lab-btn-row"><button class="btn sm" type="button" data-role="col">让 v 与 u 共线</button><button class="btn sm" type="button" data-role="ind">让它们不共线</button></div>';
      html += '<div class="lab-readout"><div class="lab-stat accent">秩 rank<b data-role="rank"></b></div><div class="lab-stat">det(u, v)<b data-role="det"></b></div></div><div class="lab-msg" data-role="msg"></div><div class="lab-note">秩的几何意义：列向量组张成空间的维数。共线 → 秩 1；不共线 → 秩 2。这里两个向量都不是零向量。</div></div></div>';
      body.innerHTML = html;
      const stage = body.querySelector('[data-role=stage]'), msgEl = body.querySelector('[data-role=msg]');
      body.querySelectorAll('input[type=range]').forEach(inp => inp.addEventListener('input', () => { const k = inp.getAttribute('data-k'); st[k] = parseFloat(inp.value); const v = body.querySelector('[data-v=' + k + ']'); v.textContent = k[0] === 'a' ? st[k] + '°' : fmt(st[k], 1); render(); }));
      body.querySelector('[data-role=col]').onclick = () => { st.a2 = (st.a1 + 180) % 360; sync(); };
      body.querySelector('[data-role=ind]').onclick = () => { st.a2 = (st.a1 + 75) % 360; sync(); };
      function sync() { body.querySelectorAll('input[type=range]').forEach(inp => { const k = inp.getAttribute('data-k'); inp.value = st[k]; body.querySelector('[data-v=' + k + ']').textContent = k[0] === 'a' ? st[k] + '°' : fmt(st[k], 1); }); render(); }
      function render() {
        const r1 = st.a1 * Math.PI / 180, r2 = st.a2 * Math.PI / 180;
        const u = [st.l1 * Math.cos(r1), st.l1 * Math.sin(r1)], v = [st.l2 * Math.cos(r2), st.l2 * Math.sin(r2)];
        const det = u[0] * v[1] - u[1] * v[0], rank = Math.abs(det) < 0.06 ? 1 : 2;
        const W = 380, H = 300, unit = 36, cx = 190, cy = 152;
        const P = (x, y) => [cx + x * unit, cy - y * unit];
        let s = arrowDefs('rk-u', '#1c655f') + arrowDefs('rk-v', '#c4633a');
        s += gridSVG(cx, cy, unit, -5, 5, -4, 4, W, H);
        if (rank === 2) {
          for (let i = -3; i <= 3; i++) {
            const a = P(u[0] * i - v[0] * 3, u[1] * i - v[1] * 3), b = P(u[0] * i + v[0] * 3, u[1] * i + v[1] * 3);
            s += '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '" stroke="rgba(28,101,95,.14)" stroke-width="1"/>';
          }
          for (let j = -3; j <= 3; j++) {
            const a = P(v[0] * j - u[0] * 3, v[1] * j - u[1] * 3), b = P(v[0] * j + u[0] * 3, v[1] * j + u[1] * 3);
            s += '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '" stroke="rgba(196,99,58,.14)" stroke-width="1"/>';
          }
        } else {
          const dx = u[0], dy = u[1]; const L = Math.hypot(dx, dy) || 1;
          const a = P(-dx / L * 4.5, -dy / L * 4.5), b = P(dx / L * 4.5, dy / L * 4.5);
          s += '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '" stroke="rgba(28,101,95,.35)" stroke-width="5" stroke-linecap="round"/>';
        }
        const o = P(0, 0), pu = P(u[0], u[1]), pv = P(v[0], v[1]);
        s += svgArrow(o[0], o[1], pu[0], pu[1], '#1c655f', 'rk-u', 3.2);
        s += svgArrow(o[0], o[1], pv[0], pv[1], '#c4633a', 'rk-v', 3.2);
        s += svgText(pu[0] + 8, pu[1] - 7, 'u', { fill: '#134c47', anchor: 'start', size: 13 });
        s += svgText(pv[0] + 8, pv[1] - 7, 'v', { fill: '#9a4a27', anchor: 'start', size: 13 });
        s += svgText(W / 2, 22, rank === 2 ? 'u, v 不共线：张成整个二维平面' : 'u, v 共线：只能张成一条直线', { size: 12, fill: rank === 2 ? '#134c47' : '#8e352c' });
        stage.innerHTML = svgWrap(W, H, s);
        body.querySelector('[data-role=rank]').textContent = rank;
        body.querySelector('[data-role=det]').textContent = fmt(det, 3);
        if (rank === 2) { msgEl.className = 'lab-msg ok'; msgEl.textContent = '秩 = 2。u、v 线性无关，平面上任意向量都可由它们线性表示。'; }
        else { msgEl.className = 'lab-msg warn'; msgEl.textContent = '秩 = 1。u、v 共线，线性相关；它们只能表示共线方向上的向量。'; }
      }
      render();
    }
  };

  /* =========================================================
     8. gauss-elim
     ========================================================= */
  LA.labs['gauss-elim'] = {
    title: '实验：高斯消元逐步演示',
    desc: '选一个方程组，点击“下一步”看增广矩阵怎样被化为行阶梯形，并自动判断唯一解、无穷多解或无解。',
    mount(body) {
      const systems = {
        unique: {
          name: '唯一解', steps: [
            { label: '写出增广矩阵', mat: [[1, 1, 1, 6], [2, -1, 1, 3], [1, 2, -1, 2]], note: '三条方程、三个未知数。目标：化为上三角形。' },
            { label: 'r₂ − 2r₁，r₃ − r₁', mat: [[1, 1, 1, 6], [0, -3, -1, -9], [0, 1, -2, -4]], note: '用第 1 行消去第 1 列下方的元素。' },
            { label: '交换 r₂ 与 r₃', mat: [[1, 1, 1, 6], [0, 1, -2, -4], [0, -3, -1, -9]], note: '把主元 1 换到第 2 行，方便继续消元。' },
            { label: 'r₃ + 3r₂', mat: [[1, 1, 1, 6], [0, 1, -2, -4], [0, 0, -7, -21]], note: '第 2 列下方也消成 0，得到行阶梯形。' },
            { label: '回代求解', mat: [[1, 1, 1, 6], [0, 1, -2, -4], [0, 0, 1, 3]], note: '由第 3 行：x₃ = 3；代入第 2 行：x₂ − 6 = −4 ⇒ x₂ = 2；代入第 1 行：x₁ + 2 + 3 = 6 ⇒ x₁ = 1。', status: 'unique' }
          ]
        },
        infinite: {
          name: '无穷多解', steps: [
            { label: '写出增广矩阵', mat: [[1, 2, 1, 3], [2, 4, 3, 7], [3, 6, 4, 10]], note: '三个方程、三个未知数，但可能有自由变量。' },
            { label: 'r₂ − 2r₁，r₃ − 3r₁', mat: [[1, 2, 1, 3], [0, 0, 1, 1], [0, 0, 1, 1]], note: '第 2、3 行都只剩 x₃ 项。' },
            { label: 'r₃ − r₂', mat: [[1, 2, 1, 3], [0, 0, 1, 1], [0, 0, 0, 0]], note: '出现全零行：有效方程只有 2 个，未知数有 3 个。' },
            { label: '判断解的情况', mat: [[1, 2, 1, 3], [0, 0, 1, 1], [0, 0, 0, 0]], note: 'r(A) = r(A|b) = 2 < 3，有无穷多解。x₃ = 1，x₁ = 3 − 2x₂ − x₃ = 2 − 2x₂；令 x₂ = k，通解 (2,0,1)ᵀ + k(−2,1,0)ᵀ。', status: 'infinite' }
          ]
        },
        none: {
          name: '无解', steps: [
            { label: '写出增广矩阵', mat: [[1, 2, -1, 1], [2, 4, -2, 3], [1, -1, 1, 0]], note: '先按部就班消元。' },
            { label: 'r₂ − 2r₁', mat: [[1, 2, -1, 1], [0, 0, 0, 1], [1, -1, 1, 0]], note: '第 2 行变成 0 = 1，已经出现矛盾！' },
            { label: '结论：无解', mat: [[1, 2, -1, 1], [0, 0, 0, 1], [1, -1, 1, 0]], note: '出现形如 (0,0,0 | d) 且 d ≠ 0 的行，说明 r(A) = 2 < r(A|b) = 3，方程组无解。', status: 'none' }
          ]
        }
      };
      let cur = 'unique', idx = 0;
      let html = '<div class="lab-layout"><div class="lab-stage" data-role="stage" style="min-height:200px"></div><div class="lab-controls">';
      html += '<div class="lab-btn-row" data-role="choices"></div>';
      html += '<div class="lab-btn-row"><button class="btn sm" type="button" data-role="prev">← 上一步</button><button class="btn sm primary" type="button" data-role="next">下一步 →</button><button class="btn sm" type="button" data-role="reset">重置</button></div>';
      html += '<div class="lab-msg" data-role="msg"></div><div class="lab-note">增广矩阵的最后一列是常数项；只做初等行变换（换行、倍乘、倍加），不会改变方程组的解集。</div></div></div>';
      body.innerHTML = html;
      const stage = body.querySelector('[data-role=stage]'), msgEl = body.querySelector('[data-role=msg]'), prevBtn = body.querySelector('[data-role=prev]'), nextBtn = body.querySelector('[data-role=next]'), choices = body.querySelector('[data-role=choices]');
      Object.keys(systems).forEach(k => { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip' + (k === cur ? ' active' : ''); b.textContent = systems[k].name; b.dataset.k = k; b.onclick = () => { cur = k; idx = 0; choices.querySelectorAll('.chip').forEach(c => c.classList.toggle('active', c.dataset.k === k)); render(); }; choices.appendChild(b); });
      prevBtn.onclick = () => { if (idx > 0) { idx--; render(); } };
      nextBtn.onclick = () => { const s = systems[cur]; if (idx < s.steps.length - 1) { idx++; render(); } };
      body.querySelector('[data-role=reset]').onclick = () => { idx = 0; render(); };
      function render() {
        const s = systems[cur], step = s.steps[idx];
        stage.innerHTML = '<div style="text-align:center"><div style="font-size:.95rem;font-weight:700;color:#134c47;margin-bottom:8px">' + step.label + '</div>' + matrixHTML(step.mat, { aug: true }) + '</div>';
        prevBtn.disabled = idx === 0; nextBtn.disabled = idx === s.steps.length - 1;
        msgEl.className = 'lab-msg' + (step.status === 'unique' ? ' ok' : step.status ? ' warn' : '');
        msgEl.textContent = step.note;
      }
      render();
    }
  };

  /* =========================================================
     9. solution-structure
     ========================================================= */
  LA.labs['solution-structure'] = {
    title: '实验：通解 = 特解 + 齐次通解',
    desc: '拖动参数 t，看解点在直线 x + y = 1 上移动：它从特解 (1,0) 出发，沿着齐次解方向 (−1,1) 滑动。',
    mount(body) {
      let t = 0, playing = false, raf = null, dir = 1;
      body.innerHTML = '<div class="lab-layout"><div class="lab-stage" data-role="stage"></div><div class="lab-controls">' +
        '<div class="ctrl-row"><label>参数 t</label><input type="range" data-role="t" min="-2" max="2" step="0.05" value="0"><span class="val" data-role="tval">0</span></div>' +
        '<div class="lab-btn-row"><button class="btn sm primary" type="button" data-role="play">▶ 自动演示</button><button class="btn sm" type="button" data-role="reset">重置 t = 0</button></div>' +
        '<div class="lab-readout"><div class="lab-stat accent">当前解 x(t)<b data-role="x"></b></div><div class="lab-stat">满足 Ax = b？<b data-role="check"></b></div></div>' +
        '<div class="lab-msg ok">方程组 x + y = 1 的通解：x = (1, 0)ᵀ + t(−1, 1)ᵀ。紫色点是特解 (1,0)，绿色箭头是齐次方程 x + y = 0 的解方向 (−1,1)。</div>' +
        '<div class="lab-note">非齐次方程组的解集是一条不过原点的直线（特解平移齐次解空间）；虚线 x + y = 0 是齐次解空间，过原点。</div></div></div>';
      const stage = body.querySelector('[data-role=stage]'), slider = body.querySelector('[data-role=t]'), tval = body.querySelector('[data-role=tval]'), xEl = body.querySelector('[data-role=x]'), playBtn = body.querySelector('[data-role=play]');
      function draw() {
        const W = 380, H = 300, unit = 52, cx = 190, cy = 160;
        const P = (x, y) => [cx + x * unit, cy - y * unit];
        let s = arrowDefs('ss-dir', '#1c655f') + arrowDefs('ss-t', '#c4633a');
        s += gridSVG(cx, cy, unit, -3, 3, -3, 2, W, H);
        // homogeneous line y=-x
        const h1 = P(-2.6, 2.6), h2 = P(2.6, -2.6);
        s += '<line x1="' + h1[0].toFixed(1) + '" y1="' + h1[1].toFixed(1) + '" x2="' + h2[0].toFixed(1) + '" y2="' + h2[1].toFixed(1) + '" stroke="#b9b09f" stroke-width="1.6" stroke-dasharray="6 5"/>';
        s += svgText(h2[0] - 40, h2[1] - 8, 'x + y = 0（齐次）', { size: 10, fill: '#8b8476', anchor: 'end' });
        // nonhomogeneous line y=1-x
        const l1 = P(-2.6, 3.6), l2 = P(3.6, -2.6);
        // clip roughly within view: endpoints param t=-2..2: (1-t? wait x=(1,0)+t(-1,1) => x=1-t, y=t)
        const A0 = P(1 + 2, -2), B0 = P(1 - 2, 2);
        s += '<line x1="' + A0[0].toFixed(1) + '" y1="' + A0[1].toFixed(1) + '" x2="' + B0[0].toFixed(1) + '" y2="' + B0[1].toFixed(1) + '" stroke="#1c655f" stroke-width="3" stroke-linecap="round" opacity=".75"/>';
        s += svgText(B0[0] + 8, B0[1] + 14, 'x + y = 1（非齐次）', { size: 10, fill: '#134c47', anchor: 'start' });
        const O = P(0, 0), base = P(1, 0), pt = P(1 - t, t), dirEnd = P(1 - 0.5, 0.5);
        // direction vector from base
        s += '<line x1="' + base[0].toFixed(1) + '" y1="' + base[1].toFixed(1) + '" x2="' + dirEnd[0].toFixed(1) + '" y2="' + dirEnd[1].toFixed(1) + '" stroke="#1c655f" stroke-width="2.6" marker-end="url(#ss-dir)"/>';
        // t * direction from base to pt
        if (Math.abs(t) > 0.03) {
          s += '<line x1="' + base[0].toFixed(1) + '" y1="' + base[1].toFixed(1) + '" x2="' + pt[0].toFixed(1) + '" y2="' + pt[1].toFixed(1) + '" stroke="#c4633a" stroke-width="2.6" stroke-dasharray="5 4" marker-end="url(#ss-t)"/>';
        }
        s += '<circle cx="' + base[0].toFixed(1) + '" cy="' + base[1].toFixed(1) + '" r="5" fill="#6a4b88"/><text x="' + (base[0] + 7) + '" y="' + (base[1] + 16) + '" font-size="10" fill="#573b72">特解 (1,0)</text>';
        s += '<circle cx="' + pt[0].toFixed(1) + '" cy="' + pt[1].toFixed(1) + '" r="7" fill="#c4633a" stroke="#fff" stroke-width="2"/>';
        s += svgText(pt[0] + 10, pt[1] - 9, '(' + fmt(1 - t, 2) + ', ' + fmt(t, 2) + ')', { fill: '#9a4a27', anchor: 'start', size: 11 });
        s += svgText(W / 2, 22, 'x(t) = (1, 0)ᵀ + t(−1, 1)ᵀ', { size: 13, fill: '#134c47' });
        stage.innerHTML = svgWrap(W, H, s);
        tval.textContent = fmt(t, 2); slider.value = t;
        xEl.textContent = '(' + fmt(1 - t, 2) + ', ' + fmt(t, 2) + ')';
        body.querySelector('[data-role=check]').textContent = fmt((1 - t) + t, 2) + ' = 1 ✓';
      }
      slider.addEventListener('input', () => { t = parseFloat(slider.value); draw(); });
      body.querySelector('[data-role=reset]').onclick = () => { t = 0; draw(); };
      playBtn.onclick = () => {
        playing = !playing; playBtn.textContent = playing ? '⏸ 暂停' : '▶ 自动演示';
        if (playing) { const tick = () => { if (!document.body.contains(stage)) { playing = false; return; } t += dir * 0.025; if (t > 2) { t = 2; dir = -1; } if (t < -2) { t = -2; dir = 1; } draw(); if (playing) raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick); }
        else if (raf) cancelAnimationFrame(raf);
      };
      draw();
    }
  };

  /* =========================================================
     10. span-lab
     ========================================================= */
  LA.labs['span-lab'] = {
    title: '实验：用两个向量拼出目标向量',
    desc: '拖动系数 c₁、c₂，看 c₁a₁ + c₂a₂ 怎样逼近目标 b；点击“自动求解”直接找到唯一的表示系数。',
    mount(body) {
      const a1 = [2, 0.5], a2 = [0.5, 1.8], targets = { '目标 1': [2.5, 2.3], '目标 2': [-1, 1.6], '目标 3': [1.2, -0.4] };
      let curT = '目标 1', b = targets[curT].slice(), c1 = 0.8, c2 = 0.8;
      const detA = a1[0] * a2[1] - a1[1] * a2[0];
      body.innerHTML = '<div class="lab-layout"><div class="lab-stage" data-role="stage"></div><div class="lab-controls">' +
        '<div class="ctrl-row"><label>系数 c₁</label><input type="range" data-k="c1" min="-2" max="2" step="0.05" value="' + c1 + '"><span class="val" data-v="c1">' + c1 + '</span></div>' +
        '<div class="ctrl-row"><label>系数 c₂</label><input type="range" data-k="c2" min="-2" max="2" step="0.05" value="' + c2 + '"><span class="val" data-v="c2">' + c2 + '</span></div>' +
        '<div class="lab-btn-row" data-role="targets"></div><button class="btn sm primary" type="button" data-role="solve">自动求解系数</button>' +
        '<div class="lab-readout"><div class="lab-stat accent">当前组合 c₁a₁ + c₂a₂<b data-role="w"></b></div><div class="lab-stat">与目标 b 的差<b data-role="diff"></b></div></div>' +
        '<div class="lab-msg" data-role="msg"></div><div class="lab-note">a₁ = (2, 0.5)，a₂ = (0.5, 1.8) 不共线，所以平面内任意目标 b 都能被唯一表示：解 2×2 方程组即可。</div></div></div>';
      const stage = body.querySelector('[data-role=stage]'), msgEl = body.querySelector('[data-role=msg]'), tBox = body.querySelector('[data-role=targets]');
      Object.keys(targets).forEach(name => { const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'chip' + (name === curT ? ' active' : ''); btn.textContent = name; btn.onclick = () => { curT = name; b = targets[name].slice(); tBox.querySelectorAll('.chip').forEach(x => x.classList.toggle('active', x.textContent === name)); render(); }; tBox.appendChild(btn); });
      body.querySelectorAll('input[type=range]').forEach(inp => inp.addEventListener('input', () => { const k = inp.getAttribute('data-k'); if (k === 'c1') c1 = parseFloat(inp.value); else c2 = parseFloat(inp.value); body.querySelector('[data-v=' + k + ']').textContent = fmt(k === 'c1' ? c1 : c2, 2); render(); }));
      body.querySelector('[data-role=solve]').onclick = () => { c1 = (b[0] * a2[1] - b[1] * a2[0]) / detA; c2 = (a1[0] * b[1] - a1[1] * b[0]) / detA; syncSliders(); render(); };
      function syncSliders() { body.querySelector('[data-k=c1]').value = c1; body.querySelector('[data-v=c1]').textContent = fmt(c1, 2); body.querySelector('[data-k=c2]').value = c2; body.querySelector('[data-v=c2]').textContent = fmt(c2, 2); }
      function render() {
        const w = [c1 * a1[0] + c2 * a2[0], c1 * a1[1] + c2 * a2[1]];
        const diff = Math.hypot(w[0] - b[0], w[1] - b[1]);
        const W = 380, H = 300, unit = 38, cx = 160, cy = 165;
        const P = (x, y) => [cx + x * unit, cy - y * unit];
        let s = arrowDefs('sp-a1', '#1c655f') + arrowDefs('sp-a2', '#355d8a') + arrowDefs('sp-b', '#c4633a') + arrowDefs('sp-w', '#6a4b88');
        s += gridSVG(cx, cy, unit, -4, 5, -4, 3, W, H);
        const o = P(0, 0), pa1 = P(a1[0], a1[1]), pa2 = P(a2[0], a2[1]), pb = P(b[0], b[1]), p1 = P(c1 * a1[0], c1 * a1[1]), p2 = P(c2 * a2[0], c2 * a2[1]), pw = P(w[0], w[1]);
        s += '<line x1="' + o[0].toFixed(1) + '" y1="' + o[1].toFixed(1) + '" x2="' + p1[0].toFixed(1) + '" y2="' + p1[1].toFixed(1) + '" stroke="#1c655f" stroke-width="2" stroke-dasharray="4 4"/>';
        s += '<line x1="' + p1[0].toFixed(1) + '" y1="' + p1[1].toFixed(1) + '" x2="' + (p1[0] + (p2[0] - o[0])).toFixed(1) + '" y2="' + (p1[1] + (p2[1] - o[1])).toFixed(1) + '" stroke="#355d8a" stroke-width="2" stroke-dasharray="4 4"/>';
        s += svgArrow(o[0], o[1], pa1[0], pa1[1], '#1c655f', 'sp-a1', 3);
        s += svgArrow(o[0], o[1], pa2[0], pa2[1], '#355d8a', 'sp-a2', 3);
        s += svgArrow(o[0], o[1], pb[0], pb[1], '#c4633a', 'sp-b', 3);
        s += svgArrow(o[0], o[1], pw[0], pw[1], '#6a4b88', 'sp-w', 2.6);
        s += svgText(pa1[0] + 6, pa1[1] + 15, 'a₁', { fill: '#134c47', anchor: 'start', size: 12 });
        s += svgText(pa2[0] - 7, pa2[1] - 7, 'a₂', { fill: '#2a4c73', anchor: 'end', size: 12 });
        s += svgText(pb[0] + 8, pb[1] - 7, 'b', { fill: '#9a4a27', anchor: 'start', size: 13 });
        s += svgText(pw[0] + 8, pw[1] + 15, 'c₁a₁+c₂a₂', { fill: '#573b72', anchor: 'start', size: 10 });
        stage.innerHTML = svgWrap(W, H, s);
        body.querySelector('[data-role=w]').textContent = '(' + fmt(w[0], 2) + ', ' + fmt(w[1], 2) + ')';
        body.querySelector('[data-role=diff]').textContent = fmt(diff, 3);
        if (diff < 0.04) { msgEl.className = 'lab-msg ok'; msgEl.textContent = '拼出来了！c₁ = ' + fmt(c1, 2) + '，c₂ = ' + fmt(c2, 2) + '，即 b = ' + fmt(c1, 2) + 'a₁ + ' + fmt(c2, 2) + 'a₂。'; }
        else { msgEl.className = 'lab-msg'; msgEl.textContent = '还在逼近中：继续调整 c₁、c₂，或点“自动求解系数”。'; }
      }
      render();
    }
  };

  /* =========================================================
     11. basis-lab
     ========================================================= */
  LA.labs['basis-lab'] = {
    title: '实验：换一组基，坐标怎么变？',
    desc: '选择一组基，拖动目标点 p，观察它在不同基下的坐标（即线性表示的系数），以及新基网格怎样铺满平面。',
    mount(body) {
      const bases = { '标准基': [[1, 0], [0, 1]], '斜基': [[1, 1], [-1, 1]], '另一组': [[2, 0], [1, 1]] };
      let cur = '斜基', p = [2, 1];
      let html = '<div class="lab-layout"><div class="lab-stage" data-role="stage"></div><div class="lab-controls">';
      html += '<div class="lab-btn-row" data-role="bases"></div>';
      html += '<div class="ctrl-row"><label>p 的横坐标</label><input type="range" data-k="px" min="-3" max="3" step="0.25" value="' + p[0] + '"><span class="val" data-v="px">' + p[0] + '</span></div>';
      html += '<div class="ctrl-row"><label>p 的纵坐标</label><input type="range" data-k="py" min="-3" max="3" step="0.25" value="' + p[1] + '"><span class="val" data-v="py">' + p[1] + '</span></div>';
      html += '<div class="lab-readout"><div class="lab-stat accent">在新基下的坐标 (c₁, c₂)<b data-role="coord"></b></div><div class="lab-stat">基的行列式<b data-role="det"></b></div></div><div class="lab-msg" data-role="msg"></div><div class="lab-note">坐标就是线性表示的系数：p = c₁b₁ + c₂b₂。求坐标 = 解方程组 B·c = p；过渡矩阵 P = A⁻¹B 可以把旧坐标换成新坐标。</div></div></div>';
      body.innerHTML = html;
      const stage = body.querySelector('[data-role=stage]'), msgEl = body.querySelector('[data-role=msg]'), bBox = body.querySelector('[data-role=bases]');
      Object.keys(bases).forEach(name => { const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'chip' + (name === cur ? ' active' : ''); btn.textContent = name; btn.onclick = () => { cur = name; bBox.querySelectorAll('.chip').forEach(x => x.classList.toggle('active', x.textContent === name)); render(); }; bBox.appendChild(btn); });
      body.querySelectorAll('input[type=range]').forEach(inp => inp.addEventListener('input', () => { const k = inp.getAttribute('data-k'); if (k === 'px') p[0] = parseFloat(inp.value); else p[1] = parseFloat(inp.value); body.querySelector('[data-v=' + k + ']').textContent = fmt(k === 'px' ? p[0] : p[1], 2); render(); }));
      function render() {
        const [b1, b2] = bases[cur]; const det = b1[0] * b2[1] - b1[1] * b2[0];
        const c1 = (p[0] * b2[1] - p[1] * b2[0]) / det, c2 = (b1[0] * p[1] - b1[1] * p[0]) / det;
        const W = 380, H = 300, unit = 38, cx = 190, cy = 160;
        const P = (x, y) => [cx + x * unit, cy - y * unit];
        let s = arrowDefs('bs-b1', '#1c655f') + arrowDefs('bs-b2', '#c4633a') + arrowDefs('bs-p', '#6a4b88');
        s += gridSVG(cx, cy, unit, -5, 5, -4, 4, W, H);
        // new grid lines
        for (let i = -4; i <= 4; i++) {
          const a = P(b1[0] * i - b2[0] * 4, b1[1] * i - b2[1] * 4), b = P(b1[0] * i + b2[0] * 4, b1[1] * i + b2[1] * 4);
          s += '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '" stroke="rgba(28,101,95,.17)" stroke-width="1.2"/>';
          const c = P(b2[0] * i - b1[0] * 4, b2[1] * i - b1[1] * 4), d = P(b2[0] * i + b1[0] * 4, b2[1] * i + b1[1] * 4);
          s += '<line x1="' + c[0].toFixed(1) + '" y1="' + c[1].toFixed(1) + '" x2="' + d[0].toFixed(1) + '" y2="' + d[1].toFixed(1) + '" stroke="rgba(196,99,58,.17)" stroke-width="1.2"/>';
        }
        const o = P(0, 0), pb1 = P(b1[0], b1[1]), pb2 = P(b2[0], b2[1]), pp = P(p[0], p[1]);
        const pc1 = P(c1 * b1[0], c1 * b1[1]), pc2 = P(c2 * b2[0], c2 * b2[1]);
        // dashed parallelogram components
        s += '<line x1="' + o[0].toFixed(1) + '" y1="' + o[1].toFixed(1) + '" x2="' + pc1[0].toFixed(1) + '" y2="' + pc1[1].toFixed(1) + '" stroke="#1c655f" stroke-width="2.2" stroke-dasharray="4 4"/>';
        s += '<line x1="' + pc1[0].toFixed(1) + '" y1="' + pc1[1].toFixed(1) + '" x2="' + pp[0].toFixed(1) + '" y2="' + pp[1].toFixed(1) + '" stroke="#c4633a" stroke-width="2.2" stroke-dasharray="4 4"/>';
        s += svgArrow(o[0], o[1], pb1[0], pb1[1], '#1c655f', 'bs-b1', 2.8);
        s += svgArrow(o[0], o[1], pb2[0], pb2[1], '#c4633a', 'bs-b2', 2.8);
        s += svgArrow(o[0], o[1], pp[0], pp[1], '#6a4b88', 'bs-p', 3.2);
        s += svgText(pb1[0] + 6, pb1[1] - 6, 'b₁', { anchor: 'start', fill: '#134c47', size: 12 });
        s += svgText(pb2[0] + 6, pb2[1] - 6, 'b₂', { anchor: 'start', fill: '#9a4a27', size: 12 });
        s += svgText(pp[0] + 7, pp[1] - 7, 'p', { anchor: 'start', fill: '#573b72', size: 13 });
        s += svgText(W / 2, 22, '基：b₁=(' + fmt(b1[0]) + ',' + fmt(b1[1]) + ')，b₂=(' + fmt(b2[0]) + ',' + fmt(b2[1]) + ')', { size: 12, fill: '#134c47' });
        stage.innerHTML = svgWrap(W, H, s);
        body.querySelector('[data-role=coord]').textContent = '(' + fmt(c1, 2) + ', ' + fmt(c2, 2) + ')';
        body.querySelector('[data-role=det]').textContent = fmt(det, 2);
        msgEl.className = 'lab-msg ok'; msgEl.textContent = 'p = (' + fmt(p[0], 2) + ', ' + fmt(p[1], 2) + ') = ' + fmt(c1, 2) + ' b₁ + ' + fmt(c2, 2) + ' b₂，所以新坐标为 (' + fmt(c1, 2) + ', ' + fmt(c2, 2) + ')。';
      }
      render();
    }
  };

  /* =========================================================
     12. gram-schmidt
     ========================================================= */
  LA.labs['gram-schmidt'] = {
    title: '实验：施密特正交化（减去投影）',
    desc: '拖动 v₁ 的方向和 v₂ 的坐标，看 v₂ 减去在 v₁ 上的投影后，剩下的绿色向量怎样与 v₁ 垂直。',
    mount(body) {
      let st = { ang: 30, x2: 1, y2: 2 };
      let html = '<div class="lab-layout"><div class="lab-stage" data-role="stage"></div><div class="lab-controls">';
      html += '<div class="ctrl-row"><label>v₁ 方向</label><input type="range" data-k="ang" min="0" max="180" step="1" value="' + st.ang + '"><span class="val" data-v="ang">' + st.ang + '°</span></div>';
      html += '<div class="ctrl-row"><label>v₂ 横坐标</label><input type="range" data-k="x2" min="-3" max="3" step="0.25" value="' + st.x2 + '"><span class="val" data-v="x2">' + st.x2 + '</span></div>';
      html += '<div class="ctrl-row"><label>v₂ 纵坐标</label><input type="range" data-k="y2" min="-3" max="3" step="0.25" value="' + st.y2 + '"><span class="val" data-v="y2">' + st.y2 + '</span></div>';
      html += '<div class="lab-readout"><div class="lab-stat accent">投影系数 (v₂·v₁)/(v₁·v₁)<b data-role="k"></b></div><div class="lab-stat">正交分量 v₂ − 投影<b data-role="e"></b></div><div class="lab-stat">v₁·v₂<b data-role="dot"></b></div><div class="lab-stat">是否线性无关<b data-role="ind"></b></div></div>';
      html += '<div class="lab-msg" data-role="msg"></div><div class="lab-note">施密特正交化：β₁ = v₁；β₂ = v₂ − [(v₂·β₁)/(β₁·β₁)] β₁。β₂ 与 β₁ 垂直，最后分别除以各自长度就得到标准正交基。</div></div></div>';
      body.innerHTML = html;
      const stage = body.querySelector('[data-role=stage]'), msgEl = body.querySelector('[data-role=msg]');
      body.querySelectorAll('input[type=range]').forEach(inp => inp.addEventListener('input', () => { const k = inp.getAttribute('data-k'); st[k] = parseFloat(inp.value); body.querySelector('[data-v=' + k + ']').textContent = k === 'ang' ? st[k] + '°' : fmt(st[k], 2); render(); }));
      function render() {
        const r = st.ang * Math.PI / 180; const v1 = [2 * Math.cos(r), 2 * Math.sin(r)]; const v2 = [st.x2, st.y2];
        const dot = v1[0] * v2[0] + v1[1] * v2[1], n1 = v1[0] * v1[0] + v1[1] * v1[1], k = dot / n1;
        const proj = [k * v1[0], k * v1[1]], e = [v2[0] - proj[0], v2[1] - proj[1]], ne = Math.hypot(e[0], e[1]);
        const W = 380, H = 300, unit = 38, cx = 180, cy = 165;
        const P = (x, y) => [cx + x * unit, cy - y * unit];
        let s = arrowDefs('gs-v1', '#1c655f') + arrowDefs('gs-v2', '#355d8a') + arrowDefs('gs-e', '#c4633a');
        s += gridSVG(cx, cy, unit, -4, 5, -4, 3, W, H);
        const o = P(0, 0), p1 = P(proj[0], proj[1]), p2 = P(v2[0], v2[1]), pe = P(e[0], e[1]), pv1 = P(v1[0], v1[1]);
        if (Math.abs(k) > 0.02) s += '<line x1="' + o[0].toFixed(1) + '" y1="' + o[1].toFixed(1) + '" x2="' + p1[0].toFixed(1) + '" y2="' + p1[1].toFixed(1) + '" stroke="#1c655f" stroke-width="2.4" stroke-dasharray="5 4"/>';
        s += '<line x1="' + p1[0].toFixed(1) + '" y1="' + p1[1].toFixed(1) + '" x2="' + p2[0].toFixed(1) + '" y2="' + p2[1].toFixed(1) + '" stroke="#c4633a" stroke-width="2" stroke-dasharray="4 4"/>';
        s += '<line x1="' + o[0].toFixed(1) + '" y1="' + o[1].toFixed(1) + '" x2="' + pe[0].toFixed(1) + '" y2="' + pe[1].toFixed(1) + '" stroke="#c4633a" stroke-width="3" marker-end="url(#gs-e)"/>';
        s += svgArrow(o[0], o[1], pv1[0], pv1[1], '#1c655f', 'gs-v1', 3.2);
        s += svgArrow(o[0], o[1], p2[0], p2[1], '#355d8a', 'gs-v2', 3.2);
        s += svgText(pv1[0] + 6, pv1[1] - 7, 'v₁', { anchor: 'start', fill: '#134c47', size: 13 });
        s += svgText(p2[0] + 6, p2[1] - 7, 'v₂', { anchor: 'start', fill: '#2a4c73', size: 13 });
        s += svgText(pe[0] + 6, pe[1] + 15, 'β₂ = v₂ − 投影', { anchor: 'start', fill: '#9a4a27', size: 10 });
        if (ne > 0.08) {
          // right angle mark at p1 between (proj direction) and e
          const l1 = Math.hypot(v1[0], v1[1]) || 1, l2 = Math.hypot(e[0], e[1]) || 1; const sz = 10 / unit;
          const u1 = [v1[0] / l1, v1[1] / l1], u2 = [-e[0] / l2, -e[1] / l2]; // from p1 toward origin and toward e
          const q1 = P(proj[0] + u1[0] * sz, proj[1] + u1[1] * sz), q2 = P(proj[0] + (u1[0] + u2[0]) * sz, proj[1] + (u1[1] + u2[1]) * sz), q3 = P(proj[0] + u2[0] * sz, proj[1] + u2[1] * sz);
          s += '<polyline points="' + [q1, q2, q3].map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ') + '" fill="none" stroke="#a77b22" stroke-width="1.6"/>';
        }
        stage.innerHTML = svgWrap(W, H, s);
        body.querySelector('[data-role=k]').textContent = fmt(k, 3);
        body.querySelector('[data-role=e]').textContent = '(' + fmt(e[0], 2) + ', ' + fmt(e[1], 2) + ')';
        body.querySelector('[data-role=dot]').textContent = fmt(dot, 2);
        body.querySelector('[data-role=ind]').textContent = ne > 0.08 ? '线性无关' : '线性相关';
        if (ne > 0.08) { msgEl.className = 'lab-msg ok'; msgEl.textContent = 'β₂ = (' + fmt(e[0], 2) + ', ' + fmt(e[1], 2) + ')，可以验证 β₂·v₁ = ' + fmt(e[0] * v1[0] + e[1] * v1[1], 2) + ' ≈ 0：它与 v₁ 垂直，方向就是标准正交基的第二个方向。'; }
        else { msgEl.className = 'lab-msg warn'; msgEl.textContent = 'v₂ 与 v₁ 共线（线性相关），正交分量为 0，无法得到第二个正交方向；施密特正交化要求原向量组线性无关。'; }
      }
      render();
    }
  };

  /* =========================================================
     13. eigen-lab
     ========================================================= */
  LA.labs['eigen-lab'] = {
    title: '实验：特征向量 = 变换后方向不变的方向',
    desc: '拖动矩阵元素或选预设，观察单位向量 v 绕圆旋转时，Av 何时与 v 共线（此时 v 就是特征向量）；绿色虚线是实特征方向。',
    mount(body) {
      let st = { a: 2, b: 1, c: 1, d: 2 }, theta = 0, running = true, raf = null;
      const presets = {
        '对称拉伸': [2, 1, 1, 2], '纯拉伸': [2, 0, 0, 0.5], '旋转 90°': [0, -1, 1, 0], '剪切': [1, 1, 0, 1], '压扁': [1, 1, 1, 1]
      };
      let html = '<div class="lab-layout"><div class="lab-stage" data-role="stage"></div><div class="lab-controls">';
      html += '<div class="lab-btn-row" data-role="presets"></div>';
      html += '<div class="ctrl-row"><label>a</label><input type="range" data-k="a" min="-2" max="2" step="0.25" value="2"><span class="val" data-v="a">2</span></div>';
      html += '<div class="ctrl-row"><label>b</label><input type="range" data-k="b" min="-2" max="2" step="0.25" value="1"><span class="val" data-v="b">1</span></div>';
      html += '<div class="ctrl-row"><label>c</label><input type="range" data-k="c" min="-2" max="2" step="0.25" value="1"><span class="val" data-v="c">1</span></div>';
      html += '<div class="ctrl-row"><label>d</label><input type="range" data-k="d" min="-2" max="2" step="0.25" value="2"><span class="val" data-v="d">2</span></div>';
      html += '<div class="lab-btn-row"><button class="btn sm primary" type="button" data-role="toggle">⏸ 暂停旋转</button></div>';
      html += '<div class="lab-readout"><div class="lab-stat accent">tr(A), det(A)<b data-role="td"></b></div><div class="lab-stat">特征值<b data-role="eig"></b></div><div class="lab-stat">当前 v<b data-role="v"></b></div><div class="lab-stat">Av 与 v 的叉积<b data-role="cross"></b></div></div>';
      html += '<div class="lab-msg" data-role="msg"></div><div class="lab-note">特征方程 det(λE − A) = 0；λ₁+λ₂ = tr(A)，λ₁λ₂ = det(A)。当 Av 与 v 共线（叉积约为 0）时，v 的方向就是特征方向，比例系数就是对应特征值。</div></div></div>';
      body.innerHTML = html;
      const stage = body.querySelector('[data-role=stage]'), msgEl = body.querySelector('[data-role=msg]'), toggleBtn = body.querySelector('[data-role=toggle]'), presetBox = body.querySelector('[data-role=presets]');
      Object.keys(presets).forEach(name => { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = name; b.onclick = () => { const p = presets[name]; st = { a: p[0], b: p[1], c: p[2], d: p[3] }; sync(true); }; presetBox.appendChild(b); });
      body.querySelectorAll('input[type=range]').forEach(inp => inp.addEventListener('input', () => { st[inp.getAttribute('data-k')] = parseFloat(inp.value); sync(false); }));
      toggleBtn.onclick = () => { running = !running; toggleBtn.textContent = running ? '⏸ 暂停旋转' : '▶ 继续旋转'; if (running) loop(); };
      function sync(fromPreset) { if (fromPreset) body.querySelectorAll('input[type=range]').forEach(inp => { const k = inp.getAttribute('data-k'); inp.value = st[k]; body.querySelector('[data-v=' + k + ']').textContent = fmt(st[k], 2); }); draw(); }
      function eigenData() {
        const { a, b, c, d } = st, tr = a + d, det = a * d - b * c, disc = (a - d) * (a - d) + 4 * b * c;
        if (disc < -1e-9) return { tr, det, real: false, disc };
        const sq = Math.sqrt(Math.max(0, disc)); const l1 = (tr + sq) / 2, l2 = (tr - sq) / 2;
        function evec(l) {
          // solve (A-lI)v=0: (a-l)x + b y=0, c x + (d-l)y=0
          let vx, vy;
          if (Math.abs(b) > 1e-9) { vx = b; vy = -(a - l); }
          else if (Math.abs(c) > 1e-9) { vx = d - l; vy = -c; }
          else { vx = 1; vy = 0; if (Math.abs(a - l) > Math.abs(d - l) && Math.abs(d - l) < 1e-9) { vx = 0; vy = 1; } }
          const nrm = Math.hypot(vx, vy) || 1; return [vx / nrm, vy / nrm];
        }
        const v1 = evec(l1), v2 = evec(l2);
        return { tr, det, real: true, disc, l1, l2, v1, v2 };
      }
      function draw() {
        const { a, b, c, d } = st; const E = eigenData(); const W = 380, H = 310, unit = 42, cx = 190, cy = 160;
        const P = (x, y) => [cx + x * unit, cy - y * unit];
        let s = arrowDefs('eg-v', '#355d8a') + arrowDefs('eg-av', '#c4633a');
        s += gridSVG(cx, cy, unit, -4, 4, -3, 3, W, H);
        // unit circle
        s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + unit + '" fill="none" stroke="#cfc7b6" stroke-width="1.4" stroke-dasharray="4 4"/>';
        // eigenlines
        if (E.real) {
          const lines = [{ v: E.v1, l: E.l1, col: '#2d7654' }, { v: E.v2, l: E.l2, col: '#a77b22' }];
          lines.forEach((ln, i) => {
            const L = 3.4; const q1 = P(-ln.v[0] * L, -ln.v[1] * L), q2 = P(ln.v[0] * L, ln.v[1] * L);
            s += '<line x1="' + q1[0].toFixed(1) + '" y1="' + q1[1].toFixed(1) + '" x2="' + q2[0].toFixed(1) + '" y2="' + q2[1].toFixed(1) + '" stroke="' + ln.col + '" stroke-width="1.6" stroke-dasharray="7 5" opacity=".8"/>';
            const q3 = P(ln.v[0] * 2.8, ln.v[1] * 2.8);
            s += '<text x="' + (q3[0] + 4).toFixed(1) + '" y="' + (q3[1] - 5).toFixed(1) + '" font-size="10" font-weight="700" fill="' + ln.col + '">λ' + (i + 1) + '=' + fmt(ln.l, 2) + '</text>';
          });
        }
        const v = [Math.cos(theta), Math.sin(theta)]; const av = [a * v[0] + b * v[1], c * v[0] + d * v[1]];
        const pv = P(v[0], v[1]), pav = P(clamp(av[0], -4.2, 4.2), clamp(av[1], -3.2, 3.2)), o = P(0, 0);
        s += svgArrow(o[0], o[1], pv[0], pv[1], '#355d8a', 'eg-v', 2.8);
        s += svgArrow(o[0], o[1], pav[0], pav[1], '#c4633a', 'eg-av', 3.2);
        s += svgText(pv[0] + 5, pv[1] + 14, 'v', { anchor: 'start', fill: '#2a4c73', size: 12 });
        s += svgText(pav[0] + 5, pav[1] - 6, 'Av', { anchor: 'start', fill: '#9a4a27', size: 12 });
        // draw ellipse image of unit circle? light path
        let path = '';
        for (let k = 0; k <= 72; k++) { const t = k / 72 * Math.PI * 2; const x = a * Math.cos(t) + b * Math.sin(t), y = c * Math.cos(t) + d * Math.sin(t); const q = P(x, y); path += (k === 0 ? 'M' : 'L') + q[0].toFixed(1) + ' ' + q[1].toFixed(1) + ' '; }
        s += '<path d="' + path + 'Z" fill="none" stroke="rgba(196,99,58,.28)" stroke-width="2"/>';
        s += svgText(W / 2, 20, 'A = [ ' + fmt(a, 2) + '  ' + fmt(b, 2) + ' ; ' + fmt(c, 2) + '  ' + fmt(d, 2) + ' ]', { size: 12, fill: '#134c47' });
        stage.innerHTML = svgWrap(W, H, s);
        body.querySelector('[data-role=td]').textContent = 'tr=' + fmt(E.tr, 2) + '，det=' + fmt(E.det, 2);
        body.querySelector('[data-role=eig]').textContent = E.real ? (fmt(E.l1, 2) + '，' + fmt(E.l2, 2)) : '无实特征值（复根）';
        body.querySelector('[data-role=v]').textContent = '(' + fmt(v[0], 2) + ', ' + fmt(v[1], 2) + ')';
        const cross = v[0] * av[1] - v[1] * av[0];
        body.querySelector('[data-role=cross]').textContent = fmt(cross, 3);
        if (!E.real) { msgEl.className = 'lab-msg'; msgEl.textContent = '判别式 Δ = (a−d)² + 4bc < 0：这个实矩阵没有实特征值。比如旋转 90° 的矩阵把每个非零向量都转了方向，没有“只伸缩”的实方向。'; }
        else if (Math.abs(cross) < 0.06) {
          const lam = Math.abs(v[0]) > Math.abs(v[1]) ? (av[0] / v[0]) : (av[1] / v[1]);
          msgEl.className = 'lab-msg ok'; msgEl.textContent = 'Av 与 v 几乎共线！此时 v 的方向就是特征方向，Av ≈ ' + fmt(lam, 2) + ' v（对应特征值约为 ' + fmt(lam, 2) + '）。继续旋转，经过绿色或金色虚线时都会出现共线。';
        } else { msgEl.className = 'lab-msg'; msgEl.textContent = 'Av 与 v 不共线（叉积 ' + fmt(cross, 2) + ' ≠ 0），说明这个方向不是特征方向。继续旋转，找 Av 与 v 共线的位置。'; }
      }
      function loop() { if (!running) return; if (!document.body.contains(stage)) { running = false; return; } theta += 0.012; if (theta > Math.PI * 2) theta -= Math.PI * 2; draw(); raf = requestAnimationFrame(loop); }
      draw(); loop();
    }
  };

  /* =========================================================
     14. quadratic-lab
     ========================================================= */
  LA.labs['quadratic-lab'] = {
    title: '实验：二次型的图像与正定性',
    desc: '拖动 a、b、c，观察二次型 f(x,y) = ax² + 2bxy + cy² 的等值线 f = 1 怎样在椭圆、双曲线、平行直线之间变化，以及特征值的符号如何决定形状。',
    mount(body) {
      let st = { a: 1, b: 0.4, c: 2 };
      const presets = { '椭圆（正定）': [1, 0.4, 2], '圆': [1, 0, 1], '双曲线（不定）': [1, 0, -1], '两平行直线（半正定）': [1, 0, 0], '负定': [-1, 0, -2], '压扁的椭圆': [1, 0.9, 1] };
      let html = '<div class="lab-layout"><div class="lab-stage" data-role="stage"></div><div class="lab-controls">';
      html += '<div class="lab-btn-row" data-role="presets"></div>';
      html += '<div class="ctrl-row"><label>a</label><input type="range" data-k="a" min="-3" max="3" step="0.25" value="1"><span class="val" data-v="a">1</span></div>';
      html += '<div class="ctrl-row"><label>b（交叉项一半）</label><input type="range" data-k="b" min="-2" max="2" step="0.25" value="0.4"><span class="val" data-v="b">0.4</span></div>';
      html += '<div class="ctrl-row"><label>c</label><input type="range" data-k="c" min="-3" max="3" step="0.25" value="2"><span class="val" data-v="c">2</span></div>';
      html += '<div class="lab-readout"><div class="lab-stat accent">特征值 λ₁, λ₂<b data-role="eig"></b></div><div class="lab-stat">正负惯性指数 (p, q)<b data-role="pq"></b></div><div class="lab-stat">类型<b data-role="type"></b></div><div class="lab-stat">f = 1 的图形<b data-role="curve"></b></div></div>';
      html += '<div class="lab-msg" data-role="msg"></div><div class="lab-note">这里 f(x,y) = a x² + 2b xy + c y²，矩阵为 [[a, b], [b, c]]。二次项系数 2b 对应交叉项 2b·xy，所以矩阵的交叉位置是 b，不是 2b。</div></div></div>';
      body.innerHTML = html;
      const stage = body.querySelector('[data-role=stage]'), msgEl = body.querySelector('[data-role=msg]'), presetBox = body.querySelector('[data-role=presets]');
      Object.keys(presets).forEach(name => { const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'chip'; btn.textContent = name; btn.onclick = () => { const p = presets[name]; st = { a: p[0], b: p[1], c: p[2] }; sync(true); }; presetBox.appendChild(btn); });
      body.querySelectorAll('input[type=range]').forEach(inp => inp.addEventListener('input', () => { st[inp.getAttribute('data-k')] = parseFloat(inp.value); sync(false); }));
      function sync(fromPreset) { if (fromPreset) body.querySelectorAll('input[type=range]').forEach(inp => { const k = inp.getAttribute('data-k'); inp.value = st[k]; body.querySelector('[data-v=' + k + ']').textContent = fmt(st[k], 2); }); else body.querySelectorAll('input[type=range]').forEach(inp => { body.querySelector('[data-v=' + inp.getAttribute('data-k') + ']').textContent = fmt(st[inp.getAttribute('data-k')], 2); }); draw(); }
      function draw() {
        const { a, b, c } = st; const tr = a + c, det = a * c - b * b, disc = Math.sqrt(Math.max(0, (a - c) * (a - c) + 4 * b * b));
        const l1 = (tr + disc) / 2, l2 = (tr - disc) / 2; const eps = 1e-7;
        const p = (l1 > eps ? 1 : 0) + (l2 > eps ? 1 : 0), q = (l1 < -eps ? 1 : 0) + (l2 < -eps ? 1 : 0);
        const W = 380, H = 310, cx = 190, cy = 155, unit = 46;
        let s = '';
        s += gridSVG(cx, cy, unit, -4, 4, -3, 3, W, H);
        // curve f=1 by polar sampling
        let path = ''; let open = false;
        const N = 720; let started = false;
        for (let i = 0; i <= N; i++) {
          const th = i / N * Math.PI * 2; const co = Math.cos(th), si = Math.sin(th); const qq = a * co * co + 2 * b * co * si + c * si * si;
          if (qq > 1e-5) {
            const r = 1 / Math.sqrt(qq); const x = r * co, y = r * si;
            if (Math.abs(x) < 4.05 && Math.abs(y) < 3.05) {
              const px = cx + x * unit, py = cy - y * unit;
              path += (started && open ? 'L' : 'M') + px.toFixed(1) + ' ' + py.toFixed(1) + ' ';
              started = true; open = true;
            } else { open = false; }
          } else { open = false; }
        }
        s += '<path d="' + path + '" fill="none" stroke="#1c655f" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>';
        s += '<text x="12" y="22" font-size="11" fill="#6d7878">绿色曲线：f(x, y) = 1</text>';
        stage.innerHTML = svgWrap(W, H, s);
        body.querySelector('[data-role=eig]').textContent = fmt(l1, 2) + '，' + fmt(l2, 2);
        body.querySelector('[data-role=pq]').textContent = '(' + p + ', ' + q + ')';
        let type, curve, msg;
        if (p === 2) { type = '正定'; curve = Math.abs(l1 - l2) < 0.05 ? '圆' : '椭圆'; msg = '两个特征值都大于 0：正定。f = 1 是有界闭曲线（椭圆/圆），f 在原点取严格最小值。'; }
        else if (q === 2) { type = '负定'; curve = '无实轨迹'; msg = '两个特征值都小于 0：负定。f 恒小于 0（除原点外），所以 f = 1 没有实数解。'; }
        else if (p === 1 && q === 1) { type = '不定'; curve = '双曲线（两支）'; msg = '一正一负：不定。原点像马鞍，f = 1 是双曲线，有两个分支。'; }
        else if (p === 1 && q === 0) { type = '半正定（退化）'; curve = '两条平行直线'; msg = '一个特征值为 0、一个为正：半正定但退化。f = 1 是两条平行直线（f 在某个方向上是平的）。'; }
        else if (p === 0 && q === 1) { type = '半负定（退化）'; curve = '无实轨迹'; msg = '一个特征值为 0、一个为负：半负定退化，f 恒 ≤ 0，f = 1 无实数解。'; }
        else { type = '零二次型（退化）'; curve = '全平面或无解'; msg = 'a = b = c = 0：f ≡ 0，不是 f = 1 的解（也无正负惯性）。'; }
        body.querySelector('[data-role=type]').textContent = type;
        body.querySelector('[data-role=curve]').textContent = curve;
        msgEl.className = 'lab-msg' + (p === 2 ? ' ok' : (q > 0 || p === 0 && q === 0 ? ' warn' : '')); msgEl.textContent = msg;
      }
      draw();
    }
  };

  /* =========================================================
     15. markov-lab
     ========================================================= */
  LA.labs['markov-lab'] = {
    title: '实验：马尔可夫链与稳定分布',
    desc: '调整“城市留下率”和“郊区留下率”，拖动年份 n，看人口分布怎样一年年变化并趋向稳定；稳定分布就是属于特征值 1 的特征向量。',
    mount(body) {
      let st = { a: 0.8, d: 0.6, n: 0 }, playing = false, timer = null;
      let html = '<div class="lab-layout"><div class="lab-stage" data-role="stage"></div><div class="lab-controls">';
      html += '<div class="ctrl-row"><label>城市留下率 a</label><input type="range" data-k="a" min="0" max="1" step="0.05" value="0.8"><span class="val" data-v="a">0.8</span></div>';
      html += '<div class="ctrl-row"><label>郊区留下率 d</label><input type="range" data-k="d" min="0" max="1" step="0.05" value="0.6"><span class="val" data-v="d">0.6</span></div>';
      html += '<div class="ctrl-row"><label>年份 n</label><input type="range" data-k="n" min="0" max="12" step="1" value="0"><span class="val" data-v="n">0</span></div>';
      html += '<div class="lab-btn-row"><button class="btn sm primary" type="button" data-role="play">▶ 播放迁移</button><button class="btn sm" type="button" data-role="reset">重置到第 0 年</button></div>';
      html += '<div class="lab-readout"><div class="lab-stat accent">第 n 年分布 (城市, 郊区)<b data-role="dist"></b></div><div class="lab-stat">稳定分布 π<b data-role="stat"></b></div></div>';
      html += '<div class="lab-msg" data-role="msg"></div><div class="lab-note">转移矩阵 P = [[a, 1−d], [1−a, d]]（按列：第 1 列是城市居民去向，第 2 列是郊区居民去向），每年 pₙ₊₁ = P pₙ；初始为 (1, 0)。</div></div></div>';
      body.innerHTML = html;
      const stage = body.querySelector('[data-role=stage]'), msgEl = body.querySelector('[data-role=msg]'), playBtn = body.querySelector('[data-role=play]');
      body.querySelectorAll('input[type=range]').forEach(inp => inp.addEventListener('input', () => { st[inp.getAttribute('data-k')] = parseFloat(inp.value); body.querySelector('[data-v=' + inp.getAttribute('data-k') + ']').textContent = inp.getAttribute('data-k') === 'n' ? st.n : fmt(st[inp.getAttribute('data-k')], 2); draw(); }));
      body.querySelector('[data-role=reset]').onclick = () => { st.n = 0; syncN(); draw(); };
      playBtn.onclick = () => { playing = !playing; playBtn.textContent = playing ? '⏸ 暂停' : '▶ 播放迁移'; if (playing) { if (st.n >= 12) st.n = 0; timer = setInterval(() => { if (!document.body.contains(stage)) { clearInterval(timer); return; } st.n++; if (st.n >= 12) { st.n = 12; playing = false; playBtn.textContent = '▶ 播放迁移'; clearInterval(timer); } syncN(); draw(); }, 380); } else { clearInterval(timer); } };
      function syncN() { body.querySelector('[data-k=n]').value = st.n; body.querySelector('[data-v=n]').textContent = st.n; }
      function distribution(n) {
        const { a, d } = st; let p0 = 1, p1 = 0;
        for (let i = 0; i < n; i++) { const n0 = a * p0 + (1 - d) * p1, n1 = (1 - a) * p0 + d * p1; p0 = n0; p1 = n1; }
        return [p0, p1];
      }
      function draw() {
        const [pc, ps] = distribution(st.n); const W = 380, H = 260;
        let s = '';
        const baseY = 210, maxH = 150, bw = 70, x1 = 120, x2 = 250;
        // 先判断是否属于“不收敛/不唯一”的退化情形，避免误用稳定分布公式
        const { a, d } = st; const den = (1 - a) + (1 - d);
        let statText = '', msgText = '', msgClass = 'lab-msg ok';
        if (a === 0 && d === 0) {
          statText = '周期 2（来回振荡）';
          msgClass = 'lab-msg warn'; msgText = 'a = d = 0：城市和郊区所有居民每年互换，分布会在 (100%, 0) 与 (0, 100%) 之间来回振荡，不收敛到唯一稳定分布。';
        } else if (a === 1 && d === 1) {
          statText = '不唯一（不迁移）';
          msgClass = 'lab-msg warn'; msgText = 'a = d = 1：没有人迁移，任何初始分布都保持不变，稳定分布不唯一。';
        } else {
          const sc = (1 - d) / den, ss = (1 - a) / den;
          statText = '(' + (sc * 100).toFixed(1) + '%, ' + (ss * 100).toFixed(1) + '%)';
          msgText = '分布会趋向稳定：π = (' + (sc * 100).toFixed(1) + '%, ' + (ss * 100).toFixed(1) + '%)。它满足 Pπ = π，即特征值 1 对应的特征向量再归一化。';
        }
        s += '<line x1="40" y1="210" x2="340" y2="210" stroke="#b8b1a2" stroke-width="1.5"/>';
        // grid 0, .5, 1
        [0, 0.5, 1].forEach(v => { const y = baseY - v * maxH; s += '<line x1="40" y1="' + y + '" x2="340" y2="' + y + '" stroke="#ece6da" stroke-width="1"/><text x="34" y="' + (y + 4) + '" text-anchor="end" font-size="10" fill="#6d7878">' + (v * 100) + '%</text>'; });
        s += '<rect x="' + (x1 - bw / 2) + '" y="' + (baseY - pc * maxH) + '" width="' + bw + '" height="' + (pc * maxH) + '" rx="6" fill="#1c655f"/>';
        s += '<rect x="' + (x2 - bw / 2) + '" y="' + (baseY - ps * maxH) + '" width="' + bw + '" height="' + (ps * maxH) + '" rx="6" fill="#c4633a"/>';
        s += '<text x="' + x1 + '" y="' + (baseY - pc * maxH - 8) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#134c47">' + (pc * 100).toFixed(1) + '%</text>';
        s += '<text x="' + x2 + '" y="' + (baseY - ps * maxH - 8) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#9a4a27">' + (ps * 100).toFixed(1) + '%</text>';
        s += '<text x="' + x1 + '" y="240" text-anchor="middle" font-size="14" font-weight="700" fill="#134c47">城市</text>';
        s += '<text x="' + x2 + '" y="240" text-anchor="middle" font-size="14" font-weight="700" fill="#9a4a27">郊区</text>';
        s += '<text x="190" y="24" text-anchor="middle" font-size="13" font-weight="700" fill="#202b2f">第 ' + st.n + ' 年的人口分布</text>';
        stage.innerHTML = svgWrap(W, H, s);
        body.querySelector('[data-role=dist]').textContent = '(' + (pc * 100).toFixed(1) + '%, ' + (ps * 100).toFixed(1) + '%)';
        body.querySelector('[data-role=stat]').textContent = statText;
        msgEl.className = msgClass; msgEl.textContent = msgText;
      }
      draw();
    }
  };

})();
