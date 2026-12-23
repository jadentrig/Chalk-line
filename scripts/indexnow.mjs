import { readdir } from "node:fs/promises";
import path from "node:path";

const host = "jadentrig.github.io";
const origin = "https://jadentrig.github.io/Chalk-line";
const key = "0e5ed65c8722b1969e3afa833c522310";
const keyLocation = `${origin}/${key}.txt`;

const articleDir = path.join(process.cwd(), "content", "articles");
const files = (await readdir(articleDir)).filter((file) => file.endsWith(".md")).sort();
const paths = [
  "/",
  "/calculators/",
  "/calculators/stud-plate-board-foot/",
  "/calculators/stair-stringer/",
  "/calculators/roof-pitch-rafter/",
  "/calculators/miter-bevel/",
  "/calculators/siding-rip-reveal/",
  "/calculators/concrete/",
  "/calculators/deck-board-spacing/",
  "/calculators/sheathing-siding-quantity/",
  "/angle-pack/",
  "/about/",
  "/contact/",
  "/privacy/",
  "/disclosure/",
  ...files.map((file) => `/articles/${file.replace(/\.md$/, "")}/`),
];
const urlList = paths.map((item) => `${origin}${item}`);

const response = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host, key, keyLocation, urlList }),
});
const text = await response.text();
console.log(response.status, text.slice(0, 500));
if (!response.ok) process.exit(1);
