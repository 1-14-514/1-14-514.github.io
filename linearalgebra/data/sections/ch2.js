LA.addChapter({
  id: 'ch2', num: '第2章', title: '矩阵', en: 'Matrices', color: '#2f6f8f',
  subtitle: '线性代数的“语言与运算规则”。',
  topics: ['矩阵乘法', '逆矩阵与伴随矩阵', '矩阵的秩', '初等变换与初等矩阵'],
  intro: '矩阵不只是“数表”，它是线性变换的说明书。加法、数乘、乘法、逆、秩，是后面解方程组、研究向量组和特征值的共同语言。',
  sections: [
    {
      id: 'mat-1', num: '2.1', title: '矩阵与运算：一张表也能“相乘”',
      subtitle: '从成绩表、发货单理解矩阵；掌握乘法“行乘列”、转置、分块以及矩阵乘法的四个视角。',
      minutes: 16, importance: 3,
      tags: ['矩阵乘法', '转置', '分块矩阵', '特殊矩阵', '线性变换'],
      intro: '矩阵乘法是整门课最容易“想当然”的地方：它不满足交换律，也不满足消去律，但它的计算规则和实际意义都非常清晰。把“行乘列”练熟，再理解“左乘改行、右乘改列”，后面会顺很多。',
      objectives: [
        '认识零矩阵、单位矩阵、数量矩阵、对角矩阵、三角矩阵、对称矩阵',
        '熟练进行矩阵加法、数乘、乘法和转置，记住乘法成立的条件',
        '理解矩阵乘法的“行乘列”“列的线性组合”“线性变换”三种视角',
        String.raw`知道 $(AB)^{\mathrm{T}}=B^{\mathrm{T}}A^{\mathrm{T}}$、$(AB)^{-1}=B^{-1}A^{-1}$ 为什么顺序要反过来`
      ],
      content: String.raw`
<p class="lead"><strong>矩阵就是一个 $m\times n$ 的数表</strong>，有 $m$ 行 $n$ 列，记作 $A=(a_{ij})_{m\times n}$。它可以表示成绩表、发货单、图上的连通关系，也可以表示对平面或空间的一个线性变换。</p>

<h3><span class="h-num">01</span>几种必须认识的特殊矩阵</h3>
<div class="table-scroll">
  <table>
    <thead><tr><th>名称</th><th>长相</th><th>作用</th></tr></thead>
    <tbody>
      <tr><td>零矩阵 $O$</td><td>所有元素都是 0</td><td>相加的“零”；$AO=O$，但 $AB=O$ 不能推出 $A=O$ 或 $B=O$</td></tr>
      <tr><td>单位矩阵 $E$（或 $I$）</td><td>主对角线为 1，其余为 0</td><td>矩阵乘法的“1”：$EA=AE=A$</td></tr>
      <tr><td>数量矩阵 $kE$</td><td>主对角线全为 $k$，其余为 0</td><td>与任何同阶矩阵都可交换</td></tr>
      <tr><td>对角矩阵</td><td>除主对角线外全为 0</td><td>左乘相当于“按行伸缩”，右乘相当于“按列伸缩”</td></tr>
      <tr><td>对称矩阵</td><td>$A^{\mathrm{T}}=A$</td><td>第 5、6 章的主角，一定可以正交对角化</td></tr>
    </tbody>
  </table>
</div>

<h3><span class="h-num">02</span>加法、数乘与乘法</h3>
<p><strong>加法与数乘</strong>都要求“对应位置”操作：$A+B$ 要求同型，$(A+B)_{ij}=a_{ij}+b_{ij}$；数乘 $kA$ 是把每个元素都乘以 $k$。</p>
<p><strong>矩阵乘法</strong>的要求更严格：左边矩阵的列数必须等于右边矩阵的行数。设 $A$ 是 $m\times s$ 矩阵，$B$ 是 $s\times n$ 矩阵，则 $AB$ 是 $m\times n$ 矩阵，其第 $i$ 行第 $j$ 列元素为</p>
<div class="formula-card">
  <div class="fc-title">矩阵乘法定义（行乘列）</div>
  $$(AB)_{ij}=a_{i1}b_{1j}+a_{i2}b_{2j}+\cdots+a_{is}b_{sj}
  =\sum_{k=1}^{s}a_{ik}b_{kj}.$$
  <div class="fc-note">口诀：左边第 $i$ 行 点乘 右边第 $j$ 列，结果是 $C$ 的第 $i$ 行第 $j$ 列。维度口诀：$(m\times s)(s\times n)=(m\times n)$，中间的 $s$ 必须相同，结果取两头的 $m,n$。</div>
</div>
<div class="formula-card">
  $$\begin{pmatrix} a & b \\ c & d \end{pmatrix}\begin{pmatrix} x & y \\ z & w \end{pmatrix}
  =\begin{pmatrix} ax+bz & ay+bw \\ cx+dz & cy+dw \end{pmatrix}.$$
  <div class="fc-note">例：$\begin{pmatrix}1&2\\3&4\end{pmatrix}\begin{pmatrix}5&6\\7&8\end{pmatrix}=\begin{pmatrix}1\cdot5+2\cdot7&1\cdot6+2\cdot8\\3\cdot5+4\cdot7&3\cdot6+4\cdot8\end{pmatrix}=\begin{pmatrix}19&22\\43&50\end{pmatrix}$。</div>
</div>
<div class="lab-slot" data-lab="matrix-multiply"></div>

<h3><span class="h-num">03</span>换个视角看乘法：左乘改行，右乘改列</h3>
<ul>
  <li><span class="term">列的线性组合视角</span>：$AB$ 的第 $j$ 列等于 $A$ 的各列以 $B$ 的第 $j$ 列为系数的线性组合。即 $A(\boldsymbol{b}_1,\ldots,\boldsymbol{b}_n)=(A\boldsymbol{b}_1,\ldots,A\boldsymbol{b}_n)$。</li>
  <li><span class="term">行的线性组合视角</span>：$AB$ 的第 $i$ 行等于 $B$ 的各行以 $A$ 的第 $i$ 行为系数的线性组合。</li>
  <li><span class="term">变换视角</span>：把矩阵 $A$ 看成对向量 $\boldsymbol{x}$ 做变换 $\boldsymbol{x}\mapsto A\boldsymbol{x}$；乘积 $AB\boldsymbol{x}$ 表示先做 $B$ 的变换，再做 $A$ 的变换。</li>
</ul>
<div class="callout plain"><span class="callout-label">大白话</span><strong>左乘一个矩阵，是在对“行”做文章；右乘一个矩阵，是在对“列”做文章。</strong>例如单位矩阵交换两行、某行加到另一行，都是“左乘”一个初等矩阵；交换两列、把某列加到另一列，则是“右乘”。记住这句话，初等矩阵和分块乘法都会变得很直观。</div>
<div class="lab-slot" data-lab="transform-2d"></div>

<h3><span class="h-num">04</span>矩阵乘法的“怪脾气”与转置</h3>
<div class="formula-card">
  <div class="fc-title">乘法运算律（注意没有交换律）</div>
  $$\begin{aligned}
  &(AB)C=A(BC),\quad A(B+C)=AB+AC,\quad (A+B)C=AC+BC;\\
  &\text{一般 }AB\ne BA;\qquad AB=O\ \not\Rightarrow\ A=O\text{ 或 }B=O;\\
  &AB=AC,\ A\ne O\ \not\Rightarrow\ B=C;\\
  &(A^{\mathrm{T}})^{\mathrm{T}}=A,\quad (A+B)^{\mathrm{T}}=A^{\mathrm{T}}+B^{\mathrm{T}},\quad (kA)^{\mathrm{T}}=kA^{\mathrm{T}},\quad (AB)^{\mathrm{T}}=B^{\mathrm{T}}A^{\mathrm{T}}.
  \end{aligned}$$
  <div class="fc-note">只要 $A,B$ 可交换（如其中一个是数量矩阵、单位矩阵，或同为对角矩阵），才有 $(AB)^k=A^kB^k$ 等公式。</div>
</div>
<div class="callout warn"><span class="callout-label">易错提醒</span>$(A+B)^2=A^2+AB+BA+B^2$，只有当 $AB=BA$ 时才等于 $A^2+2AB+B^2$。$(AB)^{\mathrm{T}}=B^{\mathrm{T}}A^{\mathrm{T}}$ 的顺序不能反；$(AB)^{-1}=B^{-1}A^{-1}$ 同理。</div>

<div class="callout life"><span class="callout-label">生活化案例</span>某工厂向 3 家商店发送 4 种货物，发货矩阵 $A=(a_{ij})_{3\times4}$，其中 $a_{ij}$ 是第 $i$ 家商店收到的第 $j$ 种货物数量；每种货物的单价和单件重量组成 $B=(b_{jk})_{4\times2}$。那么 $AB$ 是 $3\times2$ 矩阵，第 $i$ 行第 1 列是第 $i$ 家商店的<strong>总货款</strong>，第 2 列是<strong>总重量</strong>。矩阵乘法不是硬凑出来的规则，它正好对应“分类汇总”。</div>

<div class="callout exam"><span class="callout-label">考试视角</span>期末常考：矩阵乘法计算、利用 $AB=O$ 或 $AB=AC$ 判断命题、用分块矩阵简化高阶运算、用初等矩阵表示行变换。考研则常把矩阵乘法与秩、特征值、相似结合，偶尔考分块矩阵求逆或高次幂。</div>
`,
      recite: [
        { q: '两个矩阵相乘的条件是什么？结果矩阵的尺寸如何确定？', a: String.raw`左矩阵的列数 = 右矩阵的行数。$(m\times s)(s\times n)=(m\times n)$，结果取外尺寸 $m\times n$。` },
        { q: '写出矩阵乘积 $AB$ 中第 $i$ 行第 $j$ 列元素的公式。', a: String.raw`$(AB)_{ij}=\sum_{k=1}^{s}a_{ik}b_{kj}$，即 $A$ 的第 $i$ 行与 $B$ 的第 $j$ 列对应元素乘积之和。` },
        { q: '“左乘改行，右乘改列”是什么意思？', a: String.raw`左乘一个矩阵，结果的每一行是右矩阵各行的线性组合（对行做变换）；右乘一个矩阵，结果的每一列是左矩阵各列的线性组合（对列做变换）。` },
        { q: '矩阵乘法满足交换律吗？$(A+B)^2$ 等于什么？', a: String.raw`一般不满足交换律。$(A+B)^2=A^2+AB+BA+B^2$，只有 $AB=BA$ 时才等于 $A^2+2AB+B^2$。` },
        { q: '转置与乘积、逆与乘积分别有什么关系？', a: String.raw`$(AB)^{\mathrm{T}}=B^{\mathrm{T}}A^{\mathrm{T}}$，$(AB)^{-1}=B^{-1}A^{-1}$，顺序都要反过来。` }
      ],
      examples: [
        {
          title: '行乘列：一步一步算矩阵乘法',
          prompt: String.raw`设 $A=\begin{pmatrix}1&2&3\\4&5&6\end{pmatrix}$，$B=\begin{pmatrix}1&0\\0&1\\1&1\end{pmatrix}$，求 $AB$。`,
          steps: [
            String.raw`检查尺寸：$A$ 是 $2\times3$，$B$ 是 $3\times2$，中间都是 $3$，可以相乘，结果 $AB$ 是 $2\times2$。`,
            String.raw`算 $(AB)_{11}$：$A$ 第 1 行 $(1,2,3)$ 点乘 $B$ 第 1 列 $(1,0,1)^{\mathrm{T}}$：$1\cdot1+2\cdot0+3\cdot1=4$。`,
            String.raw`算 $(AB)_{12}$：$A$ 第 1 行点乘 $B$ 第 2 列 $(0,1,1)^{\mathrm{T}}$：$1\cdot0+2\cdot1+3\cdot1=5$。`,
            String.raw`算 $(AB)_{21}$：$A$ 第 2 行 $(4,5,6)$ 点乘 $B$ 第 1 列：$4+0+6=10$；$(AB)_{22}$：$0+5+6=11$。`,
            String.raw`所以 $AB=\begin{pmatrix}4&5\\10&11\end{pmatrix}$。`
          ],
          answer: String.raw`$AB=\begin{pmatrix}4&5\\10&11\end{pmatrix}$。`,
          tip: String.raw`乘法没有交换律：如果算 $BA$，结果是 $3\times3$ 矩阵，和 $AB$ 完全不同。`
        },
        {
          title: '转置与乘积：顺序为什么要反？',
          prompt: String.raw`设 $A=\begin{pmatrix}1&2\\3&4\end{pmatrix}$，$B=\begin{pmatrix}0&1\\1&0\end{pmatrix}$，验证 $(AB)^{\mathrm{T}}=B^{\mathrm{T}}A^{\mathrm{T}}$。`,
          steps: [
            String.raw`先算 $AB=\begin{pmatrix}1&2\\3&4\end{pmatrix}\begin{pmatrix}0&1\\1&0\end{pmatrix}=\begin{pmatrix}2&1\\4&3\end{pmatrix}$，所以 $(AB)^{\mathrm{T}}=\begin{pmatrix}2&4\\1&3\end{pmatrix}$。`,
            String.raw`这里 $B^{\mathrm{T}}=B$，$A^{\mathrm{T}}=\begin{pmatrix}1&3\\2&4\end{pmatrix}$。`,
            String.raw`$B^{\mathrm{T}}A^{\mathrm{T}}=\begin{pmatrix}0&1\\1&0\end{pmatrix}\begin{pmatrix}1&3\\2&4\end{pmatrix}=\begin{pmatrix}2&4\\1&3\end{pmatrix}$，与 $(AB)^{\mathrm{T}}$ 相等。`,
            String.raw`如果写成 $A^{\mathrm{T}}B^{\mathrm{T}}$，得到 $\begin{pmatrix}3&1\\4&2\end{pmatrix}$，不相等。`
          ],
          answer: String.raw`$(AB)^{\mathrm{T}}=B^{\mathrm{T}}A^{\mathrm{T}}$ 成立；顺序不能反。`,
          tip: '转置把“先 A 后 B”的复合变换倒过来，所以矩阵顺序也要反过来。'
        }
      ],
      pitfalls: [
        '矩阵乘法不满足交换律，不能把 $(A+B)^2$ 直接写成 $A^2+2AB+B^2$。',
        '由 $AB=O$ 推出 $A=O$ 或 $B=O$ 是错的；由 $AB=AC$ 推出 $B=C$ 也需要 $A$ 可逆或另有条件。',
        '把数字乘法里“$A^2=A$ 则 $A=0$ 或 $A=E$”照搬到矩阵，也是错的（幂等矩阵很多）。'
      ],
      summary: [
        String.raw`乘法：行乘列，尺寸 $(m\times s)(s\times n)=(m\times n)$。`,
        '四个视角：行乘列、列的线性组合、行的线性组合、线性变换复合。',
        String.raw`左乘改行、右乘改列；$(AB)^{\mathrm{T}}=B^{\mathrm{T}}A^{\mathrm{T}}$。`
      ]
    },
    {
      id: 'mat-2', num: '2.2', title: '伴随矩阵、逆矩阵与矩阵方程',
      subtitle: '逆矩阵是矩阵世界的“撤销键”；伴随矩阵是把行列式、逆矩阵和代数余子式串起来的关键。',
      minutes: 18, importance: 3,
      tags: ['伴随矩阵', '逆矩阵', '矩阵方程', '可逆判定', '二阶求逆'],
      intro: '如果矩阵 $A$ 表示“先拉伸再旋转”，那么 $A^{-1}$ 就表示“按相反顺序撤销”。求逆、验证可逆、解矩阵方程，是期末必考、考研常考的核心技能。',
      objectives: [
        String.raw`记住可逆的定义与充要条件：$|A|\ne0$`,
        '熟记 $AA^*=A^*A=|A|E$，并会推出 $A^{-1}=A^*/|A|$ 与 $|A^*|=|A|^{n-1}$',
        '会用“伴随矩阵法”和“初等行变换法”求逆，二阶矩阵能口算',
        '会用定义凑出 $(A+2E)^{-1}$ 这类抽象逆，会解 $AX=B$、$XA=B$、$AXB=C$'
      ],
      content: String.raw`
<p class="lead">对 $n$ 阶方阵 $A$，如果存在同阶方阵 $B$ 使 $AB=BA=E$，就称 $A$ 可逆，$B$ 是 $A$ 的逆矩阵，记作 $A^{-1}$。逆矩阵如果存在就唯一。<strong>方阵可逆的充要条件是 $|A|\ne0$。</strong></p>
<div class="callout plain"><span class="callout-label">大白话</span>逆矩阵就是矩阵世界的“撤销键”：$A$ 负责做一个操作，$A^{-1}$ 负责把它原样撤回去。伴随矩阵 $A^*$ 则像一张“中间支票”，先用 $AA^*=|A|E$ 把行列式和逆矩阵连起来，再除以 $|A|$ 就拿到逆矩阵。</div>

<h3><span class="h-num">01</span>伴随矩阵：把代数余子式排成“转置”的数表</h3>
<div class="formula-card">
  <div class="fc-title">伴随矩阵的定义</div>
  $$A^*=\begin{pmatrix}
  A_{11} & A_{21} & \cdots & A_{n1}\\
  A_{12} & A_{22} & \cdots & A_{n2}\\
  \vdots & \vdots & & \vdots\\
  A_{1n} & A_{2n} & \cdots & A_{nn}
  \end{pmatrix}.$$
  <div class="fc-note">第 $i$ 行第 $j$ 列放的是 $A_{ji}$（代数余子式要转置！），所以 $A^*$ 也叫“伴随矩阵”。</div>
</div>
<div class="formula-card">
  <div class="fc-title">伴随矩阵的核心公式</div>
  $$AA^*=A^*A=|A|E.$$
  <div class="fc-note">当 $|A|\ne0$ 时，两边除以 $|A|$ 得 $A^{-1}=\dfrac{1}{|A|}A^*$；两边取行列式得 $|A^*|=|A|^{n-1}$。</div>
</div>
<p>由核心公式还可以推出：$(A^*)^{-1}=(A^{-1})^*=\dfrac{1}{|A|}A$；$(kA)^*=k^{n-1}A^*$；$(A^*)^{\mathrm{T}}=(A^{\mathrm{T}})^*$。其中 $|A^*|=|A|^{n-1}$ 是填空题常客。</p>

<h3><span class="h-num">02</span>逆矩阵的性质与二阶“秒杀公式”</h3>
<div class="formula-card">
  $$\begin{aligned}
  &(A^{-1})^{-1}=A,\quad (kA)^{-1}=\frac1kA^{-1}\ (k\ne0),\quad (AB)^{-1}=B^{-1}A^{-1};\\
  &(A^{\mathrm{T}})^{-1}=(A^{-1})^{\mathrm{T}},\quad |A^{-1}|=\frac1{|A|};\\
  &\begin{pmatrix}a&b\\c&d\end{pmatrix}^{-1}=\frac1{ad-bc}\begin{pmatrix}d&-b\\-c&a\end{pmatrix}\quad(ad-bc\ne0).
  \end{aligned}$$
  <div class="fc-note">二阶口诀：主对角线交换位置，副对角线变成相反数，再除以行列式。</div>
</div>
<div class="callout warn"><span class="callout-label">易错提醒</span>$(A+B)^{-1}\ne A^{-1}+B^{-1}$！逆矩阵没有“和的逆等于逆的和”这种好事。$(kA)^{-1}=\frac1kA^{-1}$ 里的 $\frac1k$ 是数，不是 $k^{-1}E$ 乘以 $A$ 之外的东西。</div>
<div class="lab-slot" data-lab="inverse-lab"></div>

<h3><span class="h-num">03</span>求逆的两条路：伴随矩阵法与初等行变换法</h3>
<ul>
  <li><span class="term">伴随矩阵法</span>：算 $|A|$ → 算所有代数余子式排成 $A^*$ → $A^{-1}=A^*/|A|$。适合二阶、三阶或含 0 多的矩阵。</li>
  <li><span class="term">初等行变换法</span>：构造 $(A\mid E)$，只做初等行变换，把左边化成 $E$，右边就变成 $A^{-1}$，即 $(A\mid E)\to(E\mid A^{-1})$。数值计算中最稳。</li>
</ul>

<h3><span class="h-num">04</span>矩阵方程与抽象逆：把未知矩阵“解出来”</h3>
<div class="formula-card">
  $$\begin{aligned}
  AX=B&\ \Longrightarrow\ X=A^{-1}B &&(A\text{ 可逆});\\
  XA=B&\ \Longrightarrow\ X=BA^{-1} &&(A\text{ 可逆});\\
  AXB=C&\ \Longrightarrow\ X=A^{-1}CB^{-1} &&(A,B\text{ 都可逆}).
  \end{aligned}$$
  <div class="fc-note">左乘的 $A$ 要从左边除，右乘的 $B$ 要从右边除，顺序不能乱。</div>
</div>
<p>如果题目给的是多项式等式，例如 $A^2+3A-E=O$，就把它改写成“$A$ 乘以某个式子 $=E$”的形式：$A(A+3E)=E$，于是 $A^{-1}=A+3E$。要证 $A+2E$ 可逆，就凑 $(A+2E)(\cdots)=E$。</p>

<div class="callout life"><span class="callout-label">生活化案例</span>把加密看成矩阵乘法：明文向量 $\boldsymbol{x}$ 乘加密矩阵 $A$ 得到密文 $\boldsymbol{y}=A\boldsymbol{x}$。只要 $A$ 可逆，接收方收到 $\boldsymbol{y}$ 后左乘 $A^{-1}$，就还原出 $\boldsymbol{x}=A^{-1}\boldsymbol{y}$。可逆 = 加密过程没有丢失信息，可以“撤销”。</div>

<div class="callout exam"><span class="callout-label">考试视角</span>期末必考：二阶/三阶数值求逆、解矩阵方程、证明某矩阵可逆并求逆、伴随矩阵相关填空。考研常考：$AA^*=|A|E$ 的灵活变形、$(A+B)^{-1}$ 的凑因式、矩阵方程按列分块、伴随矩阵的秩与行列式。</div>
`,
      recite: [
        { q: '方阵 $A$ 可逆的充要条件有哪些？', a: String.raw`$|A|\ne0$；$r(A)=n$；$A$ 的列（行）向量组线性无关；$A$ 的特征值全不为 0；$Ax=0$ 只有零解。` },
        { q: '伴随矩阵的核心公式是什么？', a: String.raw`$AA^*=A^*A=|A|E$。当 $A$ 可逆时，$A^{-1}=\dfrac{1}{|A|}A^*$，$A^*=|A|A^{-1}$。` },
        { q: '$A$ 为 $n$ 阶方阵，$|A^*|$ 等于什么？', a: String.raw`$|A^*|=|A|^{n-1}$。` },
        { q: String.raw`二阶矩阵 $\begin{pmatrix}a&b\\c&d\end{pmatrix}$ 的逆矩阵公式是什么？`, a: String.raw`$\dfrac{1}{ad-bc}\begin{pmatrix}d&-b\\-c&a\end{pmatrix}$：主对角线交换，副对角线变号，再除以行列式。` },
        { q: String.raw`$(AB)^{-1}$、$(kA)^{-1}$、$(A^{\mathrm{T}})^{-1}$ 分别等于什么？`, a: String.raw`$(AB)^{-1}=B^{-1}A^{-1}$；$(kA)^{-1}=\dfrac1kA^{-1}$；$(A^{\mathrm{T}})^{-1}=(A^{-1})^{\mathrm{T}}$。` },
        { q: '解矩阵方程 $AXB=C$（$A,B$ 可逆）时，$X$ 等于什么？', a: String.raw`$X=A^{-1}CB^{-1}$。左乘的从左边消，右乘的从右边消。` }
      ],
      examples: [
        {
          title: '二阶矩阵求逆：公式一步到位',
          prompt: String.raw`设 $A=\begin{pmatrix}3&1\\2&1\end{pmatrix}$，求 $A^{-1}$。`,
          steps: [
            String.raw`先算行列式：$|A|=3\times1-1\times2=1\ne0$，所以 $A$ 可逆。`,
            String.raw`主对角线 $3,1$ 交换位置，副对角线 $1,2$ 变号，得 $\begin{pmatrix}1&-1\\-2&3\end{pmatrix}$。`,
            String.raw`除以行列式 $1$：$A^{-1}=\begin{pmatrix}1&-1\\-2&3\end{pmatrix}$。`,
            String.raw`验算：$AA^{-1}=\begin{pmatrix}3&1\\2&1\end{pmatrix}\begin{pmatrix}1&-1\\-2&3\end{pmatrix}=\begin{pmatrix}3-2&-3+3\\2-2&-2+3\end{pmatrix}=E$。`
          ],
          answer: String.raw`$A^{-1}=\begin{pmatrix}1&-1\\-2&3\end{pmatrix}$。`,
          tip: '二阶求逆一定要验算 $AA^{-1}=E$，只需几秒钟，能避免符号错误。'
        },
        {
          title: '抽象可逆：凑出“乘积等于 E”',
          prompt: String.raw`设方阵 $A$ 满足 $A^2+3A-E=O$，证明 $A$ 与 $A+2E$ 都可逆，并求它们的逆。`,
          steps: [
            String.raw`把等式改写为 $A^2+3A=E$，即 $A(A+3E)=E$。`,
            String.raw`由逆矩阵定义，$A$ 可逆且 $A^{-1}=A+3E$（同时 $A+3E$ 与 $A$ 可交换）。`,
            String.raw`为了凑 $A+2E$，把原式写成 $(A+2E)(A+E)=A^2+3A+2E$。由 $A^2+3A=E$，右边 $=E+2E=3E$。`,
            String.raw`两边除以 $3$：$(A+2E)\cdot\dfrac13(A+E)=E$，所以 $A+2E$ 可逆，$(A+2E)^{-1}=\dfrac13(A+E)$。`
          ],
          answer: String.raw`$A^{-1}=A+3E$，$(A+2E)^{-1}=\dfrac13(A+E)$。`,
          tip: '证明“$M$ 可逆”的万能套路：找 $N$ 使 $MN=E$（或 $NM=E$），并说明 $M,N$ 同阶方阵。'
        }
      ],
      pitfalls: [
        '把 $A^*$ 的元素排成 $A_{ij}$ 而不是 $A_{ji}$，忘记转置。',
        String.raw`把 $(A^*)^{-1}$ 写成 $(A^{-1})^*$ 的系数时丢掉 $1/|A|$：正确为 $(A^*)^{-1}=\dfrac{1}{|A|}A$。`,
        '解 $XA=B$ 时写成 $X=A^{-1}B$（顺序反了），应为 $X=BA^{-1}$。',
        '误以为 $(A+B)^{-1}=A^{-1}+B^{-1}$，或 $(kA)^*=k(A^*)$（应为 $k^{n-1}A^*$）。'
      ],
      summary: [
        String.raw`$A$ 可逆 $\iff|A|\ne0$；$AA^*=|A|E$，$A^{-1}=A^*/|A|$。`,
        '二阶求逆：对角交换、副对角变号、除以行列式。',
        '矩阵方程：左乘从左消，右乘从右消；抽象可逆凑乘积为 $E$。'
      ]
    },
    {
      id: 'mat-3', num: '2.3', title: '矩阵的秩：到底保留了多少维信息',
      subtitle: '秩是矩阵的“有效信息量”：经过变换后还剩几维，行（列）向量组里最多有几个线性无关的向量。',
      minutes: 16, importance: 3,
      tags: ['矩阵的秩', '初等变换求秩', '秩的不等式', '伴随矩阵的秩'],
      intro: '同样大小的矩阵，有的能把平面变成整个平面（秩 2），有的只能压到一条线（秩 1），有的全部变成 0（秩 0）。秩就是描述这种“信息保留程度”的数，也是判断方程组解的情况的核心。',
      objectives: [
        '说出秩的三种等价理解：非零子式最高阶数、阶梯形非零行数、行（列）向量组的最大无关组个数',
        '会用初等行变换把矩阵化为行阶梯形求秩',
        '记住秩的常用不等式和“乘可逆矩阵不改变秩”',
        String.raw`记住伴随矩阵 $A^*$ 的秩与 $A$ 的秩的关系，以及 $r(AA^{\mathrm{T}})=r(A)$（实矩阵）`
      ],
      content: String.raw`
<p class="lead"><strong>矩阵的秩</strong>记作 $r(A)$ 或 $R(A)$，它有三种等价说法：① 矩阵中非零子式的最高阶数；② 行阶梯形中非零行的行数；③ 行（列）向量组的最大线性无关组所含向量的个数。<strong>行秩 = 列秩 = 矩阵的秩。</strong></p>

<h3><span class="h-num">01</span>秩的几何意义：变换后还剩几维</h3>
<div class="callout plain"><span class="callout-label">大白话</span>把矩阵看成一个“空间压缩机”：<br>秩为 2：平面还是平面，没有丢维度；<br>秩为 1：平面被压成一条直线，只剩 1 维信息；<br>秩为 0：全压成一个点（零矩阵）。<br>所以 $n$ 阶方阵满秩 $r(A)=n$ 就等价于可逆，等价于 $|A|\ne0$。</div>
<div class="lab-slot" data-lab="rank-lab"></div>

<h3><span class="h-num">02</span>用初等行变换求秩</h3>
<p>初等行（列）变换不改变矩阵的秩。把矩阵化为行阶梯形，数一数有几行非零，就是秩。</p>
<div class="formula-card">
  $$\begin{pmatrix}1&2&3&4\\2&4&6&8\\1&0&1&2\end{pmatrix}
  \xrightarrow{r_2-2r_1,\ r_3-r_1}
  \begin{pmatrix}1&2&3&4\\0&0&0&0\\0&-2&-2&-2\end{pmatrix}
  \to\begin{pmatrix}1&2&3&4\\0&1&1&1\\0&0&0&0\end{pmatrix}.$$
  <div class="fc-note">共有 2 个非零行，所以 $r(A)=2$。</div>
</div>

<h3><span class="h-num">03</span>秩的常用公式与不等式</h3>
<div class="formula-card">
  <div class="fc-title">秩的性质（$A$ 为 $m\times n$ 矩阵）</div>
  $$\begin{aligned}
  &0\le r(A)\le\min\{m,n\},\quad r(A^{\mathrm{T}})=r(A),\quad r(kA)=r(A)\ (k\ne0);\\
  &r(AB)\le\min\{r(A),r(B)\};\\
  &r(A+B)\le r(A)+r(B);\\
  &P,Q\text{ 可逆}\ \Rightarrow\ r(PAQ)=r(A)\quad(\text{左乘、右乘可逆矩阵不改变秩});\\
  &r(AA^{\mathrm{T}})=r(A^{\mathrm{T}}A)=r(A)\quad(A\text{ 为实矩阵});\\
  &\text{若 }AB=O,\text{ 则 }r(A)+r(B)\le n\quad(B\text{ 的列数/ }A\text{ 的列数为 }n).
  \end{aligned}$$
  <div class="fc-note">$AB=O$ 的秩不等式：$B$ 的每一列都是 $Ax=0$ 的解，所以 $r(B)\le n-r(A)$。</div>
</div>
<div class="formula-card">
  <div class="fc-title">伴随矩阵的秩（$A$ 为 $n$ 阶，$n\ge2$）</div>
  $$r(A^*)=\begin{cases}n,& r(A)=n,\\ 1,& r(A)=n-1,\\ 0,& r(A)\le n-2.\end{cases}$$
  <div class="fc-note">因为 $AA^*=|A|E$，且 $A^*$ 的元素都是 $n-1$ 阶代数余子式。</div>
</div>
<p>另外，若 $A$ 为 $n$ 阶方阵，则 $r(A)=n\iff|A|\ne0\iff A$ 可逆；若 $r(A)<n$，则 $|A|=0$，$Ax=0$ 有非零解。</p>

<div class="callout life"><span class="callout-label">生活化案例</span>一张 $4K$ 照片被压缩：如果保留了两个方向的分辨率，秩是 2；如果压缩成一条线，秩是 1；如果只剩一个颜色点，秩是 0。矩阵的秩就是“这张图真正保留了几维信息”。也正因如此，低秩分解可以用于图像压缩和推荐系统。</div>

<div class="callout exam"><span class="callout-label">考试视角</span>期末常考：用行变换求具体矩阵的秩、带参数矩阵的秩、由 $r(A)=2$ 求参数、$AB=O$ 与秩的关系。考研几乎年年涉及秩：与伴随矩阵、线性方程组解、向量组线性无关、二次型规范形结合，常作为选择题或证明题的一步。</div>
`,
      recite: [
        { q: '矩阵的秩有哪三种等价理解？', a: String.raw`非零子式的最高阶数；行阶梯形中非零行的行数；行（列）向量组的最大无关组所含向量个数。` },
        { q: '初等行变换会改变矩阵的秩吗？左乘、右乘可逆矩阵呢？', a: String.raw`都不会。初等变换不改变秩；$P,Q$ 可逆时 $r(PAQ)=r(A)$。` },
        { q: '乘积的秩、和的秩分别满足什么不等式？', a: String.raw`$r(AB)\le\min\{r(A),r(B)\}$；$r(A+B)\le r(A)+r(B)$。` },
        { q: '伴随矩阵的秩如何由原矩阵的秩决定？', a: String.raw`$r(A)=n\Rightarrow r(A^*)=n$；$r(A)=n-1\Rightarrow r(A^*)=1$；$r(A)\le n-2\Rightarrow r(A^*)=0$。` },
        { q: String.raw`实矩阵 $A$ 满足 $r(AA^{\mathrm{T}})=r(A)$ 吗？为什么？`, a: String.raw`满足。因为 $Ax=0\iff A^{\mathrm{T}}Ax=0$（用 $x^{\mathrm{T}}A^{\mathrm{T}}Ax=\|Ax\|^2=0$ 证明），两者零空间相同，故秩相等。` },
        { q: String.raw`若 $AB=O$，$A$ 为 $m\times n$，$B$ 为 $n\times s$，能得到什么秩不等式？`, a: String.raw`$r(A)+r(B)\le n$（$B$ 的列空间包含于 $A$ 的零空间）。` }
      ],
      examples: [
        {
          title: '初等行变换求秩',
          prompt: String.raw`求矩阵 $A=\begin{pmatrix}2&-1&1&3\\4&-2&2&6\\1&0&1&1\end{pmatrix}$ 的秩。`,
          steps: [
            String.raw`第 2 行是第 1 行的 2 倍，先做 $r_2-2r_1$，第 2 行变成全 0。`,
            String.raw`交换第 1、3 行，把简单的行放到上面：$\begin{pmatrix}1&0&1&1\\2&-1&1&3\\0&0&0&0\end{pmatrix}$。`,
            String.raw`再做 $r_2-2r_1$：第 2 行变为 $(0,-1,-1,1)$。矩阵化为行阶梯形，有 2 个非零行。`,
            String.raw`所以 $r(A)=2$。`
          ],
          answer: String.raw`$r(A)=2$。`,
          tip: '求秩时可以用行变换，也可以用列变换，但不能把行变换和列变换混在一起去解方程；只求秩则行列变换都可以。'
        },
        {
          title: '由秩反求参数：解出后必须回代检验',
          prompt: String.raw`设 $A=\begin{pmatrix}1&1&1\\1&a&1\\1&1&a\end{pmatrix}$，若 $r(A)<3$，求 $a$，并求出此时 $r(A)$。`,
          steps: [
            String.raw`$r(A)<3$，所以 $|A|=0$。`,
            String.raw`算行列式：$r_2-r_1$、$r_3-r_1$ 得 $\begin{vmatrix}1&1&1\\0&a-1&0\\0&0&a-1\end{vmatrix}=(a-1)^2$。`,
            String.raw`令 $(a-1)^2=0$，得 $a=1$。`,
            String.raw`回代检验：$a=1$ 时三行全为 $(1,1,1)$，矩阵只有一个非零行，所以 $r(A)=1$，确实小于 3。`
          ],
          answer: String.raw`$a=1$，此时 $r(A)=1$。`,
          tip: '由 $r(A)<n$ 得到 $|A|=0$ 只是必要条件；解出参数后一定要回代，看秩到底是多少。本题若要求 $r(A)=2$，则无解。'
        }
      ],
      pitfalls: [
        '由 $|A|=0$ 解出参数后不检验秩，把使秩为 1 的参数误当成秩为 2。',
        '误以为 $r(A+B)=r(A)+r(B)$，或 $r(AB)=r(A)r(B)$。',
        '认为 $AB=O$ 能推出 $A=O$ 或 $B=O$（应该是 $B$ 的列都在 $A$ 的零空间里）。'
      ],
      summary: [
        '秩 = 行阶梯形非零行数 = 最大无关组个数 = 非零子式最高阶数。',
        String.raw`初等变换、乘可逆矩阵不改变秩；$r(AB)\le\min(rA,rB)$。`,
        String.raw`$r(A)=n\Rightarrow r(A^*)=n$；$r(A)=n-1\Rightarrow r(A^*)=1$；否则为 0。`
      ]
    },
    {
      id: 'mat-4', num: '2.4', title: '初等变换、初等矩阵与矩阵等价',
      subtitle: '三种行变换对应三种初等矩阵；左乘做行变换，右乘做列变换，矩阵等价只看秩。',
      minutes: 15, importance: 3,
      tags: ['初等行变换', '初等矩阵', '矩阵等价', '行最简形', '标准形'],
      intro: '解方程组、求逆、求秩、化行最简形，背后都是同一套动作：初等变换。而每一次初等变换，都可以写成“左乘或右乘一个初等矩阵”。把动作和矩阵对应起来，抽象题就不再抽象。',
      objectives: [
        '说出三种初等行变换，并写出对应的三种初等矩阵',
        '知道“左乘初等矩阵 = 做行变换，右乘初等矩阵 = 做列变换”',
        '理解矩阵等价的定义与充要条件（同型且同秩），知道等价标准形',
        String.raw`会用 $(A\mid E)\to(E\mid A^{-1})$ 求逆，用 $(A\mid b)\to(R\mid d)$ 解方程`
      ],
      content: String.raw`
<h3><span class="h-num">01</span>三种初等变换与三种初等矩阵</h3>
<div class="table-scroll">
  <table>
    <thead><tr><th>初等行变换</th><th>对应初等矩阵（对 $E$ 做同样变换）</th><th>乘法的效果</th></tr></thead>
    <tbody>
      <tr><td>交换第 $i,j$ 两行：$r_i\leftrightarrow r_j$</td><td>$E(i,j)$：交换 $E$ 的第 $i,j$ 行</td><td>左乘 $E(i,j)$ 交换 $A$ 的第 $i,j$ 行</td></tr>
      <tr><td>第 $i$ 行乘非零数 $k$：$r_i\leftarrow kr_i$</td><td>$E_i(k)$：把 $E$ 的第 $i$ 行乘 $k$</td><td>左乘 $E_i(k)$ 把 $A$ 的第 $i$ 行乘 $k$</td></tr>
      <tr><td>第 $j$ 行的 $k$ 倍加到第 $i$ 行：$r_i\leftarrow r_i+kr_j$</td><td>$E_{ij}(k)$：对 $E$ 做同样操作</td><td>左乘 $E_{ij}(k)$ 把 $A$ 的第 $j$ 行的 $k$ 倍加到第 $i$ 行</td></tr>
    </tbody>
  </table>
</div>
<div class="callout plain"><span class="callout-label">大白话</span>初等矩阵就是“把单位矩阵做一次初等变换得到的矩阵”。它像一只“动作按钮”：<strong>左乘</strong>它，就对 $A$ 的行做同样的动作；<strong>右乘</strong>它，就对 $A$ 的列做转置版本的动作。比如 $E_{31}(-3)A$ 表示把 $A$ 的第 1 行的 $-3$ 倍加到第 3 行。</div>
<p>三种初等矩阵都是可逆的，且其逆矩阵仍是同类型初等矩阵：$E(i,j)^{-1}=E(i,j)$，$E_i(k)^{-1}=E_i(1/k)$，$E_{ij}(k)^{-1}=E_{ij}(-k)$。</p>

<h3><span class="h-num">02</span>矩阵等价与等价标准形</h3>
<div class="formula-card">
  <div class="fc-title">矩阵等价</div>
  $$A\cong B\iff A\text{ 经过有限次初等变换可化为 }B
  \iff A,B\text{ 同型且 }r(A)=r(B).$$
  <div class="fc-note">任何 $m\times n$ 矩阵 $A$ 若秩为 $r$，都等价于标准形 $\begin{pmatrix}E_r&O\\O&O\end{pmatrix}_{m\times n}$。</div>
</div>
<ul>
  <li><strong>等价</strong>（$PAQ=B$，$P,Q$ 可逆）：只要求同型、同秩，是“最宽松”的关系。</li>
  <li><strong>行等价</strong>：只用初等行变换；两矩阵行等价的充要条件是它们的<strong>行最简形相同</strong>（从而行空间相同）。</li>
  <li><strong>相似</strong>（$P^{-1}AP=B$）与<strong>合同</strong>（$C^{\mathrm{T}}AC=B$）要求更强，后面第 5、6 章会学。</li>
</ul>

<h3><span class="h-num">03</span>初等行变换的两大用途</h3>
<div class="formula-card">
  $$\text{求逆： }(A\mid E)\xrightarrow{\text{初等行变换}}(E\mid A^{-1});\qquad
  \text{解方程： }(A\mid \boldsymbol{b})\xrightarrow{\text{初等行变换}}(R\mid \boldsymbol{d}).$$
  <div class="fc-note">求逆和化行最简形时<strong>只能用行变换</strong>，不能混用列变换；如果只是求秩或化标准形，行、列变换都可以用。</div>
</div>
<p>一个矩阵的行最简形是唯一的；行阶梯形不唯一，但非零行数（秩）唯一。把 $(A\mid b)$ 化成行最简形后，可以直接读出主元变量、自由变量和通解。</p>
<div class="lab-slot" data-lab="gauss-elim"></div>

<div class="callout warn"><span class="callout-label">易错提醒</span>① 写初等矩阵时，$E_{ij}(k)$ 是“第 $j$ 行的 $k$ 倍加到第 $i$ 行”，下标顺序不要反。② 由 $PAQ=B$ 只能推出秩相等，不要把它当成相似或合同。③ 用 $(A\mid E)$ 求逆时，如果左边化不出 $E$，说明 $A$ 不可逆。</div>

<div class="callout life"><span class="callout-label">生活化案例</span>把矩阵看成一张 Excel 表：交换两行、把某行乘 2、把一行加到另一行，就是三种“表格操作”。这些操作可以打包成“操作按钮”（初等矩阵）。先按哪个按钮、后按哪个按钮，就是矩阵乘积的顺序：后做的操作写在左边。</div>

<div class="callout exam"><span class="callout-label">考试视角</span>期末常考：给定行变换过程，求 $B$ 与 $A$ 的关系（填 $P_2P_3A$ 这类）；判断两个矩阵是否行等价；用初等变换求逆或解方程。考研常把初等矩阵作为选择题，或结合“行最简形相同、行空间相同”考矩阵等价。</div>
`,
      recite: [
        { q: '三种初等行变换分别对应什么初等矩阵？', a: String.raw`交换两行对应 $E(i,j)$；第 $i$ 行乘 $k$ 对应 $E_i(k)$；第 $j$ 行的 $k$ 倍加到第 $i$ 行对应 $E_{ij}(k)$。` },
        { q: '左乘、右乘一个初等矩阵分别相当于什么操作？', a: String.raw`左乘初等矩阵 = 对矩阵做同类型的初等行变换；右乘初等矩阵 = 做相应的初等列变换。` },
        { q: '两个同型矩阵等价的充要条件是什么？等价标准形长什么样？', a: String.raw`秩相等。秩为 $r$ 的 $m\times n$ 矩阵等价于 $\begin{pmatrix}E_r&O\\O&O\end{pmatrix}$。` },
        { q: '两个矩阵行等价的充要条件是什么？', a: String.raw`它们的行最简形相同（等价地，行空间相同、秩相同且行向量组可互相线性表示）。` },
        { q: '用初等行变换求逆矩阵时，应该把哪个矩阵化成什么？', a: String.raw`构造 $(A\mid E)$，只做初等行变换，把左边 $A$ 化成 $E$，右边就变成 $A^{-1}$：$(A\mid E)\to(E\mid A^{-1})$。` }
      ],
      examples: [
        {
          title: '用初等矩阵表示行变换',
          prompt: String.raw`设 $A$ 为 3 阶方阵，$P_1=\begin{pmatrix}1&0&0\\0&1&0\\2&0&1\end{pmatrix}$，$P_3=\begin{pmatrix}0&1&0\\1&0&0\\0&0&1\end{pmatrix}$。问 $P_3P_1A$ 相当于对 $A$ 做了什么行变换？`,
          steps: [
            String.raw`先看 $P_1$：它由单位矩阵把第 1 行的 2 倍加到第 3 行得到，所以 $P_1A$ 把 $A$ 的第 1 行乘 2 加到第 3 行（$r_3+2r_1$）。`,
            String.raw`再看 $P_3$：它是交换单位矩阵第 1、2 行得到的，左乘 $P_3$ 表示交换第 1、2 行。`,
            String.raw`因为 $P_3P_1A=P_3(P_1A)$，表示先做 $P_1$ 对应的行变换，再做 $P_3$ 对应的行变换。`,
            String.raw`结果：先把 $A$ 的第 1 行的 2 倍加到第 3 行，再交换第 1、2 行。`
          ],
          answer: String.raw`$P_3P_1A$：先做 $r_3\leftarrow r_3+2r_1$，再做 $r_1\leftrightarrow r_2$。`,
          tip: '矩阵乘法从右往左作用：最右边的矩阵对应的变换最先做。'
        },
        {
          title: '行等价判断：比行最简形，不是只比秩',
          prompt: String.raw`设 $R=\begin{pmatrix}1&1&0&1\\0&0&1&2\\0&0&0&0\end{pmatrix}$，判断 $A=\begin{pmatrix}1&1&0&1\\1&2&1&3\\2&3&1&4\end{pmatrix}$ 与 $R$ 是否行等价。`,
          steps: [
            String.raw`对 $A$ 做行变换：$r_2-r_1=(0,1,1,2)$，$r_3-2r_1=(0,1,1,2)$，所以 $r_3-r_2=0$，秩为 2。`,
            String.raw`继续化行最简形：$r_1-r_2$（用新的第 2 行）得第 1 行 $(1,0,-1,-1)$。`,
            String.raw`$A$ 的行最简形为 $\begin{pmatrix}1&0&-1&-1\\0&1&1&2\\0&0&0&0\end{pmatrix}$，主元在第 1、2 列。`,
            String.raw`$R$ 已经是行最简形，主元在第 1、3 列。两者行最简形不同，虽然秩都为 2，但不行等价。`
          ],
          answer: String.raw`$A$ 与 $R$ 不行等价。`,
          tip: '“同秩”只是行等价的必要条件，不是充分条件；判断行等价必须比较行最简形（或行空间）。'
        }
      ],
      pitfalls: [
        String.raw`把“等价”（$PAQ=B$）与“相似”（$P^{-1}AP=B$）、“合同”（$C^{\mathrm{T}}AC=B$）混为一谈。`,
        '求逆或解方程时混用列变换，导致结果不是原方程组的解。',
        '写初等矩阵 $E_{ij}(k)$ 时把 $i,j$ 写反，导致行变换方向相反。'
      ],
      summary: [
        '左乘初等矩阵做行变换，右乘初等矩阵做列变换。',
        String.raw`等价 $\iff$ 同型同秩；行等价 $\iff$ 行最简形相同。`,
        String.raw`$(A\mid E)\to(E\mid A^{-1})$；$(A\mid b)\to(R\mid d)$。`
      ]
    }
  ]
});
