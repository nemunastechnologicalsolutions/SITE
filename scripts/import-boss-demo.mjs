// Manual step: turns the single-file BOSS demo into files the site's security policy allows.
// Usage: node scripts/import-boss-demo.mjs path/to/boss-demo.html
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
const source = await readFile(process.argv[2], "utf8");
const output = new URL("../public/business-os/demo/", import.meta.url);
const styles = [], scripts = [];
let clips = "";
let html = source
  .replace(/<script type="application\/json" id="clips">([\s\S]*?)<\/script>\n?/, (_, json) => (clips = JSON.stringify(JSON.parse(json)), ""))
  .replace(/<style>([\s\S]*?)<\/style>/g, (_, css) => (styles.push(css.trim()), ""))
  .replace(/<script>([\s\S]*?)<\/script>/g, (_, js) => (scripts.push(js.trim()), ""))
  .replace(/<link[^>]+fonts\.(?:googleapis|gstatic)\.com[^>]*>\n?/g, "")
  .replace(/<meta name="claude:search"[^>]*>\n?/, "")
  .replace(/<claude-share><\/claude-share>/g, "");
if (!clips || !styles.length || scripts.length !== 1) throw new Error("The demo's structure changed. Check this script.");
if (/<script|https?:\/\//.test(html)) throw new Error("The demo loads something this site would block.");
// Browsers keep these files for hours, so a new demo needs new addresses.
const v = createHash("sha256").update(source).digest("hex").slice(0, 8);
html = html
  .replace("</head>", `<meta name="robots" content="noindex">\n<link rel="stylesheet" href="demo.css?v=${v}">\n</head>`)
  .replace("</body>", `<script src="voice.js?v=${v}"></script>\n<script src="demo.js?v=${v}"></script>\n</body>`);
const font = '@font-face{font-family:Inter;src:url("../inter.woff2") format("woff2");font-weight:100 900;font-display:swap}\n';
// scrollIntoView and focus would also scroll the page around the frame, so keep it inside the demo.
const contain = `Element.prototype.scrollIntoView=function({behavior="auto",inline}={}){
 const box=this.closest(inline?"nav":"#log");if(!box)return;
 const a=this.getBoundingClientRect(),b=box.getBoundingClientRect();
 box.scrollTo(inline?{left:box.scrollLeft+a.left-b.left-(b.width-a.width)/2,behavior}:{top:box.scrollTop+a.top-b.top,behavior});
};
const focus=HTMLElement.prototype.focus;HTMLElement.prototype.focus=function(o){focus.call(this,{...o,preventScroll:true})};
`;
// The demo focuses its first button after the intro. In a frame that would pull focus off the page.
const grab = "if(c.contains(document.activeElement)";
if (!scripts[0].includes(grab)) throw new Error("The demo's intro changed. Check that it does not take focus.");
scripts[0] = scripts[0].replace(grab, "if(document.hasFocus()&&c.contains(document.activeElement)").replace("||document.activeElement===document.body)", "||document.hasFocus()&&document.activeElement===document.body)");
const lookup = "JSON.parse($('#clips').textContent)";
if (!scripts[0].includes(lookup) || !scripts[0].includes("const hush=")) throw new Error("The demo's voice changed. Check how it finds its clips and goes quiet.");
scripts[0] = scripts[0].replace(lookup, "BOSS_CLIPS");
// The page asks the demo to go quiet when the ad opens.
const quiet = `addEventListener("message",e=>{if(e.source===parent&&e.data==="boss-quiet")hush()});`;
scripts[0] = scripts[0].replace("const hush=", `${quiet}\n$&`);
await mkdir(output, { recursive: true });
await writeFile(new URL("index.html", output), html);
await writeFile(new URL("demo.css", output), font + styles.join("\n") + "\n");
await writeFile(new URL("demo.js", output), contain + scripts[0] + "\n");
await writeFile(new URL("voice.js", output), `const BOSS_CLIPS=${clips};\n`);
