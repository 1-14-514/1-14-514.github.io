const $=q=>document.querySelector(q),pad=n=>String(n).padStart(2,'0');
const paths={book:'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',cube:'m12 2 9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5M12 12v10',quiz:'M9 5H5v16h14V5h-4M9 3h6v4H9zM8 14l3 3 5-6',save:'M6 3h12v18l-6-4-6 4Z',search:'M18 11a7.5 7.5 0 1 0-15 0 7.5 7.5 0 0 0 15 0Zm-2 5 5 5',down:'m6 9 6 6 6-6',next:'m9 5 7 7-7 7',check:'m4 12 5 5L20 6',right:'M3 12h17m-7-7 7 7-7 7',close:'m5 5 14 14M19 5 5 19',list:'M3 6h18M3 12h18M3 18h18',expand:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',move:'M12 2v20M2 12h20M9 5l3-3 3 3m4 4 3 3-3 3m-4 4-3 3-3-3m-4-4-3-3 3-3',reset:'M4 11a8 8 0 1 1 2 7M4 5v6h6',light:'M9 18c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9ZM10 22h4M12 18v-6',info:'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0ZM12 11v6M12 7v.5',file:'M5 2h9l5 5v15H5ZM14 2v6h5M9 12h6M9 16h5',warning:'M12 3 2 21h20ZM12 10v4M12 17v.3',eye:'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 0-6 0 3 3 0 1 0 6 0Z',formula:'M19 3H6l8 9-8 9h13M19 3v3m0 15v-3',menu:'M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5'};
function icon(name){return `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`}
const pages=[['lesson','book','章节复习'],['math','formula','公式速查'],['demo','cube','交互演示'],['quiz','quiz','随堂自测']];
const STORE='photogrammetry-review-v1';let data={last:3,done:[],saved:[],wrong:[]},memory=false;
try{Object.assign(data,JSON.parse(localStorage.getItem(STORE)))}catch{memory=true}
function save(){try{localStorage.setItem(STORE,JSON.stringify(data))}catch{memory=true}}
function toggle(arr,x){const i=arr.indexOf(x);if(i<0)arr.push(x);else arr.splice(i,1)}
const dialog=$('#popup'),main=$('main'),aside=$('aside');
let route,topic,tab=0,notice,filter=-1,round;
const cn='一二三四五六七八九';
const lessons=i=>sections.filter(s=>s.part===i);
const number=s=>s.id<=13?`第${s.id>=10?'十':''}${cn[s.id%10-1]||''}讲`:`数字摄影测量（${cn[s.id-14]}）`;
const cite=p=>/^\d/.test(p)?`汇编 P.${p}`:p;
function toast(text){clearTimeout(notice);$('#toast').textContent=text;$('#toast').classList.add('on');notice=setTimeout(()=>$('#toast').classList.remove('on'),1900)}
function sidebar(){
 const closed=[...aside.querySelectorAll('details:not([open])')].map(d=>+d.dataset.i);
 aside.innerHTML=`<div class="sidehead"><div class="row"><h2>复习进度</h2><b>${data.done.length}<span> / 17</span></b></div><div class="track"><i style="width:${data.done.length*100/17}%"></i></div></div>`+parts.map((p,i)=>`<details data-i="${i}" ${!closed.includes(i)||i===topic.part?'open':''}><summary><span>${p}</span>${icon('down')}</summary>${lessons(i).map(s=>`<a href="#lesson/${s.id}" class="chapter ${route==='lesson'&&s===topic?'active':''}"><em>${pad(s.id)}</em><span>${s.short}</span>${data.done.includes(s.id)?icon('check'):s===topic&&route==='lesson'?'<i></i>':''}</a>`).join('')}</details>`).join('')+`<button class="about" data-do="about">${icon('info')} 资料与使用说明</button>`;
}
function chrome(){
 $('nav').innerHTML=pages.map(([p,i,label])=>`<a href="#${p}${p==='lesson'?'/'+data.last:''}" class="${p===route?'active':''}">${icon(i)}${label}</a>`).join('');
 $('#saved').classList.toggle('on',route==='saved');sidebar();
}
$('#menu').innerHTML=icon('list');$('.search').innerHTML=icon('search')+'<span>搜索知识点</span><kbd>/</kbd>';$('#saved').innerHTML=icon('save');
function bookmark(k){const yes=data.saved.includes(k);return `<button class="bookmark ${yes?'on':''}" data-do="mark" data-key="${k}" aria-pressed="${yes}" aria-label="${yes?'取消收藏':'收藏'}" title="${yes?'取消收藏':'收藏'}">${icon('save')}</button>`}
function source(p){return `<small class="source" title="摄影测量复习资料汇编.pptx 或配套 HTML">${icon('file')}${cite(p)}</small>`}
function formulaCard(f,hero=false){return `<article class="card formula ${hero?'hero':''}" id="${f.key}">
 <div class="row"><h2>${icon('formula')}${hero?'核心公式':f.name}</h2>${bookmark(f.key)}</div>
 ${hero?`<h3>${f.name}</h3>`:''}<div class="math"><div>${f.math}</div></div>
 ${hero?`<div class="legend"><div><b>x, y</b>像点坐标</div><div><b>X, Y, Z</b>物点坐标</div><div><b>f</b>摄影机主距</div><div><b>Xₛ, Yₛ, Zₛ</b>摄影中心坐标</div><div><b>aᵢ, bᵢ, cᵢ</b>旋转矩阵的方向余弦</div></div>`:`<p>${f.hint}</p>`}
 <div class="row citation">${source(f.src)}${f.proof?`<button data-do="proof" data-key="${f.key}">${icon('eye')}查看原式</button>`:''}</div>
 ${route!=='lesson'?`<a class="backlink" href="#lesson/${f.id}">回到 ${sections[f.id-1].short} ${icon('next')}</a>`:''}</article>`}
function noteRows(s){return `<div class="notes">${s.notes.map(([name,n,p],i)=>`<div><em>${pad(i+1)}</em><div><h3>${name}</h3><p>${n}</p></div>${source(p)}</div>`).join('')}</div>`}
function warning(s){return `<div class="warn">${icon('warning')}<div><h3>易错提醒</h3><p>${s.trap[0]}</p>${source(s.trap[1])}</div></div>`}
function renderLesson(s){
 const done=data.done.includes(s.id),special=s.id===3;
 main.innerHTML=`<div class="crumb"><button data-do="about">复习手册</button>${icon('next')}${parts[s.part]}${icon('next')}<b>${number(s)}</b></div>
 <div class="row heading"><h1>${s.title}</h1><button data-do="done" class="complete ${done?'yes':''}">${icon('check')}${done?'已掌握':'标为已掌握'}</button></div>
 <div class="lead">${s.lead}</div>
 ${special?`<div class="duo">${formulaCard(s.forms[0],true)}${graphic()}</div>`:`<div class="row subline">${source(s.source)}${s.demo?`<button class="soft" data-do="demo" data-n="${s.demo}">${icon('cube')} ${demos[s.demo-1]} ${icon('expand')}</button>`:''}</div>`}
 <section class="card tabs"><div class="tabtop"></div><div id="tabcontent"></div></section>
 <div class="paging">${s.id>1?`<a href="#lesson/${s.id-1}">${icon('next')} 上一讲<span>${sections[s.id-2].short}</span></a>`:'<span></span>'}${s.id<17?`<a href="#lesson/${s.id+1}"><span>${sections[s.id].short}</span>下一讲 ${icon('next')}</a>`:'<a href="#quiz">综合自测 '+icon('right')+'</a>'}</div>
 <button data-do="about" class="foot">${icon('file')}《摄影测量复习资料汇编.pptx》 P.${s.pages} ${special?' · 定义与示意依第 71、74、83 页，符号参见共线条件方程 (2).html':''}</button>`;
 if(special)bindGraphic();lessonTab();
}
function lessonTab(){
 const s=topic,forms=s.forms.slice(s.id===3?1:0);
 $('.tabtop').innerHTML=[['light','知识要点'],['warning','易错辨析'],['quiz','章节自测']].map(([i,l],j)=>`<button data-do="tab" data-n="${j}" class="${j===tab?'active':''}">${icon(i)}${l}</button>`).join('');
 const el=$('#tabcontent');el.innerHTML=tab===0?noteRows(s)+forms.map(f=>formulaCard(f)).join('')+warning(s):tab===1?warning(s)+noteRows(s):'<div id="practice"></div>';
 if(tab===2)startQuiz(s.id);
}
function title(t,s){return `<h1>${t}</h1><p class="lead">${s}</p>`}
function mathList(){main.innerHTML=title('公式速查',`共 ${formulas.length} 组公式 · 点击书签收藏，查看原式可对照课件截图。`)+`<div class="filters">${['全部',...parts].map((p,i)=>`<button data-do="filter" data-n="${i-1}" class="${filter===i-1?'active':''}">${p}</button>`).join('')}</div>`+formulas.filter(f=>filter<0||sections[f.id-1].part===filter).map(f=>formulaCard(f)).join('')}
function demoList(){main.innerHTML=title('交互演示','7 个配套 HTML 演示，打开后可调节参数。演示中的示例值来自相应文件。')+`<div class="demoList">${demos.map((d,i)=>`<button class="card" data-do="demo" data-n="${i+1}"><em>${pad(i+1)}</em><span><b>${d}</b><small>${files[i]}.html</small></span>${icon('expand')}</button>`).join('')}</div>`}
function saved(){main.innerHTML=title('我的收藏',`已收藏 ${data.saved.length} 组公式 · ${memory?'仅本次打开有效':'保存在当前浏览器中'}`)+(data.saved.length?formulas.filter(f=>data.saved.includes(f.key)).map(f=>formulaCard(f)).join(''):'<a class="soft" href="#math">前往公式速查 '+icon('right')+'</a>')}
const questions=sections.flatMap(s=>s.quiz.map((q,i)=>({s,q,id:s.id+'-'+i})));
function shuffle(a){a=[...a];for(let j=a.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}return a}
function quizPage(){main.innerHTML=title('随堂自测','每讲 2 题，共 34 题。提交后可以对照讲义，错题答对后自动移出。')+`<div class="filters"><button class="active" data-do="start">综合练习</button><button data-do="start" data-n="-1" id="wrong"></button></div><div class="card" id="practice"></div>`;startQuiz(0)}
function startQuiz(mode){
 round={mode,i:0,score:0,pool:shuffle(questions.filter(q=>mode===-1?data.wrong.includes(q.id):!mode||q.s.id===mode))};
 if($('#wrong'))document.querySelectorAll('[data-do=start]').forEach(b=>b.classList.toggle('active',(+b.dataset.n||0)===mode));
 renderQuiz();
}
function renderQuiz(){
 const {mode,i,score,pool}=round,el=$('#practice');round.lock=false;
 if($('#wrong'))$('#wrong').textContent=`错题重练 (${data.wrong.length})`;
 if(!pool.length){el.innerHTML='<h2>当前没有错题</h2>可切回综合练习，或从左侧目录选择章节。';return}
 if(i===pool.length){el.innerHTML=`<h2>本轮答对 ${score} / ${i} 题</h2><button class="soft" data-do="start" data-n="${mode}">再练一次 ${icon('reset')}</button> <a class="soft" href="#lesson/${topic.id}">回到章节</a>`;return}
 const {s,q}=pool[i];el.innerHTML=`<small>${s.short}　·　${i+1} / ${pool.length}</small><h2>${q[0]}</h2>${shuffle([1,2,3]).map((k,j)=>`<button class="answer" data-do="answer" data-n="${k}"><em>${'ABC'[j]}</em>${q[k]}</button>`).join('')}<div id="feedback" role="status"></div>`;
}
function answer(n){
 if(round.lock)return;round.lock=true;const {id,q,s}=round.pool[round.i],ok=n===1,[,note,p]=s.notes[q[4]];
 if(ok)round.score++;
 if(data.wrong.includes(id)===ok)toggle(data.wrong,id);save();
 if($('#wrong'))$('#wrong').textContent=`错题重练 (${data.wrong.length})`;
 document.querySelectorAll('.answer').forEach(b=>{b.disabled=true;if(+b.dataset.n===1)b.classList.add('good');else if(+b.dataset.n===n)b.classList.add('bad')});
 $('#feedback').innerHTML=`<h3>${ok?'回答正确':'正确答案为「'+q[1]+'」'}</h3><p>${note}</p><div class="row">${source(p)}<button class="soft" data-do="next">${round.i+1===round.pool.length?'查看成绩':'下一题'} ${icon('right')}</button></div>`;
}
function render(){
 dialog.close();document.body.classList.remove('drawer');let [r,n,k]=location.hash.slice(1).split('/');route=['lesson','math','demo','quiz','saved'].includes(r)?r:'lesson';
 topic=sections[(route==='lesson'?+n:0)-1]||sections[data.last-1]||sections[2];data.last=topic.id;save();tab=0;filter=-1;chrome();
 ({lesson:renderLesson,math:mathList,demo:demoList,quiz:quizPage,saved})[route](topic);
 document.title=(route==='lesson'?topic.title:pages.find(p=>p[0]===route)?.[2]||'我的收藏')+' · 摄影测量学';
 scrollTo(0,0);if(k&&/^f\d+$/.test(k))document.getElementById(k)?.scrollIntoView({block:'center'});
 const a=$('.chapter.active');if(a&&a.getBoundingClientRect().bottom>innerHeight)aside.scrollTop+=a.getBoundingClientRect().top-innerHeight/2;
}
function pop(name,body,cls=''){
 dialog.className=cls;dialog.innerHTML=`<div class="row dialoghead"><h2>${name}</h2><button data-do="close" aria-label="关闭">${icon('close')}</button></div>${body}`;dialog.showModal();
}
dialog.onclose=()=>{if(!dialog.open)dialog.innerHTML=''};
function searchSite(){
 pop('搜索知识点',`<input type="search" placeholder="试试“后方交会”、“DEM”或页码" aria-label="搜索知识点"><div id="results"></div>`);
 const input=$('dialog input');input.focus();
 const index=[...sections.map(s=>[s.title,`#lesson/${s.id}`,number(s),[s.lead,...s.notes.flat(),...s.trap].join(' ')]),...formulas.map(f=>[f.name,`#lesson/${f.id}/${f.key}`,cite(f.src),f.math.replace(/<[^>]*>/g,'')+f.hint])];
 input.oninput=()=>{const q=input.value.trim().toLowerCase();$('#results').innerHTML=index.filter(row=>row.join(' ').toLowerCase().includes(q)).map(([name,url,label])=>`<a href="${url}">${name}<small>${label}</small></a>`).join('')||'<p>没有找到相关内容，请换一个关键词。</p>'};input.oninput();
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a');if(a){if(a.hash===location.hash)render();else dialog.close();return}
 const b=e.target.closest('[data-do]');if(!b)return;const {do:cmd,key}=b.dataset,n=+b.dataset.n||0;
 switch(cmd){
 case 'menu':document.body.classList.toggle('drawer');break;
 case 'search':searchSite();break;
 case 'saved':location.hash='saved';break;
 case 'done':toggle(data.done,topic.id);save();sidebar();b.classList.toggle('yes');b.innerHTML=icon('check')+(data.done.includes(topic.id)?'已掌握':'标为已掌握');if(memory)toast('当前浏览器无法保存，下次打开将重置');break;
 case 'mark':toggle(data.saved,key);save();if(route==='saved')saved();else b.outerHTML=bookmark(key);toast(data.saved.includes(key)?(memory?'已临时收藏':'已加入我的收藏'):'已取消收藏');break;
 case 'tab':tab=n;lessonTab();break;
 case 'filter':filter=n;mathList();break;
 case 'proof':{const f=formulas.find(x=>x.key===key);pop(f.name,`<div class="proof"><img src="proof/${f.proof}.webp" alt="${f.name}课件原式"><p>${f.hint}</p>《摄影测量复习资料汇编.pptx》第 ${f.proof} 页</div>`);break}
 case 'demo':pop(`演示 ${pad(n)} · ${files[n-1]}.html`,`<iframe title="${demos[n-1]}" src="demo/${pad(n)}.html"></iframe>`,'full');break;
 case 'close':dialog.close();break;
 case 'about':pop('资料与使用说明',`<div class="readme"><p>“汇编 P.” 对应《摄影测量复习资料汇编.pptx》的实际幻灯片序号，不是页脚的原稿编号。5 部分、17 个专题按第 3 页目录编排，内容为复习摘编。</p><p>标有 HTML 文件名的内容及演示来自同目录的 7 份配套文件。演示符号依各文件约定。讲义只使用所给资料，示意图不按比例绘制。自测题由所列知识点改编，非原卷。</p><p>第四讲另查《摄影测量（四） 共线方程的实用形式.ppt》。独立推导、汇编第 217 页矩阵下标与第 387 页均值下标已标记“资料未覆盖/待核对”。</p><p>按 / 搜索。点击书签收藏公式，在章节标题旁标记掌握情况。${memory?'当前浏览器无法持久保存记录。':'进度、收藏和错题只保存在本机浏览器。'}</p></div>`);break;
 case 'start':startQuiz(n);break;
 case 'answer':answer(n);break;
 case 'next':round.i++;renderQuiz();break;
 }
});
document.addEventListener('keydown',e=>{if(e.key==='/'&&!dialog.open){e.preventDefault();searchSite()}if(e.key==='Escape')document.body.classList.remove('drawer')});
window.addEventListener('hashchange',render);render();
