import { useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { Field, FieldLabel } from "@ui-sdk/react/field";
import {
  GlassButton, GlassActionButton, GlassTabs, GlassBadge, GlassSlideToConfirm,
  GlassCard, GlassButtonGroup, GlassButtonGroupItem
} from "@/components/liquid-glass";
import { RangeSlider } from "@/components/liquid-glass/controls/RangeSlider";
import { Switch } from "@/components/liquid-glass/controls/Switch";
import { Checkbox } from "@/components/liquid-glass/controls/Checkbox";
import { GlassSelect } from "@/components/liquid-glass/glass-select";
import { GlassDropdownMenu, GlassDropdownMenuTrigger, GlassDropdownMenuContent, GlassDropdownMenuItem } from "@/components/liquid-glass/glass-dropdown-menu";
import { GlassPopover, GlassPopoverTrigger, GlassPopoverContent, GlassPopoverTitle, GlassPopoverClose } from "@/components/liquid-glass/glass-popover";
import { GlassMenu, GlassMenuTrigger, GlassMenuContent, GlassMenuItem } from "@/components/liquid-glass/glass-menu";
import { GlassSearch } from "@/components/liquid-glass/glass-search";
import { GlassInput } from "@/components/liquid-glass/glass-input";
import { GlassDialog, GlassDialogTrigger, GlassDialogContent, GlassDialogTitle, GlassDialogDescription, GlassDialogFooter, GlassDialogClose } from "@/components/liquid-glass/glass-dialog";
import { GlassAccordion, GlassAccordionItem, GlassAccordionTrigger, GlassAccordionContent } from "@/components/liquid-glass/glass-accordion";
import { GlassToaster, toast } from "@/components/liquid-glass/glass-toast";
import { GlassDateReel } from "@/components/liquid-glass/glass-date-reel";
import { sweepFrom, sweepPage } from "@/components/liquid-glass/glass-sweep";
import "./style.css";

const experiments = [
  ["button","Press"], ["action-button","Async action"], ["tabs","Tabs"], ["badge","Badge"],
  ["slide-to-confirm","Slide to confirm"], ["card","Frosted card"], ["button-group","Toolbar"],
  ["slider","Range slider"], ["switch","Switch"], ["checkbox","Checkbox"], ["select","Select"],
  ["dropdown-menu","Dropdown"], ["popover","Popover"], ["menu","Menu"], ["search","Search"],
  ["input","Input"], ["dialog","Dialog"], ["accordion","Accordion"], ["toast","Toast"],
  ["date-reel","Date reel"], ["sweep","Page sweep"]
] as const;

function Study({ id, tone }: { id:string; tone:string }) {
  const [result,setResult]=useState("Ready");
  const [value,setValue]=useState("near");
  const [number,setNumber]=useState(40);
  const [checked,setChecked]=useState(true);
  const [text,setText]=useState("");
  const [date,setDate]=useState("2026-12-20T09:00");
  const [opened,setOpened]=useState(false);
  const [revision,setRevision]=useState(0);
  const [surface,setSurface]=useState(false);

  async function saveSample(){
    const data=JSON.stringify({ revision: revision+1, mode:value });
    const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(data));
    localStorage.setItem("liquid-glass-study",data);
    return { data, digest };
  }
  const options=[{value:"near",label:"Near"},{value:"far",label:"Far"}];
  const selected=(next:string)=>{setValue(next);setResult(next)};
  let control:ReactNode;
  switch(id){
    case "button":
      control=<GlassButton size="lg" material="clear" tint={0} onClick={()=>setResult("Pressed")}>Explore</GlassButton>;break;
    case "action-button":
      control=<GlassActionButton material="tinted" className="bg-sky-700 text-white" onAction={async()=>{await saveSample();setResult("Saved")}} pendingLabel="Saving" successLabel="Saved" onActionError={()=>setResult("Error")}>Save sample</GlassActionButton>;break;
    case "tabs":
      control=<GlassTabs aria-label="Distance" options={options} value={value} onValueChange={selected}/>;break;
    case "badge":
      control=<GlassBadge className="bg-sky-700 text-white">New</GlassBadge>;break;
    case "slide-to-confirm":
      control=<GlassSlideToConfirm className="max-w-80" onConfirm={async()=>{await saveSample();setResult("Confirmed")}} successLabel="Confirmed" errorLabel="Try again">Slide to confirm</GlassSlideToConfirm>;break;
    case "card":
      control=<GlassCard live tint={.45} blur={0} className="w-58 p-5"><span className="text-xs">Local sample</span><div className="text-4xl font-semibold my-3">18°</div><p>Refracted backdrop</p><GlassButton size="sm" onClick={()=>setSurface(s=>!s)}>Change light</GlassButton></GlassCard>;break;
    case "button-group":
      control=<GlassButtonGroup aria-label="Frame actions" material="clear"><GlassButtonGroupItem aria-label="Previous frame" onClick={()=>setResult("Previous")}>←</GlassButtonGroupItem><GlassButtonGroupItem aria-label="Next frame" onClick={()=>setResult("Next")}>→</GlassButtonGroupItem></GlassButtonGroup>;break;
    case "slider":
      control=<div className="w-full max-w-80"><RangeSlider label="Brightness" value={number} onChange={n=>{setNumber(n);setResult(String(n))}} startIcon="none" endIcon="none"/></div>;break;
    case "switch":
      control=<Switch label="Light" checked={checked} onChange={v=>{setChecked(v);setResult(v?"On":"Off")}}/>;break;
    case "checkbox":
      control=<Checkbox label="Show grid" checked={checked} onChange={v=>{setChecked(v);setResult(v?"Checked":"Unchecked")}}/>;break;
    case "select":
      control=<GlassSelect label="Distance" value={value} options={options} onValueChange={v=>selected(v??"near")}/>;break;
    case "dropdown-menu":
      control=<GlassDropdownMenu><GlassDropdownMenuTrigger>Actions</GlassDropdownMenuTrigger><GlassDropdownMenuContent><GlassDropdownMenuItem onSelect={()=>setResult("Duplicated")}>Duplicate</GlassDropdownMenuItem></GlassDropdownMenuContent></GlassDropdownMenu>;break;
    case "popover":
      control=<GlassPopover><GlassPopoverTrigger>Details</GlassPopoverTrigger><GlassPopoverContent><GlassPopoverTitle>Backdrop</GlassPopoverTitle><GlassPopoverClose onClick={()=>setResult("Closed")}>Done</GlassPopoverClose></GlassPopoverContent></GlassPopover>;break;
    case "menu":
      control=<GlassMenu><GlassMenuTrigger>More</GlassMenuTrigger><GlassMenuContent side="bottom" align="center"><GlassMenuItem onSelect={()=>setResult("Archived")}>Archive</GlassMenuItem></GlassMenuContent></GlassMenu>;break;
    case "search":
      control=<GlassSearch label="Search light" placeholder="Search light" className="w-full max-w-80" layers={[{value:"presets", label:"Presets",icon:<span aria-hidden>⌕</span>,items:[{value:"dawn",label:"Dawn"},{value:"dusk",label:"Dusk"}]}]} onAction={item=>setResult(item.label)}/>;break;
    case "input":
      control=<Field className="w-64"><FieldLabel>Scene name</FieldLabel><GlassInput value={text} onValueChange={v=>{setText(v);setResult(v||"Cleared")}} clearable clearLabel="Clear scene name"/></Field>;break;
    case "dialog":
      control=<GlassDialog open={opened} onOpenChange={setOpened}><GlassDialogTrigger>Review sample</GlassDialogTrigger><GlassDialogContent><GlassDialogTitle>Review sample</GlassDialogTitle><GlassDialogDescription>Apply this local lighting preset?</GlassDialogDescription><GlassDialogFooter><GlassDialogClose>Cancel</GlassDialogClose><GlassDialogClose variant="solid" onClick={()=>setResult("Applied")}>Apply</GlassDialogClose></GlassDialogFooter></GlassDialogContent></GlassDialog>;break;
    case "accordion":
      control=<div className="w-full max-w-80"><GlassAccordion variant="tiles" onValueChange={v=>setResult(v.join(",")||"Closed")}><GlassAccordionItem value="optics"><GlassAccordionTrigger>Optics</GlassAccordionTrigger><GlassAccordionContent>Lens rim and backdrop refraction.</GlassAccordionContent></GlassAccordionItem></GlassAccordion></div>;break;
    case "toast":
      control=<><GlassButton onClick={()=>{toast.success("Sample saved");setResult("Notified")}}>Notify</GlassButton><GlassToaster gather={false}/></>;break;
    case "date-reel":
      control=<GlassDateReel aria-label="Sample time" value={date} minuteStep={5} intro={false} onValueChange={v=>{if(v){setDate(v);setResult(v)}}}/>;break;
    case "sweep":
      control=<GlassButton onClick={e=>{
        const change=()=>{setRevision(n=>n+1);setSurface(s=>!s);setResult("Transitioned")};
        const work=saveSample();
        if(!sweepPage({...sweepFrom(e.currentTarget), work, change, colors:["#153967","#397c9c","#86d4d5","#e2f7f2"]}))void work.then(change,()=>setResult("Error"));
      }}>Change scene</GlassButton>;break;
  }
  return <><div className={"stage "+(surface?"warm":tone)} id="stage">
    <div aria-hidden className="backdrop-art"><i/><i/><i/><i/><i/></div>
    <div className="sample">{control}</div>
    <span aria-hidden className="stage-note">{id==="card"?"Change light to test live capture":id==="sweep"?"Scene "+revision:""}</span>
  </div><output id="result" aria-live="polite">{result}</output></>;
}

function App(){
  const [id,setId]=useState<string>(experiments[0][0]);
  const [tone,setTone]=useState("cool");
  return <main>
    <header><div className="brand"><i aria-hidden/>Liquid Glass</div><a href="https://github.com/bilalgursen/liquid-glass">Upstream source</a></header>
    <section className="layout">
      <nav aria-label="Experiment">{experiments.map(([key,name])=><button key={key} aria-pressed={id===key} onClick={()=>setId(key)}>{name}</button>)}</nav>
      <article>
        <div className="heading"><h1>{experiments.find(([key])=>key===id)?.[1]}</h1><button className="plain" onClick={()=>setTone(t=>t==="cool"?"warm":"cool")}>Change backdrop</button></div>
        <Study key={id} id={id} tone={tone}/>
      </article>
    </section>
  </main>;
}
createRoot(document.getElementById("root")!).render(<App/>);