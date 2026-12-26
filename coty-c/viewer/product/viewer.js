/* parity_viewer45 사본: Mia v14(Parity_Coty_Experience_20261219_v1/product/viewer.js) 기반, 모델만 16비트 압축판(model.q.bin) 읽기로 바꿈 */
import * as THREE from './vendor/three.module.js';
import {studioEnvironment} from './studio.js';
import {OrbitControls} from './vendor/OrbitControls.js';
import {materialsFor} from './finish.js?rev=trim-fix-20261210';
import {addGround} from './ground.js';
import {features} from './features.js?rev=handle-view-20261209';
export function mountViewer(root,host,base){
const PMIN=.32,PMAX=2.25;/* 위아래 각도: 윗면이 보이는 18°부터 바퀴 밑면이 보이는 129°까지(정면 수평 90°) */
const $=s=>root.querySelector(s),vp=$('#viewport'),names=['정면','배면','좌측','우측','평면','저면'],slugs=['front','back','left','right','top','bottom'];
const angles=[[0,Math.PI/2],[Math.PI,Math.PI/2],[-Math.PI/2,Math.PI/2],[Math.PI/2,Math.PI/2],[0,.001],[0,Math.PI-.001]];
const stage=new URLSearchParams(location.search).get('stage')||'final';let groundSetup;
let idx=0,zoom=1,ready=false,simple=false,renderer,scene,camera,controls,group,frame=0,selected=0,disposed=false,resizeObserver,environment,loadTimeout,animation=0;
const abort=new AbortController(),reduced=matchMedia('(prefers-reduced-motion: reduce)'),low=navigator.connection?.saveData||(navigator.deviceMemory&&navigator.deviceMemory<=2);
let events=[];try{events=JSON.parse(sessionStorage.getItem('parity-coty-events')||'[]')}catch{}
function log(event,data={}){events.push({schema:1,event,at:Date.now(),view:slugs[idx],...data});events=events.slice(-500);try{sessionStorage.setItem('parity-coty-events',JSON.stringify(events))}catch{}}
host.events={record:log,get:()=>structuredClone(events)};
const buttons=[],panels=[],media=[];let opened=false;
function close(){media.forEach(m=>m.pause?.());opened=false;$('#empty').hidden=false;if(ready&&!simple)moveTo(.55,1.25,true);panels.forEach(p=>p.hidden=true);buttons.forEach(b=>b.setAttribute('aria-expanded','false'));render()}
root.addEventListener('keydown',e=>{if(e.key==='Escape'){close();buttons[selected]?.focus({preventScroll:true})}},{signal:abort.signal});
features.forEach((f,i)=>{
 const item=document.createElement('div');item.className='part-item';
 const b=document.createElement('button');b.className='part-button';b.dataset.part=f.id;
 const icon=document.createElement('span');icon.className='plus-icon';icon.setAttribute('aria-hidden','true');
 const label=document.createElement('span');label.textContent=f.title;b.append(icon,label);
 b.id='button-'+f.id;b.setAttribute('aria-controls','panel-'+f.id);b.setAttribute('aria-expanded','false');
 const panel=document.createElement('section');panel.className='part-description';panel.id='panel-'+f.id;panel.setAttribute('aria-labelledby',b.id);panel.hidden=true;
 const title=document.createElement('h3');title.textContent=f.title;panel.append(title);const copy=document.createElement('p');copy.textContent=f.text;panel.append(copy);
 /* 12-22 수정 7: 발 받침대도 다른 부위처럼 영상(feet.mp4 = 사진 feet.jpg로 만든 6초 확대 영상). 전에는 이것만 늦게 불러오는 사진(img)이었음 */const m=document.createElement('video');m.className='part-media';m.dataset.src=new URL('assets/part-media/'+f.id+'.mp4',base).href;m.controls=true;m.muted=true;m.playsInline=true;m.preload='none';m.setAttribute('aria-label',f.id==='feet'?'뒤쪽 하단 홈에 발을 대고 캐리어를 기울이는 모습':f.title+' 사용 영상')
 panel.append(m);media.push(m);
 b.onclick=()=>{if(opened&&selected===i)close();else choose(i,true)};
 item.append(b,panel);$('#parts').append(item);buttons.push(b);panels.push(panel);
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)media.forEach(m=>m.pause?.())},{signal:abort.signal});
const mobileLayout=matchMedia('(max-width:760px)');
function layoutPanels(){panels.forEach(p=>$('#mobile-detail').append(p))}
mobileLayout.addEventListener('change',layoutPanels,{signal:abort.signal});layoutPanels();
function choose(i,move=true){media.forEach(m=>m.pause?.());const m=media[i];if(!m.getAttribute('src'))m.src=m.dataset.src;if(m.tagName==='VIDEO'&&!reduced.matches)m.play().catch(()=>{});selected=i;opened=true;$('#empty').hidden=true;if(mobileLayout.matches){const strip=$('#parts'),b=buttons[i];strip.scrollTo({left:b.offsetLeft-strip.offsetLeft-24,behavior:reduced.matches?'instant':'smooth'})}panels.forEach((p,j)=>p.hidden=i!==j);buttons.forEach((b,j)=>b.setAttribute('aria-expanded',String(i===j)));$('#announce').textContent=features[i].title+' 설명을 열었습니다.';if(move&&ready&&!simple)focusPart(i);render();log('feature_select',{feature:features[i].id})}
let hsUpdate=null;
function render(){if(disposed||!ready||!renderer)return;renderer.render(scene,camera);if(hsUpdate)hsUpdate();host.debug={ready,initialFree:controls.enabled,idx,zoom:camera.zoom,selected,target:controls.target.toArray(),camera:camera.position.toArray(),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,geometries:renderer.info.memory.geometries,frame:++frame}}
function moveTo(theta,phi,smooth=false,target=new THREE.Vector3(0,.07,0),nextZoom=1){
if(!camera)return;cancelAnimationFrame(animation);
const from=camera.position.clone(),fromTarget=controls.target.clone(),fromZoom=camera.zoom,to=new THREE.Vector3().setFromSphericalCoords(1.8,phi,theta).add(target),start=performance.now();
zoom=nextZoom;
function tick(t){if(disposed)return;const p=smooth&&!reduced.matches?Math.min(1,(t-start)/420):1,k=p*p*(3-2*p);
camera.position.lerpVectors(from,to,k);controls.target.lerpVectors(fromTarget,target,k);camera.zoom=THREE.MathUtils.lerp(fromZoom,nextZoom,k);camera.updateProjectionMatrix();controls.update();render();if(p<1)animation=requestAnimationFrame(tick)}tick(start)}
function focusPart(i){const f=features[i],centers=[[0,.02,0],f.point,f.point,f.point,f.point,f.point,[0,.385,-.14],f.point,f.point],spans=[[.23,.43],[.10,.16],[.10,.09],[.15,.10],[.105,.10],[.085,.16],[.17,.185],[.19,.19],[.085,.12]],aspect=vp.clientWidth/vp.clientHeight,extent=camera.top;
const span=Math.max(spans[i][1],spans[i][0]/aspect),z=THREE.MathUtils.clamp(extent/span,1.18,5);moveTo(...f.view,true,new THREE.Vector3(...centers[i]),z)}
function select(i){idx=i;camera.zoom=1;moveTo(...angles[i]);render()}
function fallback(reason){simple=true;$('#fallback').hidden=false;$('#loading').hidden=true;if(renderer){renderer.domElement.hidden=true;renderer.domElement.style.display='none'}if(controls)controls.enabled=false;log('fallback',{reason})}
function resize(){if(!renderer)return;const w=vp.clientWidth,h=vp.clientHeight,extent=Math.max(.5,.21*h/w);/* 12-21 수정 2: 제품을 칸 안에서 더 크게(.57→.5) */camera.left=-extent*w/h;camera.right=extent*w/h;camera.top=extent;camera.bottom=-extent;camera.updateProjectionMatrix();renderer.setSize(w,h);render()}
async function init(){log('experience_start');if(low){fallback('device_preference');return}try{
renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=stage!=='material';renderer.shadowMap.type=THREE.VSMShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.NeutralToneMapping;renderer.toneMappingExposure=1.1;vp.prepend(renderer.domElement);renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback('context_lost')});scene=new THREE.Scene();camera=new THREE.OrthographicCamera(-.5,.5,.47,-.47,.01,10);environment=studioEnvironment(renderer,stage==="material");scene.environment=environment.texture;scene.environmentIntensity=stage==='final'?.85:1;scene.add(new THREE.HemisphereLight(0xffffff,0xb8b7a4,stage==='final'?.7:.35));controls=new OrbitControls(camera,renderer.domElement);controls.enablePan=false;controls.enableZoom=true;controls.minZoom=.8;controls.maxZoom=6;renderer.domElement.addEventListener('wheel',e=>e.stopImmediatePropagation(),{capture:true,passive:true});controls.enabled=true;renderer.domElement.style.touchAction='none';/* 12-22 수정 6: 뷰어 안에서는 손가락으로 제품이 돎(위아래 포함), 페이지는 뷰어 밖 또는 두 손가락으로 */controls.minPolarAngle=PMIN;controls.maxPolarAngle=PMAX;controls.touches.ONE=null;controls.touches.TWO=null;controls.addEventListener('change',render);controls.addEventListener('start',()=>log('rotate_start'));controls.addEventListener('end',()=>log('rotate_end'));
renderer.domElement.tabIndex=0;renderer.domElement.setAttribute("aria-label","제품 회전: 방향키 또는 드래그");renderer.domElement.addEventListener("keydown",e=>{const d={ArrowLeft:-.15,ArrowRight:.15,ArrowUp:-.15,ArrowDown:.15};if(!(e.key in d))return;e.preventDefault();const s=new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));if(e.key==="ArrowLeft"||e.key==="ArrowRight")s.theta+=d[e.key];else s.phi=THREE.MathUtils.clamp(s.phi+d[e.key],.001,Math.PI-.001);moveTo(s.theta,s.phi,false,controls.target.clone(),camera.zoom)});controls.addEventListener("start",()=>cancelAnimationFrame(animation));let t=performance.now();loadTimeout=setTimeout(()=>abort.abort(),25000);let [meta,buf]=await Promise.all([fetch(new URL('assets/runtime-model.m.json',base),{signal:abort.signal}).then(r=>r.json()),fetch(new URL('assets/model.m.bin',base),{signal:abort.signal}).then(r=>{if(!r.ok)throw Error('model');return r.arrayBuffer()})]);clearTimeout(loadTimeout);if(disposed)return;if(meta.meshopt){try{buf=await (await import(new URL('vendor/meshopt_unpack.js',base).href)).unpack(meta,buf);host.modelFormat='meshopt'}catch(e){console.warn('meshopt',e);[meta,buf]=await Promise.all([fetch(new URL('assets/runtime-model.s.json',base)).then(r=>r.json()),fetch(new URL('assets/model.s.bin',base)).then(r=>r.arrayBuffer())]);host.modelFormat='plain'}if(disposed)return;}host.modelBytes=buf.byteLength;group=new THREE.Group();for(const r of meta.records.filter(r=>r.included)){let g=new THREE.BufferGeometry(),o=r.offset,V=r.vertices,qp=new Uint16Array(buf,o,V*3),P=new Float32Array(V*3);for(let k=0;k<V*3;k++){const a=k%3;P[k]=r.min[a]+qp[k]/65535*r.scale[a]}o+=V*6;g.setAttribute('position',new THREE.BufferAttribute(P,3));const qn=new Int8Array(buf,o,V*3),N=new Float32Array(V*3);for(let k=0;k<V*3;k++)N[k]=qn[k]/127;o+=V*3;o+=o%2;g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf,o,r.triangles*3),1));const finish=materialsFor(r);const mesh=new THREE.Mesh(g,finish.materials.length===1?finish.materials[0]:finish.materials);mesh.name=r.id;mesh.userData.kind=finish.kind;mesh.castShadow=true;mesh.receiveShadow=false;group.add(mesh)}scene.add(group);if(stage!=='material')groundSetup=addGround(scene,group);group.updateMatrixWorld(true);ready=true;$("#loading").hidden=true;resize();moveTo(.55,1.25);resizeObserver=new ResizeObserver(resize);resizeObserver.observe(vp);renderer.shadowMap.autoUpdate=false;host.capture={select,render,renderer,scene,camera,group,controls,choose,close,groundSetup,stage};
const ray=new THREE.Raycaster();let pointer=null;
/* 12-23 수정 8 (대표 지시): 기능 버튼을 3D 위 그 부위에 붙임(핫스팟). 돌리면 따라 움직이고, 부위가 뒤로 가려지면 흐린 점만 남음(누를 수 없음).
 * 버튼은 반투명 작은 알약(점 + 짧은 이름), 서로 겹치면 이름을 접고 점만. 누르면 아래 칩과 같은 동작(choose). */
{const SHORT={shape:'정사각 쉐입',scale:'저울',brake:'브레이크',grip:'이지그립',wheel:'휠',zip:'방수 지퍼',handle:'카트 핸들',feet:'발 받침대',tsa:'TSA 락'};
const layer=document.createElement('div');layer.className='hs-layer';vp.append(layer);
const wide=matchMedia('(min-width:981px)');
const hs=features.map((f,i)=>{const b=document.createElement('button');b.type='button';b.className='hs';b.dataset.part=f.id;b.setAttribute('aria-label',f.title+' 보기');
 b.innerHTML='<i class="hs-dot" aria-hidden="true"></i><span class="hs-lab"><span class="hs-s">'+(SHORT[f.id]||f.short||f.title)+'</span><span class="hs-l">'+f.title+'</span></span>';
 b.addEventListener('pointerdown',e=>e.stopPropagation());b.onclick=e=>{e.preventDefault();e.stopPropagation();buttons[i].click();log('hotspot',{feature:f.id})};layer.append(b);
 return {b,lab:b.querySelector('.hs-lab'),p:new THREE.Vector3(...f.point),occ:false,w:0}});
let occAt=0,occTimer=0;const v=new THREE.Vector3(),n2=new THREE.Vector2();
function occlusion(){occAt=performance.now();for(const h of hs){v.copy(h.p).project(camera);if(Math.abs(v.x)>1.05||Math.abs(v.y)>1.05){h.occ=true;continue}n2.set(v.x,v.y);ray.setFromCamera(n2,camera);const hit=ray.intersectObjects(group.children,false)[0];const d=ray.ray.origin.distanceTo(h.p);h.occ=!!hit&&hit.distance<d-.03}}
function measure(){hs.forEach(h=>{h.w=h.lab.offsetWidth})}
/* 12-23 수정 10 (대표 지시): 처음 각도로 되돌리는 작은 버튼(뷰어 왼쪽 위). 처음 각도·거리일 때는 숨고, 돌리거나 부위로 이동하면 나타남.
 * 누르면 열린 부위 영상을 닫고(close) 처음 카메라(.55, 1.25, 기준점 0,.07,0, 확대 1)로 부드럽게 돌아감 */
const rb=document.createElement('button');rb.type='button';rb.className='vr-reset';rb.setAttribute('aria-label','처음 각도로');rb.title='처음 각도로';
rb.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M4 3.5v4.2h4.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>처음 각도</span>';
rb.addEventListener('pointerdown',e=>e.stopPropagation());rb.onclick=e=>{e.preventDefault();e.stopPropagation();if(opened)close();else{moveTo(.55,1.25,true,new THREE.Vector3(0,.07,0),1)}log('reset_view')};vp.append(rb);
const sph=new THREE.Spherical(),T0=new THREE.Vector3(0,.07,0);
function atStart(){sph.setFromVector3(v.copy(camera.position).sub(controls.target));let dt=Math.abs(sph.theta-.55)%(Math.PI*2);dt=Math.min(dt,Math.PI*2-dt);return !opened&&dt<.03&&Math.abs(sph.phi-1.25)<.03&&Math.abs(camera.zoom-1)<.02&&controls.target.distanceTo(T0)<.005}
hsUpdate=function(){const W=vp.clientWidth,H=vp.clientHeight;if(!W)return;const home=atStart();rb.classList.toggle('vr-on',!home);rb.tabIndex=home?-1:0;rb.setAttribute('aria-hidden',home?'true':'false');
 const now=performance.now();if(now-occAt>110)occlusion();clearTimeout(occTimer);occTimer=setTimeout(()=>{occlusion();place()},140);place();
 function place(){if(!hs[0].w)measure();const placed=[],sel=opened?selected:-1,pad=6,vr=vp.getBoundingClientRect();
  if(rb.classList.contains('vr-on')){const r=rb.getBoundingClientRect();placed.push({x:r.left-vr.left,y:r.top-vr.top,w:r.width,h:r.height})}
  root.querySelectorAll('.pv45-model,#mobile-detail').forEach(m=>{if(m.id==='mobile-detail'&&(getComputedStyle(m).position!=='absolute'||!m.querySelector('.part-description:not([hidden])')))return;const r=m.getBoundingClientRect();if(r.width&&getComputedStyle(m).opacity!=='0')placed.push({x:r.left-vr.left,y:r.top-vr.top,w:r.width,h:r.height})});
  const order=hs.map((h,i)=>i).sort((a,b)=>(b===sel)-(a===sel)||a-b);
  for(const i of order){const h=hs[i];v.copy(h.p).project(camera);const x=(v.x+1)/2*W,y=(1-v.y)/2*H;const out=x<pad||x>W-pad||y<pad||y>H-pad;
   h.b.classList.toggle('on',i===sel);h.b.classList.toggle('hs-occ',h.occ&&!out);h.b.classList.toggle('hs-out',out);
   h.b.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)';
   if(out||h.occ){h.b.classList.add('hs-nolab');h.b.tabIndex=-1;continue}h.b.tabIndex=0;
   const lw=h.w||60,lh=wide.matches?26:22,dot={x:x-8,y:y-8,w:16,h:16};
   const cand={r:{x:x+9,y:y-lh/2,w:lw,h:lh},l:{x:x-9-lw,y:y-lh/2,w:lw,h:lh},u:{x:x-lw/2,y:y-9-lh,w:lw,h:lh},d:{x:x-lw/2,y:y+9,w:lw,h:lh}};
   const hitAny=r=>placed.some(q=>r.x<q.x+q.w+3&&q.x<r.x+r.w+3&&r.y<q.y+q.h+2&&q.y<r.y+r.h+2);
   const fits=r=>r.x>=2&&r.x+r.w<=W-2&&r.y>=2&&r.y+r.h<=H-2;
   let side=null;for(const k of ['r','l','u','d'])if(fits(cand[k])&&!hitAny(cand[k])){side=k;break}
   for(const k of ['l','u','d'])h.b.classList.toggle('hs-p'+k,side===k);h.b.classList.toggle('hs-nolab',!side);
   placed.push(dot);if(side)placed.push(cand[side])}}};
wide.addEventListener('change',()=>{measure();render()});new ResizeObserver(()=>{measure();render()}).observe(vp);
document.fonts&&document.fonts.ready.then(()=>{measure();render()});render()}
const fingers=new Map();renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'){fingers.set(e.pointerId,{y:e.clientY});if(fingers.size>1){pointer=null;return}}pointer={x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,drag:false,touch:e.pointerType!=='mouse'}},{signal:abort.signal});renderer.domElement.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'&&fingers.size>1){const f=fingers.get(e.pointerId);if(f){window.scrollBy(0,-(e.clientY-f.y)/fingers.size);f.y=e.clientY}return}if(!pointer||!pointer.touch)return;const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;if(!pointer.drag&&Math.hypot(dx,dy)>6)pointer.drag=true;if(pointer.drag){const a=new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));a.theta-=(e.clientX-pointer.lastX)*.008;a.phi=THREE.MathUtils.clamp(a.phi-(e.clientY-pointer.lastY)*.008,PMIN,PMAX);moveTo(a.theta,a.phi,false,controls.target.clone(),camera.zoom);}pointer.lastX=e.clientX;pointer.lastY=e.clientY},{signal:abort.signal});const dropFinger=e=>{fingers.delete(e.pointerId)};renderer.domElement.addEventListener('pointercancel',e=>{dropFinger(e);pointer=null},{signal:abort.signal});renderer.domElement.addEventListener('pointerup',e=>{dropFinger(e);if(!pointer)return;const p=pointer;pointer=null;if(Math.hypot(e.clientX-p.x,e.clientY-p.y)>10||p.drag)return;const box=renderer.domElement.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-box.left)/box.width*2-1,-(e.clientY-box.top)/box.height*2+1),camera);const hit=ray.intersectObjects(group.children)[0];if(hit){let i=features.findIndex(f=>hit.object.name.startsWith(f.mesh));if(i>=0)choose(i);}}, {signal:abort.signal});
log("model_ready",{bytes:buf.byteLength});}catch(e){clearTimeout(loadTimeout);if(!disposed)fallback("load_or_webgl_error")}}init();return()=>{media.forEach(m=>m.pause?.());disposed=true;cancelAnimationFrame(animation);clearTimeout(loadTimeout);abort.abort();resizeObserver?.disconnect();controls?.dispose();group?.traverse(o=>{o.geometry?.dispose();(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m?.dispose())});groundSetup?.dispose();environment?.dispose();renderer?.dispose();host.capture=null};}
