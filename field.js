'use strict';
// 世界地图、剧情和化形在同一静态页中共用路由、检索和原图查看器。
const Field=(()=>{
 const {refs,photos,maps,scenes,creatures,records,combos,ties,people,longPhotos}=window.fieldData;
 const creaturesById=new Map(creatures.map(b=>[b.id,b]));
 const pages={
  world:['世界地图','world'], places:['七界风景','world'],
  story:['故事剧情','story'], people:['人物关系','story'], 'story-main':['主线前三章','story'], 'story-film':['李贺与日神','story'],
  forms:['化形图鉴','forms'], values:['化形数值','forms'], morph:['整备与养成','forms'],
  hunt:['化形获取','forms'], builds:['被动搭配','forms']
 };
 const navLinks={
  world:[['world','实机地图'],['places','七界风景']],
  story:[['story','完整剧透'],['story-main','主线三章'],['story-film','李贺与日神'],['people','人物关系']],
  forms:[['forms','图鉴'],['values','数值'],['morph','整备养成'],['hunt','获取'],['builds','搭配']]
 };
 const shortcuts={
  start:[['world','通冥河谷地图'],['map-town-2','巡诡夜市地图']],
  journal:[['story','故事与人物'],['story-main','主线前三章']],
  school:[['story-film','司契、赤劫与寒渊的来历'],['builds','化形被动示例']],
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
  let page=id, extra={};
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
  return {page,nav:pages[page][1],title:extra.caption||pages[page][0],...extra};
 }
 const tabs=info=>`<div class="folio-tabs" aria-label="${pages[info.nav][0]}分类">${navLinks[info.nav].map(([id,name])=>
  `<a href="#${id}" ${id===info.page||id==='forms'&&info.page==='beast'?'aria-current="page"':''}>${name}</a>`).join('')}</div>`;
 const count=creatures.length;
 const useful=creatures.filter(b=>b.via);
 const totalStats=Object.keys(records).length;
 function featured(){
  const cards=[['world','night','世界地图','河谷 · 诡市 · 重垣','找地点'],['story','tworealms','故事剧情','你的身世与寻魂之旅','看剧透'],['forms','avatar','化形图鉴',count+' 条记录 · '+totalStats+' 条有数值','查化形']];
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


 // 从头读和两个直达页共用同一份正文。场景按阅读顺序排列，影片不编号为关卡。
 const prologue=[
  ['序章 · 山中旧观','救你一命的黄鼠狼，也想成神',[
   '从前，乡民们在村里祭祀，祈求有人保佑他们。就在这日复一日的供奉中，诞生了你这个民间的神。可等你再睁开眼，肉身已经没了，三魂七魄只剩一道天魂。你记不起自己从前做过什么，连这最后一缕魂也快保不住。',
   '唤醒你的黄小仙，本来在地府当差。钟阎王替他算过，想要成神，得去人间找机缘。他在山中旧观碰见了你。只剩一缕魂，竟然还能化出形体、继续修行！他认准了要跟着你学本事。',
   '这回轮到他给你上香。香火里有供奉之人的心愿，正是这份力量稳住了你的天魂。黄小仙又算出，你丢失的一缕魂落在了妖域。魂里有你的记忆和修为，于是你们动身前往叱罗诡市。'
  ],[['guidehuang','黄小仙，最早给你续命的伙伴'],['temple','你醒来的地方，灵海旧观']],
  '四月线下试玩里，你为保护村民而死。试玩报道把它放在安史之乱，官方身世文却说天魂沉睡数百年。两个时间对不上，暂不把死亡年份写进年表。'],
  ['往事 · 诡市的来历','这座城，最早住的是两群无家可归的人',[
   '天道投下的第一缕生机化成了人。后来有人修炼成神，设下地府，让亡魂得以轮回。人间战乱不休，天道为了恢复平衡，又降下了厄魂，世上才有了精怪。人把自己用的力量叫作「正气」，把精怪的力量叫作「厄气」。这两个名字是人取的。',
   '有群修士为抵御精怪，听从神谕，同时修炼这两种力量。他们失控沾了厄气，被自己的宗门赶了出来。首领叱罗霁明带着大家流亡，途中遇上了同样被迫离家的羽族。',
   '两群人一起在酒泉以南找到了落脚的山谷。霁明和羽族首领极乐各献出一只眼睛，炼成一红一白两轮月亮。双月照亮的村子叫叱罗羽村，后来才有了诡市。'
  ],[['tworealms','红白双月，来自两位首领的眼睛']],'',()=>zoomLink('jile','看羽族首领极乐')],
  ['西汉至晚唐 · 百艺围城','当年立约通商的百艺戏团，怎么来围城了？',[
   '西汉时，汉武帝派张骞带着一群奇人异士西行平乱。这支队伍叫百艺戏团，能把民间技艺变成法术。张骞破开幻阵，发现了村子。他许下一个承诺，叱罗氏帮人间平息厄乱，朝廷就承认他们自成一界，准许两边自由通商。几百年间，小村成了人和妖共同做生意的闹市。',
   '到了晚唐，安史之乱过后，厄乱再起。李唐朝廷认定是异境和妖类招来的灾祸，重新召集百艺戏团，派修士去围剿诡市。还是那个名号，朝廷和奉命办事的人都换了。这一回，鼓声能击破结界，连哄小孩的糖人都能让人陷入幻觉。',
   '你偏偏在这个节骨眼上赶到了城外。你想找回自己的过去，却很快发现，那些散出去的魂魄，早已和这里的人放不下的往事缠在了一起。'
  ],[['han','西汉，张骞率百艺戏团西行'],['night','晚唐，叱罗诡市成为围剿目标']],'',()=>zoomLink('scroll','展开百艺西行画卷')]
 ];
 const chapters=[
  ['第一章 · 闯幽冥，渡魂探秘','李清光找的师妹，就是丹蛛娘子',[
   '城外有兵，城里查得严。你拿不出入城的签文，被守关的诡差拦下。罗浮山的李清光替你解了围。她也在这一带找了好几天，你要找魂，她要找人。两人便结伴往妖域深处走去。',
   '她找的师妹叫李西宁。西宁是唐朝公主，母亲给她取了个盼她安宁的名字，宫里的人却把她当成了可以牺牲的棋子。师父把她带回罗浮山时，她浑身是伤，谁也不理。',
   '山上冷，清光带了张白虎皮给她御寒，随口说这虎大概天生就是做衣料的。西宁一听，点火把虎皮烧了，扔回师姐脚边。'
  ],[['river','你和清光在通冥河谷找到了西宁'],['memory','李西宁的往事 · 官方剧情画面']]],
  ['罗浮往事 · 师姐与师妹','一包米糕，让她又想起了那个家',[
   '西宁从一个不会法术的凡人练起，终于在师门大比上一路打到清光面前。后来两人常在月下切磋。一天，清光从长安赶回来，怀里的米糕还是热的。西宁吃得干干净净，当晚再交手，法器却一再打偏。',
   '清光问她，如果师姐去把那座拿她当牺牲品的唐宫烧了，她会不会痛快些？西宁说她也不知道。她在那里长大，爱过的人、恨过的人都在那里。将来若想回去，宫殿烧了，她还能回哪儿？',
   '第二天，西宁请命下山。送行时，清光想起了那张被烧掉的虎皮。白虎哪有生来就该给人做衣裳的道理，西宁又凭什么生来就要被牺牲？清光最后还想到，西宁和那只虎一样，偏偏遇上了自己。'
  ],[['qingtext','师姐李清光 · 点图读她眼里的西宁']],'',()=>zoomLink('masks','看西宁的记忆')],
  ['通冥河谷 · 重逢','她以为自己已经登上了王座',[
   '一次次遭到背弃后，西宁认准了一件事。只有把权力握在手里，别人才再也不能决定她的生死。她暗中联络虫落的祭司，想靠蛊虫赢下权力之争。结果，蛊虫先吃掉了她自己的心智。',
   '你和清光终于在通冥河谷岸边遇上了西宁。当年一口气吃光热米糕的小师妹，如今成了半人半蛛的丹蛛娘子。她却深信自己已经坐上王座，俯视天下。打到最后，连仅剩的人形也保不住，彻底化成负鼎丹蛛。'
  ],[['throne','她以为自己已经坐上了王座'],['fang','蛊毒吞噬了想要掌控命运的人']],'',()=>zoomLink('reaper','看丹蛛娘子的模样')+link('beast-cauldron','负鼎丹蛛图鉴')],
  ['第二章 · 入诡市，百魇幻戏','戏面鸮想让灭族那一天重新来过',[
   '新的寻魂线索把你带到了诡市的清思游园。这里的戏子有个怪习惯，逮住路过的小妖就讨故事听。等你走进她织出来的幻境，才看见她自己那出戏，怎么唱都唱不完。',
   '戏面鸮生在鵸鵌（qí tú）一族。族人天生能替人吞厄消灾，偏偏这份本事给全族招来了灭门之祸。她被羽族救下，几次想死都没死成，只好躲进一个个话本。后来她还想让时光倒流，独自闯入蜃族禁地，反被困在幻境里许多年。',
   '从禁地回来，她换上戏服。现实里的那一天没能重来，台上的戏倒是可以一遍遍重演。你在幻境里陪她看尽旧事。最后一声锣鼓停下，幻境散去，空台上只留下一声叹息。'
  ],[['owl','一身戏装的戏面鸮']],'',()=>zoomLink('troupe','看清思游园的戏台')+link('dungeon','百魇幻戏玩法')+link('beast-owl','查戏面鸮')],
  ['第三章 · 探魔踪，旧影无妄','你只剩一魂，引路人却生来有两魂',[
   '这一次为你带路的是诡市的叱罗乌士李风白。他生来就有一道正魂、一道厄魂。世人把正和厄分得那么清，他却偏偏两样都有。他也不知道自己从哪里来，漂泊了许久，只有人妖混居的诡市肯收留他。',
   '他曾嫌师父月侍成天守着一扇门，自己偷偷跑去打百艺戏团的斥候。眼看要赢了，却被藏在暗处的头领打伤。回去后师父没骂他，蹲下来替他包扎。袖口一松，露出了从手腕延到小臂的旧伤。风白这才明白，师父也曾想走得很远，是他自己选择留下守门。',
   '如今他受托陪你去魔族荒域。两人闯入心魔幻境，他的身世开始露出线索。本来在诡市城外围城的百艺戏团，竟在魔族的地界上也布了局。'
  ],[['windtext','李风白 · 点图读他和师父月侍的往事']],'',()=>zoomLink('magic','看魔界无妄峰')+zoomLink('wind','看正厄双魂')]
 ];

 const films=[
  ['魔界 · 骨咒生花，万古同欢','弹琵琶的苏小小，还是苏小小吗？',[
   '无妄峰下这片魔境，源自一头渡劫而死的巨妖。它死后，喜怒哀惧爱恶欲七种情感都留在了山川里。后来魔族内乱，封印破裂，山顶的叱罗琼音驱使魔潮向外扩散。',
   '影片把你带到无妄峰的烬梦居。苏小小抱着琵琶，在残影和尸骨之间踉跄走来。琴声一响，人群里的欲望、悲愤一起发作，竟成了催开昙花的养分。花开到极盛，花心里露出来的是一层层白骨。',
   '从花里现身的，才是梦域的主人叱罗琼音。她靠夺舍一次次借用凡人的身体。苏小小这段人生走到尽头，恰好是琼音又一次重生的时刻。'
  ],[['bloom','苏小小在烬梦居弹起琵琶'],['music','昙花盛放，花里藏着累累白骨']],'',()=>link('places-magic','看无妄峰')],
  ['妖鬼 · 百鬼开道，孟婆引路','李贺死了，却没有去投胎',[
   '元和十一年（816 年），诗人李贺去世。雪地里出现一支浩浩荡荡的送葬队伍，牛头马面、黑白无常都来接他。等他再睁眼，已经到了奈河边。孟婆端着汤，在等他选。',
   '喝了汤，他就会忘掉此生，投胎再来。不喝，就得立誓留在幽冥。影片没有让他用一句话回答。只听一声脆响，碗碎在奈河里，李贺的轮回路断了。他以鬼仙的身份留了下来。'
  ],[['snow','雪中送葬 · 百鬼为李贺开道'],['soup','奈河边，孟婆等他做选择']]],
  ['神界 · 请神赴会，此生无忧','十年后，死去的诗人回来救你',[
   '公测片开场写着宝历二年（826 年）秋。画面里，你和黄小仙被困在翻涌的金色雾气里。导演解释，这里是近似你内心世界的「虚无界」。正在侵蚀你神识的那股力量，来自日神。',
   '回看泥塑神像裂开的镜头。裂缝像两面山壁，无数人影从里面伸出手，朝不同方向撕扯你，远处隐约露出日神的浮雕。这是你已经遭遇过的事。导演把这一幕称作「日神车裂主角」，也就是三魂七魄被生生撕开的过程。',
   '等你再次被日神逼到无路可走，鬼界众人赶来。破开迷雾的李长吉，就是十年前没喝成孟婆汤的李贺。长吉是他的字。他问你，明知道这一去可能再也回不来，是否已经下定决心。'
  ],[['rift','被撕开的魂魄 · 导演公开的画面设计'],['arrival','鬼界众人赶来解围 · 影片气氛图']],'',()=>zoomLink('sundeity','看日神的气氛图')],
  ['人间 · 寒衣节','最后，铃声请来了谁？',[
   '你下定决心，抬手摇铃。画面从你的内心转到人间，人群抬起神轿，神将列队，五谷扬起。神像表面渐渐开裂，底下隐约露出一张女子的脸。',
   '官方给出的答案是，应召而来的万千神明里，有你，也有每一个踏进七界的玩家。开头，黄小仙给你一个人上香，保住你最后一缕魂。到了这里，轮到你回应别人的祈愿，和众人一起赴会。',
   '可影片没在这儿结束。到了神界，白发日神一挥手，开头的金色恶雾又出现了。跪拜者仰起头，脸上没有五官，只剩一道符号。片尾响起两句念白。',
   '「碎骨分身，无非一梦太平。」<br>「剥梁抽脊，只为金廷永固。」',
   '<strong>我的理解是，</strong>这两句话又把人带回了西宁烧掉的那张虎皮。有人甘愿牺牲自己求个太平，有人却要牺牲别人保住自己的位置。当初，谁问过那只白虎愿不愿意？又有谁问过西宁？'
  ],[['summons','摇铃的那只手，属于你'],['sungod','镜头最后转向神界的日神']]]
 ];
 function episode([part,title,paragraphs,pics,note,more]){
  return `<section class="episode"><div class="narration"><small>${part}</small><h2>${title}</h2>
    ${paragraphs.map(text=>`<p>${text}</p>`).join('')}
    ${more?`<div class="side-pics">${more()}</div>`:''}
    ${note?`<p class="version-note">${note}</p>`:''}</div>
    <aside>${pics.map(([pic,caption])=>figure(pic,caption)).join('')}</aside></section>`;
 }
 function story(){
  return `${banner('tworealms','背景与主线 · 全文剧透','你是村民供出来的神','日神撕散了你的魂魄。把你从沉睡中唤醒的是一只黄鼠狼，后来赶来救你的，是已经死去十年的诗人李贺。')}
   <article class="chronicle">
    ${prologue.map(episode).join('')}
    ${sources(['village','trial','origin','little','myth','artsmarch','home'])}
    ${mainText()}
    ${filmText()}
   </article>${extraLore()}`;
 }
 function mainText(){
  return `<div class="story-break"><small>三测主线与人物小传</small><h2>一个找魂，一个找人</h2></div>
   ${chapters.map(episode).join('')}
   <div class="alternative">${imageLink('incense')}<div><h3>黄小仙还讲过一个偷渡的版本</h3>
   <p>二测的入城经过和上面的三测预告有些不同。你俩躲进宝箱想混进诡市，结果连箱子一起被送进了地牢。黄小仙掏出老邻居鼠菇子的一缕残魂，你变成鼠菇子，从背后敲倒狱卒，摸走了钥匙。</p>
   <p>蚊道人从血雾里冒出来，你把黄小仙塞进乾坤袋。等他爬出来，蚊道人已经死了。你一回头，竟也变成了那只蚊子。后来你们又在龙梯上打下百艺戏团的巨型傀儡悬丝长老。黄小仙正想听你传授修仙心得，你从袋里掏出两个窝窝头。</p>
   <div class="side-pics">${zoomLink('bailiff','看悬丝长老')}${link('forms','查化形图鉴')}</div></div></div>
   ${sources(['script','memory','boss','owlplay','wind','little','preview','director'])}`;
 }
 function filmText(){
  return `<div class="story-break"><small>三支影片 · 与主线相连的往事</small><h2>无妄峰的真相，和一个未去投胎的人</h2>
    <p>影片把故事带向了三个地方。下面先看李风白带你去的魔界，再倒回十年前，看看后来救你的人死后去了哪里。</p></div>
    ${films.map(episode).join('')}
    <div class="last-line"><h3>李贺和你，最早在哪里见过？</h3>
    <p>导演说，李贺对你生命的开端和冒险的开端都很重要。在寒渊流派的起源故事里，也有一位诗鬼。唐初，一位刚诞生的神还在做梦，一位诗鬼跨越时光，走进了这个梦。整整十八年，他给小神讲长安的灯火、边塞的风雪和人间的离合，陪祂长大。小神把他当老师，也当父亲。分别时，祂冻住天地，还是没能把诗鬼留下。</p>
    <p>这段往事和你的经历颇像，但文中没有点明小神和诗鬼的名字。能确定的是李贺这次救了你。日神为何偏偏选中你、你最后能否找齐二魂七魄，公开剧情还没有交代。</p>
    ${links([['people','看人物关系图'],['places','回看七界风景']])}</div>
    ${sources(['dec','director','frames','village','sects','preview'])}`;
 }
 function mainStory(){
  return `${banner('river','主线前三章 · 全文剧透','从通冥河谷到魔族荒域','你散落的魂魄，和诡市里许多人的执念缠在了一起。所以每追到一条线索，你都得走进另一段人生。')}
   <article class="chronicle">${mainText()}</article>
   ${links([['story-film','接着读李贺与日神'],['story','从头读完整故事']])}`;
 }
 function filmStory(){
  return `${banner('sundeity','公测影片与导演访谈 · 全文剧透','日神撕魂，李贺解围','那个出手救你的李长吉，正是诗人李贺。十年前，孟婆面前碎掉的那只碗，解释了一个死人为何还能回来。')}
   <article class="chronicle">${filmText()}</article>${extraLore()}`;
 }
 function extraLore(){
  return `   <section class="section"><h2>你选的流派又从哪里来？</h2>
    <div class="book">${imageLink('arts')}<div><small>司契 · 上古巫者</small><h3>符咒为什么有力量</h3>
    <p>司契的先人以符通脉，与天地立约，借山川灵脉布阵。法术背后有代价，背誓之人会失去庇护，修为溃散。</p>
    ${links([['school','流派与专精'],['fight','地面战斗']])}</div></div>
    <dl class="mini-dl"><div><dt>赤劫</dt><dd>被放逐的精怪想活下去，修行者想借它们的力量。双方以血立契，封魂入剑。</dd></div>
    <div><dt>寒渊</dt><dd>那场长梦醒来时，神祇为留下诗鬼而冻彻天地。寒渊一脉的来历，便在这场离别里。</dd></div></dl>
   </section>
   <section class="section"><h2>界里拾异</h2><p class="sub">十二月的两篇官方人物小传。</p>
    <div class="tales">
     ${chapter('姬别离','12 月 15 日 · 一方妆台','含冤死在刑场，她不肯转世，在乱葬岗守着一张旧妆台。荒坟里没有镜子，她想借旁人的眼睛，再看一眼自己的模样。','lady')}
     ${chapter('琼花面首','12 月 2 日 · 一曲阮琴','他能用琴声织出让人含笑而终的美梦。他不解的是，人们在美梦里所求的，往往只是和故人照常过一天。','lute')}
    </div></section>
   ${sources(['sects','lady','lute'])}`;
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
   ${sources(['myth','origin','home','preview','warden','bridge','tide','deep','bride','theater','ferry','nymph','boss','dec','little','script','memory','wind','director'])}`;
 }


 // 旧版截图只说明该版本里展示的配置，不能据头像推断变身或获取途径。
 const defaults={q:'',role:'',area:'',kind:''};
 const roster={...defaults};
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
  Object.assign(roster,defaults);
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
  ['story','故事剧透 · 你是谁','故事剧情 全部剧透 世界观 世界来历 背景故事 人物身世 主角 村民 野神 日神 天魂 安史之乱 李贺 黄鼠狼 钟阎王 百艺戏团 司契 赤劫 寒渊 黄小仙 天魂 香火 双月 正气 厄气 正厄 张骞 叱罗霁明 极乐 羽族 羽村 诡市 灵海'],
  ['people','诡市人物关系','关系图 阵营 势力 李唐王室 北 诡差营长 '+people.flatMap(r=>r[1]).map(row=>row.slice(0,2).join(' ')).join(' ')],
  ...ties.map(([k,p,event,name])=>['people-'+k,name,p+' '+event+' '+name]),
  ['story-main','主线前三章','故事剧情 剧透 西宁公主 唐宫 李西宁 月侍 罗浮山 师姐 师妹 虎皮 米糕 双魂 蛊虫 心魔幻境 无妄峰 主线 三测 悬丝长老 丹蛛娘子 李清光 李风白 主线任务 清思游园 戏面鸮 首领 boss '+chapters.map(x=>x.slice(0,2).join(' ')).join(' ')],
  ['story-film','李贺与日神 · 影片剧透','故事剧情 CG 失魂 伏笔 寒渊 神祇 诗人 鬼仙 长吉 李长吉 日神 寒衣节 请神 车裂 天魂 主角 轮回 视频 元和 宝历 魔界 神界 妖鬼 叱罗琼音 黄小仙 苏小小 黑白无常 李贺 诗鬼 姬别离 琼花面首 孟婆 '+films.map(x=>x[0]).join(' ')],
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
 function snapshot(){
  if($('#beast-find'))return {roster:{...roster},open:$('.footnote').open};
  if($('.values'))return {era};
  const shot=$('[data-evidence][aria-pressed=true]');
  return shot?{evidence:shot.dataset.evidence}:{};
 }
 // 地图和人物图的局部切换保持现场，历史返回则由路由统一处理。
 function linkPosition(a){
  if(a.closest('.where')&&window.innerWidth<=940)return $('.map-box').getBoundingClientRect().top+window.scrollY-12;
  if(a.closest('.map-image,.where,.thumbs,.node'))return window.scrollY;
  return 0;
 }
 function render(info,saved={}){
  if(info.page==='forms')Object.assign(roster,defaults,saved.roster);
  const view={world:mapPage,places,story,people:relations,'story-main':mainStory,'story-film':filmStory,
   forms,beast,values,morph,hunt,builds}[info.page];
  const back=['all','全部功能'];
  lib().innerHTML=`<div class="page-bar"><a href="#${back[0]}" class="return">‹ ${back[1]}</a>${tabs(info)}</div>${view(info)}`;
  if(info.page==='forms'){
   $('.footnote').open=!!saved.open;
   $('#beast-find').value=roster.q;
   $('#beast-find').oninput=e=>{roster.q=e.target.value;updateRoster()};
   lib().querySelectorAll('[data-select]').forEach(field=>field.onchange=()=>{roster[field.dataset.select]=field.value;updateRoster()});
   updateRoster();
  }
  if(info.page==='beast')showEvidence(info.b.pics.includes(saved.evidence)?saved.evidence:info.b.pics[0]);
  if(info.page==='values')changeEra(eras.includes(saved.era)?saved.era:era);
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
 return {init,related,route,linkPosition,snapshot,render,search};
})();
