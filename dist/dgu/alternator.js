// Conceptual single-bearing synchronous machine. The x-axis is the common shaft axis.
// A portion of the stator is deliberately omitted so that the field poles are visible
// when the outer casing is removed. No dimensions are manufacturing dimensions.
function buildAlternator(big) {
  const tau=Math.PI*2, k=big?1:.76, Y=1.17, s=Math.sin,c=Math.cos;
  const pos=(x,r,t)=>[x,Y+r*k*s(t),r*k*c(t)];
  const around=(n,f,phase=0)=>{for(let i=0;i<n;++i) f(phase+tau*i/n,i)};
  const axle=(g,m,x,r,w,n=64)=>cyl(g,m,x,Y,0,r*k,w,'x',n);
  const studs=(g,x,r,n,sz=.022,phase=0,color='metal')=>around(n,t=>bolt(g,...pos(x,r,t),'x',sz*k,color),phase);
  // A hollow turned part or an open sector. Keep each boundary seam independent.
  function ring(g,m,x,width,ri,ro,a=0,b=tau,n=64) {
    const left=x-width/2,right=x+width/2,v=[];
    const quad=(p,q,r,t)=>v.push(...p,...q,...r,...p,...r,...t);
    for(let i=0;i<n;i++) {
      let u=a+(b-a)*i/n,w=a+(b-a)*(i+1)/n;
      const A=pos(left,ro,u),B=pos(right,ro,u),C=pos(right,ro,w),D=pos(left,ro,w);
      const E=pos(left,ri,u),F=pos(right,ri,u),G=pos(right,ri,w),H=pos(left,ri,w);
      quad(A,B,C,D);quad(E,H,G,F);quad(B,F,G,C);quad(A,D,H,E);
      if(b-a<tau-.0001){if(i===0)quad(A,E,F,B);if(i===n-1)quad(D,C,G,H)}
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
    geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo,mat(m)));
  }
  // Boxes aligned radially, using their depth in the outward direction.
  function radial(g,m,x,r,t,dx,dy,dz,twist=0) {
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(dx,dy*k,dz*k),mat(m));
    mesh.position.set(...pos(x,r,t));mesh.rotation.x=-t+twist;
    g.add(mesh);
  }
  function coil(g,m,pts,radius) {
    const path=new THREE.CatmullRomCurve3(pts.slice(0,-1).map(p=>new THREE.Vector3(...p)),true,'centripetal');
    const geometry=new THREE.TubeGeometry(path,34,radius,6,true);
    g.add(new THREE.Mesh(geometry,mat(m)));
  }
  function triangle(g,m,pts){
    const geom=new THREE.BufferGeometry();
    geom.setAttribute('position',new THREE.Float32BufferAttribute(pts.flat(),3));
    geom.computeVertexNormals();g.add(new THREE.Mesh(geom,mat(m)));
  }
  // Safety marking on the terminal box.
  function highVoltage(g,x,y,z,h) {
    const p=(u,v,d)=>[x+u*h,y+v*h,z+d];
    for(const [a,d,col] of [[1,0,'graphite'],[.83,.001,'gold']])
      triangle(g,col,[p(-.56*a,-.365*a,d),p(.56*a,-.365*a,d),p(0,.605*a,d)]);
    triangle(g,'dark',[p(.067,.277,.002),p(-.145,-.057,.002),p(.008,-.028,.002)]);
    triangle(g,'dark',[p(-.03,-.214,.002),p(.127,.049,.002),p(-.041,.032,.002)]);
  }

  const bell=part('aBell','drive','Картер маховика',
    'Закрывает вращающийся маховик и образует неподвижную посадочную поверхность со стороны дизеля.',
    'Блок двигателя → картер → переходная плита. Форму посадки уточняют по конкретному двигателю.',[.08,.14,-1.2]);
  ring(bell,'deep',.205,.204,.432,.482);
  ring(bell,'teal',.137,.061,.434,.519);
  ring(bell,'teal',.302,.041,.424,.531);
  around(16,t=>radial(bell,'teal',.224,.487,t,.132,.031,.049),Math.PI/16);
  studs(bell,.279,.505,12,.019,Math.PI/12);

  const fly=part('aFlywheel','drive','Маховик с венцом',
    'Сглаживает неравномерность вращения коленвала. При запуске за зубчатый венец цепляется стартер.',
    'Коленвал дизеля → маховик → гибкий диск. Венец связан со стартером только при пуске.',[.265,0,0]);
  axle(fly,'steel',.192,.38,.106);
  ring(fly,'metal',.194,.118,.322,.389);
  ring(fly,'graphite',.226,.044,.369,.398);
  around(big?74:58,t=>radial(fly,'steel',.226,.407,t,.042,.019,.027));
  axle(fly,'metal',.135,.121,.046);
  ring(fly,'metal',.259,.029,.27,.374);
  ring(fly,'graphite',.248,.012,.118,.236);
  studs(fly,.254,.081,8,.014);
  torus(fly,'steel',.275,Y,0,.352*k,.007*k,'x');

  const disc=part('aDisc','drive','Пакет гибких дисков',
    'Передаёт вращение маховика ротору. В показанной одноопорной схеме со стороны привода ротор опирается на двигатель через этот узел.',
    'Наружный пояс связан с маховиком, центр — со ступицей ротора. Посадочные размеры требуют сверки по чертежам.',[.68,0,0]);
  for(let i=0;i<4;i++)axle(disc,i%2?'metal':'steel',.279+i*.008,.34,.0075);
  ring(disc,'steel',.315,.021,.285,.341);
  axle(disc,'graphite',.341,.165,.075);
  axle(disc,'metal',.397,.103,.069);
  ring(disc,'steel',.428,.015,.057,.12);
  studs(disc,.328,.315,8,.02,Math.PI/8);
  studs(disc,.382,.134,6,.016);
  around(8,t=>cyl(disc,'steel',...pos(.307,.228,t),.021*k,.005,'x',18));

  const plate=part('aPlate','drive','Переходная плита',
    'Совмещает неподвижные посадочные поверхности дизеля и генератора. Через её центральное отверстие проходит привод.',
    'Картер маховика ↔ фланец генератора. Диаметры, расположение отверстий и вылет определяют по обмерам.',[1.13,0,0]);
  ring(plate,'metal',.342,.04,.39,.538);
  ring(plate,'steel',.442,.163,.402,.475);
  ring(plate,'metal',.438,.021,.456,.484);
  ring(plate,'metal',.527,.043,.402,.592);
  ring(plate,'graphite',.55,.007,.449,.584);
  studs(plate,.365,.507,12,.018,Math.PI/12);
  studs(plate,.502,.553,12,.019);
  around(12,t=>radial(plate,'steel',.433,.476,t,.144,.032,.04),Math.PI/12);

  const fan=part('aFan','gen','Крыльчатка генератора',
    'При вращении ротора перемещает воздух через генератор и отводит тепло от обмоток. У радиатора дизеля свой вентилятор.',
    'Ступица закреплена на валу ротора. Окна кожуха образуют путь для воздуха.',[1.58,0,0]);
  axle(fan,'graphite',.67,.121,.164);
  axle(fan,'steel',.726,.455,.027);
  ring(fan,'graphite',.608,.016,.402,.466);
  around(big?16:12,t=>radial(fan,'steel',.665,.281,t,.117,.022,.365,.27));
  studs(fan,.588,.088,6,.014);

  const rotor=part('aRotor','gen','Ротор и возбудитель',
    'Дизель вращает вал с четырьмя магнитными полюсами. Их поле меняется относительно неподвижных обмоток статора, и в них возникает напряжение.',
    'Гибкий диск → вал ротора → задний подшипник. Бесщёточный возбудитель питает обмотку ротора через вращающийся выпрямитель.',[2.05,-.04,1.12]);
  axle(rotor,'metal',1.186,.066,1.552);
  axle(rotor,'steel',1.201,.133,.735);
  for(const x of [.774,1.636])axle(rotor,'graphite',x,.092,.054);
  around(4,t=>{
    radial(rotor,'steel',1.207,.168,t,.617,.158,.17);
    for(let j=0;j<7;j++){
      const r=.142+j*.015;
      const q=(x,w)=>[x,Y+k*(r*s(t)+w*c(t)),k*(r*c(t)-w*s(t))];
      coil(rotor,j%3===0?'#ab5932':'copper',
        [q(.881,-.095),q(1.534,-.095),q(1.565,-.068),q(1.565,.068),q(1.534,.095),q(.881,.095),q(.85,.068),q(.85,-.068),q(.881,-.095)],.009*k);
    }
    ring(rotor,'steel',1.207,.625,.245,.277,t-.495,t+.495,12);
    for(let j=0;j<5;j++)ring(rotor,'#51616a',.965+j*.12,.008,.274,.279,t-.495,t+.495,12);
  },Math.PI/8);
  axle(rotor,'graphite',1.759,.149,.161);
  around(12,t=>radial(rotor,'copper',1.777,.158,t,.151,.048,.046));
  axle(rotor,'metal',1.687,.192,.019);
  around(6,t=>cyl(rotor,'dark',...pos(1.66,.142,t),.025*k,.046,'x',8));
  ring(rotor,'steel',1.778,.106,.204,.272,1.21,5.26,40);

  const stator=part('aStator','gen','Статор и обмотки',
    'Неподвижный сердечник с проводниками трёх фаз. В модели часть сердечника и витков условно вырезана, чтобы показать ротор внутри.',
    'Пакет стали закреплён в корпусе. Концы фазных обмоток выведены в клеммную коробку.',[2.02,.04,0]);
  const start=1.29,end=5.28;
  ring(stator,'graphite',1.205,.718,.301,.515,start,end,56);
  for(let i=0;i<15;i++) ring(stator,'steel',.873+i*.047,.01,.3,.519,start,end,48);
  for(let i=0;i<21;i++){
    const t=start+.097+i*(end-start-.194)/20;
    radial(stator,'steel',1.205,.339,t,.724,.025,.089);
    for(let j=0;j<3;j++){
      const r=.345+j*.034,h=.066;
      const P=(x,d)=>pos(x,r,t+d);
      coil(stator,['#b86a3c','copper','#de9450'][j],
        [P(.838,-h),P(1.571,-h),P(1.607,-.035),P(1.612,.035),P(1.571,h),
        P(.838,h),P(.8,.035),P(.8,-.035),P(.838,-h)],.014*k);
    }
  }

  const shell=part('aShell','gen','Корпус альтернатора',
    'Удерживает статор и торцевые щиты. Воздух проходит через вентиляционные окна по краям корпуса.',
    'Со стороны привода корпус соединён с переходной плитой, снизу опирается на лапы.',[2.03,1.14,-.96]);
  ring(shell,'ivory',1.221,.855,.546,.612);
  ring(shell,'ivory',.582,.06,.474,.62);
  ring(shell,'steel',.619,.013,.545,.604);
  for(const [x,w] of [[.706,.17],[1.77,.25]]){
    ring(shell,'dark',x,w,.525,.555);
    around(big?42:36,(t,i)=>{
      radial(shell,'ivory',x,.58,t,w+.002,i%5===0?.046:.02,.057);
    });
    ring(shell,'graphite',x,.014,.556,.592);
    for(const sign of [-1,1])ring(shell,'ivory',x+sign*w*.5,.029,.53,.626);
  }
  for(const x of [.836,1.595]){
    ring(shell,'#c7d1cd',x,.083,.592,.632);
    for(const sign of [-1,1])ring(shell,'ivory',x+sign*.042,.014,.606,.641);
  }
  around(20,t=>{
    if(Math.abs(s(t))<.84)radial(shell,'ivory',1.217,.618,t,.672,.027,.022);
  },Math.PI/20);
  studs(shell,.548,.564,12,.021);
  // The display identifies the intended duty, not a manufacturer's rating.
  let placard;
  if (typeof document!=='undefined') {
    const cv=document.createElement('canvas');
    cv.width=640;cv.height=320;const ctx=cv.getContext('2d');
    ctx.fillStyle='#20303a';ctx.fillRect(0,0,640,320);
    ctx.fillStyle='#f6ac36';ctx.fillRect(0,0,640,70);
    ctx.fillStyle='#13242d';ctx.font='bold 40px Arial, sans-serif';
    ctx.fillText('Ru.Bekon',22,50);
    ctx.font='bold 29px Arial, sans-serif';ctx.textAlign='right';ctx.fillText('ПРОЕКТ  /  3~',615,47);
    [['ДГУ',big?'100 кВт':'30 кВт'],['Напряжение','400 В'],['Частота','50 Гц'],['Частота вращения','1500 об/мин']].forEach(([name,value],i)=>{
      const y=118+59*i;
      ctx.textAlign='left';ctx.fillStyle='#cedbe0';ctx.font='31px Arial, sans-serif';ctx.fillText(name,23,y);
      ctx.textAlign='right';ctx.fillStyle='#fff';ctx.font='bold 34px Arial, sans-serif';ctx.fillText(value,616,y);
      ctx.fillStyle='#49606b';if (i<3)ctx.fillRect(20,y+13,600,2);
    });
    const map=new THREE.CanvasTexture(cv);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
    placard=new THREE.MeshBasicMaterial({map,toneMapped:false});
  }
  for(const side of [-1,1]){
    let z=.63*k*side;
    box(shell,'steel',1.213,Y+.028*k,z,.45,.245*k,.036,.011);
    box(shell,'graphite',1.213,Y+.028*k,z+.02*side,.417,.212*k,.008,.003);
    if(placard){
      const label=new THREE.Mesh(new THREE.PlaneGeometry(.397,.202*k),placard);
      label.position.set(1.213,Y+.028*k,z+.026*side);
      label.rotation.y=side===1?0:Math.PI;shell.add(label);
    }
    for(const dx of [-.207,.207])for(const dy of [-.098,.098])bolt(shell,1.213+dx,Y+(.028+dy)*k,z+.022*side,'z',.008);
  }

  const endCap=part('aEnd','gen','Задний щит и подшипник',
    'Единственный подшипник этого альтернатора поддерживает ротор со стороны, противоположной дизелю. Щит удерживает подшипник по оси машины.',
    'Подшипник связывает вал с неподвижным щитом. Щит закреплён на торце корпуса.',[2.45,0,0]);
  ring(endCap,'ivory',1.922,.054,.145,.617);
  ring(endCap,'#c7d1cd',1.958,.043,.398,.563);
  ring(endCap,'ivory',1.968,.068,.123,.414);
  ring(endCap,'steel',1.971,.05,.07,.155);
  ring(endCap,'metal',1.962,.083,.066,.094);
  around(10,t=>radial(endCap,'ivory',1.986,.339,t,.056,.031,.341));
  axle(endCap,'ivory',2.021,.17,.041);
  axle(endCap,'graphite',2.048,.116,.018);
  axle(endCap,'steel',2.062,.081,.013);
  studs(endCap,1.951,.587,12,.021);
  studs(endCap,2.045,.144,6,.014);

  const stand=part('aStand','gen','Лапы и опоры генератора',
    'Передают вес корпуса на раму. В малой компоновке опоры выше, чтобы ось генератора оставалась на одной линии с коленвалом.',
    'Корпус альтернатора → лапы → опоры → поперечины рамы. Положение привода проверяют при центровке.',[1.99,-.58,0]);
  for(const x of [.84,1.59]){
    box(stand,'graphite',x,.449,0,.17,.096,1.598,.009);
    for(const side of [-1,1]){
      const z=side*k*.395,top=Y-.328*k;
      box(stand,'steel',x,.513,z,.2,.031,.291,.007);
      cyl(stand,'rubber',x,.558,z,.089,.071,'y',28);
      box(stand,'metal',x,.606,z,.194,.035,.272,.006);
      box(stand,'ivory',x,(top+.614)/2,z,.124,top-.614,.153,.008);
      box(stand,'ivory',x,.645,z,.19,.05,.277,.008);
      for(const d of [-1,1])bolt(stand,x,.678,z+d*.105,'y',.022);
    }
  }

  const tx=1.286,ty=big?1.98:1.82,tz=.15;
  const term=part('aBox','gen','Клеммная коробка',
    'Закрывает выводы обмоток генератора и защищает клеммы от случайного прикосновения. Сбоку показан кабельный ввод.',
    'Выводы статора → клеммы → силовой кабель к распределительному щиту. Внутри также расположен регулятор напряжения.',[2.035,.83,.33]);
  const W=big?.818:.692,D=big?.777:.646,xc=1.697-W/2;
  box(term,'graphite',tx,ty-.219,0,.591,.131,D*.75,.013);
  box(term,'ivory',xc,ty,0,W,.384,D,.019);
  box(term,'graphite',xc,ty+.196,0,W+.017,.018,D+.022,.004);
  box(term,'ivory',xc,ty+.229,0,W+.049,.055,D+.052,.009);
  for(const dx of [-1,1])for(const dz of [-1,1])bolt(term,xc+dx*(W/2-.037),ty+.265,dz*(D/2-.034),'y',.018);
  for(const sign of [-1,1]){
    const z=sign*D/2;
    box(term,'steel',xc,ty,z,W-.056,.323,.012,.005);
    box(term,'ivory',xc,ty,z+sign*.011,W-.074,.308,.018,.006);
    for(const dx of [-1,1])for(const dy of [-1,1])bolt(term,xc+dx*(W/2-.076),ty+dy*.11,z+sign*.024,'z',.012);
    for(let j=0;j<5;j++)box(term,'steel',xc-.138,ty+.082-.041*j,z+sign*.021,.154,.015,.008,.002);
  }
  highVoltage(term,xc+.114,ty-.011,D/2+.022,.185);
  for(const [x,m,r,w,n] of [[1.725,'graphite',.091,.066,8],[1.775,'steel',.071,.054,32],[1.81,'graphite',.074,.039,8],[1.84,'rubber',.055,.052,24]])
    cyl(term,m,x,ty,tz,r,w,'x',n);

  const avr=part('aAvr','gen','Регулятор напряжения AVR',
    'Измеряет напряжение на выходе генератора и управляет возбуждением. Переключение между сетью и станцией выполняет отдельный блок АВР.',
    'Измерительные цепи статора → регулятор → обмотка возбуждения. На плате элементы показаны условно.',[2.13,1.18,1.08]);
  const z0=D/2-.116;
  box(avr,'steel',tx,ty-.017,z0-.041,.565,.298,.02,.005);
  box(avr,'steel',tx,ty-.165,z0/2-.022,.565,.022,z0,.005);
  box(avr,'graphite',tx,ty-.239,.029,.327,.137,.095,.012);
  for(const dx of [-1,1]) for(const dy of [-1,1]) cyl(avr,'metal',tx+.236*dx,ty+.098*dy,z0-.02,.013,.028,'z',8);
  box(avr,'deep',tx,ty,z0,.524,.245,.022,.005);
  box(avr,'graphite',tx-.099,ty+.028,z0+.045,.181,.115,.071,.008);
  for(let i=0;i<7;i++)box(avr,'steel',tx-.174+i*.025,ty+.028,z0+.08,.009,.099,.022);
  for(let i=0;i<3;i++){
    cyl(avr,'dark',tx+.036+i*.073,ty+.046,z0+.054,.029,.081,'z',18);
    cyl(avr,'metal',tx+.036+i*.073,ty+.046,z0+.094,.026,.004,'z',18);
  }
  for(let i=0;i<9;i++){
    const x=tx-.18+i*.045;
    box(avr,i<6?'light':'gold',x,ty-.077,z0+.029,.042,.047,.048,.003);
    cyl(avr,'metal',x,ty-.077,z0+.054,.012,.005,'z',10);
  }
  for(const dx of [-1,1])for(const dy of [-1,1])bolt(avr,tx+.236*dx,ty+.098*dy,z0+.015,'z',.011);
}
