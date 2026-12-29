import {chromium} from "@playwright/test";
import fs from "node:fs";
const dir="docs/AIWA-V2/evidence/step-7";
const b=await chromium.launch({channel:"msedge"});
try{
 const size={width:1120,height:700};
 const p=await b.newPage({viewport:size,recordVideo:{dir,size}});
 const video=p.video();
 await p.goto("http://127.0.0.1:3017/en/menu",{waitUntil:"networkidle"});
 await p.waitForSelector('.m3d-stage[data-live=true]');
 await p.waitForTimeout(1000);
 await p.locator('.m3d-hero__cue').click();
 await p.waitForSelector('.sr-film[data-live=true]');
 await p.waitForTimeout(850);
 await p.mouse.move(770,355);
 await p.evaluate(async()=>{
 const el=document.querySelector('.sr-track'), start=el.getBoundingClientRect().top+scrollY, unit=(el.offsetHeight-innerHeight)/3;
 let from=0;
 for(const [to,ms] of [[.4,2800],[.76,2300],[1.46,3900],[1.76,2100],[2.46,3800],[2.77,1950],[2.44,1450],[2.76,1450]]){
 const begin=performance.now();
 let f=0;
 while(f<1){await new Promise(requestAnimationFrame);f=Math.min(1,(performance.now()-begin)/ms);scrollTo({top:start+(from+(to-from)*(.5-.5*Math.cos(Math.PI*f)))*unit,behavior:"instant"})}
 from=to
 }
 });
 await p.waitForTimeout(900);
 await p.close();const path=await video.path();fs.renameSync(path,dir+"/AIWA-film.webm");console.log(fs.statSync(dir+"/AIWA-film.webm").size)
}finally{await b.close()}
