import {useGLTF,useTexture} from "@react-three/drei";
import {Group,Mesh,SRGBColorSpace} from "three";
import {useLayoutEffect,useRef,useMemo} from "react";
import {ease,type StudyProps} from "./product-study";

export function CookieStudy({v,motion:motionRef}:StudyProps){
 const root=useRef<Group>(null);
 const {nodes}=useGLTF("/product/split.glb",false,true);
 const [color,normal]=useTexture(["/product/cookie-color.webp","/product/cookie-normal.webp"]);
 const maps=useMemo(()=>[color,normal].map((source,i)=>{
 const m=source.clone();m.flipY=false;if(!i)m.colorSpace=SRGBColorSpace;m.needsUpdate=true;return m
 }),[color,normal]);
 useLayoutEffect(()=>{
 const [left,right,crumbs]=root.current!.children;
 motionRef.current=t=>{
 const f=ease(t,.17,.42)-ease(t,.54,.78);
 root.current!.rotation.x=-1.15+.25*f;
 [left,right].forEach((piece,k)=>{
 const s=k?1:-1;
 piece.position.set(s*.29*f,s*.085*f,s*.12*f);
 piece.rotation.set(.08*s*f,.19*s*f,.32*s*f)
 });
 crumbs.visible=f>.001;
 crumbs.children.forEach((c,j)=>{
 const life=ease(t,.18+j%5*.018,.69);
 c.position.set(Math.sin(j*5)*(.04+.38*life),-.14-.12*(j%4)*life,Math.cos(j*8.4)*.6+life*life*1.48-life*.54);
 c.scale.setScalar(f*(j%6?.014+.005*(j%5):.078));c.rotation.set(j*life,4*life,j+life*3)
 })
 };
 return ()=>{motionRef.current=null;maps.forEach(m=>m.dispose())}
 },[maps,motionRef]);
 const chunk=(nodes.Chunk as Mesh).geometry;
 return <group ref={root} scale={1.24} rotation={[-1.15,0,.12]}>
 {["Left","Right"].map((key,k)=>{
 const m=nodes[key] as Mesh;
 return <group key={key}>
 <mesh geometry={m.geometry} scale={m.scale} position={m.position}><meshStandardMaterial map={maps[0]} normalMap={maps[1]} color={v.body} roughness={.81}/></mesh>
 {Array.from({length:v.n===44?14:v.n===42?4:6},(_,i)=>{
 const a=i*2.4+v.n,r=.19+.49*((i*7)%11)/10,d=v.n===44?.052:.078+.026*(i%3);
 return <mesh key={i} geometry={chunk} position={[(k?1:-1)*(.085+Math.abs(r*Math.sin(a))),-.112,r*Math.cos(a)]} rotation={[a,.48*i,.24]} scale={[d,.68*d,.94*d]}><meshPhysicalMaterial color={v.feature} clearcoat={.42} roughness={.38}/></mesh>})}
 </group>})}
 <group>{Array.from({length:30},(_,i)=><mesh key={i} geometry={chunk}><meshStandardMaterial color={i%4?v.body:v.feature}/></mesh>)}</group>
 </group>
}
