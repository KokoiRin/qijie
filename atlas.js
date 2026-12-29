'use strict';
const {lessons,refs,menus,hud}=window.atlasData;
const $=s=>document.querySelector(s), pad=n=>String(n).padStart(2,'0');
const byId=Object.fromEntries(lessons.map(l=>[l.id,l]));
const groups=[...new Set(lessons.map(l=>l.group))];
const num=l=>pad(lessons.indexOf(l)+1);
const url=p=>'./atlas/'+p+'.jpg';
const aliases={realm:'升级 等级 经验 卡级 修为',school:'职业 门派 金色 远程 奶妈',form:'宠物 召唤 变身 奶妈',capture:'宠物 捉妖',soul:'天赋 加点',gear:'武器 防具 首饰',dungeon:'组队 副本 新手本 日常本',solo:'单刷 独狼 爬塔',guild:'公会 帮派',pvp:'打架 pk',fight:'连招 键位 快捷键',market:'商店 货币',stats:'面板 属性 伤害公式 暴击',menu:menus.map(m=>m[0]).join(' '),conflict:'红区 野外pk 被杀'};
const searchable=l=>[l.group,l.title,l.label,l.gate,l.lead,l.tip,...l.bits.flat(),aliases[l.id]].join(' ').toLowerCase();
let cur,picIndex,active;
function directory(){
 const q=$('#find').value.trim().toLowerCase();
 const found=lessons.filter(l=>searchable(l).includes(q));
 $('#groups').innerHTML=groups.map((g,i)=>{
  const rows=found.filter(l=>l.group===g);
  if(!rows.length)return '';
  return '<details '+(q||g===cur.group?'open':'')+'><summary><span class="vol">卷'+'一二三四五六'[i]+'</span>'+g+'<i></i></summary>'+
  rows.map(l=>'<a '+(cur===l?'aria-current="page"':'')+' href="#'+l.id+'"><small>'+num(l)+'</small>'+l.label+'</a>').join('')+'</details>';
 }).join('')||'<p class="empty">没有找到相关内容，试试「装备」「单刷」或「职业」。</p>';
 $('#toc .count').textContent=q?'找到 '+found.length+' 讲':'共 30 讲';
}
function link(id){return '<a href="#'+id+'">'+byId[id].label+' <span>↗</span></a>'}
function step(i){
 const l=lessons[i],next=lessons[i+1],prev=lessons[i-1];
 const chapter='卷'+'一二三四五六'[groups.indexOf(l.group)]+'　'+l.group;
 const stamp='<span class="tag '+(['conflict','pvp','ticket'].includes(l.id)?'warn':'')+'">'+l.tag+'</span>';
 return '<div class="row chapter"><span>'+chapter+'　/　第 '+num(l)+' 讲</span>'+stamp+
 '<div class="arrows">'+(prev?'<a href="#'+prev.id+'" aria-label="上一讲" title="'+prev.label+'">←</a>':'')+(next?'<a href="#'+next.id+'" title="'+next.label+'">下一讲 →</a>':'<a href="#start">回到第一讲</a>')+'</div></div>'+
 '<h2 tabindex="-1">'+l.title+'</h2><p class="lead">'+l.lead+'</p>'+
 '<div class="place"><span>◇</span> '+l.gate+'</div>'+
 '<div id="gallery"></div>'+
 '<div class="notes">'+l.bits.map(([t,v],j)=>'<section><h3><span>'+pad(j+1)+'</span>'+t+'</h3><p>'+v+'</p></section>').join('')+'</div>'+
 '<section class="advice"><h3>上手建议</h3><p>'+l.tip+'</p></section>'+
 '<div class="more"><b>接着看</b>'+l.related.map(link).join('')+'<a class="deep" href="'+l.deep+'">'+l.action+' ↗</a></div>'+
 '<details class="refs"><summary>资料与图源　·　'+l.ref.length+' 条</summary><p>以三测公开指南为主，补充早期说明和 12 月消息。练习顺序与优先级是本站建议，数值、奖励和入口可能调整。</p>'+
 l.ref.map(k=>{const [date,kind,name,href]=refs[k];return '<a target="_blank" rel="noopener noreferrer" href="'+href+'"><span>'+date+' · '+kind+'</span> '+name+' ↗</a>'}).join('')+'</details>'+
 '<nav class="step" aria-label="顺序阅读">'+(prev?'<a href="#'+prev.id+'"><small>← 上一讲</small>'+prev.label+'</a>':'<a href="#school"><small>快速跳转</small>选择流派 ↗</a>')+
 (next?'<a href="#'+next.id+'"><small>下一讲 '+num(next)+' →</small>'+next.label+'</a>':'<a href="#start"><small>重新查阅</small>回到第一讲 ↑</a>')+'</nav>';
}
function gallery(index){
 picIndex=index;
 const [img,title]=cur.pics[index],menu=img==='tips2',spots=menu?menus:img==='tips1'?hud:null;
 const chips=cur.pics.length>1?cur.pics.map((p,j)=>'<button data-pic="'+j+'" aria-pressed="'+(j===index)+'">'+p[1].split(' · ')[0]+'</button>').join(''):'';
 let overlay='',panel='';
 if(spots){
  overlay=spots.map(s=>{
   let [t,,,,x,y,w,h]=s;
   if(menu){x-=w;y-=w;h=w*=2}
   return '<button class="hot" data-area="'+s[0]+'" aria-label="'+t+'" title="'+t+'" style="left:'+100*x/(menu?652:1080)+'%;top:'+100*y/(menu?1048:592)+'%;width:'+100*w/(menu?652:1080)+'%;height:'+100*h/(menu?1048:592)+'%"></button>'
  }).join('');
  panel='<div class="explain"><div class="legend">'+(menu?'主菜单 · 点图标查用途':'主界面 · 点红框看说明')+'</div><div class="choices">'+spots.map((s,i)=>'<button data-area="'+s[0]+'">'+(menu?'':'<span>'+(i+1)+'</span>')+s[0]+'</button>').join('')+'</div><div id="note" aria-live="polite"></div></div>';
 }
 $('#gallery').innerHTML='<div class="row controls">'+chips+'<button id="enlarge" aria-label="放大本张游戏截图"><svg viewBox="0 0 24 24"><path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/></svg>查看大图</button></div>'+
 '<div class="visual '+(menu?'menu':spots?'hud':'normal')+'"><div class="stage"><div class="art"><img src="'+url(img)+'" alt="'+title+'" '+(spots?'width="'+(menu?652:1080)+'" height="'+(menu?1048:592)+'"':'')+'>'+overlay+'</div></div>'+panel+'</div>'+
 (!spots?'<div class="caption"><span>'+pad(index+1)+' / '+pad(cur.pics.length)+'</span>'+title+'</div>':'');
 if(spots)highlight(spots[menu?5:1][0]);
}
function highlight(name){
 const spots=cur.id==='menu'?menus:hud;
 active=spots.find(s=>s[0]===name);
 const [title,key,desc,id]=active;
 document.querySelectorAll('[data-area]').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.area===title)));
 $('#note').innerHTML='<h3>'+title+(key?'<kbd>'+key+'</kbd>':'')+'</h3><p>'+desc+'</p>'+link(id);
}
function closeToc(){
 if($('#drawer').open)$('#drawer').close();
 $('#rail').append($('#toc'));
}
function openToc(){
 $('#drawer').append($('#toc'));$('#drawer').showModal();$('#hide').focus();
}
function render(scroll){
 const id=location.hash.slice(1);
 cur=lessons.find(l=>l.id===id)||lessons[0];
 closeToc();$('#find').value='';directory();
 $('#lesson').innerHTML=step(lessons.indexOf(cur));gallery(0);
 $('#current').textContent=num(cur)+' / 30　'+cur.group;
 document.title=cur.label+' · 七界梦谭系统图鉴';
 if(scroll){
  if(id){$('#lesson h2').focus({preventScroll:true});$('#reader').scrollIntoView({block:'start'})}
  else window.scrollTo(0,0);
  $('#toc').scrollTop=0;
 }
}
function zoom(){
 const [img,title]=cur.pics[picIndex];
 $('#big').src=url(img);$('#big').alt=title;$('#subtitle').textContent=title;
 $('#zoom').classList.remove('wide');$('#scale').textContent='放大';$('#zoom').showModal();
}
function scale(){
 const wide=$('#zoom').classList.toggle('wide');
 $('#scale').textContent=wide?'适应屏幕':'放大';
 $('.full').scrollTo(0,0);
}
$('#find').oninput=directory;$('#show').onclick=openToc;$('#hide').onclick=closeToc;
$('#drawer').onclose=()=>$('#rail').append($('#toc'));
$('#exit').onclick=()=>$('#zoom').close();$('#scale').onclick=scale;$('#big').onclick=scale;
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a,dialog');
 if(b?.tagName==='A'&&b.getAttribute('href').startsWith('#')&&!e.ctrlKey&&!e.metaKey){
  closeToc();
  if(location.hash===b.hash){e.preventDefault();render(true)}
 }
 if(b?.dataset.pic!==undefined)gallery(+b.dataset.pic);
 if(b?.dataset.area)highlight(b.dataset.area);
 if(e.target.matches('dialog'))e.target.close();
 if(b?.id==='enlarge'||e.target.matches('.art img'))zoom();
});
window.addEventListener('hashchange',()=>render(true));
window.matchMedia('(max-width: 860px)').addEventListener('change',closeToc);
render(!!location.hash);
