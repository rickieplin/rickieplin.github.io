import {
  AmbientLight, Float32BufferAttribute, BoxGeometry, CanvasTexture, CylinderGeometry, DirectionalLight,
  EdgesGeometry, Group, LineBasicMaterial, LineSegments, Mesh,
  MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, PointLight, Scene, SRGBColorSpace,
  TorusGeometry, WebGLRenderer, type BufferGeometry, type Object3D,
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
  canvas.width = 1024;
  canvas.height = 512;
  draw(canvas.getContext('2d')!);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  const face = new Mesh(new PlaneGeometry(w,h),new MeshStandardMaterial({map}));
  face.receiveShadow = true;
  face.position.set(x,y,z);
  parent.add(face);
  return face;
}
function grain(c: CanvasRenderingContext2D) {
  let seed = 93;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i=0;i<8;i++) {
    c.fillStyle = ['#ae522a','#ad4c24','#c66630','#b3592c'][i%4];
    c.fillRect(0,i*64,1024,64);
    c.fillStyle = '#602f23';
    c.fillRect(0,i*64,1024,2);
    c.fillStyle = '#ffa951';
    c.fillRect(0,i*64+2,1024,1);
  }
  for(let i=0;i<4600;i++) {
    const x=random()*1024,y=random()*512;
    c.strokeStyle=random()>.48?'#54222b39':'#ffcb753d';
    c.beginPath(); c.moveTo(x,y);
    c.quadraticCurveTo(x+30,y+random()*5-2,x+random()*94,y);
    c.stroke();
  }
}

function ship(scene: Scene) {
  const model = new Group();
  scene.add(model);
  model.position.set(497,-175,116);
  model.rotation.y = -.16;
  box(model,0x743622,0,7,0,216,14,88,4);
  for(const x of [-72,72]) box(model,brass,x,23,0,14,22,16);
  const hull = new CylinderGeometry(142,103,49,20);
  hull.scale(1,1,.27);
  solid(model,hull,0xa12a1c,0,56,0);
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
}

function desktop(scene: Scene) {
  box(scene,0x773921,0,-202,390,1672,54,780,7);
  surface(scene,0,-174,390,1672,780,grain).rotation.x = -Math.PI/2;
  // Each key casts its own short shadow on the sloping light side.
  const keyboard = new Group();
  scene.add(keyboard);
  keyboard.position.set(-22,-174,602);
  box(keyboard,cream,0,9,0,301,18,125,5);
  box(keyboard,ink,0,18,0,284,2,109);
  for(let row=0;row<5;row++) for(let i=0;i<13;i++) {
    if(row===4 && i>3 && i<9) continue;
    const space = row===4 && i===3;
    const accent = space || (i===12 && row>1) || (i===0 && row===0);
    box(keyboard,accent?0xf67317:0xffe8be,space?-10:(i-6)*21,24,(row-2)*21,space?123:18,10,17,2);
  }
  box(scene,cream,181,-158,598,50,32,80,15);
  box(scene,brass,181,-142,578,6,5,14,2);
  const book = new Group();
  scene.add(book);
  book.position.set(340,-174,583);
  book.rotation.y = .18;
  box(book,0x6a301e,0,4,0,215,8,172,3);
  for(const side of [-1,1]) {
    box(book,cream,52*side,11,0,103,10,166,3);
    surface(book,52*side,16.2,0,102,164,c=>{
      c.fillStyle='#ffe1aa';c.fillRect(0,0,1024,512);
      c.scale(1,.34);c.fillStyle='#61413a'; c.font='italic 110px serif';
      c.fillText(side<0?'Field notes':'doXmind',75,175);
      c.lineWidth=10;c.strokeStyle='#62483a';
      for(let j=0;j<7;j++) c.fillRect(85,900+j*73,770-(j%3)*82,9);
      for(let j=0;j<3;j++) c.strokeRect(85+j*304,350+(j%2)*270,220,137);
      c.beginPath();c.moveTo(305,420);c.lineTo(492,620);c.lineTo(720,420);c.stroke();
    }).rotation.x=-Math.PI/2;
  }
  box(book,0xe94a20,69,22,40,7,7,108,3).rotation.y=-.65;
  const mug = new Group();
  mug.position.set(343,-174,393);
  scene.add(mug);
  solid(mug,new CylinderGeometry(40,36,86,32),0x1c3555,0,43,0);
  solid(mug,new CylinderGeometry(39,39,2,32),cream,0,87,0);
  solid(mug,new CylinderGeometry(35,35,2,32),0x48201b,0,88,0);
  solid(mug,new TorusGeometry(24,6,10,32),0x283c54,39,47,0,false);
  for(let i=-2;i<=2;i++) box(mug,brass,i*10,29+Math.cos(i)*4,Math.sqrt(38**2-(10*i)**2),8,3,3);
  box(mug,cream,0,50,39,6,24,3);
  box(mug,0xe04b19,0,64,39,10,6,3);
  ship(scene);
}

function studioDetails(scene: Scene) {
  // Portable receiver, telescoping aerial, and a handful of drawing tools.
  const radio = new Group();
  scene.add(radio);
  radio.position.set(-677,-174,334);
  radio.rotation.y=.93;
  box(radio,0xe45c23,0,74,0,233,143,89,15);
  box(radio,0xf4bf72,0,74,44,219,129,11,6);
  box(radio,ink,0,119,51,193,24,3);
  box(radio,0x549b96,0,119,53,187,17,2);
  for(let i=0;i<27;i++) box(radio,cream,7*i-91,122,55,1,i%3?6:12,2);
  box(radio,0xff5a17,-22,119,56,4,19,2);
  for(let i=0;i<10;i++) box(radio,0x472b29,-34,24+i*8,51,123,4,3);
  for(const x of [51,85]) {
    solid(radio,new CylinderGeometry(14,14,12,18),ink,x,48,57).rotation.x=Math.PI/2;
    box(radio,cream,x,53,64,2,10,2);
  }
  for(const x of [-75,75]) box(radio,ink,x,155,0,9,39,12);
  box(radio,ink,0,174,0,159,11,15,4);
  box(radio,0xe1b677,-50,232,-23,3,193,3).rotation.z=-.46;
  const pot = new Group();
  scene.add(pot);
  pot.position.set(-626,-174,518);
  solid(pot,new CylinderGeometry(43,37,99,24),0x28737c,0,50,0);
  solid(pot,new CylinderGeometry(41,41,1,24),ink,0,100,0);
  for(let j=0;j<9;j++) {
    const pen=box(pot,[brass,cream,0xda3927,ink][j%4],j*8-32,126,Math.sin(j*3)*22,7,82+(j%4)*17,7);
    pen.rotation.z=(4-j)*.1;
  }
  for(let j=0;j<3;j++){
    const disk=new Group();
    scene.add(disk);
    disk.position.set(-179-j*28,-170+j*5,672-j*6);
    disk.rotation.y=.4-j*.33;
    box(disk,[0x144354,0xdb5725,ink][j],0,0,0,69,4,68);
    box(disk,cream,0,2,9,55,1,33);
    box(disk,0x949081,0,2,-23,34,1,20);
  }
}

function roomShell(scene: Scene) {
  box(scene,0x512e20,0,485,472,1672,32,951).castShadow = false;
  // Irregular streaks in the stained side boards catch the last warm light.
  for(const side of [-1,1]) {
    const boards=surface(scene,side*831,0,475,1040,960,c=>{
      grain(c);
      c.fillStyle='#12383eba';c.fillRect(0,0,1024,512);
      for(let j=0;j<14;j++){
        c.fillStyle=j%2?'#17464aab':'#0e3037a8';
        c.fillRect(j*74,0,73,512);
        c.fillStyle='#15242c'; c.fillRect(j*74,0,3,512);
        c.fillStyle='#eaa05655';c.fillRect(j*74+3,0,1,512);
      }
      for(let j=0;j<1350;j++){
        c.fillStyle=j%3?'#ffb55d1f':'#0d1a294d';
        c.fillRect(j*193%1024,j*j*41%513,1+j%3,3+j%29);
      }
    });
    boards.rotation.y=-side*Math.PI/2;
  }

  for(let i=-11;i<=11;i++) box(scene,i%2?0x215154:0x20474a,i*74,-104,0,73,149,18);
  box(scene,0x75361d,0,-33,12,1672,18,45);
  for(const side of [-1,1]) {
    for(let i=0;i<14;i++) box(scene,i%2?0x225453:0x193f43,side*842,30,i*74,20,1010,73);
    for(const y of [-26,417]) box(scene,0x6a311c,side*820,y,481,40,33,1040);
    box(scene,0x74351e,side*815,176,275,36,281,236);
    box(scene,cream,side*794,176,275,9,258,212);
    const poster=surface(scene,side*788,176,275,188,230,c=>{
      const sky=c.createLinearGradient(0,0,0,512);
      sky.addColorStop(0,'#185082');sky.addColorStop(.65,'#ffa365');sky.addColorStop(1,'#175270');
      c.fillStyle=sky;c.fillRect(0,0,1024,512);
      c.fillStyle='#ffdd84';c.beginPath();c.ellipse(652,224,132,55,0,0,Math.PI*2);c.fill();
      c.fillStyle='#142d48';c.beginPath();c.moveTo(0,366);c.lineTo(302,225);c.lineTo(660,362);c.lineTo(1024,280);c.lineTo(1024,512);c.lineTo(0,512);c.fill();
      c.fillStyle='#ffe8bc';c.font='bold 88px monospace';c.fillText(side>0?'HARBOUR LINE':'NORTH SHORE',162,455);
    });
    poster.rotation.y=-side*Math.PI/2;
  }
  // Right-hand shelves wrap around the corner, perpendicular to the window.
  for(const y of [-125,23]) box(scene,0x8e4324,743,y,266,175,16,518);
  for(let i=0;i<12;i++){
    const h=94+(i*29)%40;
    const spine=box(scene,[0x2b555c,0x85311b,0xb66b28,0x263455][i%4],735,-116+h/2,57+i*31,105,h,29,2);
    for(const dy of [-27,24]) box(scene,brass,681,spine.position.y+dy,spine.position.z,2,3,28);
  }
  // A deep enamel case behind the live HTML display.
  box(scene,0x824127,0,62,211,605,394,94,25);
  box(scene,0xf6bd76,0,62,240,604,392,35,16);
  box(scene,0x99492b,0,-141,190,160,64,68,5);
  box(scene,0xbd7640,0,-168,220,332,12,163,5);
}

// Only the camera and lights move. Bake solid faces and ink into two draws,
// leaving illustrated surfaces with their own textures.
function batchScenery(scene: Scene) {
  scene.updateMatrixWorld();
  const faces: BufferGeometry[] = [];
  const strokes: BufferGeometry[] = [];
  const baked: Object3D[] = [];
  scene.traverse(node => {
    if (node instanceof LineSegments && node.material === outline && (node.parent as Mesh).castShadow) {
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
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const scene = new Scene();
  scene.add(new AmbientLight(0xffefed,1.38));
  const sun = new DirectionalLight(0xffdaaa,2.36);
  sun.position.set(-530,840,360);
  sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-970,right:970,top:890,bottom:-890,near:10,far:2300});
  sun.shadow.mapSize.set(2048,2048);
  sun.shadow.bias=-.0003;
  scene.add(sun);
  const rim = new PointLight(0xffaf5b,195000,935);
  rim.position.set(533,285,479);
  scene.add(rim);
  const light = new PointLight(0xffbd61,0,815);
  scene.add(light);
  roomShell(scene);
  desktop(scene);
  studioDetails(scene);
  batchScenery(scene);
  const camera = new PerspectiveCamera(40,1,4,5000);
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden','true');
  room.querySelector('.interactive')!.before(canvas);
  let w=0,h=0;
  return (focal:number, yaw:number, slide:number, advance:number, rise:number) => {
    if(w!==room.clientWidth || h!==room.clientHeight) {
      w=room.clientWidth;h=room.clientHeight;
      renderer.setSize(w,h);
    }
    camera.aspect=w/h;
    camera.fov=360/Math.PI*Math.atan(h/(2*focal));
    camera.position.set(slide,rise,1304.16-advance);
    camera.rotation.y=-yaw;
    camera.updateProjectionMatrix();
    light.position.set(Number(room.dataset.lampX || -412),61,402);
    light.intensity=document.documentElement.classList.contains('night')?0:82000;
    renderer.render(scene,camera);
  };
}
