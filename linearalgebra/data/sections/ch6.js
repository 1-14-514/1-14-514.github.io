LA.addChapter({
  id: 'ch6', num: '第6章', title: '二次型', en: 'Quadratic Forms', color: '#b07a22',
  subtitle: '用坐标变换把复杂二次型看简单。',
  topics: ['二次型的矩阵', '正交变换法', '配方法', '规范形与惯性定理', '正定矩阵'],
  intro: '二次型就是“二次齐次多项式”。它对应的矩阵是实对称矩阵，于是第 5 章的实对称矩阵正交对角化立刻派上用场：通过坐标变换，把交叉项消掉，看清二次型到底是椭圆、双曲线还是抛物面。',
  sections: [
    {
      id: 'quad-1', num: '6.1', title: '二次型及其矩阵表示：交叉项为什么要除以 2',
      subtitle: String.raw`任何二次型都能写成 $f(\boldsymbol{x})=\boldsymbol{x}^{\mathrm{T}}A\boldsymbol{x}$，其中 $A$ 是实对称矩阵；平方项放对角，交叉项系数对半分。`,
      minutes: 14, importance: 3,
      tags: ['二次型', '实对称矩阵', '标准形', '规范形', '惯性指数'],
      intro: '二次型只含平方项和交叉项，没有一次项和常数项。把二次型写成矩阵形式，最大的好处是：二次型的很多性质（正定性、规范形、最值）都变成了实对称矩阵的性质。',
      objectives: [
        '会由二次型写出对应的实对称矩阵 $A$，也会由 $A$ 写出二次型',
        '知道二次型的秩就是矩阵 $A$ 的秩',
        '分清标准形与规范形，知道正惯性指数 $p$、负惯性指数 $q$、秩 $r=p+q$',
        '知道二次型经可逆线性变换后的矩阵合同关系'
      ],
      content: String.raw`
<h3><span class="h-num">01</span>二次型与它的矩阵</h3>
<p>$n$ 元二次型是形如</p>
<div class="formula-card">
  $$f(x_1,\ldots,x_n)=\sum_{i=1}^n\sum_{j=1}^n a_{ij}x_ix_j
  =\boldsymbol{x}^{\mathrm{T}}A\boldsymbol{x},\qquad A^{\mathrm{T}}=A.$$
  <div class="fc-note">写矩阵口诀：<strong>平方项 $x_i^2$ 的系数放在 $a_{ii}$；交叉项 $x_ix_j$ 的系数对半分，放在 $a_{ij}$ 和 $a_{ji}$（$i\ne j$）。</strong>这样 $A$ 必为实对称矩阵，而且由二次型唯一确定。</div>
</div>
<p>例如 $f(x_1,x_2,x_3)=2x_1^2+5x_2^2+5x_3^2+4x_1x_2-4x_1x_3-8x_2x_3$ 的矩阵是</p>
<div class="formula-card">
  $$A=\begin{pmatrix}2&2&-2\\2&5&-4\\-2&-4&5\end{pmatrix}.$$
  <div class="fc-note">$x_1x_2$ 系数 4 分半得 $a_{12}=a_{21}=2$；$x_1x_3$ 系数 $-4$ 分半得 $-2$；$x_2x_3$ 系数 $-8$ 分半得 $-4$。</div>
</div>
<div class="lab-slot" data-lab="quadratic-lab"></div>

<h3><span class="h-num">02</span>标准形、规范形与惯性指数</h3>
<div class="formula-card">
  <div class="fc-title">三个核心概念</div>
  $$\begin{aligned}
  &\text{标准形：只含平方项}\quad f=d_1y_1^2+d_2y_2^2+\cdots+d_ny_n^2;\\
  &\text{规范形：系数只取 }1,-1,0\quad f=y_1^2+\cdots+y_p^2-y_{p+1}^2-\cdots-y_{p+q}^2;\\
  &p=\text{正惯性指数（正平方项个数）},\quad q=\text{负惯性指数（负平方项个数）},\quad r=p+q=\text{秩}.
  \end{aligned}$$
  <div class="fc-note">标准形不唯一（系数可以通过伸缩坐标改变），规范形唯一；但无论如何换坐标，正、负惯性指数 $p,q$ 都不变（惯性定理）。</div>
</div>
<div class="callout plain"><span class="callout-label">大白话</span>二次型的矩阵 $A$ 是一个“碗”或“马鞍”的形状说明书：正惯性指数 $p$ 是有几个方向“向上弯”，负惯性指数 $q$ 是有几个方向“向下弯”，零特征值对应“平的方向”。规范形就是把这个碗的每个方向统一调成标准曲率 $+1$ 或 $-1$，形状的“正负号个数”不会因换坐标而改变。</div>

<h3><span class="h-num">03</span>可逆线性变换与合同</h3>
<p>作可逆线性变换 $\boldsymbol{x}=C\boldsymbol{y}$（$C$ 可逆），则</p>
<div class="formula-card">
  $$f(\boldsymbol{x})=\boldsymbol{x}^{\mathrm{T}}A\boldsymbol{x}=(C\boldsymbol{y})^{\mathrm{T}}A(C\boldsymbol{y})=\boldsymbol{y}^{\mathrm{T}}(C^{\mathrm{T}}AC)\boldsymbol{y}.$$
  <div class="fc-note">新矩阵 $B=C^{\mathrm{T}}AC$，称 $A$ 与 $B$ <span class="term">合同</span>。若 $C$ 还是正交矩阵（$C^{-1}=C^{\mathrm{T}}$），则 $C^{\mathrm{T}}AC=C^{-1}AC$，此时既合同又相似。</div>
</div>

<div class="callout life"><span class="callout-label">生活化案例</span>手机屏幕上的一个二次型 $f(x,y)=x^2+xy+y^2$ 描述一个斜着的椭圆。如果直接把 $x,y$ 当成横纵坐标，椭圆是歪的；旋转坐标系到椭圆的主轴方向后，交叉项 $xy$ 消失，方程变成标准的 $a u^2+b v^2=1$。旋转不改变形状，只改变描述方式——这就是“正交变换化标准形”。</div>

<div class="callout exam"><span class="callout-label">考试视角</span>期末和考研都常考：由二次型写矩阵、由矩阵写二次型；判断规范形；已知规范形反求参数。写矩阵时“交叉项系数除以 2”是最常见的失分点，务必检查 $A$ 是否对称。</div>
`,
      recite: [
        { q: '二次型的矩阵如何写？交叉项系数怎么处理？', a: String.raw`平方项 $x_i^2$ 的系数放在矩阵的 $a_{ii}$；交叉项 $x_ix_j$ 的系数平均分给 $a_{ij}$ 和 $a_{ji}$，即各取一半，使矩阵为实对称矩阵。` },
        { q: '标准形与规范形有什么区别？', a: String.raw`标准形只含平方项，系数可以是任意实数；规范形进一步把正系数化为 1、负系数化为 $-1$，系数只取 $1,-1,0$。` },
        { q: '正惯性指数、负惯性指数与秩有什么关系？', a: String.raw`$p$ 是规范形中 $+1$ 的个数，$q$ 是 $-1$ 的个数，$r=p+q$ 是二次型矩阵的秩。` },
        { q: String.raw`可逆线性变换 $\boldsymbol{x}=C\boldsymbol{y}$ 下，二次型的矩阵如何变化？`, a: String.raw`由 $A$ 变为 $C^{\mathrm{T}}AC$，即 $A$ 与 $C^{\mathrm{T}}AC$ 合同。` }
      ],
      examples: [
        {
          title: '由二次型写矩阵，再算 $f$ 的值',
          prompt: String.raw`设 $f(x_1,x_2,x_3)=x_1^2+4x_2^2+4x_3^2-4x_1x_2$。写出它的矩阵 $A$，并验证 $f=\boldsymbol{x}^{\mathrm{T}}A\boldsymbol{x}$；求 $f(1,1,1)$。`,
          steps: [
            String.raw`平方项系数：$a_{11}=1,a_{22}=4,a_{33}=4$。`,
            String.raw`交叉项只有 $-4x_1x_2$，系数 $-4$ 对半分：$a_{12}=a_{21}=-2$；其余交叉项系数为 0。`,
            String.raw`所以 $A=\begin{pmatrix}1&-2&0\\-2&4&0\\0&0&4\end{pmatrix}$。`,
            String.raw`展开验证：$\boldsymbol{x}^{\mathrm{T}}A\boldsymbol{x}=x_1(x_1-2x_2)+x_2(-2x_1+4x_2)+x_3(4x_3)=x_1^2-4x_1x_2+4x_2^2+4x_3^2$，与 $f$ 一致。`,
            String.raw`代入 $(1,1,1)$：$f=1^2+4+4-4=5$。`
          ],
          answer: String.raw`$A=\begin{pmatrix}1&-2&0\\-2&4&0\\0&0&4\end{pmatrix}$；$f(1,1,1)=5$。`,
          tip: '写完矩阵后一定检查 $a_{ij}=a_{ji}$；交叉项系数忘记除以 2 是最高频错误。'
        }
      ],
      pitfalls: [
        '把交叉项 $4x_1x_2$ 的系数直接写成 $a_{12}=4$，正确应为 2（对称位置各 2）。',
        '二次型的矩阵不唯一？如果允许非对称矩阵确实不唯一，但标准做法规定取实对称矩阵，此时唯一。',
        '把二次型的秩与矩阵的秩割裂：它们就是一回事。'
      ],
      summary: [
        String.raw`二次型 $\iff$ 实对称矩阵 $A$：平方项进对角，交叉项对半分。`,
        '标准形、规范形、惯性指数 $p,q$；秩 $r=p+q$。',
        String.raw`可逆变换 $\boldsymbol{x}=C\boldsymbol{y}$：$A\mapsto C^{\mathrm{T}}AC$（合同）。`
      ]
    },
    {
      id: 'quad-2', num: '6.2', title: '化二次型为标准形：正交变换法与配方法',
      subtitle: '正交变换法保持几何形状，标准形系数是特征值；配方法计算快，但标准形不唯一。',
      minutes: 18, importance: 3,
      tags: ['正交变换法', '配方法', '标准形', '特征值法', '拉格朗日配方法'],
      intro: '化二次型为标准形有两条主线：一是用正交变换，把矩阵实对称正交对角化；二是用配方法（拉格朗日法），通过配平方逐步消去交叉项。前者给出几何上最自然的“主轴标准形”，后者考试中算得快。',
      objectives: [
        '熟练掌握正交变换法的完整步骤：特征值 → 特征向量 → 正交化、单位化 → $Q$ → 标准形',
        '知道正交变换法下标准形的系数就是 $A$ 的特征值，平方项顺序与 $Q$ 的列对应',
        String.raw`掌握配方法：有平方项时先集中配方，只有交叉项时先做 $x_1=y_1+y_2,\ x_2=y_1-y_2$ 型变换`,
        String.raw`知道 $\det A$、秩、惯性指数在标准形中的体现，并能判断二次曲面类型`
      ],
      content: String.raw`
<div class="callout plain"><span class="callout-label">大白话</span>化标准形就是“把歪着的二次型摆正”：正交变换法像把相机转到物体的主轴方向拍照，形状不变，只把交叉项“拍正”，因此标准形系数就是特征值；配方法像直接做代数变形，通过换变量把交叉项一点点配掉，算得快但标准形不唯一。</div>

<h3><span class="h-num">01</span>方法一：正交变换法（保持形状）</h3>
<ol class="step-list">
  <li>写出二次型的矩阵 $A$（实对称）。</li>
  <li>求 $A$ 的特征值 $\lambda_1,\ldots,\lambda_n$。</li>
  <li>求每个特征值的线性无关特征向量；重根内部做施密特正交化。</li>
  <li>所有特征向量单位化，按列拼成正交矩阵 $Q$。</li>
  <li>作正交变换 $\boldsymbol{x}=Q\boldsymbol{y}$，则 $f=\lambda_1y_1^2+\lambda_2y_2^2+\cdots+\lambda_ny_n^2$，其中 $\lambda_i$ 与 $Q$ 的第 $i$ 列对应。</li>
</ol>
<div class="formula-card">
  $$\boldsymbol{x}=Q\boldsymbol{y},\ Q^{\mathrm{T}}AQ=\Lambda=\operatorname{diag}(\lambda_1,\ldots,\lambda_n)
  \ \Longrightarrow\ f=\boldsymbol{y}^{\mathrm{T}}\Lambda\boldsymbol{y}=\lambda_1y_1^2+\cdots+\lambda_ny_n^2.$$
  <div class="fc-note">正交变换对应坐标系的旋转/镜像，不改变曲面的形状（只把坐标轴转到主轴方向），所以标准形中的系数就是特征值。</div>
</div>
<div class="lab-slot" data-lab="quadratic-lab"></div>

<h3><span class="h-num">02</span>方法二：配方法（拉格朗日法，计算快）</h3>
<ol class="step-list">
  <li>如果二次型含某个平方项（如 $x_1^2$），把所有含 $x_1$ 的项集中起来配成完全平方：$a(x_1+\cdots)^2+\text{剩余}$。</li>
  <li>对剩余部分继续配平方，直到没有交叉项。</li>
  <li>如果二次型只有交叉项（如 $2x_1x_2$），先做可逆变换 $x_1=y_1+y_2,\ x_2=y_1-y_2$，产生平方项后再配方。</li>
  <li>令配方中的括号分别为新变量 $y_1,y_2,\ldots$，得到标准形。</li>
</ol>
<div class="formula-card">
  $$f=x_1^2+2x_1x_2+2x_2^2=(x_1+x_2)^2+x_2^2.$$
  <div class="fc-note">令 $y_1=x_1+x_2,\ y_2=x_2$（这是可逆变换），则 $f=y_1^2+y_2^2$。</div>
</div>
<div class="callout warn"><span class="callout-label">易错提醒</span>配方法得到的标准形不唯一（不同配法、不同顺序系数可能不同），但正、负惯性指数一定相同。另外，配方法所对应的变换 $\boldsymbol{x}=C\boldsymbol{y}$ 只是可逆，不一定正交；如果题目要求“正交变换”，必须用特征值法。题目若只说“可逆线性变换”，配方法即可。</div>

<h3><span class="h-num">03</span>标准形与曲面类型</h3>
<p>若二次型经过正交变换化为 $f=\lambda_1y_1^2+\lambda_2y_2^2$，则方程 $f=1$：</p>
<ul>
  <li>两个特征值都为正（$p=2$）：椭圆；</li>
  <li>一正一负（$p=1,q=1$）：双曲线；</li>
  <li>有一个为 0（$p=1,q=0$，$r=1$）：两条平行直线（$y_1=\pm 1/\sqrt{\lambda_1}$）。</li>
</ul>
<p>三元情形 $f(x_1,x_2,x_3)=1$：$p=3$ 椭球面；$p=2,q=1$ 单叶双曲面；$p=1,q=2$ 双叶双曲面；$p=2,q=0$（秩 2）椭圆柱面；$p=1,q=1$ 双曲柱面；$p=1,q=0$（秩 1）两张平行平面。判断时看正负惯性指数和秩，不要只看标准形系数的具体数值。</p>

<div class="callout life"><span class="callout-label">生活化案例</span>在统计学中，一组数据的波动大小可以用二次型表示。正交变换法相当于把坐标系旋转到数据的主轴方向（主成分），标准形系数就是各主成分方向上的方差。保留最大的几个方差、丢掉小的，就实现了数据降维，同时尽量保留原来的几何形状信息。</div>

<div class="callout exam"><span class="callout-label">考试视角</span>期末必考大题：“求一个正交变换 $\boldsymbol{x}=Q\boldsymbol{y}$，把二次型化为标准形”，有时还会问 $f=1$ 表示什么曲面。考研也高频考查，且常与“已知标准形/规范形反求参数”“正交变换矩阵不唯一”结合。计算时一定先写清 $A$，按步骤求特征值和特征向量。</div>
`,
      recite: [
        { q: '用正交变换法化二次型为标准形的步骤是什么？', a: String.raw`写矩阵 $A$ → 求特征值 → 求特征向量 → 重根内部正交化 → 单位化并拼成正交矩阵 $Q$ → 令 $\boldsymbol{x}=Q\boldsymbol{y}$，得 $f=\sum\lambda_i y_i^2$，系数与 $Q$ 的列顺序对应。` },
        { q: '正交变换法得到的标准形系数是什么？', a: String.raw`就是二次型矩阵 $A$ 的特征值；平方项的排列顺序与 $Q$ 中特征向量的排列顺序一致。` },
        { q: '配方法的基本思路是什么？只有交叉项时怎么办？', a: String.raw`有平方项时先把含某个变量的项集中配成完全平方，逐步消去交叉项；只有交叉项时先作 $x_1=y_1+y_2,\ x_2=y_1-y_2$ 等可逆变换产生平方项，再配方。` },
        { q: '正交变换法与配方法得到的标准形有什么区别？', a: String.raw`配方法得到的是可逆变换下的标准形，不唯一，变换矩阵一般不正交；正交变换法得到的是正交变换下的标准形，系数为特征值，保持几何形状。两者惯性指数相同。` }
      ],
      examples: [
        {
          title: '正交变换法：含重根的二次型',
          prompt: String.raw`用正交变换把 $f=2x_1^2+5x_2^2+5x_3^2+4x_1x_2-4x_1x_3-8x_2x_3$ 化为标准形。`,
          steps: [
            String.raw`二次型矩阵 $A=\begin{pmatrix}2&2&-2\\2&5&-4\\-2&-4&5\end{pmatrix}$。`,
            String.raw`求特征值：$|\lambda E-A|=(\lambda-1)^2(\lambda-10)$，得 $\lambda_1=\lambda_2=1,\lambda_3=10$。`,
            String.raw`对 $\lambda=1$：$(A-E)\to\begin{pmatrix}1&2&-2\\0&0&0\\0&0&0\end{pmatrix}$，基础解系 $\boldsymbol{\xi}_1=(-2,1,0)^{\mathrm{T}},\ \boldsymbol{\xi}_2=(2,0,1)^{\mathrm{T}}$；正交化得 $\boldsymbol{\eta}_1=(-2,1,0)^{\mathrm{T}},\ \boldsymbol{\eta}_2=(2,4,5)^{\mathrm{T}}$；单位化得 $\boldsymbol{q}_1=\frac1{\sqrt5}(-2,1,0)^{\mathrm{T}},\ \boldsymbol{q}_2=\frac1{3\sqrt5}(2,4,5)^{\mathrm{T}}$。`,
            String.raw`对 $\lambda=10$：基础解系 $\boldsymbol{\xi}_3=(-1,-2,2)^{\mathrm{T}}$，单位化 $\boldsymbol{q}_3=\frac13(-1,-2,2)^{\mathrm{T}}$。`,
            String.raw`令 $Q=(\boldsymbol{q}_1,\boldsymbol{q}_2,\boldsymbol{q}_3)$，作正交变换 $\boldsymbol{x}=Q\boldsymbol{y}$，则 $f=y_1^2+y_2^2+10y_3^2$。`
          ],
          answer: String.raw`$f=y_1^2+y_2^2+10y_3^2$，其中 $Q$ 的列为上述 $\boldsymbol{q}_1,\boldsymbol{q}_2,\boldsymbol{q}_3$（正交变换不唯一）。`,
          tip: String.raw`重根特征向量正交化后，必须重新单位化；$\lambda=10$ 的特征向量自动与 $\boldsymbol{q}_1,\boldsymbol{q}_2$ 正交。`
        },
        {
          title: '配方法：没有平方项也能配',
          prompt: String.raw`用配方法化二次型 $f=2x_1x_2+2x_1x_3-2x_2x_3$ 为标准形。`,
          steps: [
            String.raw`没有平方项。先令 $x_1=y_1+y_2,\ x_2=y_1-y_2,\ x_3=y_3$（可逆变换）。`,
            String.raw`代入：$2(y_1+y_2)(y_1-y_2)+2(y_1+y_2)y_3-2(y_1-y_2)y_3=2y_1^2-2y_2^2+4y_2y_3$。`,
            String.raw`对含 $y_2$ 的项配方：$-2(y_2^2-2y_2y_3)=-2[(y_2-y_3)^2-y_3^2]=-2(y_2-y_3)^2+2y_3^2$。`,
            String.raw`所以 $f=2y_1^2-2(y_2-y_3)^2+2y_3^2$。令 $z_1=y_1,\ z_2=y_2-y_3,\ z_3=y_3$，得标准形 $f=2z_1^2-2z_2^2+2z_3^2$。`
          ],
          answer: String.raw`$f=2z_1^2-2z_2^2+2z_3^2$（标准形不唯一；规范形为 $z_1^2-z_2^2+z_3^2$，$p=2,q=1$）。`,
          tip: '配方法只需保证每一步变换都可逆；不必执着于正交。最终可以用惯性指数是否一致来检验。'
        }
      ],
      pitfalls: [
        '正交变换法中把特征值顺序与 $Q$ 的列顺序弄乱。',
        '配方法配方时符号出错：$(y_2-y_3)^2=y_2^2-2y_2y_3+y_3^2$，提出 $-2$ 后要注意常数项。',
        '题目要求“正交变换”却只用了配方法；或者要求“可逆线性变换”却花时间求正交矩阵（不扣分但浪费时间）。'
      ],
      summary: [
        String.raw`正交变换法：$Q^{\mathrm{T}}AQ=\Lambda$，$f=\sum\lambda_i y_i^2$，系数是特征值。`,
        '配方法：有平方项直接配；只有交叉项先做 $x_1=y_1+y_2,x_2=y_1-y_2$。',
        '标准形不唯一，但 $p,q,r$ 唯一；曲面类型看 $p,q,r$。'
      ]
    },
    {
      id: 'quad-3', num: '6.3', title: '规范形、合同与惯性定理：只看正负号',
      subtitle: '无论怎么换坐标，正平方项个数 $p$ 和负平方项个数 $q$ 都不变；合同只看秩和惯性指数，相似看特征值。',
      minutes: 14, importance: 3,
      tags: ['规范形', '惯性定理', '矩阵合同', '等价相似合同', '惯性指数'],
      intro: '标准形可以有很多种，但规范形唯一。为什么？因为无论怎样做可逆线性变换，二次型“正的方向有几个、负的方向有几个”是拓扑/几何上不变的本质。这就是惯性定理，也是合同分类的依据。',
      objectives: [
        '会把标准形化为规范形，写出正负惯性指数',
        '理解惯性定理：可逆线性变换不改变 $p,q$',
        '记住两个实对称矩阵合同的充要条件：秩相同且正、负惯性指数相同',
        '能区分矩阵的等价、相似、合同、正交相似，知道各自保持的不变量'
      ],
      content: String.raw`
<h3><span class="h-num">01</span>规范形与惯性定理</h3>
<div class="formula-card">
  <div class="fc-title">惯性定理</div>
  $$\text{二次型 }f(\boldsymbol{x})=\boldsymbol{x}^{\mathrm{T}}A\boldsymbol{x}\text{ 经任意可逆线性变换化为标准形后，}$$
  $$\text{正平方项的个数 }p\text{ 和负平方项的个数 }q\text{ 保持不变（与变换无关）}.$$
  <div class="fc-note">于是可以进一步令 $z_i=\sqrt{|d_i|}y_i$，把标准形化为唯一的规范形：$f=z_1^2+\cdots+z_p^2-z_{p+1}^2-\cdots-z_{p+q}^2$。</div>
</div>
<p>标准形不唯一，规范形唯一（允许重新排列变量顺序时，“$p$ 个 $+1$，$q$ 个 $-1$，其余 0”是唯一的）。因此，看到两个标准形只要数一数正负号个数是否一致，就能判断它们是否等价（在可逆变换意义下）。</p>

<h3><span class="h-num">02</span>矩阵合同</h3>
<div class="formula-card">
  <div class="fc-title">实对称矩阵合同的充要条件</div>
  $$A\simeq B\ (\text{合同})\iff\exists\text{ 可逆 }C,\ B=C^{\mathrm{T}}AC
  \iff r(A)=r(B),\ p_A=p_B,\ q_A=q_B.$$
  <div class="fc-note">惯性定理说明：合同保持秩与正负惯性指数；反过来，两个实对称矩阵若秩和惯性指数相同，它们都合同于同一个规范形对角阵 $\operatorname{diag}(E_p,-E_q,O)$，所以彼此合同。</div>
</div>
<div class="lab-slot" data-lab="quadratic-lab"></div>

<h3><span class="h-num">03</span>一张表分清四种矩阵关系</h3>
<div class="table-scroll">
  <table>
    <thead><tr><th>关系</th><th>定义式</th><th>保持的不变量</th><th>典型用途</th></tr></thead>
    <tbody>
      <tr><td>等价</td><td>$PAQ=B$（$P,Q$ 可逆）</td><td>秩、同型</td><td>初等变换、标准形 $\begin{pmatrix}E_r&O\\O&O\end{pmatrix}$</td></tr>
      <tr><td>相似</td><td>$P^{-1}AP=B$（$P$ 可逆）</td><td>特征多项式、特征值、迹、行列式、秩</td><td>对角化、$A^n$、特征值问题</td></tr>
      <tr><td>合同</td><td>$C^{\mathrm{T}}AC=B$（$C$ 可逆）</td><td>秩、正负惯性指数（对称矩阵）</td><td>二次型化标准形/规范形</td></tr>
      <tr><td>正交相似</td><td>$Q^{\mathrm{T}}AQ=Q^{-1}AQ=B$（$Q$ 正交）</td><td>特征值，且 $A$ 为实对称时 $B$ 为对角阵</td><td>实对称矩阵正交对角化、主轴</td></tr>
    </tbody>
  </table>
</div>
<div class="callout warn"><span class="callout-label">易错提醒</span>“合同”不要求特征值相同！例如 $\operatorname{diag}(1,1)$ 与 $\operatorname{diag}(4,1)$ 合同（都正定，$p=2$），但特征值不同、不相似。反过来，“相似”也不一定是合同（一般矩阵连对称都不是，谈不上二次型合同）。只有当 $A$ 是实对称矩阵、$Q$ 是正交矩阵时，$Q^{\mathrm{T}}AQ=Q^{-1}AQ$ 才同时是合同和相似。</div>

<div class="callout plain"><span class="callout-label">大白话</span>把二次型想成一个可以任意拉伸/压缩坐标轴（可逆变换）的橡皮碗。你可以把碗拉得又宽又扁（改变标准形系数），但只要它是“两个方向向上、一个方向向下”，无论怎么拉，正负方向个数不变。合同分类只看“几个正、几个负、几个平”，相似分类则更严格，要看具体的伸缩倍数（特征值）。</div>

<div class="callout life"><span class="callout-label">生活化案例</span>同样是“单叶双曲面”，无论你在哪个实验室坐标系下测量，它的方程可能长得很不一样（标准形系数不同），但正惯性指数 2、负惯性指数 1 这个“签名”不变。惯性指数就像曲面的“拓扑身份证”，合同变换只是换了一副眼镜，没有改变曲面的本质类型。</div>

<div class="callout exam"><span class="callout-label">考试视角</span>期末常考：由标准形写规范形、判断两个二次型是否等价/矩阵是否合同；已知合同求参数范围。考研选择题爱考“等价、相似、合同、正交相似”的辨析（如 2022 年数学二第 8 题），以及“规范形为 $y_1^2$”反求矩阵参数（如 2026 年数学二第 16 题）。</div>
`,
      recite: [
        { q: '惯性定理的内容是什么？', a: String.raw`二次型经任意可逆线性变换化为标准形后，正平方项个数 $p$ 与负平方项个数 $q$ 保持不变；因此规范形唯一。` },
        { q: '两个实对称矩阵合同的充要条件是什么？', a: String.raw`秩相同且正、负惯性指数分别相同（等价地，$B=C^{\mathrm{T}}AC$ 对某可逆矩阵 $C$ 成立）。` },
        { q: '等价、相似、合同分别保持什么核心不变量？', a: String.raw`等价保持秩（同型）；相似保持特征值（从而迹、行列式、秩）；合同保持秩与正负惯性指数。` },
        { q: '正交相似与合同、相似是什么关系？', a: String.raw`若 $Q$ 为正交矩阵，则 $Q^{\mathrm{T}}AQ=Q^{-1}AQ$ 同时是合同和相似；当 $A$ 为实对称矩阵时，$Q^{\mathrm{T}}AQ$ 为对角矩阵。` },
        { q: '二次型 $f=y_1^2+y_2^2$（三元，$y_3$ 不出现）的正、负惯性指数和秩是多少？', a: String.raw`$p=2,\ q=0,\ r=2$；规范形就是 $y_1^2+y_2^2$，对应椭圆柱面。` }
      ],
      examples: [
        {
          title: '由标准形写规范形与惯性指数',
          prompt: String.raw`设二次型经正交变换化为 $f=2y_1^2-3y_2^2+4y_3^2$。写出它的规范形、正负惯性指数与秩，并说明方程 $f=1$ 表示什么曲面。`,
          steps: [
            String.raw`标准形中平方项系数：$2>0$，$-3<0$，$4>0$，正项 2 个、负项 1 个，所以 $p=2,\ q=1,\ r=3$。`,
            String.raw`规范形系数只保留正负号：$f=z_1^2-z_2^2+z_3^2$（重新排列变量顺序也可写成 $z_1^2+z_2^2-z_3^2$）。`,
            String.raw`$f=1$ 即 $z_1^2+z_2^2-z_3^2=1$，是单叶双曲面。`
          ],
          answer: String.raw`规范形 $z_1^2+z_2^2-z_3^2$（或 $z_1^2-z_2^2+z_3^2$）；$p=2,q=1,r=3$；$f=1$ 为单叶双曲面。`,
          tip: '规范形中变量顺序不影响结论；判断曲面时把正项放前面更直观。'
        },
        {
          title: '合同判定：参数范围',
          prompt: String.raw`设 $A=\operatorname{diag}(2,-1,0)$，$B=\operatorname{diag}(a,3,0)$。问 $a$ 满足什么条件时 $A$ 与 $B$ 合同？`,
          steps: [
            String.raw`$A$ 的特征值为 $2,-1,0$，所以 $r(A)=2,\ p_A=1,\ q_A=1$。`,
            String.raw`$B$ 是实对称矩阵，特征值为 $a,3,0$。若 $a=0$，则 $r(B)=1\ne2$，不合同。`,
            String.raw`若 $a>0$，则 $r(B)=2,\ p_B=2,\ q_B=0$，与 $A$ 的惯性指数不同，不合同。`,
            String.raw`若 $a<0$，则 $r(B)=2,\ p_B=1,\ q_B=1$，与 $A$ 相同，合同。`
          ],
          answer: String.raw`$a<0$。`,
          tip: '合同只看秩与正负惯性指数；不要把“特征值相同”当成合同条件。'
        }
      ],
      pitfalls: [
        '把“标准形相同”当成合同的条件；合同只要求惯性指数相同，标准形系数可以不同。',
        String.raw`认为合同的矩阵一定相似；例如 $\operatorname{diag}(1,1)$ 与 $\operatorname{diag}(4,1)$ 合同但不相似。`,
        '把规范形中的系数写成任意数；规范形的系数只能是 $1,-1,0$。'
      ],
      summary: [
        '惯性定理：可逆变换不改变 $p,q$；规范形唯一。',
        String.raw`实对称矩阵合同 $\iff$ 秩、$p$、$q$ 都相同。`,
        '等价看秩，相似看特征值，合同看惯性指数，正交相似要求正交且保持特征值。'
      ]
    },
    {
      id: 'quad-4', num: '6.4', title: '正定二次型与正定矩阵：一切方向都向上',
      subtitle: '正定就是“除原点外恒大于 0”；判定方法：特征值全正、顺序主子式全正、与单位矩阵合同。',
      minutes: 16, importance: 3,
      tags: ['正定二次型', '正定矩阵', '顺序主子式', '赫尔维茨定理', '半正定'],
      intro: '正定二次型是最像“开口向上的碗”的二次型：无论从哪个非零方向看，函数值都大于 0。它在最优化、统计学和物理稳定性里都极其重要。判断正定有三种常用武器：特征值、顺序主子式、合同于单位矩阵。',
      objectives: [
        '准确说出正定二次型/正定矩阵的定义',
        '熟记正定的等价条件：特征值全正、正惯性指数为 $n$、所有顺序主子式全大于 0、与 $E$ 合同',
        '会求参数范围使二次型正定；能判断半正定、负定、不定',
        '知道正定矩阵的必要性质：主对角线元素全正、行列式 $>0$、可逆'
      ],
      content: String.raw`
<h3><span class="h-num">01</span>正定的定义与几何图像</h3>
<div class="formula-card">
  <div class="fc-title">正定二次型 / 正定矩阵</div>
  $$f(\boldsymbol{x})=\boldsymbol{x}^{\mathrm{T}}A\boldsymbol{x}\text{ 正定}\iff\forall\boldsymbol{x}\ne\boldsymbol{0},\ f(\boldsymbol{x})>0.$$
  <div class="fc-note">$f(\boldsymbol{x})=x_1^2+x_2^2$ 正定（开口向上的旋转抛物面）；$f=x_1^2-x_2^2$ 不定（鞍面）；$f=x_1^2$ 半正定（槽形，沿 $x_2$ 轴方向为 0）。</div>
</div>
<div class="lab-slot" data-lab="quadratic-lab"></div>

<h3><span class="h-num">02</span>正定的等价判定（$n$ 元二次型，$A$ 为 $n$ 阶实对称矩阵）</h3>
<div class="formula-card">
  <div class="fc-title">正定的充要条件</div>
  $$\begin{aligned}
  &f\text{ 正定}\iff A\text{ 的全部特征值 }\lambda_i>0\\
  &\iff\text{正惯性指数 }p=n\iff A\simeq E\ (\text{与单位矩阵合同})\\
  &\iff A\text{ 的各阶顺序主子式全大于 }0\quad(\text{Sylvester / 赫尔维茨定理}).
  \end{aligned}$$
  <div class="fc-note">$k$ 阶顺序主子式是 $A$ 的左上角 $k\times k$ 子式的行列式：$\Delta_1=a_{11},\ \Delta_2=\begin{vmatrix}a_{11}&a_{12}\\a_{21}&a_{22}\end{vmatrix},\ \ldots,\ \Delta_n=|A|$。</div>
</div>
<div class="callout plain"><span class="callout-label">大白话</span>把二次型想成一张“地形图”：正定 = 原点是一个严格的谷底，朝任何方向走都会升高；半正定 = 谷底可能是一条沟（有些方向走上去高度不变）；负定 = 原点在严格山顶；不定 = 原点像马鞍，有的方向上升、有的方向下降。判断是不是“处处向上”，最方便的办法是检查所有特征值是否都大于 0，或者用顺序主子式一路验到底。</div>

<h3><span class="h-num">03</span>几个好用的结论与区分</h3>
<ul>
  <li><strong>必要条件：</strong>正定矩阵的主对角线元素全大于 0，行列式大于 0，矩阵可逆；但“主对角线全正”或“行列式大于 0”都<strong>不能</strong>推出正定。</li>
  <li><strong>负定：</strong>$-A$ 正定 $\iff$ 特征值全负 $\iff$ 奇数阶顺序主子式为负、偶数阶为正。</li>
  <li><strong>半正定：</strong>特征值全 $\ge0$（可含 0）。判定半正定最稳妥的是“所有主子式均 $\ge0$”；<strong>只验证顺序主子式 $\ge0$ 是不够的</strong>（例如 $\operatorname{diag}(0,-1)$ 的顺序主子式为 $0,0$，但它不是半正定）。</li>
  <li><strong>合同保持正定性：</strong>若 $A$ 正定，$C$ 可逆，则 $C^{\mathrm{T}}AC$ 也正定（因为 $x\ne0\Rightarrow Cx\ne0\Rightarrow x^{\mathrm{T}}C^{\mathrm{T}}ACx=(Cx)^{\mathrm{T}}A(Cx)>0$）。</li>
  <li><strong>与特征值结合：</strong>实对称矩阵 $A$ 正定 $\iff$ 所有特征值 $>0$；$A+2E$ 正定且特征值 $\lambda_i+2>2$；对 $A^2$，特征值为 $\lambda_i^2\ge0$，$A^2$ 正定 $\iff A$ 没有零特征值 $\iff A$ 可逆。</li>
</ul>

<div class="callout warn"><span class="callout-label">易错提醒</span>① 顺序主子式判定只适用于“正定”，不要用它直接判定半正定（半正定需要所有主子式 $\ge0$，或有零特征值）。② 只算 $|A|>0$ 不够，要每一个顺序主子式都大于 0。③ 矩阵正定首先必须是实对称矩阵；非对称矩阵不谈正定。④ 负定矩阵的顺序主子式符号是 $(-1)^k$ 交替，不是全负。</div>

<div class="callout life"><span class="callout-label">生活化案例</span>在机器学习里，损失函数在最小值点附近的二阶导数矩阵（Hessian 矩阵）如果正定，就像“碗底”，梯度下降会稳定地滑向最小值；如果只是半正定，可能有平坦的沟；如果不定，就是马鞍点，算法可能卡住或走偏。判断正定，就是判断优化问题“好不好解”。</div>

<div class="callout exam"><span class="callout-label">考试视角</span>期末必考：求参数范围使二次型正定（用顺序主子式列不等式组）；证明正定矩阵的性质（如 $A+2E$ 的行列式不等式、$A^2$ 正定条件）。考研中常把正定与特征值、合同、规范形、$A^2$ 结合考（如 2026 年数二第 16 题：规范形为 $y_1^2$ 推出 $AA^{\mathrm{T}}$ 半正定且秩 1）。</div>
`,
      recite: [
        { q: '正定二次型的定义是什么？', a: String.raw`对任意 $\boldsymbol{x}\ne\boldsymbol{0}$，都有 $f(\boldsymbol{x})=\boldsymbol{x}^{\mathrm{T}}A\boldsymbol{x}>0$；此时称 $A$ 为正定矩阵（$A$ 为实对称矩阵）。` },
        { q: '正定矩阵有哪些充要条件？', a: String.raw`特征值全大于 0；正惯性指数 $p=n$；与单位矩阵 $E$ 合同；各阶顺序主子式全大于 0。` },
        { q: '顺序主子式判定正定的内容是什么？', a: String.raw`$A$ 的各阶顺序主子式 $\Delta_1,\ldots,\Delta_n$ 全部大于 0 $\iff A$ 正定（Sylvester 定理）。` },
        { q: '负定矩阵如何判定？', a: String.raw`$-A$ 正定；等价地，特征值全为负；等价地，奇数阶顺序主子式为负、偶数阶顺序主子式为正。` },
        { q: '$A$ 正定时，$A$ 的主对角线元素和行列式有什么性质？', a: String.raw`主对角线元素全大于 0，行列式大于 0（且所有顺序主子式均大于 0）；但仅凭这两点不能反推正定。` },
        { q: '实对称矩阵 $A$ 满足 $A^2$ 正定的充要条件是什么？', a: String.raw`$A$ 可逆（即 $A$ 没有零特征值）。因为 $A^2$ 的特征值为 $\lambda_i^2\ge0$，全正 $\iff$ 所有 $\lambda_i\ne0$。` }
      ],
      examples: [
        {
          title: '用顺序主子式求参数范围',
          prompt: String.raw`设 $f(x_1,x_2,x_3)=x_1^2+4x_2^2+2x_3^2+2ax_1x_2+2x_2x_3$ 正定，求 $a$ 的取值范围。`,
          steps: [
            String.raw`写出矩阵：平方项系数给对角元，交叉项 $2ax_1x_2$ 分半得 $a_{12}=a_{21}=a$，$2x_2x_3$ 分半得 $a_{23}=a_{32}=1$。所以 $A=\begin{pmatrix}1&a&0\\a&4&1\\0&1&2\end{pmatrix}$。`,
            String.raw`一阶顺序主子式：$\Delta_1=1>0$。`,
            String.raw`二阶顺序主子式：$\Delta_2=\begin{vmatrix}1&a\\a&4\end{vmatrix}=4-a^2>0\Rightarrow |a|<2$。`,
            String.raw`三阶顺序主子式：$\Delta_3=|A|=1\cdot(8-1)-a\cdot(2a-0)+0=7-2a^2>0\Rightarrow a^2<\dfrac72\Rightarrow |a|<\sqrt{\dfrac72}$。`,
            String.raw`取交集：$\left|a\right|<\sqrt{\dfrac72}$（它比 $|a|<2$ 更严格）。`
          ],
          answer: String.raw`$|a|<\sqrt{\dfrac72}$，即 $-\sqrt{\dfrac72}<a<\sqrt{\dfrac72}$。`,
          tip: '顺序主子式必须从左上角开始按 $1,2,3$ 阶依次算，不能跳着算，也不能用其他位置的主子式代替。'
        },
        {
          title: '正定矩阵与特征值：证明行列式不等式',
          prompt: String.raw`设 $A$ 为 $n$ 阶正定实对称矩阵，证明 $|A+2E|>2^n$。`,
          steps: [
            String.raw`$A$ 是实对称矩阵，存在正交矩阵 $Q$ 使 $Q^{\mathrm{T}}AQ=\Lambda=\operatorname{diag}(\lambda_1,\ldots,\lambda_n)$，其中 $\lambda_i>0$（正定）。`,
            String.raw`$Q^{\mathrm{T}}(A+2E)Q=\Lambda+2E=\operatorname{diag}(\lambda_1+2,\ldots,\lambda_n+2)$，所以 $A+2E$ 的特征值为 $\lambda_i+2$。`,
            String.raw`$|A+2E|=\prod_{i=1}^n(\lambda_i+2)$。因为每个 $\lambda_i>0$，所以 $\lambda_i+2>2$，从而 $\prod(\lambda_i+2)>2^n$。`
          ],
          answer: String.raw`证明见步骤，结论 $|A+2E|>2^n$ 成立。`,
          tip: '证明正定矩阵的行列式不等式，几乎都用“正交对角化 → 特征值 → 乘积”这条路线。'
        }
      ],
      pitfalls: [
        '只验证 $|A|>0$ 或主对角线元素 $>0$ 就断言正定；必须验证所有顺序主子式（或所有特征值）。',
        '把“顺序主子式”与“所有主子式”混淆：正定用顺序主子式全正即可；半正定需要所有主子式非负。',
        '求参数范围时忘记取所有不等式的交集，或把 $4-a^2>0$ 解成 $a>2$。',
        '忘记正定矩阵必须实对称；遇到 $A^TA$ 型矩阵，它天然是实对称半正定的。'
      ],
      summary: [
        String.raw`正定 $\iff$ 特征值全正 $\iff p=n\iff A\simeq E\iff$ 顺序主子式全正。`,
        '负定：$-A$ 正定（顺序主子式符号交替）。',
        String.raw`半正定：特征值全 $\ge0$，$A^2$ 正定 $\iff A$ 可逆。`
      ]
    }
  ]
});
