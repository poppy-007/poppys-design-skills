import { readFile, writeFile } from "node:fs/promises";
import { build } from "esbuild";
const result = await build({
  entryPoints: ["lab.mjs"],
  bundle: true,
  format: "iife",
  write: false,
  target: "es2022",
  legalComments: "inline",
});
const html = await readFile("lab.html", "utf8");
const css = await readFile("lab.css", "utf8");
await writeFile(
  "motion-lab.html",
  html
    .replace(
      /<link rel="stylesheet" href="\.\/lab.css"\s*\/?\s*>/,
      () => "<style>" + css + "</style>",
    )
    .replace(
      '<script type="module" src="./lab.mjs"></script>',
      () =>
        "<script>" +
        result.outputFiles[0].text.replace(/<\/script/gi, "<\\/script") +
        "</script>",
    ),
);
