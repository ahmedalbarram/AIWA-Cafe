import {chromium} from "@playwright/test";
import sharp from "sharp";
import fs from "node:fs";
import assert from "node:assert/strict";
import {visuals} from "../../src/data/product-visuals.ts";
const n=Number(process.argv[2]);
const dir="docs/AIWA-V2/evidence/batch-"+n;
fs.mkdirSync(dir,{recursive:true});
const list=visuals.filter(v=>v.batch===n);
const browser=await chromium.launch({channel:"msedge"});
const page=await browser.newPage({viewport:{width:940,height:598}});
const errors=[];
page.on("pageerror",e=>errors.push(e.message));
page.on("console",m=>{if(m.type()==="error"||m.text().includes("fallback activated"))console.log(m.text().slice(0,160))});
try{
await page.goto((process.env.AIWA_BASE||"http://127.0.0.1:3020")+"/en/menu?product="+list[0].id,{waitUntil:"networkidle",timeout:90000});
await page.waitForSelector(".sr-nav select");
for(const [index,v] of list.entries()){
if(index)await page.locator(".sr-nav select").selectOption(String(v.n-1));
const panel=page.locator('[data-review="'+v.id+'"] .sr-film[data-live=true]');
await panel.waitFor({timeout:16000});
assert.equal(await panel.locator("canvas").count(),1);
const frames=[];
for(const t of [.44,.92]){
await page.evaluate(t=>scrollTo({top:(document.documentElement.scrollHeight-innerHeight)*t,behavior:"instant"}),t);
await page.waitForTimeout(200);
const raw=await page.screenshot({clip:{x:357,y:50,width:568,height:493}});
const tile=await sharp(raw).resize(196,170).png().toBuffer();
frames.push(tile)
}
assert(!frames[0].equals(frames[1]),v.id+" unmoving");
assert.deepEqual(errors,[]);
await sharp({create:{width:392,height:170,channels:3,background:"black"}}).composite(frames.map((input,i)=>({input,left:196*i,top:0}))).jpeg({quality:91}).toFile(dir+"/"+v.id+".jpg");
console.log(v.id,v.family)
}
const cols=list.length>6?3:2;
await sharp({create:{width:cols*394,height:Math.ceil(list.length/cols)*172,channels:3,background:"black"}}).composite(list.map((v,i)=>({input:dir+"/"+v.id+".jpg",left:(i%cols)*394,top:Math.floor(i/cols)*172}))).jpeg({quality:92}).toFile(dir+"/sheet.jpg")
}finally{await browser.close()}
