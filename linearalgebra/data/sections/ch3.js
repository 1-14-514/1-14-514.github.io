LA.addChapter({
  id: 'ch3', num: '第3章', title: '线性方程组', en: 'Linear Systems', color: '#3d7a58',
  subtitle: '从消元到通解，把方程彻底解明白。',
  topics: ['增广矩阵', '高斯消元', '行最简形', '解的结构', '带参数讨论'],
  intro: '线性方程组是线性代数最初的问题，也是贯穿始终的主线：行列式判断方阵情形，矩阵的秩判断一般情形，向量组和特征值则解释解空间的结构。',
  sections: [
    {
      id: 'eq-1', num: '3.1', title: '线性方程组与增广矩阵：消元的本质',
      subtitle: '把方程组压缩成一张增广矩阵，用三种行变换做等价变形；理解“有解、无解、无穷多解”的几何图像。',
      minutes: 15, importance: 3,
      tags: ['线性方程组', '增广矩阵', '高斯消元', '回代', '相容性'],
      intro: '解方程组时，我们只对系数和常数做运算，未知数只是“占位符”。把系数和常数抽出来写成增广矩阵，消元过程会变得又快又清楚。',
      objectives: [
        '分清系数矩阵、常数项、增广矩阵，知道什么是相容/不相容',
        '记住三种初等行变换，理解它们不改变方程组的解集',
        '会按“消元 → 行阶梯形 → 回代”的流程解唯一解的方程组',
        '能从增广矩阵直接判断无解、唯一解、无穷多解'
      ],
      content: String.raw`
<p class="lead"><strong>线性方程组</strong>就是若干个一次方程组成的组。解方程组，就是找一组数同时满足所有方程。只有“有解/无解”两种大情况；有解时又分“唯一解”和“无穷多解”。</p>

<h3><span class="h-num">01</span>三种情形与几何图像</h3>
<p>以两个未知数、两个方程为例，每个方程在平面上是一条直线：两条直线相交（唯一解）、平行（无解）、重合（无穷多解）。三个未知数时，每个方程是一个平面，两个平面的交线再与第三个平面相交、平行或重合，同样对应唯一解、无解、无穷多解。</p>
<div class="formula-card">
  $$\begin{cases}
  a_{11}x_1+a_{12}x_2+\cdots+a_{1n}x_n=b_1,\\
  a_{21}x_1+a_{22}x_2+\cdots+a_{2n}x_n=b_2,\\
  \qquad\qquad\cdots\cdots\\
  a_{m1}x_1+a_{m2}x_2+\cdots+a_{mn}x_n=b_m.
  \end{cases}$$
  <div class="fc-note">系数矩阵 $A=(a_{ij})_{m\times n}$，未知量向量 $\boldsymbol{x}=(x_1,\ldots,x_n)^{\mathrm{T}}$，常数项 $\boldsymbol{b}=(b_1,\ldots,b_m)^{\mathrm{T}}$，方程组可简写为 $A\boldsymbol{x}=\boldsymbol{b}$。</div>
</div>

<h3><span class="h-num">02</span>增广矩阵与初等行变换</h3>
<p>把系数矩阵 $A$ 和常数项 $\boldsymbol{b}$ 拼在一起，得到<span class="term">增广矩阵</span> $(A\mid\boldsymbol{b})$。三种初等行变换分别对应方程组的三种等价变形：</p>
<ol class="step-list">
  <li><strong>交换两行</strong>：交换两个方程的顺序，解集不变。</li>
  <li><strong>某行乘非零数 $k$</strong>：方程两边同乘 $k$，解集不变。</li>
  <li><strong>某行的 $k$ 倍加到另一行</strong>：相当于“一个方程加上另一个方程的 $k$ 倍”，解集不变。</li>
</ol>
<p>这三条操作叫做方程组的<strong>等价变换</strong>；得到的增广矩阵对应的方程组与原方程组同解。</p>
<div class="callout plain"><span class="callout-label">大白话</span>消元就像“消消乐”：目标是让某些方程里的未知数越来越少，最好出现“$x_3=2$”这种只剩一个未知数的方程，然后把它代回去（回代）求出其他未知数。写成增广矩阵后，我们只用抄系数、做行变换，不用一遍遍写 $x_1,x_2,x_3$，省事又不容易错。</div>
<div class="lab-slot" data-lab="gauss-elim"></div>

<h3><span class="h-num">03</span>高斯消元的标准步骤</h3>
<ol class="step-list">
  <li>写出增广矩阵 $(A\mid\boldsymbol{b})$。</li>
  <li>从左到右找主元列，用倍加把主元下方的元素全部消成 0，化成行阶梯形。</li>
  <li>看最后一行：若出现 $(0,\ldots,0\mid d)$ 且 $d\ne0$，则方程组无解，停止。</li>
  <li>否则每个非零行对应一个方程，从最后一个方程开始回代；有自由变量时，令自由变量为参数，写出通解。</li>
</ol>
<p><strong>唯一解的例子：</strong>解 $\begin{cases}x_1+2x_2+x_3=2,\\ 2x_1+5x_2+3x_3=5,\\ x_1+3x_2+4x_3=7.\end{cases}$</p>
<div class="formula-card">
  $$\begin{pmatrix}1&2&1&2\\2&5&3&5\\1&3&4&7\end{pmatrix}
  \xrightarrow[r_3-r_1]{r_2-2r_1}
  \begin{pmatrix}1&2&1&2\\0&1&1&1\\0&1&3&5\end{pmatrix}
  \xrightarrow{r_3-r_2}
  \begin{pmatrix}1&2&1&2\\0&1&1&1\\0&0&2&4\end{pmatrix}.$$
  <div class="fc-note">由第三行 $2x_3=4\Rightarrow x_3=2$；代回第二行 $x_2+x_3=1\Rightarrow x_2=-1$；代回第一行 $x_1+2x_2+x_3=2\Rightarrow x_1=2$。</div>
</div>

<div class="callout life"><span class="callout-label">生活化案例</span>食堂配餐：设三种套餐分别含蛋白质、碳水、脂肪的克数已知，想搭配出满足某组营养目标的套餐数量，就得到线性方程组。消元的过程，相当于不断用“把某套餐换成等价组合”的方式简化配餐方案，最终看出有没有解、有几种搭配。</div>

<div class="callout exam"><span class="callout-label">考试视角</span>本节是后续所有方程组题的基本功。期末直接考“用高斯消元解方程组”时，步骤分很细：写增广矩阵、行变换、判断解的情况、写通解。即使最后结果算错，规范写出增广矩阵和行变换也能拿步骤分。</div>
`,
      recite: [
        { q: '线性方程组的解有哪三种可能？', a: String.raw`唯一解、无穷多解、无解。有解称为相容，无解称为不相容。` },
        { q: '增广矩阵是什么？', a: String.raw`把系数矩阵 $A$ 和常数项列 $\boldsymbol{b}$ 并排写成的矩阵 $(A\mid\boldsymbol{b})$。` },
        { q: '三种初等行变换分别是什么？为什么不会改变解集？', a: String.raw`交换两行、某行乘非零数、某行的 $k$ 倍加到另一行；它们分别对应交换两个方程、方程两边同乘非零数、一个方程加上另一个方程的 $k$ 倍，都是等价变形。` },
        { q: '如何从行阶梯形增广矩阵快速判断无解？', a: String.raw`若出现形如 $(0,0,\ldots,0\mid d)$ 且 $d\ne0$ 的行，说明得到 $0=d$ 的矛盾方程，方程组无解。` }
      ],
      examples: [
        {
          title: '高斯消元 + 回代：唯一解',
          prompt: String.raw`解方程组 $\begin{cases}x_1+x_2-x_3=1,\\ 2x_1+x_2+x_3=5,\\ x_1-2x_2+3x_3=-2.\end{cases}$`,
          steps: [
            String.raw`写出增广矩阵：$\left(\begin{array}{ccc|c}1&1&-1&1\\2&1&1&5\\1&-2&3&-2\end{array}\right)$。`,
            String.raw`消去第 1 列下方元素：$r_2-2r_1$ 得 $(0,-1,3\mid3)$；$r_3-r_1$ 得 $(0,-3,4\mid-3)$。`,
            String.raw`消去第 2 列下方元素：$r_3-3r_2$ 得 $(0,0,-5\mid-12)$。`,
            String.raw`由第 3 行：$-5x_3=-12\Rightarrow x_3=\dfrac{12}{5}$。`,
            String.raw`由第 2 行：$-x_2+3x_3=3\Rightarrow -x_2=3-\dfrac{36}{5}=-\dfrac{21}{5}\Rightarrow x_2=\dfrac{21}{5}$。`,
            String.raw`由第 1 行：$x_1+x_2-x_3=1\Rightarrow x_1=1-\dfrac{21}{5}+\dfrac{12}{5}=-\dfrac45$。`,
            String.raw`所以解为 $\left(-\dfrac45,\dfrac{21}{5},\dfrac{12}{5}\right)^{\mathrm{T}}$。`
          ],
          answer: String.raw`$\boldsymbol{x}=\left(-\dfrac45,\dfrac{21}{5},\dfrac{12}{5}\right)^{\mathrm{T}}$。`,
          tip: '回代时从最后一个方程往上算；每算出一个未知数，立即代入上面的方程，不要跳步。'
        }
      ],
      pitfalls: [
        '把增广矩阵的最后一列也当作未知数的系数，做行变换时任意乘以 0 或做列变换。',
        '消元时只允许行变换（解方程场景），不能做列变换，否则会改变未知量的位置和解。',
        String.raw`出现 $0=d$（$d\ne0$）后还继续硬算；此时应直接判定无解。`
      ],
      summary: [
        String.raw`方程组 $\iff$ 增广矩阵 $(A\mid\boldsymbol{b})$。`,
        '三种初等行变换不改变解集。',
        String.raw`消元化行阶梯形，再回代；出现 $0=d\ne0$ 即无解。`
      ]
    },
    {
      id: 'eq-2', num: '3.2', title: '行阶梯形与行最简形：把方程“看到底”',
      subtitle: '行阶梯形用来判断解的个数，行最简形用来直接读出通解和自由变量。',
      minutes: 14, importance: 3,
      tags: ['行阶梯形', '行最简形', '主元', '自由变量', '高斯-若尔当消元'],
      intro: '消元不一定非要回代。如果把行阶梯形继续向上消，让每个主元所在的列除了主元以外全是 0，就得到行最简形。此时方程的解可以直接“抄”出来。',
      objectives: [
        '准确判断一个矩阵是不是行阶梯形、行最简形',
        '知道主元、主元列、自由变量的含义',
        '会把矩阵化为行最简形，并据此写出方程组的通解',
        '理解行最简形唯一、行阶梯形不唯一，但秩唯一'
      ],
      content: String.raw`
<h3><span class="h-num">01</span>行阶梯形（REF）的三个条件</h3>
<ol class="step-list">
  <li>所有全零行都排在矩阵的最下面。</li>
  <li>每个非零行的第一个非零元（叫<span class="term">主元</span>）所在的列，严格位于上一行主元的右边。</li>
  <li>主元所在列的下面全是 0（这是“阶梯”的样子）。</li>
</ol>
<p>例如 $\begin{pmatrix}1&2&0&3\\0&0&1&4\\0&0&0&0\end{pmatrix}$ 是行阶梯形；$\begin{pmatrix}1&0&2\\0&1&3\\0&0&0\end{pmatrix}$ 不仅是行阶梯形，还是行最简形。</p>

<h3><span class="h-num">02</span>行最简形（RREF）再多两条</h3>
<ol class="step-list">
  <li>每个主元都等于 $1$。</li>
  <li>每个主元所在列的其他元素全是 $0$（不仅下面为 0，上面也为 0）。</li>
</ol>
<div class="callout plain"><span class="callout-label">大白话</span>行阶梯形像“楼梯”：你只能看到每层楼的第一步；行最简形则把每层楼梯都打扫成“这一列只有主元 $1$，上下左右全是 $0$”。于是主元变量可以直接用自由变量表示，通解一眼就能读出来。</div>

<h3><span class="h-num">03</span>主元、自由变量与通解</h3>
<p>把增广矩阵化为行最简形后：</p>
<ul>
  <li>每一行的主元 $1$ 对应一个<span class="term">主元变量</span>（也叫基本变量）；</li>
  <li>没有主元的列对应的未知量叫<span class="term">自由变量</span>，可以任意取值；</li>
  <li>自由变量的个数 = 未知数个数 $n$ $-$ 系数矩阵的秩 $r(A)$。</li>
</ul>
<div class="formula-card">
  $$\left(\begin{array}{ccc|c}1&0&2&3\\0&1&-1&1\\0&0&0&0\end{array}\right)
  \ \Longrightarrow\
  \begin{cases}x_1=3-2x_3,\\ x_2=1+x_3,\end{cases}\quad x_3\text{ 自由}.$$
  <div class="fc-note">令 $x_3=k$，通解为 $\boldsymbol{x}=(3,1,0)^{\mathrm{T}}+k(-2,1,1)^{\mathrm{T}}$。</div>
</div>
<div class="lab-slot" data-lab="gauss-elim"></div>

<h3><span class="h-num">04</span>化行最简形的操作顺序</h3>
<ol class="step-list">
  <li>先从左到右、从上到下，用倍加把主元下方消成 0，得到行阶梯形。</li>
  <li>把每个主元所在行除以主元，使主元变成 1。</li>
  <li>从最右边的非零行开始，用“倍加”把它上面的主元列元素消成 0，直到每个主元列只剩主元 1。</li>
</ol>
<p>行最简形是<strong>唯一</strong>的；行阶梯形不唯一，但非零行数（秩）唯一。因此判断两个矩阵是否行等价，只需要比较它们的行最简形是否相同。</p>

<div class="callout warn"><span class="callout-label">易错提醒</span>行最简形的主元 1 必须“所在列上下全为 0”，只把下面消成 0 那只是行阶梯形。另外，写通解时不要漏掉“自由变量取任意常数”这句话。</div>

<div class="callout life"><span class="callout-label">生活化案例</span>一个班按身高、体重、肺活量三项指标打总分，三项权重未知。如果有很多组权重都能得到同样的总分排名，就说明方程组有无穷多解，其中可以自由调节的权重就是“自由变量”。把增广矩阵化到行最简形，就相当于把“哪些权重可以自由选、哪些被唯一确定”彻底整理出来。</div>

<div class="callout exam"><span class="callout-label">考试视角</span>化行最简形是解线性方程组的核心步骤分，也是判断行等价的依据。考研选择题常给一个目标行最简形，问哪个选项可以通过初等行变换得到它；这时必须比较行最简形，不能只比较秩。</div>
`,
      recite: [
        { q: '行阶梯形矩阵需要满足哪三个条件？', a: String.raw`全零行在最下面；每个非零行第一个非零元（主元）严格在上一行主元的右边；主元所在列的下方全为 0。` },
        { q: '行最简形比行阶梯形多了哪两个条件？', a: String.raw`每个主元都是 1；每个主元所在列的其他元素全为 0。` },
        { q: '什么是自由变量？自由变量的个数如何计算？', a: String.raw`没有主元列对应的未知量；自由变量个数 $=n-r(A)$，其中 $n$ 是未知数个数，$r(A)$ 是系数矩阵的秩。` },
        { q: '行最简形唯一吗？行等价的充要条件是什么？', a: String.raw`行最简形唯一；两个同型矩阵行等价 $\iff$ 它们的行最简形完全相同。` }
      ],
      examples: [
        {
          title: '化行最简形并写通解',
          prompt: String.raw`解方程组 $\begin{cases}x_1+2x_2+x_3+x_4=1,\\ 2x_1+4x_2+3x_3+x_4=3,\\ x_1+2x_2+2x_3=2.\end{cases}$`,
          steps: [
            String.raw`写出增广矩阵并消元：<br>$\left(\begin{array}{cccc|c}1&2&1&1&1\\2&4&3&1&3\\1&2&2&0&2\end{array}\right)\xrightarrow[r_3-r_1]{r_2-2r_1}\left(\begin{array}{cccc|c}1&2&1&1&1\\0&0&1&-1&1\\0&0&1&-1&1\end{array}\right)$。`,
            String.raw`$r_3-r_2$ 得零行；再把第 2 行乘 $-1$ 加到第 1 行：$\left(\begin{array}{cccc|c}1&2&0&2&0\\0&0&1&-1&1\\0&0&0&0&0\end{array}\right)$。`,
            String.raw`主元在第 1、3 列，对应 $x_1,x_3$；自由变量是 $x_2,x_4$。由行最简形读出：$x_1=-2x_2-2x_4$，$x_3=1+x_4$。`,
            String.raw`令 $x_2=k_1,\ x_4=k_2$，则 $\boldsymbol{x}=(0,0,1,0)^{\mathrm{T}}+k_1(-2,1,0,0)^{\mathrm{T}}+k_2(-2,0,1,1)^{\mathrm{T}}$，$k_1,k_2\in\R$。`
          ],
          answer: String.raw`$\boldsymbol{x}=(0,0,1,0)^{\mathrm{T}}+k_1(-2,1,0,0)^{\mathrm{T}}+k_2(-2,0,1,1)^{\mathrm{T}}$，$k_1,k_2\in\R$。`,
          tip: '自由变量有 2 个，对应 $2$ 个基础解方向；特解可以令自由变量全为 0 得到。'
        }
      ],
      pitfalls: [
        '把行阶梯形当成行最简形，忘记把主元上方的元素也消成 0。',
        '不知道哪些变量是自由变量，把主元列对应的变量也令成参数。',
        '写通解时把“令自由变量为 $k$”漏掉，或者基础解系个数不等于 $n-r(A)$。'
      ],
      summary: [
        '行阶梯形：看秩、判解的情况；行最简形：直接读通解。',
        '自由变量个数 $=n-r(A)$。',
        String.raw`矩阵行等价 $\iff$ 行最简形相同。`
      ]
    },
    {
      id: 'eq-3', num: '3.3', title: '解的判定与通解结构：基础解系从哪来',
      subtitle: String.raw`秩是判官：比较 $r(A)$ 与 $r(A\mid b)$ 判断有解性；基础解系是齐次方程解空间的“骨架”。`,
      minutes: 17, importance: 3,
      tags: ['解的判定', '基础解系', '通解结构', '齐次方程组', '非齐次方程组'],
      intro: '解线性方程组，最终要回答两个问题：有没有解？如果有，解长什么样？第一个问题用秩判断，第二个问题用“基础解系 + 特解”的结构回答。',
      objectives: [
        '熟记非齐次方程组有解、唯一解、无穷多解的秩判定定理',
        '会求齐次方程组的基础解系和通解，知道基础解系含 $n-r(A)$ 个向量',
        '理解非齐次通解 = 特解 + 齐次通解，并会用它分析解的性质',
        String.raw`知道矩阵方程 $AX=B$ 可以按列拆成多个 $A\boldsymbol{x}=\boldsymbol{b}_j$`
      ],
      content: String.raw`
<h3><span class="h-num">01</span>有解性判定：Rouché–Capelli 定理</h3>
<div class="formula-card">
  <div class="fc-title">非齐次线性方程组 $A\boldsymbol{x}=\boldsymbol{b}$（$A$ 为 $m\times n$，$n$ 个未知数）</div>
  $$\begin{cases}
  r(A)<r(A\mid\boldsymbol{b}) &\iff\ \text{无解};\\
  r(A)=r(A\mid\boldsymbol{b})=n &\iff\ \text{有唯一解};\\
  r(A)=r(A\mid\boldsymbol{b})<n &\iff\ \text{有无穷多解}.
  \end{cases}$$
  <div class="fc-note">注意：有解时一定有 $r(A)=r(A\mid\boldsymbol{b})$，且解唯一与否看这个公共秩是否等于未知数个数 $n$。</div>
</div>
<div class="callout plain"><span class="callout-label">大白话</span>把增广矩阵化行阶梯形后，数一数：左边系数部分的主元个数是 $r(A)$，整个增广矩阵的非零行数是 $r(A\mid b)$。如果右边多出主元（出现 $0=d\ne0$），就无解；如果左右主元数一样，有解；主元个数等于未知数个数，每个未知数都被唯一确定，就是唯一解；否则还有自由变量，就是无穷多解。</div>

<h3><span class="h-num">02</span>齐次方程组 $A\boldsymbol{x}=\boldsymbol{0}$：解空间与基础解系</h3>
<p>齐次方程组永远有零解，所以一定相容。它有非零解 $\iff r(A)<n\iff$ 系数矩阵的列向量组线性相关。</p>
<div class="formula-card">
  <div class="fc-title">基础解系与通解</div>
  $$\text{基础解系所含向量个数}=n-r(A).$$
  <div class="fc-note">基础解系 $\boldsymbol{\xi}_1,\ldots,\boldsymbol{\xi}_{n-r}$ 线性无关，且 $A\boldsymbol{x}=0$ 的任一解都可表示为它们的线性组合；通解为 $\boldsymbol{x}=k_1\boldsymbol{\xi}_1+\cdots+k_{n-r}\boldsymbol{\xi}_{n-r}$，$k_i\in\R$。</div>
</div>
<p><strong>求基础解系的标准步骤：</strong>把系数矩阵 $A$ 化为行最简形 → 确定主元变量和自由变量 → 令自由变量依次取 $(1,0,\ldots,0)$、$(0,1,\ldots,0)$ 等 → 解出主元变量，得到 $n-r(A)$ 个线性无关的解向量。</p>

<h3><span class="h-num">03</span>非齐次方程组：通解 = 特解 + 齐次通解</h3>
<div class="formula-card">
  <div class="fc-title">解的结构</div>
  $$A\boldsymbol{x}=\boldsymbol{b}\text{ 的通解：}\quad \boldsymbol{x}=\boldsymbol{\eta}^*+k_1\boldsymbol{\xi}_1+\cdots+k_{n-r}\boldsymbol{\xi}_{n-r}.$$
  <div class="fc-note">$\boldsymbol{\eta}^*$ 是 $A\boldsymbol{x}=\boldsymbol{b}$ 的一个特解，$\boldsymbol{\xi}_1,\ldots,\boldsymbol{\xi}_{n-r}$ 是对应齐次方程组 $A\boldsymbol{x}=0$ 的基础解系。</div>
</div>
<ul>
  <li>若 $\boldsymbol{\eta}_1,\boldsymbol{\eta}_2$ 都是 $A\boldsymbol{x}=\boldsymbol{b}$ 的解，则 $\boldsymbol{\eta}_1-\boldsymbol{\eta}_2$ 是 $A\boldsymbol{x}=0$ 的解。</li>
  <li>若 $\boldsymbol{\eta}$ 是 $A\boldsymbol{x}=\boldsymbol{b}$ 的解，$\boldsymbol{\xi}$ 是 $A\boldsymbol{x}=0$ 的解，则 $\boldsymbol{\eta}+\boldsymbol{\xi}$ 仍是 $A\boldsymbol{x}=\boldsymbol{b}$ 的解。</li>
  <li>非齐次方程组的解集不是向量空间（不含零向量，对加法不封闭），而是“齐次解空间平移一个特解”得到的仿射集。</li>
</ul>
<div class="lab-slot" data-lab="solution-structure"></div>

<h3><span class="h-num">04</span>矩阵方程 $AX=B$ 的列视角</h3>
<p>把 $B$ 按列分块 $B=(\boldsymbol{b}_1,\ldots,\boldsymbol{b}_s)$，$X=(\boldsymbol{x}_1,\ldots,\boldsymbol{x}_s)$，则 $AX=B$ 等价于 $s$ 个方程组 $A\boldsymbol{x}_j=\boldsymbol{b}_j$ 同时有解，且它们的解拼起来就是 $X$。这就是考研中“矩阵方程按列拆”的核心。</p>

<div class="callout life"><span class="callout-label">生活化案例</span>给你一个“营养配方”矩阵 $A$，想配出目标营养向量 $\boldsymbol{b}$。如果 $A$ 的秩小于增广矩阵的秩，说明目标超出可配范围（无解）；如果秩等于未知数个数，配方唯一；如果秩小、有自由变量，说明有多种配比都能达到同样目标，可以按口味自由调整某些食材——这些自由调整的方向就是齐次解。</div>

<div class="callout exam"><span class="callout-label">考试视角</span>期末必考：求齐次/非齐次方程组的通解、由解的个数反求参数、利用解的结构求含抽象向量方程的通解。考研选择题常考“$A$ 的列向量组线性相关 $\iff Ax=0$ 有非零解”“解的结构与秩”，解答题常把非齐次通解与向量组表示结合。</div>
`,
      recite: [
        { q: String.raw`非齐次方程组 $A\boldsymbol{x}=\boldsymbol{b}$ 有解、唯一解、无穷多解的充要条件分别是什么？`, a: String.raw`有解：$r(A)=r(A\mid\boldsymbol{b})$；唯一解：$r(A)=r(A\mid\boldsymbol{b})=n$；无穷多解：$r(A)=r(A\mid\boldsymbol{b})<n$。` },
        { q: String.raw`齐次方程组 $A\boldsymbol{x}=\boldsymbol{0}$ 有非零解的充要条件是什么？`, a: String.raw`$r(A)<n$（$n$ 为未知数个数），等价于 $A$ 的列向量组线性相关。` },
        { q: '基础解系含几个向量？通解怎么写？', a: String.raw`含 $n-r(A)$ 个线性无关的解向量 $\boldsymbol{\xi}_1,\ldots,\boldsymbol{\xi}_{n-r}$；通解为 $\boldsymbol{x}=k_1\boldsymbol{\xi}_1+\cdots+k_{n-r}\boldsymbol{\xi}_{n-r}$，$k_i\in\R$。` },
        { q: '非齐次方程组通解的结构是什么？', a: String.raw`通解 = 一个特解 $\boldsymbol{\eta}^*$ + 对应齐次方程组的通解。即 $\boldsymbol{x}=\boldsymbol{\eta}^*+k_1\boldsymbol{\xi}_1+\cdots+k_{n-r}\boldsymbol{\xi}_{n-r}$。` },
        { q: '两个非齐次解之差满足什么方程？', a: String.raw`若 $A\boldsymbol{\eta}_1=\boldsymbol{b}$，$A\boldsymbol{\eta}_2=\boldsymbol{b}$，则 $A(\boldsymbol{\eta}_1-\boldsymbol{\eta}_2)=0$，差是对应齐次方程组的解。` }
      ],
      examples: [
        {
          title: '齐次方程组：求基础解系与通解',
          prompt: String.raw`求齐次方程组 $\begin{cases}x_1+x_2-x_3=0,\\ 2x_1+x_2+x_3=0\end{cases}$ 的基础解系与通解。`,
          steps: [
            String.raw`系数矩阵 $A=\begin{pmatrix}1&1&-1\\2&1&1\end{pmatrix}$，$n=3$。`,
            String.raw`化行最简形：$r_2-2r_1$ 得 $(0,-1,3)$；第 2 行乘 $-1$ 得 $(0,1,-3)$；$r_1-r_2$ 得 $(1,0,2)$。所以行最简形为 $\begin{pmatrix}1&0&2\\0&1&-3\end{pmatrix}$。`,
            String.raw`$r(A)=2$，基础解系含 $n-r(A)=3-2=1$ 个向量。主元变量 $x_1,x_2$，自由变量 $x_3$。`,
            String.raw`由行最简形得 $x_1=-2x_3$，$x_2=3x_3$。令自由变量 $x_3=1$，得 $\boldsymbol{\xi}=(-2,3,1)^{\mathrm{T}}$。`,
            String.raw`通解为 $\boldsymbol{x}=k(-2,3,1)^{\mathrm{T}}$，$k\in\R$。`
          ],
          answer: String.raw`基础解系 $\boldsymbol{\xi}=(-2,3,1)^{\mathrm{T}}$；通解 $\boldsymbol{x}=k(-2,3,1)^{\mathrm{T}}$，$k\in\R$。`,
          tip: '自由变量取 1 只是为了得到最简单的整数解；取其他非零数得到的基础解系也是对的。'
        },
        {
          title: '非齐次方程组：特解 + 齐次通解',
          prompt: String.raw`求方程组 $\begin{cases}x_1+x_2+x_3=2,\\ x_1+2x_2+3x_3=4\end{cases}$ 的通解。`,
          steps: [
            String.raw`增广矩阵 $\left(\begin{array}{ccc|c}1&1&1&2\\1&2&3&4\end{array}\right)$，$r_2-r_1$ 得 $\left(\begin{array}{ccc|c}1&1&1&2\\0&1&2&2\end{array}\right)$。`,
            String.raw`继续化行最简形：$r_1-r_2$ 得 $\left(\begin{array}{ccc|c}1&0&-1&0\\0&1&2&2\end{array}\right)$。`,
            String.raw`$r(A)=r(A\mid b)=2<3$，有无穷多解。主元 $x_1,x_2$，自由变量 $x_3$。`,
            String.raw`同解方程：$x_1=x_3$，$x_2=2-2x_3$。令 $x_3=k$，得 $\boldsymbol{x}=(0,2,0)^{\mathrm{T}}+k(1,-2,1)^{\mathrm{T}}$。`,
            String.raw`验证：$(0,2,0)^{\mathrm{T}}$ 满足 $0+2+0=2$、$0+4+0=4$；$(1,-2,1)^{\mathrm{T}}$ 满足 $1-2+1=0$、$1-4+3=0$。`
          ],
          answer: String.raw`$\boldsymbol{x}=(0,2,0)^{\mathrm{T}}+k(1,-2,1)^{\mathrm{T}}$，$k\in\R$。`,
          tip: '先找特解（自由变量取 0），再找齐次基础解系（自由变量取 1），最后拼成“特解 + 齐次通解”最不容易错。'
        }
      ],
      pitfalls: [
        String.raw`判断解唯一时只看 $r(A)=r(A\mid b)$，忘记还要等于未知数个数 $n$。`,
        '把非齐次方程组的两个解直接相加当成解；实际上两个解之差才是齐次解。',
        '基础解系向量个数写成 $r(A)$，应为 $n-r(A)$。'
      ],
      summary: [
        String.raw`有解 $\iff r(A)=r(A\mid b)$；唯一 $\iff$ 公共秩 $=n$。`,
        '齐次：基础解系有 $n-r(A)$ 个向量。',
        '非齐次通解 = 特解 + 齐次通解；矩阵方程可按列拆。'
      ]
    },
    {
      id: 'eq-4', num: '3.4', title: '带参数的方程组：分类讨论不重不漏',
      subtitle: '含参数的方程组，关键是找到“分界点”：行列式为 0 的参数值，或行变换中被迫分类的主元。',
      minutes: 15, importance: 3,
      tags: ['带参数方程组', '分类讨论', '唯一解', '无解', '无穷多解'],
      intro: '带参数的方程组是期末必考大题和考研选择题的常客。它难的不是计算，而是“分类标准”：参数取哪些值时唯一解？哪些值无解？哪些值有无穷多解？这一节给你一套不重不漏的流程。',
      objectives: [
        '掌握“先看行列式定唯一解，再代特殊值判无解/无穷多解”的流程',
        String.raw`会在参数使行列式为 0 时，回代并比较 $r(A)$ 与 $r(A\mid b)$`,
        '理解非方阵或参数在常数项时，要回到行变换中分类',
        '会处理矩阵方程 $AX=B$ 的参数讨论（按列拆或整体看秩）'
      ],
      content: String.raw`
<h3><span class="h-num">01</span>标准流程：先找“分界点”</h3>
<ol class="step-list">
  <li><strong>看未知数个数与方程个数：</strong>若方程个数 = 未知数个数（方阵情形），先算系数行列式 $|A|$。</li>
  <li><strong>唯一解：</strong>$|A|\ne0$ 时，由 Cramer 法则或逆矩阵，方程组有唯一解。</li>
  <li><strong>找特殊值：</strong>令 $|A|=0$，解出参数的一个或几个值，这些是可能无解或无穷多解的分界点。</li>
  <li><strong>逐个代回：</strong>把每个特殊值代入增广矩阵，化行阶梯形，比较 $r(A)$ 与 $r(A\mid b)$：前者大则无解，相等且小于 $n$ 则无穷多解。</li>
  <li><strong>写通解：</strong>在无穷多解的情形，化行最简形，找自由变量，写出“特解 + 齐次通解”。</li>
</ol>
<div class="callout plain"><span class="callout-label">大白话</span>大部分时候（99% 的参数值），方程组有唯一解；只有少数的“特殊参数值”会让 $|A|=0$，此时矩阵被压扁，才可能出现无解或无穷多解。所以先抓“分界点”，再逐个审问，就不会漏情况。</div>

<h3><span class="h-num">02</span>为什么 $|A|=0$ 后要代回？</h3>
<p>因为 $|A|=0$ 只说明“不是唯一解”，还要区分无解和无穷多解：</p>
<div class="formula-card">
  $$\begin{cases}
  r(A)<r(A\mid\boldsymbol{b}) &\Rightarrow \text{无解};\\
  r(A)=r(A\mid\boldsymbol{b})<n &\Rightarrow \text{无穷多解}.
  \end{cases}$$
  <div class="fc-note">代入后通常只做具体数字的行变换，比带着参数讨论轻松得多。</div>
</div>

<h3><span class="h-num">03</span>参数在行变换中：什么时候不能直接除？</h3>
<p>如果未知数个数不等于方程个数，或者参数出现在常数项/行列式不容易写出的非方阵情形，就需要直接对增广矩阵做行变换。此时：</p>
<ul>
  <li>把含参数的主元尽量放在后面；</li>
  <li>若某个主元含参数（如 $a-1$），不能直接除以它，要分 $a-1=0$ 与 $a-1\ne0$ 讨论；</li>
  <li>也可以先交换行，把不含参数且非零的 $1$ 换到主元位置，减少分类。</li>
</ul>

<h3><span class="h-num">04</span>矩阵方程 $AX=B$ 的参数讨论</h3>
<p>$AX=B$ 有解 $\iff$ 对 $B$ 的每一列 $\boldsymbol{b}_j$，$A\boldsymbol{x}_j=\boldsymbol{b}_j$ 都有解；等价于 $r(A)=r(A\mid B)$（把 $B$ 的所有列都拼到右边）。若 $A$ 是方阵且 $|A|\ne0$，则对任意 $B$ 都有唯一解 $X=A^{-1}B$；若 $|A|=0$，则代入具体参数比较 $r(A)$ 与 $r(A\mid B)$：相等则有无穷多解（每个自由变量可任取），不相等则无解。</p>
<div class="lab-slot" data-lab="gauss-elim"></div>

<div class="callout warn"><span class="callout-label">易错提醒</span>① 只解出 $|A|=0$ 的参数值，却忘记分别代回判断是“无解”还是“无穷多解”。② 在含参数的行变换中，直接除以可能为 0 的式子，导致丢情况。③ 有无穷多解时，通解里的 $k$ 要说明“为任意常数”。</div>

<div class="callout life"><span class="callout-label">生活化案例</span>调音台有三个旋钮控制三个频段。大多数旋钮位置组合能唯一调出目标音效；但在某些“共振位置”（行列式为 0），要么目标音效根本调不出来（无解），要么有很多种旋钮组合都能得到同样的音效（无穷多解）。研究这些特殊位置，就是带参数讨论。</div>

<div class="callout exam"><span class="callout-label">考试视角</span>期末必考一道 10 分左右的带参数方程组大题，设问固定：“$λ$ 为何值时有唯一解、无解、无穷多解？无穷多解时求通解。”考研中常以小题考矩阵方程 $AX=B$ 的相容性（按列拆分），或与秩、向量组线性表示结合。写大题时，分类的每一种情况都要有明确结论和理由。</div>
`,
      recite: [
        { q: '方阵情形下，带参数方程组分类讨论的第一步是什么？', a: String.raw`计算系数行列式 $|A|$。$|A|\ne0$ 时唯一解；令 $|A|=0$ 找出特殊参数值，再逐个代回讨论。` },
        { q: '为什么 $|A|=0$ 时还要代回增广矩阵？', a: String.raw`因为 $|A|=0$ 只说明不是唯一解，还要通过比较 $r(A)$ 与 $r(A\mid b)$ 区分无解和无穷多解。` },
        { q: '含参数的行变换中，什么时候需要分类讨论？', a: String.raw`当需要除以含参数的式子（作为主元或除数），而它可能为 0 时；要对它是否为 0 分类。` },
        { q: '矩阵方程 $AX=B$ 有解的充要条件是什么？', a: String.raw`$r(A)=r(A\mid B)$，等价于对 $B$ 的每一列 $\boldsymbol{b}_j$，$A\boldsymbol{x}=\boldsymbol{b}_j$ 都有解。` }
      ],
      examples: [
        {
          title: '经典三情形：唯一、无解、无穷多解',
          prompt: String.raw`讨论方程组 $\begin{cases}(1+\lambda)x_1+x_2+x_3=0,\\ x_1+(1+\lambda)x_2+x_3=3,\\ x_1+x_2+(1+\lambda)x_3=\lambda\end{cases}$ 的解，并在有无穷多解时求通解。`,
          steps: [
            String.raw`系数矩阵 $A=\begin{pmatrix}1+\lambda&1&1\\1&1+\lambda&1\\1&1&1+\lambda\end{pmatrix}$。每行元素之和都是 $\lambda+3$，把第 2、3 列加到第 1 列，可算得 $|A|=\lambda^2(\lambda+3)$。`,
            String.raw`当 $\lambda\ne0$ 且 $\lambda\ne-3$ 时，$|A|\ne0$，方程组有唯一解。`,
            String.raw`当 $\lambda=0$ 时，三个方程左边都是 $x_1+x_2+x_3$，但右边分别为 $0,3,0$，矛盾，无解。`,
            String.raw`当 $\lambda=-3$ 时，增广矩阵为 $\left(\begin{array}{ccc|c}-2&1&1&0\\1&-2&1&3\\1&1&-2&-3\end{array}\right)$，行变换化为 $\left(\begin{array}{ccc|c}1&0&-1&-1\\0&1&-1&-2\\0&0&0&0\end{array}\right)$。`,
            String.raw`$r(A)=r(A\mid b)=2<3$，有无穷多解。同解方程：$x_1=-1+x_3$，$x_2=-2+x_3$。`,
            String.raw`令 $x_3=k$，通解 $\boldsymbol{x}=(-1,-2,0)^{\mathrm{T}}+k(1,1,1)^{\mathrm{T}}$，$k\in\R$。`
          ],
          answer: String.raw`$\lambda\ne0,-3$ 时唯一解；$\lambda=0$ 时无解；$\lambda=-3$ 时无穷多解，通解 $\boldsymbol{x}=(-1,-2,0)^{\mathrm{T}}+k(1,1,1)^{\mathrm{T}}$，$k\in\R$。`,
          tip: '系数矩阵是“对角元相同、其余相同”的结构时，行和相等，先提公因子算行列式最快。'
        }
      ],
      pitfalls: [
        '把 $|A|=0$ 的参数值都当成“无穷多解”，没有区分无解。',
        '漏掉“唯一解”的情况，直接开始解某个特殊值。',
        '通解中漏写任意常数，或把自由变量取成固定值。'
      ],
      summary: [
        '先算 $|A|$：非零唯一解；为零找分界点。',
        String.raw`特殊值逐一代回，比较 $r(A)$ 与 $r(A\mid b)$。`,
        '无穷多解时化行最简形，写“特解 + 齐次通解”。'
      ]
    }
  ]
});
