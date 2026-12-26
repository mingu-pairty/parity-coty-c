import * as THREE from './vendor/three.module.js';
export function studioEnvironment(renderer,baseline=false){
 const studio=new THREE.Scene();studio.background=new THREE.Color(.18,.19,.18);
 for(const [x,y,z,w,h,intensity] of (baseline?[[-3,1,4,4,7,6],[4,1,1,3,5,1.4],[0,5,-1,4,3,2]]:[[-3,6,4,4.5,5.5,5],[4,1,1,3,5,1.8],[0,5,-1,4,3,2],[0,2,-4,5,5,1.8],[-3,1,4,.65,6,4],[2,5,2,3,.35,3]])){const card=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(intensity,intensity,intensity),side:THREE.DoubleSide}));card.position.set(x,y,z);card.lookAt(0,0,0);studio.add(card)}
 const pmrem=new THREE.PMREMGenerator(renderer),target=pmrem.fromScene(studio,.025);studio.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});pmrem.dispose();return target;
}
