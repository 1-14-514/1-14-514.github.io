// 按汇编第 71、74、83 页绘制的几何示意。图内坐标只用于布局。
function graphic(){return `<section class="card diagram"><div class="row"><h2>${icon('cube')}共线几何示意</h2><button class="soft" data-do="demo" data-n="2">3D 演示 ${icon('expand')}</button></div>
 <div class="blueprint">
 <svg id="plot" viewBox="0 0 460 337" role="img" aria-label="投影中心 S，像点 a，物点 A 三点共线。可拖动物点 A。">
 <defs>
 <linearGradient id="earth" x2=".25" y2="1"><stop stop-color="#dcebf5"/><stop offset="1" stop-color="#b5d3ea"/></linearGradient>
 <linearGradient id="plate" x2=".4" y2="1"><stop stop-color="#ffe3c2"/><stop offset="1" stop-color="#ffb475"/></linearGradient>
 <pattern id="lines" width="38" height="27" patternUnits="userSpaceOnUse" patternTransform="matrix(1 .25 -1 .42 0 0)"><path d="M38 0H0V27" fill="none" stroke="#5086ad" stroke-opacity=".46"/></pattern>
 <marker id="arrow" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0 0 6 3 0 6" fill="#445d76"/></marker>
 <path id="land" d="M34 258 189 192 429 252 275 318Z"/>
 <clipPath id="cut"><use href="#land"/></clipPath>
 </defs>
 <g fill="none" stroke-linejoin="round"><path fill="#a1bfd6" stroke="#789ebc" d="m34 258 241 60 154-66v5l-154 66-241-60Z"/>
 <use href="#land" fill="url(#earth)" stroke="#6796ba" stroke-width="1.1"/><use href="#land" fill="url(#lines)"/>
 <g id="contours" clip-path="url(#cut)" stroke="#497fa6" stroke-width=".8" opacity=".6"></g>
 <path stroke="#6c88a5" stroke-dasharray="4 5" d="M34 258 197 41 429 252M197 41l-8 151M197 41l78 277"/>
 <path fill="#6397c6" opacity=".065" d="M34 258 197 41 275 318ZM197 41 429 252 275 318Z"/>
 <path d="M118.76 145.16 193.16 113.48 308.36 142.28 234.44 173.96Z" stroke="#ce6f33" fill="url(#plate)" fill-opacity=".88" stroke-width="1.4"/>
 <g stroke="#445d76" stroke-width="1.2" marker-end="url(#arrow)"><path d="M197 143 350 181"/><path d="M197 143 296 101"/><path d="M197 143 197 13"/></g>
 <g stroke="#617d97" stroke-dasharray="4 4"><path d="M197 143V255"/><path d="M120 60 197 41M120 162 197 143"/></g>
 <path stroke="#536a80" d="M126 59V161m-4-101 8-2m-8 104 8-2"/>
 <path stroke="#cc7539" d="m121 145-23 11H64"/><path stroke="#618aaf" d="M94 274 77 293H46"/>
 <path id="ray" stroke="#e25223" stroke-width="2.6"/>
 </g>
 <g class="svgtext"><text x="210" y="23">z</text><text x="355" y="189">x</text><text x="302" y="102">y</text><text x="111" y="107">f</text><text x="179" y="159">o</text>
 <text x="210" y="44">S<tspan class="zh">　投影中心</tspan></text><text x="61" y="149" class="zh" fill="#b35322">像平面</text><text x="42" y="287" class="zh" fill="#39698d">地面</text>
 <circle cx="197" cy="143" r="3" fill="#344b63"/><circle cx="197" cy="41" r="5" fill="#203954" stroke="#fff" stroke-width="1.5"/>
 <g id="imagePoint" fill="#c0451c"><circle r="4.7" fill="#e35826" stroke="white" stroke-width="1.4"/><text x="11" y="-6">a<tspan class="zh">　像点</tspan></text></g>
 <g id="objectPoint" tabindex="0" role="slider" aria-label="物点 A 的位置" aria-valuemin="0" aria-valuemax="100" fill="#bb4018"><circle r="17" fill="#ec6024" fill-opacity=".16" stroke="#d95721" stroke-dasharray="3 3"/><circle r="6.2" fill="#eb5a21" stroke="#fff" stroke-width="2"/><text x="19" y="5">A<tspan class="zh">　物点</tspan></text></g></g></svg></div>
 <div class="plotfoot">${icon('move')} 拖动物点 A，观察像点 a 的变化<button data-do="reset" title="重置示意图" aria-label="重置示意图">${icon('reset')}</button></div></section>`}
function bindGraphic(){
 const svg=$('#plot'),point=$('#objectPoint');let t=.82;
 const contour=(cx,cy,rx,ry,count)=>Array.from({length:count},(_,i)=>{
   const d=Array.from({length:101},(_,j)=>{
    const a=Math.PI*j/50, r=1+.1*Math.cos(3*a+i*.06)+.095*Math.sin(5*a)+.04*Math.sin(7*a-i*.1);
    const dx=Math.cos(a)*rx*r*(i+1)/count,dy=Math.sin(a)*ry*r*(i+1)/count;
    return (j?'L':'M')+(cx+dx+dy*.38).toFixed(1)+' '+(cy+dy+dx*.15).toFixed(1);
   }).join('');return `<path d="${d}Z"/>`;
 }).join('');
 $('#contours').innerHTML=contour(139,246,103,43,8)+contour(355,265,89,57,7)+contour(223,324,77,43,5);
 function update(v){t=Math.min(1,Math.max(0,v));const x=116+216*t,y=226+(x-116)*.25;
  point.setAttribute('transform',`translate(${x} ${y})`);point.setAttribute('aria-valuenow',Math.round(t*100));
  $('#imagePoint').setAttribute('transform',`translate(${197+(x-197)*.48} ${41+(y-41)*.48})`);
  $('#ray').setAttribute('d',`M197 41L${x} ${y}`);
 }
 update(t);point.onpointerdown=e=>{point.setPointerCapture(e.pointerId);e.preventDefault()};
 point.onpointermove=e=>{if(point.hasPointerCapture(e.pointerId)){const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());update((p.x-116)/216)}};
 point.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();update(t+(e.key==='ArrowLeft'?-.05:.05))}};
 $('[data-do=reset]').onclick=()=>update(.82);
}
