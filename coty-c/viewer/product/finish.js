import * as THREE from './vendor/three.module.js';
// Shading-only microfinish in model coordinates. No displacement, dirt or scratches.
function micro(material,strength,frequency,weave=false){
 material.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 finishPosition;').replace('#include <begin_vertex>','#include <begin_vertex>\nfinishPosition=position;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 finishPosition;
float finishHash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float finishNoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(finishHash(i),finishHash(i+vec3(1,0,0)),f.x),mix(finishHash(i+vec3(0,1,0)),finishHash(i+vec3(1,1,0)),f.x),f.y),mix(mix(finishHash(i+vec3(0,0,1)),finishHash(i+vec3(1,0,1)),f.x),mix(finishHash(i+vec3(0,1,1)),finishHash(i+vec3(1,1,1)),f.x),f.y),f.z);}
`);
  shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
float microAmount=finishNoise(finishPosition*${frequency.toFixed(1)})-.5;
roughnessFactor=clamp(roughnessFactor+microAmount*${strength.toFixed(3)},.05,1.);
${weave?'roughnessFactor=clamp(roughnessFactor+.04*sin(finishPosition.y*9500.)*sin(finishPosition.z*11000.),0.,1.);':''}
`);
 };material.customProgramCacheKey=()=>`finish-${strength}-${frequency}-${weave}`;return material;
}
export function materialsFor(record){
 const common={side:THREE.DoubleSide};
 const shell=micro(new THREE.MeshPhysicalMaterial({...common,color:0x666d5b,roughness:.12,metalness:0,clearcoat:1,clearcoatRoughness:.065,envMapIntensity:.95}),.018,2600);
 const polymer=micro(new THREE.MeshPhysicalMaterial({...common,color:0x343732,roughness:.38,metalness:0,clearcoat:.12,clearcoatRoughness:.28,envMapIntensity:.95}),.075,2100);
 if(record.layer==='PC판'){polymer.dispose();return {materials:[shell],kind:'coated-polycarbonate'}}shell.dispose();
 if(['고무파츠','고무 트림','지퍼'].includes(record.layer)){polymer.dispose();return {materials:[micro(new THREE.MeshStandardMaterial({...common,color:record.layer==='지퍼'?0x454842:0x252820,roughness:.86,metalness:0}),.08,3700,true)],kind:'zipper-band'}}
 if(record.layer==='금속'){polymer.dispose();return {materials:[new THREE.MeshStandardMaterial({...common,color:0x494b44,roughness:.28,metalness:.72})],kind:'anodized-metal'}}
 if(record.layer==='화이트'){polymer.dispose();return {materials:[new THREE.MeshStandardMaterial({...common,color:0xfafaf2,roughness:.4})],kind:'logo-letter'}}
 if(record.layer==='유리'){polymer.dispose();return {materials:[new THREE.MeshPhysicalMaterial({...common,color:0x171c19,roughness:.12,clearcoat:1})],kind:'display-cover'}}
 if(record.layer==='플라스틱유광'){polymer.roughness=.2;polymer.clearcoat=.8;}
 if(record.layer==='초록 라벨'){polymer.dispose();return {materials:[new THREE.MeshStandardMaterial({...common,color:0x24633d,roughness:.6})],kind:'label'}}
 if(['e631ea1f','e6d84d67','db550fa5','a2d1e009'].some(id=>record.id.startsWith(id))){const compile=polymer.onBeforeCompile;polymer.onBeforeCompile=shader=>{compile(shader);shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.017,.020,.017),1.-step(-.332,finishPosition.y));').replace('#include <metalnessmap_fragment>','roughnessFactor=mix(roughnessFactor,.81+microAmount*.08,1.-step(-.332,finishPosition.y));\n#include <metalnessmap_fragment>')};polymer.customProgramCacheKey=()=>'wheel-regions-v5';return {materials:[polymer],kind:'wheel-assembly'}}
 return {materials:[polymer],kind:'molded-polymer'};
}
