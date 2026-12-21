#!/usr/bin/env node
// Adds (or removes) a Claude Code hook in this project so every saved HTML/CSS/JSX file is floor-checked.
//   node install-hook.mjs            add the hook to ./.claude/settings.json (keeps existing settings)
//   node install-hook.mjs --remove   take it out again
//   node install-hook.mjs --print    show the JSON without writing
// Only run this when the user asks for automatic checks: it changes the project's configuration.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const lint = path.join(path.dirname(fileURLToPath(import.meta.url)), "lint-static.mjs");
const settingsPath = path.join(process.cwd(), ".claude", "settings.json");
const MARK = "interactive-web-mvp:lint-static";
const hook = { matcher: "Edit|Write|MultiEdit", hooks: [{ type: "command", command: `node "${lint.replace(/\\/g, "/")}" --hook --tag=${MARK}` }] };

const settings = fs.existsSync(settingsPath) ? JSON.parse(fs.readFileSync(settingsPath, "utf8")) : {};
settings.hooks ||= {}; settings.hooks.PostToolUse ||= [];
settings.hooks.PostToolUse = settings.hooks.PostToolUse.filter((h) => !JSON.stringify(h).includes(MARK));
if (!process.argv.includes("--remove")) settings.hooks.PostToolUse.push(hook);
if (!settings.hooks.PostToolUse.length) delete settings.hooks.PostToolUse;
if (!Object.keys(settings.hooks).length) delete settings.hooks;

if (process.argv.includes("--print")) { console.log(JSON.stringify(settings, null, 2)); process.exit(0); }
fs.mkdirSync(path.dirname(settingsPath), { recursive: true });
fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2) + "\n");
console.log(process.argv.includes("--remove")
  ? `Removed the floor-check hook from ${settingsPath}.`
  : `Added a PostToolUse hook to ${settingsPath}: every edited .html/.css/.jsx/.tsx/.vue/.svelte file is checked by lint-static.mjs, and problems are sent back to the agent to fix. Remove with --remove. Restart the session if hooks don't fire yet.`);
