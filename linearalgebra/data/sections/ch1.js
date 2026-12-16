LA.addChapter({
  id: 'ch1', num: '第1章', title: '行列式', en: 'Determinants', color: '#b05a2e',
  subtitle: '先算“缩放因子”，再理解矩阵与方程组。',
  topics: ['二阶与三阶行列式', '行列式的性质', '按行（列）展开', '范德蒙德与爪型'],
  intro: '行列式是方阵的“体检数值”。它告诉我们一个线性变换把面积或体积放大或缩小了多少倍，也告诉我们矩阵是否可逆。',
  sections: [
    {
      id: 'det-1', num: '1.1', title: '行列式到底是什么：面积、体积与逆序数',
      subtitle: '从二阶、三阶行列式出发，读懂“交叉相乘再相减”背后的几何意义，再补上 n 阶行列式的排列定义。',
      minutes: 14, importance: 3,
      tags: ['二阶行列式', '三阶行列式', '逆序数', '几何意义'],
      intro: '很多同学第一次见行列式，只记住“主对角线相乘减副对角线相乘”。其实行列式是一个有正负的“面积/体积缩放倍数”：它既能算数值，也能判断矩阵是否可逆。',
      objectives: [
        '会算二阶、三阶行列式，知道三阶对角线法则的适用范围',
        '能说出排列、逆序数，并写出 n 阶行列式的定义式',
        '理解 |A| 的几何意义：有向面积或体积的缩放倍数',
        '知道 |A|=0 与矩阵不可逆、向量组线性相关的关系'
      ],
      content: String.raw`
<p class="lead">先记住一句话：<strong>行列式是方阵的一个数值，它衡量这个方阵对空间“面积/体积”的缩放倍数，并且带正负号。</strong>二阶行列式是平行四边形面积，三阶行列式是平行六面体体积；到了 n 阶，就推广成“有向 n 维体积”。</p>

<h3><span class="h-num">01</span>从二阶行列式开始：交叉相乘再相减</h3>
<p>把四个数排成两行两列，两边各加一条竖线，就得到二阶行列式：</p>
<div class="formula-card">
  <div class="fc-title">二阶行列式</div>
  $$\begin{vmatrix} a & b \\ c & d \end{vmatrix}=ad-bc.$$
  <div class="fc-note">口诀：主对角线（左上到右下）相乘，减去副对角线（右上到左下）相乘。</div>
</div>
<p>例如 $\begin{vmatrix} 3 & 1 \\ 2 & 4 \end{vmatrix}=3\times 4-1\times 2=10$。注意结果是一个<strong>数</strong>，不是矩阵。</p>

<div class="callout plain"><span class="callout-label">大白话</span>你可以把二阶行列式想成一台“面积计算器”：把两个向量 $(a,c)^{\mathrm{T}}$ 和 $(b,d)^{\mathrm{T}}$ 放进竖线里，算出来的 $ad-bc$ 就是它们张成的平行四边形面积，取绝对值；如果是负数，说明这两个向量的相对方向让图形“翻了个面”。</div>

<h3><span class="h-num">02</span>三阶行列式：六项相加减</h3>
<p>三阶行列式有三行三列，展开后一共 $3!=6$ 项，三项带正号、三项带负号：</p>
<div class="formula-card">
  <div class="fc-title">三阶行列式的对角线法则</div>
  $$\begin{vmatrix} a_{11} & a_{12} & a_{13} \\ a_{21} & a_{22} & a_{23} \\ a_{31} & a_{32} & a_{33} \end{vmatrix}
  =a_{11}a_{22}a_{33}+a_{12}a_{23}a_{31}+a_{13}a_{21}a_{32}
  -a_{13}a_{22}a_{31}-a_{12}a_{21}a_{33}-a_{11}a_{23}a_{32}.$$
  <div class="fc-note">三条“主对角线方向”的乘积取正号，三条“副对角线方向”的乘积取负号。</div>
</div>
<div class="callout warn"><span class="callout-label">易错提醒</span>对角线法则<strong>只适用于二阶和三阶行列式</strong>！四阶及以上不能用“画斜线”的方法，必须用性质化三角、按行（列）展开或定义来计算。</div>

<h3><span class="h-num">03</span>排列、逆序数与 n 阶行列式的定义</h3>
<p>为了把行列式推广到 n 阶，需要先认识两个小概念：</p>
<ul>
  <li><span class="term">排列</span>：把 $1,2,\ldots,n$ 按某种顺序排成一列，例如 $3,1,2$ 是 $1,2,3$ 的一个排列。</li>
  <li><span class="term">逆序数</span> $\tau$：一个排列中“前面的数比后面的数大”的数对个数。例如 $3,1,2$ 中，$3$ 在 $1$ 前面、$3$ 在 $2$ 前面，共 $2$ 个逆序，所以 $\tau(3,1,2)=2$。</li>
</ul>
<p>n 阶行列式的定义，就是把所有排列对应的乘积按逆序数的奇偶性配上正负号再相加：</p>
<div class="formula-card">
  <div class="fc-title">n 阶行列式的排列定义</div>
  $$\begin{vmatrix} a_{11} & \cdots & a_{1n} \\ \vdots & & \vdots \\ a_{n1} & \cdots & a_{nn} \end{vmatrix}
  =\sum_{p_1p_2\cdots p_n}(-1)^{\tau(p_1p_2\cdots p_n)}a_{1p_1}a_{2p_2}\cdots a_{np_n}.$$
  <div class="fc-note">每一项从每一行、每一列各取一个元素；列标排列为偶排列时取正号，奇排列时取负号。</div>
</div>

<div class="callout plain"><span class="callout-label">大白话</span>这个式子看起来吓人，其实只说了三件事：① 每行取一个数；② 每列也恰好取一个数；③ 按列标的“混乱程度”决定加号还是减号。二阶是 2 项，三阶是 6 项，四阶就是 24 项——所以四阶以上我们不会真的硬展开。</div>

<h3><span class="h-num">04</span>几何意义：面积、体积与“压扁”</h3>
<p>设矩阵 $A=\begin{pmatrix} a & b \\ c & d \end{pmatrix}$，把它的两列看成两个向量 $\boldsymbol{u}=(a,c)^{\mathrm{T}}$、$\boldsymbol{v}=(b,d)^{\mathrm{T}}$。以 $\boldsymbol{u},\boldsymbol{v}$ 为邻边的平行四边形，其<strong>有向面积</strong>正好是 $|A|=ad-bc$。类似地，三阶行列式的绝对值是以三个列向量为棱的平行六面体的体积。</p>
<div class="formula-card">
  <div class="fc-title">核心联系</div>
  $$|A|\neq 0 \iff A\text{ 可逆} \iff A\text{ 的列（行）向量组线性无关}.$$
  <div class="fc-note">$|A|=0$ 表示变换把空间“压扁”了：平面被压到一条线或一个点，体积变成 0，信息丢了，也就不可逆。</div>
</div>
<div class="lab-slot" data-lab="det-area"></div>

<div class="callout life"><span class="callout-label">生活化案例</span>手机地图里，把一张照片横向拉伸为原来的 $2$ 倍、纵向拉伸为原来的 $1.5$ 倍，那么面积变为原来的 $2\times 1.5=3$ 倍；如果某个方向被压成 $0$（比如把图片压成一条线），面积就是 $0$，对应行列式为 $0$。行列式就是这种“面积缩放倍数”的数学写法。</div>

<div class="callout exam"><span class="callout-label">考试视角</span>本节在期末里主要考：① 二阶、三阶行列式直接计算；② 用逆序数定义判断某一行展开式的正负号或求含 $x$ 项的系数；③ 利用 $|A|=0\iff$ 不可逆来判断参数。考研中很少单独考定义，但“$|A|=0$ 与可逆、秩、特征值”的联系会反复出现。</div>
`,
      recite: [
        { q: '二阶行列式的计算公式是什么？', a: String.raw`$\begin{vmatrix} a & b \\ c & d \end{vmatrix}=ad-bc$。主对角线乘积减去副对角线乘积。` },
        { q: '三阶行列式对角线法则的口诀是什么？它适用于四阶吗？', a: String.raw`三条主对角线方向乘积取正、三条副对角线方向乘积取负。只适用于二阶、三阶，四阶及以上不能这样画斜线。` },
        { q: '什么是排列的逆序数？', a: String.raw`排列中“前面的数大于后面的数”的有序对个数，记作 $\tau(p_1p_2\cdots p_n)$。` },
        { q: '写出 n 阶行列式的排列定义。', a: String.raw`$\sum_{p_1\cdots p_n}(-1)^{\tau(p_1\cdots p_n)}a_{1p_1}a_{2p_2}\cdots a_{np_n}$，即每行每列各取一个元素，按列标排列的奇偶性定正负。` },
        { q: '行列式的几何意义是什么？$|A|=0$ 说明什么？', a: String.raw`$|A|$ 是有向面积（二阶）或有向体积（三阶、n 阶）的缩放倍数。$|A|=0$ 表示空间被压扁，矩阵不可逆，列（行）向量组线性相关。` }
      ],
      examples: [
        {
          title: '用对角线法则计算三阶行列式',
          prompt: String.raw`计算 $D=\begin{vmatrix} 1 & 2 & 3 \\ 4 & 5 & 6 \\ 7 & 8 & 10 \end{vmatrix}$。`,
          steps: [
            String.raw`写出三条主对角线方向的乘积：<br>$1\times 5\times 10=50$，$2\times 6\times 7=84$，$3\times 4\times 8=96$。`,
            String.raw`写出三条副对角线方向的乘积：<br>$3\times 5\times 7=105$，$2\times 4\times 10=80$，$1\times 6\times 8=48$。`,
            String.raw`主方向之和减去副方向之和：<br>$D=(50+84+96)-(105+80+48)=230-233=-3$。`
          ],
          answer: String.raw`$D=-3$。`,
          tip: '三阶可以用对角线法则硬算，但数字大时很容易漏项；后面学了行列式性质，化三角形会更稳。'
        },
        {
          title: '含参数的行列式：什么时候矩阵不可逆？',
          prompt: String.raw`已知 $A=\begin{pmatrix} k & 2 \\ 3 & k-1 \end{pmatrix}$，问 $k$ 取何值时 $A$ 不可逆？`,
          steps: [
            String.raw`先算行列式：$|A|=k(k-1)-2\times 3=k^2-k-6$。`,
            String.raw`因式分解：$k^2-k-6=(k-3)(k+2)$。`,
            String.raw`矩阵不可逆 $\iff |A|=0$，所以 $(k-3)(k+2)=0$，解得 $k=3$ 或 $k=-2$。`
          ],
          answer: String.raw`$k=3$ 或 $k=-2$ 时 $|A|=0$，矩阵 $A$ 不可逆。`,
          tip: '“不可逆”“奇异”“降秩”“列向量线性相关”在方阵里是同一件事，都等价于行列式为 0。'
        }
      ],
      pitfalls: [
        '三阶对角线法则只适用于二阶、三阶，四阶不能照搬。',
        '逆序数数的是“前大后小”的数对，不要只数相邻的逆序。',
        '行列式是一个数，矩阵是一个数表，两者不要混写。'
      ],
      summary: [
        '二阶行列式：$ad-bc$，几何上是平行四边形有向面积。',
        'n 阶定义：每行每列各取一个元素，按列标排列逆序数定正负。',
        String.raw`$|A|\ne 0\iff A$ 可逆 $\iff$ 列（行）向量组线性无关。`
      ]
    },
    {
      id: 'det-2', num: '1.2', title: '行列式的性质与“化三角”计算法',
      subtitle: '掌握行列式在行（列）变换下的变化规则，把复杂行列式化为上三角，是最常用的计算套路。',
      minutes: 16, importance: 3,
      tags: ['行列式性质', '初等变换', '化三角', '抽象行列式'],
      intro: '直接按定义展开四阶行列式要算 24 项，太慢。行列式的性质就像“合法改装规则”：换行要变号，提公因式要记系数，倍加不改变值。利用这些规则把行列式化成上三角，是期末和考研的基本功。',
      objectives: [
        '记住行列式关于转置、换行、数乘、倍加、乘积、逆、伴随的基本性质',
        '会用初等行变换把行列式化为上三角并熟练处理符号与系数',
        '会计算 $|kA|$、$|AB|$、$|A^{-1}|$、$|A^*|$ 等抽象行列式',
        '能识别“行和相等”“两行成比例”等特殊结构'
      ],
      content: String.raw`
<p class="lead">计算行列式最常用的方法不是硬展开，而是<strong>利用性质做初等行（列）变换，把它化成上三角或下三角</strong>：三角行列式的值就是主对角线元素的乘积。</p>

<h3><span class="h-num">01</span>必须记牢的几条性质</h3>
<div class="formula-card">
  <div class="fc-title">行列式的基本性质（按列写也完全一样）</div>
  $$\begin{aligned}
  &|A^{\mathrm{T}}|=|A|;\\
  &\text{交换两行，行列式变号};\\
  &\text{某行乘 }k,\ \text{行列式乘 }k;\\
  &\text{某行加上另一行的 }k\text{ 倍，行列式不变};\\
  &\text{两行成比例（含两行相同或有一行为零），行列式为 }0;\\
  &|AB|=|A|\,|B|,\quad |kA|=k^n|A|\ (A\text{ 为 }n\text{ 阶});\\
  &|A^{-1}|=\frac{1}{|A|},\quad |A^*|=|A|^{n-1}\ (A\text{ 为 }n\text{ 阶}).
  \end{aligned}$$
  <div class="fc-note">$A^*$ 表示伴随矩阵；后面第 2 章会详细解释它。</div>
</div>
<div class="callout plain"><span class="callout-label">大白话</span>把行列式想成一个“有记忆的计分板”：<br>① <strong>换行</strong>：计分板翻面，分数变号；<br>② <strong>某行乘 $k$</strong>：分数乘 $k$，所以提公因式时要记在门外；<br>③ <strong>倍加</strong>：不改变分数；<br>④ <strong>转置</strong>：行和列互换，分数不变；<br>⑤ <strong>乘积</strong>：拆成两个行列式相乘（但只对乘积拆，加法不能拆成两个行列式之和！）。</div>

<h3><span class="h-num">02</span>化三角形：计算数值型行列式的标准流程</h3>
<ol class="step-list">
  <li>先观察有没有某一行（列）零很多，或行和相等、两行成比例等特殊结构。</li>
  <li>用“倍加”消去主对角线下方的元素，把它变成上三角；消元时尽量用 $1$ 或 $-1$ 做主元，避免分数。</li>
  <li>每次<strong>交换两行</strong>要在前面乘 $-1$；每次<strong>某行乘 $k$</strong> 要把 $k$ 提出来。</li>
  <li>化成上三角后，把所有主对角线元素乘起来，别漏掉前面的符号和系数。</li>
</ol>
<p>下面用一个小例子走一遍全过程：计算 $\begin{vmatrix}1&2&3\\2&5&7\\3&7&11\end{vmatrix}$。</p>
<div class="formula-card">
  $$\begin{aligned}
  \begin{vmatrix}1&2&3\\2&5&7\\3&7&11\end{vmatrix}
  &\xlongequal{r_2-2r_1,\ r_3-3r_1}\begin{vmatrix}1&2&3\\0&1&1\\0&1&2\end{vmatrix}\\
  &\xlongequal{r_3-r_2}\begin{vmatrix}1&2&3\\0&1&1\\0&0&1\end{vmatrix}
  =1\times 1\times 1=1.
  \end{aligned}$$
</div>
<div class="lab-slot" data-lab="det-rowops"></div>

<h3><span class="h-num">03</span>抽象型行列式：见招拆招</h3>
<div class="table-scroll">
  <table>
    <thead><tr><th>已知</th><th>常用公式</th><th>提醒</th></tr></thead>
    <tbody>
      <tr><td>$A$ 为 $n$ 阶，$|A|=a$</td><td>$|kA|=k^n a$</td><td>是 $k^n$，不是 $k$；每一行都提出了 $k$</td></tr>
      <tr><td>$A,B$ 同阶</td><td>$|AB|=|A||B|$</td><td>$|A+B|\ne|A|+|B|$</td></tr>
      <tr><td>$A$ 可逆</td><td>$|A^{-1}|=a^{-1}$，$|A^*|=a^{n-1}$</td><td>$AA^*=|A|E$</td></tr>
      <tr><td>$A$ 的特征值为 $\lambda_1,\ldots,\lambda_n$</td><td>$|A|=\lambda_1\cdots\lambda_n$</td><td>第 5 章会学</td></tr>
    </tbody>
  </table>
</div>
<div class="callout warn"><span class="callout-label">易错提醒</span>① 某行乘以 $k$ 后，等式外面只剩一个 $k$；但如果是整个矩阵 $kA$，要提出 $k^n$。② 倍加操作不改变行列式，但“把某行换成两行之和”要拆成两个行列式相加。③ 交换两行必须变号，很多同学化完三角忘了这个负号。</div>

<div class="callout life"><span class="callout-label">生活化案例</span>整理一张乱账表时，“把某一行加到另一行”只是换一种记账方式，总额不变；但“把两行对调”会让账目的正负号翻转。行列式的三条行变换规则，正是这种“换写法不改本质、换顺序会翻符号、整行放大按比例放大”的记账规则。</div>

<div class="callout exam"><span class="callout-label">考试视角</span>期末几乎每年都有一道行列式计算大题（4～5 阶数值型，或含 $n$ 的规律型）；考研则更爱考抽象型与性质综合，如“已知 $|A|=2$，求 $|(2A)^{-1}-A^*|$”。看到抽象行列式，优先把括号内化成“同一个矩阵的倍数”。</div>
`,
      recite: [
        { q: '交换两行、某行乘 k、某行加上另一行的 k 倍，分别如何影响行列式？', a: String.raw`交换两行：变号；某行乘 $k$：行列式乘 $k$；某行加上另一行的 $k$ 倍：行列式不变。` },
        { q: '三角行列式的值等于什么？', a: String.raw`等于主对角线上所有元素的乘积（上三角、下三角、对角行列式都成立）。` },
        { q: '$A$ 为 $n$ 阶方阵，$|kA|$ 等于什么？', a: String.raw`$|kA|=k^n|A|$，因为每一行都提出了一个 $k$。` },
        { q: '$A$ 可逆时，$|A^{-1}|$ 与 $|A^*|$ 分别等于什么？', a: String.raw`$|A^{-1}|=\dfrac{1}{|A|}$，$|A^*|=|A|^{n-1}$（$A$ 为 $n$ 阶）。` },
        { q: '计算行列式时，什么情况下行列式一定为 0？', a: String.raw`至少两行（列）成比例，或某一行（列）全为 0，或某行是其他行的线性组合；更一般地，$|A|=0\iff A$ 不可逆。` }
      ],
      examples: [
        {
          title: '倍加与倍乘：符号和系数不要漏',
          prompt: String.raw`计算 $D=\begin{vmatrix} 2 & 4 & 6 \\ 1 & 3 & 5 \\ 2 & 5 & 8 \end{vmatrix}$。`,
          steps: [
            String.raw`第一行有公因子 $2$，先提出来：$D=2\begin{vmatrix} 1&2&3\\1&3&5\\2&5&8\end{vmatrix}$。`,
            String.raw`用第一行消去下面两行的首元：$r_2-r_1$，$r_3-2r_1$：<br>$D=2\begin{vmatrix}1&2&3\\0&1&2\\0&1&2\end{vmatrix}$。`,
            String.raw`第二行与第三行相同，行列式为 $0$，所以 $D=2\times 0=0$。`
          ],
          answer: String.raw`$D=0$。`,
          tip: '先提公因式再消元，数字小、不容易错；出现两行成比例或相同，直接判 0。'
        },
        {
          title: '抽象行列式：先化成同一个矩阵的倍数',
          prompt: String.raw`设 $A$ 为 3 阶方阵，$|A|=2$，求 $|(2A)^{-1}-A^*|$。`,
          steps: [
            String.raw`由 $AA^*=|A|E$ 得 $A^*=|A|A^{-1}=2A^{-1}$。`,
            String.raw`$(2A)^{-1}=\dfrac12 A^{-1}$，所以 $(2A)^{-1}-A^*=\dfrac12A^{-1}-2A^{-1}=-\dfrac32A^{-1}$。`,
            String.raw`提出系数（3 阶）：$\left|-\dfrac32A^{-1}\right|=\left(-\dfrac32\right)^3|A^{-1}|$。`,
            String.raw`$|A^{-1}|=\dfrac1{|A|}=\dfrac12$，故原式 $=-\dfrac{27}{8}\times\dfrac12=-\dfrac{27}{16}$。`
          ],
          answer: String.raw`$-\dfrac{27}{16}$。`,
          tip: '抽象行列式的核心思路：把所有东西都化成 $A^{-1}$ 或 $A$ 的倍数，再统一提系数。'
        }
      ],
      pitfalls: [
        '把 $|A+B|$ 拆成 $|A|+|B|$，或把 $|kA|$ 写成 $k|A|$。',
        '记忆 $|A^*|=|A|^{n-1}$ 时把指数写错；可用 $AA^*=|A|E$ 两边取行列式现场推。',
        '化上三角时忘记交换两行产生的负号，或提公因式后没有记在门外。'
      ],
      summary: [
        '换行变号、倍乘提系数、倍加不变、转置不变。',
        '数值型：提公因式 → 倍加消元 → 上三角 → 对角线相乘。',
        '抽象型：$|kA|=k^n|A|$，$|AB|=|A||B|$，$|A^*|=|A|^{n-1}$。'
      ]
    },
    {
      id: 'det-3', num: '1.3', title: '余子式、代数余子式与按行（列）展开',
      subtitle: '把高阶行列式“降维打击”：选一行或一列展开，特别是让 0 多的行（列）出场。',
      minutes: 14, importance: 3,
      tags: ['余子式', '代数余子式', '展开定理', '伴随矩阵'],
      intro: '四阶行列式按定义有 24 项，但如果我们沿着某一列展开，而这一列恰好有三个 0，就只需要算一个三阶行列式。余子式和代数余子式就是实现这种“降阶”的工具。',
      objectives: [
        '准确写出余子式 $M_{ij}$ 与代数余子式 $A_{ij}$，不把符号弄错',
        '会用按行（列）展开定理计算行列式',
        '知道“某行元素乘另一行代数余子式之和为 0”的推论',
        '会用“替换行”的技巧求代数余子式的线性组合'
      ],
      content: String.raw`
<p class="lead"><strong>代数余子式</strong>就是“删掉所在行和所在列后剩下的行列式，再配上一个正负号”。按某一行（列）展开，就是把行列式写成“该行元素 × 对应代数余子式”的和。</p>

<h3><span class="h-num">01</span>余子式与代数余子式</h3>
<p>在 $n$ 阶行列式中，划去元素 $a_{ij}$ 所在的第 $i$ 行和第 $j$ 列，剩下的 $n-1$ 阶行列式叫做 $a_{ij}$ 的<span class="term">余子式</span>，记作 $M_{ij}$；再乘上符号 $(-1)^{i+j}$，得到<span class="term">代数余子式</span>：</p>
<div class="formula-card">
  <div class="fc-title">定义</div>
  $$A_{ij}=(-1)^{i+j}M_{ij}.$$
  <div class="fc-note">符号只由“行号 + 列号”的奇偶决定，在 $3\times3$ 中呈现“棋盘格”：$\begin{pmatrix}+&-&+\\-&+&-\\+&-&+\end{pmatrix}$。</div>
</div>

<h3><span class="h-num">02</span>按行（列）展开定理</h3>
<div class="formula-card">
  <div class="fc-title">展开定理</div>
  $$|A|=a_{i1}A_{i1}+a_{i2}A_{i2}+\cdots+a_{in}A_{in}\quad(\text{按第 }i\text{ 行展开}),$$
  $$|A|=a_{1j}A_{1j}+a_{2j}A_{2j}+\cdots+a_{nj}A_{nj}\quad(\text{按第 }j\text{ 列展开}).$$
  <div class="fc-note">选 0 最多的一行或一列展开，计算量最小。</div>
</div>
<p>还有一个常考的推论：<strong>某一行元素与另一行对应元素的代数余子式乘积之和等于 0</strong>。也就是说，当 $k\ne i$ 时，</p>
<div class="formula-card">
  $$a_{k1}A_{i1}+a_{k2}A_{i2}+\cdots+a_{kn}A_{in}=0\qquad(k\ne i).$$
  <div class="fc-note">直观理解：这相当于把第 $i$ 行换成第 $k$ 行后展开，此时有两行相同，行列式为 0。</div>
</div>
<div class="lab-slot" data-lab="cofactor-explorer"></div>

<h3><span class="h-num">03</span>“替换行”技巧：求代数余子式的线性组合</h3>
<p>如果题目让你求 $c_1A_{i1}+c_2A_{i2}+\cdots+c_nA_{in}$，它等于把原行列式的第 $i$ 行换成 $(c_1,c_2,\ldots,c_n)$ 后得到的新行列式。这个技巧在期末填空题里非常常见，例如“求第 4 行元素的代数余子式之和”，就是把第 4 行换成 $(1,1,1,1)$ 再算行列式。</p>
<div class="callout warn"><span class="callout-label">易错提醒</span>“余子式之和”与“代数余子式之和”可能差正负号！余子式 $M_{ij}$ 不带 $(-1)^{i+j}$，代数余子式 $A_{ij}$ 带。做题时先圈出题目写的是哪三个字。</div>

<div class="callout plain"><span class="callout-label">大白话</span>按行展开就像“把一个大任务按某一行的几个小任务拆开”：每个元素 $a_{ij}$ 乘上它对应的“删行删列后的缩小版行列式”，再按棋盘格配正负号。哪一行 0 多，就从哪一行拆，因为 0 乘任何数都是 0。</div>

<div class="callout life"><span class="callout-label">生活化案例</span>算一个班的总评成绩时，如果某一项权重为 0，那这一项无论多复杂都不用算。按 0 最多的行（列）展开，就是先把“权重为 0 的项目”划掉，只算真正有贡献的几项。</div>

<div class="callout exam"><span class="callout-label">考试视角</span>常见考法：① 四阶数值行列式，某行（列）有两个 0，展开降阶；② 求 $A_{41}+A_{42}+A_{43}+A_{44}$ 这类代数余子式之和；③ 用展开定理证明 $|A^*|=|A|^{n-1}$ 或伴随矩阵性质。</div>
`,
      recite: [
        { q: '余子式 $M_{ij}$ 与代数余子式 $A_{ij}$ 有什么关系？', a: String.raw`$A_{ij}=(-1)^{i+j}M_{ij}$。余子式是划去第 $i$ 行第 $j$ 列后的 $n-1$ 阶行列式，代数余子式再乘符号 $(-1)^{i+j}$。` },
        { q: '按第 i 行展开行列式的公式是什么？', a: String.raw`$|A|=a_{i1}A_{i1}+a_{i2}A_{i2}+\cdots+a_{in}A_{in}$。` },
        { q: '某行元素与另一行对应代数余子式乘积之和等于多少？', a: String.raw`等于 $0$。即 $k\ne i$ 时，$\sum_{j=1}^n a_{kj}A_{ij}=0$。` },
        { q: '如何求 $c_1A_{41}+c_2A_{42}+c_3A_{43}+c_4A_{44}$？', a: String.raw`把原行列式的第 4 行替换为 $(c_1,c_2,c_3,c_4)$，其余行不变，所得新行列式的值就是该和。` }
      ],
      examples: [
        {
          title: '按 0 最多的行展开',
          prompt: String.raw`计算 $D=\begin{vmatrix} 2 & 0 & 0 & 1 \\ 0 & 3 & 0 & 0 \\ 0 & 0 & 4 & 0 \\ 1 & 0 & 0 & 2 \end{vmatrix}$。`,
          steps: [
            String.raw`先找 0 多的行或列：第 2 行只有 $a_{22}=3$ 非零，按第 2 行展开，符号 $(-1)^{2+2}=+$。`,
            String.raw`$D=3\cdot\begin{vmatrix}2&0&1\\0&4&0\\1&0&2\end{vmatrix}$（划掉第 2 行和第 2 列）。`,
            String.raw`新行列式第 2 行只有 $4$ 非零，再按它的第 2 行展开：$\begin{vmatrix}2&0&1\\0&4&0\\1&0&2\end{vmatrix}=4\cdot(-1)^{2+2}\begin{vmatrix}2&1\\1&2\end{vmatrix}=4(4-1)=12$。`,
            String.raw`所以 $D=3\times 12=36$。`
          ],
          answer: String.raw`$D=36$。`,
          tip: '展开一次，阶数降 1；连续两次展开，四阶就变成二阶。每一步都要检查删掉的行列和符号。'
        },
        {
          title: '代数余子式之和：用替换行技巧',
          prompt: String.raw`设 $D=\begin{vmatrix}1&2&3\\4&5&6\\7&8&10\end{vmatrix}$，求 $A_{31}+A_{32}+A_{33}$。`,
          steps: [
            String.raw`$A_{31}+A_{32}+A_{33}$ 相当于把 $D$ 的第 3 行换成 $(1,1,1)$ 后的新行列式（按第 3 行展开）。`,
            String.raw`新行列式 $D'=\begin{vmatrix}1&2&3\\4&5&6\\1&1&1\end{vmatrix}$。`,
            String.raw`计算：$D'=1(5\cdot1-6\cdot1)-2(4\cdot1-6\cdot1)+3(4\cdot1-5\cdot1)=-1+4-3=0$。`
          ],
          answer: String.raw`$A_{31}+A_{32}+A_{33}=0$。`,
          tip: '看到代数余子式的线性组合，不要逐个算余子式；直接“换行”算一个新行列式。'
        }
      ],
      pitfalls: [
        '把代数余子式的符号 $(-1)^{i+j}$ 漏掉，或把行列号相加写成相乘。',
        '以为 $A_{ij}$ 与元素 $a_{ij}$ 的取值有关：实际上 $A_{ij}$ 只看删掉该元素后剩下的数，与 $a_{ij}$ 本身无关。',
        '把“余子式之和”与“代数余子式之和”混为一谈。'
      ],
      summary: [
        '$A_{ij}=(-1)^{i+j}M_{ij}$，符号按棋盘格交替。',
        '按 0 多的行（列）展开，阶数降 1。',
        '代数余子式的线性组合 = 替换对应行（列）后的新行列式。'
      ]
    },
    {
      id: 'det-4', num: '1.4', title: '特殊行列式与抽象型技巧：爪型、范德蒙德、递推',
      subtitle: '把常见结构一眼认出来：行和相等、爪型、范德蒙德、三对角递推，以及抽象行列式的固定套路。',
      minutes: 16, importance: 2,
      tags: ['爪型行列式', '加边法', '范德蒙德行列式', '递推法', '抽象行列式'],
      intro: '期末和考研里的 n 阶行列式，很少让你从定义硬算，而是考“识别结构 + 用套路”。这一节把最常见的几种结构和处理方法集中起来，见到题目能对上号。',
      objectives: [
        '识别行（列）和相等的行列式，会用“全加到第一行（列）”提公因式',
        String.raw`了解爪型/加边法的思路，会算 $\det(\operatorname{diag}(a_1,\ldots,a_n)+\boldsymbol{1}\boldsymbol{1}^{\mathrm{T}})$`,
        '记住范德蒙德行列式的公式与符号方向',
        '知道递推、升阶、拆分等技巧的适用场景'
      ],
      content: String.raw`
<div class="callout plain"><span class="callout-label">大白话</span>特殊行列式不是靠“背更多公式”，而是靠“认脸”：先看它是不是行和相等、爪型、范德蒙德或三对角，再套对应的一套固定动作。认对了结构， n 阶题往往三步就能化成三角。</div>

<h3><span class="h-num">01</span>行和相等型：把所有列加到第一列</h3>
<p>如果每一行的元素之和都相等，就把第 $2,3,\ldots,n$ 列全部加到第 $1$ 列，第一列会变成同一个数，提出来后第一列全是 $1$，再用倍加把它消成上三角。这是最常考的 n 阶行列式技巧。</p>
<div class="callout tip"><span class="callout-label">解题口诀</span>“行和相等加列，列和相等加行；提完全变 1，倍加化三角。”</div>

<h3><span class="h-num">02</span>爪型与加边法</h3>
<p>下面这种“对角线 + 第一行 + 第一列 + 其余为 0”的行列式叫<span class="term">爪型（箭头型）行列式</span>：</p>
<div class="formula-card">
  $$\begin{vmatrix} a_0 & b_1 & b_2 & \cdots & b_n \\ c_1 & a_1 & 0 & \cdots & 0 \\ c_2 & 0 & a_2 & \cdots & 0 \\ \vdots & \vdots & \vdots & \ddots & \vdots \\ c_n & 0 & 0 & \cdots & a_n \end{vmatrix}.$$
  <div class="fc-note">常用手法：用第 $2,\ldots,n+1$ 行把第一行中的 $b_i$ 消掉（或加边升阶），最终化成三角。注意需要 $a_i\ne0$。</div>
</div>
<p>另一个高频结构是“对角矩阵 + 全 1 矩阵”：</p>
<div class="formula-card">
  <div class="fc-title">对角线加同一常数型</div>
  $$D_n=\begin{vmatrix} 1+a_1 & 1 & \cdots & 1 \\ 1 & 1+a_2 & \cdots & 1 \\ \vdots & \vdots & \ddots & \vdots \\ 1 & 1 & \cdots & 1+a_n \end{vmatrix}
  =a_1a_2\cdots a_n\left(1+\frac1{a_1}+\frac1{a_2}+\cdots+\frac1{a_n}\right).$$
  <div class="fc-note">前提：$a_1a_2\cdots a_n\ne0$。推导见本节例题，考场上可以直接用，也可以现场推。</div>
</div>

<h3><span class="h-num">03</span>范德蒙德行列式</h3>
<div class="formula-card">
  <div class="fc-title">范德蒙德（Vandermonde）行列式</div>
  $$V_n=\begin{vmatrix} 1 & 1 & \cdots & 1 \\ x_1 & x_2 & \cdots & x_n \\ x_1^2 & x_2^2 & \cdots & x_n^2 \\ \vdots & \vdots & & \vdots \\ x_1^{n-1} & x_2^{n-1} & \cdots & x_n^{n-1} \end{vmatrix}
  =\prod_{1\le j<i\le n}(x_i-x_j).$$
  <div class="fc-note">口诀：“右边的点减左边的点，大下标减小下标，所有差相乘”。$V_n\ne0\iff x_1,\ldots,x_n$ 两两不同。</div>
</div>
<p>如果行列式是“转置后再交换行”得到的，符号可能不同；判断符号的办法是把列（行）交换成标准型，数交换次数。</p>

<h3><span class="h-num">04</span>递推、拆分、升阶：三条备选路线</h3>
<ul>
  <li><span class="term">递推法</span>：三对角或规律型行列式，按第一行（列）展开，得到 $D_n$ 与 $D_{n-1},D_{n-2}$ 的递推关系，再结合 $D_1,D_2$ 求解或证明。</li>
  <li><span class="term">拆分法</span>：某一行（列）是两组数之和时，把行列式拆成两个同结构行列式相加。</li>
  <li><span class="term">升阶（加边）法</span>：给 $n$ 阶行列式加一行一列变成 $n+1$ 阶，使新行列式更容易化出 0；多用于爪型或对角线加常数型。</li>
</ul>

<div class="callout warn"><span class="callout-label">易错提醒</span>n 阶行列式别只验证 $n=2,3$ 就下结论；涉及 $a_i\ne0$ 的公式，要先确认题目条件。用范德蒙德时注意“行是幂次递增、列是点”还是反过来，符号会差一个 $(-1)^{n(n-1)/2}$。</div>

<div class="callout life"><span class="callout-label">生活化案例</span>范德蒙德行列式看起来抽象，它其实是“多项式插值”的底层保证：给定几个互不相同的横坐标，要唯一确定一条过这些点的多项式曲线，需要解一个系数行列式为范德蒙德行列式的方程组。点互不相同，行列式非零，曲线就唯一存在。</div>

<div class="callout exam"><span class="callout-label">考试视角</span>期末压轴计算题常考“行和相等型”或“爪型”；范德蒙德常以填空、选择或作为证明的一步出现；考研更常把行列式与特征值、向量组线性相关性结合，不会单独考复杂递推。</div>
`,
      recite: [
        { q: '行和相等的行列式怎么处理？', a: String.raw`把所有列加到第一列（或所有行加到第一行），提出公因式后第一列（行）全为 1，再用倍加消元化三角。` },
        { q: '写出对角线加同一常数型 $D_n$ 的公式。', a: String.raw`$D_n=a_1\cdots a_n\left(1+\frac1{a_1}+\cdots+\frac1{a_n}\right)$（$a_i\ne0$）。` },
        { q: '写出范德蒙德行列式的公式与符号规则。', a: String.raw`标准型 $V_n=\prod_{1\le j<i\le n}(x_i-x_j)$：所有“大下标减小下标”的差相乘；$V_n\ne0\iff x_i$ 两两不同。` },
        { q: '爪型行列式的常用处理手法是什么？', a: String.raw`用对角线上的非零元把第一行（列）的“爪”消掉，化为三角；或通过加边升阶后化三角。` },
        { q: '抽象行列式常用的公式有哪些？', a: String.raw`$|kA|=k^n|A|$，$|AB|=|A||B|$，$|A^{\mathrm{T}}|=|A|$，$|A^{-1}|=1/|A|$，$|A^*|=|A|^{n-1}$，$|A|=\prod\lambda_i$。` }
      ],
      examples: [
        {
          title: '对角线加 1 型行列式（加边/消元）',
          prompt: String.raw`设 $a_1a_2\cdots a_n\ne0$，计算 $D_n=\begin{vmatrix} 1+a_1 & 1 & \cdots & 1 \\ 1 & 1+a_2 & \cdots & 1 \\ \vdots & \vdots & \ddots & \vdots \\ 1 & 1 & \cdots & 1+a_n \end{vmatrix}$。`,
          steps: [
            String.raw`把第 1 行乘 $-1$ 加到第 $2,3,\ldots,n$ 行（即 $r_i-r_1$，$i=2,\ldots,n$）：<br>第 $i$ 行变为 $(-a_1,0,\ldots,a_i,\ldots,0)$，其中 $a_i$ 在第 $i$ 列。`,
            String.raw`为了消去第一列的 $-a_1$，做列变换<br>$c_1\leftarrow c_1+\displaystyle\sum_{i=2}^{n}\frac{a_1}{a_i}c_i$。<br>逐行检查：第 $i$ 行（$i\ge2$）第一列变为 $-a_1+\dfrac{a_1}{a_i}\cdot a_i=0$；第 $1$ 行第 $1$ 列变为 $1+a_1+a_1\sum_{i=2}^n\dfrac1{a_i}$。`,
            String.raw`于是行列式化为上三角：主对角线为<br>$1+a_1+a_1\left(\dfrac1{a_2}+\cdots+\dfrac1{a_n}\right),\ a_2,\ a_3,\ \ldots,\ a_n$。`,
            String.raw`把主对角线相乘并整理：<br>$D_n=a_2\cdots a_n\left(1+a_1+a_1\sum_{i=2}^n\dfrac1{a_i}\right)=a_1a_2\cdots a_n\left(1+\sum_{i=1}^n\dfrac1{a_i}\right)$。`
          ],
          answer: String.raw`$D_n=a_1a_2\cdots a_n\left(1+\dfrac1{a_1}+\dfrac1{a_2}+\cdots+\dfrac1{a_n}\right)$。`,
          tip: '这类题也可以“加边”升阶：添一行一列变成爪型，再消元；两种方法本质一样。'
        },
        {
          title: '范德蒙德行列式：先看符号',
          prompt: String.raw`计算 $D=\begin{vmatrix} 1&1&1\\ 2&3&5\\ 2^2&3^2&5^2 \end{vmatrix}$。`,
          steps: [
            String.raw`这是范德蒙德行列式的标准型，点为 $x_1=2,x_2=3,x_3=5$。`,
            String.raw`代入公式 $D=\prod_{j<i}(x_i-x_j)$：<br>$D=(x_2-x_1)(x_3-x_1)(x_3-x_2)$。`,
            String.raw`计算：$(3-2)(5-2)(5-3)=1\times 3\times 2=6$。`
          ],
          answer: String.raw`$D=6$。`,
          tip: String.raw`如果是 $\begin{vmatrix}1&2&2^2\\1&3&3^2\\1&5&5^2\end{vmatrix}$（行是点、列是幂），它是标准型的转置，值仍为 6。`
        }
      ],
      pitfalls: [
        '行和相等型忘记“全部加到第一列”后还要提出公因式，再继续消元。',
        String.raw`范德蒙德符号写反：标准型（第一行全是 1、第二行是点）结果是 $\prod_{i>j}(x_i-x_j)$，不是 $\prod(x_j-x_i)$。`,
        String.raw`使用公式 $D_n=a_1\cdots a_n(1+\sum 1/a_i)$ 时忽略 $a_i\ne0$ 的条件。`
      ],
      summary: [
        '行和相等：全加第一列（行）→ 提公因式 → 化三角。',
        '爪型：用对角线消去爪；对角线加常数型有现成公式。',
        String.raw`范德蒙德：$\prod_{i>j}(x_i-x_j)$，点互异则非零。`,
        'n 阶题先试 $n=2,3$ 找规律，再用递推或归纳证明。'
      ]
    }
  ]
});
