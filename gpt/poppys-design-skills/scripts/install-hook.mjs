#!/usr/bin/env node
// Explicit optional advisory Codex hook. Never installs itself during an ordinary build.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const lint = path.join(path.dirname(fileURLToPath(import.meta.url)), "lint-static.mjs");
const settingsPath = path.join(process.cwd(), ".codex", "hooks.json");
const mark = "interactive-web-mvp:lint-static-codex";
const quote = s => "'" + s.replace(/'/g, "'\\''") + "'";
const windowsQuote = s => "'" + s.replace(/'/g, "''") + "'";
const hook = {
  matcher: "^apply_patch$",
  hooks: [{
    type: "command",
    command: "node " + quote(lint) + " --hook --tag=" + mark,
    commandWindows: "& node " + windowsQuote(lint) + " --hook --tag=" + mark,
    timeout: 10,
    statusMessage: "Checking edited interface files",
  }],
};
const args = new Set(process.argv.slice(2));
if ([...args].some(arg => !["--remove","--print"].includes(arg))) throw new Error("usage: node install-hook.mjs [--print] [--remove]");
const exists=fs.existsSync(settingsPath);
const settings=exists?JSON.parse(fs.readFileSync(settingsPath,"utf8")):{};
settings.hooks ||= {};
const groups=settings.hooks.PostToolUse || [];
if(!Array.isArray(groups))throw new Error("Existing PostToolUse is not an array; preserve and review the configuration.");
// Preserve every unrelated group and handler, even if a group mixes entries.
settings.hooks.PostToolUse=groups.map(group=>({...group,hooks:(group.hooks||[]).filter(handler=>!(handler.command||"").includes(mark))})).filter(group=>group.hooks.length);
if(!args.has("--remove"))settings.hooks.PostToolUse.push(hook);
if(!settings.hooks.PostToolUse.length)delete settings.hooks.PostToolUse;
if(!Object.keys(settings.hooks).length)delete settings.hooks;
if(args.has("--print")){console.log(JSON.stringify(settings,null,2));process.exit(0);}
if(args.has("--remove")&&!exists){console.log("No project hook configuration to change.");process.exit(0);}
fs.mkdirSync(path.dirname(settingsPath),{recursive:true});
fs.writeFileSync(settingsPath,JSON.stringify(settings,null,2)+"\n");
console.log((args.has("--remove")?"Removed the skill hook from ":"Added the optional skill hook to ")+settingsPath+". Review the host's normal hook trust prompts.");
