import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const browser=await chromium.launch({channel:'msedge'})
const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2})
const base=process.env.AIWA_BASE||'http://127.0.0.1:3001'
try{
await page.goto(base+'/en')
await page.waitForSelector('[data-live=true]')
await page.waitForTimeout(600)
const result=await page.evaluate(async()=>{
const canvas=document.querySelector('canvas')
const gl=canvas.getContext('webgl2')
const times=[]
let previous=performance.now()
for(let i=0;i<24;i++){
if(i%6===0){
const s=document.querySelector('.stage')
s?.dispatchEvent(new PointerEvent('pointermove',{clientX:120+i*4,pointerId:1,bubbles:true}))
}
await new Promise(resolve=>requestAnimationFrame(resolve))
const now=performance.now()
times.push(now-previous);previous=now
}
times.sort((a,b)=>a-b)
return {renderer:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL||gl.RENDERER),viewport:[innerWidth,innerHeight],buffer:[canvas.width,canvas.height],calls:canvas.dataset.calls,medianFrameMs:times[12],p95FrameMs:times[22],bytes:performance.getEntriesByType('resource').filter(e=>e.name.includes('/product/')).map(e=>[e.name.split('/').pop(),e.encodedBodySize])}
})
await page.evaluate(()=>window.scrollTo(0,400))
await page.waitForTimeout(350)
await page.evaluate(()=>window.scrollTo(0,0))
await page.waitForTimeout(350)
await page.evaluate(()=>document.querySelector('canvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
await page.waitForSelector('[data-live=false]')
assert(await page.locator('.stage img').evaluate(img=>img.naturalWidth>0))
await page.emulateMedia({reducedMotion:'reduce'})
await page.reload()
await page.waitForTimeout(900)
assert.equal(await page.locator('canvas').count(),0)
await page.getByRole('link',{name:/01.*Coffee/}).click()
await page.waitForSelector('.products article')
assert.equal(await page.locator('.products article').count(),18)
console.log(result)
fs.writeFileSync('docs/product-profile.json',JSON.stringify(result,null,2))
}finally{await browser.close()}
