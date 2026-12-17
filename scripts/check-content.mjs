import { readdir, readFile } from "node:fs/promises";
import matter from "gray-matter";

const files = (await readdir("content/articles")).filter((file) => file.endsWith(".md")).sort();
const errors = [];
const slugs = new Set();

for (const file of files) {
  const slug = file.replace(/\.md$/, "");
  const parsed = matter(await readFile(`content/articles/${file}`, "utf8"));
  const words = (parsed.content.match(/[A-Za-z0-9']+/g) ?? []).length;
  const data = parsed.data;
  slugs.add(slug);
  if (words < 800 || words > 1500) errors.push(`${file}: ${words} words (want 800-1500)`);
  if (typeof data.title !== "string" || data.title.length > 70) errors.push(`${file}: title length`);
  if (typeof data.description !== "string" || data.description.length < 80 || data.description.length > 170) {
    errors.push(`${file}: description length ${data.description?.length ?? 0}`);
  }
  if (!Array.isArray(data.faqs) || data.faqs.length < 3) errors.push(`${file}: need at least 3 faqs`);
  if (!parsed.content.includes("| ---") && !parsed.content.includes("|---")) errors.push(`${file}: missing a table`);
  if (/amazon\.[^)\s]*tag=/i.test(parsed.content)) errors.push(`${file}: affiliate tag`);
}

if (files.length < 6 || files.length > 8) errors.push(`article count ${files.length}`);

for (const file of files) {
  const parsed = matter(await readFile(`content/articles/${file}`, "utf8"));
  for (const related of parsed.data.related ?? []) {
    if (!slugs.has(related)) errors.push(`${file}: related slug missing ${related}`);
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`check: ${files.length} articles ok`);
