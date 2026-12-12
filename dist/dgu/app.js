const $=id=>document.getElementById(id),all=s=>Array.from(document.querySelectorAll(s));
const mini=()=>matchMedia('(max-width:760px),(max-height:505px),(max-width:980px) and (orientation:portrait)').matches, clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const icons={
 tag:'M3 3h8l10 10-8 8L3 11z M7 7h.1 M7.9 7a.9.9 0 1 1-1.8 0 .9.9 0 0 1 1.8 0',
 tune:'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10 M11 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0M17 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0M11 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
 full:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',exit:'M9 4v5H4m11-5v5h5M4 15h5v5m6 0v-5h5',
 plus:'M4 12h16M12 4v16',minus:'M4 12h16',fit:'M3 8V4h5m8 0h5v4M3 16v4h5m8 0h5v-4M7 8h10v8H7z',
 cube:'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5m-9 5v10',layers:'m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 cut:'M12 3a9 9 0 1 0 9 9h-9zM15 3a9 9 0 0 1 6 6h-6zM5 8l3-3m-4 9 6-6m-4 10 4-4m0 7 6-6',
 panel:'M5 2h14v20H5zM8 5h8v6H8zM9 15h1m4 0h1m-6 3h1m4 0h1',info:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 11v5m0-9v.4',
 close:'M6 6l12 12M6 18 18 6',search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6',save:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 next:'m9 6 6 6-6 6',prev:'m15 6-6 6 6 6',engine:'M7 7h10l2 3v3h2V9h1v9h-3l-2 2H8l-3-4H3V9h4zM10 7V4m-3 0h7M1 10v6',
 drive:'M2 9h4v6H2m20-6h-4v6h4M6 6h4v12H6zM14 6h4v12h-4zM10 12h4',
 gen:'M13 2 4 14h7l-1 8 10-13h-8z',cool:'M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3m-6 16 3-3 3 3M5 6l1 4-4 1m20 2-4 1 1 4M2 13l4 1-1 4M19 6l-1 4 4 1',
 air:'M2 8h10a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M3 16h10a3 3 0 1 1-3 3',
 fuel:'M3 21V5q0-2 2-2h7q2 0 2 2v16M1 21h15M6 6h5v5H6zM14 12h2q2 0 2 2v3a2 2 0 0 0 4 0V8l-4-4M22 10h-2V7',
 start:'M2 6h20v14H2zM5 6V3h3v3m8 0V3h3v3M5 13h5m-2.5-2.5v5M14 13h5',
 frame:'M2 8h20v4H2zM5 12v5h4v-5m6 0v5h4v-5M3 18h8m2 0h8',focus:'M12 2v5m0 10v5M2 12h5m10 0h5M19 12a7 7 0 1 1-14 0 7 7 0 0 1 14 0'
};icons.electric=icons.panel;
function icon(n,w=19){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" width="'+w+'" height="'+w+'"><path d="'+icons[n]+'"/></svg>'}
all('[data-i]').forEach(n=>n.innerHTML=icon(n.dataset.i));
let mode='main',selected=null,solo=false,hasGL=true,labelOn=true,viewW=0,viewH=0,frameRequest=0,timer;
const view=$('view'),canvas=$('model'),sceneEl=$('scene');
function toast(s){clearTimeout(timer);$('toast').hidden=false;$('toast').textContent=s;timer=setTimeout(()=>$('toast').hidden=true,3200)}
function showInfo(){if(!$('about').open)$('about').showModal()}
$('info').onclick=$('foothelp').onclick=showInfo;
$('about').addEventListener('click',e=>{if(e.target===$('about')&&(e.clientX<$('about').getBoundingClientRect().left||e.clientX>$('about').getBoundingClientRect().right||e.clientY<$('about').getBoundingClientRect().top||e.clientY>$('about').getBoundingClientRect().bottom))$('about').close()});
let dirty=false,turnId=0,lastTurn=0;
function spin(active){
 cancelAnimationFrame(turnId);lastTurn=0;$('spin').checked=active;
 if(!active)return;
 function step(t){
  if(!$('spin').checked||!hasGL)return;
  const delta=lastTurn?Math.min(t-lastTurn,70):0;lastTurn=t;
  const d=cam.position.clone().sub(controls.target).applyAxisAngle(new V(0,1,0),delta*.00031);
  cam.position.copy(controls.target).add(d);controls.update();refresh();turnId=requestAnimationFrame(step);
 }
 turnId=requestAnimationFrame(step)
}
$('spin').onchange=()=>spin($('spin').checked);

function refresh(){if(!hasGL||dirty)return;dirty=true;frameRequest=requestAnimationFrame(()=>{dirty=false;renderer.render(scene,cam);arrangePins()})}
function activeParts(){return parts.filter(a=>mode==='cab'?(a.id.startsWith('c')&&a.id!=='cable'):mode==='cut'?cutIds.includes(a.id):true)}
function sceneNodes(){
 let arr=activeParts();
 if(solo&&selected)arr=[selected];
 for(let a of parts){
  a.g.visible=arr.includes(a);
  for(let o of a.g.children){
    const base=o.userData.base;
    if(o.material!==base){o.material.dispose();o.material=base}
    if(!a.g.visible||!selected||solo)continue;
    if(a===selected){
     if(!base.map){o.material=base.clone();o.material.emissive.setHex(0xd38614);o.material.emissiveIntensity=.44}
    }else{
     let m=base.clone();m.transparent=true;m.opacity=.17;m.depthWrite=false;m.side=THREE.FrontSide;
     o.material=m;
    }
  }
 }
 if(!hasGL)return;
 const e=mode==='expl'?+$('explode').value/100:0,d=mode==='cab'&&!solo?+$('door').value/100:0;
 pose(e,d,mode==='cut'&&!solo);
 shadow.visible=$('shadows').checked&&mode==='main'&&!solo&&!selected;
 grid.visible=$('grid').checked&&mode==='main'&&!solo;
 renderer.shadowMap.enabled=$('shadows').checked&&!selected&&mode!=='expl';
}
function cameraDir(){
 const dir={top:[0,1,.0001],front:[0,.015,1],back:[0,.06,-1],left:[-1,.04,0]};
 return dir[$('angle').value]||(mode==='cab'&&!solo?(+$('door').value<18?[-1,1,10]:cabDir):mode==='cut'?genDir:mainDir)
}
function fit(focus=false,retain=false){
 if(!hasGL)return;
 const ratio=viewW/viewH,dir=retain?cam.position.clone().sub(controls.target).normalize().toArray():cameraDir();
 const range=focus&&selected?[selected]:parts.filter(a=>a.g.visible);
 const top=sceneEl.getBoundingClientRect().top;
 const flat=mini()&&viewH<505&&viewW>viewH;
 const safeTop=flat?34:Math.max(0,document.querySelector('.intro').getBoundingClientRect().bottom-top+5,mini()?document.querySelector('.zoom').getBoundingClientRect().bottom-top+4:0);
 const safeBottom=document.querySelector('.baseControls').getBoundingClientRect().top-top-6;
 const width=viewW-(flat?112:mini()?20:108),height=Math.max(viewH*.32,safeBottom-safeTop);
 const box=fitSpec(dir,width/height,solo?1.13:1.04,range);
 cam.left=-3*ratio;cam.right=3*ratio;cam.top=3;cam.bottom=-3;
 cam.zoom=Math.min(controls.maxZoom,box.zoom*height/viewH);cam.position.copy(box.pos);cam.lookAt(box.target);
 const pan=new V(mini()?0:21,(safeTop+safeBottom-viewH)/2,0).multiplyScalar(6/viewH/cam.zoom).applyQuaternion(cam.quaternion);
 cam.position.add(pan);controls.target.copy(box.target).add(pan);cam.updateProjectionMatrix();controls.update();cam.updateMatrixWorld();refresh()
}
function adjustSize(){
 if(!hasGL)return;
 viewW=view.clientWidth;viewH=view.clientHeight;if(!viewW||!viewH)return;
 const res=Math.min(+$('quality').value,4000/viewW,3400/viewH);
 renderer.setPixelRatio(res);renderer.setSize(viewW,viewH,false);fit(false,true)
}
function viewText(){
 $('label').textContent=solo?'Узел '+selected.num:({main:'3D-модель  /  Общий вид',expl:'3D-модель  /  Разборка',cut:'3D-модель  /  Разрез',cab:'3D-модель  /  Автоматика'})[mode];
 document.querySelector('h1').textContent=solo?selected.name:({main:'Дизельная электростанция',expl:'Разнесённый вид',cut:'Привод и альтернатор',cab:'Шкаф управления и АВР'})[mode];
 $('subtitle').textContent=document.body.classList.contains('isfull')&&selected?selected.name:solo?systems[selected.group]:(mode==='cut'?'Условный вырез статора':mode==='cab'?'АВР · автоматический ввод резерва':big?'ЯМЗ-238 · V8 с турбонаддувом':'Д-243 · 4 цилиндра в ряд');
 $('explodeBar').hidden=!hasGL||mode!=='expl'||solo;$('doorBar').hidden=!hasGL||mode!=='cab'||solo;
 $('ep').textContent=$('explode').value+'%';$('dp').textContent=$('door').value+'%';
 all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',mode===b.dataset.mode&&!solo));
 all('[data-v]').forEach(b=>b.setAttribute('aria-pressed',big===(b.dataset.v==='b')));
 $('guide').textContent=mode==='cut'?'Кожух снят · Узлы стыковки разнесены':mode==='cab'?'Выберите аппарат, чтобы узнать его назначение':mode==='expl'?'Перемещайте ползунок, чтобы разделить узлы':'Тяните для вращения · Колесо или два пальца меняют масштаб';
 if(!hasGL){
   $('subtitle').textContent='Для вращения откройте файл в браузере с WebGL';
   let key=mode==='main'?(big?'big':'small'):({expl:'exp',cab:'panel',cut:'cut'})[mode]+(big?'':'Sm');
   $('fallback').src=pics[key];$('guide').textContent='Статический вид · Откройте в браузере с WebGL для вращения';$('label').textContent='Статический вид';
 }
}
function inspector(){
 const slot=$('panel');
 if(!selected){
  let P=big?100:30,S=P/.8,I=S*1000/(Math.sqrt(3)*400);
  const number=(x,n)=>x.toLocaleString('ru-RU',{maximumFractionDigits:n});
  let m=(x,u)=>'<div class="metric"><b>'+x+'</b><span>'+u+'</span></div>';
  slot.innerHTML='<div class="over"><strong>Расчётный режим</strong><span>3 фазы · 50 Гц</span></div><div class="summary">'+m(P,'кВт · цель')+m(number(S,1),'кВА')+m(number(I,1),'А · линия')+'</div><button id="calc" class="statNote"><span>400 В &nbsp;·&nbsp; cos φ = 0,8</span>Как рассчитано '+icon('next',15)+'</button>';
  $('calc').onclick=showInfo;
 }else{
  let a=selected;
  slot.innerHTML='<div class="partHeader"><div class="number">'+a.num+' &nbsp; / &nbsp; '+systems[a.group]+'</div><button id="prev" title="Предыдущий узел" aria-label="Предыдущий узел">'+icon('prev')+'</button><button id="next" title="Следующий узел" aria-label="Следующий узел">'+icon('next')+'</button><button id="deselect" title="Закрыть карточку" aria-label="Закрыть карточку">'+icon('close')+'</button></div><div class="partInfo"><h2>'+a.name+'</h2><p>'+a.desc+'</p><p class="linkage">'+a.connect+'</p></div>'+(hasGL?'<div class="partControls"><button class="prime" id="solo">'+icon(solo?'layers':'cube')+(solo?'В сборке':'Отдельно')+'</button><button class="subButton" id="focus">'+icon('focus')+'Приблизить</button></div>':'');
  if(hasGL){
   $('solo').onclick=()=>{solo=!solo;viewText();inspector();sceneNodes();fit();makePins()};
   $('focus').onclick=()=>{if(solo){cam.zoom*=1.24;controls.update();cam.updateProjectionMatrix();refresh()}else fit(true)};
  }
  $('prev').onclick=()=>cycle(-1);$('next').onclick=()=>cycle(1);$('deselect').onclick=()=>pick(null)
 }
 slot.scrollTop=0
}
function catalog(){
 const query=$('q').value.trim().toLowerCase().replaceAll('ё','е'),el=$('catalog');
 const norm=s=>s.toLowerCase().replaceAll('ё','е');
 const visible=activeParts().filter(a=>!query||norm(a.name+' '+systems[a.group]+' '+a.num+' '+({ePump:'тнвд',cATS:'авр',aAvr:'avr',battery:'акб аккумулятор',aShell:'генератор',aPlate:'фланец',eBlock:'двс дизель',eCoverA:'клапаны'}[a.id]||'')).includes(query));
 $('counter').textContent=visible.length;
 let keep=all('#catalog details[open]').map(x=>x.dataset.group),scroll=el.scrollTop;
 el.replaceChildren();
 for(let [group,title] of Object.entries(systems)){
   let rows=visible.filter(a=>a.group===group);if(!rows.length)continue;
   let d=document.createElement('details');d.dataset.group=group;
   d.open=!!query||keep.includes(group)||group===selected?.group||mode==='cab'||mode==='cut';
   d.innerHTML='<summary><i>'+icon(group,20)+'</i>'+title+'<small>'+rows.length+'</small>'+icon('next',16)+'</summary>';
   for(let a of rows){
    let b=document.createElement('button');b.innerHTML='<span>'+a.num+'</span>'+a.name;b.className='part';b.dataset.id=a.id;b.setAttribute('aria-pressed',a===selected);
    b.onclick=()=>{document.activeElement?.blur();pick(a,true);if(mini())window.scrollTo({top:0,behavior:'instant'})};d.appendChild(b);
   }el.appendChild(d)
 }
 if(!visible.length)el.innerHTML='<div class="empty">В этом виде совпадений нет. Очистите поиск или откройте общий вид.</div>';
 el.scrollTop=scroll;
 if(selected&&!mini()){
  let b=el.querySelector('[aria-pressed=true]');if(!b)return;
  let p=b.getBoundingClientRect(),r=el.getBoundingClientRect();
  if(p.bottom>r.bottom||p.top<r.top)el.scrollTop+=p.top-r.top-50
 }
}
function cycle(step){let l=activeParts();pick(l[(l.indexOf(selected)+l.length+step)%l.length],true)}
function pick(a,viaList=false){
 spin(false);let reframe=solo||viaList;
 if(!a)solo=false;
 selected=a;hideHint();
 if(a&&viaList&&hasGL&&!solo){
   if(mode==='cab'&&!openIds.includes(a.id))$('door').value=100;
   if(mode==='cab'&&openIds.includes(a.id))$('door').value=0;
 }
 viewText();inspector();catalog();sceneNodes();if(reframe||!a)fit();makePins();refresh();
 if(document.body.classList.contains('isfull')&&a)toast(a.name+' · '+a.desc);
}
function changeMode(m){
 spin(false);selected=null;solo=false;mode=m;$('q').value='';$('angle').value='default';if(mode==='cab')$('door').value=100;
 $('settings').hidden=true;$('tune').setAttribute('aria-expanded',false);$('catalog').replaceChildren();hideHint();
 viewText();inspector();catalog();sceneNodes();makePins();fit()
}
function switchVariant(v){
 if(v===big)return;
 let prevMode=mode;createParts(v);changeMode(prevMode)
}
let pinData=[];
function makePins(){
 $('pins').replaceChildren();$('leaders').replaceChildren();pinData=[];
 if(!hasGL||!labelOn||selected)return;
 const entries={
 main:[['radiator','Радиатор',-.04,-1],['eBlock',big?'ЯМЗ-238':'Д-243',-.025,-1],['aShell','Альтернатор',.048,1],['cCase','Шкаф АВР',.01,-1],['skid','Рама',-.14,1]],
 expl:[['fan','Вентилятор',-.015,-1],['eAirFilter','Фильтр',0,-1],['aStator','Статор',.045,1],['cCase','Шкаф',.03,-1]],
 cut:[['aFlywheel','Маховик',-.01,-1],['aDisc','Диски',-.012,1],['aPlate','Плита',.028,-1],['aRotor','Ротор',-.06,1],['aStator','Статор',.01,-1],['aAvr','AVR',.12,-1]],
 cab:+$('door').value>55?[['cGrid','Сеть',-1,0],['cGen','Генератор',1,0],['cATS','Ввод резерва',1,0],['cCT','Датчики тока',-1,0],['cCharger','Зарядка',1,0],['cTerm','Клеммы',-1,0]]:[['cPanel','Контроллер',-1,0],['cStop','Останов',1,0]]
 }[mode];
 for(let [id,name,x,y] of entries){
  let a=byId[id];if(!a)continue;
  const btn=document.createElement('button');btn.className='pin';btn.textContent=name;btn.onclick=()=>pick(a);btn.title=a.name;
  $('pins').append(btn);let group=document.createElementNS('http://www.w3.org/2000/svg','g');group.innerHTML='<path fill="none" stroke="#69868a" stroke-width="1.2"/><circle r="4.3" fill="#087971" stroke="white" stroke-width="1.8"/>';
  $('leaders').append(group);pinData.push({btn,a,x,y,group})
 }
 refresh()
}
function arrangePins(){
 if(!pinData.length)return;
 let rects=[],H=viewH,W=viewW,top=sceneEl.getBoundingClientRect().top,lo=document.querySelector('.intro').getBoundingClientRect().bottom-top+16,hi=document.querySelector('.baseControls').getBoundingClientRect().top-top-17;
 if(mini())lo=W>H&&H<505?48:Math.max(lo,111);
 let sw=mini()?W-10:W-66;
 for(let {btn,a,x,y,group} of pinData){
  const pt=a.center.clone();
  if(a.id==='aStator')pt.y+=big?.37:.29;
  if(a.id==='eBlock'){pt.y+=.34;pt.z+=.43}
  if(a.id==='cCase'){pt.y+=.65;pt.z+=.37}
  if(a.id==='aRotor')pt.x+=.12;
  if(a.id==='skid')pt.z=.78;
  if(a.id==='radiator')pt.y+=.36;
  if(a.id==='aShell')pt.z=big?.63:.45;
  pt.applyMatrix4(a.g.matrixWorld).project(cam);
  const u=(pt.x+1)*W/2,v=(1-pt.y)*H/2;
  let e=btn.offsetWidth/2||btn.getBoundingClientRect().width/2||44;
  const px=clamp(y===0?W*.5+x*Math.min(W*.338,H*.395):u+x*W,10+e,sw-e);
  const py=clamp(y===0?v:v+(y>0?1:-1)*Math.max(80,H*(mini()?.234:.217)),lo,hi);
  const skip=u<0||u>W||v<lo-10||v>hi+10||hi-lo<48||(Math.abs(py-v)<26&&Math.abs(px-u)<e+23)||(!mini()&&px+e>W-155&&py<99)||rects.some(([x0,y0,r])=>Math.abs(x0-px)<r+e+8&&Math.abs(y0-py)<33)||(mini()&&W<520&&['skid','eAirFilter','aDisc','aPlate'].includes(a.id));
  btn.style.visibility=skip?'hidden':'visible';group.style.display=skip?'none':'';
  if(skip)continue;
  rects.push([px,py,e]);btn.style.left=px+'px';btn.style.top=py+'px';
  group.firstChild.setAttribute('d','M'+px+' '+py+' L'+(y===0?(px+u)*.5:px)+' '+(y===0?py:(py+v)*.5)+' L'+u+' '+v);
  group.lastChild.setAttribute('cx',u);group.lastChild.setAttribute('cy',v)
 }
}
function hideHint(){$('hint').style.display='none'}
function intersect(e){
 let r=canvas.getBoundingClientRect();
 ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);
 let hit=ray.intersectObjects(parts.filter(a=>a.g.visible).map(a=>a.g),true)[0];return hit?byId[hit.object.parent.name]:null
}
function changeZoom(f){
 if(!hasGL)return;
 cam.zoom=clamp(cam.zoom*f,controls.minZoom,controls.maxZoom);cam.updateProjectionMatrix();controls.update();refresh()
}
function dragEvents(){
 let tracker=null,scheduled=false,latest;
 canvas.addEventListener('pointerdown',e=>{hideHint();tracker=e.isPrimary&&e.button===0?{id:e.pointerId,x:e.clientX,y:e.clientY}:null;});
 canvas.addEventListener('pointerup',e=>{let t=tracker;tracker=null;if(!t||t.id!==e.pointerId||Math.hypot(e.clientX-t.x,e.clientY-t.y)>6)return;
  let a=intersect(e);if(solo&&!a)return;pick(a)
 });
 canvas.addEventListener('pointermove',e=>{
  if(tracker&&Math.hypot(e.clientX-tracker.x,e.clientY-tracker.y)>6)tracker=null;
  if(e.pointerType!=='mouse'||e.buttons||solo)return;
  latest=e;if(scheduled)return;scheduled=true;
  requestAnimationFrame(()=>{scheduled=false;if(!canvas.matches(':hover')||tracker)return;let a=intersect(latest);if(!a){hideHint();canvas.style.cursor='grab';return}
   canvas.style.cursor='pointer';let t=$('hint');t.style.display='block';t.textContent=a.num+' · '+a.name;let r=canvas.getBoundingClientRect();t.style.left=clamp(latest.clientX-r.left+14,6,viewW-t.offsetWidth-6)+'px';t.style.top=clamp(latest.clientY-r.top+16,6,viewH-t.offsetHeight-6)+'px'
  })
 });
 canvas.addEventListener('pointerleave',hideHint);canvas.addEventListener('pointercancel',()=>tracker=null);
 canvas.addEventListener('keydown',e=>{
  let d=cam.position.clone().sub(controls.target),p=new THREE.Spherical().setFromVector3(d);
  switch(e.key){
   case 'ArrowLeft':p.theta-=.15;break;case 'ArrowRight':p.theta+=.15;break;case 'ArrowUp':p.phi-=.13;break;case 'ArrowDown':p.phi+=.13;break;
   case '+':case '=':changeZoom(1.2);return;case '-':changeZoom(.83);return;case 'Home':fit();return;default:return
  }
  e.preventDefault();p.makeSafe();cam.position.copy(controls.target).add(d.setFromSpherical(p));controls.update();refresh()
 });
 controls.addEventListener('start',()=>spin(false));
 controls.addEventListener('change',()=>{hideHint();refresh()});
}
function applySettings(){
 sun.intensity=2.4*Number($('light').value)/100;
 sceneEl.classList.toggle('night',$('night').checked);
 sceneNodes();refresh();
}
function tune(open){$('settings').hidden=!open;$('tune').setAttribute('aria-expanded',open)}
function expand(){
 let state=document.body.classList.toggle('isfull');
 $('full').innerHTML=icon(state?'exit':'full');$('full').title=state?'Вернуть каталог':'Развернуть модель';$('full').setAttribute('aria-label',$('full').title);
 viewText();requestAnimationFrame(adjustSize)
}
function exportView(){
 if(!hasGL)return;
 spin(false);arrangePins();
 const scratch=document.createElement('canvas'),k=Math.min(4096/viewW,3200/viewH,Math.max(2,2250/viewW)),w=Math.floor(viewW*k),h=Math.floor(viewH*k);scratch.width=w;scratch.height=h;
 let ctx=scratch.getContext('2d');ctx.fillStyle=$('night').checked?'#233744':'#eff4f5';ctx.fillRect(0,0,w,h);
 let res=renderer.getPixelRatio();renderer.setPixelRatio(1);renderer.setSize(w,h,false);renderer.render(scene,cam);ctx.drawImage(canvas,0,0);
 renderer.setPixelRatio(res);renderer.setSize(viewW,viewH,false);refresh();
 ctx.scale(k,k);ctx.fillStyle=$('night').checked?'white':'#132d36';ctx.font='bold '+(viewW<600?14:20)+'px Arial';ctx.fillText('Ru.Bekon   /   '+(big?'ЯМЗ-238':'Д-243')+'   /   '+(selected?.name||document.querySelector('h1').textContent),16,29,viewW-32);
 ctx.font='13px Arial';ctx.fillText('Проектная компоновка  ·  Размеры условные',16,viewH-14,viewW-32);
 for(let {btn,group} of pinData){
  if(btn.style.visibility==='hidden')continue;
  let x=parseFloat(btn.style.left),y=parseFloat(btn.style.top);
  ctx.strokeStyle='#62888b';ctx.lineWidth=1.2;ctx.stroke(new Path2D(group.firstChild.getAttribute('d')));
  ctx.fillStyle='#087971';ctx.beginPath();ctx.arc(+group.lastChild.getAttribute('cx'),+group.lastChild.getAttribute('cy'),4,0,TAU);ctx.fill();
  ctx.fillStyle='white';ctx.fillRect(x-btn.offsetWidth/2,y-12,btn.offsetWidth,24);ctx.fillStyle='#103e40';ctx.font='bold 12px Arial';ctx.textAlign='center';ctx.fillText(btn.textContent,x,y+4,btn.offsetWidth-6)
 }
 scratch.toBlob(b=>{if(!b)return toast('Не удалось создать PNG');let url=URL.createObjectURL(b),link=document.createElement('a');link.download='RuBekon_DGU_'+(big?100:30)+'_'+(selected?.id||mode)+'.png';link.href=url;link.click();setTimeout(()=>URL.revokeObjectURL(url),20000)},'image/png');
}
all('[data-v]').forEach(n=>n.onclick=()=>switchVariant(n.dataset.v==='b'));all('[data-mode]').forEach(n=>n.onclick=()=>changeMode(n.dataset.mode));
$('q').oninput=()=>{catalog();$('catalog').scrollTop=0};
$('labels').onclick=()=>{labelOn=!labelOn;$('labels').setAttribute('aria-pressed',labelOn);makePins()};
$('full').onclick=expand;$('tune').onclick=()=>tune($('settings').hidden);
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#tune,#settings'))tune(false)});
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||$('about').open)return;if(!$('settings').hidden)tune(false);else if(document.body.classList.contains('isfull'))expand();else if(selected)pick(null)});
$('save').onclick=exportView;
$('plus').onclick=()=>changeZoom(1.28);$('minus').onclick=()=>changeZoom(1/1.28);$('fit').onclick=()=>{$('angle').value='default';fit()};
$('angle').onchange=()=>fit();$('quality').onchange=adjustSize;
for(let id of ['light','grid','night','shadows'])$(id).oninput=applySettings;
$('resetSettings').onclick=()=>{spin(false);$('quality').value='1.6';$('light').value=100;$('night').checked=false;$('grid').checked=$('shadows').checked=true;$('angle').value='default';applySettings();adjustSize();fit()};
for(let id of ['explode','door'])$(id).oninput=()=>{if(selected){selected=null;inspector();catalog()}viewText();sceneNodes();fit(false,true);makePins()};
function fallback(){
 hasGL=false;canvas.hidden=true;$('fallback').hidden=false;
 for(let name of ['save','labels','tune'])$(name).hidden=true;
 document.querySelector('.zoom').hidden=true;$('settings').hidden=true;
 $('pins').replaceChildren();$('leaders').replaceChildren();
}
try{makeRenderer(canvas);dragEvents()}catch(e){fallback()}
createParts(true);
if(hasGL){
 viewW=view.clientWidth;viewH=view.clientHeight;
 let ro=new ResizeObserver(()=>{if(view.clientWidth!==viewW||view.clientHeight!==viewH)adjustSize()});ro.observe(view);
 renderer.setPixelRatio(+$('quality').value);renderer.setSize(viewW,viewH,false);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback();changeMode('main');toast('3D временно недоступно. Для повторного запуска обновите страницу.')});
}
changeMode('main');$('loading').hidden=true;
