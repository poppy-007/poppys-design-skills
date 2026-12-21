#!/usr/bin/env node
// Browser verification of the authored starter using actual pinned Liquid Glass UI.
import fs from "node:fs";
import path from "node:path";
import { launchChromium, serve } from "./browser-runtime.mjs";

const args=process.argv.slice(2);
const target=args[0];
const opt=name=>{const i=args.indexOf("--"+name);return i<0?undefined:args[i+1]};
if(!target||target.startsWith("--"))throw Error("usage: node verify-liquid-glass.mjs <starter dist/index.html or URL> [--out directory] [--chrome path] [--software-gpu]");
const local=/^https?:/.test(target)?null:await serve(target);
const url=local?.url||target;
const browser=await launchChromium({chrome:opt("chrome"),softwareGPU:args.includes("--software-gpu")});
const out=opt("out");
if(out)fs.mkdirSync(out,{recursive:true});
const results=[];
const page=await browser.newPage({viewport:{width:1280,height:880},reducedMotion:"no-preference"});
const errors=[];
page.on("pageerror",e=>errors.push(e.message));
page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
const nav=page.getByRole("navigation",{name:"Experiment"});
const stage=page.locator("#stage");
const button=(name)=>stage.getByRole("button",{name,exact:true});
const result=async text=>{
 await page.waitForFunction(v=>document.querySelector("#result")?.textContent===v,text,{timeout:5000});
};
const check=(condition,message)=>{if(!condition)throw Error(message)};
async function ready(){
 await page.waitForFunction(()=>[...document.querySelectorAll("#stage [data-glass-ready] canvas")].some(c=>c.width>4&&c.height>4),null,{timeout:7000});
}
async function pixels(){
 return stage.evaluate(el=>{
  const canvas=[...el.querySelectorAll("[data-glass-ready] canvas")].find(c=>c.width>4&&c.height>4);
  if(!canvas)return null;
  const ctx=canvas.getContext("2d");
  if(!ctx)return null;
  const px=ctx.getImageData(0,0,canvas.width,canvas.height).data;
  let count=0;
  for(let i=3;i<px.length;i+=4)if(px[i]>10)count++;
  return {count,url:canvas.toDataURL()};
 });
}
const cases=[
 ["Press",async()=>{await ready();const a=await pixels();check(a?.count>100,"Renderer did not draw opaque pixels");await button("Explore").click();await result("Pressed");}],
 ["Async action",async()=>{await button("Save sample").click();await result("Saved");check(!!await page.evaluate(()=>localStorage.getItem("liquid-glass-study")),"Async save did not persist");}],
 ["Tabs",async()=>{await stage.getByText("Far",{exact:true}).click();await result("far");}],
 ["Badge",async()=>{await ready();check((await pixels())?.count>100,"Badge glass pixels missing");}],
 ["Slide to confirm",async()=>{const thumb=stage.locator('[data-glass-slide="thumb"]');const bar=stage.getByRole("slider",{name:"Slide to confirm"});const a=await thumb.boundingBox(),b=await bar.boundingBox();await page.mouse.move(a.x+a.width/2,a.y+a.height/2);await page.mouse.down();await page.mouse.move(b.x+b.width*.35,a.y+a.height/2,{steps:12});await page.mouse.up();await result("Ready");await page.waitForTimeout(700);const t=await thumb.boundingBox();await page.mouse.move(t.x+t.width/2,t.y+t.height/2);await page.mouse.down();await page.mouse.move(b.x+b.width+10,t.y+t.height/2,{steps:24});await page.mouse.up();await result("Confirmed");}],
 ["Frosted card",async()=>{await ready();const a=await pixels();await button("Change light").click();await page.waitForTimeout(400);const b=await pixels();check(a?.count>100&&b?.count>100&&a.url!==b.url,"Live backdrop did not change rendered glass");}],
 ["Toolbar",async()=>{await button("Next frame").click();await result("Next");}],
 ["Range slider",async()=>{const slider=stage.getByRole("slider");await slider.focus();await page.keyboard.press("ArrowRight");await result("41");}],
 ["Switch",async()=>{await stage.getByRole("switch").click();await result("Off");}],
 ["Checkbox",async()=>{await stage.getByRole("checkbox").click();await result("Unchecked");}],
 ["Select",async()=>{await stage.getByRole("combobox").click();await page.getByRole("option",{name:"Far",exact:true}).click();await result("far");}],
 ["Dropdown",async()=>{await button("Actions").click();await page.getByRole("menuitem",{name:"Duplicate",exact:true}).click();await result("Duplicated");}],
 ["Popover",async()=>{await button("Details").click();await page.getByRole("button",{name:"Done",exact:true}).click();await result("Closed");}],
 ["Menu",async()=>{await button("More").click();await page.getByRole("menuitem",{name:"Archive",exact:true}).click();await result("Archived");}],
 ["Search",async()=>{const input=stage.locator("input").first();await input.fill("Dawn");await page.getByText("Dawn",{exact:true}).click();await result("Dawn");}],
 ["Input",async()=>{await stage.locator("input").first().fill("Studio");await result("Studio");await stage.getByRole("button",{name:"Clear scene name"}).click();await result("Cleared");}],
 ["Dialog",async()=>{await button("Review sample").click();await page.getByRole("dialog").waitFor();await page.getByRole("button",{name:"Apply",exact:true}).click();await result("Applied");await page.getByRole("dialog").waitFor({state:"hidden"});}],
 ["Accordion",async()=>{await button("Optics").click();await result("optics");await button("Optics").click();await result("Closed");}],
 ["Toast",async()=>{await button("Notify").click();await result("Notified");await page.getByText("Sample saved",{exact:true}).waitFor();}],
 ["Date reel",async()=>{const spin=stage.getByRole("spinbutton").first();await spin.focus();await page.keyboard.press("ArrowUp");await page.waitForFunction(()=>document.querySelector("#result")?.textContent?.startsWith("2026-"),null,{timeout:5000});}],
 ["Page sweep",async()=>{await button("Change scene").click();await result("Transitioned");}]
];
try {
 await page.goto(url,{waitUntil:"domcontentloaded"});
 for(const [name,test] of cases){
  try{
   await nav.getByRole("button",{name,exact:true}).click();
   await page.getByRole("heading",{name,exact:true}).waitFor();
   await test();
   if(out)await page.screenshot({path:path.join(out,name.toLowerCase().replace(/ /g,"-")+".png")});
   results.push({name,pass:true});console.log("PASS "+name);
  }catch(error){
   results.push({name,pass:false,error:error.message});
   console.log("FAIL "+name+": "+error.message.split("\n")[0]);
   if(out)await page.screenshot({path:path.join(out,name.toLowerCase().replace(/ /g,"-")+"-fail.png")});
   await page.reload({waitUntil:"domcontentloaded"});
  }
 }
  const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:"reduce"});
  mobile.on("pageerror",e=>errors.push(e.message));
  try{
    await mobile.goto(url,{waitUntil:"domcontentloaded"});
    await mobile.locator("#stage").getByRole("button",{name:"Explore"}).tap();
    await mobile.waitForFunction(()=>document.querySelector("#result")?.textContent==="Pressed");
    const sizes=await mobile.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);
    check(sizes[0]<=sizes[1]+1,"Mobile viewport has page overflow");
    results.push({name:"390px touch emulation + reduced motion",pass:true});
    console.log("PASS 390px touch emulation + reduced motion");
    if(out)await mobile.screenshot({path:path.join(out,"mobile.png")});
  }catch(e){results.push({name:"390px touch emulation + reduced motion",pass:false,error:e.message});console.log("FAIL mobile: "+e.message)}
  finally{await mobile.close()}
  const fallback=await browser.newPage({viewport:{width:1100,height:800},reducedMotion:"reduce"});
  fallback.on("pageerror",e=>errors.push(e.message));
  try{
    // Test-only capability simulation before the authored starter initializes.
    await fallback.addInitScript(()=>{
      const native=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(type,...args){
        return type==="webgl2"||type==="webgl"||type==="experimental-webgl"?null:native.call(this,type,...args);
      };
    });
    await fallback.goto(url,{waitUntil:"domcontentloaded"});
    const press=fallback.locator("#stage").getByRole("button",{name:"Explore"});
    await press.click();
    await fallback.waitForFunction(()=>document.querySelector("#result")?.textContent==="Pressed");
    check(await press.isVisible(),"CSS fallback button is invisible");
    check(await fallback.locator("#stage [data-glass-ready]").count()===0,"Expected missing-WebGL CSS fallback");
    await fallback.getByRole("navigation",{name:"Experiment"}).getByRole("button",{name:"Switch",exact:true}).click();
    await fallback.locator("#stage").getByRole("switch").click();
    await fallback.waitForFunction(()=>document.querySelector("#result")?.textContent==="Off");
    results.push({name:"Missing WebGL2 fallback",pass:true});console.log("PASS Missing WebGL2 fallback");
    if(out)await fallback.screenshot({path:path.join(out,"fallback.png")});
  }catch(e){results.push({name:"Missing WebGL2 fallback",pass:false,error:e.message});console.log("FAIL fallback: "+e.message)}
  finally{await fallback.close()}
}finally{await page.close();await browser.close();local?.close()}
const report={results,errors};
if(out)fs.writeFileSync(path.join(out,"report.json"),JSON.stringify(report,null,2));
console.log(results.filter(x=>x.pass).length+"/"+results.length+" passed; browser errors "+errors.length);
for(const error of errors)console.log(error);
process.exitCode=results.every(x=>x.pass)&&!errors.length?0:1;
