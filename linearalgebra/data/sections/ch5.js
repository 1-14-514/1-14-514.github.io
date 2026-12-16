LA.addChapter({
  id: 'ch5', num: '第5章', title: '特征值与相似对角化', en: 'Eigenvalues & Diagonalization', color: '#a15a3b',
  subtitle: '抓住矩阵变换的不变量。',
  topics: ['特征值与特征向量', '相似矩阵', '相似对角化', '实对称矩阵', '正交对角化'],
  intro: '矩阵乘向量通常会同时改变长度和方向，但总有一些特殊方向只被“拉伸”而不旋转——这就是特征向量，拉伸倍数是特征值。找到它们，矩阵的幂、微分方程和二次型都会变得简单。',
  sections: [
    {
      id: 'eig-1', num: '5.1', title: '特征值与特征向量：矩阵只做“伸缩”的方向',
      subtitle: String.raw`解方程 $A\boldsymbol{x}=\lambda\boldsymbol{x}$：特征值由特征多项式求，特征向量由齐次方程组求。`,
      minutes: 16, importance: 3,
      tags: ['特征值', '特征向量', '特征多项式', '迹', '行列式'],
      intro: String.raw`对 $n$ 阶方阵 $A$，如果存在数 $\lambda$ 和非零向量 $\boldsymbol{x}$ 使 $A\boldsymbol{x}=\lambda\boldsymbol{x}$，就称 $\lambda$ 是特征值，$\boldsymbol{x}$ 是对应的特征向量。几何上，$A$ 把 $\boldsymbol{x}$ 压到同一条直线上，只改变长度（$\lambda>0$ 同向，$\lambda<0$ 反向，$\lambda=0$ 压成零）。`,
      objectives: [
        '理解特征值与特征向量的定义，特征向量必须非零',
        String.raw`会解特征方程 $|\lambda E-A|=0$ 求特征值，再解 $(\lambda E-A)\boldsymbol{x}=0$ 求特征向量`,
        String.raw`记住 $\sum\lambda_i=\operatorname{tr}A$、$\prod\lambda_i=|A|$`,
        '会利用特征值求 $f(A)$、$A^{-1}$、$A^*$ 的特征值与行列式'
      ],
      content: String.raw`
<p class="lead"><strong>特征值与特征向量是“成对出现”的：</strong>$\lambda$ 是特征值，$\boldsymbol{x}$ 是对应特征向量，满足 $A\boldsymbol{x}=\lambda\boldsymbol{x}$，且 $\boldsymbol{x}\ne\boldsymbol{0}$。注意 $\boldsymbol{x}=\boldsymbol{0}$ 永远满足等式，但定义里规定特征向量<strong>必须非零</strong>。</p>
<div class="callout plain"><span class="callout-label">大白话</span>把矩阵 $A$ 看成一台“搅拌机”：大多数向量塞进去，出来时方向会被拧歪；但有几个特殊方向，进去和出来始终在同一条直线上，只是长度被拉长或压短，有时还会反向。这些“方向不变”的向量就是特征向量，拉伸的倍率就是特征值。</div>

<h3><span class="h-num">01</span>怎么求：两步走</h3>
<div class="formula-card">
  <div class="fc-title">第一步：求特征值</div>
  $$A\boldsymbol{x}=\lambda\boldsymbol{x}\iff(\lambda E-A)\boldsymbol{x}=\boldsymbol{0}\text{ 有非零解}
  \iff|\lambda E-A|=0.$$
  <div class="fc-note">$|\lambda E-A|$（或 $|A-\lambda E|$）是关于 $\lambda$ 的 $n$ 次多项式，叫<span class="term">特征多项式</span>，它的根就是特征值。解 $|\lambda E-A|=0$ 时，优先用行和相等、提公因式，不要盲目展开。</div>
</div>
<div class="formula-card">
  <div class="fc-title">第二步：求特征向量</div>
  $$\text{对每个特征值 }\lambda_i,\quad \text{解齐次方程组 }(\lambda_i E-A)\boldsymbol{x}=\boldsymbol{0}.$$
  <div class="fc-note">它的基础解系就是属于 $\lambda_i$ 的线性无关特征向量；通解 $k_1\boldsymbol{\xi}_1+\cdots+k_s\boldsymbol{\xi}_s$（$k_i$ 不全为 0）就是全部特征向量。</div>
</div>
<div class="lab-slot" data-lab="eigen-lab"></div>

<h3><span class="h-num">02</span>特征值的常用性质</h3>
<div class="formula-card">
  <div class="fc-title">必须记牢</div>
  $$\begin{aligned}
  &\lambda_1+\lambda_2+\cdots+\lambda_n=\operatorname{tr}(A)=a_{11}+a_{22}+\cdots+a_{nn};\\
  &\lambda_1\lambda_2\cdots\lambda_n=|A|;\\
  &A\text{ 可逆}\iff A\text{ 的特征值全不为 }0;\\
  &A^{-1}\text{ 的特征值为 }\lambda_i^{-1},\quad A^*\text{ 的特征值为 }\frac{|A|}{\lambda_i},\quad f(A)\text{ 的特征值为 }f(\lambda_i);\\
  &A^k\text{ 的特征值为 }\lambda_i^k,\quad A^{\mathrm{T}}\text{ 与 }A\text{ 有相同的特征值}.
  \end{aligned}$$
  <div class="fc-note">$f(A)$ 的特征值公式要求 $\boldsymbol{x}$ 是 $A$ 的特征向量：若 $A\boldsymbol{x}=\lambda\boldsymbol{x}$，则 $A^2\boldsymbol{x}=\lambda A\boldsymbol{x}=\lambda^2\boldsymbol{x}$，依此类推。</div>
</div>
<div class="callout warn"><span class="callout-label">易错提醒</span>① 特征向量不能是零向量，但特征值可以是 0。② 不同特征值对应的特征向量线性无关，但对普通矩阵不一定正交（实对称矩阵才一定正交）。③ $|A|$ 是全部特征值的乘积，$|A^*|$ 不是 $|A|\cdot\prod\lambda_i^{-1}$ 的简单重复，记住 $|A^*|=|A|^{n-1}$。</div>

<div class="callout life"><span class="callout-label">生活化案例</span>把一个弹簧振子系统或一座桥的振动分解成若干个“基本模态”，每个模态都有自己的振动频率；矩阵的特征向量就是这些模态的形状，特征值对应频率的平方。工程师计算特征值，是为了避免外力频率接近特征频率而引发共振。</div>

<div class="callout exam"><span class="callout-label">考试视角</span>期末必考：求具体 2、3 阶矩阵的特征值与特征向量；由特征值求行列式、迹、$A^*$ 的特征值、$f(A)$ 的行列式。考研中，特征值常与相似、二次型、矩阵方程、秩结合：例如“$A$ 有特征值 $1,2,3$，求 $|A^2-3A+4E|$”。</div>
`,
      recite: [
        { q: '特征值与特征向量的定义是什么？特征向量可以是零向量吗？', a: String.raw`对 $n$ 阶方阵 $A$，若存在数 $\lambda$ 和非零向量 $\boldsymbol{x}$ 使 $A\boldsymbol{x}=\lambda\boldsymbol{x}$，则称 $\lambda$ 为特征值，$\boldsymbol{x}$ 为对应特征向量。特征向量必须非零。` },
        { q: '求特征值和特征向量的两步是什么？', a: String.raw`先解特征方程 $|\lambda E-A|=0$ 得特征值 $\lambda_i$；再对每个 $\lambda_i$ 解齐次方程组 $(\lambda_i E-A)\boldsymbol{x}=\boldsymbol{0}$，其基础解系就是线性无关的特征向量。` },
        { q: '特征值之和、特征值之积分别等于矩阵的什么？', a: String.raw`特征值之和等于迹 $\operatorname{tr}(A)$（主对角线元素之和）；特征值之积等于行列式 $|A|$。` },
        { q: String.raw`若 $\lambda$ 是 $A$ 的特征值，$A^{-1}$、$A^*$、$f(A)$ 的特征值分别是什么？`, a: String.raw`$A^{-1}$ 对应 $\lambda^{-1}$（$\lambda\ne0$）；$A^*$ 对应 $\dfrac{|A|}{\lambda}$；$f(A)$ 对应 $f(\lambda)$。` },
        { q: '不同特征值对应的特征向量一定正交吗？', a: String.raw`不一定。一般矩阵只能保证不同特征值对应的特征向量线性无关；实对称矩阵的不同特征值对应的特征向量才一定正交。` }
      ],
      examples: [
        {
          title: '求二阶矩阵的特征值与特征向量',
          prompt: String.raw`求 $A=\begin{pmatrix}1&2\\4&3\end{pmatrix}$ 的特征值与特征向量。`,
          steps: [
            String.raw`特征多项式：$|\lambda E-A|=\begin{vmatrix}\lambda-1&-2\\-4&\lambda-3\end{vmatrix}=(\lambda-1)(\lambda-3)-8=\lambda^2-4\lambda-5=(\lambda-5)(\lambda+1)$。`,
            String.raw`令 $|\lambda E-A|=0$，得 $\lambda_1=5,\ \lambda_2=-1$。检验：$5+(-1)=4=\operatorname{tr}A$，$5\times(-1)=-5=|A|=3-8=-5$。`,
            String.raw`对 $\lambda_1=5$：$(\lambda_1 E-A)=\begin{pmatrix}4&-2\\-4&2\end{pmatrix}\to\begin{pmatrix}1&-\frac12\\0&0\end{pmatrix}$，即 $x_1=\frac12x_2$。取 $x_2=2$，得特征向量 $\boldsymbol{\xi}_1=(1,2)^{\mathrm{T}}$。`,
            String.raw`对 $\lambda_2=-1$：$(\lambda_2 E-A)=\begin{pmatrix}-2&-2\\-4&-4\end{pmatrix}\to\begin{pmatrix}1&1\\0&0\end{pmatrix}$，即 $x_1=-x_2$。取 $x_2=-1$，得特征向量 $\boldsymbol{\xi}_2=(1,-1)^{\mathrm{T}}$。`,
            String.raw`所以属于 5 的全部特征向量为 $k_1(1,2)^{\mathrm{T}}$（$k_1\ne0$）；属于 $-1$ 的为 $k_2(1,-1)^{\mathrm{T}}$（$k_2\ne0$）。`
          ],
          answer: String.raw`$\lambda_1=5$，特征向量 $k_1(1,2)^{\mathrm{T}}$；$\lambda_2=-1$，特征向量 $k_2(1,-1)^{\mathrm{T}}$（$k_1,k_2\ne0$）。`,
          tip: '解出特征值后，用“和 = 迹、积 = 行列式”快速验算；求特征向量时齐次方程组的基础解系里取最简单的非零整数向量。'
        },
        {
          title: '用特征值求抽象行列式',
          prompt: String.raw`设 3 阶矩阵 $A$ 的特征值为 $1,2,3$，求 $|A^2-3A+4E|$。`,
          steps: [
            String.raw`若 $A\boldsymbol{x}=\lambda\boldsymbol{x}$，则 $(A^2-3A+4E)\boldsymbol{x}=(\lambda^2-3\lambda+4)\boldsymbol{x}$。`,
            String.raw`分别代入 $\lambda=1,2,3$：$1-3+4=2$；$4-6+4=2$；$9-9+4=4$。`,
            String.raw`所以 $A^2-3A+4E$ 的特征值为 $2,2,4$，其行列式等于特征值之积 $2\times2\times4=16$。`
          ],
          answer: String.raw`$|A^2-3A+4E|=16$。`,
          tip: '这类题不需要知道 $A$ 长什么样：多项式矩阵的特征值就是对原特征值做同样的多项式运算。'
        }
      ],
      pitfalls: [
        String.raw`把特征向量写成零向量，或漏掉“$k\ne0$”的说明。`,
        String.raw`把 $|\lambda E-A|$ 和 $|A-\lambda E|$ 的符号弄混（两者相差 $(-1)^n$，根相同，但中间展开容易错）。`,
        String.raw`认为 $A^*$ 的特征值也是 $\lambda_i^*$ 之类；正确是 $|A|/\lambda_i$。`,
        '忘记“不同特征值的特征向量线性无关”只对一般矩阵成立，正交性需要实对称。'
      ],
      summary: [
        String.raw`求特征值：解 $|\lambda E-A|=0$；求特征向量：解 $(\lambda E-A)x=0$。`,
        '和 = 迹，积 = 行列式；$f(A),A^{-1},A^*$ 的特征值随之变换。',
        String.raw`可逆 $\iff$ 没有零特征值。`
      ]
    },
    {
      id: 'eig-2', num: '5.2', title: '相似矩阵与相似对角化',
      subtitle: '相似是“换一组基看同一个变换”；能对角化，就是能找到一组由特征向量组成的基，使矩阵变成对角阵。',
      minutes: 17, importance: 3,
      tags: ['相似矩阵', '相似对角化', '对角化条件', '可对角化', '矩阵的幂'],
      intro: '如果 $A$ 和 $B$ 满足 $B=P^{-1}AP$，就称它们相似。相似矩阵有相同的特征值、行列式、迹和秩；而如果 $B$ 是对角矩阵，$A$ 的幂、多项式就会变得极其好算。并不是所有矩阵都能对角化，关键看有没有足够多的线性无关特征向量。',
      objectives: [
        '记住相似的必要条件与不变量：特征值、迹、行列式、秩、特征多项式',
        '掌握 $n$ 阶矩阵可对角化的充要条件：有 $n$ 个线性无关的特征向量',
        '会用“每个特征值的几何重数 = 代数重数”判断可否对角化；$n$ 个互异特征值一定可对角化',
        String.raw`会求可逆矩阵 $P$ 使 $P^{-1}AP=\Lambda$，并会用 $A^n=P\Lambda^nP^{-1}$ 求高次幂`
      ],
      content: String.raw`
<div class="callout plain"><span class="callout-label">大白话</span>相似就是“同一个变换，换了一套坐标系来描述”：$B=P^{-1}AP$。所以特征值、迹、行列式、秩这些“变换本身的性质”都不变；如果换到一组全由特征向量组成的坐标系，矩阵就变成对角阵，$A^n$ 也只要把对角线上的特征值各自乘方。</div>

<h3><span class="h-num">01</span>相似的定义与不变量</h3>
<div class="formula-card">
  <div class="fc-title">相似矩阵</div>
  $$\text{若存在可逆矩阵 }P,\ \text{使 }P^{-1}AP=B,\ \text{则称 }A\text{ 与 }B\text{ 相似，记作 }A\sim B.$$
  <div class="fc-note">相似矩阵有相同的特征多项式、特征值（含重数）、迹、行列式、秩；且 $A^k\sim B^k$，$f(A)\sim f(B)$，$A^{-1}\sim B^{-1}$（可逆时），$A^*\sim B^*$。</div>
</div>
<p>注意：特征值相同、迹相同、行列式相同、秩相同都只是相似的必要条件，不是充分条件（例如 $\begin{pmatrix}1&0\\0&1\end{pmatrix}$ 与 $\begin{pmatrix}1&1\\0&1\end{pmatrix}$ 特征值相同但不相似，后者不可对角化）。</p>

<h3><span class="h-num">02</span>什么时候可以对角化？</h3>
<div class="formula-card">
  <div class="fc-title">相似对角化的充要条件</div>
  $$A\text{ 可对角化}\iff A\text{ 有 }n\text{ 个线性无关的特征向量}
  \iff\forall\lambda_i,\ n-r(A-\lambda_i E)=m_i,$$
  <div class="fc-note">$m_i$ 是特征值 $\lambda_i$ 的代数重数（特征多项式中根的重数），$n-r(A-\lambda_i E)$ 是几何重数（属于 $\lambda_i$ 的线性无关特征向量个数）。几何重数总不超过代数重数，要相等才可对角化。</div>
</div>
<div class="formula-card">
  $$\begin{aligned}
  &\text{充分条件：}A\text{ 有 }n\text{ 个互不相同的特征值}\ \Longrightarrow\ A\text{ 可对角化};\\
  &\text{实对称矩阵一定可对角化（而且可以用正交矩阵对角化，下一节学）}.
  \end{aligned}$$
  <div class="fc-note">有重根不一定不能对角化：只要重根对应的线性无关特征向量个数等于重数，仍可对角化（如实对称矩阵；或单位矩阵）。</div>
</div>
<div class="lab-slot" data-lab="eigen-lab"></div>

<h3><span class="h-num">03</span>对角化的操作步骤</h3>
<ol class="step-list">
  <li>求特征值 $\lambda_1,\ldots,\lambda_n$（含重数）。</li>
  <li>对每个特征值 $\lambda_i$，求 $(A-\lambda_i E)\boldsymbol{x}=\boldsymbol{0}$ 的基础解系，得到属于它的线性无关特征向量。</li>
  <li>若所有特征值对应的特征向量总数 $=n$，把它们按列拼成 $P$，对应特征值按相同顺序排成对角阵 $\Lambda$，则 $P^{-1}AP=\Lambda$。</li>
  <li>若总数 $<n$，则 $A$ 不可对角化。</li>
</ol>
<p>求高次幂：若 $P^{-1}AP=\Lambda=\operatorname{diag}(\lambda_1,\ldots,\lambda_n)$，则 $A=P\Lambda P^{-1}$，从而 $A^k=P\Lambda^kP^{-1}=P\operatorname{diag}(\lambda_1^k,\ldots,\lambda_n^k)P^{-1}$。</p>
<div class="callout warn"><span class="callout-label">易错提醒</span>$P$ 中特征向量的排列顺序必须与 $\Lambda$ 中对角元的顺序一一对应。另外，可对角化只要求 $P$ 可逆，不要求 $P$ 正交；只有实对称矩阵才能保证用正交矩阵对角化。</div>

<div class="callout life"><span class="callout-label">生活化案例</span>一个种群每年按矩阵 $A$ 在“幼年、成年、老年”三个年龄段之间转移。直接算 $A^{10}$ 很麻烦，但如果把种群分解到三个特征方向（特征向量）上，每个方向每年只按对应特征值倍率变化，$A^{10}$ 就是把每个倍率乘 10 次方。对角化就是“把互相纠缠的变化拆成互不干扰的独立方向”。</div>

<div class="callout exam"><span class="callout-label">考试视角</span>期末必考：判断矩阵能否对角化；求可逆矩阵 $P$ 与对角阵 $\Lambda$；用对角化求 $A^n$；已知相似求参数。考研常考：由特征值/特征向量反求矩阵或参数；判断“$A$ 可对角化”的充分必要条件（如“特征值互异”“实对称”）；结合 $A^2=A$ 等矩阵方程讨论对角化。</div>
`,
      recite: [
        { q: '两个矩阵相似的定义是什么？相似矩阵有哪些不变量？', a: String.raw`若存在可逆矩阵 $P$ 使 $P^{-1}AP=B$，则 $A\sim B$。相似矩阵有相同的特征多项式、特征值、迹、行列式、秩。` },
        { q: '$n$ 阶矩阵可对角化的充要条件是什么？', a: String.raw`$A$ 有 $n$ 个线性无关的特征向量；等价地，每个特征值 $\lambda_i$ 的几何重数 $n-r(A-\lambda_i E)$ 等于其代数重数 $m_i$。` },
        { q: '什么样的矩阵一定可以对角化？', a: String.raw`有 $n$ 个互不相同特征值的 $n$ 阶矩阵；实对称矩阵（而且可用正交矩阵对角化）。` },
        { q: String.raw`如何求可逆矩阵 $P$ 使 $P^{-1}AP=\Lambda$？`, a: String.raw`求出所有特征值对应的线性无关特征向量，按列拼成 $P$；把对应特征值按相同顺序排成对角阵 $\Lambda$，则 $P^{-1}AP=\Lambda$。` },
        { q: String.raw`已知 $P^{-1}AP=\Lambda$，如何求 $A^n$？`, a: String.raw`$A=P\Lambda P^{-1}$，所以 $A^n=P\Lambda^n P^{-1}$，其中 $\Lambda^n=\operatorname{diag}(\lambda_1^n,\ldots,\lambda_n^n)$。` }
      ],
      examples: [
        {
          title: '三个互异特征值：直接对角化',
          prompt: String.raw`设 $A=\begin{pmatrix}1&0&0\\0&2&1\\0&0&3\end{pmatrix}$，求可逆矩阵 $P$ 使 $P^{-1}AP$ 为对角阵，并求 $A^n$。`,
          steps: [
            String.raw`A 是上三角矩阵，特征值为对角线元素 $\lambda_1=1,\lambda_2=2,\lambda_3=3$。`,
            String.raw`$\lambda=1$：$(A-E)\boldsymbol{x}=0$ 即 $(0,0,0;0,1,1;0,0,2)\to x_2=-x_3,\ x_3=0$，取 $\boldsymbol{\xi}_1=(1,0,0)^{\mathrm{T}}$。`,
            String.raw`$\lambda=2$：$A-2E=\begin{pmatrix}-1&0&0\\0&0&1\\0&0&1\end{pmatrix}$，行最简形为 $\begin{pmatrix}1&0&0\\0&0&1\\0&0&0\end{pmatrix}$，所以 $x_1=0,\ x_3=0$，$x_2$ 自由，取 $\boldsymbol{\xi}_2=(0,1,0)^{\mathrm{T}}$。`,
            String.raw`$\lambda=3$：$(A-3E)=\begin{pmatrix}-2&0&0\\0&-1&1\\0&0&0\end{pmatrix}\to x_1=0,x_2=x_3$，取 $\boldsymbol{\xi}_3=(0,1,1)^{\mathrm{T}}$。`,
            String.raw`令 $P=(\boldsymbol{\xi}_1,\boldsymbol{\xi}_2,\boldsymbol{\xi}_3)=\begin{pmatrix}1&0&0\\0&1&1\\0&0&1\end{pmatrix}$，则 $P^{-1}AP=\Lambda=\operatorname{diag}(1,2,3)$。`,
            String.raw`求 $P^{-1}$：$P$ 是上三角且对角元为 1，$P^{-1}=\begin{pmatrix}1&0&0\\0&1&-1\\0&0&1\end{pmatrix}$。所以 $A^n=P\operatorname{diag}(1,2^n,3^n)P^{-1}$。`,
            String.raw`计算得 $A^n=\begin{pmatrix}1&0&0\\0&2^n&3^n-2^n\\0&0&3^n\end{pmatrix}$。`
          ],
          answer: String.raw`$P=\begin{pmatrix}1&0&0\\0&1&1\\0&0&1\end{pmatrix}$，$\Lambda=\operatorname{diag}(1,2,3)$，$A^n=\begin{pmatrix}1&0&0\\0&2^n&3^n-2^n\\0&0&3^n\end{pmatrix}$。`,
          tip: String.raw`对角化求高次幂时，先算 $P^{-1}$，再按 $P\Lambda^nP^{-1}$ 的顺序乘；特征值排列顺序不同，$P$ 的列和 $\Lambda$ 的对角元要同步调整。`
        },
        {
          title: '有重根能否对角化？看特征向量个数',
          prompt: String.raw`判断 $A=\begin{pmatrix}3&1&0\\0&3&1\\0&0&3\end{pmatrix}$ 能否对角化。`,
          steps: [
            String.raw`$A$ 是上三角，特征值为 $\lambda=3$（三重）。`,
            String.raw`解 $(A-3E)\boldsymbol{x}=0$：$A-3E=\begin{pmatrix}0&1&0\\0&0&1\\0&0&0\end{pmatrix}$，得 $x_2=0,\ x_3=0$，$x_1$ 自由。`,
            String.raw`只有 1 个线性无关的特征向量 $\boldsymbol{\xi}=(1,0,0)^{\mathrm{T}}$（几何重数 1），小于代数重数 3。`,
            String.raw`因此 $A$ 没有 3 个线性无关的特征向量，不能对角化。`
          ],
          answer: String.raw`不能对角化。`,
          tip: String.raw`有重根不可怕，可怕的是“重根对应的特征向量不够多”。判断时一定要求 $n-r(A-\lambda E)$ 是否等于重数。`
        }
      ],
      pitfalls: [
        '认为“特征值相同就相似”或“迹、行列式相同就相似”；这些都只是必要条件。',
        '认为“有重根就不能对角化”；应检查几何重数是否等于代数重数。',
        String.raw`把 $P$ 的列顺序和 $\Lambda$ 对角元顺序弄乱；$P$ 的第 $i$ 列必须对应 $\Lambda$ 的第 $i$ 个对角元。`
      ],
      summary: [
        '相似：$P^{-1}AP=B$；保持特征值、迹、行列式、秩。',
        String.raw`可对角化 $\iff$ 有 $n$ 个线性无关特征向量 $\iff$ 每个特征值几何重数 = 代数重数。`,
        String.raw`$P^{-1}AP=\Lambda\Rightarrow A^n=P\Lambda^nP^{-1}$。`
      ]
    },
    {
      id: 'eig-3', num: '5.3', title: '实对称矩阵：一定能正交对角化',
      subtitle: '实对称矩阵的特征值全是实数，不同特征值的特征向量自动正交；重根特征值内部做一次施密特正交化，再单位化，就得到正交矩阵 $Q$。',
      minutes: 16, importance: 3,
      tags: ['实对称矩阵', '正交对角化', '正交矩阵', '谱分解', '特征向量正交'],
      intro: String.raw`实对称矩阵是线性代数里最“乖”的矩阵：它一定可以正交对角化。也就是说，存在正交矩阵 $Q$，使 $Q^{\mathrm{T}}AQ=Q^{-1}AQ=\Lambda$。这比普通相似对角化更强，也是下一章“用正交变换化二次型为标准形”的直接依据。`,
      objectives: [
        '记住实对称矩阵的三个核心性质：特征值为实数、不同特征值的特征向量正交、一定正交对角化',
        '掌握正交对角化的完整步骤：求特征值 → 求特征向量 → 重根内部正交化 → 全部单位化 → 按列拼成 $Q$',
        String.raw`会写出 $Q^{\mathrm{T}}AQ=\Lambda$，并知道 $Q$ 的列顺序与 $\Lambda$ 对应`,
        String.raw`了解谱分解 $A=\lambda_1\boldsymbol{q}_1\boldsymbol{q}_1^{\mathrm{T}}+\cdots+\lambda_n\boldsymbol{q}_n\boldsymbol{q}_n^{\mathrm{T}}$，会用来说明 $A^n$ 的结构`
      ],
      content: String.raw`
<h3><span class="h-num">01</span>实对称矩阵的三大性质</h3>
<div class="formula-card">
  <div class="fc-title">实对称矩阵 $A^{\mathrm{T}}=A$</div>
  $$\begin{aligned}
  &(1)\ A\text{ 的特征值全是实数，特征向量可取为实向量};\\
  &(2)\ \text{属于不同特征值的特征向量一定正交};\\
  &(3)\ A\text{ 一定可以正交对角化：存在正交矩阵 }Q,\ Q^{\mathrm{T}}AQ=Q^{-1}AQ=\Lambda.
  \end{aligned}$$
  <div class="fc-note">第 (2) 条只对不同特征值自动成立；同一个重特征值内部取出的多个特征向量不一定正交，需要自己做施密特正交化。</div>
</div>
<div class="callout plain"><span class="callout-label">大白话</span>普通矩阵像“斜着拉”的变换，特征方向可能歪斜；实对称矩阵像“沿着一组互相垂直的轴拉伸”的变换，这些轴（特征向量）天然两两垂直。只要把它们分别调成单位长度，就得到一组标准正交基，拼成的矩阵 $Q$ 就是正交矩阵。</div>

<h3><span class="h-num">02</span>正交对角化的标准步骤</h3>
<ol class="step-list">
  <li>解 $|\lambda E-A|=0$，求出所有特征值（实对称矩阵的根全是实数）。</li>
  <li>对每个特征值 $\lambda_i$，解 $(\lambda_i E-A)\boldsymbol{x}=\boldsymbol{0}$，求基础解系。</li>
  <li>若某个特征值是重根，它对应多个特征向量：在<strong>该特征值的特征子空间内部</strong>做施密特正交化（不同特征值的特征向量已经自动正交，不用再管）。</li>
  <li>把所有特征向量单位化（除以自己的长度）。</li>
  <li>按特征值顺序把单位特征向量按列拼成 $Q$，则 $Q^{\mathrm{T}}AQ=Q^{-1}AQ=\Lambda$，$\Lambda$ 的对角元顺序与 $Q$ 的列一一对应。</li>
</ol>
<div class="lab-slot" data-lab="eigen-lab"></div>

<h3><span class="h-num">03</span>谱分解与 $A^n$</h3>
<p>设 $Q=(\boldsymbol{q}_1,\ldots,\boldsymbol{q}_n)$ 为正交矩阵，$Q^{\mathrm{T}}AQ=\Lambda=\operatorname{diag}(\lambda_1,\ldots,\lambda_n)$，则 $A=Q\Lambda Q^{\mathrm{T}}$，展开得</p>
<div class="formula-card">
  $$A=\lambda_1\boldsymbol{q}_1\boldsymbol{q}_1^{\mathrm{T}}+\lambda_2\boldsymbol{q}_2\boldsymbol{q}_2^{\mathrm{T}}+\cdots+\lambda_n\boldsymbol{q}_n\boldsymbol{q}_n^{\mathrm{T}},
  \qquad A^k=\lambda_1^k\boldsymbol{q}_1\boldsymbol{q}_1^{\mathrm{T}}+\cdots+\lambda_n^k\boldsymbol{q}_n\boldsymbol{q}_n^{\mathrm{T}}.$$
  <div class="fc-note">当 $A$ 有重特征值时，$A^k$ 中重根对应的若干个 $\boldsymbol{q}_i\boldsymbol{q}_i^{\mathrm{T}}$ 可以合并。做考研证明题时，用“属于不同特征值的特征向量正交”比真正求出 $Q$ 更快。</div>
</div>

<div class="callout warn"><span class="callout-label">易错提醒</span>① 只有实对称矩阵才保证“不同特征值特征向量正交”和“一定可正交对角化”；普通矩阵即使可对角化，也只能写 $P^{-1}AP=\Lambda$，不能写 $Q^{\mathrm{T}}AQ$。② 重根内部忘记正交化，拼出来的 $Q$ 就不是正交矩阵。③ 单位化时要用正交化后的向量长度。</div>

<div class="callout life"><span class="callout-label">生活化案例</span>在数据分析中，协方差矩阵是实对称矩阵。对它做正交对角化，得到的新坐标轴（特征向量）两两垂直，数据在新轴上的方差就是特征值。主成分分析（PCA）就是保留特征值最大的几个方向、丢掉小方差方向，从而给数据降维。</div>

<div class="callout exam"><span class="callout-label">考试视角</span>期末必有“求正交矩阵 $Q$ 使 $Q^{-1}AQ$ 为对角阵”或“用正交变换化二次型为标准形”的大题；考研也高频考查，尤其是重特征值需要施密特正交化、由特征向量反求参数、由 $A^2$ 非正定推出特征值含 0 等综合题。</div>
`,
      recite: [
        { q: '实对称矩阵有哪些核心性质？', a: String.raw`特征值全为实数；属于不同特征值的特征向量一定正交；一定可以正交对角化（存在正交矩阵 $Q$ 使 $Q^{\mathrm{T}}AQ=\Lambda$）。` },
        { q: '实对称矩阵正交对角化的步骤是什么？', a: String.raw`求特征值 → 对每个特征值求基础解系 → 重特征值的特征向量内部施密特正交化 → 全部单位化 → 按列拼成 $Q$（列与特征值顺序对应）。` },
        { q: '为什么实对称矩阵的重特征值对应的特征向量需要正交化？', a: String.raw`不同特征值的特征向量自动正交，但同一特征值的特征子空间内取出的多个特征向量不一定正交，需要在该子空间内做施密特正交化，才能保证 $Q$ 的列两两正交。` },
        { q: String.raw`若 $Q^{\mathrm{T}}AQ=\Lambda=\operatorname{diag}(\lambda_1,\ldots,\lambda_n)$，写出 $A$ 的谱分解和 $A^k$。`, a: String.raw`$A=\sum_{i=1}^n\lambda_i\boldsymbol{q}_i\boldsymbol{q}_i^{\mathrm{T}}$；$A^k=\sum_{i=1}^n\lambda_i^k\boldsymbol{q}_i\boldsymbol{q}_i^{\mathrm{T}}$，其中 $\boldsymbol{q}_i$ 是 $Q$ 的列。` }
      ],
      examples: [
        {
          title: '重特征值：先正交化，再单位化',
          prompt: String.raw`设 $A=\begin{pmatrix}2&2&-2\\2&5&-4\\-2&-4&5\end{pmatrix}$，求正交矩阵 $Q$ 使 $Q^{-1}AQ$ 为对角矩阵。`,
          steps: [
            String.raw`求特征多项式：$|\lambda E-A|=(\lambda-1)^2(\lambda-10)$，所以特征值为 $\lambda_1=\lambda_2=1$（二重），$\lambda_3=10$。`,
            String.raw`对 $\lambda=1$：$A-E=\begin{pmatrix}1&2&-2\\2&4&-4\\-2&-4&4\end{pmatrix}\to\begin{pmatrix}1&2&-2\\0&0&0\\0&0&0\end{pmatrix}$，即 $x_1=-2x_2+2x_3$。`,
            String.raw`取基础解系 $\boldsymbol{\xi}_1=(-2,1,0)^{\mathrm{T}}$，$\boldsymbol{\xi}_2=(2,0,1)^{\mathrm{T}}$。`,
            String.raw`在 $\lambda=1$ 的特征子空间内正交化：$\boldsymbol{\eta}_1=\boldsymbol{\xi}_1=(-2,1,0)^{\mathrm{T}}$；$\boldsymbol{\eta}_2=\boldsymbol{\xi}_2-\dfrac{(\boldsymbol{\xi}_2,\boldsymbol{\eta}_1)}{(\boldsymbol{\eta}_1,\boldsymbol{\eta}_1)}\boldsymbol{\eta}_1$。$(\boldsymbol{\xi}_2,\boldsymbol{\eta}_1)=-4$，$(\boldsymbol{\eta}_1,\boldsymbol{\eta}_1)=5$，所以 $\boldsymbol{\eta}_2=(2,0,1)+\dfrac45(-2,1,0)=\left(\dfrac25,\dfrac45,1\right)$，同方向取 $(2,4,5)^{\mathrm{T}}$。`,
            String.raw`对 $\lambda=10$：$A-10E=\begin{pmatrix}-8&2&-2\\2&-5&-4\\-2&-4&-5\end{pmatrix}$，解得 $x_1=-x_3,\ x_2=-2x_3$，取 $\boldsymbol{\xi}_3=(-1,-2,2)^{\mathrm{T}}$。`,
            String.raw`单位化：$\boldsymbol{\eta}_1/\|\boldsymbol{\eta}_1\|=\dfrac1{\sqrt5}(-2,1,0)^{\mathrm{T}}$；$(2,4,5)^{\mathrm{T}}/\sqrt{45}=\dfrac1{3\sqrt5}(2,4,5)^{\mathrm{T}}$；$\boldsymbol{\xi}_3/\|\boldsymbol{\xi}_3\|=\dfrac13(-1,-2,2)^{\mathrm{T}}$。`,
            String.raw`按列拼成 $Q=\begin{pmatrix}-\frac2{\sqrt5}&\frac2{3\sqrt5}&-\frac13\\ \frac1{\sqrt5}&\frac4{3\sqrt5}&-\frac23\\ 0&\frac5{3\sqrt5}&\frac23\end{pmatrix}$，则 $Q^{\mathrm{T}}AQ=\operatorname{diag}(1,1,10)$。`
          ],
          answer: String.raw`$Q$ 如上（列可整体变号或交换前两列），$Q^{-1}AQ=\operatorname{diag}(1,1,10)$。`,
          tip: '重根内部正交化时，先取定第一个特征向量，第二个减去它在第一个上的投影；不同特征值（本题的 10）对应的特征向量自动与它们正交，不必再处理。'
        }
      ],
      pitfalls: [
        String.raw`对重根的特征向量忘记施密特正交化，导致 $Q^{\mathrm{T}}Q\ne E$。`,
        '把不同特征值对应的特征向量又拿去做正交化（其实已经自动正交，做了也不影响但浪费时间）。',
        String.raw`只单位化 $\boldsymbol{\xi}$ 而没有在正交化后重新检查长度；正交化后的向量长度会变化。`,
        '把 $Q^{-1}AQ$ 的对角元顺序排错，与 $Q$ 的列不对应。'
      ],
      summary: [
        '实对称：特征值实、不同特征值特征向量正交、必可正交对角化。',
        '步骤：特征值 → 特征向量 → 重根内部正交化 → 单位化 → 按列拼 $Q$。',
        String.raw`$Q^{\mathrm{T}}AQ=\Lambda\iff A=Q\Lambda Q^{\mathrm{T}}$；谱分解用于 $A^k$ 与证明。`
      ]
    }
  ]
});
