import {useGLTF,useTexture} from "@react-three/drei";
import {useLayoutEffect,useRef} from "react";
import {DoubleSide,Group,Mesh} from "three";
import {ease,type StudyProps} from "./product-study";

const vessels:Record<string,[number,number,number]>={
 juice:[.87,1.08,.73],cooler:[.69,1.34,.91],shake:[.92,1.23,.73],bottle:[.58,1.57,1],can:[.69,1.18,1]
};
export function ColdStudy({v,motion:motionRef}:StudyProps){
 const [ware,liquid]=useGLTF(v.models,false,true);
 const logo=useTexture("/product/mark.png");
 const root=useRef<Group>(null);
 const [r,h,taper]=vessels[v.family];
 const pack=v.animation==="seal",can=v.family==="can",foam=v.family==="shake";
 const fruitKind=([22,24,25,31,32,33].includes(v.n)?v.n:0);
 const citrus=[23,27,28,29].includes(v.n);
 useLayoutEffect(()=>{
 const g=root.current!;
 const named=(key:string)=>g.getObjectByName(key)!;
 const low=named("lower"),top=named("upper"),stream=named("stream"),splash=named("splash"),cap=named("closing"),label=named("label"),ice=named("ice"),fruit=named("fruit");
 motionRef.current=t=>{
 const fill=ease(t,.1,.6),close=ease(t,.52,.76);
 const floor=-h+.15,depth=pack?2.05:h*1.68;
 const y=floor+fill*depth;
 const lip=r*(taper+(1-taper)*fill)-.04;
 const a=fill*.74,b=fill-a;
 low.position.y=floor+a*depth/2;low.scale.set(lip*.96,a*depth,lip*.96);
 top.position.y=y-b*depth/2;top.scale.set(lip,b*depth,lip);
 low.visible=top.visible=fill>.001;
 const intensity=ease(t,.05,.16)-ease(t,.5,.61);
 stream.visible=splash.visible=intensity>.001;
 stream.position.y=can?1.14:y;stream.scale.set(intensity,1.4,intensity);
 splash.position.y=stream.position.y;
 splash.rotation.y=t*8;splash.scale.setScalar(intensity*(pack?.4:.86));
 cap.position.y=(1-close)*2.6;cap.rotation.y=(1-close)*5;
 label.scale.y=Math.max(.001,ease(t,.27,.61));
 label.rotation.y=-1.6*(1-close);
 ice.children.forEach((o,j)=>{
 const fall=ease(t,.14+j*.04,.42+j*.04);
 o.position.y=3.2*(1-fall)+fall*(y+.04+Math.sin(t*18+j)*.063);
 o.rotation.set(j+t*3,j+fall*2,fall*.78)
 });
 fruit.position.y=h+.12+1.8*(1-close);fruit.rotation.y=1.7*(1-close)+.22;
 };
 return ()=>{motionRef.current=null};
 },[r,h,taper,can,pack,motionRef]);
 const parts=(closing:boolean)=>Object.values(ware.nodes).filter((o):o is Mesh=>o instanceof Mesh&&o.name!=="Ice"&&closing===(pack&&["Rim","Seal","Pull"].includes(o.name))).map(m=>{
 const clear=!can&&m.name!=="Seal";
 return <mesh key={m.name} geometry={m.geometry} position={m.position} scale={m.scale} quaternion={m.quaternion} renderOrder={clear?5:0}>
 <meshPhysicalMaterial color={clear?"#e3faff":m.name==="Body"?v.body:m.name==="Seal"&&!can?v.feature:"#dbddde"} roughness={clear?.065:.27} metalness={can?.65:0} clearcoat={.76} side={DoubleSide} transparent={clear} opacity={clear?.19:1} depthWrite={!clear}/>
 </mesh>});
 return <group ref={root}>
 {parts(false)}
 <group name="closing">{parts(true)}
 {foam&&<mesh position={[.26,h+.21,0]} rotation={[0,0,-.25]}><cylinderGeometry args={[.05,.05,1,20]}/><meshStandardMaterial color="#271a14"/></mesh>}
 </group>
 {["lower","upper"].map((name,i)=><mesh key={name} name={name}><cylinderGeometry args={[1,i?.94:taper,1,56]}/><meshPhysicalMaterial color={pack?v.body:i?v.feature:v.body} transparent={pack} opacity={pack?.67:1} roughness={.21} clearcoat={.6}/></mesh>)}
 {["stream","splash"].map((name,i)=><mesh key={name} name={name} geometry={(liquid.nodes[i?"Crown":"Ribbon"] as Mesh).geometry}><meshPhysicalMaterial side={DoubleSide} color={v.feature} roughness={.12} clearcoat={1}/></mesh>)}
 <group name="ice">{!pack&&Array.from({length:foam?3:5},(_,j)=><mesh key={j} position={[.34*Math.sin(j*2.4),0,.34*Math.cos(j*2.4)]} geometry={(ware.nodes.Ice as Mesh).geometry} scale={.16} renderOrder={3}><meshPhysicalMaterial transparent opacity={.54} depthWrite={false} roughness={.09} clearcoat={1} color="#e6faff"/></mesh>)}</group>
 <group name="fruit" position={[r*.84,0,.09]}>{fruitKind>0&&[0,1,2].map(j=><mesh key={j} position={[(j-1)*.19,-.1+.1*(j%2),j*.095]} rotation={[.3,j*.7,.5]} scale={fruitKind===31?.087:.148}>{fruitKind===22?<boxGeometry args={[1.75,1.6,1.45]}/>:<sphereGeometry args={[1,20,12]}/>}<meshPhysicalMaterial color={j===0?v.feature:v.body} roughness={.36} clearcoat={.35}/></mesh>)}{citrus&&<group rotation={[.94,0,.32]}>
 <mesh><cylinderGeometry args={[.38,.38,.072,40]}/><meshStandardMaterial color={v.n===23?"#ef8026":"#dfda44"}/></mesh>
 {Array.from({length:9},(_,j)=><mesh key={j} position={[0,.042,0]} rotation={[-Math.PI/2,0,j*.698]}><circleGeometry args={[.335,12,0,.64]}/><meshStandardMaterial color={v.feature} side={DoubleSide}/></mesh>)}
 </group>}</group>
 <group name="label">
 {pack&&<mesh><cylinderGeometry args={[r+.008,r+.008,.93,56,1,true]}/><meshStandardMaterial color={v.feature}/></mesh>}
 <mesh renderOrder={6}><cylinderGeometry args={[pack?r+.018:r*(1-(1-taper)*.5*(1-.4/h))+.018,pack?r+.018:r*(1-(1-taper)*.5*(1+.4/h))+.018,.8,48,1,true,-.64,1.28]}/><meshStandardMaterial map={logo} alphaTest={.5}/></mesh>
 </group>
 {Array.from({length:26},(_,j)=>{
 const y=Math.sin(17*j)*.92,a=j*2.4,rad=r*(taper+(1-taper)*(y+h)/(2*h))+.01;
 return <mesh key={j} scale={.012+.004*(j%5)} position={[Math.sin(a)*rad,y,Math.cos(a)*rad]}><sphereGeometry args={[1,8,6]}/><meshPhysicalMaterial color="#e9fbff" transparent opacity={.51} clearcoat={1} roughness={.09}/></mesh>})}
 </group>;
}
