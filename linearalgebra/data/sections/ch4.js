LA.addChapter({
  id: 'ch4', num: '第4章', title: '向量组与向量空间', en: 'Vector Spaces', color: '#6a4b88',
  subtitle: '从“解方程”上升到“空间与结构”。',
  topics: ['线性表示', '线性相关与无关', '秩与最大无关组', '基与坐标', '施密特正交化'],
  intro: '矩阵的每一列都是一个向量。把矩阵拆成向量组来看，线性方程组、秩、行列式、特征值就统一到了“向量如何组合、空间由谁张成”的语言里。',
  sections: [
    {
      id: 'vec-1', num: '4.1', title: '向量与线性表示：拼积木的语言',
      subtitle: '向量是带顺序的数；线性组合就是“按系数缩放再相加”。一个向量能否由一组向量表示，本质上仍是解方程组。',
      minutes: 14, importance: 3,
      tags: ['向量', '线性组合', '线性表示', '向量组等价', '列视角'],
      intro: '“线性表示”是向量组这一章的起点：给你几块基本积木（向量），能不能拼出目标向量？如果能，拼法是什么？这一节把这个问题翻译成线性方程组，并用秩给出判定。',
      objectives: [
        '理解 n 维向量、列向量、行向量与向量组',
        '会判断一个向量能否由向量组线性表示，并求出表示系数',
        String.raw`知道 $b$ 可由 $A$ 的列向量组线性表示 $\iff A\boldsymbol{x}=\boldsymbol{b}$ 有解`,
        '理解两个向量组等价的含义与秩判定'
      ],
      content: String.raw`
<p class="lead"><strong>n 维向量</strong>就是 $n$ 个有顺序的数排成一列（列向量）或一行（行向量）。若干个同维向量放在一起叫<span class="term">向量组</span>。矩阵 $A=(\boldsymbol{\alpha}_1,\boldsymbol{\alpha}_2,\ldots,\boldsymbol{\alpha}_n)$ 可以看成“把向量组按列拼起来”。</p>

<h3><span class="h-num">01</span>线性组合与线性表示</h3>
<div class="formula-card">
  <div class="fc-title">线性组合</div>
  $$\boldsymbol{\beta}=k_1\boldsymbol{\alpha}_1+k_2\boldsymbol{\alpha}_2+\cdots+k_m\boldsymbol{\alpha}_m,$$
  <div class="fc-note">称 $\boldsymbol{\beta}$ 是向量组 $\boldsymbol{\alpha}_1,\ldots,\boldsymbol{\alpha}_m$ 的一个线性组合，系数为 $k_1,\ldots,k_m$；也说 $\boldsymbol{\beta}$ 可由该向量组线性表示。</div>
</div>
<div class="callout plain"><span class="callout-label">大白话</span>线性组合就像调饮料：$\boldsymbol{\alpha}_1$ 是红茶，$\boldsymbol{\alpha}_2$ 是牛奶，$k_1,k_2$ 是各自放几份。$\boldsymbol{\beta}$ 能否由它们线性表示，就是问“能不能用这几样原料按某个配比调出目标饮料”。系数可以为 0、负数，表示可以“不放”或“反向抵消”。</div>

<h3><span class="h-num">02</span>翻译成方程组：列视角</h3>
<p>把 $\boldsymbol{\alpha}_1,\ldots,\boldsymbol{\alpha}_m$ 按列拼成矩阵 $A=(\boldsymbol{\alpha}_1,\ldots,\boldsymbol{\alpha}_m)$，则</p>
<div class="formula-card">
  $$x_1\boldsymbol{\alpha}_1+x_2\boldsymbol{\alpha}_2+\cdots+x_m\boldsymbol{\alpha}_m=\boldsymbol{\beta}
  \iff A\boldsymbol{x}=\boldsymbol{\beta}.$$
  <div class="fc-note">所以：$\boldsymbol{\beta}$ 可由 $\boldsymbol{\alpha}_1,\ldots,\boldsymbol{\alpha}_m$ 线性表示 $\iff A\boldsymbol{x}=\boldsymbol{\beta}$ 有解 $\iff r(A)=r(A\mid\boldsymbol{\beta})$。表示系数就是方程组的解。</div>
</div>
<div class="lab-slot" data-lab="span-lab"></div>

<h3><span class="h-num">03</span>向量组的等价</h3>
<p>如果向量组 $B$ 中的每个向量都能由向量组 $A$ 线性表示，就称 $B$ 能由 $A$ 线性表示；若 $A$ 与 $B$ 能互相线性表示，就称它们<span class="term">等价</span>，记作 $A\cong B$。等价的向量组张成同一个空间（秩相同），但向量个数可以不同。</p>
<div class="formula-card">
  <div class="fc-title">秩判定</div>
  $$\boldsymbol{\beta}\text{ 可由 }\boldsymbol{\alpha}_1,\ldots,\boldsymbol{\alpha}_m\text{ 表示}\iff r(\boldsymbol{\alpha}_1,\ldots,\boldsymbol{\alpha}_m)=r(\boldsymbol{\alpha}_1,\ldots,\boldsymbol{\alpha}_m,\boldsymbol{\beta}).$$
  <div class="fc-note">向量组 $B$ 可由 $A$ 表示 $\iff r(A)=r(A\mid B)$；进一步，$A$ 与 $B$ 等价 $\iff r(A)=r(B)=r(A\mid B)$。</div>
</div>

<div class="callout life"><span class="callout-label">生活化案例</span>手机屏幕的颜色由红、绿、蓝三种基色按不同强度混合而成：任意颜色向量 $(R,G,B)$ 都可以由三个基色向量 $\boldsymbol{e}_1=(1,0,0),\boldsymbol{e}_2=(0,1,0),\boldsymbol{e}_3=(0,0,1)$ 线性表示，系数就是三种颜色的亮度。如果再加一种“黄色”基色 $(1,1,0)$，它其实是红+绿的组合，是“多余”的向量，这就是下一节的“线性相关”。</div>

<div class="callout exam"><span class="callout-label">考试视角</span>期末常考：给定具体向量，判断 $\boldsymbol{\beta}$ 能否由 $\boldsymbol{\alpha}_1,\boldsymbol{\alpha}_2,\boldsymbol{\alpha}_3$ 线性表示，并写出表示式；或已知不能表示求参数。考研常把“$A$ 的列向量组能否表示 $\boldsymbol{\beta}$”与 $r(A)=r(A\mid\boldsymbol{\beta})$、矩阵方程 $AX=B$ 按列拆分结合起来考。</div>
`,
      recite: [
        { q: '什么是向量的线性组合？', a: String.raw`设 $\boldsymbol{\alpha}_1,\ldots,\boldsymbol{\alpha}_m$ 是同维向量，$k_1,\ldots,k_m$ 是数，则 $k_1\boldsymbol{\alpha}_1+\cdots+k_m\boldsymbol{\alpha}_m$ 称为它们的线性组合。` },
        { q: String.raw`如何判断 $\boldsymbol{\beta}$ 能否由 $\boldsymbol{\alpha}_1,\ldots,\boldsymbol{\alpha}_m$ 线性表示？`, a: String.raw`令 $A=(\boldsymbol{\alpha}_1,\ldots,\boldsymbol{\alpha}_m)$，$\boldsymbol{\beta}$ 可由它们表示 $\iff A\boldsymbol{x}=\boldsymbol{\beta}$ 有解 $\iff r(A)=r(A\mid\boldsymbol{\beta})$。` },
        { q: '两个向量组等价是什么意思？如何用秩判定？', a: String.raw`两个向量组能互相线性表示；等价 $\iff r(A)=r(B)=r(A\mid B)$（且 $A,B$ 可互相表示）。` },
        { q: '若向量组 $B$ 可由向量组 $A$ 线性表示，它们的秩有什么关系？', a: String.raw`$r(B)\le r(A)$（表示不会增加秩）。` }
      ],
      examples: [
        {
          title: '判断能否线性表示，并求表示系数',
          prompt: String.raw`设 $\boldsymbol{\alpha}_1=(1,2,3)^{\mathrm{T}}$，$\boldsymbol{\alpha}_2=(2,3,4)^{\mathrm{T}}$，$\boldsymbol{\beta}=(3,5,7)^{\mathrm{T}}$，问 $\boldsymbol{\beta}$ 能否由 $\boldsymbol{\alpha}_1,\boldsymbol{\alpha}_2$ 线性表示？若能，求出表示式。`,
          steps: [
            String.raw`设 $\boldsymbol{\beta}=x_1\boldsymbol{\alpha}_1+x_2\boldsymbol{\alpha}_2$，即解方程组 $\begin{cases}x_1+2x_2=3,\\ 2x_1+3x_2=5,\\ 3x_1+4x_2=7.\end{cases}$`,
            String.raw`写出增广矩阵并消元：$\left(\begin{array}{cc|c}1&2&3\\2&3&5\\3&4&7\end{array}\right)\xrightarrow[r_3-3r_1]{r_2-2r_1}\left(\begin{array}{cc|c}1&2&3\\0&-1&-1\\0&-2&-2\end{array}\right)$。`,
            String.raw`继续化简：$r_3-2r_2$ 得零行；第 2 行乘 $-1$ 得 $(0,1\mid1)$；$r_1-2r_2$ 得 $(1,0\mid1)$。行最简形为 $\left(\begin{array}{cc|c}1&0&1\\0&1&1\\0&0&0\end{array}\right)$。`,
            String.raw`$r(A)=r(A\mid\boldsymbol{\beta})=2$，有解，$x_1=1,x_2=1$。`,
            String.raw`所以 $\boldsymbol{\beta}=\boldsymbol{\alpha}_1+\boldsymbol{\alpha}_2$；验证 $(1,2,3)+(2,3,4)=(3,5,7)$。`
          ],
          answer: String.raw`能，$\boldsymbol{\beta}=\boldsymbol{\alpha}_1+\boldsymbol{\alpha}_2$。`,
          tip: '“能否线性表示”就是“方程组是否有解”；“表示系数”就是“方程组的解”。'
        }
      ],
      pitfalls: [
        '把线性表示与“向量相等”混淆：表示系数可以不唯一（当向量组线性相关时）。',
        '把行向量和列向量混着拼成矩阵；表示系数对应的是列向量组的线性组合，拼矩阵时要把向量作为列。',
        '只验证前两个方程满足就下结论；必须所有方程同时成立（即增广矩阵相容）。'
      ],
      summary: [
        String.raw`线性表示 $\iff$ 解方程组 $A\boldsymbol{x}=\boldsymbol{\beta}$。`,
        String.raw`判定：$r(A)=r(A\mid\boldsymbol{\beta})$。`,
        '向量组等价：可互相线性表示；秩相同且可互相表示。'
      ]
    },
    {
      id: 'vec-2', num: '4.2', title: '线性相关与线性无关：有没有“多余的人”',
      subtitle: '线性相关 = 至少有一个向量是其他人的线性组合；线性无关 = 谁都不能被其他人代替。',
      minutes: 16, importance: 3,
      tags: ['线性相关', '线性无关', '判定定理', '几何意义', '行列式判定'],
      intro: '“线性相关”是向量组这一章最核心的概念。你可以把它想成一个团队里有没有“多余的人”：如果有人能由其他人线性表示，他就是多余的，团队就是线性相关的；如果每个人都不可替代，就是线性无关的。',
      objectives: [
        '准确说出线性相关、线性无关的定义，并会写出“存在不全为零的系数”',
        '掌握常用判定：含零向量、成比例、个数大于维数、行列式、秩',
        String.raw`会把抽象线性无关问题转化为“设 $k_1\boldsymbol{\alpha}_1+\cdots+k_m\boldsymbol{\alpha}_m=0$，证明 $k_i$ 全为 0”`,
        '理解线性无关组“部分无关、整体才无关”等整体与部分的关系'
      ],
      content: String.raw`
<h3><span class="h-num">01</span>定义：存在“不全为零”的系数</h3>
<div class="formula-card">
  <div class="fc-title">线性相关与线性无关</div>
  $$\begin{aligned}
  &\boldsymbol{\alpha}_1,\ldots,\boldsymbol{\alpha}_m\text{ 线性相关}\iff \exists\ k_1,\ldots,k_m\text{ 不全为 }0,\ k_1\boldsymbol{\alpha}_1+\cdots+k_m\boldsymbol{\alpha}_m=\boldsymbol{0};\\
  &\boldsymbol{\alpha}_1,\ldots,\boldsymbol{\alpha}_m\text{ 线性无关}\iff k_1\boldsymbol{\alpha}_1+\cdots+k_m\boldsymbol{\alpha}_m=\boldsymbol{0}\ \text{只能推出}\ k_1=\cdots=k_m=0.
  \end{aligned}$$
  <div class="fc-note">“不全为零”是关键词：只要有一组系数不是全 0 却能让组合等于零向量，就线性相关。</div>
</div>
<div class="callout plain"><span class="callout-label">大白话</span>线性相关 = 这个向量组里有“混子”：至少有一个向量能被其他向量拼出来，删掉它团队能力不变。线性无关 = 个个都是“骨干”：任何一个人都不能被其他人替代，想拼出零向量只能所有人都不出力（系数全为 0）。</div>

<h3><span class="h-num">02</span>几何意义与常用判定</h3>
<div class="formula-card">
  <div class="fc-title">必须秒答的结论</div>
  $$\begin{aligned}
  &\text{含零向量的向量组一定线性相关};\\
  &\text{两个向量线性相关}\iff\text{对应分量成比例};\\
  &n\text{ 个 }n\text{ 维向量线性相关}\iff\det(\boldsymbol{\alpha}_1,\ldots,\boldsymbol{\alpha}_n)=0;\\
  &m\text{ 个 }n\text{ 维向量，若 }m>n,\text{ 则一定线性相关};\\
  &A=(\boldsymbol{\alpha}_1,\ldots,\boldsymbol{\alpha}_m)\text{ 的列向量组线性无关}\iff r(A)=m\iff A\boldsymbol{x}=0\text{ 只有零解}.
  \end{aligned}$$
  <div class="fc-note">几何上：两个向量线性相关 = 共线；三个向量线性相关 = 共面（或共线）；线性无关 = 不共线、不共面、张成更高维空间。</div>
</div>
<p>整体与部分的关系也要记牢：</p>
<ul>
  <li>部分相关 $\Rightarrow$ 整体相关（相关组再添向量仍相关）；</li>
  <li>整体无关 $\Rightarrow$ 部分无关（无关组的任意子组仍无关）；</li>
  <li>整体相关 $\not\Rightarrow$ 部分相关（可能只是添进来的那个向量多余）；</li>
  <li>若 $\boldsymbol{\alpha}_1,\ldots,\boldsymbol{\alpha}_m$ 线性无关，而添上 $\boldsymbol{\beta}$ 后线性相关，则 $\boldsymbol{\beta}$ 可由 $\boldsymbol{\alpha}_1,\ldots,\boldsymbol{\alpha}_m$ 唯一地线性表示。</li>
</ul>
<div class="lab-slot" data-lab="rank-lab"></div>

<h3><span class="h-num">03</span>证明线性无关的万能开头</h3>
<div class="callout tip"><span class="callout-label">解题口诀</span>证明抽象向量组线性无关：<strong>设 $k_1\boldsymbol{\beta}_1+\cdots+k_m\boldsymbol{\beta}_m=\boldsymbol{0}$，把 $\boldsymbol{\beta}_i$ 用已知无关向量组表示，合并同类项，利用“已知无关”推出所有系数为 0。</strong></div>
<p>如果已知 $\boldsymbol{\alpha}_1,\boldsymbol{\alpha}_2,\boldsymbol{\alpha}_3$ 线性无关，要判断 $\boldsymbol{\alpha}_1+\boldsymbol{\alpha}_2,\ \boldsymbol{\alpha}_2+\boldsymbol{\alpha}_3,\ \boldsymbol{\alpha}_3+\boldsymbol{\alpha}_1$ 是否无关，可以设</p>
<div class="formula-card">
  $$k_1(\boldsymbol{\alpha}_1+\boldsymbol{\alpha}_2)+k_2(\boldsymbol{\alpha}_2+\boldsymbol{\alpha}_3)+k_3(\boldsymbol{\alpha}_3+\boldsymbol{\alpha}_1)=\boldsymbol{0},$$
  $$(k_1+k_3)\boldsymbol{\alpha}_1+(k_1+k_2)\boldsymbol{\alpha}_2+(k_2+k_3)\boldsymbol{\alpha}_3=\boldsymbol{0}.$$
  <div class="fc-note">由 $\boldsymbol{\alpha}_1,\boldsymbol{\alpha}_2,\boldsymbol{\alpha}_3$ 无关，得 $k_1+k_3=0,\ k_1+k_2=0,\ k_2+k_3=0$，解得 $k_1=k_2=k_3=0$，所以新向量组线性无关。</div>
</div>

<div class="callout life"><span class="callout-label">生活化案例</span>一家奶茶店菜单上有“纯茶、牛奶、糖浆”三种原料向量，又推出“奶茶 = 纯茶+牛奶”“甜奶茶 = 纯茶+牛奶+糖浆”。后两种饮品都能由前三种原料调出来，所以整个菜单向量组是线性相关的；真正独立、不可替代的“基础原料”只有三种。</div>

<div class="callout exam"><span class="callout-label">考试视角</span>期末必考：判断具体向量组的线性相关性（行列式或化行阶梯形）、含参数向量组何时相关、抽象向量组的线性无关证明。考研也常考：“$\boldsymbol{\alpha}_1,\boldsymbol{\alpha}_2,\boldsymbol{\alpha}_3$ 无关，判断若干线性组合是否无关”，或与 $Ax=0$ 只有零解、秩联系起来。</div>
`,
      recite: [
        { q: '写出向量组线性相关与线性无关的定义。', a: String.raw`线性相关：存在不全为 0 的数 $k_1,\ldots,k_m$，使 $k_1\boldsymbol{\alpha}_1+\cdots+k_m\boldsymbol{\alpha}_m=\boldsymbol{0}$；线性无关：该等式成立只能推出 $k_1=\cdots=k_m=0$。` },
        { q: '含零向量的向量组线性相关还是无关？', a: String.raw`一定线性相关（令零向量的系数为 1，其余为 0 即得非零系数组合为零）。` },
        { q: 'n 个 n 维向量线性相关与行列式有什么关系？', a: String.raw`把它们按列拼成方阵 $A$，则向量组线性相关 $\iff|A|=0$；线性无关 $\iff|A|\ne0$。` },
        { q: String.raw`若 $\boldsymbol{\alpha}_1,\ldots,\boldsymbol{\alpha}_m$ 线性无关，添上 $\boldsymbol{\beta}$ 后线性相关，能推出什么？`, a: String.raw`$\boldsymbol{\beta}$ 可由 $\boldsymbol{\alpha}_1,\ldots,\boldsymbol{\alpha}_m$ 线性表示，且表示系数唯一。` },
        { q: '证明抽象向量组线性无关的常用开头是什么？', a: String.raw`设 $k_1\boldsymbol{\beta}_1+\cdots+k_m\boldsymbol{\beta}_m=\boldsymbol{0}$，代入已知关系，整理成已知无关向量组的线性组合，令各系数为 0，推出所有 $k_i=0$。` }
      ],
      examples: [
        {
          title: '含参数：行列式判断线性相关',
          prompt: String.raw`设 $\boldsymbol{\alpha}_1=(1,1,a)^{\mathrm{T}}$，$\boldsymbol{\alpha}_2=(1,a,1)^{\mathrm{T}}$，$\boldsymbol{\alpha}_3=(a,1,1)^{\mathrm{T}}$，问 $a$ 取何值时它们线性相关？`,
          steps: [
            String.raw`三个三维向量按列拼成 $A=\begin{pmatrix}1&1&a\\1&a&1\\a&1&1\end{pmatrix}$。`,
            String.raw`算行列式：$|A|=(a+2)(a-1)^2$（可用行和相等：每行和都是 $a+2$，提出后化三角）。`,
            String.raw`线性相关 $\iff|A|=0$，所以 $a=-2$ 或 $a=1$。`,
            String.raw`检验：$a=1$ 时三个向量相同，线性相关；$a=-2$ 时三者满足 $\boldsymbol{\alpha}_1+\boldsymbol{\alpha}_2+\boldsymbol{\alpha}_3=\boldsymbol{0}$，也线性相关。`
          ],
          answer: String.raw`$a=1$ 或 $a=-2$。`,
          tip: String.raw`方阵情形“相关 $\iff$ 行列式为 0”最好用；解出参数后可以顺手检验一下。`
        },
        {
          title: '抽象证明：线性组合是否仍线性无关？',
          prompt: String.raw`已知 $\boldsymbol{\alpha}_1,\boldsymbol{\alpha}_2,\boldsymbol{\alpha}_3$ 线性无关，证明 $\boldsymbol{\beta}_1=\boldsymbol{\alpha}_1+\boldsymbol{\alpha}_2$，$\boldsymbol{\beta}_2=\boldsymbol{\alpha}_2+\boldsymbol{\alpha}_3$，$\boldsymbol{\beta}_3=\boldsymbol{\alpha}_3+\boldsymbol{\alpha}_1$ 线性无关。`,
          steps: [
            String.raw`设 $k_1\boldsymbol{\beta}_1+k_2\boldsymbol{\beta}_2+k_3\boldsymbol{\beta}_3=\boldsymbol{0}$。`,
            String.raw`代入 $\boldsymbol{\beta}_i$ 并整理：$(k_1+k_3)\boldsymbol{\alpha}_1+(k_1+k_2)\boldsymbol{\alpha}_2+(k_2+k_3)\boldsymbol{\alpha}_3=\boldsymbol{0}$。`,
            String.raw`因为 $\boldsymbol{\alpha}_1,\boldsymbol{\alpha}_2,\boldsymbol{\alpha}_3$ 线性无关，所以各系数必须为 0：$k_1+k_3=0$，$k_1+k_2=0$，$k_2+k_3=0$。`,
            String.raw`三式相加得 $2(k_1+k_2+k_3)=0$；再分别减去三个式子，得 $k_1=k_2=k_3=0$（或直接由前两式 $k_2=k_3=-k_1$，代入第三式 $-2k_1=0$）。`,
            String.raw`所以 $\boldsymbol{\beta}_1,\boldsymbol{\beta}_2,\boldsymbol{\beta}_3$ 线性无关。`
          ],
          answer: String.raw`证明见步骤；结论为线性无关。`,
          tip: String.raw`也可以把 $(\boldsymbol{\beta}_1,\boldsymbol{\beta}_2,\boldsymbol{\beta}_3)=(\boldsymbol{\alpha}_1,\boldsymbol{\alpha}_2,\boldsymbol{\alpha}_3)C$，系数矩阵 $C$ 的行列式为 2 ≠ 0，故无关。`
        }
      ],
      pitfalls: [
        '把“线性相关”理解成“任意一个向量都能由其余向量表示”；正确说法是“至少有一个”能由其余表示。',
        '认为“整体相关”能推出“任意部分相关”；实际上部分可能无关（比如两个无关向量加一个零向量）。',
        '用行列式判断时，把向量按行拼还是按列拼弄混；对相关性的判定，行列式转置不变，按行按列都可以，但求表示系数时要按列拼。'
      ],
      summary: [
        '相关：有不全为零的系数使线性组合为零；无关：只有全零系数。',
        '判定：含零必相关；成比例相关；$n$ 个 $n$ 维看行列式；个数大于维数必相关。',
        String.raw`列向量组无关 $\iff r(A)=m\iff Ax=0$ 只有零解。`
      ]
    },
    {
      id: 'vec-3', num: '4.3', title: '向量组的秩与最大无关组：找最小的“代表队”',
      subtitle: '最大无关组是能代表整个向量组的最少向量；把向量组拼成矩阵化行最简形，主元列就是代表队。',
      minutes: 15, importance: 3,
      tags: ['向量组的秩', '最大无关组', '行最简形', '线性表示系数', '满秩分解'],
      intro: '一个向量组里可能有很多“多余”的向量。我们想找一组个数最少、但能表示所有向量的“代表队”，这就是最大线性无关组；代表队里向量的个数就是向量组的秩。',
      objectives: [
        '理解向量组的秩、最大无关组的定义与关系',
        '熟记“三秩相等”：行秩 = 列秩 = 矩阵的秩',
        '会用“按列拼矩阵 → 化行最简形 → 主元列对应原向量”的方法找最大无关组',
        '会把其余向量用最大无关组表示，系数从行最简形直接读出'
      ],
      content: String.raw`
<div class="callout plain"><span class="callout-label">大白话</span>向量组的秩就是这组向量的“有效维数”，最大无关组就是“代表队”：人数最少，但队里每个人都能代表全组、表示出所有其他向量。找代表队时，把向量按列站好，做行变换化到行最简形，主元站在哪几列，原向量组里对应位置的向量就入选。</div>

<h3><span class="h-num">01</span>定义与“三秩相等”</h3>
<div class="formula-card">
  <div class="fc-title">向量组的秩与最大无关组</div>
  $$\text{向量组的秩}=r(\boldsymbol{\alpha}_1,\ldots,\boldsymbol{\alpha}_m)
  =\text{最大线性无关组所含向量的个数}.$$
  <div class="fc-note">最大无关组不唯一，但所含向量的个数唯一，都等于秩。最大无关组与整个向量组等价：组内任意向量都可由最大无关组线性表示。</div>
</div>
<p><strong>三秩相等：</strong>矩阵的行向量组的秩 = 列向量组的秩 = 矩阵的秩。这解释了为什么对矩阵做初等行变换不会改变列向量组的线性关系。</p>

<h3><span class="h-num">02</span>求最大无关组与表示系数的标准流程</h3>
<ol class="step-list">
  <li>把向量组按<strong>列</strong>拼成矩阵 $A=(\boldsymbol{\alpha}_1,\ldots,\boldsymbol{\alpha}_m)$。</li>
  <li>对 $A$ 做初等行变换，化为行最简形 $R$。</li>
  <li>$R$ 中主元所在的列号（比如第 1、2、4 列），对应<strong>原矩阵 $A$ 中同号的列</strong>，就是最大无关组。</li>
  <li>行最简形 $R$ 中，非主元列的元素就是“用主元列表示该列”的系数。例如 $R$ 的第 5 列为 $(1,1,0,1)^{\mathrm{T}}$，则 $\boldsymbol{\alpha}_5=\boldsymbol{\alpha}_1+\boldsymbol{\alpha}_2+\boldsymbol{\alpha}_4$。</li>
</ol>
<div class="lab-slot" data-lab="rank-lab"></div>
<div class="callout warn"><span class="callout-label">易错提醒</span>最大无关组要回到<strong>原向量组</strong>里取，不能把行最简形 $R$ 的列向量当成原向量；系数虽然从 $R$ 读，但读的是“原列之间的关系”，因为行变换不改变列之间的线性关系。</div>

<h3><span class="h-num">03</span>满秩分解与矩阵高次幂</h3>
<p>如果 $A$ 的列向量组的最大无关组构成矩阵 $G$（列满秩），其余列用 $G$ 表示得到系数矩阵 $H$，则 $A=GH$，叫<strong>满秩分解</strong>。求 $A$ 的高次幂时，利用结合律：</p>
<div class="formula-card">
  $$A=GH\ \Longrightarrow\ A^k=(GH)^k=G(HG)^{k-1}H.$$
  <div class="fc-note">$A$ 可能是 $4\times4$，但 $G$ 是 $4\times r$、$H$ 是 $r\times4$，中间 $HG$ 只有 $r\times r$，高次幂好算得多。这是 2026 年考研数学二解答题的核心技巧。</div>
</div>

<div class="callout life"><span class="callout-label">生活化案例</span>一个社团里有 20 个成员，但真正负责不同工作的只有 3 个“核心成员”，其他成员的工作都能由这 3 人分担。最大无关组就是这 3 个核心成员，社团的“秩”是 3；每个普通成员的分工表，就是用核心成员表示他的系数。找核心成员时，当然要回到原社团名单里找人，而不是看整理后的花名册。</div>

<div class="callout exam"><span class="callout-label">考试视角</span>期末必考一道“求向量组的秩、最大无关组，并把其余向量用最大无关组表示”的解答题。考研中常与线性方程组的通解、矩阵的秩、满秩分解求高次幂结合；步骤仍然是“列拼矩阵、化行最简形、看主元列、读系数”。</div>
`,
      recite: [
        { q: '什么是向量组的秩？它与最大无关组有什么关系？', a: String.raw`向量组的秩是最大线性无关组所含向量的个数；最大无关组不唯一，但所含向量个数唯一，等于秩。` },
        { q: '“三秩相等”指的是什么？', a: String.raw`矩阵行向量组的秩 = 列向量组的秩 = 矩阵的秩。` },
        { q: '如何求向量组的最大无关组？', a: String.raw`把向量按列拼成矩阵，做初等行变换化为行最简形；主元所在的列号对应原矩阵中同号的列向量，即构成一个最大无关组。` },
        { q: '如何把其余向量用最大无关组表示？', a: String.raw`在行最简形中，非主元列的元素就是该列用各主元列表示的系数（按主元列从左到右对应）。` },
        { q: '若 $A=GH$，如何快速求 $A^k$？', a: String.raw`$A^k=G(HG)^{k-1}H$，把高次幂转移到阶数更小的 $HG$ 上。` }
      ],
      examples: [
        {
          title: '求秩、最大无关组与表示式',
          prompt: String.raw`设 $\boldsymbol{\alpha}_1=(1,0,1)^{\mathrm{T}}$，$\boldsymbol{\alpha}_2=(0,1,1)^{\mathrm{T}}$，$\boldsymbol{\alpha}_3=(1,1,0)^{\mathrm{T}}$，$\boldsymbol{\alpha}_4=(3,0,1)^{\mathrm{T}}$。求向量组的秩、一个最大无关组，并把其余向量用最大无关组表示。`,
          steps: [
            String.raw`按列拼成矩阵 $A=(\boldsymbol{\alpha}_1,\boldsymbol{\alpha}_2,\boldsymbol{\alpha}_3,\boldsymbol{\alpha}_4)=\begin{pmatrix}1&0&1&3\\0&1&1&0\\1&1&0&1\end{pmatrix}$。`,
            String.raw`做行变换：$r_3-r_1$ 得 $(0,1,-1,-2)$；再 $r_3-r_2$ 得 $(0,0,-2,-2)$，乘 $-\frac12$ 得 $(0,0,1,1)$。`,
            String.raw`继续向上消元：$r_2-r_3$ 得 $(0,1,0,-1)$；$r_1-r_3$ 得 $(1,0,0,2)$。行最简形为 $\begin{pmatrix}1&0&0&2\\0&1&0&-1\\0&0&1&1\end{pmatrix}$。`,
            String.raw`主元在第 1、2、3 列，所以 $r=3$，$\boldsymbol{\alpha}_1,\boldsymbol{\alpha}_2,\boldsymbol{\alpha}_3$ 是一个最大无关组。`,
            String.raw`第 4 列为 $(2,-1,1)^{\mathrm{T}}$，故 $\boldsymbol{\alpha}_4=2\boldsymbol{\alpha}_1-\boldsymbol{\alpha}_2+\boldsymbol{\alpha}_3$。验证：$2(1,0,1)-(0,1,1)+(1,1,0)=(3,0,1)$。`
          ],
          answer: String.raw`秩为 $3$；最大无关组 $\boldsymbol{\alpha}_1,\boldsymbol{\alpha}_2,\boldsymbol{\alpha}_3$；$\boldsymbol{\alpha}_4=2\boldsymbol{\alpha}_1-\boldsymbol{\alpha}_2+\boldsymbol{\alpha}_3$。`,
          tip: String.raw`主元列要回到原矩阵 $A$ 中取；第 4 列的系数 $(2,-1,1)$ 要按主元列从左到右对应 $\boldsymbol{\alpha}_1,\boldsymbol{\alpha}_2,\boldsymbol{\alpha}_3$。`
        }
      ],
      pitfalls: [
        '把行最简形的主元列向量直接当成最大无关组，忘记回到原矩阵取列。',
        '表示系数时列的顺序对错：非主元列的第 $i$ 个分量对应第 $i$ 个主元列，不是对应第 $i$ 个向量。',
        '认为最大无关组唯一；实际上不唯一，但秩唯一。'
      ],
      summary: [
        '向量组的秩 = 最大无关组向量个数 = 矩阵的秩。',
        '按列拼矩阵 → 行最简形 → 主元列对应原向量即最大无关组。',
        '其余列 = 主元列按行最简形中该列分量线性组合。'
      ]
    },
    {
      id: 'vec-4', num: '4.4', title: '向量空间、基与坐标：换一套坐标系',
      subtitle: '向量空间是对加法和数乘封闭的集合；基是空间的“最小坐标系”，坐标是向量在基下的表示系数。',
      minutes: 15, importance: 2,
      tags: ['向量空间', '子空间', '基', '维数', '坐标', '过渡矩阵'],
      intro: '同一个向量，在不同坐标系下有不同的坐标。基与坐标把“几何空间”翻译成“数组”；过渡矩阵则负责在两组基之间做翻译。',
      objectives: [
        '理解向量空间、子空间的定义与判定（非空、对加法与数乘封闭）',
        '知道基、维数、坐标的定义，会求向量在给定基下的坐标',
        '会求两组基之间的过渡矩阵 $P$，并会用 $P$ 做坐标变换',
        '知道齐次方程组解空间、矩阵的列空间与零空间的基本概念'
      ],
      content: String.raw`
<h3><span class="h-num">01</span>向量空间与子空间</h3>
<p>设 $V$ 是 $n$ 维向量的非空集合，如果对加法与数乘封闭（任取 $\boldsymbol{\alpha},\boldsymbol{\beta}\in V$、$k\in\R$，都有 $\boldsymbol{\alpha}+\boldsymbol{\beta}\in V$，$k\boldsymbol{\alpha}\in V$），就称 $V$ 为<span class="term">向量空间</span>。向量空间的非空子集若对加法和数乘仍封闭，就叫<span class="term">子空间</span>。</p>
<div class="callout plain"><span class="callout-label">大白话</span>“封闭”就是“关起门来运算，结果还在里面”。例如所有过原点的直线、过原点的平面都是 $\R^3$ 的子空间；但不过原点的直线不是，因为两个点相加可能跑出去，而且它不含零向量。齐次方程组 $A\boldsymbol{x}=0$ 的解集对加法和数乘封闭，所以是子空间（叫解空间）；非齐次 $A\boldsymbol{x}=\boldsymbol{b}$ 的解集不是子空间。</div>

<h3><span class="h-num">02</span>基、维数与坐标</h3>
<div class="formula-card">
  <div class="fc-title">基与坐标</div>
  $$\text{若 }\boldsymbol{\alpha}_1,\ldots,\boldsymbol{\alpha}_n\in V\text{ 线性无关，且 }V\text{ 中任一向量都可由它们表示，}$$
  $$\text{则称它们为 }V\text{ 的一组基，}V\text{ 的维数为 }n.$$
  <div class="fc-note">若 $\boldsymbol{\beta}=x_1\boldsymbol{\alpha}_1+\cdots+x_n\boldsymbol{\alpha}_n$，则称 $(x_1,\ldots,x_n)^{\mathrm{T}}$ 为 $\boldsymbol{\beta}$ 在基 $\boldsymbol{\alpha}_1,\ldots,\boldsymbol{\alpha}_n$ 下的坐标。坐标就是线性表示的系数，求坐标仍是解方程组。</div>
</div>
<p>$\R^n$ 的自然基是 $\boldsymbol{e}_1=(1,0,\ldots,0)^{\mathrm{T}},\ldots,\boldsymbol{e}_n=(0,\ldots,0,1)^{\mathrm{T}}$；向量在自然基下的坐标就是它自己的分量。齐次方程组 $A\boldsymbol{x}=0$ 的解空间维数是 $n-r(A)$，基础解系就是解空间的一组基。</p>

<h3><span class="h-num">03</span>过渡矩阵与坐标变换</h3>
<p>设 $A=(\boldsymbol{\alpha}_1,\ldots,\boldsymbol{\alpha}_n)$，$B=(\boldsymbol{\beta}_1,\ldots,\boldsymbol{\beta}_n)$ 是同一空间的两组基。若</p>
<div class="formula-card">
  $$B=AP,$$
  <div class="fc-note">则称 $P$ 为从基 $A$ 到基 $B$ 的<span class="term">过渡矩阵</span>，其中 $P=A^{-1}B$；$P$ 的第 $j$ 列就是 $\boldsymbol{\beta}_j$ 在基 $A$ 下的坐标。</div>
</div>
<p>若向量 $\boldsymbol{v}$ 在旧基 $A$ 下的坐标为 $\boldsymbol{x}$，在新基 $B$ 下的坐标为 $\boldsymbol{y}$，即 $\boldsymbol{v}=A\boldsymbol{x}=B\boldsymbol{y}=AP\boldsymbol{y}$，则</p>
<div class="formula-card">
  $$\boldsymbol{x}=P\boldsymbol{y},\qquad \boldsymbol{y}=P^{-1}\boldsymbol{x}.$$
  <div class="fc-note">口诀：旧坐标 = 过渡矩阵 × 新坐标；新坐标 = 过渡矩阵的逆 × 旧坐标。求过渡矩阵常用 $(A\mid B)\xrightarrow{\text{行变换}}(E\mid A^{-1}B)$。</div>
</div>
<div class="lab-slot" data-lab="basis-lab"></div>

<div class="callout life"><span class="callout-label">生活化案例</span>同一栋楼，用“经纬度”描述是一个坐标，用“距地铁站向东几米、向北几米”描述是另一个坐标。两组“基”不同，但描述的是同一个位置；过渡矩阵就是两套导航系统之间的换算公式。</div>

<div class="callout exam"><span class="callout-label">考试视角</span>期末常考：验证一组向量是 $\R^3$ 的基并求坐标；求两组基之间的过渡矩阵；判断集合是否为子空间。考研中较少单独考向量空间公理，但“坐标/过渡矩阵”偶尔出现在填空题中（如 B3 填空第 8 题）。</div>
`,
      recite: [
        { q: '向量空间（子空间）的两个封闭性是什么？', a: String.raw`对加法封闭：$\boldsymbol{\alpha},\boldsymbol{\beta}\in V\Rightarrow\boldsymbol{\alpha}+\boldsymbol{\beta}\in V$；对数乘封闭：$\boldsymbol{\alpha}\in V,k\in\R\Rightarrow k\boldsymbol{\alpha}\in V$。且 $V$ 非空（从而含零向量）。` },
        { q: '什么是向量空间的一组基？维数是什么？', a: String.raw`$V$ 中线性无关且能线性表示 $V$ 中所有向量的向量组；基所含向量的个数叫维数。` },
        { q: '过渡矩阵 $P$ 如何定义？如何求？', a: String.raw`若 $B=AP$（$A,B$ 为两组基按列拼成的矩阵），则 $P$ 为从 $A$ 到 $B$ 的过渡矩阵，$P=A^{-1}B$，可用 $(A\mid B)\to(E\mid A^{-1}B)$ 求。` },
        { q: '向量在旧基下的坐标 $x$ 与新基下的坐标 $y$ 有什么关系？', a: String.raw`$x=Py$，$y=P^{-1}x$，其中 $P$ 是旧基到新基的过渡矩阵。` },
        { q: String.raw`齐次方程组 $A\boldsymbol{x}=0$ 的解空间维数是多少？`, a: String.raw`$n-r(A)$，其中 $n$ 是未知数个数；基础解系就是解空间的一组基。` }
      ],
      examples: [
        {
          title: '求坐标与过渡矩阵',
          prompt: String.raw`在 $\R^3$ 中，基 $A$：$\boldsymbol{\alpha}_1=(1,0,0)^{\mathrm{T}}$，$\boldsymbol{\alpha}_2=(1,1,0)^{\mathrm{T}}$，$\boldsymbol{\alpha}_3=(1,1,1)^{\mathrm{T}}$；基 $B$：$\boldsymbol{\beta}_1=(1,1,0)^{\mathrm{T}}$，$\boldsymbol{\beta}_2=(0,1,1)^{\mathrm{T}}$，$\boldsymbol{\beta}_3=(1,0,1)^{\mathrm{T}}$。求 $\boldsymbol{v}=(2,3,4)^{\mathrm{T}}$ 在基 $A$ 下的坐标，并求从 $A$ 到 $B$ 的过渡矩阵 $P$。`,
          steps: [
            String.raw`设 $\boldsymbol{v}=x_1\boldsymbol{\alpha}_1+x_2\boldsymbol{\alpha}_2+x_3\boldsymbol{\alpha}_3$，即 $x_1(1,0,0)+x_2(1,1,0)+x_3(1,1,1)=(2,3,4)$。`,
            String.raw`按分量列方程：第三个分量 $x_3=4$；第二个分量 $x_2+x_3=3\Rightarrow x_2=-1$；第一个分量 $x_1+x_2+x_3=2\Rightarrow x_1=2+1-4=-1$。`,
            String.raw`所以 $\boldsymbol{v}$ 在基 $A$ 下的坐标为 $(-1,-1,4)^{\mathrm{T}}$。`,
            String.raw`求过渡矩阵 $P=A^{-1}B$。因为 $A$ 是下三角且对角元全为 1，容易验证 $A^{-1}=\begin{pmatrix}1&-1&0\\0&1&-1\\0&0&1\end{pmatrix}$。`,
            String.raw`计算 $P=A^{-1}B$：第 1 列 $A^{-1}(1,1,0)^{\mathrm{T}}=(0,1,0)^{\mathrm{T}}$；第 2 列 $A^{-1}(0,1,1)^{\mathrm{T}}=(-1,0,1)^{\mathrm{T}}$；第 3 列 $A^{-1}(1,0,1)^{\mathrm{T}}=(1,-1,1)^{\mathrm{T}}$。`,
            String.raw`所以 $P=\begin{pmatrix}0&-1&1\\1&0&-1\\0&1&1\end{pmatrix}$。可验算 $AP=B$。`
          ],
          answer: String.raw`坐标为 $(-1,-1,4)^{\mathrm{T}}$；过渡矩阵 $P=\begin{pmatrix}0&-1&1\\1&0&-1\\0&1&1\end{pmatrix}$。`,
          tip: String.raw`求坐标就是解 $A\boldsymbol{x}=\boldsymbol{v}$；本题 $A$ 是三角矩阵，从下往上回代最快。`
        }
      ],
      pitfalls: [
        '把“过渡矩阵”方向弄反：$P=A^{-1}B$ 满足 $B=AP$，是从 $A$ 到 $B$；不同教材可能采用相反记号，答题时要写清定义式。',
        '判断子空间时忘记检查“含零向量/非空”，例如把不过原点的直线当成子空间。',
        '坐标变换公式用反：旧坐标 $x=Py$，新坐标 $y=P^{-1}x$。'
      ],
      summary: [
        '子空间：非空 + 对加法、数乘封闭；解空间是齐次方程组的子空间。',
        '基 = 线性无关 + 能表示所有向量；坐标 = 表示系数。',
        '$B=AP$，$P=A^{-1}B$；$x=Py$，$y=P^{-1}x$。'
      ]
    },
    {
      id: 'vec-5', num: '4.5', title: '内积、正交与施密特正交化',
      subtitle: '给向量加上“长度”和“角度”：内积衡量相似程度，正交就是夹角 90°；施密特正交化把一组基变成标准正交基。',
      minutes: 16, importance: 3,
      tags: ['内积', '长度', '夹角', '正交', '施密特正交化', '正交矩阵'],
      intro: '前几节的向量只有“加法和数乘”，没有长度和角度。引入内积后，向量空间就有了几何：可以算长度、夹角、投影，也可以做正交化。这部分是第 5 章实对称矩阵正交对角化和第 6 章正交变换的基础。',
      objectives: [
        '会算内积、长度（模）、距离与夹角，知道正交的判定',
        '掌握施密特正交化的公式和操作步骤',
        String.raw`记住正交矩阵的定义与等价条件：$Q^{\mathrm{T}}Q=E\iff Q^{-1}=Q^{\mathrm{T}}$`,
        String.raw`知道正交变换保持长度和内积，$\det Q=\pm1$`
      ],
      content: String.raw`
<h3><span class="h-num">01</span>内积、长度、夹角、距离</h3>
<div class="formula-card">
  $$\begin{aligned}
  &\text{内积：}(\boldsymbol{x},\boldsymbol{y})=\boldsymbol{x}^{\mathrm{T}}\boldsymbol{y}=x_1y_1+x_2y_2+\cdots+x_ny_n;\\
  &\text{长度（模）：}\|\boldsymbol{x}\|=\sqrt{(\boldsymbol{x},\boldsymbol{x})}=\sqrt{x_1^2+\cdots+x_n^2};\\
  &\text{夹角：}\cos\theta=\frac{(\boldsymbol{x},\boldsymbol{y})}{\|\boldsymbol{x}\|\,\|\boldsymbol{y}\|}\quad(\boldsymbol{x},\boldsymbol{y}\ne\boldsymbol{0});\\
  &\text{距离：}d(\boldsymbol{x},\boldsymbol{y})=\|\boldsymbol{x}-\boldsymbol{y}\|.
  \end{aligned}$$
  <div class="fc-note">$(\boldsymbol{x},\boldsymbol{y})=0\iff\boldsymbol{x}\perp\boldsymbol{y}$（正交）。若 $\boldsymbol{x},\boldsymbol{y}$ 正交，则 $\|\boldsymbol{x}+\boldsymbol{y}\|^2=\|\boldsymbol{x}\|^2+\|\boldsymbol{y}\|^2$（勾股定理）。</div>
</div>

<h3><span class="h-num">02</span>施密特（Gram–Schmidt）正交化</h3>
<p>给定一组线性无关的向量 $\boldsymbol{\alpha}_1,\boldsymbol{\alpha}_2,\ldots,\boldsymbol{\alpha}_r$，要得到一组两两正交的向量 $\boldsymbol{\beta}_1,\ldots,\boldsymbol{\beta}_r$，步骤是：</p>
<div class="formula-card">
  $$\begin{aligned}
  \boldsymbol{\beta}_1&=\boldsymbol{\alpha}_1,\\
  \boldsymbol{\beta}_2&=\boldsymbol{\alpha}_2-\frac{(\boldsymbol{\alpha}_2,\boldsymbol{\beta}_1)}{(\boldsymbol{\beta}_1,\boldsymbol{\beta}_1)}\boldsymbol{\beta}_1,\\
  \boldsymbol{\beta}_3&=\boldsymbol{\alpha}_3-\frac{(\boldsymbol{\alpha}_3,\boldsymbol{\beta}_1)}{(\boldsymbol{\beta}_1,\boldsymbol{\beta}_1)}\boldsymbol{\beta}_1-\frac{(\boldsymbol{\alpha}_3,\boldsymbol{\beta}_2)}{(\boldsymbol{\beta}_2,\boldsymbol{\beta}_2)}\boldsymbol{\beta}_2,\\
  &\ \vdots\\
  \boldsymbol{\beta}_r&=\boldsymbol{\alpha}_r-\sum_{i=1}^{r-1}\frac{(\boldsymbol{\alpha}_r,\boldsymbol{\beta}_i)}{(\boldsymbol{\beta}_i,\boldsymbol{\beta}_i)}\boldsymbol{\beta}_i.
  \end{aligned}$$
  <div class="fc-note">每一步都是“减去 $\boldsymbol{\alpha}_r$ 在前面各正交向量方向上的投影”。正交化后，再把每个 $\boldsymbol{\beta}_i$ 除以自己的长度，得到单位向量 $\boldsymbol{\eta}_i=\boldsymbol{\beta}_i/\|\boldsymbol{\beta}_i\|$，就叫<span class="term">标准正交化</span>。</div>
</div>
<div class="lab-slot" data-lab="gram-schmidt"></div>

<h3><span class="h-num">03</span>正交矩阵与正交变换</h3>
<div class="formula-card">
  <div class="fc-title">正交矩阵的等价条件（$Q$ 为 $n$ 阶实方阵）</div>
  $$Q^{\mathrm{T}}Q=E\iff QQ^{\mathrm{T}}=E\iff Q^{-1}=Q^{\mathrm{T}}
  \iff Q\text{ 的列（行）向量组是标准正交基}.$$
  <div class="fc-note">性质：$|\det Q|=1$（即 $\det Q=\pm1$）；正交变换 $\boldsymbol{x}\mapsto Q\boldsymbol{x}$ 保持长度、内积和夹角不变；两个正交矩阵的乘积、逆、转置仍是正交矩阵。</div>
</div>
<div class="callout plain"><span class="callout-label">大白话</span>施密特正交化就像“把歪斜的衣架掰正”：先固定第一根杆 $\boldsymbol{\beta}_1$；第二根杆 $\boldsymbol{\alpha}_2$ 减去它在第一根上的投影，剩下的就与第一根垂直；第三根杆减去它在前两根上的投影，剩下的与前两根都垂直。最后把每根杆长度调成 1，就得到标准正交基。</div>

<div class="callout life"><span class="callout-label">生活化案例</span>视频平台判断两个用户的喜好是否相似，会把他们的评分看成向量，计算夹角的余弦：夹角越小（余弦越接近 1），喜好越相似。若两个向量内积为 0，说明在统计意义上“完全不相关”，这就是正交在数据里的含义。</div>

<div class="callout exam"><span class="callout-label">考试视角</span>期末常考：施密特正交化（三个向量）、验证正交矩阵、求参数使矩阵正交（如 B1 填空第 8 题）。考研中，施密特正交化通常作为“实对称矩阵正交对角化”“二次型正交变换化标准形”大题中的一步出现，必须写完整。</div>
`,
      recite: [
        { q: '向量的内积、长度、夹角公式分别是什么？', a: String.raw`$(\boldsymbol{x},\boldsymbol{y})=\boldsymbol{x}^{\mathrm{T}}\boldsymbol{y}$；$\|\boldsymbol{x}\|=\sqrt{(\boldsymbol{x},\boldsymbol{x})}$；$\cos\theta=\dfrac{(\boldsymbol{x},\boldsymbol{y})}{\|\boldsymbol{x}\|\|\boldsymbol{y}\|}$。` },
        { q: '两个向量正交的充要条件是什么？', a: String.raw`$(\boldsymbol{x},\boldsymbol{y})=0$。` },
        { q: '写出施密特正交化的前两步公式。', a: String.raw`$\boldsymbol{\beta}_1=\boldsymbol{\alpha}_1$；$\boldsymbol{\beta}_2=\boldsymbol{\alpha}_2-\dfrac{(\boldsymbol{\alpha}_2,\boldsymbol{\beta}_1)}{(\boldsymbol{\beta}_1,\boldsymbol{\beta}_1)}\boldsymbol{\beta}_1$。` },
        { q: '正交矩阵的定义与等价条件是什么？', a: String.raw`$Q^{\mathrm{T}}Q=E$（等价于 $Q^{-1}=Q^{\mathrm{T}}$、$QQ^{\mathrm{T}}=E$、列/行向量组为标准正交基）。` },
        { q: '正交矩阵的行列式等于多少？正交变换保持什么不变？', a: String.raw`$\det Q=\pm1$；正交变换保持向量的长度、内积和夹角不变。` }
      ],
      examples: [
        {
          title: '施密特正交化：三个向量一步步算',
          prompt: String.raw`将 $\boldsymbol{\alpha}_1=(1,1,0)^{\mathrm{T}}$，$\boldsymbol{\alpha}_2=(1,0,1)^{\mathrm{T}}$，$\boldsymbol{\alpha}_3=(0,1,1)^{\mathrm{T}}$ 正交化并单位化。`,
          steps: [
            String.raw`取 $\boldsymbol{\beta}_1=\boldsymbol{\alpha}_1=(1,1,0)^{\mathrm{T}}$，$\|\boldsymbol{\beta}_1\|^2=2$。`,
            String.raw`$(\boldsymbol{\alpha}_2,\boldsymbol{\beta}_1)=1\cdot1+0\cdot1+1\cdot0=1$，所以 $\boldsymbol{\beta}_2=\boldsymbol{\alpha}_2-\dfrac{1}{2}\boldsymbol{\beta}_1=(1,0,1)-\left(\dfrac12,\dfrac12,0\right)=\left(\dfrac12,-\dfrac12,1\right)$。`,
            String.raw`为方便计算，把 $\boldsymbol{\beta}_2$ 乘以 2（不改变方向）：取 $\boldsymbol{\beta}_2'=(1,-1,2)^{\mathrm{T}}$，则 $\|\boldsymbol{\beta}_2'\|^2=6$；单位化后再用原 $\boldsymbol{\beta}_2$ 结果相同。`,
            String.raw`$(\boldsymbol{\alpha}_3,\boldsymbol{\beta}_1)=1$，$(\boldsymbol{\alpha}_3,\boldsymbol{\beta}_2')=0\cdot1+1\cdot(-1)+1\cdot2=1$。所以 $\boldsymbol{\beta}_3=\boldsymbol{\alpha}_3-\dfrac{1}{2}\boldsymbol{\beta}_1-\dfrac{1}{6}\boldsymbol{\beta}_2'$。`,
            String.raw`计算：$(0,1,1)-\left(\dfrac12,\dfrac12,0\right)-\left(\dfrac16,-\dfrac16,\dfrac13\right)=\left(-\dfrac23,\dfrac23,\dfrac23\right)$，取 $\boldsymbol{\beta}_3'=(-1,1,1)^{\mathrm{T}}$，$\|\boldsymbol{\beta}_3'\|^2=3$。`,
            String.raw`单位化：$\boldsymbol{\eta}_1=\dfrac{1}{\sqrt2}(1,1,0)^{\mathrm{T}}$，$\boldsymbol{\eta}_2=\dfrac{1}{\sqrt6}(1,-1,2)^{\mathrm{T}}$，$\boldsymbol{\eta}_3=\dfrac{1}{\sqrt3}(-1,1,1)^{\mathrm{T}}$。`
          ],
          answer: String.raw`$\boldsymbol{\eta}_1=\dfrac{1}{\sqrt2}(1,1,0)^{\mathrm{T}}$，$\boldsymbol{\eta}_2=\dfrac{1}{\sqrt6}(1,-1,2)^{\mathrm{T}}$，$\boldsymbol{\eta}_3=\dfrac{1}{\sqrt3}(-1,1,1)^{\mathrm{T}}$（可相差非零倍数后再单位化，符号可整体取反）。`,
          tip: String.raw`正交化过程中把 $\boldsymbol{\beta}_2$ 乘非零倍数可以简化分数；但最后单位化时一定要除以其真实长度，或者用简化后的向量重新算长度。`
        },
        {
          title: '正交矩阵：用行（列）正交性定参数',
          prompt: String.raw`设 $Q=\begin{pmatrix}\frac23&\frac1{\sqrt2}&\frac1{\sqrt{18}}\\ a&b&-\frac4{\sqrt{18}}\\ \frac23&-\frac1{\sqrt2}&\frac1{\sqrt{18}}\end{pmatrix}$ 为正交矩阵，求 $a,b$。`,
          steps: [
            String.raw`正交矩阵的行向量两两正交。第 1 行与第 2 行正交：<br>$\frac23 a+\frac1{\sqrt2}b+\frac1{\sqrt{18}}\left(-\frac4{\sqrt{18}}\right)=0\Rightarrow \frac23a+\frac{b}{\sqrt2}-\frac29=0.$`,
            String.raw`第 2 行与第 3 行正交：<br>$\frac23a-\frac{b}{\sqrt2}+\left(-\frac4{\sqrt{18}}\right)\frac1{\sqrt{18}}=0\Rightarrow \frac23a-\frac{b}{\sqrt2}-\frac29=0.$`,
            String.raw`两式相减：$\dfrac{2b}{\sqrt2}=0\Rightarrow b=0$。`,
            String.raw`代回第一式：$\frac23a-\frac29=0\Rightarrow a=\dfrac13$。检验：第 2 行长度为 $\frac19+0+\frac{16}{18}=\frac19+\frac89=1$，满足单位长度。`
          ],
          answer: String.raw`$a=\dfrac13,\ b=0$。`,
          tip: '求正交矩阵中的参数，优先用“行与行正交”或“列与列正交”列方程，再用“每行（列）长度为 1”检验。'
        }
      ],
      pitfalls: [
        '正交化时忘记减去前面所有已正交向量的投影，只减了最近一个。',
        '正交矩阵只验证列向量两两正交，忘记每列长度必须为 1。',
        String.raw`把“正交矩阵”和“对称矩阵”混为一谈：正交是 $Q^{\mathrm{T}}Q=E$，对称是 $Q^{\mathrm{T}}=Q$，两者完全不同。`
      ],
      summary: [
        String.raw`内积 $x^{\mathrm{T}}y$；正交 $\iff x^{\mathrm{T}}y=0$。`,
        '施密特正交化：逐步减去在前面各正交向量上的投影，再单位化。',
        String.raw`正交矩阵：$Q^{\mathrm{T}}Q=E$；列（行）是标准正交基；$\det Q=\pm1$。`
      ]
    }
  ]
});
