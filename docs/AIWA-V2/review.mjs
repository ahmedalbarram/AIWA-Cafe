import {chromium} from "@playwright/test";
import assert from "node:assert/strict";
import fs from "node:fs";
import sharp from "sharp";
const dir="docs/AIWA-V2/evidence/step-7";
fs.mkdirSync(dir,{recursive:true});
const base="http://127.0.0.1:3017";
const b=await chromium.launch({channel:"msedge"});
try{
for(const [locale,width,mode] of [["en",1440,"live"],["ar",390,"live"],["ar",320,"reduce"],["en",768,"blocked"]]){
const p=await b.newPage({viewport:{width,height:width===1440?900:844},reducedMotion:mode==="reduce"?"reduce":"no-preference"});
const errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text().slice(0,120))});
if(mode==="blocked")await p.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return type==="webgl2"?null:get.call(this,type,...args)}});
await p.goto(base+"/"+locale+"/menu",{waitUntil:"networkidle"});
const file=dir+"/"+locale+width;
if(mode==="live"){
await p.waitForSelector(".m3d-stage[data-live=true]");await p.waitForTimeout(1250);
await p.screenshot({path:file+"-hero.png"});
const [a,c]=await Promise.all(["docs/AIWA-V2/evidence/before/"+locale+width,file].map(path=>sharp(path+"-hero.png").removeAlpha().raw().toBuffer()));
let changed=0;for(let i=0;i<a.length;i+=3)if([0,1,2].some(k=>Math.abs(a[i+k]-c[i+k])>12))changed++;
console.log(locale,width,"Hero pixels >12",changed,"/",a.length/3);
}
await p.locator(".m3d-hero__cue").click();
await p.waitForTimeout(1400);
if(mode==="live"){
await p.waitForSelector(".sr-film[data-live=true]");
const metrics=await p.evaluate(async()=>{
const track=document.querySelector(".sr-track"),y=track.getBoundingClientRect().top+scrollY,delta=(track.offsetHeight-innerHeight)/3;
const times=[];let last=performance.now();
for(let i=0;i<50;i++){scrollTo({top:y+delta*(i<35?i/25:(69-i)/25),behavior:"instant"});await new Promise(requestAnimationFrame);times.push(performance.now()-last);last=performance.now()}
times.sort((a,b)=>a-b);
return {medianMs:times[25],p95Ms:times[47],canvases:document.querySelectorAll("canvas").length,glbs:performance.getEntriesByType("resource").filter(e=>e.name.endsWith(".glb")).map(e=>[e.name.split("/").pop(),e.transferSize])}
});console.log(metrics);
await p.waitForSelector('.sr-film[data-item="0"]');
}else{
await p.waitForSelector('.sr-track[data-fallback=true]');
assert.equal(await p.locator('.sr-stage canvas').count(),0);
await p.locator(".sr-nav select").selectOption("1");
await p.screenshot({path:file+"-fallback.png"});
await p.locator(".sr-actions>button").click();
await p.waitForFunction(()=>JSON.parse(localStorage.getItem("aiwa-bag"))?.state.lines[0]?.id==="aiwa-036");
}
assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
await p.locator(".sr-toolbar select").selectOption("AIWA Fresh");
await p.waitForTimeout(500);
assert.equal(await p.locator(".products article").count(),8);
console.log(locale,width,mode,errors);assert.deepEqual(errors,[]);await p.close()
}
}finally{await b.close()}
