#!/usr/bin/env node
// Copy the released, pinned Liquid Glass UI registry files without modifying their contents.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const vendor=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"../assets/vendor/liquid-glass");
const manifest=JSON.parse(fs.readFileSync(path.join(vendor,"registry-manifest.json"),"utf8"));
const args=process.argv.slice(2);
const option=name=>{const i=args.indexOf("--"+name);return i<0?undefined:args[i+1]};
if(args.includes("--list")){
 for(const [name,item] of Object.entries(manifest.items))console.log(name.padEnd(18)+item.title+" ("+item.files.length+" files)");
 process.exit(0);
}
const out=option("out");
if(!out||out.startsWith("--")){
 console.error("usage: node copy-liquid-glass.mjs --out <source/components/liquid-glass> [--items button,tabs,...] [--print] | --list");
 process.exit(2);
}
const requested=(option("items")||"liquid-glass").split(",").map(n=>n.trim()).filter(Boolean);
const items=requested.map(name=>{
 const item=manifest.items[name];
 if(!item)throw Error("Unknown Liquid Glass registry item: "+name+". Use --list.");
 return item;
});
const rels=[...new Set(items.flatMap(item=>item.files))].sort();
const dependencies=[...new Set(items.flatMap(item=>item.dependencies))].sort();
const root=path.resolve(out);
const hash=buf=>createHash("sha256").update(buf).digest("hex");
const plan=rels.map(rel=>{
 const source=path.join(vendor,"components",rel);
 const bytes=fs.readFileSync(source);
 if(hash(bytes)!==manifest.files[rel])throw Error("Pinned vendor checksum mismatch: "+rel);
 return {rel,target:path.join(root,rel),bytes};
});
plan.push({rel:"LICENSE",target:path.join(root,"LICENSE"),bytes:fs.readFileSync(path.join(vendor,"LICENSE"))});
function assertDirectoryChain(destination){
 for(let folder=path.dirname(destination);;folder=path.dirname(folder)){
  if(fs.existsSync(folder)&&!fs.statSync(folder).isDirectory())throw Error("Expected directory: "+folder);
  if(fs.existsSync(folder)&&fs.lstatSync(folder).isSymbolicLink())throw Error("Destination contains a symbolic link: "+folder);
  if(path.dirname(folder)===folder)break;
 }
}
const conflicts=[];
for(const file of plan){
 assertDirectoryChain(file.target);
 if(fs.existsSync(file.target)){
  const stat=fs.lstatSync(file.target);
  if(!stat.isFile()||stat.isSymbolicLink()||!fs.readFileSync(file.target).equals(file.bytes))conflicts.push(file.rel);
 }
}
if(conflicts.length)throw Error("Preserve the existing implementation. Conflicting files: "+conflicts.join(", "));
console.log("Liquid Glass UI · pinned "+manifest.commit.slice(0,12));
console.log(requested.join(", ")+" — "+rels.length+" official files + MIT LICENSE");
console.log("Destination: "+root);
if(dependencies.length)console.log("Registry dependencies (install with your project's package manager): "+dependencies.join(" "));
console.log("Requirements: React 19, Tailwind CSS 4, @/ alias where project examples use it.");
if(args.includes("--print")){for(const f of plan)console.log(f.rel);process.exit(0)}
let copied=0;
for(const file of plan){
 if(fs.existsSync(file.target))continue;
 fs.mkdirSync(path.dirname(file.target),{recursive:true});
 fs.writeFileSync(file.target,file.bytes,{flag:"wx"});copied++;
}
console.log("Copied "+copied+" files; "+(plan.length-copied)+" identical files already present.");
