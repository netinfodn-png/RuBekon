function buildCabinet(big) {
  // Common origin for the enclosure, controls and interior switchgear.
  const X = 2.645, ink = '#182834', grey = '#a9bec4', silver = '#d9e2e4';
  const blue = '#4b98c4', amber = '#f6ac36', paper = '#edf2ee', mint = '#8de4c8';
  const item = (id,name,desc,connect,dz=0) =>
    part(id,'electric',name,desc,connect,[3.25,0,dz]);
  const b = (g,c,x,y,z,w,h,d,r=0) => box(g,c,X+x,y,z,w,h,d,r);
  const c = (g,col,x,y,z,r,d,n=24) => cyl(g,col,X+x,y,z,r,d,'z',n);
  const screw = (g,x,y,z) => bolt(g,X+x,y,z,'z',.008,'steel');
  const corners = (g,x,y,z,w,h) => {
    for(const i of [-1,1]) for(const j of [-1,1]) screw(g,x+i*w/2,y+j*h/2,z);
  };
  // Printed labels, each drawn on a small plane to keep text crisp on zoom.
  function badge(g,x,y,z,w,h,draw,rot=0) {
    const cv=document.createElement('canvas');
    cv.width=512;
    cv.height=Math.max(36,Math.round(cv.width*h/w));
    const q=cv.getContext('2d'), W=cv.width, H=cv.height;
    function rect(bg,left=0,top=0,width=W,height=H) {
      q.fillStyle=bg; q.fillRect(left,top,width,height);
    }
    function text(t,px,py,size,fg,align='center',weight=700,max=W-24) {
      q.fillStyle=fg; q.font=weight+' '+size+'px Arial, sans-serif';
      q.textAlign=align; q.textBaseline='middle'; q.fillText(t,px,py,max);
    }
    draw(rect,text,q,W,H);
    const tex=new THREE.CanvasTexture(cv);
    tex.colorSpace=THREE.SRGBColorSpace; tex.anisotropy=4;
    const label=new THREE.Mesh(new THREE.PlaneGeometry(w,h),
      new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));
    label.rotation.y=rot; label.position.set(X+x,y,z); g.add(label);
  }
  function tag(g,x,y,z,w,h,str,fg=paper,bg=ink) {
    badge(g,x,y,z,w,h,(rect,text,q,W,H)=>{
      rect(bg);text(str,W/2,H*.54,H*.7,fg);
    });
  }
  const enclosure=item('cCase','Шкаф и стойка',
    'Корпус объединяет автоматику и силовые аппараты. Стойка оставляет под ним место для подвода кабелей. Показано условное размещение на общей раме.',
    'Внутри находятся монтажная панель и кабельные каналы. К левому краю корпуса крепится дверь.');
  b(enclosure,'graphite',0,.431,-.055,.825,.062,.64,.012);
  b(enclosure,'dark',0,.468,-.055,.79,.026,.594,.005);
  for(const s of [-1,1]){
    b(enclosure,'graphite',s*.318,.667,-.045,.102,.382,.424,.012);
    b(enclosure,'steel',s*.318,.81,-.045,.14,.054,.479,.005);
    b(enclosure,'graphite',s*.318,.504,-.045,.14,.054,.48,.005);
    for(const z of [-.302,.184]) bolt(enclosure,X+s*.318,.47,z,'y',.018,'metal');
  }
  b(enclosure,'graphite',0,.832,-.073,.82,.055,.59,.009);
  b(enclosure,'rubber',0,.864,-.073,.77,.018,.565,.003);
  for(const x of [-.195,.017,.19]){
    cyl(enclosure,'steel',X+x,.845,-.04,.045,.086,'y',6);
    cyl(enclosure,'dark',X+x,.806,-.04,.038,.041,'y',18);
  }
  b(enclosure,'graphite',0,1.621,-.36,.836,1.494,.052,.011);
  for(const s of [-1,1]){
    b(enclosure,'graphite',s*.405,1.621,-.068,.026,1.476,.6,.005);
    b(enclosure,'steel',s*.387,1.62,.212,.016,1.44,.02,.003);
    for(const y of [.98,2.267]) screw(enclosure,s*.386,y,.23);
  }
  for(const y of [.894,2.346]){
    b(enclosure,'graphite',0,y,-.066,.835,.042,.602,.008);
    b(enclosure,'metal',0,y+(y>1?-.024:.024),.209,.778,.012,.02,.002);
  }
  b(enclosure,'dark',0,2.368,-.064,.842,.022,.625,.007);
  for(const y of [1.035,1.618,2.2]){
    cyl(enclosure,'dark',2.237,y,.25,.016,.105,'y',16);
    for(const s of [-1,1]) cyl(enclosure,'metal',2.237,y+s*.044,.25,.0165,.014,'y',16);
  }
  // Side ventilation and electrical warning plate.
  for(const s of [-1,1]){
    const y=s===-1?1.272:2.022;
    b(enclosure,'steel',s*.419,y,-.063,.014,.35,.377,.006);
    b(enclosure,'dark',s*.427,y,-.063,.006,.308,.342,.002);
    for(let i=0;i<11;i++) b(enclosure,'graphite',s*.431,y-.134+.0268*i,-.063,.018,.013,.323,.002);
  }
  badge(enclosure,-.419,1.868,-.059,.265,.265,(rect,text,q,W,H)=>{
    rect('#22303a');q.lineJoin='round';
    q.beginPath();q.moveTo(256,47);q.lineTo(487,447);q.lineTo(25,447);q.closePath();
    q.fillStyle='#ffbe35';q.fill();q.lineWidth=19;q.strokeStyle='#101820';q.stroke();
    q.beginPath();q.moveTo(247,157);q.lineTo(312,157);q.lineTo(252,268);
    q.lineTo(333,245);q.lineTo(218,399);q.lineTo(250,298);q.lineTo(195,310);
    q.closePath();q.fillStyle='#101820';q.fill();
  },-Math.PI/2);
  // Door and controls share an external hinge at world x=2.237, z=0.25.
  const door=item('cDoor','Дверь шкафа',
    'На двери собраны органы управления и индикация. Откройте её в модели, чтобы рассмотреть аппараты на внутренней панели.',
    'Навешена на три петли. На внутренней стороне видны корпуса приборов и уплотнение.',1.10);
  b(door,'graphite',.002,1.622,.245,.799,1.437,.032,.011);
  for(const s of [-1,1]) {
    b(door,'rubber',s*.367,1.62,.224,.015,1.39,.012,.003);
    b(door,'rubber',0,1.621+s*.684,.224,.737,.015,.012,.003);
  }
  b(door,'gold',.002,2.298,.262,.786,.035,.005,.001);
  badge(door,0,2.227,.262,.655,.079,(rect,text,q,W,H)=>{
    rect(ink);rect(amber,0,0,6,H);
    text('Ru.Bekon',22,H*.54,H*.6,paper,'left',700,218);
    text('ЩУ  /  АВР',W-17,H*.54,H*.47,silver,'right',700,215);
  });
  c(door,'steel',.345,1.505,.272,.032,.029);
  c(door,'metal',.345,1.505,.291,.021,.011);
  b(door,'dark',.345,1.505,.299,.006,.024,.004);
  b(door,'dark',.345,1.505,.211,.047,.12,.034,.005);
  for(const y of [1.024,1.052,1.08]){
    b(door,'dark',.015,y,.263,.5,.015,.006,.002);
    b(door,'steel',.015,y+.007,.266,.5,.005,.006,.001);
  }
  const panel=item('cPanel','Контроллер ДГУ',
    'Отображает параметры и состояние станции. На экране показан проектный вариант. Фактических показаний датчиков в модели нет.',
    'Получает сигналы двигателя, генератора и сети. Передаёт команды на запуск и переключение источников.',1.10);
  b(panel,'dark',0,1.926,.195,.506,.349,.067,.012);
  b(panel,'steel',0,1.926,.157,.433,.273,.014,.005);
  b(panel,'ivory',0,1.923,.269,.652,.472,.018,.007);
  corners(panel,0,1.923,.279,.609,.43);
  b(panel,'rubber',0,1.923,.286,.563,.405,.036,.014);
  b(panel,ink,0,1.923,.304,.535,.378,.014,.006);
  b(panel,'dark',0,1.962,.312,.481,.243,.012,.005);
  badge(panel,0,1.961,.319,.456,.215,(rect,text,q,W,H)=>{
    rect('#092529');rect('#144247',0,0,W,46);
    text(big?'ЯМЗ-238':'Д-243',20,24,28,paper,'left');
    text('ПРОЕКТ',W-18,24,23,mint,'right');
    text(big?'100':'30',big?188:208,121,125,'#ccf6e5');
    text('кВт',big?367:339,142,56,mint);
    rect('#2f6663',17,184,W-34,2);text('400 В    /    50 Гц',256,215,34,silver);
  });
  for(let i=0;i<6;i++) {
    const x=-.201+.0804*i;
    b(panel,'dark',x,1.79,.312,.067,.055,.01,.004);
    b(panel,i===5?'teal':i===0?'red':'steel',x,1.79,.321,.058,.044,.013,.005);
    if(i>0&&i<5) b(panel,'metal',x,1.79,.328,.017,.005,.002);
  }
  for(let i=0;i<3;i++){
    const x=(i-1)*.177;
    c(panel,'dark',x,1.558,.271,.042,.02);
    c(panel,'steel',x,1.558,.286,.035,.015);
    c(panel,['#367e9b','#23826b','#c25643'][i],x,1.558,.298,.028,.021);
    c(panel,'rubber',x,1.558,.194,.036,.074);
    tag(panel,x,1.485,.262,.14,.036,['СЕТЬ','ДГУ','АВАРИЯ'][i]);
  }
  c(panel,'rubber',.113,1.262,.199,.057,.066);
  c(panel,'metal',.113,1.262,.271,.08,.019);
  c(panel,'dark',.113,1.262,.287,.066,.02);
  b(panel,'graphite',.113,1.262,.312,.041,.107,.04,.008);
  b(panel,'ivory',.113,1.295,.333,.009,.025,.003);
  tag(panel,.113,1.384,.262,.207,.04,'РЕЖИМ');
  const stop=item('cStop','Аварийный останов',
    'Крупная кнопка для аварийной остановки двигателя. Само положение кнопки в 3D-модели ни на что не влияет.',
    'Относится к цепи аварийного останова двигателя. Это отдельный элемент лицевой панели.',1.10);
  c(stop,'rubber',-.165,1.262,.194,.05,.074);
  c(stop,'gold',-.165,1.262,.27,.112,.018,48);
  c(stop,'dark',-.165,1.262,.29,.068,.025);
  c(stop,'red',-.165,1.262,.315,.048,.045);
  c(stop,'red',-.165,1.262,.34,.083,.031,40);
  c(stop,'#e24739',-.165,1.262,.355,.072,.009,40);
  tag(stop,-.165,1.415,.262,.227,.036,'АВАР. СТОП',ink,amber);
  // Cabinet interior. Relative position expresses grouping, not a wiring plan.
  const mount=item('cMount','Монтажная панель',
    'На общей металлической панели находятся аппараты, монтажные рейки и клеммы. Расположение показано для знакомства с составом шкафа.',
    'Панель опирается на стойки в глубине корпуса. На рейках размещены модульные устройства.',.102);
  b(mount,'metal',0,1.62,-.116,.748,1.373,.027,.005);
  for(const s of [-1,1]) for(const j of [-1,1]){
    c(mount,'steel',s*.351,1.62+j*.657,-.22,.023,.228);
    screw(mount,s*.351,1.62+j*.657,-.094);
  }
  for(const y of [2.089,1.722,1.353,1.067]){
    b(mount,'steel',0,y,-.071,.63,.084,.064,.004);
    for(const s of [-1,1]) b(mount,'metal',0,y+s*.037,-.031,.638,.015,.02,.002);
  }
  const duct=item('cDuct','Кабельные каналы',
    'Вертикальные и горизонтальные короба организуют проводку. Отдельные провода показаны условно, без привязки к контактам.',
    'Размещены по краям монтажной панели и между рядами аппаратуры.',.285);
  for(const s of [-1,1]){
    b(duct,grey,s*.329,1.61,-.033,.061,1.274,.135,.004);
    b(duct,silver,s*.329,1.61,.035,.067,1.284,.016,.003);
    for(let i=0;i<25;i++)
      b(duct,'steel',s*.298,1.011+.05*i,-.021,.003,.018,.083);
  }
  for(const y of [2.262,1.912,1.525,1.191,.979]){
    b(duct,grey,0,y,-.051,.586,.038,.1,.003);
    b(duct,silver,0,y,.003,.587,.044,.012,.002);
  }
  function breaker(grid) {
    const g=grid?item('cGrid','Автомат сети',
      'Вводной выключатель со стороны внешнего электроснабжения. Первый из двух независимых вводов шкафа.',
      'Расположен между внешней сетью и аппаратом переключения источников.',.47):
      item('cGen','Автомат генератора',
      'Выключатель на выходе генератора. Отключает его линию при срабатывании защиты. Номинал и уставки в модели не заданы.',
      'Относится к резервному вводу, который связывает альтернатор с переключателем источников.',.47);
    const x=grid?-.149:.149, tint=grid?blue:amber, w=big?.239:.202;
    b(g,'graphite',x,2.086,.024,w,.267,.153,.008);
    for(let i=-1;i<=1;i++){
      const p=x+i*w*.298;
      for(const s of [-1,1]){
        b(g,'ivory',p,2.086+s*.106,.087,w*.27,.055,.05,.004);
        c(g,'dark',p,2.086+s*.106,.112,.014,.009,14);
        screw(g,p,2.086+s*.106,.119);
        pipe(g,'dark',[[X+p,2.086+s*.13,.045],[X+p,2.086+s*.145,.03],[X+p,2.086+s*.16,-.018]],.009,false);
      }
    }
    b(g,'dark',x,2.086,.111,w+.006,.16,.053,.005);
    b(g,tint,x,2.137,.14,w-.021,.011,.003);
    tag(g,x,2.055,.14,w-.016,.045,grid?'QF1   СЕТЬ':'QF2   ДГУ');
    b(g,'steel',x,2.092,.147,.086,.041,.02,.003);
    b(g,'graphite',x,2.096,.163,.097,.022,.021,.003);
  }
  breaker(true);breaker(false);
  const ats=item('cATS','Переключатель АВР',
    'Автоматический ввод резерва (АВР) выбирает, откуда получает питание нагрузка. В показанном варианте сеть и генератор используются поочерёдно.',
    'Два ввода и общий выход к нагрузке. Команды на переключение поступают от автоматики.',.57);
  const aw=big?.516:.47;
  b(ats,'graphite',0,1.722,.013,aw,.278,.132,.007);
  for(const s of [-1,1]){
    const x=s*aw*.297;
    b(ats,'ivory',x,1.722,.083,.164,.199,.067,.005);
    for(const j of [-1,1]){
      for(let i=-1;i<=1;i++) {
        const p=x+i*.052;
        b(ats,'steel',p,1.722+j*.115,.078,.044,.047,.055,.004);
        screw(ats,p,1.722+j*.115,.11);
      }
    }
    b(ats,s===-1?blue:amber,x,1.797,.119,.149,.015,.005,.001);
    tag(ats,x,1.744,.119,.123,.051,s===-1?'I':'II',ink,silver);
    b(ats,'graphite',x,1.667,.125,.11,.027,.015,.002);
  }
  b(ats,'dark',0,1.722,.114,.146,.271,.091,.005);
  tag(ats,0,1.815,.161,.129,.048,'АВР',paper,'#12716d');
  c(ats,'steel',0,1.713,.166,.054,.02,32);
  b(ats,'dark',0,1.713,.186,.033,.081,.033,.004);
  b(ats,'gold',0,1.737,.205,.01,.017,.004);
  tag(ats,0,1.628,.161,.127,.034,'I   0   II');
  const ct=item('cCT','Трансформаторы тока',
    'Три измерительных кольца соответствуют трём фазам. Контроллер получает от них сигнал о токе нагрузки.',
    'Через окна проходят фазные проводники. Вторичные цепи относятся к измерительным входам контроллера.',.49);
  for(let i=0;i<3;i++){
    const x=-.227+.105*i;
    b(ct,'steel',x,1.352,-.01,.087,.168,.069,.004);
    pipe(ct,'copper',[[X+x,1.238,.066],[X+x,1.468,.066]],.016,false);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.04,.018,10,26),mat('dark'));
    ring.rotation.x=Math.PI/2; ring.scale.set(.9,1,2.4);
    ring.position.set(X+x,1.35,.066); ct.add(ring);
    b(ct,'teal',x,1.321,.126,.078,.04,.027,.003);
    for(const d of [-1,1]) screw(ct,x+d*.019,1.321,.141);
    tag(ct,x,1.395,.128,.077,.034,'L'+(i+1),ink,paper);
  }
  const charger=item('cCharger','Зарядное устройство',
    'Поддерживает заряд стартерной батареи во время ожидания. Исполнение зависит от выбранной системы пуска.',
    'Связано с цепями вспомогательного питания и аккумуляторной батареей.',.49);
  b(charger,'ivory',.177,1.353,.04,.182,.239,.159,.006);
  b(charger,'deep',.177,1.364,.122,.167,.142,.017,.003);
  tag(charger,.177,1.39,.132,.153,.051,'ЗУ  /  АКБ',paper,'#115452');
  for(let i=0;i<4;i++){
    b(charger,'dark',.177,1.316+i*.011,.133,.137,.005,.006);
    for(const j of [-1,1]){
      b(charger,'teal',.12+i*.038,1.353+j*.098,.115,.035,.038,.025,.001);
      screw(charger,.12+i*.038,1.353+j*.098,.129);
    }
  }
  const term=item('cTerm','Клеммный ряд',
    'Маркированные клеммы образуют границу между проводкой шкафа и внешними цепями. В модели показан принцип группировки.',
    'Связывает внутреннюю аппаратуру с датчиками и внешними цепями управления.',.43);
  for(let i=0;i<16;i++){
    const x=(i-7.5)*.032;
    b(term,i<3?blue:i>12?'gold':grey,x,1.07,.017,.03,.107,.117,.002);
    b(term,'ivory',x,1.07,.08,.027,.023,.012);
    for(const s of [-1,1]) screw(term,x,1.07+s*.033,.08);
  }
}
