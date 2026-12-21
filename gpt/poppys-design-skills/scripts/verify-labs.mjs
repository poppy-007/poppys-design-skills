#!/usr/bin/env node
// Run the bundled browser studies in a disposable Chromium browser.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { launchChromium, serve } from "./browser-runtime.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "assets");
const args = process.argv.slice(2);
const opt = (name, fallback) => { const i=args.indexOf("--"+name); return i<0?fallback:args[i+1]; };
const out = opt("out",null);
if(out)fs.mkdirSync(out,{recursive:true});
const labs = [
  { name:"Render Lab", file:"render-core/lab.html", suffix:"?nofallback", button:"#check", result:"#result", expected:"All checks passed.", checks:16, ready:page=>page.waitForFunction(()=>Boolean(window.__stage)) },
  { name:"Form Lab", file:"creative-core/lab.html", button:"#check", result:"#summary", expected:"29 / 29 passed" },
  { name:"Motion Lab", file:"motion-core/motion-lab.html", button:"#run", result:"#summary", expected:"38 / 38 passed" },
];
const chosen=opt("lab",null);
const list=chosen?labs.filter(l=>l.name.toLowerCase().startsWith(chosen.toLowerCase())):labs;
if(!list.length)throw Error("Unknown lab. Use --lab render, form or motion.");
const browser=await launchChromium({chrome:opt("chrome",process.env.CHROME_PATH),softwareGPU:args.includes("--software-gpu")});
let failed=false;
const results=[];
try {
  for(const lab of list){
    const served=await serve(path.join(root,lab.file));
    const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:"no-preference"});
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    page.on("console",msg=>{if(msg.type()==="error")errors.push(msg.text())});
    let result="",pass=false;
    try{
      await page.goto(served.url+(lab.suffix||""),{waitUntil:"domcontentloaded"});
      await lab.ready?.(page);
      await page.locator(lab.button).click();
      await page.waitForFunction(selector=>{
        const text=document.querySelector(selector)?.textContent||"";
        return /passed\.|Some checks failed\.|\d+\s*\/\s*\d+\s+passed/.test(text);
      },lab.result,{timeout:120000});
      result=await page.locator(lab.result).innerText();
      pass=result.includes(lab.expected)&&errors.length===0;
      if(out)await page.screenshot({path:path.join(out,lab.name.toLowerCase().replace(/\s+/g,"-")+".png"),fullPage:true});
    }catch(e){errors.push(e.message)}
    finally{await page.close();served.close()}
    failed ||= !pass;
    results.push({lab:lab.name,pass,result,errors});
    console.log((pass?"PASS ":"FAIL ")+lab.name+": "+result);
    if(errors.length)console.log(errors.join("\n"));
  }
} finally {await browser.close()}
if(out)fs.writeFileSync(path.join(out,"report.json"),JSON.stringify(results,null,2));
process.exitCode=failed?1:0;
