const V=THREE.Vector3, TAU=2*Math.PI;
const colors={teal:'#147775',deep:'#104c50',light:'#35a49b',gold:'#f6ac36',graphite:'#293741',dark:'#14222b',rubber:'#21292b',metal:'#d6e0e3',steel:'#74848b',ivory:'#ebeeeb',red:'#dd3928',copper:'#d97532'};
const materials=new Map(), geos=new Map(), systems={engine:'Двигатель',drive:'Стыковка и привод',gen:'Альтернатор',cool:'Охлаждение',air:'Впуск и выпуск',fuel:'Топливо',electric:'Управление и АВР',start:'Пуск и датчики',frame:'Рама и опоры'};
let parts=[], byId={},assembly=new THREE.Group(), big=true;
function mat(c){
 if(c?.isMaterial)return c;
 if(!materials.has(c)){
  let metal=['metal','copper','steel'].includes(c);
  materials.set(c,new THREE.MeshStandardMaterial({color:colors[c]||c,metalness:metal?.5:c==='rubber'?.02:.17,roughness:metal?.32:c==='rubber'?.78:.44,side:THREE.DoubleSide}));
 }
 return materials.get(c);
}
function part(id,group,name,desc,connect,expl){
 let g=new THREE.Group();g.name=id;
 if(byId[id]||!(group in systems))throw Error('Проверить узел '+id+' / '+group);
 let a={id,group,name,desc,connect,g,offset:new V(...expl)};
 assembly.add(g);parts.push(a);byId[id]=a;return g;
}
function mesh(g,c,x,y,z,geo){let o=new THREE.Mesh(geo,mat(c));o.position.set(x,y,z);g.add(o);return o}
function cached(key,fn){if(!geos.has(key))geos.set(key,fn());return geos.get(key)}
function box(g,c,x,y,z,w,h,d,b=0){
 let geom=b?cached([w,h,d,b].join(','),()=>new RoundedBoxGeometry(w,h,d,1,Math.min(w/2,h/2,d/2,b))):cached('box',()=>new THREE.BoxGeometry(1,1,1));
 let m=mesh(g,c,x,y,z,geom);if(!b)m.scale.set(w,h,d);return m;
}
function cyl(g,c,x,y,z,r,l,a='y',s=32,t=r){
 let m=mesh(g,c,x,y,z,cached('c'+s+'-'+t/r,()=>new THREE.CylinderGeometry(t/r,1,1,s)));m.scale.set(r,l,r);
 if(a==='x')m.rotation.z=-Math.PI*.5;else if(a==='z')m.rotation.x=Math.PI*.5;return m
}
function bolt(g,x,y,z,a='z',r=.024,c='metal'){return cyl(g,c,x,y,z,r,r*1.1,a,6)}
function torus(g,c,x,y,z,r,t,a='x'){
 let m=mesh(g,c,x,y,z,cached('t'+r+'-'+t,()=>new THREE.TorusGeometry(r,t,8,r>.15?48:24))); if(a==='x')m.rotation.y=Math.PI/2;if(a==='y')m.rotation.x=Math.PI/2;return m;
}
function pipe(g,c,pts,r,smooth=true){
 let p=pts.map(p=>new V(...p));
 if(!smooth||p.length===2){
  let m;for(let i=1;i<p.length;i++){
    let dir=p[i].clone().sub(p[i-1]),cen=p[i].clone().lerp(p[i-1],.5);
    if(dir.length()<1e-6)continue;
    m=cyl(g,c,...cen.toArray(),r,dir.length()+.001,'y',12);m.quaternion.setFromUnitVectors(new V(0,1,0),dir.normalize());
    if(i>1)mesh(g,c,...p[i-1].toArray(),cached('joint'+r,()=>new THREE.SphereGeometry(r,12,8)));
  }return m;
 }
 return mesh(g,c,0,0,0,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),p.length*5,r,10,false));
}
function sticker(g,x,y,z,w,h,txt,bg,fg,angle=0){
 const cv=document.createElement('canvas');cv.width=768;cv.height=Math.round(768*h/w);
 const ctx=cv.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,cv.width,cv.height);ctx.fillStyle=fg;ctx.textBaseline='middle';ctx.textAlign='center';ctx.font='bold '+Math.floor(cv.height*.62)+'px Arial';ctx.fillText(txt,384,cv.height*.53,724);
 let tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
 let m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex}));m.position.set(x,y,z);m.rotation.y=angle;g.add(m);
}
function buildSkid(big){
 const r=part('skid','frame','Силовая рама','Две продольные балки и поперечины удерживают двигатель, альтернатор, радиатор и шкаф на общем основании.','Расположение опор зависит от массы агрегатов и жёсткости рамы.',[0,-.55,0]);
 const d=part('dampers','frame','Виброопоры рамы','Уменьшают передачу вибрации от станции на основание.','Расположены под продольными балками. Число и жёсткость опор требуют расчёта.',[0,-.91,0]);
 for(const s of [-1,1]){
  const z=s*.76;
  box(r,'graphite',0,.275,z,6.32,.206,.11,.015);
  for(let y of [.164,.38])box(r,'dark',0,y,z,6.34,.04,.205,.007);
  box(r,'gold',0,.346,s*.821,6.22,.024,.014);
  for(let x of [-2.89,-1.7,-.15,1.66,2.88]){
   box(r,'steel',x,.26,s*.821,.17,.142,.017,.007);
   for(let dx of [-.046,.046])bolt(r,x+dx,.26,s*.835,'z',.021);
  }
  for(let x of [-2.68,-.54,2.62]){
   box(d,'steel',x,.024,z,.46,.046,.33,.017);cyl(d,'rubber',x,.083,z,.135,.10);cyl(d,'steel',x,.136,z,.145,.026);
   for(let a of [-1,1])bolt(d,x+.186*a,.055,z,'y',.026);
  }
  sticker(r, .708,.257,s*.828,1.14,.127,big?'RU.BEKON    /    ДГУ  100':'RU.BEKON    /    ДГУ   30','#173139','#f1f8f6',s>0?0:Math.PI);
 }
 for(let x of [-3.08,-2.36,-1.36,-.10,.88,1.64,2.68,3.08])box(r,'graphite',x,.28,0,.151,.22,1.46,.01);
 for(let x of [-3.08,3.08])for(let s of [-1,1])bolt(r,x,.404,s*.76,'y',.028);
 const supports=part('feet','frame','Опоры двигателя','Передают вес дизеля на поперечины рамы. Высота опор определяет положение оси коленчатого вала.','Лапы блока опираются на кронштейны. Здесь показан условный вариант крепления.',[-.15,-.21,0]);
 for(let x of [-1.36,-.1])for(let s of [-1,1]){
   let z=.47*s;
   box(supports,'steel',x,.421,z,.30,.065,.30,.012);box(supports,'graphite',x,.55,z,.19,.23,.22,.02);box(supports,'steel',x,.676,z,.28,.05,.22,.012);
   for(let k of [-1,1])bolt(supports,x+.12*k,.461,z,'y',.022);
 }
 const tank=part('tank','fuel','Расходный бак','Хранит дизельное топливо. На макете показан плоский бак внутри рамы.','От бака топливо идёт через фильтр к насосу. Избыток возвращается по отдельной линии.',[-.48,-.4,1.18]);
 box(tank,'deep',-1.865,.38,0,.805,.275,1.28,.042);
 for(let z of [-.43,.43])box(tank,'steel',-1.865,.384,z,.813,.284,.064,.017);
 cyl(tank,'steel',-1.856,.569,.55,.068,.14);cyl(tank,'gold',-1.856,.63,.55,.084,.052,'y',14);
 const hose=part('lines','fuel','Подача и обратка','По одному трубопроводу топливо поступает из бака, по другому излишек возвращается обратно.','На макете линии заканчиваются у топливного насоса. Трасса условная.',[-.22,.06,1.38]);
 for(let i=0;i<2;i++){
  let x=-.67+.13*i,z=.73+i*.04;
  pipe(hose,i?'rubber':'#bd832d',[[x,1.19,.67],[x,1.19,z],[x,.60,z],[-.89,.50,z],[-1.42,.493,z],[-1.58,.565,.54-i*.13],[-1.58,.51,.54-i*.13]],.016);
 }
 const ff=part('filter','fuel','Топливный фильтр','Задерживает загрязнения в потоке топлива перед насосом. Нижняя чаша служит для сбора отстоя.','Входит в линию подачи между расходным баком и насосом высокого давления.',[-.33,.12,.87]);
 box(ff,'steel',-1.18,.60,.675,.225,.07,.155,.01);cyl(ff,'dark',-1.18,.535,.738,.095,.082);
 cyl(ff,'ivory',-1.18,.434,.738,.077,.142);cyl(ff,'gold',-1.18,.369,.738,.079,.041);
 const batt=part('battery','start','Стартерная батарея',big?'На поддоне показана пара батарей. Они отдают энергию стартеру во время пуска.':'Одна батарея на поддоне отдаёт энергию стартеру во время пуска.','Напряжение и ёмкость подбирают по стартеру, контроллеру и условиям холодного пуска.',[1.87,-.085,1.24]);
 box(batt,'steel',2.621,.423,.577,.89,.061,.356,.019);
 for(let x of big?[2.411,2.817]:[2.62]){
  box(batt,'rubber',x,.602,.582,.39,.298,.29,.02);
  box(batt,'graphite',x,.747,.582,.395,.063,.304,.011);
  box(batt,'gold',x,.606,.731,.276,.082,.009);
  for(let i=-1;i<=1;i+=2){
    cyl(batt,i===-1?'red':'steel',x+i*.135,.792,.601,.038,.051);
    cyl(batt,'metal',x+i*.135,.818,.601,.021,.017);
  }
  sticker(batt,x,.61,.739,.23,.071,'BAT','#e9a43c','#112434')
 }
 if(big)pipe(batt,'rubber',[[2.546,.813,.60],[2.555,.852,.576],[2.673,.852,.577],[2.682,.81,.60]],.017);
 const cable=part('cable','electric','Вывод генератора','Силовой кабель соединяет клеммную коробку альтернатора со шкафом.','Маршрут показан схематично. Сечение и способ прокладки не заданы.',[2.596,.24,.71]);
 const yy=big?1.98:1.82;
 pipe(cable,'rubber',[[1.86,yy,.15],[2.035,yy,.15],[2.147,yy-.12,.15],[2.15,.84,.15],[2.22,.687,.06],[2.40,.682,-.04],[2.45,.735,-.04],[2.45,.835,-.04]],.043);
 for(let y of [1.32,1.27,.99])cyl(cable,'steel',2.15,y,.15,.051,.030);
 const pickup=part('speed','start','Датчик частоты вращения','Считывает прохождение зубьев венца маховика. По частоте импульсов автоматика определяет обороты.','Связан с системой управления двигателем. Зазор зависит от исполнения датчика и венца.',[.36,.41,.83]);
 let rr=big?.51:.396;
 cyl(pickup,'metal',.226,1.17,rr,.036,.175,'z',12);cyl(pickup,'gold',.226,1.17,rr+.053,.052,.04,'z',6);cyl(pickup,'dark',.226,1.17,rr+.112,.048,.042,'z');
 pipe(pickup,'rubber',[[.226,1.17,rr+.115],[.226,1.17,rr+.195],[.23,.942,rr+.191],[.22,.56,.511],[.22,.4,.488]],.013);
 for(const [id,n,des,rel,x,y,z] of [['temp','Датчик температуры','Передаёт контроллеру температуру охлаждающей жидкости.','Устанавливается в зоне циркуляции жидкости. Порог предупреждения задают по паспорту двигателя.',-1.55,1.52,.306],['oil','Датчик давления масла','Контролирует давление в системе смазки дизеля.','Передаёт сигнал в контроллер ДГУ. Положение и пороги здесь условны.',-.35,1.048,.454]]){
  const g=part(id,'start',n,des,rel,[-.515,.16,1.31]);cyl(g,'metal',x,y,z,.044,.18,'z',12);cyl(g,'gold',x,y,z+.08,.065,.056,'z',6);cyl(g,'dark',x,y,z+.145,.046,.081,'z');
 }
}
function buildCooling(big){
 let height=big?1.86:1.55,width=big?1.753:1.503,top=.466+height,mid=top-height*.5;
 let core=part('radiator','cool','Радиатор','Через тонкие каналы проходит горячая охлаждающая жидкость. Воздух между рёбрами забирает её тепло.','Верхний и нижний патрубки связывают радиатор с двигателем. Производительность проверяют для стационарного режима.',[-1.28,0,0]);
 let cover=part('grille','cool','Решётка радиатора','Защищает сердцевину от случайного контакта и крупных предметов. Прорези оставляют проход для воздуха.','Крепится к корпусу радиатора. Свободное сечение зависит от требуемого расхода воздуха.',[-1.90,0,0]);
 let fan=part('fan','cool','Вентилятор','Создаёт поток воздуха через радиатор, когда установка стоит на месте.','В модели привод связан с верхним шкивом двигателя. Направление потока проверяют по конкретной крыльчатке.',[-.85,.22,.11]);
 let shroud=part('shroud','cool','Диффузор','Направляет воздух между крыльчаткой и сердцевиной радиатора, ограничивая перетекание мимо рёбер.','Соединяет радиатор с зоной вентилятора. Зазоры в модели условные.',[-1.14,.91,-.76]);
 let water=part('water','cool','Патрубки охлаждения','Верхняя и нижняя магистрали образуют часть замкнутого контура движения охлаждающей жидкости.','Соединяют радиатор с системой охлаждения двигателя. Прокладка показана схематично.',[-.55,.65,-.70]);
 box(core,'dark',-2.41,mid,0,.24,height,width,.04);
 box(core,'graphite',-2.41,mid,0,.265,height-.195,width-.13,.014);
 for(let i=0;i<42;i++)box(core,'steel',-2.548,mid+(i-20.5)*(height-.20)/42,0,.012,.008,width-.15);
 for(let i of [-1,1]){
  const z=(width-.06)*.5*i;
  box(core,'graphite',-2.4,mid,z,.33,height,.098,.019);
  box(core,'gold',-2.421,mid,z+.053*i,.041,height-.172,.009);
  for(let y of [mid,top-.08,.55])bolt(core,-2.323,y,z+.055*i,'z',.026);
  box(core,'graphite',-2.42,.438,.683*i,.50,.076,.307,.017);
  box(core,'steel',-2.46,.536,.692*i,.26,.12,.19,.021);
  box(cover,'dark',-2.60,mid,z,.082,height,.081,.009);
  for(let j=0;j<7;j++)bolt(cover,-2.643,.505+j*(height-.089)/6,z,'x',.018);
  box(cover,'graphite',-2.602,mid+i*(height-.09)*.5,0,.094,.108,width,.019);
 }
 for(let i=0;i<34;i++)box(cover,'graphite',-2.58,mid,(i-16.5)*(width-.14)/34,.034,height-.12,.016);
 for(let s of [-1,1])box(cover,'steel',-2.612,mid,s*width*.237,.031,height-.18,.024);
 box(cover,'gold',-2.639,top-.137,0,.04,.026,width-.137);
 box(cover,'dark',-2.637,mid+.12,0,.029,.22,.834,.024);
 sticker(cover,-2.654,mid+.12,0,.794,.151,'Ru.Bekon','#14232c','#eaf1ed',-Math.PI/2);
 box(core,'graphite',-2.417,top,0,.336,.121,width,.027);
 cyl(core,'steel',-2.399,top+.077,.326,.065,.066);
 cyl(core,'metal',-2.399,top+.122,.326,.083,.045,'y',12);
 let R=big?.62:.479,Y=1.566;
 let wall=new THREE.Shape();let w=width*.46;wall.moveTo(-w,.535-Y);wall.lineTo(w,.535-Y);wall.lineTo(w,top-.014-Y);wall.lineTo(-w,top-.014-Y);wall.closePath();
 let hole=new THREE.Path();hole.absarc(0,0,R+.042,0,TAU,true);wall.holes.push(hole);
 mesh(shroud,'graphite',-2.249,Y,0,new THREE.ExtrudeGeometry(wall,{depth:.021,bevelEnabled:false})).rotation.y=Math.PI/2;
 mesh(shroud,'graphite',-2.112,Y,0,new THREE.CylinderGeometry(R+.043,R+.056,.265,52,1,true)).rotation.z=-Math.PI*.5;
 torus(shroud,'steel',-1.98,Y,0,R+.042,.012);
 for(let i=0;i<8;i++){
   let l=new THREE.Group();l.rotation.x=i*Math.PI/4;l.position.set(-2.036,Y,0);fan.add(l);
   let blade=box(l,'gold',0,R*.567,.028,.034,R*.837,R*.249,.016);blade.rotation.y=.445;blade.rotation.x=.142;
 }
 cyl(fan,'graphite',-1.96,Y,0,.105,.242,'x');cyl(fan,'gold',-2.049,Y,0,.164,.073,'x');
 cyl(fan,'steel',-2.096,Y,0,.082,.057,'x',10);
 for(let i=0;i<6;i++)bolt(fan,-2.09,Y+.12*Math.sin(i*Math.PI/3),.12*Math.cos(i*Math.PI/3),'x',.02);
 for(const [y,z,h,q] of [[1.76,-.22,top-.07,-.60],[.96,-.31,.697,-.543]]){
    pipe(water,'rubber',[[-1.71,y,z],[-1.79,y,z],[-1.829,y+(h-y)*.65,q+.08],[-1.951,h,q],[-2.292,h,q]],.053);
    for(let x of [-2.204,-2.161,-2.12])cyl(water,'steel',x,h,q,.061,.018,'x');
    cyl(water,'metal',-1.741,y,z,.057,.024,'x');
 }
}
// Combine static meshes with identical materials within a selectable part. Keep texture coordinates.
function batch(g){
 let bins=new Map();g.updateMatrixWorld(true);
 g.traverse(o=>{if(o.isMesh){let m=o.material;if(!bins.has(m))bins.set(m,[]);bins.get(m).push(o)}});
 g.clear();
 for(let [m,meshes] of bins){
   const geo=new THREE.BufferGeometry();let n=0,f=0;
   for(let o of meshes){let s=o.geometry;n+=s.attributes.position.count;f+=s.index?s.index.count:s.attributes.position.count}
   let p=new Float32Array(3*n),no=new Float32Array(3*n),uv=m.map?new Float32Array(n*2):null,idx=n>65535?new Uint32Array(f):new Uint16Array(f),base=0,it=0;
   for(let o of meshes){
     let s=o.geometry, a=s.attributes.position,l=a.count;
     if(!s.attributes.normal)s.computeVertexNormals();
     let pm=new THREE.BufferAttribute(p.subarray(3*base,3*(base+l)),3);pm.array.set(a.array);pm.applyMatrix4(o.matrixWorld);
     let nm=new THREE.BufferAttribute(no.subarray(3*base,3*(base+l)),3);nm.array.set(s.attributes.normal.array);nm.applyNormalMatrix(new THREE.Matrix3().getNormalMatrix(o.matrixWorld));
     if(uv&&s.attributes.uv)uv.set(s.attributes.uv.array,base*2);
     if(s.index){for(let v of s.index.array)idx[it++]=v+base}else for(let j=0;j<l;j++)idx[it++]=base+j;
     base+=l;
   }
   geo.setAttribute('position',new THREE.BufferAttribute(p,3));geo.setAttribute('normal',new THREE.BufferAttribute(no,3));if(uv)geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));geo.setIndex(new THREE.BufferAttribute(idx,1));
   geo.computeBoundingBox();geo.computeBoundingSphere();
   const o=new THREE.Mesh(geo,m);o.castShadow=o.receiveShadow=true;o.userData.base=m;g.add(o)
 }
}
function createParts(v){
 for(let a of parts)for(let o of a.g.children){o.geometry.dispose();let m=o.userData.base;if(m?.map){m.map.dispose();m.dispose()}if(o.material!==m)o.material.dispose()}
 assembly.clear();parts=[];byId={};big=v;
 buildEngine(v);buildAlternator(v);buildCabinet(v);buildCooling(v);buildSkid(v);
 parts.sort((a,b)=>Object.keys(systems).indexOf(a.group)-Object.keys(systems).indexOf(b.group));
 for(let [i,a] of parts.entries()){batch(a.g);a.num=String(i+1).padStart(2,'0');a.bounds=new THREE.Box3().setFromObject(a.g);a.center=a.bounds.getCenter(new V());}
 geos.clear()
}
