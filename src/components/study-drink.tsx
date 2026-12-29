import {useGLTF} from "@react-three/drei";
import {useLayoutEffect,useRef} from "react";
import {DoubleSide,Group,Mesh,Color,ShaderMaterial} from "three";
import {Steam} from "./effects";
import {ease,type StudyProps} from "./product-study";

const heights:Record<string,[number,number]>={
 short:[.84,.58],mug:[1,.75],tea:[.85,.88],tall:[.76,1.25],pair:[1,.75]
};
const surface=`varying vec2 uv0;
uniform vec3 base;
uniform float phase;
uniform float pattern;
void main(){
 vec2 xy=uv0*2.-1.;
 float r=length(xy),a=atan(xy.y,xy.x);
 float whirl=sin(pattern*a+14.*r+sin(a*4.+phase*5.)-phase*7.);
 float streak=smoothstep(.2,.68,phase+.32*whirl-r*.42);
 float crema=.38*smoothstep(.84,.97,r)+.08*sin(r*66.+whirl*1.8);
 vec3 col=mix(base,vec3(1.,.82,.54),streak*.86)+crema*vec3(.94,.62,.31);
 gl_FragColor=vec4(col,1.);
}`;
export function DrinkStudy({v,motion:motionRef}:StudyProps){
 const [ware,liquid]=useGLTF(v.models.slice(0,2),false,true);
 const root=useRef<Group>(null);
 const [r,h]=heights[v.family];
 const glass=!!ware.nodes.Glass;
 const milk=[2,3,6,8,9,11,12,15,18,60,61,62,63].includes(v.n);
 useLayoutEffect(()=>{
 const g=root.current!;
 const find=(key:string)=>g.getObjectByName(key)!;
 const pool=find("Surface") as Mesh<never,ShaderMaterial>;
 const stream=find("Stream"),cream=find("Cream"),splash=find("Splash"),steam=find("Mist"),fill=find("Fill");
 const plate=[find("Saucer"),find("Edge")].filter(Boolean);
 motionRef.current=t=>{
  const rise=ease(t,.09,.59),pour=ease(t,.055,.15)-ease(t,.49,.62);
  const froth=milk?ease(t,.3,.45)-ease(t,.56,.65):0;
  const y=glass?-.78*h+1.61*h*rise:h*(.54+.34*rise);
  const radius=glass?r*(.78+.163*rise):r-.083+.009*rise;
  fill.position.y=(y-.82*h)*.5;fill.scale.set(radius,(y+.82*h),radius);
  pool.position.y=y+.004;pool.scale.setScalar(radius);
  pool.material.uniforms.phase.value=ease(t,.27,.63)*(milk?.95:.22);
  stream.position.set(-.11,y,0);stream.scale.set(pour,1.4,pour);
  cream.position.set(.12,y,0);cream.scale.set(-froth,1.4,froth);
  splash.position.y=y;splash.scale.set(.8*pour,.39*pour,.8*pour);splash.rotation.y=t*7;
  stream.visible=pour>.001;cream.visible=froth>.001;splash.visible=pour>.001;
  steam.position.set(.06*Math.sin(14*t),h+.44+.14*rise,0);steam.scale.setScalar(ease(t,.22,.57)*1.55);
  plate.forEach(p=>{p.position.y=p.userData.rest-(1-ease(t,.07,.31))*1.35});
  };
 return ()=>{motionRef.current=null};
 },[glass,h,milk,motionRef,r]);
 return <group ref={root}>
 {Object.values(ware.nodes).filter((o):o is Mesh=>o instanceof Mesh).map(m=>{
 const clear=m.name==="Glass"||(glass&&m.name==="Grip");
 const gold=["Trim","Edge"].includes(m.name);
 return <mesh key={m.name} name={m.name} geometry={m.geometry} scale={m.scale} quaternion={m.quaternion} position={m.position} userData={{rest:m.position.y}} renderOrder={clear?4:0}>
 <meshPhysicalMaterial color={gold?v.rim:clear?"#e1f7ff":v.body} metalness={gold?.82:v.n===13||v.n===14?.55:0} roughness={clear?.09:.29} clearcoat={.72} transparent={clear} opacity={clear?.23:1} depthWrite={!clear} side={DoubleSide}/>
 </mesh>})}
 <mesh name="Fill"><cylinderGeometry args={[1,glass?.8:.6,1,56]}/><meshPhysicalMaterial color={v.feature} roughness={.19} clearcoat={.7}/></mesh>
 <mesh name="Surface" rotation={[-Math.PI/2,0,0]}><circleGeometry args={[1,64]}/><shaderMaterial uniforms={{base:{value:new Color(v.feature).convertLinearToSRGB()},phase:{value:0},pattern:{value:2+v.n%6}}} vertexShader={`varying vec2 uv0; void main(){uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`} fragmentShader={surface}/></mesh>
 {["Stream","Cream","Splash"].map((name,i)=><mesh key={name} name={name} geometry={(liquid.nodes[i===2?"Crown":"Ribbon"] as Mesh).geometry}><meshPhysicalMaterial side={DoubleSide} color={i===1?"#fff0d2":v.feature} roughness={.17} clearcoat={.87}/></mesh>)}
 <group name="Mist"><Steam/></group>
 </group>
}
