import {visuals} from "../../src/data/product-visuals.ts";
import fs from "node:fs";
import assert from "node:assert/strict";
const catalog=JSON.parse(fs.readFileSync("src/data/catalog.json","utf8"));
const media=new Map(),rows=[];
let count=0;
for(const v of visuals){
 const p=catalog.find(p=>p.id===v.id);assert(p);
 const done=fs.existsSync("docs/AIWA-V2/evidence/batch-"+v.batch+"/"+v.id+".jpg");
 if(done)count++;
 for(const path of v.models){
 if(!fs.existsSync("public"+path)){assert(!done);continue}
 const b=fs.readFileSync("public"+path);assert.equal(b.readUInt32LE(8),b.length);
 const gltf=JSON.parse(b.toString("utf8",20,20+b.readUInt32LE(12)));
 assert(gltf.meshes.length>0);
 media.set(path,[b.length,gltf.meshes.length,v.provenance[v.models.indexOf(path)]]);
 }
 rows.push([v.id,p.name.en,v.batch,done?"Live tested":v.prototype>=0?"Stage 2":"Poster pending live",v.family,v.animation,v.body+" / "+v.feature,v.preset+" "+v.rim,v.camera.distance+" / "+v.camera.elevation,v.models.map(s=>s.split("/").pop()).join(", "),fs.statSync("public"+v.poster).size].join(" | "));
}
assert.equal(new Set(visuals.map(v=>v.id)).size,catalog.length);
const summary=count+"/64 Stage 3 previews verified. "+(64-count)+" pending. All 64 have existing Blender posters at public/menu-3d/{ID}.webp. Paths in models column are planned until tested.";
console.log(summary);
fs.writeFileSync("docs/AIWA-V2/COVERAGE.md",["# Stage 3 coverage",summary,"","ID | Product | Batch | State | Family | Motion | Base / accent | Set / rim | Camera distance / height | Models in public/product | Poster bytes","---|---|---|---|---|---|---|---|---|---|---",...rows,"","Path | Bytes | Meshes | Source","---|---:|---:|---",...[...media].map(([p,m])=>[p,...m].join(" | ")),""].join("\n"));
