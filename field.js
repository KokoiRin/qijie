'use strict';
// 世界地图、剧情和化形在同一静态页中共用路由、检索和原图查看器。
const Field=(()=>{
 const {refs,photos,maps,scenes,creatures,records,combos,ties,people,longPhotos}=window.fieldData;
 const creaturesById=new Map(creatures.map(b=>[b.id,b]));
 const pages={
  world:['世界地图','world'], places:['七界风景','world'],
  story:['故事剧情','story'], people:['人物关系','story'], 'story-main':['主线前三章','story'], 'story-film':['影片与人物','story'],
  forms:['化形图鉴','forms'], values:['化形数值','forms'], morph:['整备与养成','forms'],
  hunt:['化形获取','forms'], builds:['被动搭配','forms']
 };
 const navLinks={
  world:[['world','实机地图'],['places','七界风景']],
  story:[['story','世界来历'],['people','人物关系'],['story-main','主线前三章'],['story-film','影片与人物']],
  forms:[['forms','图鉴'],['values','数值'],['morph','整备养成'],['hunt','获取'],['builds','搭配']]
 };
 const shortcuts={
  start:[['world','通冥河谷地图'],['map-town-2','巡诡夜市地图']],
  journal:[['story','故事与人物'],['story-main','主线前三章']],
  school:[['story','司契、赤劫与寒渊的来历'],['builds','化形被动示例']],
  form:[['forms','查化形图鉴'],['values','技能与成长数值'],['builds','被动搭配']],
  capture:[['hunt','获取途径与地图'],['morph','化境与魂灯'],['forms','化形图鉴']],
  wild:[['world','精怪境界地图'],['hunt','野外化形事件']],
  event:[['hunt','鬼棺与魂丹'],['beast-treasure','横来宝']],
  games:[['map-town-1','列仙坊地图']],luck:[['map-town-2','宵烛的位置']],
  alchemy:[['map-town-6','诸业院丹炉位置']],flight:[['map-town-5','无相界碑位置'],['morph','空战与地面化形']],
  dungeon:[['story-main','戏面鸮的故事']], conflict:[['map-risk-3','诡相重垣地图'],['beast-stone','石浊异面']],
  ticket:[['morph','魂灯用途']],solo:[['hunt','化形获取']], raid:[['places-river','鬼门与河谷']]
 };
 const lib=()=>document.getElementById('library');
 const $=sel=>lib().querySelector(sel);
 const clean=s=>s.toLowerCase().replace(/[\s·・，、。 \-]/g,'');
 const picture=k=>'./field/'+k+'.webp';
 const largePicture=k=>picture(longPhotos.includes(k)?k+'-full':k);
 const link=(id,t)=>`<a href="#${id}">${t}<span aria-hidden="true"> ›</span></a>`;
 const toCreature=id=>link('beast-'+id,creaturesById.get(id).name);
 const links=pairs=>`<div class="paths">${pairs.map(([id,t])=>link(id,t)).join('')}</div>`;
 const related=id=>shortcuts[id]?`<div class="extra-links">${links(shortcuts[id])}</div>`:'';
 function sources(keys){
  const items=[...new Set(keys.filter(Boolean))].map(k=>{
   const [name,href]=refs[k];
   return `<a target="_blank" rel="noopener noreferrer" href="${href}">${name} ↗</a>`;
  });
  return `<div class="sources"><strong>资料来源</strong>${items.join('')}</div>`;
 }
 const zoomLink=(key,label='查看原图')=>`<button class="zoom-link" data-photo="${key}">${label}<span aria-hidden="true"> ⤢</span></button>`;
 function imageLink(key,cls='',lazy=true){
  const name=photos[key][1];
  return `<button data-photo="${key}" class="photo ${cls}" aria-label="放大查看${name}"><img src="${picture(key)}" alt="${name}" ${lazy?'loading="lazy"':''} decoding="async"><span aria-hidden="true">⤢</span></button>`;
 }
 const figure=(key,title)=>`<figure>${imageLink(key)}<figcaption>${title||photos[key][1]}</figcaption></figure>`;
 function chapter(name,kicker,body,key,actions=''){
  return `<div class="tale">${imageLink(key)}<div><small>${kicker}</small><h3>${name}</h3><p>${body}</p>${actions}</div></div>`;
 }
 function banner(key,eyebrow,title,tagline){
  return `<div class="folio-banner" style="--view:url(${picture(key)})"><div><small>${eyebrow}</small><h1>${title}</h1><p>${tagline}</p></div>${zoomLink(key,'看图')}</div>`;
 }
 function route(id){
  let page=id, extra={}, scroll=0;
  const map=/^map-(valley|town|risk)-([1-9]|10)$/.exec(id);
  if(map&&maps[map[1]].points[map[2]-1]){
   page='world'; extra={map:map[1],point:Number(map[2])-1};
   extra.caption=maps[extra.map].points[extra.point][0]+' · '+maps[extra.map].title;
   }else if(id.startsWith('people-')){
   const tie=ties.find(t=>t[0]===id.slice(7));
   if(!tie)return null;
   page='people';extra={tie,caption:tie[3]+' · 人物关系'};
  }else if(id.startsWith('places-')){
   const scene=scenes.find(s=>s[0]===id.slice(7));
   if(!scene)return null;
   page='places'; extra={scene,caption:scene[1]+' · 七界风景'};
  }else if(id.startsWith('beast-')){
   const b=creaturesById.get(id.slice(6));
   if(!b)return null;
   return {page:'beast',nav:'forms',title:b.name+' · 化形图鉴',b};
  }else if(!Object.hasOwn(pages,page))return null;
  if(page==='forms')scroll=roster.y;
  return {page,nav:pages[page][1],title:extra.caption||pages[page][0],scroll,...extra};
 }
 const tabs=info=>`<div class="folio-tabs" aria-label="${pages[info.nav][0]}分类">${navLinks[info.nav].map(([id,name])=>
  `<a href="#${id}" ${id===info.page||id==='forms'&&info.page==='beast'?'aria-current="page"':''}>${name}</a>`).join('')}</div>`;
 const count=creatures.length;
 const useful=creatures.filter(b=>b.via);
 const totalStats=Object.keys(records).length;
 function featured(){
  const cards=[['world','night','世界地图','河谷 · 诡市 · 重垣','找地点'],['story','moon','故事剧情','从双月到百艺围城','读故事'],['forms','avatar','化形图鉴',count+' 条记录 · '+totalStats+' 条有数值','查化形']];
  return cards.map(([id,img,title,text,verb])=>`<a class="feature" href="#${id}" style="--view:url(${picture(img)})"><strong>${title}</strong><span>${text}</span><i>${verb} ›</i></a>`).join('');
 }


 // 地图坐标是相对截图的位置，编号放在文字旁。生死簿只给区域，没给刷新点。
 const regions=[4,7,8];
 const distribution=()=>links(regions.map(n=>['map-valley-'+n,maps.valley.points[n-1][0]]));
 function mapPage({map='valley',point=map==='town'?1:0}){
  const m=maps[map], town=map==='town',risk=map==='risk',photo=m.photo||map;
  const [name,,,label,desc,entry,action,detail]=m.points[point];
  const nameLink=i=>'#map-'+map+'-'+(i+1);
  const active=i=>point===i?'aria-current="location"':'';
  const pins=m.points.map(([t,x,y],i)=>`<a class="pin" href="${nameLink(i)}" style="left:${x}%;top:${y}%" ${active(i)} aria-label="${i+1} · ${t}" title="${t}">${i+1}</a>`).join('');
  const list=m.points.map(([t,,,r],i)=>`<a href="${nameLink(i)}" ${active(i)}><b>${i+1}</b><span>${t}</span><small>${r}</small></a>`).join('');
  const encounter=map==='valley'&&regions.includes(point+1);
  const more=town?townDetails():risk?riskDetails():valleyDetails();
  return `<div class="sheet-top map-title">
    <div><small>天上谣三测 · ${m.type}</small><h1>${m.title}</h1></div>
    <div class="switch" aria-label="切换地图">${Object.entries(maps).map(([k,info])=>`<a href="#${k==='valley'?'world':k==='town'?'map-town-2':'map-risk-3'}" ${map===k?'aria-current="page"':''}>${info.title}</a>`).join('')}</div>
   </div>
   <p class="lead ${risk?'red-alert':''}">${m.intro}</p>
   <div class="map-grid">
    <div class="map-box"><div class="map-image ${map}">${imageLink(photo,'main-map',false)}${pins}</div>
     <div class="map-help">${zoomLink(photo,'放大原图')}<span>${town||risk?'点击编号，查看地点说明':'数字标在地名旁，境界指精怪修为'}</span></div>
     <div class="map-info" aria-live="polite"><h3><b>${point+1}</b>${name}<small>${label}</small></h3><p>${desc}${encounter?' 生死簿在这里标出了九畹螳娘。':''}</p>
     ${encounter?`<div class="paths">${toCreature('mantis')}${zoomLink('judge','查看生死簿')}</div>`:entry||detail?`<div class="paths">${entry?link(entry,action):''}${detail?zoomLink(detail,'看局部地图'):''}</div>`:''}</div>
    </div>
    <aside class="map-list ${map}"><h2>${town?'城内地标':risk?'地形与提灯':'各区精怪境界'}</h2><div class="where">${list}</div><p>${m.hints}</p><a class="export" href="./data/maps.csv" download="七界梦谭-三测地图.csv">导出三张地图的标记 CSV ↓</a></aside>
   </div>
   ${more}
   ${sources(m.sources)}`;
 }
 function valleyDetails(){
  return `<section class="section">
   <h2>顺着生死簿找化形</h2>
   <div class="book">
    ${imageLink('judge')}
    <div><small>执判阴阳 · 三测实图</small><h3>九畹螳娘</h3>
    <p>成为判官后查看「生死簿」，选定精怪，点击「前往地图」。图中列出的三个区域横跨多档境界，出没范围与刷新点要分开看。</p>
    ${distribution()}
    <div class="paths">${toCreature('mantis')}${link('hunt','如何捕捉并获取本命魂灯')}</div></div>
   </div></section>
   <section class="section"><h2>从通冥河谷到无妄峰</h2><p class="sub">三测「界外探索」面板左侧列出了整张地图的境界范围，右侧是精怪踪迹和可能获得的奖励。两地在炼虚境有重叠。</p><div class="tales"><div>${figure('valleyInfo','通冥河谷 · 练气初期至炼虚圆满')}</div><div>${figure('peakInfo','无妄峰 · 炼虚初期至飞升圆满')}</div></div><div class="paths">${link('places-magic','无妄峰的由来')}${link('realm','境界与灵气')}${link('map-risk-3','辨认高危野区')}</div></section><section class="section"><h2>河谷两头通向哪里</h2>
    <div class="tales">
     ${chapter('妖域的双月','叱罗诡市','城里曾收留流离失所的修士和精怪。城外战事一起，渡口的签文便成了入城的关键。','night',links([['map-town-2','进城看图'],['story','围城的由来']]))}
     ${chapter('地府的鬼门','妖鬼交界','地府用鬼门监察诡市。到「玩法」里，还能查到以鬼门为名的多人挑战。','river',links([['raid','鬼门洞开'],['wild','界外与鬼火']]))}
    </div>
   </section>`;
 }
 function townDetails(){
  return `<section class="section"><h2>三张局部图，找人和丹炉</h2>
    <p class="sub">在「方外秘术」里点丹炉名称，可以定位到地图。五气归元鼎位于泉台驻地，需先加入泉台府。</p>
    <div class="shop-row evidence-row">${figure('town','诡市 · 巡诡夜市找宵烛')}${figure('furnace','诡市 · 诸业院大衍化荒炉')}${figure('cauldron','泉台驻地 · 五气归元鼎')}</div>
    ${links([['luck','气运与掉落'],['alchemy','炼丹步骤'],['guild','加入泉台府']])}
    </section>
   <section class="section"><h2>从市门到戏台</h2>
   <div class="tales">
   ${chapter('定影桥','入城必经','诡差营长在市门守桥。他背后还生着一张面孔，一面主杀伐，一面怜众生。','market',links([['people','认识诡差营长'],['story-main','读第一章']]))}
   ${chapter('清思游园','旧戏与香火','戏面鸮守着一方戏台。每天 8 点后，还能到游园的无相界碑领取益气香，战斗时可清除御剑冷却。','garden',links([['beast-owl','戏面鸮'],['flight','益气香怎么用']]))}
   ${chapter('秋金厝','金秤与赌局','九尾狐涂山于余坐镇于此，以赌局试探人心。他也出现在官方的化形演示里。','fox',links([['beast-tushan','涂山于余']]))}
   </div>
   </section>
   <section class="section"><h2>三间妖铺</h2><div class="shop-row">
    ${figure('hotpot','暖锅摊 · 菜叶肉片会从锅里跳出来')}
    ${figure('buns','猫卜哩包子铺 · 面具揽客、生火、起锅')}
    ${figure('mask','画皮摊 · 响拓丑灵画得出面孔，也收得回去')}
   </div></section>`;
 }
 function riskDetails(){
  return `<section class="section"><h2>以 PVE 为主，进图前看这两点</h2>
   <div class="contrast">
   <div><h3>先辨认传送提灯</h3><p>想找队友、整备技能，可以在传送提灯周围的安全区停留。离开安全区后，「七界恶煞」模式的玩家能主动攻击其他人。</p>${link('conflict','对战模式和业力')}</div>
   <div><h3>诡域妖宴有归属竞争</h3><p>在指定时段进入活跃分线，点击「前往」看妖王可能出现的范围。归属会综合首刀、尾刀与伤害占比评定。</p>${link('world','回通冥河谷查精怪境界')}</div>
   </div>
   <div class="book">${imageLink('f7')}<div><small>化形魂丹 · 三测样例</small><h3>石浊异面</h3><p>面板只写了「九死诡域」这一获取途径。没有精确到哪只妖王、哪一盏提灯，图中不标掉落点。</p>${toCreature('stone')}</div></div>
  </section>`;
 }
 function places({scene=scenes[0]}){
  const [img,title,place,summary,to,call,src]=scene;
  const cards=scenes.map(([photo,name])=>`<a href="#places-${photo}" ${photo===img?'aria-current="page"':''}><img loading="lazy" alt="" src="${picture(photo)}"><span>${name}</span></a>`).join('');
  return `<div class="sheet-top"><h1>七界风景</h1><small>官网展示的七幅场景，含风景与意象</small></div>
   <div class="scenic"><div class="scenic-image">${imageLink(img,'',false)}</div>
    <div class="scene-copy"><small>${place}</small><h2>${title}</h2><p>${summary}</p>${links([[to,call]])}</div>
   </div>
   <div class="thumbs">${cards}</div>
   <p class="sub">这组场景没有给出完整的七界疆域或传送路线。标有地名、怪物境界或传送点的截图收在「实机地图」。</p>
   ${sources(['home',...src.split(' ')])}`;
 }


 const chapters=[
  ['闯幽冥 · 渡魂探秘','通冥河谷','兵临城下，入城要查签文。你被守关诡差拦住，罗浮修士李清光出手解围。他来此寻找师妹，两人结伴而行，终于在通冥河谷边遇见了她。','river',[['map-valley-1','查河谷地图']]],
  ['入诡市 · 百魇幻戏','叱罗诡市 · 清思游园','魂魄的线索把你引到一座戏台。戏面鸮以自己的执念织出幻境，让同一出旧戏反复上演。你要从戏里走出去，得先看懂她为何一直不愿散场。','troupe',[['beast-owl','戏面鸮'],['dungeon','百魇幻戏玩法']]],
  ['探魔踪 · 旧影无妄','魔族荒域','叱罗乌士李风白与你结伴，带你走进心魔幻境。百艺戏团在魔族地界也有布置。引路的李风白自己就有两道魂，一正一厄，连他也说不清身世。','forest',[['places-magic','走近无妄峰']]]
 ];
 const films=[
  ['请神赴会，此生无忧','神界','只剩天魂的你快要撑不住了。一个与你关系极深的人破雾而来，摇铃请神。官方解读里，赶来赴阵的万千神明也包括每一位踏入七界的玩家。','divine'],
  ['百鬼开道，孟婆引路','妖鬼','元和十一年，李贺离世。牛头马面、黑白无常踏雪迎魂。奈河边，孟婆端来一碗汤，让他在忘忧轮回和留在幽冥之间选择。碗突然碎了，轮回路断，鬼仙登场。','snow','soup'],
  ['骨咒生花，万古同欢','魔界','无妄峰的烬梦居里，苏小小弹起琵琶。人们的欲望和悲愤滋养了昙花。花开见骨，梦域之主叱罗琼音现身，凡人的一生只是她一次次夺舍重生中的一段。','bloom','music']
 ];
 function disclosures(data,kind){
  return `<div class="spoilers">${data.map(([title,loc,text,photo,action],i)=>
   `<details><summary><span>${kind==='章'?'第'+['一','二','三'][i]+'章':loc}</span><strong>${title}</strong><i aria-hidden="true"></i></summary>
    <div class="peek">${imageLink(photo)}<div>${kind==='章'?`<small>${loc}</small>`:''}<p>${text}</p>
    ${Array.isArray(action)?links(action):action?zoomLink(action,photos[action][1]):''}</div></div></details>`
  ).join('')}</div>`;
 }
 const timeline=[
  ['天地初开','正气和厄气从哪里来','天道投下第一缕生机，人界由此诞生。修行者飞升，开辟神境，设下地府轮回。人间战乱失衡，天道又降下厄魂，精怪随之而生。人把自己修炼的灵力叫作正气，把厄魂之力叫作厄气。光靠这两个名字，很难分辨一个人的善恶。','field'],
  ['西汉以前','为什么城里有两个月亮','叱罗霁明一行修炼双法失控，沾上厄气，被逐出宗门。他们遇见了同样无家可归的羽族，在酒泉以南找到三山三水环绕的谷地。霁明和羽族首领极乐各献一眼，炼成红白双月。这个新家叫叱罗羽村。','moon'],
  ['西汉','张骞带来的盟约','汉武帝派张骞率百艺戏团西行平厄。张骞发现羽村，与叱罗氏立约。族人出力平乱，事成后可以自成一界，与人族通商。几百年里，村落渐渐长成商铺连街的叱罗诡市。','han'],
  ['晚唐','立约的戏团为何围城','安史之乱之后，正厄失衡。李唐王室重启百艺戏团，把厄乱归咎于异境与妖类，下令百艺修士围剿诡市。人妖曾经互市的渡口，转眼成了前线。','bridge']
 ];
 function story(){
  return `${banner('night','晚唐 · 叱罗诡市','百艺围城，你来寻魂','当年叱罗氏帮百艺戏团平乱，换来开市通商。数百年后，围在城外的又是百艺戏团。')}
   <section class="section intro-book">
    <div><small>开篇 · 不涉及后续转折</small><h2>你为什么偏要进这座城？</h2>
     <p>你在灵海旧观醒来，肉身已毁，二魂七魄散落，只剩一缕天魂。唤醒你的黄小仙靠香火里的众生愿力，帮你稳住了神魂。</p>
     <p>黄小仙卜出一缕残魂落在妖域。想找回记忆、弄清自己是谁，第一条线索就在被围的叱罗诡市。</p>
     ${links([['people','看人物关系图'],['world','通冥河谷'],['map-town-2','叱罗诡市']])}
    </div>${imageLink('temple')}</section>
   <section class="section"><h2>双月之下，千年往事</h2>
    <div class="timeline">${timeline.map(([time,title,body,pic])=>`<div><div class="era">${time}</div><div><h3>${title}</h3><p>${body}</p></div>${imageLink(pic)}</div>`).join('')}</div>
    <div class="side-pics">${zoomLink('scroll','看百艺西行画卷')}${zoomLink('jile','羽族首领极乐')}${link('story-main','继续读主线前三章')}</div>
   </section>
   <section class="section"><h2>你选的流派又从哪里来？</h2>
    <div class="book">${imageLink('arts')}<div><small>司契 · 上古巫者</small><h3>符咒为什么有力量</h3>
    <p>司契的先人以符通脉，与天地立约，借山川灵脉布阵。法术背后有代价，背誓之人会失去庇护，修为溃散。</p>
    ${links([['school','流派与专精'],['fight','地面战斗']])}</div></div>
    <dl class="mini-dl"><div><dt>赤劫</dt><dd>被放逐的精怪想活下去，修行者想借它们的力量。双方以血立契，封魂入剑。</dd></div>
    <div><dt>寒渊</dt><dd>初生的神祇在梦里遇到一位诗鬼。十八年里，诗鬼带祂看遍人间。最后寒渊冻住了天地，也没能留住这位故人。</dd></div></dl>
   </section>
   ${sources(['myth','origin','home','sects','preview'])}`;
 }
 function mainStory(){
  return `${banner('troupe','三测主线前瞻 · 含剧透','从渡口到戏台','追着魂魄的踪迹，你先遇见一位找人的修士，又遇见一位不肯散场的戏子。')}
    <section class="section"><h2>主线前三章</h2>
    <p class="sub">点开单章读剧情。章节范围取自三测公告。 ${zoomLink('demon','看预告配图')}</p>
    ${disclosures(chapters,'章')}</section>
    <section class="section"><h2>记住三位容易混淆的人</h2>
    <dl class="mini-dl"><div><dt>李清光</dt><dd>罗浮修士，找师妹。你在入城受阻时遇到他。</dd></div>
     <div><dt>李风白</dt><dd>叱罗乌士，身怀正厄双魂，与你同探魔地。${zoomLink('wind','看双魂设定')}</dd></div>
     <div><dt>李贺</dt><dd>妖鬼影片里走向奈河的诗人。${link('story-film','读影片线索')}</dd></div></dl>
    </section>
    <section class="section"><h2>故事里遇见的首领</h2>
    <p class="sub">二测剧情首领介绍。首领身份与化形获取条件分开记录。</p>
    <div class="tales cast">
    ${chapter('悬丝长老','百艺戏团','半喜半诡的巨型傀儡，长臂可以拆合。换了脸谱，攻击也会跟着变，还能召来悬丝傀儡。','bailiff')}
    ${chapter('丹蛛娘子','蛊毒与执念','她原是李唐公主李西宁，拜入罗浮山后借蛊虫争夺权力。最终蛊毒吞噬本心，她化为丹蛛娘子，战斗中还会变成负鼎丹蛛。','spider',links([['beast-cauldron','负鼎丹蛛']])+zoomLink('memory','看李西宁的剧情画面'))}
    ${chapter('戏面鸮','清思游园','一族本能吞厄解煞，却遭灭门。她被羽族救下，转向戏本寻求安身之处。战斗中会轮换生、旦、净三种行当。','owl',links([['beast-owl','看魂丹记录']]))}
    </div></section>${sources(['script','wind','boss','dec','home','memory'])}`;
 }
 function filmStory(){
  return `${banner('wishes','2026.12.24 · 官方影片解读','三个故事，一条寻魂路','一声铃响，一碗孟婆汤，一朵昙花。三段影片各自讲述神、妖鬼与魔的故事。')}
   <section class="section"><h2>神界、妖鬼与魔界</h2>
    <p class="sub">点开查看影片情节和画面，含结尾。影片顺序沿用官方解读。</p>
    ${disclosures(films,'片')}</section>
   <section class="section"><h2>界里拾异</h2><p class="sub">十二月的两篇官方人物小传。</p>
    <div class="tales">
     ${chapter('姬别离','12 月 15 日 · 一方妆台','含冤死在刑场，她不肯转世，在乱葬岗守着一张旧妆台。荒坟里没有镜子，她想借旁人的眼睛，再看一眼自己的模样。','lady')}
     ${chapter('琼花面首','12 月 2 日 · 一曲阮琴','他能用琴声织出让人含笑而终的美梦。他不解的是，人们在美梦里所求的，往往只是和故人照常过一天。','lute')}
    </div></section>
    ${sources(['dec','lady','lute'])}`;
 }


 function relations({tie=ties[0]}){
  const [id,,,name,text,img,to,action]=tie;
  const nodes=ties.map(([key,title,event],i)=>`<a href="#people-${key}" class="node n${i}" ${key===id?'aria-current="true"':''}><small>${title}</small><b>${event}</b></a>`).join('');
  return `<div class="sheet-top"><h1>围城里的五方关系</h1><small>点选人物，查看与诡市的关系</small></div>
   <div class="ties">
    <div class="diagram">
     <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M18 18 50 50 82 18M18 70 50 50 82 70M50 50V90"/></svg>
     <div class="center-city"><small>双月之下</small>叱罗诡市</div>${nodes}
    </div>
    <div class="tie-info">${imageLink(img,'',false)}<div><h2>${name}</h2><p>${text}</p>${links([[to,action]])}</div></div>
   </div>
   ${people.map(([theme,group])=>`<section class="section"><h2>${theme}</h2><div class="tales people">${group.map(([person,where,story,key,target,label])=>chapter(person,where,story,key,target?links([[target,label]]):'')).join('')}</div></section>`).join('')}
   ${sources(['myth','origin','home','preview','warden','bridge','tide','deep','bride','theater','ferry','nymph','boss','dec'])}`;
 }


 // 旧版截图只说明该版本里展示的配置，不能据头像推断变身或获取途径。
 const roster={q:'',role:'',area:'',kind:'',y:0};
 const morphText={'可':'可变身','否':'不可变身','幻阵':'幻阵可选'};
 const aliases={moonward:'叱罗斫辛 月侍 旧晖重明',mantis:'赤络乌沼 赤云岭 沉绡洞 螳螂',tushan:'九尾狐',black:'咒术',turtle:'暴击 减伤'};
 const areas=['地面','空战'],roles=['输出','承伤','辅助'];
 const hasStat=b=>Boolean(records[b.id]);
 const filterKinds={'有数值':hasStat,'出没与获取':b=>b.via,'可变身':b=>b.morph==='可','不可变身':b=>b.morph==='否','PVE 旧例':b=>combos[0][3].includes(b.id)};
 const filterText=b=>clean([b.name,b.stage,b.area,b.role,b.tag,b.via||'',morphText[b.morph]||'',aliases[b.id]||'',...b.notes.flat(),...(records[b.id]||[]),...combos.filter(c=>c[3].includes(b.id)).map(c=>c[0])].join(' '));
 const index=new Map(creatures.map(b=>[b.id,filterText(b)]));
 const portrait=b=>b.icon===null?`<span aria-hidden="true" class="portrait unknown">${b.name[0]}</span>`:
   `<span aria-hidden="true" class="portrait" style="background-position:${b.icon%6*20}% ${Math.floor(b.icon/6)*20}%"></span>`;
 function roleBadge(b){
  return b.role?`<small class="r${roles.indexOf(b.role)}">${b.role}</small>`:'';
 }
 function creatureCard(b){
  return `<a class="beast" href="#beast-${b.id}">${portrait(b)}<div><strong>${b.name}</strong>${roleBadge(b)}
    <p>${[b.area,b.tag].filter(Boolean).join(' · ')}</p></div><span class="chev" aria-hidden="true">›</span></a>`;
 }
 function forms(){
  return `<div class="folio-stats">
    <div><small>官网展示与历次测试 · 按名字查</small><h1>化形图鉴</h1><p>${count} 条记录　<a href="#values">${totalStats} 条有数值 ›</a>　<a href="#hunt">${useful.length} 条有出没或获取线索 ›</a></p></div>
    <button data-photo="f1" class="sample" aria-label="查看已解锁 62/75 的三测截图"><span>三测官方截图 <b>已解锁 62/75</b></span><em>看图 ⤢</em></button>
    </div>
   <p class="db-note">三测截图中，这个角色已解锁 62 项，图鉴共有 75 项。本站跨版本收录，包含不能变身的精怪。公测数量以开服后为准。</p>
   <div class="tools">
    <label class="form-search"><span aria-hidden="true">⌕</span><input type="search" placeholder="搜名字、效果或出处，如「虚弱」" aria-label="搜索化形" autocomplete="off" id="beast-find"></label>
    <div class="selects">
    ${[['role','全部定位',roles],['area','全部场景',areas]].map(([name,title,items])=>`<select aria-label="${title}" data-select="${name}"><option value="">${title}</option>${items.map(x=>`<option ${roster[name]===x?'selected':''}>${x}</option>`).join('')}</select>`).join('')}
    </div>
    <div class="kind">${['',...Object.keys(filterKinds)].map(k=>`<button data-kind="${k}" aria-pressed="${k===roster.kind}">${k||'全部'}</button>`).join('')}</div>
   </div>
   <div class="db-bar"><div id="total" aria-live="polite"></div><button data-clear>清空筛选</button><a class="export" href="./data/forms.csv" download="七界梦谭-化形图鉴.csv">导出全图鉴 CSV ↓</a></div>
   <div id="creatures"></div>
   <details class="footnote"><summary>怎么看版本和收录范围？</summary>
    <p>「三测」表示在三测图里找到过名字或相同头像。每张图只说明当时的面板。二测及更早的信息保留版本，无法确认的技能和获取条件不填。官网「叱罗斫辛」和三测「叱罗月侍」并在一个条目里查阅。</p>
    <p>「有数值」含技能效果、等级预览和交易样例，具体类别可查数值页。「可变身」只统计有变身画面、技能栏或官方明确描述的角色。千面幻阵的可选角色单独标注。</p>
    ${zoomLink('oldbird','对照 8 月旧图')}${zoomLink('f1','对照三测原图')}
   </details>
   ${sources(['third','light','last','mi','home'])}`;
 }
 function updateRoster(){
  const q=clean(roster.q);
  const selected=creatures.filter(b=>(!roster.role||roster.role===b.role)&&(!roster.area||roster.area===b.area)&&
   (!roster.kind||filterKinds[roster.kind](b))&&index.get(b.id).includes(q));
  $('#total').textContent=`显示 ${selected.length} / ${count} 条`;
  $('#creatures').innerHTML=selected.length?selected.map(creatureCard).join(''):'<div class="empty">未找到符合这些条件的化形。<button data-clear>查看全部</button></div>';
  lib().querySelectorAll('[data-kind]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.kind===roster.kind)));
 }
 function clearRoster(){
  Object.assign(roster,{q:'',kind:'',role:'',area:'',y:0});
  if(!$('#beast-find'))return;
  $('#beast-find').value='';
  lib().querySelectorAll('[data-select]').forEach(field=>field.value='');
  updateRoster();
 }
 const tabTitle=k=>photos[k][1];
 function showEvidence(k){
  $('#evidence').innerHTML=imageLink(k,'full-shot',false)+`<div class="under-shot"><span>${tabTitle(k)}</span>${zoomLink(k,'放大')}</div>`;
  lib().querySelectorAll('[data-evidence]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.evidence===k)));
 }
 function beast({b}){
  const version=b.stage==='早期'?'早期官宣':b.stage==='旧图'?'8 月旧图':b.stage;
  const tags=[version,b.area,morphText[b.morph]].filter(Boolean);
  const neighbours=combos.filter(c=>c[3].includes(b.id));
  const specific={mantis:distribution(),stone:links([['conflict','九死诡域'],['map-risk-3','诡相重垣地图']]),owl:links([['story-main','戏台与主线']]),tushan:links([['map-town-2','诡市里的秋金厝']]),cauldron:links([['story-main','剧情首领']])};
  const main=b.pics.map(key=>photos[key][0]);
  const peer=neighbours.length?`<section class="section"><h2>二测被动组合</h2>${neighbours.map(c=>team(c,b.id)).join('')}</section>`:'';
  return `<div class="profile-top"><a href="#forms" class="back-form">‹ 返回化形图鉴</a><span>${tags.join(' · ')}</span></div>
    <div class="profile">
     <div class="bio"><div class="nameplate">${portrait(b)}<div><h1>${b.name}</h1>${roleBadge(b)} <span>${b.tag}</span></div></div>
      ${b.notes.map(([t,v])=>`<section><h3>${t}</h3><p>${v}</p></section>`).join('')}
      ${specific[b.id]||''}
      ${b.match?'<p class="caution">定位由图中同款头像及「攻、护、辅」标记交叉核对，可切换配图查证。</p>':''}
      <div class="paths">${b.via?link('hunt','查获取规则'):''}${hasStat(b)?link('values','对照数值'):''}${link('morph','整备与养成')}</div>
     </div>
     <div class="evidence-box">
      <div id="evidence"></div>
      ${b.pics.length>1?`<div class="evidence-thumbs">${b.pics.map((k,i)=>`<button data-evidence="${k}" aria-pressed="${i===0}" aria-label="${tabTitle(k)}" title="${tabTitle(k)}"><img alt="" src="${picture(k)}"><span>${i+1}</span></button>`).join('')}</div>`:''}
     </div></div>
   ${peer}
   ${sources([...main,...b.refs])}`;
 }
 const eras=['全部','三测','二测','8 月'];
 let era=eras[0];
 function changeEra(value){
  era=value;
  lib().querySelectorAll('[data-era]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.era===era)));
  lib().querySelectorAll('.data-row').forEach(row=>row.hidden=era!=='全部'&&row.dataset.version!==era);
 }
 function values(){
  return `<div class="sheet-top"><h1>化形数值</h1><small>${totalStats} 条带数值的记录 · 点名称看详情</small></div>
   <p class="lead">不同化境、进阶和魂灯下的面板不能直接比较强弱。升级箭头表示该张截图里的前后变化。</p>
   <div class="value-actions"><div class="kind" aria-label="按数值版本筛选">${eras.map(v=>`<button data-era="${v}" aria-pressed="${v===era}">${v} ${Object.values(records).filter(r=>v==='全部'||r[1].startsWith(v)).length}</button>`).join('')}</div>
    <a class="export" href="./data/forms.csv" download="七界梦谭-化形图鉴.csv">导出全图鉴 CSV ↓</a></div>
   <div class="values">
   <div class="head-values"><span>化形</span><span>记录条件</span><span>数值与效果</span><span>限制或补充</span><span>配图</span></div>
   ${Object.entries(records).map(([id,[kind,condition,result,note,pic]])=>{
    const b=creaturesById.get(id);
    return `<div class="data-row" data-version="${condition.split(' · ')[0]}"><a href="#beast-${id}">${portrait(b)}${b.name}</a><div><small>${kind}</small>${condition}</div>
    <p>${result}</p><p>${note}</p>${zoomLink(pic,'看图')}</div>`;
   }).join('')}</div>
   <section class="section"><h2>副本里先分清两种效果</h2>
   <div class="contrast"><div><h3>虚弱 · 敌人打你更轻</h3><p>旋龟在会心后施加虚弱，目标造成的伤害降低 10%。这是生存收益。</p>${toCreature('turtle')}</div>
   <div><h3>咒术 · 敌人挨打更疼</h3><p>黑无常的二测面板写着，处于咒术状态的目标受到的伤害提高 10%。那条被动利用已有的咒术触发回血。</p>${toCreature('black')}</div></div>
   </section>${sources(['third','light','mi','wx','pp'])}`;
 }


 function morph(){
  return `<div class="sheet-top"><h1>整备与养成</h1><small>三测 · 电脑键位</small></div>
   <p class="lead">跟主线解锁后，按 Y 打开「化形」，切到「整备」。先分清变身、法相、被动这三种能力。</p>
   <div class="book gearbook">
    ${imageLink('f4','',false)}
    <div><small>地面、空战各一套</small><h3>1 个化形技，2 个法相技</h3>
    <p>战斗中按 <kbd>~</kbd> 变身 12 秒，期间无法用精魂快速移动。按 <kbd>Alt + 1</kbd> 或 <kbd>Alt + 2</kbd> 释放法相技。用同一个精怪时，化形技与法相技互斥。</p>
    <p>非战斗时按 <kbd>~</kbd> 选形态，单次变身 60 秒，长按空格可化为精魂赶路。</p>
    ${zoomLink('f10','看整备规则')}</div>
   </div>
   <div class="book reverse">
    ${imageLink('f5')}<div><small>地面、空战共用</small><h3>5 个被动</h3>
    <p>被动不占上面的主动位置。图中的叱罗月侍同时装了地面化形技和自己的被动。横来宝则只有法相与被动，不能变身。</p>
    ${links([['beast-moonward','叱罗月侍'],['beast-treasure','横来宝'],['builds','看组合']])}</div>
   </div>
   <section class="section"><h2>变身瞬间有什么用</h2>
   <div class="trio">
    <div><small>输出型 · 特性 E</small><h3>范围攻击并压制</h3><p>图中的狼卫灰风，特性名为「断招」。</p>${toCreature('wolf')}</div>
    <div><small>承伤型 · 特性 Q</small><h3>给周围友方护盾</h3><p>石浊异面的魂丹图能看到护盾类定位和 Q 键特性。</p>${toCreature('stone')}</div>
    <div><small>辅助型 · 特性 R</small><h3>恢复周围友方气血</h3><p>旋龟是地面辅助，它的被动还能给敌人挂虚弱。</p>${toCreature('turtle')}</div>
   </div></section>
   <section class="section"><h2>魂印怎么用</h2>
    <p class="sub">三测规则下，先用对应精怪的魂印修炼六重化境。紫色和金色到第六境后可以继续用魂印提升成长值，最多额外 17 级。橙色到第六境即精进满级。</p>
    <div class="shop-row evidence-row">${figure('f3','冶剑蝎 · 第一境解锁变身及技能')}${figure('f6','旋龟 · 第五境缩短被动间隔')}${figure('f8','比翼 · 进阶预览与品质提示')}</div>
    <div class="paths">${zoomLink('f9','曜品精进说明')}${link('values','看全部数值')}</div>
   </section>
   <section class="section"><h2>魂灯给谁加成</h2>
    <p class="sub">在化形装配页安装。一般魂灯强化变身属性、化形技与法相技。本命魂灯还能增强对应精怪的被动。</p>
    <div class="tales lamps">
     ${chapter('一般魂灯','三测面板 · +4','成长值 +2.2，化形强度 +2.1%，影响化形技的伤害、治疗与护盾。变身后的护体另加 4.2%。','general')}
     ${chapter('灵灯·鼠菇子','三测面板 · +0','成长值 +2.2。专属增益只对鼠菇子生效，变身期间铁壁提升 9%。','mouse')}
    </div>
    <div class="paths">${zoomLink('lamp','魂灯装配页')}${link('hunt','魂灯在哪里拿')}</div>
   </section>
   ${sources(['third','tips','light','mi','pp'])}`;
 }
 function hunt(){
  return `<div class="sheet-top"><h1>化形怎么收集</h1><small>野外 · 副本 · 交易 · 引魂</small></div>
   <p class="lead">12 月 21 日的终测公告确认已调整大世界化形捕捉。下列玩法与样例取自三测，公测掉率和固定刷新点暂不填。</p>
   <div class="book gearbook">
    ${imageLink('f11','',false)}<div><small>先找到精怪魂魄</small><h3>野外捕捉</h3>
    <p>靠近可捕捉的精怪魂魄，按交互提示操作。找目标时，可在大地图查看怪物境界，碰到「执判阴阳」再查生死簿。</p>
    ${links([['world','通冥河谷地图'],['capture','捕捉与魂印']])}</div>
   </div>
   <section class="section"><h2>能对上名字的 ${useful.length} 条线索</h2>
    <p class="sub">出没地、商店样例和系统公告分别标注。点名称查看证据。</p>
    <div class="find-table">
     <div><strong>生死簿</strong><div>${toCreature('mantis')}</div><p>出没于赤络乌沼、赤云岭、沉绡洞。</p>${zoomLink('judge')}</div>
     <div><strong>魂丹来源</strong><div>${toCreature('stone')}</div><p>获取途径栏写有「九死诡域」。</p>${zoomLink('f7')}</div>
     <div><strong>鬼棺交易</strong><div>${toCreature('treasure')}${toCreature('mosquito')}</div><p>使用血沁玄玉购买。图中两颗魂丹标价分别为 150 和 360。</p>${zoomLink('f13')}</div>
     <div><strong>悬颅典肆</strong><div>${toCreature('black')}${toCreature('pocket')}${toCreature('bronze')}</div><p>触碰赤焰鬼火可能遇到强敌，击败后可与诡商交易。</p>${zoomLink('auction')}</div>
     <div><strong>系统公告</strong><div>${toCreature('owl')}</div><p>三测官方战斗图里系统播报了抽卡获得魂丹。</p>${link('beast-owl','查出处')}</div>
    </div>
   </section>
   <section class="section"><h2>从野外事件拿什么</h2>
    <div class="tales">
     ${chapter('千面幻阵','紫霄鬼火 · 最多 4 人','完成「镇煞诛邪」后有概率开启。选择本场化形，按机制解题、躲避攻击。结束时保留的化形魂魄越多，可捕捉的化形品质越高。','phantom')}
     ${chapter('执判阴阳','判官 · 本命魂灯','成为判官后，在指定精怪处按 F「摄魂夺魄」。击杀后必定出现它的魂魄，捕捉成功才可取得对应本命魂灯。','judge',distribution())}
     ${chapter('鬼棺供奉','多余魂印 · 临时被动','遇到提供供奉选项的鬼棺时，可消耗多余魂印换一个持续 30 分钟的野外被动增益，另有概率触发三山诡冢。','offer')}
     ${chapter('化形宝箱','头像是开箱线索','查看宝箱顶上的头像，切换到相应化形，使用化形技，在时限内打破护盾。此处要求你已经有对应化形。','box')}
    </div></section>
   <section class="section"><h2>其他来源</h2><dl class="mini-dl">
    <div><dt>化形</dt><dd>还可以通过引魂和特定副本获得。三测攻略列举了${link('solo','烬海淬心')}，没有给出完整的关卡掉落表。</dd></div>
    <div><dt>魂灯</dt><dd>还可从界外探索、妖心秘境、鬼族易市、妖族易市或引魂获取。${link('morph','看魂灯加成')}</dd></div></dl>
   </section>
   ${sources(['last','third','wild1','wild2','light','abyss'])}`;
 }
 function team([kind,name,pic,ids],active){
  return `<div class="team"><div class="team-head"><h3>${kind} · ${name}</h3>${zoomLink(pic,'原搭配图')}</div>
    <div class="members">${ids.map(id=>{
     const b=creaturesById.get(id);
     return `<a href="#beast-${id}" ${id===active?'aria-current="page"':''}>${portrait(b)}<span>${b.name}</span></a>`;
    }).join('')}</div></div>`;
 }
 function builds(){
  return `<div class="sheet-top"><h1>被动怎么搭</h1><small>二测官方示例 · 仅供认识机制</small></div>
   <p class="lead">以下三套是二测官方给出的五槽组合。每一行都能点头像看条目。开荒时先查技能的生效场景和触发条件。</p>
   ${team(combos[0])}
   <div class="book gearbook">${imageLink('f6')}<div><small>从 PVE 虚弱流读懂一个被动</small><h3>旋龟要先打出会心</h3>
    <p>三测的「旋甲虚引」会让目标造成的伤害降低 10%，持续 3 秒。2 → 3 级缩短的是最短触发间隔。站桩计算伤害时，不要把这个 10% 加到自己的输出上。</p>
    ${links([['values','对照咒术和虚弱'],['beast-turtle','旋龟详情']])}</div></div>
   <div class="book reverse">${imageLink('old6')}<div><small>二测被动 · 岁除积威 3 级</small><h3>有些增益在多人副本里无效</h3>
    <p>击杀精怪可获 1 层炼妖，1 分钟内对精怪的最终伤害提高 6%，护体率提高 3%，最多 5 层。击杀头目、妖王或诡域荒尊可直接叠满。击杀同境精怪还能回复气血和法力。</p>
    <p><strong>截图明确写明，多人副本类玩法中不生效。</strong></p></div></div>
   <section class="section"><h2>另外两套历史组合</h2>${team(combos[1])}${team(combos[2])}</section>
   ${sources(['mi','third'])}`;
 }


 const guides=[
  ['world','通冥河谷地图','世界地图 河谷 鬼门 精怪境界 练气 筑基 凝丹 元婴 化神 炼虚'],
  ['map-town-2','叱罗诡市地图','世界地图 天占 清思游园 定影桥 秋金厝 猫卜哩 暖锅摊 画皮摊 丹炉 五气归元鼎 泉台驻地'],
  ['map-risk-3','诡相重垣地图','九死诡域 PVP 高危野区 对战 提灯 安全区 诡域妖宴 诡相重垣 地图'],
  ['places','七界风景','风景 场景 地理'],
  ['story','故事 · 百艺围城','故事剧情 世界观 世界来历 百艺戏团 司契 赤劫 寒渊 黄小仙 天魂 香火 双月 正气 厄气 正厄 张骞 叱罗霁明 极乐 羽族 羽村 诡市 灵海'],
  ['people','诡市人物关系','关系图 阵营 势力 李唐王室 北 诡差营长 '+people.flatMap(r=>r[1]).map(row=>row.slice(0,2).join(' ')).join(' ')],
  ...ties.map(([k,p,event,name])=>['people-'+k,name,p+' '+event+' '+name]),
  ['story-main','主线前三章','故事剧情 李西宁 主线 三测 悬丝长老 丹蛛娘子 李清光 李风白 主线任务 清思游园 戏面鸮 首领 boss '+chapters.map(x=>x.slice(0,2).join(' ')).join(' ')],
  ['story-film','影片与人物','故事剧情 CG 视频 魔界 神界 妖鬼 叱罗琼音 黄小仙 苏小小 黑白无常 李贺 诗鬼 姬别离 琼花面首 孟婆 '+films.map(x=>x[0]).join(' ')],
  ['forms','化形图鉴','化形 变身 精怪 魂丹 图鉴 名单 角色 宠物 75 62/75'],
  ['values','化形数值','化形 伤害 属性 数据 面板 会心 虚弱 咒术 铁壁 成长 技能 对比'],
  ['morph','化形整备与养成','化形 法相 被动 魂印 魂灯 变身 地面 空战 Y 化境 进阶 技能'],
  ['hunt','化形出没与获取','化形 魂灯 魂丹 捕捉 位置 出没地 获取 掉落 鬼棺 悬颅典肆 千面幻阵 宝箱 生死簿 执判阴阳'],
  ['builds','化形被动搭配','化形 组合 技能 PVE PVP GVG 虚弱 恢复 进攻 岁除积威'],
  ...Object.entries(maps).flatMap(([map,m])=>m.points.map(([name,,,label],n)=>['map-'+map+'-'+(n+1),name,name+' '+label])),
  ...scenes.map(([key,name,place])=>['places-'+key,name+' · 风景',name+' '+place])
 ];
 function search(raw){
  const query=clean(raw);
  if(!query)return '';
  const pages=guides.filter(([,name,keywords])=>clean(name+' '+keywords).includes(query)).map(([id,name])=>[id,name]);
  const hits=creatures.filter(b=>index.get(b.id).includes(query)).sort((a,b)=>Number(b.name.includes(query))-Number(a.name.includes(query)));
  const block=(name,items)=>items.length?`<div class="search-row"><strong>${name}</strong>${links(items)}</div>`:'';
  const results=block('地图与专题',pages)+block('化形图鉴',hits.map(b=>['beast-'+b.id,b.name]));
  return results?`<div class="search-panel">${results}</div>`:'';
 }
 let pinnedY=null;
 function beforeLink(a){
  if($('#beast-find')&&!lib().hidden)roster.y=window.scrollY;
  if(a.closest('nav')&&a.hash==='#forms')clearRoster();
  if(a.closest('.map-image,.where,.thumbs,.node')){
   pinnedY=a.closest('.where')&&window.innerWidth<=940 ? $('.map-box').getBoundingClientRect().top+window.scrollY-12 : window.scrollY;
  }
 }
 function render(info){
  const view={world:mapPage,places,story,people:relations,'story-main':mainStory,'story-film':filmStory,
   forms,beast,values,morph,hunt,builds}[info.page];
  const back=['all','全部功能'];
  lib().innerHTML=`<div class="page-bar"><a href="#${back[0]}" class="return">‹ ${back[1]}</a>${tabs(info)}</div>${view(info)}`;
  if(info.page==='forms'){
   $('#beast-find').value=roster.q;
   $('#beast-find').oninput=e=>{roster.q=e.target.value;updateRoster()};
   lib().querySelectorAll('[data-select]').forEach(field=>field.onchange=()=>{roster[field.dataset.select]=field.value;updateRoster()});
   updateRoster();
  }
  if(info.page==='beast')showEvidence(info.b.pics[0]);
  if(info.page==='values')changeEra(era);
  if(pinnedY!==null){
   info.scroll=pinnedY;
   pinnedY=null;
  }
 }
 function init(showLarge){
  document.getElementById('featured').innerHTML=featured();
  lib().addEventListener('click',e=>{
   const el=e.target.closest('button');
   if(!el)return;
   const {photo,evidence,kind,clear}=el.dataset;
   if(photo)showLarge(largePicture(photo),tabTitle(photo),longPhotos.includes(photo));
   if(evidence)showEvidence(evidence);
   if(el.dataset.era)changeEra(el.dataset.era);
   if(kind!==undefined){roster.kind=kind;updateRoster()}
   if(clear!==undefined)clearRoster();
  });
 }
 return {init,related,route,beforeLink,render,search};
})();
