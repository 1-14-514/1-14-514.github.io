LA.addChapter({
  id: 'ch7', num: '第7章', title: '应用与冲刺', en: 'Applications & Exam Strategy', color: '#8a5a2b',
  subtitle: '把知识用起来，也把分数拿稳。',
  topics: ['图形变换', '马尔可夫链', '主成分分析', '最小二乘', '题型地图', '易错清单'],
  intro: '线性代数不只是考试科目：图形旋转、数据降维、最小二乘拟合、人口迁移模型都以矩阵为语言。最后再回到考试，用一张题型地图和一份检查清单收尾。',
  sections: [
    {
      id: 'app-1', num: '7.1', title: '线性代数在几何、数据与概率中的应用',
      subtitle: '旋转矩阵、马尔可夫链、主成分分析与最小二乘：看矩阵乘法如何描述真实世界。',
      minutes: 15, importance: 2,
      tags: ['图形变换', '马尔可夫链', '主成分分析', '协方差矩阵', '最小二乘'],
      intro: '这一节不再增加新的计算负担，而是把前面学过的“矩阵乘法、特征值、正交对角化、最小二乘”放到应用场景里。很多看似高深的算法，核心只有几步线性代数。',
      objectives: [
        String.raw`知道旋转、缩放、剪切等平面变换都可以写成 $2\times2$ 矩阵，复合变换对应矩阵乘积`,
        '理解马尔可夫链的转移矩阵与稳定分布，知道它和特征值 1 的特征向量有关',
        '了解协方差矩阵是实对称半正定矩阵，主成分分析就是它的正交对角化',
        String.raw`知道最小二乘法的矩阵形式与正规方程 $A^{\mathrm{T}}A\hat{\boldsymbol{x}}=A^{\mathrm{T}}\boldsymbol{b}$`
      ],
      content: String.raw`
<div class="callout life"><span class="callout-label">生活化案例</span>手机地图旋转、照片缩放、视频推荐、人口迁移预测，背后都是矩阵在“批量搬运数字”：地图旋转是一个 $2\times2$ 正交矩阵，照片裁剪是坐标缩放，推荐系统把用户和物品排成一个大矩阵，人口迁移则是每年乘一次转移矩阵。你已经在前面学过这些工具，这里只是看看它们怎么落地。</div>

<h3><span class="h-num">01</span>几何变换：矩阵就是“动作”</h3>
<div class="formula-card">
  $$\text{旋转 }\theta:\ R_\theta=\begin{pmatrix}\cos\theta&-\sin\theta\\ \sin\theta&\cos\theta\end{pmatrix},\qquad
  \text{缩放}:\ \begin{pmatrix}s_x&0\\0&s_y\end{pmatrix},\qquad
  \text{剪切}:\ \begin{pmatrix}1&k\\0&1\end{pmatrix}.$$
  <div class="fc-note">矩阵乘向量得到变换后的点；复合变换 $A$ 后接 $B$ 对应矩阵 $BA$；$|\det A|$ 是面积缩放倍数，$\det R_\theta=1$，正交变换保持长度和角度。</div>
</div>
<div class="lab-slot" data-lab="transform-2d"></div>

<h3><span class="h-num">02</span>马尔可夫链：状态按矩阵转移</h3>
<p>设某地区人口只在“城市”和“郊区”之间迁移，每年城市居民有 80% 留下、20% 迁往郊区；郊区居民有 30% 迁往城市、70% 留下。用列向量 $\boldsymbol{p}_t=(C_t,S_t)^{\mathrm{T}}$ 表示第 $t$ 年分布，则</p>
<div class="formula-card">
  $$\boldsymbol{p}_{t+1}=P\boldsymbol{p}_t,\qquad P=\begin{pmatrix}0.8&0.3\\0.2&0.7\end{pmatrix}
  \ \text{（每列之和为 1）}.$$
  <div class="fc-note">$t$ 年后 $\boldsymbol{p}_t=P^t\boldsymbol{p}_0$。长期稳定分布 $\boldsymbol{\pi}$ 满足 $P\boldsymbol{\pi}=\boldsymbol{\pi}$，即 $P$ 的属于特征值 1 的特征向量（再归一化使分量和为 1）。</div>
</div>
<div class="lab-slot" data-lab="markov-lab"></div>

<h3><span class="h-num">03</span>主成分分析（PCA）：实对称矩阵的对角化</h3>
<p>把 $m$ 个样本、$n$ 个特征的数据排成矩阵 $X$（按列去均值后），协方差矩阵</p>
<div class="formula-card">
  $$S=\frac{1}{m-1}X^{\mathrm{T}}X.$$
  <div class="fc-note">$S$ 是 $n$ 阶实对称且半正定矩阵。对它正交对角化 $S=Q\Lambda Q^{\mathrm{T}}$：$Q$ 的列是主成分方向（两两垂直），$\Lambda$ 的对角元是各方向上的方差。保留最大的几个特征值对应的方向，就得到降维后的数据。</div>
</div>
<div class="callout plain"><span class="callout-label">大白话</span>PCA 就是“给数据找一副更合适的坐标轴”：第一主轴指向数据散得最开的方向（方差最大），第二主轴与第一主轴垂直且散得次开，依此类推。把数据投影到前几个主轴上，就用更少的维度保留了大部分信息。这不就是“实对称矩阵正交对角化”吗？</div>

<h3><span class="h-num">04</span>最小二乘：方程太多、解不存在时的最优解</h3>
<p>当方程个数多于未知数个数时，$A\boldsymbol{x}=\boldsymbol{b}$ 往往无解。最小二乘法寻找使误差平方和 $\|A\boldsymbol{x}-\boldsymbol{b}\|^2$ 最小的 $\hat{\boldsymbol{x}}$，它满足<strong>正规方程</strong></p>
<div class="formula-card">
  $$A^{\mathrm{T}}A\hat{\boldsymbol{x}}=A^{\mathrm{T}}\boldsymbol{b}.$$
  <div class="fc-note">当 $A$ 列满秩时，$A^{\mathrm{T}}A$ 正定可逆，最小二乘解唯一：$\hat{\boldsymbol{x}}=(A^{\mathrm{T}}A)^{-1}A^{\mathrm{T}}\boldsymbol{b}$。几何上，$A\hat{\boldsymbol{x}}$ 是 $\boldsymbol{b}$ 在 $A$ 的列空间上的正交投影。</div>
</div>

<h3><span class="h-num">05</span>更多应用一瞥</h3>
<ul>
  <li><span class="term">图像压缩</span>：图像矩阵做奇异值分解（SVD），只保留最大的几个奇异值，相当于保留“秩低”的主要信息。</li>
  <li><span class="term">推荐系统 / 文本分析</span>：用户-物品评分矩阵通常低秩，低秩分解可以补全缺失评分、发现潜在主题。</li>
  <li><span class="term">网络与图</span>：邻接矩阵的幂 $A^k$ 记录长度为 $k$ 的路径条数；PageRank 的稳定排序也是特征向量问题。</li>
  <li><span class="term">线性回归</span>：最小二乘的正规方程是统计学里最常见的矩阵方程之一。</li>
</ul>

<div class="callout exam"><span class="callout-label">考试视角</span>应用内容在期末和考研中很少直接考计算，但“最小二乘的正规方程”“用特征值/正交对角化解释 PCA 或马尔可夫稳定分布”偶尔会以背景题出现。理解思想即可，不必背复杂算法细节；重点仍是前面的矩阵、特征值和二次型。</div>
`,
      recite: [
        { q: String.raw`平面旋转 $\theta$ 角的矩阵是什么？它的行列式是多少？`, a: String.raw`$R_\theta=\begin{pmatrix}\cos\theta&-\sin\theta\\ \sin\theta&\cos\theta\end{pmatrix}$，$\det R_\theta=1$，是正交矩阵，保持长度和角度。` },
        { q: '马尔可夫链的稳定分布如何求解？', a: String.raw`设转移矩阵为 $P$，稳定分布 $\boldsymbol{\pi}$ 满足 $P\boldsymbol{\pi}=\boldsymbol{\pi}$（即属于特征值 1 的特征向量），且各分量非负、和为 1。` },
        { q: '协方差矩阵有什么特征？主成分分析与它有什么关系？', a: String.raw`协方差矩阵是实对称半正定矩阵；主成分分析就是对它做正交对角化，特征向量是主成分方向，特征值是各主成分方向上的方差。` },
        { q: '最小二乘法的正规方程是什么？', a: String.raw`$A^{\mathrm{T}}A\hat{\boldsymbol{x}}=A^{\mathrm{T}}\boldsymbol{b}$；当 $A$ 列满秩时，$\hat{\boldsymbol{x}}=(A^{\mathrm{T}}A)^{-1}A^{\mathrm{T}}\boldsymbol{b}$。` }
      ],
      examples: [
        {
          title: '马尔可夫链：求长期稳定分布',
          prompt: String.raw`设人口在城市与郊区之间迁移，转移矩阵 $P=\begin{pmatrix}0.9&0.2\\0.1&0.8\end{pmatrix}$（列和为 1，第 1 列是城市居民去向，第 2 列是郊区居民去向）。求稳定分布 $\boldsymbol{\pi}=(\pi_1,\pi_2)^{\mathrm{T}}$。`,
          steps: [
            String.raw`稳定分布满足 $P\boldsymbol{\pi}=\boldsymbol{\pi}$，即 $(P-E)\boldsymbol{\pi}=\boldsymbol{0}$。`,
            String.raw`$P-E=\begin{pmatrix}-0.1&0.2\\0.1&-0.2\end{pmatrix}$，方程 $-0.1\pi_1+0.2\pi_2=0$，即 $\pi_1=2\pi_2$。`,
            String.raw`归一化：$\pi_1+\pi_2=1\Rightarrow 2\pi_2+\pi_2=1\Rightarrow \pi_2=\dfrac13,\ \pi_1=\dfrac23$。`,
            String.raw`验证：$P\boldsymbol{\pi}=\begin{pmatrix}0.9\cdot\frac23+0.2\cdot\frac13\\0.1\cdot\frac23+0.8\cdot\frac13\end{pmatrix}=\begin{pmatrix}\frac23\\\frac13\end{pmatrix}=\boldsymbol{\pi}$。`
          ],
          answer: String.raw`$\boldsymbol{\pi}=\left(\dfrac23,\dfrac13\right)^{\mathrm{T}}$：长期看约 $\dfrac23$ 人口在城市、$\dfrac13$ 在郊区。`,
          tip: String.raw`转移矩阵按列理解时，稳定分布是右特征向量 $P\pi=\pi$；如果按行定义转移矩阵，则应解 $\pi^{\mathrm{T}}P=\pi^{\mathrm{T}}$，读题时先看清矩阵方向。`
        },
        {
          title: '最小二乘：拟合一条直线',
          prompt: String.raw`对三个数据点 $(1,1),(2,2),(3,2)$ 拟合直线 $y=ax+b$，求最小二乘解。`,
          steps: [
            String.raw`把三个点代入 $y=ax+b$ 得超定方程组：$\begin{cases}a+b=1\\2a+b=2\\3a+b=2\end{cases}$，即 $A=\begin{pmatrix}1&1\\2&1\\3&1\end{pmatrix}$，$\boldsymbol{x}=\begin{pmatrix}a\\b\end{pmatrix}$，$\boldsymbol{b}=\begin{pmatrix}1\\2\\2\end{pmatrix}$。`,
            String.raw`算 $A^{\mathrm{T}}A=\begin{pmatrix}1&2&3\\1&1&1\end{pmatrix}\begin{pmatrix}1&1\\2&1\\3&1\end{pmatrix}=\begin{pmatrix}14&6\\6&3\end{pmatrix}$。`,
            String.raw`算 $A^{\mathrm{T}}\boldsymbol{b}=\begin{pmatrix}1&2&3\\1&1&1\end{pmatrix}\begin{pmatrix}1\\2\\2\end{pmatrix}=\begin{pmatrix}1+4+6\\1+2+2\end{pmatrix}=\begin{pmatrix}11\\5\end{pmatrix}$。`,
            String.raw`解正规方程 $\begin{pmatrix}14&6\\6&3\end{pmatrix}\begin{pmatrix}a\\b\end{pmatrix}=\begin{pmatrix}11\\5\end{pmatrix}$。行列式 $42-36=6$，$a=\dfrac{11\cdot3-6\cdot5}{6}=\dfrac12$，$b=\dfrac{14\cdot5-6\cdot11}{6}=\dfrac23$。`
          ],
          answer: String.raw`$a=\dfrac12,\ b=\dfrac23$，最小二乘直线为 $y=\dfrac12x+\dfrac23$。`,
          tip: String.raw`正规方程 $A^{\mathrm{T}}A\hat{x}=A^{\mathrm{T}}b$ 是公式，不要和原方程 $Ax=b$ 混在一起；先算 $A^{\mathrm{T}}A$ 与 $A^{\mathrm{T}}b$ 再解。`
        }
      ],
      pitfalls: [
        String.raw`马尔可夫链中矩阵按行还是按列定义弄反，导致写出 $\pi^T P$ 或 $P\pi$ 错误。`,
        String.raw`最小二乘中直接把 $A^{\mathrm{T}}A$ 当成 $A$ 或漏掉转置；$A$ 不是方阵时不能求逆。`,
        '把 PCA 的主成分方向当成任意特征向量：必须对应协方差矩阵的特征向量，并按特征值从大到小排序。'
      ],
      summary: [
        String.raw`几何变换 = 矩阵乘法；复合变换 = 矩阵乘积；$|\det|$ 是面积缩放。`,
        String.raw`马尔可夫稳定分布：$P\pi=\pi$，分量和归一化为 1。`,
        String.raw`PCA：协方差矩阵正交对角化；最小二乘：$A^{\mathrm{T}}A\hat{x}=A^{\mathrm{T}}b$。`
      ]
    },
    {
      id: 'app-2', num: '7.2', title: '期末与考研冲刺：题型地图与易错清单',
      subtitle: '把整本书压缩成一张地图：看到题目先认题型，再调用固定流程；考前最后一遍只看易错点。',
      minutes: 12, importance: 3,
      tags: ['题型地图', '复习计划', '易错清单', '期末', '考研'],
      intro: '线性代数内容多，但题型其实很集中。这一节把期末与考研的常见题型、对应章节和固定动作整理成地图，并给出考场检查清单。考前不必再从头翻书，照着这张地图查漏补缺即可。',
      objectives: [
        '能根据题目关键词快速定位章节与标准方法',
        '知道期末与考研侧重点的差异，合理分配复习时间',
        '记住高频易错点，考场上做完题能逐条自查'
      ],
      content: String.raw`
<div class="callout plain"><span class="callout-label">大白话</span>复习线代就像整理工具箱：题型是“螺丝刀/扳手”，方法是“拧/夹”。看到题目先认关键词，再取对应工具；真正拉分的不是做过多少偏题，而是常见题型能不能条件反射般写对步骤。</div>
<div class="callout life"><span class="callout-label">生活化案例</span>考前最后一周，不要从第一页重新抄书。更有效的做法是：拿一张白纸，照着下面的题型地图，对每个关键词写下“标准动作”，卡住的地方再回对应小节；然后限时做一套期末卷或考研真题，把错题按“概念不清 / 步骤遗漏 / 计算失误”归档，考前只看这些错题和检查清单。</div>

<h3><span class="h-num">01</span>题型地图：看到什么，想到什么</h3>
<div class="table-scroll">
  <table>
    <thead><tr><th>题目关键词</th><th>所在章节</th><th>固定动作</th></tr></thead>
    <tbody>
      <tr><td>算行列式、含 $n$ 或参数</td><td>第 1 章</td><td>观察行和/爪型/范德蒙德 → 化三角或展开降阶 → 抽象型用 $|kA|=k^n|A|$、$|AB|=|A||B|$</td></tr>
      <tr><td>求逆、伴随、矩阵方程</td><td>2.2</td><td>先判可逆 → 二阶公式/初等行变换 → $AX=B$ 左消、$XA=B$ 右消；抽象可逆凑乘积为 $E$</td></tr>
      <tr><td>求秩、含参数秩、$AB=O$</td><td>2.3</td><td>化行阶梯形数非零行；$AB=O\Rightarrow r(A)+r(B)\le n$；伴随秩分三种情况</td></tr>
      <tr><td>线性方程组解的情况、通解</td><td>第 3 章</td><td>写增广矩阵 → 行最简形 → 比较秩 → 特解 + 齐次基础解系</td></tr>
      <tr><td>带参数方程组讨论</td><td>3.4</td><td>方阵先算 $|A|$ → 非零唯一 → 零点代回比较秩 → 写通解</td></tr>
      <tr><td>线性表示、线性相关、最大无关组</td><td>4.1–4.3</td><td>列拼矩阵 → 行最简形 → 主元列找最大无关组 → 系数从行最简形读</td></tr>
      <tr><td>基、坐标、过渡矩阵</td><td>4.4</td><td>解 $Ax=b$ 得坐标；$P=A^{-1}B$；$x=Py$</td></tr>
      <tr><td>施密特正交化、正交矩阵</td><td>4.5</td><td>逐个减投影 → 单位化；正交矩阵用列/行正交且长度为 1</td></tr>
      <tr><td>特征值、特征向量、$f(A)$</td><td>5.1</td><td>$|\lambda E-A|=0$ → 解 $(\lambda E-A)x=0$；和 = 迹，积 = 行列式</td></tr>
      <tr><td>相似、对角化、$A^n$</td><td>5.2</td><td>求特征值 → 求 $n$ 个无关特征向量 → $P^{-1}AP=\Lambda$ → $A^n=P\Lambda^nP^{-1}$</td></tr>
      <tr><td>实对称、正交对角化</td><td>5.3</td><td>重根内部施密特正交化 → 单位化 → 按列拼 $Q$。不同特征值自动正交</td></tr>
      <tr><td>二次型标准形、规范形、正定</td><td>第 6 章</td><td>写矩阵（交叉项除以 2）→ 特征值法/配方法 → 数 $p,q$ → 正定看顺序主子式</td></tr>
      <tr><td>合同、相似、等价辨析</td><td>6.3</td><td>等价看秩；相似看特征值；合同看秩 + 惯性指数；正交相似额外要求正交对称</td></tr>
    </tbody>
  </table>
</div>

<h3><span class="h-num">02</span>期末 vs 考研：侧重点不同</h3>
<div class="compare-table-wrap">
  <table class="compare-table">
    <thead><tr><th>维度</th><th>大学期末</th><th>考研数学</th></tr></thead>
    <tbody>
      <tr><td>计算量</td><td>直接计算多：行列式、求逆、解方程组、特征值、正交变换</td><td>计算与证明并重，但更强调概念辨析和综合应用</td></tr>
      <tr><td>覆盖面</td><td>全章覆盖，题型固定，步骤分细</td><td>选择题重概念（等价/相似/合同、秩、解的判定），解答题重综合（向量组 + 方程组、二次型 + 特征值）</td></tr>
      <tr><td>技巧</td><td>化行最简形、正交变换、配方法必须练熟</td><td>抽象矩阵、反例排除、按列分块、特征值性质灵活运用</td></tr>
      <tr><td>复习策略</td><td>把五套期末卷刷透，确保每道大题步骤规范</td><td>真题分类刷，整理“看到关键词 → 想到方法”的条件反射</td></tr>
    </tbody>
  </table>
</div>

<h3><span class="h-num">03</span>三阶段复习计划（可按剩余时间缩放）</h3>
<ol class="step-list">
  <li><strong>搭框架（约 40% 时间）：</strong>按第 1–6 章顺序，每节先看“大白话”和公式卡，再做 1 道例题，最后用概念卡片自测。目标是能说出每章解决什么问题、核心公式是什么。</li>
  <li><strong>专题突破（约 35% 时间）：</strong>按上面的题型地图，一次只攻一个题型（如“带参数方程组”“正交变换化二次型”），做 3–5 道同类型题并总结步骤。</li>
  <li><strong>套卷与错题（约 25% 时间）：</strong>限时做期末卷/考研真题，对答案后把错题按“概念不清 / 步骤漏 / 计算错”分类；考前只看错题和本页清单。</li>
</ol>

<h3><span class="h-num">04</span>考场检查清单</h3>
<ul class="check-list">
  <li>行列式：交换行变号了吗？提公因式后系数还在吗？$|kA|$ 用 $k^n$ 了吗？</li>
  <li>矩阵乘法：$(AB)^{\mathrm{T}}=B^{\mathrm{T}}A^{\mathrm{T}}$、$(AB)^{-1}=B^{-1}A^{-1}$ 顺序反了吗？</li>
  <li>求逆：验算 $AA^{-1}=E$ 了吗？$(A+B)^{-1}$ 没有拆成 $A^{-1}+B^{-1}$ 吧？</li>
  <li>方程组：$r(A)=r(A\mid b)$ 比较了吗？唯一解是否还要求秩等于未知数个数 $n$？通解带任意常数了吗？</li>
  <li>最大无关组：主元列是回到原矩阵取的吗？其余向量的系数按主元列顺序对齐了吗？</li>
  <li>特征值：特征向量非零吗？重根的特征向量够 $n$ 个吗？</li>
  <li>正交对角化：重根内部正交化了吗？每个向量单位化了吗？$Q$ 的列与 $\Lambda$ 对角元顺序一致吗？</li>
  <li>二次型：交叉项系数除以 2 了吗？标准形系数和 $Q$ 的列对应吗？正定看的是顺序主子式全正吗？</li>
  <li>规范形：系数只写 $1,-1,0$；正负惯性指数数对了吗？</li>
  <li>证明题：用到“$A$ 可逆”时先说明为什么可逆了吗？矩阵乘法不交换的地方注意顺序了吗？</li>
</ul>

<div class="callout tip"><span class="callout-label">最后叮嘱</span>线代是一门“越理越顺”的课：行列式、矩阵、方程组、向量组、特征值、二次型其实是一条线。每做完一道题，多问自己一句“这道题考的是哪个概念？下次看到什么词要用这个方法？”比盲目多刷十道题更有效。</div>
`,
      recite: [
        { q: '看到“两个矩阵合同”，应该检查什么？看到“相似”呢？', a: String.raw`合同：同阶实对称、秩相同、正负惯性指数相同；相似：特征多项式相同（特征值相同），迹、行列式、秩相同。` },
        { q: '看到“求正交变换化二次型为标准形”，标准动作是什么？', a: String.raw`写矩阵 → 求特征值 → 求特征向量 → 重根内部施密特正交化 → 全部单位化 → 按列拼 $Q$ → 标准形系数为对应特征值。` },
        { q: '看到“带参数的线性方程组讨论”，第一步做什么？', a: String.raw`若方程个数等于未知数个数，先算系数行列式 $|A|$；$|A|\ne0$ 唯一解；$|A|=0$ 的参数值逐个代回增广矩阵比较秩，再写通解。` },
        { q: '正定矩阵的顺序主子式判定内容是什么？', a: String.raw`$A$ 为实对称矩阵，$A$ 正定 $\iff$ 各阶顺序主子式全大于 0。` }
      ],
      examples: [
        {
          title: '综合题拆解：特征值、正交对角化与二次型',
          prompt: String.raw`设 3 阶实对称矩阵 $A$ 的特征值为 $1,1,-2$，且 $\boldsymbol{\alpha}_1=(1,0,1)^{\mathrm{T}}$、$\boldsymbol{\alpha}_2=(0,1,0)^{\mathrm{T}}$ 是 $A$ 属于特征值 1 的特征向量。求二次型 $f(\boldsymbol{x})=\boldsymbol{x}^{\mathrm{T}}A\boldsymbol{x}$ 在正交变换下的标准形，并求 $A$。`,
          steps: [
            String.raw`特征值已知为 $1,1,-2$，所以标准形为 $f=y_1^2+y_2^2-2y_3^2$（顺序可对应调整）。`,
            String.raw`属于 $\lambda=1$ 的特征向量 $\boldsymbol{\alpha}_1,\boldsymbol{\alpha}_2$ 已经正交（内积为 0）；但 $\|\boldsymbol{\alpha}_1\|=\sqrt2$，需要单位化，而 $\|\boldsymbol{\alpha}_2\|=1$ 已经是单位向量。`,
            String.raw`属于 $\lambda=-2$ 的特征向量应与 $\boldsymbol{\alpha}_1,\boldsymbol{\alpha}_2$ 都正交。设 $\boldsymbol{\xi}=(x_1,x_2,x_3)^{\mathrm{T}}$，则 $x_1+x_3=0,\ x_2=0$，取 $\boldsymbol{\xi}_3=(1,0,-1)^{\mathrm{T}}$，单位化。`,
            String.raw`令 $Q=(\boldsymbol{q}_1,\boldsymbol{q}_2,\boldsymbol{q}_3)$，其中 $\boldsymbol{q}_1=\frac1{\sqrt2}(1,0,1)^{\mathrm{T}}$，$\boldsymbol{q}_2=(0,1,0)^{\mathrm{T}}$，$\boldsymbol{q}_3=\frac1{\sqrt2}(1,0,-1)^{\mathrm{T}}$，则 $Q^{\mathrm{T}}AQ=\operatorname{diag}(1,1,-2)$。`,
            String.raw`所以 $A=Q\operatorname{diag}(1,1,-2)Q^{\mathrm{T}}=1\cdot\boldsymbol{q}_1\boldsymbol{q}_1^{\mathrm{T}}+1\cdot\boldsymbol{q}_2\boldsymbol{q}_2^{\mathrm{T}}-2\cdot\boldsymbol{q}_3\boldsymbol{q}_3^{\mathrm{T}}$。`,
            String.raw`计算：$\boldsymbol{q}_1\boldsymbol{q}_1^{\mathrm{T}}=\frac12\begin{pmatrix}1&0&1\\0&0&0\\1&0&1\end{pmatrix}$，$\boldsymbol{q}_2\boldsymbol{q}_2^{\mathrm{T}}=\begin{pmatrix}0&0&0\\0&1&0\\0&0&0\end{pmatrix}$，$\boldsymbol{q}_3\boldsymbol{q}_3^{\mathrm{T}}=\frac12\begin{pmatrix}1&0&-1\\0&0&0\\-1&0&1\end{pmatrix}$。`,
            String.raw`相加：$\boldsymbol{q}_1\boldsymbol{q}_1^{\mathrm{T}}+\boldsymbol{q}_2\boldsymbol{q}_2^{\mathrm{T}}-2\boldsymbol{q}_3\boldsymbol{q}_3^{\mathrm{T}}=\begin{pmatrix}-\frac12&0&\frac32\\0&1&0\\\frac32&0&-\frac12\end{pmatrix}$。`
          ],
          answer: String.raw`标准形 $y_1^2+y_2^2-2y_3^2$；$A=\begin{pmatrix}-\frac12&0&\frac32\\0&1&0\\\frac32&0&-\frac12\end{pmatrix}$。`,
          tip: String.raw`已知特征值和特征向量反求实对称矩阵，用谱分解 $A=\sum\lambda_i\boldsymbol{q}_i\boldsymbol{q}_i^{\mathrm{T}}$ 比求 $Q^{-1}$ 再乘更快；前提是特征向量先单位化。`
        }
      ],
      pitfalls: [
        '只背题型不对应章节，导致看到综合题不知道从哪一步下手；先写出题目给的对象（矩阵、方程组、二次型），再想它的“标准动作”。',
        '复习时只看不写：线代步骤分很细，必须亲手算过一遍才能发现符号、顺序、单位化等细节问题。',
        '考前还在死磕偏题；优先保证高频题型（方程组通解、特征值、正交变换、二次型、正定）不丢分。'
      ],
      summary: [
        '题型地图：关键词 → 章节 → 固定动作。',
        '期末重计算与规范步骤，考研重概念辨析与综合。',
        '三阶段：搭框架 → 专题突破 → 套卷错题；考前只查易错清单。'
      ]
    }
  ]
});
