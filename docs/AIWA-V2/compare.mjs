import sharp from "sharp";
import {chromium} from "@playwright/test";
import assert from "node:assert/strict";
const base=process.env.AIWA_BASE||"http://127.0.0.1:3017";
const browser=await chromium.launch({channel:"msedge"});
try {
for(const locale of ["en","ar"]){
for(const width of [1440,390]){
const [a,b]=await Promise.all(["before","after"].map(p=>sharp("docs/AIWA-V2/evidence/"+p+"/"+locale+width+"-hero.png").removeAlpha().raw().toBuffer()));
assert.equal(a.length,b.length);
let changed=0;
for(let i=0;i<a.length;i+=3)if([0,1,2].some(c=>Math.abs(a[i+c]-b[i+c])>12))changed++;
console.log(locale,width,changed,"pixels >12 /",a.length/3);
}
const page=await browser.newPage({viewport:locale==="en"?{width:1440,height:900}:{width:390,height:844}});
await page.goto(base+"/"+locale+"/menu#aiwa-showroom",{waitUntil:"networkidle"});
await page.waitForSelector(".m3d-stage[data-live=true]");
await page.waitForTimeout(1800);
console.log(locale,"hash top",await page.locator("#aiwa-showroom").evaluate(el=>el.getBoundingClientRect().top));
await page.evaluate(()=>window.scrollTo({top:0,behavior:"instant"}));
await page.waitForTimeout(1000);
for(const n of [2,3,4,1]){
await page.locator(".m3d-chapters button").nth(n-1).click();
await page.waitForSelector('.m3d-film[data-scene="'+n+'"]');
await page.waitForTimeout(700);
}
console.log(locale,"all chapters");
await page.close();
}
}finally{await browser.close()}
