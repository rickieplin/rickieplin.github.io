import { ivy, windChime } from './breeze.ts';
import { interior } from './interior.ts';
import { illustration } from './ink.ts';
import { attach, installDevices, lampDragPoint, printKeys } from './devices.ts';
import {
  DoubleSide, CatmullRomCurve3, TubeGeometry, Vector3, MeshBasicMaterial, HemisphereLight, PCFShadowMap, Float32BufferAttribute, BoxGeometry, CanvasTexture, CylinderGeometry, DirectionalLight,
  EdgesGeometry, Group, LineBasicMaterial, LineSegments, Mesh,
  MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, Scene, SRGBColorSpace,
  TorusGeometry, Vector2, WebGLRenderer, type BufferGeometry, type Object3D,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const ink = 0x311f27, brass = 0xe99137, cream = 0xffdda0;
const outline = new LineBasicMaterial({color: ink});
function solid(parent: Object3D, shape: BufferGeometry, color: number, x: number, y: number, z: number, lines = true) {
  const mesh = new Mesh(shape, new MeshStandardMaterial({color, roughness: .84}));
  mesh.position.set(x,y,z);
  mesh.castShadow = mesh.receiveShadow = true;
  if (lines) mesh.add(new LineSegments(new EdgesGeometry(shape, 35), outline));
  parent.add(mesh);
  return mesh;
}
function box(parent: Object3D, color: number, x: number, y: number, z: number, w: number, h: number, d: number, radius = 0) {
  return solid(parent, radius ? new RoundedBoxGeometry(w,h,d,2,radius) : new BoxGeometry(w,h,d),color,x,y,z);
}
function surface(parent: Object3D, x:number, y:number, z:number, w:number, h:number, draw:(c: CanvasRenderingContext2D)=>void) {
  const canvas = document.createElement('canvas');
  // Preserve the artwork's design coordinates without allocating a full
  // 1024-wide texture for every narrow spine, bevel and shelf edge.
  canvas.width = w < 50 ? 64 : w < 300 ? 384 : 1024;
  canvas.height = h < 30 ? 48 : h < 200 ? 256 : 512;
  const context=canvas.getContext('2d')!;
  context.scale(canvas.width / 1024,canvas.height / 512);
  draw(context);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  const face = new Mesh(new PlaneGeometry(w,h),new MeshStandardMaterial({map}));
  face.receiveShadow = true;
  face.position.set(x,y,z);
  parent.add(face);
  return face;
}
// Curved enamel and painted wood use details from the original illustration.
function glaze(mesh:Mesh, art:HTMLImageElement,x:number,y:number,w:number,h:number) {
  const patch = document.createElement('canvas');
  patch.width=w; patch.height=h;
  patch.getContext('2d')!.drawImage(art,x,y,w,h,0,0,w,h);
  const map=new CanvasTexture(patch);
  map.colorSpace=SRGBColorSpace;
  map.anisotropy=4;
  mesh.material=new MeshStandardMaterial({map,roughness:.46});
}
function cable(parent:Object3D,points:Vector3[],radius:number,color:number) {
  solid(parent,new TubeGeometry(new CatmullRomCurve3(points),points.length*2,radius,8,false),color,0,0,0,false);
}
function contact(scene:Scene,x:number,z:number,w:number,h:number) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=128;
  const c=canvas.getContext('2d')!;
  const shade=c.createRadialGradient(64,64,15,64,64,64);
  shade.addColorStop(0,'#200e14f0');shade.addColorStop(.58,'#2e0c17a0');shade.addColorStop(1,'#36101a00');
  c.fillStyle=shade;c.fillRect(0,0,128,128);
  const shadow=new Mesh(new PlaneGeometry(w,h),new MeshBasicMaterial({
    map:new CanvasTexture(canvas),color:0x281424,transparent:true,depthWrite:false,opacity:.87,
  }));
  shadow.rotation.x=-Math.PI/2;
  shadow.position.set(x,-173.7,z);
  scene.add(shadow);
}

function ship(scene: Scene, art: HTMLImageElement) {
  const model = new Group();
  scene.add(model);
  model.position.set(497,-175,116);
  model.rotation.y = -.16;
  box(model,0x743622,0,7,0,216,14,88,4);
  for(const x of [-72,72]) box(model,brass,x,23,0,14,22,16);
  const hull = new CylinderGeometry(142,103,49,32,1,false,Math.PI);
  hull.scale(1,1,.27);
  glaze(solid(model,hull,0xa12a1c,0,56,0),art,1302,600,194,20);
  for(const y of [38,67]) {
    const stripe=new CylinderGeometry(y===38?111:132,y===38?109:129,3,20);
    stripe.scale(1,1,.28);
    solid(model,stripe,y===38?ink:0xe14c1f,0,y,0,false);
  }
  for(let j=0;j<8;j++) box(model,ink,82+j%4*10,106+Math.floor(j/4)*11,19,6,5,2);
  for(let j=0;j<4;j++) {
    box(model,cream,-113,140+j*8,0,39-j*5,2,2);
    box(model,cream,101,146+j*7,0,26-j*4,2,2);
  }
  cable(model,[new Vector3(-113,156,0),new Vector3(-92,112,0),new Vector3(-81,90,0)],.7,ink);
  cable(model,[new Vector3(-113,152,0),new Vector3(-136,90,0)],.7,ink);
  box(model,cream,0,81,0,263,4,33);
  for(let i=0;i<6;i++) for(let j=0;j<(i===2?1:2);j++) {
    const x = -88+i*30,y=94+j*23;
    box(model,[0xcd4520,0x126572,0xdf8921,0x324568][(i+j)%4],x,y,0,29,22,47);
    for(let k=-10;k<=10;k+=5) box(model,0x693726,x+k,y,24,1,17,1);
  }
  box(model,cream,97,111,0,40,60,37);
  box(model,cream,97,138,0,53,15,46);
  for(let i=0;i<5;i++) box(model,0x223440,78+i*9,138,24,6,7,2);
  for(const x of [-113,101]) {
    box(model,brass,x,123,0,3,99,3);
    box(model,cream,x,159,0,28,2,2);
  }
  box(model,0xe64d24,111,169,0,18,9,2);
  box(model,cream,0,85,30,221,2,2);
  for(let i=-10;i<=10;i++) box(model,cream,i*11,79,30,1,13,1);
  return model;
}

export function peripherals(scene:Scene) {
  // The switch plate sits proud of the case. The keys sink into it.
  const keyboard = new Group();
  scene.add(keyboard);
  keyboard.position.set(-22,-174+62*Math.sin(.13),602);
  keyboard.rotation.x=.13;
  for(const x of [-142,98]) box(scene,ink,x,-166,557,25,16,30,3);
  box(keyboard,ink,0,3,0,299,6,124,3);
  box(keyboard,cream,0,11,0,301,16,125,4);

  const coil = Array.from({length:201},(_,i)=>new Vector3(4+i*.56,11.5+8*Math.cos(i*.48),-105+8*Math.sin(i*.48)));
  const cord=new Group();
  scene.add(cord);
  cord.position.set(-22,-174,602);
  cable(cord,[new Vector3(0,26,-58),new Vector3(-4,12,-86),...coil,
    new Vector3(146,6,-114),new Vector3(183,5,-188),new Vector3(144,7,-287),new Vector3(104,10,-318)],2.8,0xffbb70);
  box(keyboard,ink,0,19.4,0,284,2.4,109,1);
  const tops:Vector3[]=[];
  for(let row=0;row<5;row++) for(let i=0;i<13;i++) {
    if(row===4 && i>3 && i<9) continue;
    const space = row===4 && i===3;
    const accent = space || (i===12 && row>1) || (i===0 && row===0);
    const x=space?-10.5:(i-6)*21 + [0,-3,1,4,0][row], z=(row-2)*21;
    const cap = new RoundedBoxGeometry(space?123:18.2,9,16.5,2,1.55);
    const p=cap.attributes.position;
    for(let j=0;j<p.count;j++){
      const v=(p.getY(j)+5.5)/11;
      p.setX(j,p.getX(j)*(1-v*(space?.024:.15)));
      p.setZ(j,p.getZ(j)*(1-v*.16));
    }
    cap.computeVertexNormals();
    const y=24.9+(4-row)*.57;
    solid(keyboard,cap,accent?0xf87a22:0xffe0a9,x,y,z,false);
    tops.push(new Vector3(x,y+4.5,z));
  }
  box(scene,0xad471c,181,-169,598,48,10,76,5);
  const mouse=box(scene,cream,181,-155,598,51,30,80,14);
  mouse.material.roughness=.45;
  box(scene,0x71422e,181,-140,585,1.6,1.4,24,.5);
  cable(scene,[new Vector3(181,-149,559),new Vector3(176,-158,515),new Vector3(164,-170,475),new Vector3(83,-166,283)],2.3,cream);
  box(scene,brass,181,-141,578,6,6,14,2);
  return {keyboard,tops};
}

function desktop(scene: Scene, art: HTMLImageElement, workshop: HTMLImageElement) {
  contact(scene,0,203,409,206);
  contact(scene,-677,334,282,180);
  contact(scene,-303,704,211,104);
  contact(scene,350,393,168,145);
  contact(scene,497,120,367,189);
  contact(scene,178,600,106,140);
  contact(scene,-21,603,501,211);
  contact(scene,-360,519,316,231);
  contact(scene,-223,638,130,94);
  contact(scene,-216,653,68,47);
  contact(scene,-518,402,169,143);
  contact(scene,338,575,350,292);
  contact(scene,-626,518,151,127);
  box(scene,0x773921,0,-202,390,1672,54,780,7);
  surface(scene,0,-174,390,1672,780,c=>c.drawImage(workshop,630,2,618,620,0,0,1024,512)).rotation.x = -Math.PI/2;
  surface(scene,0,-200,780.5,1670,48,c=>c.drawImage(workshop,630,518,618,79,0,0,1024,512));
  const {keyboard,tops} = peripherals(scene);
  surface(keyboard,0,11,62.6,294,12,c=>c.drawImage(art,522,837,515,16,0,0,1024,512));
  printKeys(keyboard,tops,13,'#643824');
  const book = new Group();
  scene.add(book);
  book.position.set(340,-174,583);
  book.rotation.y = .18;
  box(book,0x6a301e,0,4,0,215,8,172,3);
  for(const side of [-1,1]) {
    box(book,cream,52*side,11,0,103,10,166,3);
    for(const y of [9,12]) box(book,0xbe743a,52*side,y,83,101,.7,1);
    surface(book,52*side,16.2,0,102,164,c=>{
      c.drawImage(art,side<0?1237:1435,726,side<0?159:147,side<0?132:83,0,0,1024,512);
    }).rotation.x=-Math.PI/2;
  }
  const pencil=new Group();
  book.add(pencil);
  pencil.position.set(54,23,-8);
  pencil.rotation.y=-.85;
  box(pencil,0xed5320,0,0,0,7,7,93,2);
  box(pencil,0xefa339,0,0,43,8,8,8,2);
  box(pencil,ink,0,0,49,7,7,6,2);
  solid(pencil,new CylinderGeometry(0,4,13,8),0xf3bd73,0,0,-53).rotation.x=-Math.PI/2;
  box(book,0xa83519,-1,6,98,5,2,42);
  const mug = new Group();
  mug.position.set(343,-174,393);
  scene.add(mug);
  solid(mug,new CylinderGeometry(40,36,86,48),0x1c3555,0,43,0);
  const decal=new CylinderGeometry(40.4,36.4,82,48,1,true,-1.48,2.3);
  glaze(solid(mug,decal,cream,0,43,0,false),art,1152,638,91,82);
  solid(mug,new TorusGeometry(39,2.5,8,48),brass,0,88,0,false).rotation.x=Math.PI/2;
  solid(mug,new CylinderGeometry(39,39,2,32),cream,0,87,0);
  solid(mug,new CylinderGeometry(35,35,2,32),0x48201b,0,88,0);
  solid(mug,new TorusGeometry(24,6,10,32),0x283c54,39,47,0,false);
  // Anchor the two overlapping targets above their bases, on the mug and
  // the container deck. The ship turns away from us while the cup faces us.
  const cup = new Group(), cargo = new Group();
  cup.position.set(9,43,6);
  cargo.position.set(0,103,5);
  mug.add(cup);
  ship(scene,art).add(cargo);
  return { cup, cargo };
}

function studioDetails(scene: Scene, art: HTMLImageElement) {
  // Portable receiver, telescoping aerial, and a handful of drawing tools.
  const radio = new Group();
  scene.add(radio);
  radio.position.set(-677,-174,334);
  radio.rotation.y=.93;
  box(radio,0xe45c23,0,74,0,233,143,89,15);
  box(radio,0xf4bf72,0,74,44,219,129,11,6);
  box(radio,ink,0,119,51,193,24,3);
  for(const x of [-98,98]) for(const y of [21,129]) {
    solid(radio,new CylinderGeometry(3,3,3,12),brass,x,y,51).rotation.x=Math.PI/2;
    box(radio,ink,x,y,53,4,1,1);
  }
  surface(radio,0,74,50,214,123,c=>{
    c.fillStyle='#f4bd7a';c.fillRect(0,0,1024,512);
    c.globalAlpha=.25;c.drawImage(art,135,660,71,34,0,0,1024,512);
  });
  box(radio,0x549b96,0,119,53,187,17,2);
  for(let i=0;i<27;i++) box(radio,cream,7*i-91,122,55,1,i%3?6:12,2);
  box(radio,0xff5a17,-22,119,56,4,19,2);
  for(let i=0;i<10;i++) {
    box(radio,0x472b29,-34,24+i*8,51,123,4,3);
    box(radio,0xffda91,-34,22+i*8,51,123,1,3);
  }
  for(const x of [51,85]) {
    solid(radio,new CylinderGeometry(14,14,12,18),ink,x,48,57).rotation.x=Math.PI/2;
    solid(radio,new CylinderGeometry(11,11,3,22),brass,x,48,64).rotation.x=Math.PI/2;
    box(radio,cream,x,53,66,2,10,2);
  }
  for(const x of [-75,75]) box(radio,ink,x,155,0,9,39,12);
  box(radio,ink,0,174,0,159,11,15,4);
  box(radio,0xe1b677,-50,232,-23,3,193,3).rotation.z=-.46;
  const pot = new Group();
  scene.add(pot);
  pot.position.set(-626,-174,518);
  solid(pot,new CylinderGeometry(43,37,99,24),0x28737c,0,50,0);
  glaze(solid(pot,new CylinderGeometry(44,38,98,32,1,true,-.6,2.35),cream,0,50,0,false),art,126,647,91,109);
  solid(pot,new CylinderGeometry(41,41,1,24),ink,0,100,0);
  for(let j=0;j<9;j++) {
    const pen=box(pot,[brass,cream,0xda3927,ink][j%4],j*8-32,126,Math.sin(j*3)*22,7,82+(j%4)*17,7);
    pen.rotation.z=(4-j)*.1;
  }
  for(let j=0;j<3;j++){
    const disk=new Group();
    scene.add(disk);
    disk.position.set(-276-j*24,-172+j*4.6,708-j*4);
    disk.rotation.y=.4-j*.33;
    box(disk,[0x144354,0xdb5725,ink][j],0,0,0,69,4,68);
    box(disk,cream,0,2,9,55,1,33);
    box(disk,0x949081,0,2,-23,34,1,20);
  }
}

function shelves(scene: Scene, timber: HTMLImageElement, art: HTMLImageElement) {
  // Right-hand shelves wrap around the corner, perpendicular to the window.
  for(const y of [-125,23]) box(scene,0x8e4324,743,y,266,175,16,518);
  for(let i=0;i<12;i++){
    const h=94+(i*29)%40;
    const spine=box(scene,[0x2b555c,0x85311b,0xb66b28,0x263455][i%4],735,-116+h/2,57+i*31,105,h,29,2);
    for(const dy of [-34,34]) box(scene,brass,681,spine.position.y+dy,spine.position.z,2,2,28);
    const binding=surface(scene,681.5,spine.position.y,spine.position.z,28,h-2,c=>{
      c.fillStyle=['#1d5660','#962b1b','#bd6724','#34314d'][i%4];
      c.fillRect(0,0,1024,512);
      c.globalAlpha=.23;
      c.drawImage(timber,142,840,73,257,0,0,1024,512);
      c.globalAlpha=1;
      const edge=c.createLinearGradient(0,0,1024,0);
      edge.addColorStop(0,'#1c141d');edge.addColorStop(.12,'#fff19877');edge.addColorStop(.37,'#ffbd4422');edge.addColorStop(1,'#160912aa');
      c.fillStyle=edge;c.fillRect(0,0,1024,512);
      c.fillStyle='#ffc776';
      for(const y of [20,29,134,357,464,478]) c.fillRect(20,y,984,5);
      c.fillRect(159,166,701,154);c.fillStyle='#45221b';
      for(let j=0;j<5;j++) c.fillRect(252,190+23*j,390+(j*47)%156,7);
    });
    binding.rotation.y=-Math.PI/2;
    if(i===11) {
      surface(scene,735,spine.position.y,spine.position.z+15,102,h-3,c=>{
        c.fillStyle='#1c3446'; c.fillRect(0,0,1024,512);
        c.globalAlpha=.22;c.drawImage(timber,645,2,74,569,0,0,1024,512);
        c.globalAlpha=1;c.strokeStyle='#bc8845';c.lineWidth=6;
        c.strokeRect(48,26,928,460);c.strokeRect(68,36,888,440);
        c.drawImage(timber,66,150,165,100,157,100,710,216);
        c.font='bold 78px serif';c.fillStyle='#f7c96a';c.fillText('COAST',356,405);
      });
    }
  }
  for(const y of [-125,23]) {
    surface(scene,655,y,266,512,15,c=>c.drawImage(timber,0,1172,1254,78,0,0,1024,512)).rotation.y=-Math.PI/2;
    surface(scene,743,y,525.5,173,15,c=>c.drawImage(timber,244,962,532,77,0,0,1024,512));
  }
  // A little trailing plant on the shelf, clear of the train print.
  const plant = new Group();
  scene.add(plant);
  plant.position.set(743,32,306);
  solid(plant,new CylinderGeometry(42,32,62,24),cream,0,31,0);
  solid(plant,new CylinderGeometry(44,44,8,24),0x253446,0,60,0);
  glaze(solid(plant,new CylinderGeometry(42.5,32.5,60,32,1,true,-2.15,2.15),cream,0,31,0,false),art,1570,490,78,43);
  // Curved leaves have a swept tip and a central folded vein.
  const blade = new PlaneGeometry(1,1,6,12);
  const positions = blade.attributes.position;
  for(let n=0;n<positions.count;n++) {
    const u=positions.getX(n)*2, t=positions.getY(n)+.5;
    const width=Math.sin(t*Math.PI)**.65;
    positions.setXYZ(n,u*width*14,t*54,Math.sin(t*Math.PI)*16+Math.abs(u)*width*5);
  }
  blade.computeVertexNormals();
  const leafArt=document.createElement('canvas');
  leafArt.width=64;leafArt.height=128;
  leafArt.getContext('2d')!.drawImage(timber,1158,20,44,56,0,0,64,128);
  const leafMap=new CanvasTexture(leafArt);
  leafMap.colorSpace=SRGBColorSpace;
  const foliage=[0xaac88b,0xd6e888,0x76a569,0xffef91].map(color =>
    new MeshStandardMaterial({map:leafMap,side:DoubleSide,color}));
  for(let i=0;i<30;i++) {
    const t=i*2.4, reach=8+i*1.09;
    const leaf = new Mesh(blade,foliage[i%4]);
    leaf.position.set(Math.cos(t)*reach,79-i*.4,Math.sin(t)*reach);
    leaf.rotation.order='YXZ';
    leaf.rotation.set(.3+i*.043,Math.PI/2-t,Math.sin(t)*.4);
    leaf.castShadow=leaf.receiveShadow=true;
    plant.add(leaf);
  }
}

// Batch static scenery before mounting the articulated devices,
// leaving illustrated surfaces with their own textures.
function batchScenery(scene: Scene) {
  scene.updateMatrixWorld();
  const faces: BufferGeometry[] = [];
  const strokes: BufferGeometry[] = [];
  const baked: Object3D[] = [];
  scene.traverse(node => {
    if (node instanceof LineSegments && node.material === outline && (node.parent as Mesh).castShadow && !(node.parent as Mesh<BufferGeometry,MeshStandardMaterial>).material.map) {
      strokes.push(node.geometry.applyMatrix4(node.matrixWorld));
    } else if (node instanceof Mesh && !node.material.map && node.castShadow) {
      const geometry = node.geometry.index ? node.geometry.toNonIndexed() : node.geometry;
      geometry.applyMatrix4(node.matrixWorld);
      const colors = new Float32Array(geometry.attributes.position.count * 3);
      for (let i=0;i<colors.length;i+=3) node.material.color.toArray(colors,i);
      geometry.setAttribute('color',new Float32BufferAttribute(colors,3));
      faces.push(geometry);
      baked.push(node);
    }
  });
  for(const mesh of baked) mesh.removeFromParent();
  const solids = new Mesh(mergeGeometries(faces),new MeshStandardMaterial({vertexColors:true,roughness:.84}));
  solids.castShadow = solids.receiveShadow = true;
  scene.add(solids,new LineSegments(mergeGeometries(strokes),outline));
}

export function createHarbour(room: HTMLElement) {
  const renderer = new WebGLRenderer({alpha:true,antialias:true});
  // Let the room's illustrated fallback take over if the GPU rejects a program.
  renderer.debug.onShaderError = () => { throw new Error('Unable to render the studio'); };
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const scene = new Scene();
  renderer.shadowMap.type=PCFShadowMap;
  scene.add(new HemisphereLight(0xc1d7ff,0xe9a088,1.62));
  const bounce = new DirectionalLight(0xffead9,1.35);
  bounce.position.set(-.35,.38,1);
  scene.add(bounce);
  const sun = new DirectionalLight(0xffba71,7.8);
  // Grazing afternoon light enters through the glazed wall at z=0.
  sun.target.position.set(0,40,310);
  sun.position.set(1190,759,-1160);
  sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-1130,right:1130,top:944,bottom:-944,near:100,far:3200});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(2048,2048);
  sun.shadow.bias=-.00016;
  sun.shadow.normalBias=.58;
  sun.shadow.radius=2.5;
  scene.add(sun,sun.target);

  const art = room.querySelector<HTMLImageElement>('.scene')!;
  const timber = room.querySelector<HTMLImageElement>('.timber')!;
  const set = interior(scene,room);
  shelves(scene,timber,art);
  const { cup, cargo } = desktop(scene,art,room.querySelector<HTMLImageElement>('.workshop')!);
  const coffeeTarget = attach(room, '.coffee', 104, 94);
  const shipTarget = attach(room, '.ship', 268, 134);
  studioDetails(scene,art);
  batchScenery(scene);
  ivy(scene,timber);
  const chime=windChime(scene,room);
  const {updateDevices,grip,screenHeight,monitorScale}=installDevices(scene,room);
  const camera = new PerspectiveCamera(40,1,18,4000);
  const paint = illustration(renderer,camera,set.sun);
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden','true');
  room.querySelector('.interactive')!.before(canvas);
  let w=0,h=0;
  function draw(focal:number, yaw:number, slide:number, advance:number, rise:number, distant:boolean) {
    if(w!==room.clientWidth || h!==room.clientHeight) {
      w=room.clientWidth;h=room.clientHeight;
      renderer.setSize(w,h);
      coffeeTarget(cup, focal / 1304.16);
      shipTarget(cargo, focal / 1304.16);
    }
    camera.aspect=w/h;
    camera.fov=360/Math.PI*Math.atan(h/(2*focal));
    camera.position.set(slide,rise,1304.16-advance);
    camera.rotation.y=-yaw;
    camera.updateProjectionMatrix();
    set.align(camera.position,focal/1304.16);
    const state=updateDevices(focal/1304.16);
    const swinging=chime(focal/1304.16);
    if(state.shadows||swinging) renderer.shadowMap.needsUpdate=true;
    return paint(scene,distant) || state.animating || swinging;
  }
  function lampPoint(event: PointerEvent) {
    const rect=canvas.getBoundingClientRect();
    const x=2*(event.clientX-rect.left)/rect.width-1;
    const y=1-2*(event.clientY-rect.top)/rect.height;
    return lampDragPoint(camera,grip,new Vector2(x,y));
  }
  return {draw,lampPoint,screenHeight,monitorScale};
}
