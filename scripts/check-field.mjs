// 校验跨表引用和本地图片。附加 --write 可重新发布资料站下载的两份表。
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname} from 'node:path';

process.chdir(dirname(fileURLToPath(new URL('../index.html',import.meta.url))));
const base='https://kokoirin.github.io/qijie/';
const text=readFileSync('field-data.js','utf8');
const data=JSON.parse(text.split('window.fieldData = ')[1].trim().replace(/;$/,''));
const {creatures,photos,records,refs,combos,scenes,maps,people,ties,longPhotos}=data;
const ids=new Set(creatures.map(b=>b.id));
const names=new Set(creatures.map(b=>b.name));
assert.equal(ids.size,creatures.length);
assert.equal(names.size,creatures.length);
const needPic=k=>assert(photos[k],'缺少图片说明 '+k);
const needRef=k=>assert(refs[k]&&new URL(refs[k][1]).protocol==='https:','缺少资料来源 '+k);
const urls=keys=>[...new Set(keys)].map(k=>{needRef(k);return refs[k][1]}).join(' | ');
const photoFile=k=>k+(longPhotos.includes(k)?'-full':'')+'.webp';
const files=new Set(['portraits.webp']);
for(const [k,[src,title]] of Object.entries(photos)){
  needRef(src);
  assert(title);
  files.add(k+'.webp');
  files.add(photoFile(k));
}
assert.deepEqual(new Set(readdirSync('field')),files);
for(const file of files){
  const buf=readFileSync('field/'+file);
  assert(buf.length>200&&buf.toString('ascii',8,12)==='WEBP',file);
}
for(const key of longPhotos)needPic(key);
for(const [k,,,,,,src] of scenes){
  needPic(k);
  src.split(' ').filter(Boolean).forEach(needRef);
}
for(const r of ties)needPic(r[5]);
for(const [,group] of people)for(const row of group)needPic(row[3]);
for(const [,,img,list] of combos){
  assert.equal(new Set(list).size,5);
  needPic(img);
  list.forEach(id=>assert(ids.has(id),id));
}
for(const [id,row] of Object.entries(records)){
  assert(ids.has(id));
  assert.equal(row.length,5);
  needPic(row[4]);
}
const labels={'可':'可变身','否':'不可变身','幻阵':'千面幻阵可选','':''};
const icons=new Set();
const rows=creatures.map(b=>{
  assert(b.pics.length&&b.notes.length,b.id);
  b.pics.forEach(needPic);
  if(b.icon!==null){
    assert(Number.isInteger(b.icon)&&b.icon>=0&&b.icon<36&&!icons.has(b.icon),b.id);
    icons.add(b.icon);
  }
  assert(Object.hasOwn(labels,b.morph),b.id);
  const stat=records[b.id]||['','','',''];
  return [b.name,b.stage,b.role,b.area,labels[b.morph],b.tag,b.via,...stat.slice(0,4),
    b.notes.map(([k,v])=>k+'　'+v).join(' / '),
    combos.filter(arr=>arr[3].includes(b.id)).map(c=>c[0]+' '+c[1]).join('、'),
    b.match?'头像与攻护辅标记交叉核对':'',base+'#beast-'+b.id,
    urls([...b.pics.map(k=>photos[k][0]),...b.refs]),b.pics.map(k=>base+'field/'+photoFile(k)).join(' | ')];
});
const areaRows=Object.entries(maps).flatMap(([map,m])=>{
  const main=m.photo||map;
  needPic(main);
  return m.points.map(([name,x,y,range,note,related,,detail],i)=>{
    assert(x>0&&x<100&&y>0&&y<100,name);
    if(detail)needPic(detail);
    return [m.title,i+1,name,range,note,base+'#map-'+map+'-'+(i+1),
      related?base+'#'+related:'',base+'field/'+main+'.webp',detail?base+'field/'+detail+'.webp':'',urls([photos[main][0],...(detail?[photos[detail][0]]:[]),...m.sources])];
  });
});
function csv(filename,headers,rows){
  const content='\ufeff'+[headers,...rows].map(row=>{
    assert.equal(row.length,headers.length,filename);
    return row.map(val=>{
      assert(val!==undefined&&val!==null);
      const s=String(val);
      assert(!/^\s*[=@+-]/.test(s),'请核对表格字段 '+s);
      return '"'+s.replaceAll('"','""')+'"';
    }).join(',');
  }).join('\n')+'\n';
  if(process.argv.includes('--write'))writeFileSync(filename,content);
  else assert(readFileSync(filename,'utf8')===content,filename+' 与原始数据有出入，请用 --write 重新生成。');
}
csv('data/forms.csv',['化形','展示版本','定位','使用场景','变身记录','技能或线索','出没或获取','数值类别','截图条件','数值或效果','限制与补充','历史资料说明','二测组合','核对备注','图鉴页','资料来源','配图'],rows);
csv('data/maps.csv',['三测地图','图中序号','地名或标记','精怪境界或用途','说明','地图页','关联功能','原图','局部图','资料来源'],areaRows);
console.log('通过校验　化形',rows.length,'　地图标记',areaRows.length,'　配图文件',files.size,'　来源',Object.keys(refs).length);
