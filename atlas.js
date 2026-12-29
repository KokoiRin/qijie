'use strict';
const {lessons,refs,menus,hud}=window.atlasData;
const $=s=>document.querySelector(s), pad=n=>String(n).padStart(2,'0'), url=p=>'./atlas/'+p+'.jpg';
const groups=[...new Set(lessons.map(l=>l.group))];
const byId=new Map(lessons.map(l=>[l.id,l]));
const aliases={
 start:'按键 快捷键 导航',menu:'按键 快捷键 功能入口',school:'转职 职业 金色 远程 输出 pve pvp 阴阳扣',
 fight:'按键 操作 快捷键 键位',form:'治疗 奶妈 坦克 变身',capture:'抓宠 宠物',
 dungeon:'pve 日常本 普通本 4人 四人 金装',hard:'pve 高难本 四人 4人 周本',
 solo:'pve 单刷 单人本',race:'pve 单刷 排行',ticket:'pve 单刷 单人本',raid:'pve 多人 野外首领 20人',
 gear:'金装 词条',forge:'换装 洗练 词条',stats:'暴击 pve pvp 增伤',arts:'pvp',market:'交易 货币 商城',
 realm:'等级 经验',luck:'刷新时间',guild:'公会',games:'小游戏 货币',social:'游行',wardrobe:'时装 外观'
};
const normalize=s=>s.toLowerCase().replace(/\s+/g,'');
const index=new Map(lessons.map(l=>[l.id,normalize([
 l.label,l.tag,l.group,l.gate,...l.bits.flat(),l.change||'',aliases[l.id]||'',l.group==='竞技与混战'?'pvp':'',
 ...menus.concat(hud).filter(s=>s[3]===l.id).flatMap(s=>s.slice(0,2))
].join(' '))]));
let cur,picIndex,category='';
function link(id){
 return '<a href="#'+id+'">查看'+byId.get(id).label+' ›</a>';
}
function row(l){
 return '<a class="item" href="#'+l.id+'"><span>'+l.label+'</span><small>'+l.tag+'</small></a>';
}
function directory(){
 const q=normalize($('#find').value);
 const matches=lessons.filter(l=>(!category||l.group===category)&&index.get(l.id).includes(q));
 $('#filters').innerHTML=['',...groups].map((g,i)=>
  '<button data-filter="'+i+'" aria-pressed="'+(g===category)+'">'+(g||'全部 '+lessons.length)+'</button>'
 ).join('');
 $('#featured').hidden=!!q;
 let html=q&&!category?Field.search(q):'';
 if(q&&normalize($('#launchPage').textContent+'开服 公测 抢名 捏脸').includes(q)){
  html+='<a class="match" href="#launch">公测日程 · 查看选服抢名和开服规则 ›</a>';
 }
 const cards=groups.map((g,i)=>{
  const part=matches.filter(l=>l.group===g);
  if(!part.length)return '';
  const art=['tips1','other6','other11','lv4','other2','event3','cross3'][i];
  return '<section class="card" style="--art:url('+url(art)+')"><h2><i>'+pad(i+1)+'</i>'+g+'</h2>'+part.map(row).join('')+'</section>';
 }).filter(Boolean);
 if(cards.length)html+='<div class="cards '+(cards.length===1?'single':'')+'">'+cards.join('')+'</div>';
 $('#results').innerHTML=html||'<div class="empty">没有找到这项功能。<button data-filter="0">查看全部</button></div>';
}
function article(saved){
 const {group,label,gate,bits,ref,id}=cur;
 const links=ref.map(r=>{
  const [,kind,title,href]=refs[r];
  return '<a target="_blank" rel="noopener" href="'+href+'">'+(kind.includes('图')?'配图 · ':'')+title+' ↗</a>';
 }).join('');
 const related=lessons.filter(l=>l.group===group&&l.id!==id);
 $('#entry').innerHTML='<h1>'+label+'</h1><p class="route">'+gate+'</p>'+
  (cur.change?'<p class="change"><strong>终测更新</strong> '+cur.change+'</p>':'')+
  '<dl>'+bits.map(([t,s])=>'<div><dt>'+t+'</dt><dd>'+s+'</dd></div>').join('')+'</dl>'+
  Field.related(id)+
  '<section id="gallery" aria-label="游戏截图"></section>'+
  '<div class="sources"><strong>官方资料</strong>'+links+'</div>'+
  '<div class="related"><strong>'+group+'</strong>'+related.map(l=>'<a href="#'+l.id+'">'+l.label+'</a>').join('')+'</div>';
 gallery(cur.pics[saved.pic]?saved.pic:0,saved.area);
 // 截图还没下载完时，也按上次的比例给它留出高度。
 if(saved.size){
  const img=$('#gallery .art img');
  [img.width,img.height]=saved.size;
 }
}
function render(saved={}){
 if($('#zoom').open)$('#zoom').close();
 const id=location.hash.slice(1), launch=id==='launch';
 cur=byId.get(id);
 const extra=!launch&&!cur&&Field.route(id);
 const home=!launch&&!cur&&!extra;
 $('#home').hidden=!home;
 $('#detail').hidden=home||!!extra;
 $('#library').hidden=!extra;
 $('#launchPage').hidden=!launch;
 $('#entry').hidden=!cur;
 document.title=(home?'全部功能指引':launch?'公测日程':extra?extra.title:cur.label)+' · 七界梦谭';
 document.querySelectorAll('nav a').forEach(a=>{
  if(a.hash===(home?'#all':extra?'#'+extra.nav:location.hash))a.setAttribute('aria-current','page');
  else a.removeAttribute('aria-current');
 });
 if(home){
  category=saved.category||'';
  $('#find').value=saved.query||'';
  directory();
 }
 else if(extra)Field.render(extra,saved);
 else {
  $('#version').textContent=launch?'官方公告 · 2026.12.29':cur.group+'  /  三测资料 · 公测前参考';
  if(cur)article(saved);
  else $('#launchPage details').open=!!saved.open;
 }
 window.scrollTo(0,saved.y||0);
}
function gallery(index,area){
 picIndex=index;
 const [img,title]=cur.pics[index],menu=cur.id==='menu'&&img==='tips2',spots=menu?menus:cur.id==='start'&&img==='tips1'?hud:null;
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
 if(spots)highlight(spots.some(s=>s[0]===area)?area:spots[menu?0:1][0]);
}
function highlight(name){
 const spots=cur.id==='menu'?menus:hud;
 const [title,key,desc,id]=spots.find(s=>s[0]===name);
 document.querySelectorAll('[data-area]').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.area===title)));
 $('#note').innerHTML='<h3>'+title+(key?'<kbd>'+key+'</kbd>':'')+'</h3><p>'+desc+'</p>'+link(id);
}
function zoom(){
 const [img,title]=cur.pics[picIndex];
 showLarge(url(img),title);
}
function showLarge(src,title,tall=false){
 $('#zoom').classList.toggle('tall',tall);
 $('#big').src=src;$('#big').alt=title;$('#subtitle').textContent=title;
 $('#zoom').classList.remove('wide');$('#scale').textContent='放大';$('#zoom').showModal();
 $('.full').scrollTo(0,0);
}
function scale(e){
 const img=$('#big'),stage=$('.full');
 const bounds=img.getBoundingClientRect();
 const atPoint=e?.currentTarget===img&&bounds.width>0&&bounds.height>0;
 const x=atPoint?(e.clientX-bounds.left)/bounds.width:0.5;
 const y=atPoint?(e.clientY-bounds.top)/bounds.height:0.5;
 const wide=$('#zoom').classList.toggle('wide');
 $('#scale').textContent=wide?'适应屏幕':'放大';
 // 触摸屏放大后，保留手指指向的地名或说明文字。
 if(atPoint)stage.scrollTo(x*img.width-stage.clientWidth/2,y*img.height-stage.clientHeight/2);
 else stage.scrollTo(0,0);
}

// 每一次访问独立保存位置。同一路径可以在后退栈里出现多次。
let entry,nextView;
const inMemory=new Map();
function saveView(){
 if(!entry)return;
 const view={y:Math.max(0,window.scrollY)};
 if(!$('#home').hidden){
  Object.assign(view,{category,query:$('#find').value});
 }else if(!$('#library').hidden){
  Object.assign(view,Field.snapshot());
 }else if(cur){
  const img=$('#gallery .art img');
  view.pic=picIndex;
  view.area=$('#gallery [data-area][aria-pressed=true]')?.dataset.area;
  if(img.naturalWidth)view.size=[img.naturalWidth,img.naturalHeight];
 }else view.open=$('#launchPage details').open;
 try{
  sessionStorage.setItem(entry.key,JSON.stringify(view));
  inMemory.delete(entry.key);
 }catch{inMemory.set(entry.key,view)}
}
function readView(key){
 if(!key)return;
 if(inMemory.has(key))return inMemory.get(key);
 try{return JSON.parse(sessionStorage.getItem(key))}
 catch{return null}
}
function visit(){
 // WebKit 可能在 popstate 和 hashchange 之间改变滚动位置，第一次通知就存旧页面。
 // 新的片段跳转也可能只触发 hashchange，同一条记录只渲染一次。
 const target=history.state?.qijie;
 if(entry&&entry.key===target?.key)return;
 saveView();
 history.scrollRestoration='manual';
 if(target)entry=target;
 else{
  // 站内“返回目录”和“返回化形图鉴”沿本次访问的来源返回，刷新后也能找到。
  const key='qijie:'+(crypto.randomUUID?.()||Date.now()+'-'+Math.random());
  entry={...entry,key};
  if(!location.hash||location.hash==='#all')entry.home=key;
  if(location.hash==='#forms')entry.forms=key;
  history.replaceState({...history.state,qijie:entry},'');
 }
 render(readView(entry.key)??nextView??{});
 nextView=undefined;
}

$('#find').oninput=()=>{category='';directory()};
$('#exit').onclick=()=>$('#zoom').close();
$('#scale').onclick=scale;
$('#big').onclick=scale;
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a,dialog');
 if(b?.matches('a[href^="#"]')&&!e.defaultPrevented&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
  nextView={y:Field.linkPosition(b)};
  if(b.matches('.return')&&$('#home').hidden)nextView=readView(entry.home);
  if(b.hash==='#forms'&&!b.closest('nav'))nextView=readView(entry.forms);
  if(location.hash===b.hash){
   e.preventDefault();
   render(nextView??{});
   nextView=undefined;
  }
 }
 if(b?.dataset.filter!==undefined){
  category=groups[Number(b.dataset.filter)-1]||'';
  $('#find').value='';
  directory();
  $('#filters [aria-pressed=true]').focus({preventScroll:true});
 }
 if(b?.dataset.pic!==undefined)gallery(+b.dataset.pic);
 if(b?.dataset.area)highlight(b.dataset.area);
 if(e.target.matches('dialog'))e.target.close();
 if(b?.id==='enlarge'||e.target.matches('.art img'))zoom();
});
Field.init(showLarge);
window.addEventListener('popstate',visit);
window.addEventListener('hashchange',visit);
window.addEventListener('pagehide',saveView);
visit();
