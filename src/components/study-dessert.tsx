import {useGLTF} from "@react-three/drei";
import {CatmullRomCurve3,Group,Mesh,Vector3,TubeGeometry,type WebGLProgramParametersWithUniforms} from "three";
import {useLayoutEffect,useMemo,useRef} from "react";
import {ease,type StudyProps} from "./product-study";

// Object-space procedural crumb texture, no extra image transfers.
export function grain(shader:WebGLProgramParametersWithUniforms){
 shader.vertexShader="varying vec3 crumb;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\ncrumb=position;");
 shader.fragmentShader="varying vec3 crumb;\n"+shader.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
 vec3 cell=floor(crumb*108.);
 float fleck=fract(sin(dot(cell,vec3(23.7,41.13,9.34)))*47313.8);
 diffuseColor.rgb*=.76+.34*fleck;`);
}
export function DessertStudy({v,motion:motionRef}:StudyProps){
 const {nodes}=useGLTF(v.models[0],false,true);
 const root=useRef<Group>(null);
 const molten=v.family==="molten",waffle=v.animation==="drizzle";
 const lines=useMemo(()=>Array.from({length:molten?7:5},(_,i)=>{
 const a=i*2.4;
 const path=Array.from({length:26},(_,j)=>{
 const u=j/25;
 if(molten){
 const r=.23+Math.min(1,u*1.7)*.63+.13*Math.max(0,u-.59);
 return new Vector3(Math.sin(a)*r,.558-Math.max(0,u-.6)*(1.4+.8*Math.cos(a)),Math.cos(a)*r)
 }
 return new Vector3(2.18*u-1.09,.193+.008*Math.sin(u*8),.44*(i-2)+.099*Math.sin(8*u+i*1.3));
 });
 return new TubeGeometry(new CatmullRomCurve3(path),36,molten?.068:.041,8,false)
 }),[molten]);
 useLayoutEffect(()=>{
 const [parts,syrup,bits]=root.current!.children;
 motionRef.current=t=>{
 const lift=ease(t,.13,.36)-ease(t,.43,.71);
 parts.children.forEach(m=>{
 const rest=m.userData.rest;
 const index=m.name==="Glaze"?1:m.name==="Crust"||m.name==="Dish"?-1:0;
 m.position.y=rest+(waffle?index*.37:v.family==="scoop"?index*.77+.34:molten?0:index*.81)*lift;
 if(m.name==="Heart")m.scale.y=.04+lift*.23;
 });
 syrup.children.forEach((m,i)=>{
 const shape=(m as Mesh).geometry;
 shape.setDrawRange(0,Math.floor(ease(t,.24+i*.032,.61+i*.024)*36)*48);
 });
 bits.children.forEach((m,i)=>{
 const a=i*2.4,travel=ease(t,.18+i%4*.03,.75);
 const radius=(1.1+.34*Math.sin(i))*(1-travel)+.63*travel;
 m.position.set(radius*Math.cos(a),.35+(1-travel)*(1.13+.55*Math.cos(i)),radius*Math.sin(a));
 m.rotation.set(a,travel*3,i);
 m.scale.setScalar(.048*lift*(1+i%3*.33));
 })
 };
 return ()=>{motionRef.current=null;lines.forEach(l=>l.dispose())}
 },[motionRef,waffle,molten,lines,v.family]);
 return <group ref={root} rotation={[waffle?.55:.18,.36,.02]}>
 <group>{Object.values(nodes).filter((m):m is Mesh=>m instanceof Mesh).map(m=>{
 const baked=["Crust","Grid","Cream"].includes(m.name);
 const color=m.name==="Dish"?"#fff2db":m.name==="Heart"||m.name==="Glaze"||v.family==="slice"&&m.name==="Crust"?v.feature:v.body;
 return <mesh key={m.name} name={m.name} geometry={m.geometry} scale={m.scale} quaternion={m.quaternion} position={m.position} userData={{rest:m.position.y}}>
 {baked?<meshStandardMaterial onBeforeCompile={grain} color={color} roughness={.78}/>:<meshPhysicalMaterial color={color} clearcoat={.65} roughness={.32}/>}
 </mesh>})}</group>
 <group>{(waffle||molten)&&lines.map((geo,i)=><mesh key={i} geometry={geo}><meshPhysicalMaterial color={v.n===48?["#e27538","#60210c","#ffe4a8","#863514","#e5a85d"][i]:v.feature} clearcoat={.86} roughness={.22}/></mesh>)}</group>
 <group>{Array.from({length:18},(_,i)=><mesh key={i}><dodecahedronGeometry/><meshStandardMaterial color={v.feature}/></mesh>)}</group>
 </group>
}
