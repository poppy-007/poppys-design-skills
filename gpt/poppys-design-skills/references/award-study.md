# Award-site study and multi-concept exploration

Before deciding a direction for a page that has to impress (Persuade or Experience), look at what is winning now, then explore more than one concept. The Awwwards MCP server makes that fast and evidence-based when it is installed; without it, the same procedure runs on the bundled [reference atlas](reference-atlas.md), `refs.mjs sources sites` and a browser.

## 1. The Awwwards MCP (optional tool)

awwwards-mcp (https://github.com/INSANE0777/Awwwards-mcp, MIT, free, no account or key, Node 22.13+) searches Awwwards' winners with screenshots and per-site "design DNA" (palette, type, stack, awards), and measures any live URL: page bands, scroll and hover motion census, motion DNA (GSAP/ScrollTrigger use, easing vocabulary), WebGL program capture, design tokens, accessibility and image evidence, and a build-vs-reference score.

Install once, only when the user wants it (it is their machine):

```
claude mcp add awwwards -- npx -y awwwards-mcp        # Claude Code
codex mcp add awwwards -- npx -y awwwards-mcp         # Codex
# browser tools (captures, motion, structure) need a global install, then point the client at `awwwards-mcp`:
npm install -g awwwards-mcp playwright ffmpeg-static && npm exec --global -- playwright install chromium
```

**Use terms.** Several of its tools are marked "personal, non-commercial inspiration use" because the content is Awwwards'. So: study, never ship. No Awwwards screenshot, video, copy or asset goes into the user's site, and no reference is copied. You take mechanisms (how a section is built, how motion is paced), never looks, exactly as the [design brief](design-brief.md) already says. `capture_scene_3d` asset downloads require the user's own rights: don't use them for someone else's site.

The tools that matter for us:

| Step | Tool | What you get |
|---|---|---|
| Vocabulary | `list_categories` | Every colour, tag, technology and award filter (sotd, soty, ecommerce, portfolio…) |
| Search | `search_sites` (1 to 3 filters), `search_elements` (hero, footer, pricing, 404) | Shortlist with inline screenshots |
| Shortlist from criteria | `shortlist_references` (1 to 6 must/nice criteria) | 3 to 5 references with evidence and unknowns, an offline dossier |
| Synthesise | `create_design_brief` (2 to 5 slugs + the goal) | Shared signals, deliberate outliers, an interaction plan with evidence-backed motion cues |
| Look properly | `capture_live_site` (desktop and `viewport: "mobile"`), `record_site_motion` (filmstrip + motion evidence sheet) | The whole page, not the hero-only thumbnail; motion as frames |
| Learn the mechanism | `analyze_scroll_map`, `analyze_hover_census`, `get_motion_dna`, `analyze_page_structure` | Which elements animate, triggers, scrub/pin, easing and durations, the band map |
| Check your build | `analyze_page_structure` on reference and build, `verify_build` | Band-by-band comparison and a structure + motion score (use with [match mode](render-engine.md#match-mode-building-to-a-reference) only when the user asked to match) |

Rules from its own playbook worth keeping: design from full-page captures, not thumbnails or element posters (posters are single frames and hide motion); study motion as per-element filmstrips before writing animation code; treat empty interaction fields as missing evidence, never invent timings; compare band maps, not total heights.

## 2. Explore multiple concepts (the `variants` command, with evidence)

1. **Restate the brief as attributes:** audience, the one action, mood words turned concrete (not "premium" but "dark, editorial serif, slow scroll chapters, one WebGL object"), constraints (stack, accessibility, budget for motion).
2. **Name the rut** (design brief § 1) so the concepts avoid it.
3. **Three concepts, three different sources.** Deal three worlds (`deal.mjs world --candidates "…"`), then for each concept pull 2 or 3 references that share its direction but not each other's: different award categories, colours or tags. With the MCP: `search_sites` per concept, `create_design_brief` on each concept's shortlist. Without it: `refs.mjs sources sites`, the atlas, Godly or Awwwards in a browser.
4. **Write each concept on one card:** thesis in a line, first viewport, the signature interaction, type and palette, motion character, and the mechanism taken from each reference (with its URL). If two cards read alike, replace one.
5. **Build the three first viewports** (plus one section each) in `variants/a|b|c` and open `assets/variants.html` side by side, per [commands § variants](commands.md#variants). Recommend one with a reason; the user picks.
6. Record the winner's references in DESIGN-BRIEF.md's REFERENCES block and `deal.mjs log --world …`.

Skip all this for a narrow fix, an Operate screen or when DESIGN.md already fixes the look.
