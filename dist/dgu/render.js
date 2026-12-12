const scene=new THREE.Scene(), cam=new THREE.OrthographicCamera(-4,4,3,-3,.03,160),ray=new THREE.Raycaster();
scene.add(assembly);
let renderer,controls,shadow,grid,sun;
const openIds=['cDoor','cPanel','cStop'],cutIds=['aFlywheel','aDisc','aPlate','aFan','aStator','aRotor','aEnd','aStand','aAvr'];
function makeRenderer(canvas){
 renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:false,powerPreference:'high-performance'});
 renderer.setClearColor(0,0);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 let ambient=new THREE.HemisphereLight(0xfffefa,0xc0d0e0,1.66);scene.add(ambient);
 function light(c,k,x,y,z){let l=new THREE.DirectionalLight(c,k);l.position.set(x,y,z);scene.add(l);return l}
 sun=light(0xfff5e1,2.4,-3.3,7,5.1);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
 Object.assign(sun.shadow.camera,{left:-4.6,right:4.6,top:4.6,bottom:-4.6,near:.1,far:24});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.007;sun.shadow.bias=-.00015;
 light(0xe4f6ff,1.55,3,3,-4);light(0xe1f1ff,.59,4,1,3);
 let ground=new THREE.Mesh(new THREE.PlaneGeometry(50,50),new THREE.ShadowMaterial({opacity:.175,color:0x183341}));ground.rotation.x=-Math.PI/2;ground.position.y=-.018;ground.receiveShadow=true;
 let cv=document.createElement('canvas');cv.width=cv.height=256;let ctx=cv.getContext('2d');let grad=ctx.createRadialGradient(128,128,10,128,128,128);grad.addColorStop(0,'rgba(9,28,40,.35)');grad.addColorStop(.64,'rgba(19,40,47,.17)');grad.addColorStop(1,'rgba(19,40,47,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,256,256);
 let ao=new THREE.Mesh(new THREE.PlaneGeometry(9.5,3.98),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false}));ao.rotation.x=-Math.PI/2;ao.position.y=-.013;
 shadow=new THREE.Group();shadow.add(ground,ao);scene.add(shadow);
 grid=new THREE.GridHelper(24,60,0x829698,0x829698);grid.position.y=-.04;grid.material.transparent=true;grid.material.opacity=.13;grid.material.depthWrite=false;scene.add(grid);
 cam.up.set(0,1,0);controls=new OrbitControls(cam,canvas);controls.enableDamping=false;controls.zoomSpeed=1.1;controls.maxZoom=32;controls.minZoom=.19;controls.screenSpacePanning=true;
}
function pose(expl,open,cut=false){
 for(let a of parts){
  const g=a.g;g.rotation.set(0,0,0);g.position.copy(a.offset).multiplyScalar(expl);
  if(openIds.includes(a.id)){
   const pivot=new V(2.237,0,.25);g.rotation.y=-Math.PI*.57*open;
   g.position.add(pivot).sub(pivot.clone().applyQuaternion(g.quaternion))
  }
  if(cut){
   g.position.set(0,0,0);
   g.position.x=({aFlywheel:-.57,aDisc:-.3,aPlate:0,aFan:.15}[a.id]??.22);
   if(a.id==='aAvr')g.position.y=-.11;
  }
 }
 assembly.updateMatrixWorld(true);if(renderer)renderer.shadowMap.needsUpdate=true
}
const mainDir=[-3.85,3.13,9.3],genDir=[-3.5,2.8,9.6],cabDir=[2.5,1.3,10];
function fitSpec(dir,ratio,pad=1.12,subset=parts.filter(a=>a.g.visible)){
 const view=new V(...dir).normalize(),q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(view,new V(),new V(0,1,0)));
 const b=new THREE.Box3(),qi=q.clone().invert();
 for(let a of subset){
  let bb=a.bounds.clone().applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(qi).multiply(a.g.matrixWorld));
  b.union(bb)
 }
 if(b.isEmpty())return {pos:new V(),target:new V(),zoom:1};
 let size=b.getSize(new V()),target=b.getCenter(new V()).applyQuaternion(q);
 return {target,pos:target.clone().addScaledVector(view,24),zoom:6/(pad*Math.max(size.y,size.x/ratio,.10))};
}
function setView(dir,ratio,pad=1.12,subset){
 let f=fitSpec(dir,ratio,pad,subset);cam.left=-3*ratio;cam.right=3*ratio;cam.top=3;cam.bottom=-3;
 cam.zoom=f.zoom;cam.position.copy(f.pos);cam.lookAt(f.target);controls.target.copy(f.target);cam.updateProjectionMatrix();controls.update();cam.updateMatrixWorld()
}
