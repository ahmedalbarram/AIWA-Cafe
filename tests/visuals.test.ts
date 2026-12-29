import {it,expect} from "vitest";
import {readFileSync} from "node:fs";
import {products} from "../src/data/catalog";
import {visuals,visualById,idFor} from "../src/data/product-visuals";
it("matches the actual catalog once per ID with local WebP alternatives and valid GLBs",()=>{
 expect(visuals.map(v=>v.id).sort()).toEqual(products.map(p=>p.id).sort());
 expect(visualById.size).toBe(64);
 const checkedGlbs=new Set<string>();
 for(const v of visuals){
 expect(readFileSync("public"+v.poster).toString("ascii",8,12)).toBe("WEBP");
 expect(v.provenance.length).toBe(v.models.length);
 expect(v.camera.distance).toBeGreaterThan(0);
 if(v.paired)expect(visualById.get(idFor(v.paired))?.family).toBe("biscuit");
 for(const modelPath of v.models){
  if(checkedGlbs.has(modelPath))continue;
  const buf=readFileSync("public"+modelPath);
  expect(buf.toString("ascii",0,4)).toBe("glTF");
  expect(buf.readUInt32LE(8)).toBe(buf.length);
  const gltf=JSON.parse(buf.toString("utf8",20,20+buf.readUInt32LE(12)));
  expect(gltf.meshes.length).toBeGreaterThan(0);
  checkedGlbs.add(modelPath);
 }
 }
});
