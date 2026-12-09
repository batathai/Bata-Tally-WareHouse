/*!
 * Bata WMS — คลังสินค้า 3 มิติ (หน้าหลัก)
 * ใช้กับ three@0.128.0 เท่านั้น:  npm i three@0.128.0
 *
 *   import { mountWarehouse3D } from './bata-warehouse-3d.js';
 *   const view = mountWarehouse3D(document.getElementById('wh3d'), { data });
 *   view.setData(newData);   // เรียกทุกครั้งที่ดึงข้อมูลใหม่
 *   view.destroy();          // ตอนออกจากหน้า
 *
 * รูปแบบ data ดู README-ติดตั้ง.md
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const CSS = '\n  /* Layout: one full-bleed isometric illustration scene; small floating cards sit on its corners. Single light look by design (it is an illustration). */.bw3d{position:relative;height:100%;\n    --bg:#FFFFFF;\n    --panel:rgba(255,255,255,.94);\n    --ink:#241F1D;\n    --ink-soft:#7A706B;\n    --line:#E5DDD8;\n    --brand:#C8102E;\n    --brand-dark:#8E0A20;\n    --brand-ink:#FFFFFF;\n    --ok:#2E6B4F;\n    --warn:#B4650A;\n    --shadow:0 8px 28px rgba(70,30,25,.12),0 1px 0 rgba(30,20,20,.04);\n    --f-ui:\'IBM Plex Sans Thai\',system-ui,-apple-system,\'Segoe UI\',sans-serif;\n    --f-num:\'Space Grotesk\',\'IBM Plex Sans Thai\',system-ui,sans-serif;\n    color-scheme:light;\n  }.bw3d, .bw3d *{box-sizing:border-box}.bw3d{background:var(--bg);color:var(--ink);font-family:var(--f-ui);font-size:14px;-webkit-font-smoothing:antialiased;overflow:hidden}.bw3d button{font:inherit;color:inherit}.bw3d :focus-visible{outline:2px solid var(--brand);outline-offset:2px}.bw3d .num{font-family:var(--f-num);font-variant-numeric:tabular-nums}.bw3d .stage{position:relative;height:100%;min-height:480px;overflow:hidden;background:var(--bg)}.bw3d #bw3d-scene{display:block;width:100%;height:100%;touch-action:none;cursor:grab}.bw3d #bw3d-scene:active{cursor:grabbing}.bw3d .labels{position:absolute;inset:0;pointer-events:none;overflow:hidden}.bw3d .labels[hidden]{display:none}.bw3d .tag{position:absolute;left:0;top:0;font-family:var(--f-num);font-size:11px;font-weight:600;padding:2px 8px;border-radius:999px;background:#FFFFFF;color:var(--ink);border:1px solid var(--line);white-space:nowrap;box-shadow:0 2px 8px rgba(40,10,10,.10)}.bw3d .tag.hot{background:var(--brand);color:var(--brand-ink);border-color:var(--brand)}.bw3d .tag.th{font-family:var(--f-ui);font-weight:600}.bw3d .hud{position:absolute;z-index:2;background:var(--panel);border:1px solid var(--line);border-radius:10px;box-shadow:var(--shadow);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}.bw3d .brand-card{top:16px;left:16px;padding:12px 16px 12px 14px;display:flex;flex-direction:column;gap:2px;max-width:calc(100% - 32px)}.bw3d .mark{font-family:var(--f-num);font-weight:700;font-size:20px;letter-spacing:-.02em;color:var(--brand);line-height:1.1}.bw3d .mark span{font-size:11px;letter-spacing:.06em;color:var(--ink-soft);font-weight:500;margin-left:4px}.bw3d .ttl{font-size:14.5px;font-weight:600}.bw3d .sub{font-size:11.5px;color:var(--ink-soft);display:flex;align-items:center;gap:6px}.bw3d .sub i{width:7px;height:7px;border-radius:50%;background:#2E9B63;animation:bw3dpulse 1.6s infinite}\n  @keyframes bw3dpulse{0%{box-shadow:0 0 0 0 rgba(46,155,99,.5)}100%{box-shadow:0 0 0 7px rgba(46,155,99,0)}}.bw3d .stats{top:16px;right:16px;display:flex;padding:6px;gap:0}.bw3d .stat{padding:6px 14px;min-width:118px;border-left:1px solid var(--line)}.bw3d .stat:first-child{border-left:0}.bw3d .stat .lab{font-size:11px;color:var(--ink-soft);white-space:nowrap}.bw3d .stat .val{font-size:20px;font-weight:600;line-height:1.2}.bw3d .stat .val small{font-family:var(--f-ui);font-size:11.5px;font-weight:500;color:var(--ink-soft);margin-left:3px}.bw3d .controls{left:16px;bottom:16px;display:flex;align-items:center;gap:4px;padding:5px;flex-wrap:wrap;max-width:calc(100% - 32px)}.bw3d .controls button{display:inline-flex;align-items:center;gap:7px;border:0;background:transparent;border-radius:7px;padding:7px 11px;font-size:12.5px;cursor:pointer;white-space:nowrap}.bw3d .controls button:hover{background:#F6EEEE}.bw3d .controls button[aria-pressed="true"]{background:var(--brand);color:var(--brand-ink)}.bw3d .controls svg{width:15px;height:15px;flex:none}.bw3d .controls .hint{font-size:11.5px;color:var(--ink-soft);padding:0 10px 0 6px}.bw3d .info{right:16px;bottom:16px;width:300px;padding:14px 16px}.bw3d .info-head{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}.bw3d .info-kind{font-size:11px;color:var(--ink-soft)}.bw3d .info-title{font-family:var(--f-num);font-weight:600;font-size:16px}.bw3d .info-close{border:0;background:transparent;width:26px;height:26px;border-radius:6px;cursor:pointer;display:grid;place-items:center;color:var(--ink-soft)}.bw3d .info-close:hover{background:#F6EEEE;color:var(--ink)}.bw3d .chip{display:inline-flex;font-size:11px;font-weight:600;padding:2px 9px;border-radius:999px;margin-top:8px;background:rgba(122,112,107,.14);color:var(--ink-soft)}.bw3d .chip.ok{background:rgba(46,107,79,.14);color:var(--ok)}.bw3d .chip.warn{background:rgba(180,101,10,.15);color:var(--warn)}.bw3d .chip.bad{background:rgba(200,16,46,.12);color:var(--brand)}.bw3d .info dl{margin:10px 0 0;display:grid;gap:5px}.bw3d .info dl div{display:flex;justify-content:space-between;gap:12px;font-size:12.5px}.bw3d .info dt{color:var(--ink-soft)}.bw3d .info dd{margin:0;text-align:right}.bw3d .meter{height:6px;border-radius:3px;background:var(--line);overflow:hidden;margin-top:10px}.bw3d .meter span{display:block;height:100%;background:var(--brand);border-radius:3px;transition:width .3s}.bw3d .fallback{position:absolute;inset:0;display:grid;place-items:center;padding:24px;text-align:center;color:var(--ink-soft)}.bw3d .fallback[hidden]{display:none}\n\n  @media (max-width:900px){.bw3d .stats{top:auto;bottom:72px;right:16px;left:16px;display:grid;grid-template-columns:repeat(2,1fr)}.bw3d .stat{border-left:0;padding:5px 10px}.bw3d .stat .val{font-size:17px}.bw3d .info{left:16px;right:16px;width:auto;bottom:206px}.bw3d .controls .hint{display:none}\n  }\n  @media (max-width:560px){.bw3d .stats{top:118px;bottom:auto}.bw3d .info{bottom:76px}.bw3d .controls{flex-wrap:nowrap}.bw3d .controls .t{display:none}.bw3d .controls button{padding:8px 10px}\n  }\n  @media (prefers-reduced-motion:reduce){.bw3d .sub i{animation:none}.bw3d .meter span{transition:none} }\n.bw3d .bw3d-dot{display:inline-block;width:9px;height:9px;border-radius:50%;background:#2E9B63;margin-right:8px;vertical-align:middle;animation:bw3dpulse 1.6s infinite}.bw3d.bw3d-fixed #bw3d-scene,.bw3d.bw3d-fixed #bw3d-scene:active{cursor:default}';
const MARKUP = '<div class="stage" id="bw3d-stage">\n  <canvas id="bw3d-scene" aria-label="ภาพจำลองสามมิติของคลังสินค้า BATA ลากเพื่อหมุน เลื่อนเพื่อซูม"></canvas>\n  <div class="labels" id="bw3d-labels"></div>\n\n  <header class="hud brand-card">\n    <div class="mark">BATA<span>WMS</span></div>\n    <div class="ttl">คลังสินค้ากลาง บางนา</div>\n    <div class="sub"><i></i><span class="bw3d-src">ภาพจำลองการทำงาน · ข้อมูลตัวอย่าง</span></div>\n  </header>\n\n  <section class="hud stats" aria-label="ตัวเลขสด">\n    <div class="stat"><div class="lab">กล่องผ่าน 4 LineScan</div><div class="val num" id="bw3d-sScan">1,284</div></div>\n    <div class="stat"><div class="lab">พาเลทเข้าชั้นวาง</div><div class="val num" id="bw3d-sRack">46</div></div>\n    <div class="stat"><div class="lab">กล่องขึ้นรถแล้ว</div><div class="val num" id="bw3d-sLoaded">2,846</div></div>\n    <div class="stat"><div class="lab">รถที่ท่าโหลด</div><div class="val num" id="bw3d-sDock">3<small>/ 4 ท่า</small></div></div>\n  </section>\n\n  <div class="hud controls" role="toolbar" aria-label="ควบคุมภาพ">\n    <button id="bw3d-bPlay" aria-pressed="false"><svg viewBox="0 0 24 24" fill="currentColor" id="bw3d-iPlay"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg><span id="bw3d-tPlay">หยุดชั่วคราว</span></button>\n    <button id="bw3d-bOrbit" aria-pressed="false" aria-label="หมุนกล้อง"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><ellipse cx="12" cy="12" rx="9" ry="4"/><path d="m18 6 2 2-2 2"/></svg><span class="t">หมุนกล้อง</span></button>\n    <button id="bw3d-bHome" aria-label="มุมเริ่มต้น"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg><span class="t">มุมเริ่มต้น</span></button>\n    <span class="hint">ลากเพื่อหมุน · เลื่อนเพื่อซูม · คลิกรถ โฟล์คลิฟต์ หรือ LineScan</span>\n  </div>\n\n  <aside class="hud info" id="bw3d-info" hidden aria-live="polite">\n    <div class="info-head">\n      <div><div class="info-kind" id="bw3d-iKind"></div><div class="info-title" id="bw3d-iTitle"></div></div>\n      <button class="info-close" id="bw3d-iClose" aria-label="ปิด"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6 6 18"/></svg></button>\n    </div>\n    <div id="bw3d-iBody"></div>\n  </aside>\n\n  <div class="fallback" id="bw3d-fallback" hidden>เบราว์เซอร์นี้แสดงภาพ 3 มิติไม่ได้</div>\n</div>';

function injectAssets(){
  if(!document.getElementById('bw3d-style')){ const st=document.createElement('style'); st.id='bw3d-style'; st.textContent=CSS; document.head.appendChild(st); }
  if(!document.getElementById('bw3d-fonts')){ const l=document.createElement('link'); l.id='bw3d-fonts'; l.rel='stylesheet';
    l.href='https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=IBM+Plex+Sans+Thai:wght@400;500;600;700&display=swap'; document.head.appendChild(l); }
}

function mountNow(container, opts = {}) {
injectAssets();
const root=document.createElement('div'); root.className='bw3d'; root.innerHTML=MARKUP; container.appendChild(root);

const $=s=>root.querySelector(s);
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;

const canvas=$('#bw3d-scene'), stage=$('#bw3d-stage'), labelsEl=$('#bw3d-labels');
let renderer;
try{ renderer=new THREE.WebGLRenderer({canvas,antialias:true}); }catch(e){ $('#bw3d-fallback').hidden=false; return {setData(){},destroy(){ root.remove(); }}; }
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;

const scene=new THREE.Scene(); scene.background=new THREE.Color('#FFFFFF');
const camera=new THREE.OrthographicCamera(-1,1,1,-1,-500,900);
const HOME_T=new THREE.Vector3(-2,0,-9), HOME_OFF=new THREE.Vector3(56,64,56);
camera.position.copy(HOME_T).add(HOME_OFF);
const controls=new OrbitControls(camera,canvas);
controls.target.copy(HOME_T); controls.enableDamping=true; controls.dampingFactor=.08;
controls.minZoom=.6; controls.maxZoom=4; controls.maxPolarAngle=Math.PI/2.3; controls.minPolarAngle=.3;
controls.autoRotateSpeed=.45; controls.screenSpacePanning=false;

const hemi=new THREE.HemisphereLight(0xffffff,0xc9c0bb,.6); scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff6ee,.52);
sun.position.set(-30,95,40); sun.target.position.set(4,0,6); scene.add(sun.target);
sun.castShadow=true; sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-75,right:75,top:75,bottom:-75,near:1,far:320}); sun.shadow.bias=-.0005;
scene.add(sun);

/* ---------- palette ---------- */
const C={red:'#C8102E',redD:'#8E0A20',white:'#F7F5F3',wall:'#F4F1EE',off:'#E7E2DE',char:'#3A3533',dark:'#2A2523',steel:'#5A5451',
  glass:'#8FB0C0',kraft:'#C9A577',wood:'#B88E5E',yellow:'#F2C230',floor:'#FBFAF8',yard:'#F1EFED',road:'#E0DDDA',
  tree:'#86B57E',tree2:'#6FA06C',trunk:'#86664A',pants:'#151515',vest:'#F08A24'};
const SKIN=['#E8B892','#CF9A74','#B57C58','#DDA884'];
const PRODUCTS=['#C9A577'];
/* kraft carton with the Bata wordmark on every face */
const cartonTex=(()=>{ const cv=document.createElement('canvas'); cv.width=256; cv.height=256; const g=cv.getContext('2d'); const tex=new THREE.CanvasTexture(cv);
  const draw=()=>{ g.fillStyle='#C9A26F'; g.fillRect(0,0,256,256);
    g.fillStyle='rgba(120,80,40,.10)'; for(let y=0;y<256;y+=6) g.fillRect(0,y,256,2);
    g.strokeStyle='rgba(110,75,40,.45)'; g.lineWidth=6; g.strokeRect(3,3,250,250);
    g.fillStyle='#C8102E'; g.font='700 italic 112px "Space Grotesk", Georgia, serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('Bata',128,136);
    tex.needsUpdate=true; };
  draw(); if(document.fonts&&document.fonts.ready) document.fonts.ready.then(draw); tex.anisotropy=8; return tex; })();
const cartonA=new THREE.MeshLambertMaterial({map:cartonTex}), cartonB=new THREE.MeshLambertMaterial({map:cartonTex,color:'#EDE3D6'});
const mats={};
const M=c=>mats[c]||(mats[c]=new THREE.MeshLambertMaterial({color:c}));
const shade=(c,d)=>'#'+new THREE.Color(c).offsetHSL(0,0,d).getHexString();
function box(w,h,d,c,x,y,z,p,shadow=true){
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),typeof c==='string'?M(c):c);
  m.position.set(x,y+h/2,z); m.castShadow=shadow; m.receiveShadow=true; (p||scene).add(m); return m;
}
function cyl(r,h,c,x,y,z,p,seg=14){ const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,seg),typeof c==='string'?M(c):c); m.position.set(x,y+h/2,z); m.castShadow=true; m.receiveShadow=true; (p||scene).add(m); return m; }
function textTex(text,{bg=null,fg=C.red,w=512,h=128,size=88}={}){
  const cv=document.createElement('canvas'); cv.width=w; cv.height=h; const g=cv.getContext('2d'); const tex=new THREE.CanvasTexture(cv);
  const draw=()=>{ g.clearRect(0,0,w,h); if(bg){g.fillStyle=bg;g.fillRect(0,0,w,h);} g.fillStyle=fg; g.font=`700 ${size}px "Space Grotesk", Arial, sans-serif`; g.textAlign='center'; g.textBaseline='middle'; g.fillText(text,w/2,h/2+4); tex.needsUpdate=true; };
  draw(); if(document.fonts&&document.fonts.ready) document.fonts.ready.then(draw); tex.anisotropy=4; return tex;
}
function sign(tex,w,h,p){ const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,transparent:true})); (p||scene).add(m); return m; }
const angDiff=(a,b)=>((b-a+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;
const lerpAngle=(a,b,t)=>a+angDiff(a,b)*t;
const pick=a=>a[Math.floor(Math.random()*a.length)];
const FACE_PZ=-Math.PI/2;

/* ---------- ground & yard ---------- */
const ground=new THREE.Mesh(new THREE.PlaneGeometry(420,420),M('#F7F6F5')); ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; scene.add(ground);
box(104,.03,42,C.yard,4,0,21,scene,false);
box(220,.04,7,C.road,0,0,46,scene,false);
box(220,.12,1.2,'#E8E5E2',0,0,42.4,scene,false);
box(220,.12,1.4,'#E8E5E2',0,0,50.2,scene,false);
const dashM=new THREE.MeshBasicMaterial({color:'#CFCAC6'});
const redLine=M(C.red), yellowLine=M('#F0C95A');
for(let x=-104;x<=104;x+=6) box(2.6,.02,.22,dashM,x,.05,46,scene,false);
const DOCK_X=[6,14,22,30];
for(const x of [2,10,18,26,34]) box(.22,.02,15,dashM,x,.04,8.5,scene,false);

/* ---------- storage hall (left) ---------- */
const HW=11;
box(44,.04,44,C.floor,-24,0,-10,scene,false);
box(44,HW,.5,C.wall,-24,0,-31.75);
box(.5,HW,44,C.wall,-45.75,0,-10);
for(let x=-45;x<=-3;x+=2) box(.06,10,.05,M('#E5DFDB'),x,.5,-31.48,scene,false);
for(let z=-31;z<=11;z+=2) box(.05,10,.06,M('#E5DFDB'),-45.48,.5,z,scene,false);
box(44.04,.7,.54,C.red,-24,9.8,-31.75); box(.54,.7,44.04,C.red,-45.75,9.8,-10);
box(44.04,.45,.54,C.red,-24,0,-31.75,scene,false); box(.54,.45,44.04,C.red,-45.75,0,-10,scene,false);
box(44,1.2,.4,'#E7E2DE',-24,0,11.8); box(44.04,.12,.44,C.red,-24,1.2,11.8,scene,false);
box(.4,1.2,12,'#E7E2DE',-2,0,6); box(.44,.12,12.04,C.red,-2,1.2,6,scene,false);
const hallSign=sign(textTex('BATA',{fg:C.red,size:100}),7,1.75); hallSign.position.set(-24,8.7,-31.48);
for(const [w,d,x,z] of [[36,.16,-24,-19.6],[36,.16,-24,-23],[.16,26,-38.7,-6],[.16,26,-42,-6],[.16,30,-3.4,-12],[.16,30,-5.6,-12]]) box(w,.02,d,yellowLine,x,.04,z,scene,false);
for(let i=0;i<3;i++){ const x=-43+i*3; for(const [w,d,dx,dz] of [[2.2,.12,0,-1.2],[2.2,.12,0,1.2],[.12,2.4,-1.1,0],[.12,2.4,1.1,0]]) box(w,.02,d,redLine,x+dx,.04,9+dz,scene,false); }
for(const z of [-12,-6]) for(const [w,d,dx,dz] of [[.12,2.2,-1.25,0],[.12,2.2,1.25,0],[2.5,.12,0,-1.1],[2.5,.12,0,1.1]]) box(w,.02,d,redLine,-9+dx,.04,z+dz,scene,false);

/* ---------- dock building (right, cut open) ---------- */
box(42,.04,32,C.floor,19,0,-16,scene,false);
box(42,HW,.5,C.wall,19,0,-31.75);
for(let x=0;x<=39;x+=2) box(.06,10,.05,M('#E5DFDB'),x,.5,-31.48,scene,false);
box(42.04,.7,.54,C.red,19,9.8,-31.75); box(42.04,.45,.54,C.red,19,0,-31.75,scene,false);
const bSign=sign(textTex('BATA',{fg:C.red,size:100}),8,2); bSign.position.set(19,8.4,-31.48);
// west wall (shared) with forklift door
box(.5,HW,3.5,C.wall,-1.75,0,-30.25);
box(.5,1.3,15,'#E7E2DE',-1.75,0,-7.5); box(.54,.12,15.04,C.red,-1.75,1.3,-7.5,scene,false);
for(const z of [-28.5,-15]) box(.6,1.6,.3,C.red,-1.75,0,z);
// cut walls (front = dock side, east)
box(42,1.3,.5,'#E7E2DE',19,0,-.25); box(42.04,.12,.54,C.red,19,1.3,-.25,scene,false);
box(.5,1.3,32,'#E7E2DE',39.75,0,-16); box(.54,.12,32.04,C.red,39.75,1.3,-16,scene,false);
// floor marks
box(40,.02,.16,yellowLine,19,.04,-16,scene,false); box(40,.02,.16,yellowLine,19,.04,-23.2,scene,false);
const STAGE_X=[6,10,14,18,22,26];
box(24,.02,.18,redLine,16,.04,-30.8,scene,false); box(24,.02,.18,redLine,16,.04,-26.6,scene,false); box(.18,.02,4.2,redLine,4,.04,-28.7,scene,false); box(.18,.02,4.2,redLine,28,.04,-28.7,scene,false);
for(const x of STAGE_X.slice(1)) box(.1,.02,4,redLine,x-2,.04,-28.7,scene,false);

/* ---------- docks ---------- */
function ribTex(){ const cv=document.createElement('canvas'); cv.width=16; cv.height=64; const g=cv.getContext('2d');
  g.fillStyle='#DCD6D2'; g.fillRect(0,0,16,64); g.fillStyle='#C2BBB7'; for(let y=0;y<64;y+=16) g.fillRect(0,y,16,2);
  const t=new THREE.CanvasTexture(cv); t.wrapS=t.wrapT=THREE.RepeatWrapping; return t; }
const docks=DOCK_X.map((x,i)=>{
  const y0=1.3, top=6.1, w=4.6, h=top-y0;
  for(const s of [-1,1]) box(.55,6.9,1,C.char,x+s*2.6,0,.5); box(5.75,.8,1,C.char,x,6.1,.5);
  for(const s of [-1,1]) box(.45,.55,.35,C.yellow,x+s*1.8,.75,.2);
  box(4.6,.12,1.3,'#9C928D',x,1.18,.55,scene,false);
  const tex=ribTex(); const panel=new THREE.Mesh(new THREE.BoxGeometry(w,1,.12),new THREE.MeshLambertMaterial({map:tex})); panel.position.set(x,0,.1); scene.add(panel);
  const lightR=box(.3,.3,.12,new THREE.MeshBasicMaterial({color:'#5A1A22'}),x+2.6,4.7,1.05,scene,false);
  const lightG=box(.3,.3,.12,new THREE.MeshBasicMaterial({color:'#1F3A2C'}),x+2.6,4.25,1.05,scene,false);
  const nm=sign(textTex(String(i+1),{bg:'#FFFFFF',fg:C.red,w:128,h:128,size:92}),1.1,1.1); nm.position.set(x,7.55,.5);
  for(const s of [-1,1]){ const bx=x+s*3.4; cyl(.18,1.1,C.yellow,bx,0,1.6); cyl(.19,.18,C.char,bx,.55,1.6); }
  return {x,i,top,h,panel,tex,open:i<3?1:0,target:i<3?1:0,lightR,lightG,load:[22,9,31,0][i]};
});
const dock4=docks[3];
function updateDock(d,dt){
  d.open+=(d.target-d.open)*Math.min(1,dt*1.6);
  const vis=Math.max(.04,d.h*(1-d.open)); d.panel.scale.y=vis; d.panel.position.y=d.top-vis/2; d.tex.repeat.set(1,Math.max(.2,vis/.7));
  const go=d.open>.9; d.lightG.material.color.set(go?'#2ECC71':'#1F3A2C'); d.lightR.material.color.set(go?'#5A1A22':'#FF3B57');
}
docks.forEach(d=>updateDock(d,1));

/* ---------- people ---------- */
function worker(o={}){
  const g=new THREE.Group(); const shirt='#1F2A44', cap='#1F2A44', skin=o.skin||pick(SKIN);
  const legs=[-1,1].map(s=>{ const p=new THREE.Group(); p.position.set(0,.95,s*.14); g.add(p);
    box(.24,.9,.22,C.pants,0,-.9,0,p); box(.34,.12,.24,C.dark,.05,-.97,0,p); return p; });
  box(.36,.76,.6,shirt,0,.9,0,g);
  if(o.vest){ box(.4,.52,.64,C.vest,0,1.06,0,g); box(.41,.06,.65,'#F4F1EE',0,1.24,0,g); }
  const arms=[-1,1].map(s=>{ const p=new THREE.Group(); p.position.set(0,1.6,s*.39); g.add(p);
    box(.17,.3,.17,shirt,0,-.3,0,p); box(.14,.36,.14,skin,0,-.66,0,p); return p; });
  const head=new THREE.Mesh(new THREE.SphereGeometry(.21,14,10),M(skin)); head.position.y=1.9; head.castShadow=true; g.add(head);
  const capM=new THREE.Mesh(new THREE.SphereGeometry(.225,14,8,0,Math.PI*2,0,Math.PI/2),M(cap)); capM.position.y=1.93; capM.castShadow=true; g.add(capM);
  box(.26,.03,.34,cap,.2,1.93,0,g);
  if(o.tablet){ box(.05,.32,.24,C.dark,.08,-.86,0,arms[1]); }
  (o.parent||scene).add(g);
  const w={g,legs,arms,phase:Math.random()*6};
  w.walk=(dt,moving,spd=1)=>{ if(moving){ w.phase+=dt*7*spd; const a=Math.sin(w.phase)*.55; legs[0].rotation.z=a; legs[1].rotation.z=-a; arms[0].rotation.z=-a*.7; if(!o.tablet) arms[1].rotation.z=a*.7; }
    else { legs[0].rotation.z*=.8; legs[1].rotation.z*=.8; arms[0].rotation.z*=.8; if(!o.tablet) arms[1].rotation.z*=.8; } };
  if(o.tablet) arms[1].rotation.z=1.15;
  if(o.holdArms) arms.forEach(a=>a.rotation.z=o.holdArms);
  return w;
}

/* ---------- pallets ---------- */
const CW=.6,CD=.52,CH=.55;
const PARTS=(()=>{ const p=[{k:'deck',s:[1.9,.08,1.62],o:[0,.14,0]}];
  for(const z of [-.7,0,.7]) p.push({k:'block',s:[1.9,.14,.22],o:[0,0,z]});
  let i=0; for(let l=0;l<2;l++) for(const x of [-.63,0,.63]) for(const z of [-.54,0,.54]) p.push({k:'carton',s:[CW,CH,CD],o:[x,.22+l*(CH+.01),z],chk:(i++)%2});
  return p; })();
function palletGroup(color,n=18){
  const g=new THREE.Group(); const mA=cartonA, mB=cartonB;
  const cartons=[];
  PARTS.forEach(p=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(...p.s),p.k==='carton'?(p.chk?mB:mA):M(p.k==='deck'?C.wood:shade(C.wood,-.08)));
    m.position.set(p.o[0],p.o[1]+p.s[1]/2,p.o[2]); m.castShadow=true; m.receiveShadow=true; g.add(m); if(p.k==='carton') cartons.push(m); });
  const P={g,cartons,color, setColor(c){ P.color=c; }, setCount(k){ cartons.forEach((m,i)=>m.visible=i<k); } };
  P.setCount(n); return P;
}

/* ---------- racks (instanced) ---------- */
const slots=[], LEVELS=[.04,2.78,5.38];
(function rackFrames(){
  const up=M('#4A4542'), beam=M(C.red);
  for(let b=0;b<=8;b++){ const x=-42+b*4.4; for(const z of [-27.9,-30]) box(.14,7.8,.14,up,x,0,z); for(const y of [1.2,3.8,6.4]) box(.1,.08,2.1,up,x,y,-28.95,scene,false); }
  for(const y of [2.6,5.2]) for(const z of [-27.9,-30]) box(35.2,.18,.12,beam,-24.4,y,z);
  box(35.2,.12,.12,beam,-24.4,7.7,-27.9);
  for(let b=0;b<=4;b++){ const z=-24+b*4.4; for(const x of [-43.65,-45.6]) box(.14,7.8,.14,up,x,0,z); for(const y of [1.2,3.8,6.4]) box(2,.08,.1,up,-44.62,y,z,scene,false); }
  for(const y of [2.6,5.2]) for(const x of [-43.65,-45.6]) box(.12,.18,17.6,beam,x,y,-15.2);
  box(.12,.12,17.6,beam,-43.65,7.7,-15.2);
})();
for(let b=0;b<8;b++) for(let s=0;s<2;s++) LEVELS.forEach((y,L)=>slots.push({x:-42+b*4.4+1.1+s*2.2,z:-28.95,y,L,axis:'z',back:true}));
for(let b=0;b<4;b++) for(let s=0;s<2;s++) LEVELS.forEach((y,L)=>slots.push({x:-44.62,z:-24+b*4.4+1.1+s*2.2,y,L,axis:'x',back:false}));
const NS=slots.length;
const rackWood=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshLambertMaterial({color:0xffffff}),NS*4);
const rackCart=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshLambertMaterial({map:cartonTex}),NS*18);
[rackWood,rackCart].forEach(m=>{ m.castShadow=true; m.receiveShadow=true; scene.add(m); });
const dmy=new THREE.Object3D(), tc=new THREE.Color();
function setSlot(sl,filled,color){
  sl.filled=filled; if(color) sl.color=color; let wi=0, ci=0;
  PARTS.forEach(p=>{ const [sx,sy,sz]=sl.axis==='z'?[p.s[2],p.s[1],p.s[0]]:p.s; const [ox,oz]=sl.axis==='z'?[p.o[2],-p.o[0]]:[p.o[0],p.o[2]];
    dmy.position.set(sl.x+ox,sl.y+p.o[1]+sy/2,sl.z+oz); if(filled) dmy.scale.set(sx,sy,sz); else dmy.scale.set(1e-4,1e-4,1e-4); dmy.updateMatrix();
    if(p.k==='carton'){ const i=sl.idx*18+ci++; rackCart.setMatrixAt(i,dmy.matrix); rackCart.setColorAt(i,tc.set(p.chk?'#EDE3D6':'#FFFFFF')); }
    else { const i=sl.idx*4+wi++; rackWood.setMatrixAt(i,dmy.matrix); rackWood.setColorAt(i,tc.set(p.k==='deck'?C.wood:shade(C.wood,-.08))); } });
  rackCart.instanceMatrix.needsUpdate=true; rackWood.instanceMatrix.needsUpdate=true;
  if(rackCart.instanceColor) rackCart.instanceColor.needsUpdate=true; if(rackWood.instanceColor) rackWood.instanceColor.needsUpdate=true;
}
slots.forEach((sl,i)=>{ sl.idx=i; const fill=sl.L===0?.95:(sl.back?.62:.8); setSlot(sl,Math.random()<fill,pick(PRODUCTS)); });

// floor-stacked bulk storage in the hall
for(let i=0;i<5;i++) for(let j=0;j<3;j++){ const x=-33+i*3.6, z=-12+j*5; const c=pick(PRODUCTS);
  const p1=palletGroup(c,18); p1.g.position.set(x,.04,z); scene.add(p1.g);
  if((i+j)%2===0){ const p2=palletGroup(c,18); p2.g.position.set(x,1.17,z); scene.add(p2.g); } }
for(const [w,d,x,z] of [[19.6,.14,-25.8,-14.6],[19.6,.14,-25.8,1.6],[.14,16.2,-35.6,-6.5],[.14,16.2,-16,-6.5]]) box(w,.02,d,redLine,x,.04,z,scene,false);

/* ---------- 4 LineScan lines feeding the docks ---------- */
const LZ0=-12, LZ1=-.6, LLEN=LZ1-LZ0, LSCAN=6, BTOP=1.15, LSPEED=1.0, NBOX=3, SP=LLEN/NBOX, FEEDZ=-10.6, FEED_MAX=18;
const BOX_COL=[C.kraft,C.kraft,C.red,C.white,C.kraft,'#E3CDB0'];
function beltTex(){ const cv=document.createElement('canvas'); cv.width=8; cv.height=32; const g=cv.getContext('2d');
  g.fillStyle='#55504D'; g.fillRect(0,0,8,32); g.fillStyle='#3F3A38'; g.fillRect(0,0,8,4); g.fillRect(0,16,8,4);
  const t=new THREE.CanvasTexture(cv); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(1,LLEN/1.2); return t; }
const lines=DOCK_X.map((x,i)=>{
  const L={i,x,feed:[5,11,15,18][i],scanned:[312,298,341,333][i],flash:0,reserved:false};
  L.tex=beltTex();
  L.belt=box(1.5,.12,LLEN,new THREE.MeshLambertMaterial({map:L.tex}),x,BTOP-.12,LZ0+LLEN/2);
  for(const s of [-1,1]) box(.1,.32,LLEN,C.red,x+s*.82,BTOP-.18,LZ0+LLEN/2);
  for(let z=LZ0+.6;z<=LZ1;z+=3.4) for(const s of [-1,1]) box(.1,BTOP-.12,.1,'#4A4542',x+s*.6,0,z);
  box(1.9,1.3,.5,C.red,x,0,LZ0-.3);
  // scanner arch across the belt
  const sz=LZ0+LSCAN; for(const s of [-1,1]) box(.16,2.75,.16,C.char,x+s*1.08,0,sz);
  box(2.4,.38,.55,C.red,x,2.75,sz);
  L.light=box(2.1,.08,.56,new THREE.MeshBasicMaterial({color:'#7A0A1C'}),x,2.69,sz,scene,false);
  const sg=sign(textTex('LINE '+(i+1),{bg:'#FFFFFF',fg:C.red,w:256,h:96,size:62}),1.9,.7); sg.position.set(x,3.55,sz+.29);
  box(.5,.5,.08,C.dark,x+1.3,1.4,sz+.2,scene,false);
  // boxes
  L.boxes=[]; for(let k=0;k<NBOX;k++){ const m=new THREE.Mesh(new THREE.BoxGeometry(.58,.48,.72),cartonA); m.castShadow=true; m.receiveShadow=true; scene.add(m); L.boxes.push({m,u:k*SP+.4,on:true}); }
  // feed pallet at the start
  L.feedP=palletGroup(C.kraft,L.feed); L.feedP.g.position.set(x-2.9,.04,FEEDZ); L.feedP.g.rotation.y=FACE_PZ; scene.add(L.feedP.g);
  // workers: feeder, packer, QC
  L.workers=[[x-1.45,FEEDZ,0,{}],[x+1.7,-3.4,Math.PI,{tablet:true}]].map(([wx,wz,ry,o],k)=>{ const w=worker(o); w.g.position.set(wx,0,wz); w.g.rotation.y=ry; w.off=i*.9+k*1.4; w.tablet=!!o.tablet; return w; });
  return L;
});
function placeBox(b,L){ b.m.visible=b.on; if(!b.on) return; b.m.position.set(L.x,BTOP+.24,LZ0+b.u); const s=Math.min(1,b.u/.8,(LLEN-b.u)/.5+.15); b.m.scale.setScalar(Math.max(.01,s)); }
lines.forEach(L=>L.boxes.forEach(b=>placeBox(b,L)));
function dockReady(L){ return (L.i<3&&!!dockTrucks[L.i].info) || (seqT&&seqT.state==='กำลังโหลดสินค้า'&&dock4.open>.8); }

/* ---------- vehicles ---------- */
function wheel(r,w,x,z,p){ const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,w,16),M(C.dark)); m.rotation.x=Math.PI/2; m.position.set(x,r,z); m.castShadow=true; p.add(m);
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(r*.45,r*.45,w+.02,12),M('#BDB6B2')); hub.rotation.x=Math.PI/2; hub.position.set(x,r,z); p.add(hub); }
/* glossy materials so highlights slide across the cab while trucks move */
const PAINT=new THREE.MeshPhongMaterial({color:'#F5F4F2',specular:'#9a9a9a',shininess:70});
const PAINT_RED=new THREE.MeshPhongMaterial({color:C.red,specular:'#a05060',shininess:60});
const GLASS=new THREE.MeshPhongMaterial({color:'#24323C',specular:'#ffffff',shininess:120});
const CHROME=new THREE.MeshPhongMaterial({color:'#BFC3C6',specular:'#ffffff',shininess:100});
const LAMP=new THREE.MeshBasicMaterial({color:'#FFF6D6'}), TAIL=new THREE.MeshBasicMaterial({color:'#FF4A5C'});
// modern cab: front faces +x. x0 = rear of cab, len, w = width, h = height
function cab(t,x0,len,w,h,{fairing=true}={}){
  const xf=x0+len;
  box(len,h*.52,w,PAINT,x0+len/2,.62,0,t);                                   // lower body
  const up=box(len*.82,h*.42,w*.96,PAINT,x0+len*.41,.62+h*.52,0,t);          // upper body
  const ws=box(.08,h*.42,w*.9,GLASS,xf-len*.16,.62+h*.52,0,t,false); ws.rotation.z=.2; // raked windshield
  box(len*.5,h*.3,w*.98,GLASS,x0+len*.42,.62+h*.6,0,t,false);               // side windows
  box(len+.02,.16,w+.02,PAINT_RED,x0+len/2,.62+h*.42,0,t,false);            // red waist stripe
  box(.05,h*.26,w*.6,M('#1C1A19'),xf+.01,.72,0,t,false);                     // grille
  for(const k of [-.18,0,.18]) box(.06,.04,w*.58,CHROME,xf+.03,.72+h*.13+k*h*.6,0,t,false);
  for(const s of [-1,1]){ box(.06,.2,w*.18,LAMP,xf+.02,.95,s*w*.37,t,false);
    box(.1,.55,.06,M('#1C1A19'),xf-len*.2,.62+h*.6,s*(w/2+.32),t,false);    // mirror
    box(.35,.05,.05,M('#1C1A19'),xf-len*.2-.05,.62+h*.82,s*(w/2+.16),t,false);
    box(len*.3,.1,.32,M('#1C1A19'),xf-len*.55,.42,s*(w/2-.05),t,false); }    // step
  box(.22,.36,w+.1,M('#26221F'),xf+.08,.45,0,t);                            // bumper
  if(fairing){ const f=box(len*.6,.55,w*.92,PAINT,x0+len*.35,.62+h*.94,0,t); f.rotation.z=.18; box(len*.6+.02,.08,w*.93,PAINT_RED,x0+len*.35,.62+h*.94+.5,0,t,false).rotation.z=.18; }
}
function truck6(parent){
  const t=new THREE.Group();
  box(7.4,3.4,2.9,C.white,-1.3,1.25,0,t); box(7.44,.5,2.94,C.red,-1.3,2.45,0,t,false);
  const lt=textTex('BATA',{fg:C.red,size:100});
  for(const s of [1,-1]){ const p=sign(lt,3.6,.9,t); p.position.set(-1.3,3.5,1.47*s); if(s<0) p.rotation.y=Math.PI; }
  for(const s of [-1,1]) box(.06,.3,.2,TAIL,-5.02,1.5,s*1.2,t,false);
  box(10.4,.35,2.1,C.dark,.2,.72,0,t);
  cab(t,2.75,2.55,2.7,3.0);
  for(const z of [-1.2,1.2]) wheel(.55,.42,4.1,z,t);
  for(const z of [-.95,-1.38,.95,1.38]) wheel(.55,.4,-2.9,z,t);
  (parent||scene).add(t); return t;
}
function truck4(parent){
  const t=new THREE.Group();
  box(3.4,2.1,2.0,C.red,-3.3,1.0,0,t); box(3.44,.12,2.04,C.white,-3.3,2.95,0,t,false);
  const lt=textTex('BATA',{fg:'#FFFFFF',size:100});
  for(const s of [1,-1]){ const p=sign(lt,2.2,.55,t); p.position.set(-3.3,2.2,1.01*s); if(s<0) p.rotation.y=Math.PI; }
  for(const s of [-1,1]) box(.06,.25,.16,TAIL,-5.02,1.2,s*.8,t,false);
  box(5.9,.3,1.7,C.dark,-2.05,.55,0,t);
  cab(t,-1.55,2.4,1.9,1.95,{fairing:false});
  for(const [x,z] of [[-4.1,.85],[-4.1,-.85],[.05,.85],[.05,-.85]]) wheel(.42,.32,x,z,t);
  (parent||scene).add(t); return t;
}
function forklift(color,driverShirt){
  const g=new THREE.Group();
  box(2.3,1,1.7,color,-.1,.35,0,g); box(.85,1.5,1.72,C.char,-1.35,.3,0,g); box(1.2,.25,1.5,shade(color,-.08),.2,1.35,0,g);
  const wg=new THREE.CylinderGeometry(.42,.42,.32,14);
  for(const [x,z] of [[.75,.88],[.75,-.88],[-1,.88],[-1,-.88]]){ const w=new THREE.Mesh(wg,M(C.dark)); w.rotation.x=Math.PI/2; w.position.set(x,.42,z); w.castShadow=true; g.add(w); }
  for(const x of [.55,-.95]) for(const z of [-.78,.78]) box(.09,2.3,.09,C.char,x,1.35,z,g);
  box(1.75,.1,1.7,C.char,-.2,3.65,0,g);
  box(.62,.5,.75,C.dark,-.55,1.4,0,g); box(.14,.75,.75,C.dark,-.86,1.6,0,g);
  cyl(.2,.05,C.dark,.3,2.05,0,g);
  const driver=worker({shirt:driverShirt,parent:g,holdArms:1}); driver.g.position.set(-.5,.95,0); driver.legs.forEach(l=>l.rotation.z=1.45); driver.g.scale.setScalar(.95);
  for(const z of [-.48,.48]) box(.16,3.4,.16,C.char,1.32,.25,z,g);
  box(.16,.12,1.1,C.char,1.32,3.55,0,g);
  const inner=new THREE.Group(); g.add(inner); for(const z of [-.36,.36]) box(.12,3.4,.12,C.steel,1.44,.25,z,inner);
  const car=new THREE.Group(); g.add(car);
  box(.12,1,1.25,C.char,1.52,0,0,car); box(.06,.9,1.25,C.steel,1.56,1,0,car,false);
  for(const z of [-.38,.38]) box(2,.07,.2,'#4A4542',2.55,0,z,car);
  const load=palletGroup(C.kraft,18); load.g.position.set(2.55,.07,0); load.g.visible=false; car.add(load.g);
  scene.add(g); return {g,car,inner,load,driver};
}

/* ---------- sequencer ---------- */
class Seq{
  constructor(obj,steps,{speed=4,lift=null,turn=6}={}){ Object.assign(this,{obj,steps,speed,lift,turn}); this.i=-1; this.t=0; this.state=''; this.targetH=obj.rotation.y; this.moving=false; this.advance(); }
  advance(){ this.i=(this.i+1)%this.steps.length; const s=this.steps[this.i]; this.t=0;
    if(s.state) this.state=s.state;
    if(s.to) s._to=typeof s.to==='function'?s.to(this):s.to;
    if(s.lift!=null) s._lift=typeof s.lift==='function'?s.lift(this):s.lift;
    if(s.face!=null) this.targetH=typeof s.face==='function'?s.face(this):s.face;
    if(s.do) s.do(this); }
  update(dt){
    this.moving=false; const s=this.steps[this.i]; let done=false;
    if(s.to){ const p=this.obj.position, [tx,tz]=s._to, dx=tx-p.x, dz=tz-p.z, d=Math.hypot(dx,dz), st=this.speed*(s.slow||1)*dt;
      if(d<=st){ p.x=tx; p.z=tz; done=true; } else { p.x+=dx/d*st; p.z+=dz/d*st; this.targetH=Math.atan2(-dz,dx)+(s.rev?Math.PI:0); this.moving=true; } }
    else if(s.wait!=null){ this.t+=dt; done=this.t>=s.wait; }
    else if(s.lift!=null){ const c=this.lift.position, r=1.25*dt, d=s._lift-c.y; if(Math.abs(d)<=r){ c.y=s._lift; done=true; } else c.y+=Math.sign(d)*r; }
    else if(s.until){ this.t+=dt; done=!!s.until(this); }
    else if(s.face!=null){ done=Math.abs(angDiff(this.obj.rotation.y,this.targetH))<.03; }
    else done=true;
    this.obj.rotation.y=lerpAngle(this.obj.rotation.y,this.targetH,1-Math.exp(-dt*this.turn));
    if(done) this.advance();
  }
}
const F=2.55, FACE={px:0,nz:Math.PI/2,pz:-Math.PI/2,nx:Math.PI};
const stats={scan:1284,rack:46,loaded:2846,real:{}};
let simT=0;

/* inbound pallets (receiving) */
const inbound=[-43,-40,-37].map(x=>{ const p=palletGroup(pick(PRODUCTS),18); p.g.position.set(x,.04,9); p.g.rotation.y=FACE_PZ; scene.add(p.g); return {x,z:9,p,full:true,refill:0}; });
/* dispatch pallets (picked from racks, ready for the lines) */
const dispatch=[-12,-6].map(z=>{ const p=palletGroup(C.kraft,18); p.g.position.set(-9,.04,z); scene.add(p.g); return {x:-9,z,p,full:true,refill:0}; });

/* FL-01: receiving -> racks */
const fa=forklift('#F2B705','#1F2A44'); fa.g.position.set(-40,0,5); fa.g.rotation.y=FACE.px;
const A={};
function chooseRack(){
  let c=slots.filter(s=>s.back&&s.L>0&&!s.filled);
  if(c.length<4){ const f=slots.filter(s=>s.back&&s.L>0&&s.filled); for(let k=0;k<7&&f.length;k++){ setSlot(f.splice(Math.floor(Math.random()*f.length),1)[0],false); } c=slots.filter(s=>s.back&&s.L>0&&!s.filled); }
  return pick(c);
}
const seqA=new Seq(fa.g,[
  {until:()=>inbound.some(s=>s.full),state:'รอพาเลทรับเข้า'},
  {do:()=>{ A.inb=inbound.filter(s=>s.full).sort((a,b)=>Math.abs(a.x+40)-Math.abs(b.x+40))[0]; }},
  {to:()=>[A.inb.x,5],state:'ไปรับพาเลทรับเข้า'},
  {face:FACE.pz},
  {to:()=>[A.inb.x,A.inb.z-F],slow:.45},
  {lift:.3,do:()=>{ A.inb.full=false; A.inb.p.g.visible=false; A.inb.refill=simT+9; fa.load.setColor(A.inb.p.color); fa.load.g.visible=true; }},
  {to:()=>[A.inb.x,5],rev:true,slow:.55},
  {to:[-40,5]},
  {to:[-40,-21],state:'นำพาเลทไปจัดเก็บ'},
  {do:()=>{ A.slot=chooseRack(); }},
  {to:()=>[A.slot.x,-21]},
  {face:FACE.nz},
  {lift:()=>A.slot.y+.09,state:'ยกพาเลทขึ้นชั้นวาง'},
  {to:()=>[A.slot.x,A.slot.z+F],slow:.32},
  {lift:()=>A.slot.y-.09},
  {do:()=>{ fa.load.g.visible=false; setSlot(A.slot,true,fa.load.color); (stats.real.rack||stats.rack++); }},
  {to:()=>[A.slot.x,-21],rev:true,slow:.45,state:'ถอยออกจากชั้นวาง'},
  {lift:0},
  {to:[-40,-21],state:'กลับไปจุดรับเข้า'},
  {to:[-40,5]},
],{speed:4.4,lift:fa.car});

/* staging area (ลานพัก) inside the dock building */
const staging=STAGE_X.map((x,i)=>{ const p=palletGroup(C.kraft,18); p.g.position.set(x,.04,-28.7); p.g.rotation.y=Math.PI/2; p.g.visible=i<4; scene.add(p.g); return {x,z:-28.7,p,full:i<4,res:false}; });

/* FL-02: dispatch (hall) -> staging */
const fb=forklift('#F2B705','#1F2A44'); fb.g.position.set(-4.5,0,-2); fb.g.rotation.y=FACE.nz;
const Bq={};
const seqB=new Seq(fb.g,[
  {until:()=>dispatch.some(d=>d.full)&&staging.some(s=>!s.full&&!s.res),state:'รอที่ว่างในลานพัก'},
  {do:()=>{ Bq.s=staging.filter(s=>!s.full&&!s.res).sort((a,b)=>a.x-b.x)[0]; Bq.s.res=true; Bq.d=dispatch.find(d=>d.full); }},
  {to:()=>[-4.5,Bq.d.z],state:'ไปรับพาเลทที่จุดจัดเตรียม'},
  {face:FACE.nx},
  {to:()=>[Bq.d.x+F,Bq.d.z],slow:.45},
  {lift:.3,do:()=>{ Bq.d.full=false; Bq.d.p.g.visible=false; Bq.d.refill=simT+6; fb.load.setColor(Bq.d.p.color); fb.load.g.visible=true; }},
  {to:()=>[-4.5,Bq.d.z],rev:true,slow:.55},
  {to:[-4.5,-21.6],state:'นำพาเลทไปวางที่ลานพัก'},
  {to:()=>[Bq.s.x,-21.6]},
  {face:FACE.nz},
  {to:()=>[Bq.s.x,Bq.s.z+F],slow:.4},
  {lift:0},
  {do:()=>{ fb.load.g.visible=false; Bq.s.p.setColor(fb.load.color); Bq.s.p.g.visible=true; Bq.s.full=true; Bq.s.res=false; }},
  {to:()=>[Bq.s.x,-21.6],rev:true,slow:.5,state:'กลับจุดจัดเตรียม'},
  {to:[-4.5,-21.6]},
  {to:[-4.5,-2]},
],{speed:6,lift:fb.car});

/* FL-03: staging -> line feed */
const fc=forklift('#F2B705','#1F2A44'); fc.g.position.set(34,0,-17.6); fc.g.rotation.y=FACE.nx;
const Cq={};
const seqC=new Seq(fc.g,[
  {until:()=>staging.some(s=>s.full&&!s.res)&&lines.some(L=>L.feed<=5&&!L.reserved),state:'รอคำสั่งเติมสินค้าเข้าไลน์'},
  {do:()=>{ Cq.L=lines.filter(L=>!L.reserved).sort((a,b)=>a.feed-b.feed)[0]; Cq.L.reserved=true; Cq.s=staging.filter(s=>s.full&&!s.res).sort((a,b)=>Math.abs(a.x-Cq.L.x)-Math.abs(b.x-Cq.L.x))[0]; Cq.s.res=true; }},
  {to:()=>[Cq.s.x,-17.6],state:'ไปตักพาเลทที่ลานพัก'},
  {face:FACE.nz},
  {to:()=>[Cq.s.x,Cq.s.z+F],slow:.4},
  {lift:.3,do:()=>{ Cq.s.full=false; Cq.s.res=false; Cq.s.p.g.visible=false; fc.load.setColor(Cq.s.p.color); fc.load.g.visible=true; }},
  {to:()=>[Cq.s.x,-17.6],rev:true,slow:.5},
  {to:()=>[Cq.L.x-2.9,-17.6],state:'นำพาเลทไปป้อน LINE'},
  {face:FACE.pz},
  {to:()=>[Cq.L.x-2.9,FEEDZ-F],slow:.45},
  {lift:0},
  {do:()=>{ fc.load.g.visible=false; const L=Cq.L; L.feed=FEED_MAX; L.feedP.setColor(fc.load.color); L.feedP.setCount(FEED_MAX); L.reserved=false; }},
  {to:()=>[Cq.L.x-2.9,-17.6],rev:true,slow:.5,state:'กลับจุดพักรถ'},
  {to:[34,-17.6]},
],{speed:5.5,lift:fc.car});

/* static trucks at docks 1-3 */
const dockTrucks=[0,1,2].map(i=>{ const x=DOCK_X[i], big=truck6(), small=truck4(); [big,small].forEach(t=>{ t.position.set(x,0,6.4); t.rotation.y=FACE.pz; });
  const d={i,big,small,info:[{id:'TRK-2104',dest:'สาขา 51407',doc:'01286_51407_1026_TF',type:'6w'},{id:'VAN-0409',dest:'สาขา 24133',doc:'01601_24133_1026_TF',type:'4w'},{id:'TRK-2118',dest:'สาขา 51426',doc:'01580_51426_1026_TF',type:'6w'}][i]};
  d.apply=()=>{ const has=!!d.info; big.visible=has&&d.info.type!=='4w'; small.visible=has&&d.info.type==='4w'; docks[i].target=has?1:0; };
  d.apply(); return d; });
let dock4Info=null;

/* cycling truck at dock 4: alternates 6-wheel and 4-wheel */
const yt=new THREE.Group(); scene.add(yt); yt.position.set(95,0,46); yt.rotation.y=FACE.nx;
const ytBig=truck6(yt), ytSmall=truck4(yt); ytSmall.visible=false; let ytIsBig=true;
const capOf=()=>ytIsBig?12:8;
var seqT=new Seq(yt,[
  {to:[48,46],state:'กำลังเข้าลาน'},
  {to:[42,31]},
  {to:[24,27],slow:.75},
  {wait:.6},
  {to:[29,18],rev:true,slow:.32,state:'ถอยเทียบ Dock 4'},
  {to:[30,11],rev:true,slow:.3},
  {to:[30,6.4],rev:true,slow:.25},
  {wait:1.4,do:()=>{ dock4.target=1; dock4.load=0; },state:'เปิดประตูท่า'},
  {until:()=>dock4.load>=capOf(),state:'กำลังโหลดสินค้า'},
  {wait:1.6,do:()=>{ dock4.target=0; },state:'ปิดประตูท่า'},
  {to:[30,24],slow:.55,state:'ออกจากท่า'},
  {to:[25,40]},
  {to:[18,46]},
  {to:[-100,46],state:'ออกไปส่งสาขา'},
  {do:s=>{ s.obj.position.set(100,0,46); s.obj.rotation.y=FACE.nx; s.targetH=FACE.nx; ytIsBig=!ytIsBig; ytBig.visible=ytIsBig; ytSmall.visible=!ytIsBig; ytTag.el.textContent=ytIsBig?'TRK-2127':'VAN-0412'; },state:'รอรอบถัดไป'},
  {wait:3},
],{speed:9,turn:3.2});

/* parked trucks waiting in front of the hall */
const parked=[[-36,truck4],[-30,truck4],[-22,truck6]].map(([x,f])=>{ const t=f(); t.position.set(x,0,25); t.rotation.y=FACE.pz; return t; });
for(const x of [-39,-33,-27,-17.5]) box(.2,.02,11,dashM,x,.04,24,scene,false);

/* checker walking between dock 1 and 2 trucks; marshal at dock 4 */
const tw=worker({shirt:C.white,tablet:true,vest:true}); tw.g.position.set(10,0,12);
const seqW=new Seq(tw.g,[{wait:2.5,state:'ตรวจสินค้าก่อนออก'},{to:[10,3.2]},{wait:3},{to:[10,12]}],{speed:1.6,turn:5});
const mw=worker({vest:true}); mw.g.position.set(35.6,0,11); mw.g.rotation.y=FACE.nx;

/* parked cars */
[[44,-26,'#F2F0EE'],[44,-21,'#9AA3A8'],[44,-16,C.red],[44,-11,C.char],[44,-6,'#F2F0EE']].forEach(([x,z,c])=>{
  const g=new THREE.Group(); g.position.set(x,0,z); scene.add(g);
  box(3.4,.8,1.7,c,0,.3,0,g); box(1.9,.65,1.55,c,-.2,1.1,0,g); box(1.95,.45,1.57,C.glass,-.2,1.15,0,g,false);
  for(const [wx,wz] of [[1.1,.8],[1.1,-.8],[-1.1,.8],[-1.1,-.8]]){ const w=new THREE.Mesh(new THREE.CylinderGeometry(.32,.32,.22,12),M(C.dark)); w.rotation.x=Math.PI/2; w.position.set(wx,.32,wz); g.add(w); }
});
for(let z=-28;z<=-3;z+=5) box(.16,.02,4.6,dashM,44,.04,z-.5-2,scene,false);

/* trees, planters, bollards */
const crownG=new THREE.IcosahedronGeometry(1,1);
function tree(x,z,s=1){ cyl(.22*s,1.6*s,C.trunk,x,0,z);
  [[0,2.6,0,1.25],[.6,2.2,.4,.9],[-.5,2.3,-.3,.95]].forEach(([dx,dy,dz,r],i)=>{ const m=new THREE.Mesh(crownG,new THREE.MeshLambertMaterial({color:i?C.tree2:C.tree,flatShading:true})); m.position.set(x+dx*s,dy*s,z+dz*s); m.scale.setScalar(r*s); m.castShadow=true; scene.add(m); }); }
function planter(x0,z0,x1,z1){ box(x1-x0,.5,z1-z0,'#DAD5D1',(x0+x1)/2,0,(z0+z1)/2); box(x1-x0-.6,.12,z1-z0-.6,'#8DBA85',(x0+x1)/2,.5,(z0+z1)/2,scene,false);
  for(let x=x0+1.2;x<x1-.6;x+=1.8){ const m=new THREE.Mesh(crownG,new THREE.MeshLambertMaterial({color:C.tree2,flatShading:true})); m.position.set(x,.95,z0+.9); m.scale.set(.85,.6,.75); m.castShadow=true; scene.add(m); } }
planter(46,6,54,20); tree(48.5,13,1.1); tree(52,9,.9); tree(51.5,17,1);
planter(-2,36,10,41); tree(1,38.5,.9); tree(7,38.5,1);
for(let x=-90;x<=90;x+=10) tree(x+((x*7)%4),54,.95+((x*13)%5)/20);
for(let z=24;z<=40;z+=8) tree(56,z,1);

/* ---------- labels ---------- */
const labels=[];
function tag(){ return {el:{}}; } // labels removed by request
const V=(x,y,z)=>{ const v=new THREE.Vector3(x,y,z); return ()=>v; };
const follow=(o,y)=>{ const v=new THREE.Vector3(); return ()=>v.set(o.position.x,y,o.position.z); };
tag('FL-01',follow(fa.g,4.5)); tag('FL-02',follow(fb.g,4.5));
const ytTag=tag('TRK-2127',follow(yt,6.2),'hot');
tag('โซน LineScan',V(18,5.4,-12),'hot th'); tag('ชั้นวาง โซน A',V(-24,8.6,-29),'th'); tag('จุดรับเข้า',V(-40,2.8,9),'th');
tag('จุดจัดเตรียม',V(-9,2.6,-9),'th'); tag('พื้นที่วางพาเลท',V(-26,3.6,-6),'th'); tag('ลานจอดรอคิว',V(-30,4.6,25),'th');

/* ---------- picking & info card ---------- */
const pickables=[]; const INFO={};
function reg(id,obj,fn){ INFO[id]=fn; obj.traverse(o=>{ if(o.isMesh){ o.userData.pid=id; pickables.push(o); } }); }
reg('fa',fa.g,()=>({kind:'โฟล์คลิฟต์จัดเก็บ',title:'FL-01',st:[seqA.state,'ok'],rows:[['ผู้ขับ','กิตติ พ.'],['งาน','รับเข้า → ชั้นวาง โซน A'],['แบตเตอรี่','76%']]}));
reg('fb',fb.g,()=>({kind:'โฟล์คลิฟต์ขนย้าย',title:'FL-02',st:[seqB.state,'ok'],rows:[['ผู้ขับ','ธนา ว.'],['งาน','จุดจัดเตรียม → ลานพัก'],['พาเลทในลานพัก',staging.filter(s=>s.full).length+' / '+staging.length]]}));
reg('fc',fc.g,()=>({kind:'โฟล์คลิฟต์ป้อนไลน์',title:'FL-03',st:[seqC.state+(Cq.L&&Cq.L.reserved&&/LINE/.test(seqC.state)?' '+(Cq.L.i+1):''),'ok'],rows:[['ผู้ขับ','อนันต์ ส.'],['งาน','ลานพัก → LineScan'],['แบตเตอรี่','81%']]}));
reg('yt',yt,()=>{ const pct=seqT.state==='กำลังโหลดสินค้า'?Math.min(100,Math.round(dock4.load/capOf()*100)):null; return {kind:(ytIsBig?'รถ 6 ล้อ':'รถกระบะ 4 ล้อ ตู้ทึบ')+' · Dock 4',title:dock4Info?dock4Info.id:(ytIsBig?'TRK-2127':'VAN-0412'),st:[seqT.state+(pct!=null?` ${pct}%`:''),pct!=null?'bad':'warn'],pct,rows:[['รับกล่องจาก','LINE 4'],['เอกสาร',dock4Info?dock4Info.doc:(ytIsBig?'01580_51425_1026_TF':'01612_24100_1026_TF')],['ปลายทาง',dock4Info?dock4Info.dest:(ytIsBig?'สาขา 51425':'สาขา 24100')]]}; });
dockTrucks.forEach((d,i)=>{ const f=()=>{ const n=d.info||{}; const pct=n.loadPct!=null?Math.round(n.loadPct):Math.round(docks[i].load/40*100); return {kind:(n.type==='4w'?'รถกระบะ 4 ล้อ ตู้ทึบ':'รถ 6 ล้อ')+' · Dock '+(i+1),title:n.id||'-',st:[n.status||('กำลังโหลด '+pct+'%'),'bad'],pct,rows:[['รับกล่องจาก','LINE '+(i+1)],['เอกสาร',n.doc||'-'],['ปลายทาง',n.dest||'-']]}; };
  reg('dt'+i,d.big,f); reg('dt'+i,d.small,f); });
parked.forEach((t,i)=>reg('pk'+i,t,()=>({kind:i<2?'รถกระบะ 4 ล้อ ตู้ทึบ':'รถ 6 ล้อ',title:['VAN-0415','VAN-0418','TRK-2139'][i],st:['จอดรอเรียกเข้าท่า','warn'],rows:[['คิวถัดไป','Dock '+[4,4,1][i]],['ปลายทาง',['สาขา 24133','สาขา 51288','สาขา 51426'][i]]]})));
lines.forEach(L=>{ const f=()=>{ const ready=dockReady(L), st=L.feed<=0?['รอพาเลทป้อนไลน์','warn']:(!ready&&L.stalled?['รอรถเข้า Dock '+(L.i+1),'warn']:['กำลังสแกน','ok']);
    return {kind:'LineScan → Dock '+(L.i+1),title:'LINE '+(L.i+1),st,pct:Math.round(L.feed/FEED_MAX*100),rows:[['สแกนวันนี้',L.scanned.toLocaleString('en-US')+' กล่อง'],['กล่องบนพาเลทป้อน',L.feed+' / '+FEED_MAX],['พนักงานประจำไลน์','3 คน']]}; };
  reg('line'+L.i,L.belt,f); L.feedP.g.traverse(o=>{ if(o.isMesh){ o.userData.pid='line'+L.i; pickables.push(o); } }); });
INFO.rack=()=>{ const b=slots.filter(s=>s.back), f=b.filter(s=>s.filled).length; return {kind:'ชั้นวางสินค้า',title:'โซน A',st:['พื้นที่ใช้ไป '+Math.round(f/b.length*100)+'%','warn'],pct:Math.round(f/b.length*100),rows:[['ตำแหน่ง',f+' / '+b.length+' ช่อง'],['เข้าชั้นวางวันนี้',stats.rack+' พาเลท']]}; };
[rackCart,rackWood].forEach(m=>{ m.userData.pid='rack'; pickables.push(m); });

const infoEl=$('#bw3d-info'); let infoId=null;
function renderInfo(){ if(!infoId||!INFO[infoId]) return; const d=INFO[infoId]();
  $('#bw3d-iKind').textContent=d.kind; $('#bw3d-iTitle').textContent=d.title;
  $('#bw3d-iBody').innerHTML=`<span class="chip ${d.st[1]}">${d.st[0]}</span>`+(d.pct!=null?`<div class="meter"><span style="width:${d.pct}%"></span></div>`:'')+`<dl>${d.rows.map(r=>`<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl>`; }
function openInfo(id){ infoId=id; infoEl.hidden=!id; renderInfo(); }
$('#bw3d-iClose').onclick=()=>openInfo(null);
const ray=new THREE.Raycaster(), ptr=new THREE.Vector2(); let down=null;
const hit=ev=>{ const r=canvas.getBoundingClientRect(); ptr.set(((ev.clientX-r.left)/r.width)*2-1,-((ev.clientY-r.top)/r.height)*2+1); ray.setFromCamera(ptr,camera); const h=ray.intersectObjects(pickables,false).find(h=>{ let o=h.object; while(o){ if(!o.visible) return false; o=o.parent; } return true; }); return h?h.object.userData.pid:null; };
canvas.addEventListener('pointerdown',e=>{ down=[e.clientX,e.clientY]; });
canvas.addEventListener('pointerup',e=>{ if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<5) openInfo(hit(e)); down=null; });
let ht=0; canvas.addEventListener('pointermove',e=>{ if(e.buttons) return; const t=performance.now(); if(t-ht<90) return; ht=t; canvas.style.cursor=hit(e)?'pointer':''; });

/* ---------- controls ---------- */
let playing=true;
$('#bw3d-bPlay').onclick=()=>{ playing=!playing; $('#bw3d-bPlay').setAttribute('aria-pressed',String(!playing)); $('#bw3d-tPlay').textContent=playing?'หยุดชั่วคราว':'เล่นต่อ';
  $('#bw3d-iPlay').innerHTML=playing?'<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>':'<path d="M7 5l12 7-12 7z"/>'; };
$('#bw3d-bOrbit').onclick=()=>{ controls.autoRotate=!controls.autoRotate; $('#bw3d-bOrbit').setAttribute('aria-pressed',String(controls.autoRotate)); };

$('#bw3d-bHome').onclick=()=>{ controls.target.copy(HOME_T); camera.position.copy(HOME_T).add(HOME_OFF); camera.zoom=1; camera.updateProjectionMatrix(); };

/* ---------- stats ---------- */
const fmt=n=>n.toLocaleString('en-US');
function renderStats(){
  if(stats.hud){ renderInfo(); return; }
  $('#bw3d-sScan').textContent=fmt(stats.scan); $('#bw3d-sRack').textContent=fmt(stats.rack); $('#bw3d-sLoaded').textContent=fmt(stats.loaded);
  const docked=dockTrucks.filter(d=>d.info).length+(['เปิดประตูท่า','กำลังโหลดสินค้า','ปิดประตูท่า'].includes(seqT.state)||/ถอย/.test(seqT.state)?1:0);
  $('#bw3d-sDock').innerHTML=docked+'<small>/ 4 ท่า</small>';
  renderInfo();
}
const statsTimer=setInterval(renderStats,350);

/* ---------- resize ---------- */
let W=1,H=1;
function resize(){ const r=stage.getBoundingClientRect(); W=Math.max(1,r.width); H=Math.max(1,r.height); renderer.setSize(W,H,false);
  const aspect=W/H, view=Math.max(52,82/aspect);
  camera.left=-view*aspect/2; camera.right=view*aspect/2; camera.top=view/2; camera.bottom=-view/2; camera.updateProjectionMatrix(); if(fixedFit) fitFrame(); }
let fixedFit=false;
function fitFrame(){
  camera.lookAt(controls.target); camera.updateMatrixWorld(); const inv=camera.matrixWorldInverse, v=new THREE.Vector3();
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  for(const x of FIT.x) for(const y of FIT.y) for(const z of FIT.z){ v.set(x,y,z).applyMatrix4(inv); x0=Math.min(x0,v.x); x1=Math.max(x1,v.x); y0=Math.min(y0,v.y); y1=Math.max(y1,v.y); }
  const pad=Math.min(.4,(FIT.padTop||0)/H), aspect=W/(H*(1-pad)); let hw=(x1-x0)/2*1.02, hh=(y1-y0)/2*1.03;
  if(hw/hh>aspect) hh=hw/aspect; else hw=hh*aspect;
  const full=hh/(1-pad); hw=full*W/H;
  const cx=(x0+x1)/2;
  // content occupies the lower (1-pad) part of the frame
  const top=(y0+y1)/2+hh+full*2*pad, bottom=(y0+y1)/2-hh;
  camera.left=cx-hw; camera.right=cx+hw; camera.top=top; camera.bottom=bottom; camera.updateProjectionMatrix();
}
let FIT={x:[-48,50],y:[0,11],z:[-33,34],padTop:0};
const ro=new ResizeObserver(resize); ro.observe(stage); resize();

/* ---------- loop ---------- */
const clock=new THREE.Clock(); const pv=new THREE.Vector3();
let introZ=reduceMotion?1:0; if(!reduceMotion){ camera.zoom=.78; camera.updateProjectionMatrix(); }
let alive=true, suspended=false;
function frame(){
  if(!alive) return; requestAnimationFrame(frame); if(suspended){ clock.getDelta(); return; }
  const raw=Math.min(clock.getDelta(),.05);
  const dt=playing?raw*(reduceMotion?.5:1):0; simT+=dt; const t=simT;
  if(introZ<1){ introZ=Math.min(1,clock.elapsedTime/1.6); camera.zoom=.78+.22*(1-Math.pow(1-introZ,3)); camera.updateProjectionMatrix(); }
  if(dt>0){
    for(const L of lines){
      const ready=dockReady(L), act=L.boxes.filter(b=>b.on);
      const front=act.reduce((m,b)=>Math.max(m,b.u),-1);
      L.stalled=!ready&&front>=LLEN-.5;
      const moving=!L.stalled&&(act.length>0);
      if(moving){ L.tex.offset.y+=LSPEED*dt/1.2;
        for(const b of act){ const prev=b.u; b.u+=LSPEED*dt;
          if(prev<LSCAN&&b.u>=LSCAN){ (stats.real.scan||stats.scan++); (stats.real.lines||L.scanned++); L.flash=1; }
          if(b.u>=LLEN){ b.on=false; (stats.real.loaded||stats.loaded++); docks[L.i].load++; if(L.i<3&&docks[L.i].load>=40) docks[L.i].load=0; } } }
      // feed a new box from the pallet when there is space at the start
      const minU=L.boxes.filter(b=>b.on).reduce((m,b)=>Math.min(m,b.u),99);
      const idle=L.boxes.find(b=>!b.on);
      if(idle&&L.feed>0&&minU>=SP&&!L.stalled){ idle.on=true; idle.u=0; idle.m.material=cartonA; L.feed--; L.feedP.setCount(L.feed); }
      L.boxes.forEach(b=>placeBox(b,L));
      L.flash=Math.max(0,L.flash-dt*3); L.light.material.color.set(L.flash>0?'#FF5A6E':'#7A0A1C');
      const work=moving||(idle&&L.feed>0);
      L.workers.forEach(w=>{ if(w.tablet){ w.arms[0].rotation.z=.25+Math.sin(t*1.2+w.off)*.05; return; }
        const a=work?.85+Math.sin(t*3.4+w.off)*.38:.2, b2=work?.85+Math.sin(t*3.4+w.off+1.6)*.38:.2;
        w.arms[0].rotation.z+=(a-w.arms[0].rotation.z)*Math.min(1,dt*8); w.arms[1].rotation.z+=(b2-w.arms[1].rotation.z)*Math.min(1,dt*8); });
    }
    inbound.concat(dispatch).forEach(s=>{ if(!s.full&&s.refill&&simT>s.refill){ s.full=true; s.refill=0; s.p.setColor(pick(PRODUCTS)); s.p.g.visible=true; } });
    seqA.update(dt); seqB.update(dt); seqC.update(dt); seqT.update(dt); seqW.update(dt);
    [fa,fb,fc].forEach(f=>{ f.inner.position.y=Math.max(0,f.car.position.y-2); f.driver.arms.forEach((a,i)=>a.rotation.z=1+Math.sin(t*2+i)*.06); });
    tw.walk(dt,seqW.moving,.9); if(!seqW.moving) tw.arms[1].rotation.z=1.15+Math.sin(t*1.5)*.06;
    const reversing=/ถอย/.test(seqT.state);
    mw.arms.forEach((a,i)=>{ const s=a.position.z>0?1:-1; const target=reversing?-s*(2.45+Math.sin(t*7+i*.8)*.35):0; a.rotation.x+=(target-a.rotation.x)*Math.min(1,dt*6); });
    docks.forEach(d=>updateDock(d,dt));
  }
  controls.update(); renderer.render(scene,camera);
  if(!labelsEl.hidden) for(const l of labels){ pv.copy(l.getPos()).project(camera); const x=(pv.x+1)/2*W, y=(1-pv.y)/2*H; const on=x>-60&&x<W+60&&y>-20&&y<H+40;
    l.el.style.display=on?'':'none'; if(on) l.el.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; }
}
renderStats(); frame();

/* ---------- public API ---------- */
const nowHM=()=>new Date().toLocaleTimeString('th-TH',{hour:'2-digit',minute:'2-digit',hour12:false});
const mapTruck=k=>k?{id:k.plate||k.id||'-',dest:k.branch!=null?('สาขา '+k.branch):(k.dest||'-'),doc:k.doc||'-',type:(k.truckType==='4w'||k.truckType==='4')?'4w':'6w',loadPct:k.loadPct,status:k.status}:null;
function setData(d){
  if(!d) return;
  if(d.siteName) $('.ttl').textContent=d.siteName;
  $('.bw3d-src').textContent='ข้อมูลจากระบบ · อัปเดต '+(d.updatedAt||nowHM());
  if(d.scannedToday!=null){ stats.scan=+d.scannedToday; stats.real.scan=true; }
  if(d.loadedToday!=null){ stats.loaded=+d.loadedToday; stats.real.loaded=true; }
  if(d.rackedToday!=null){ stats.rack=+d.rackedToday; stats.real.rack=true; }
  if(Array.isArray(d.lines)){ d.lines.forEach(l=>{ const L=lines[(+l.line||0)-1]; if(L&&l.scanned!=null) L.scanned=+l.scanned; }); stats.real.lines=true; }
  if(Array.isArray(d.docks)){
    for(let i=0;i<3;i++){ dockTrucks[i].info=mapTruck(d.docks.find(k=>+k.dock===i+1)); dockTrucks[i].apply(); }
    dock4Info=mapTruck(d.docks.find(k=>+k.dock===4));
  } else if(Array.isArray(d.recentDocs)&&d.recentDocs.length){
    const out=d.recentDocs.filter(r=>!r.type||/จ่าย|dispatch/i.test(r.type));
    for(let i=0;i<3;i++){ const r=out[i]; if(r){ dockTrucks[i].info=Object.assign({},dockTrucks[i].info||{id:'-',type:'6w'},{doc:r.doc,dest:'สาขา '+r.branch}); dockTrucks[i].apply(); } }
    const r4=out[3]; if(r4) dock4Info={id:'-',doc:r4.doc,dest:'สาขา '+r4.branch};
  }
  if(Array.isArray(d.hud)&&d.hud.length){ stats.hud=d.hud;
    const esc=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    $('.stats').innerHTML=d.hud.slice(0,4).map(h=>`<div class="stat"><div class="lab">${esc(h.label)}</div><div class="val num">${h.dot?'<i class="bw3d-dot"></i>':''}${esc(typeof h.value==='number'?fmt(h.value):h.value)}${h.unit?`<small>${esc(h.unit)}</small>`:''}</div></div>`).join(''); }
  renderStats();
}
if(opts.data) setData(opts.data);
if(opts.showSource===false){ const sub=$('.sub'); if(sub) sub.hidden=true; }
let homeT=null, homeP=null;
if(opts.hideOverlay){ ['.brand-card','.stats','.controls'].forEach(q=>{ const e=$(q); if(e) e.hidden=true; }); }
if(opts.noDetails){ pickables.length=0; openInfo(null); }
if(opts.fixedView){ const fv=opts.fixedView===true?{}:opts.fixedView;
  controls.enableRotate=false; controls.enableZoom=!!fv.zoom; controls.enablePan=!!fv.zoom; controls.autoRotate=false;
  if(!fv.zoom){ controls.enabled=false; canvas.style.touchAction='pan-y'; } /* LOCKED-VIEW */
  if(fv.zoom){ controls.screenSpacePanning=true; controls.mouseButtons={LEFT:THREE.MOUSE.PAN,MIDDLE:THREE.MOUSE.DOLLY,RIGHT:THREE.MOUSE.PAN}; controls.touches={ONE:THREE.TOUCH.PAN,TWO:THREE.TOUCH.DOLLY_PAN}; }
  const c=$('.controls'); if(c) c.hidden=true; root.classList.add('bw3d-fixed');
  controls.target.set(...(fv.target||[0,0,0])); camera.position.copy(controls.target).add(new THREE.Vector3(...(fv.offset||[56,47,83])));
  if(fv.fit) FIT=Object.assign({},FIT,fv.fit);
  fixedFit=true; resize(); homeT=controls.target.clone(); homeP=camera.position.clone(); }
return {
  setData,
  pause(){ playing=false; }, play(){ playing=true; },
  suspend(on){ suspended=!!on; if(!on) resize(); },
  zoomBy(f){ camera.zoom=Math.min(controls.maxZoom,Math.max(controls.minZoom,camera.zoom*f)); camera.updateProjectionMatrix(); },
  resetZoom(){ if(homeT){ controls.target.copy(homeT); camera.position.copy(homeP); } camera.zoom=1; camera.updateProjectionMatrix(); },
  destroy(){ alive=false; clearInterval(statsTimer); ro.disconnect(); controls.dispose(); renderer.dispose(); root.remove(); }
};
}
// waits until the container is actually visible (e.g. after login) before building the scene
export function mountWarehouse3D(container, opts = {}) {
  const visible=()=>container.clientWidth>0&&container.clientHeight>0;
  if(visible()) return mountNow(container,opts);
  let api=null, pending=opts.data||null, susp=false, dead=false;
  const ro=new ResizeObserver(()=>{ if(dead||api||!visible()) return; ro.disconnect(); api=mountNow(container,Object.assign({},opts,{data:pending})); if(susp) api.suspend(true); });
  ro.observe(container);
  return {
    setData(d){ pending=d; if(api) api.setData(d); },
    pause(){ if(api) api.pause(); }, play(){ if(api) api.play(); },
    suspend(on){ susp=!!on; if(api) api.suspend(on); },
    zoomBy(f){ if(api) api.zoomBy(f); }, resetZoom(){ if(api) api.resetZoom(); },
    destroy(){ dead=true; ro.disconnect(); if(api) api.destroy(); }
  };
}
export default mountWarehouse3D;
