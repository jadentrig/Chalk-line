import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";

export type Faq = { q: string; a: string };

export type Article = {
  slug: string;
  title: string;
  description: string;
  date: string;
  updated: string;
  intent: string;
  related: string[];
  faqs: Faq[];
  body: string;
};

const CONTENT_DIR = path.join(process.cwd(), "content", "articles");

function asDate(value: unknown, file: string): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value)) {
    return value.slice(0, 10);
  }
  throw new Error(`${file}: missing a YYYY-MM-DD date`);
}

function asFaqs(value: unknown, file: string): Faq[] {
  if (!Array.isArray(value)) throw new Error(`${file}: faqs must be a list`);
  return value.map((item, index) => {
    if (!item || typeof item !== "object") throw new Error(`${file}: faq ${index} is invalid`);
    const record = item as Record<string, unknown>;
    if (typeof record.q !== "string" || typeof record.a !== "string") {
      throw new Error(`${file}: faq ${index} needs q and a strings`);
    }
    return { q: record.q.trim(), a: record.a.trim() };
  });
}

function asRelated(value: unknown): string[] {
  if (value == null) return [];
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

async function readArticle(fileName: string): Promise<Article> {
  const slug = fileName.replace(/\.md$/, "");
  if (!/^[a-z0-9-]+$/.test(slug)) {
    throw new Error(`${fileName}: slug must be lowercase letters, numbers, and hyphens`);
  }
  const raw = await readFile(path.join(CONTENT_DIR, fileName), "utf8");
  const parsed = matter(raw);
  const data = parsed.data as Record<string, unknown>;
  const title = typeof data.title === "string" ? data.title.trim() : "";
  const description = typeof data.description === "string" ? data.description.trim() : "";
  const intent = typeof data.intent === "string" ? data.intent.trim() : "";
  if (!title || !description || !intent) {
    throw new Error(`${fileName}: title, description, and intent are required`);
  }
  return {
    slug,
    title,
    description,
    date: asDate(data.date, fileName),
    updated: asDate(data.updated ?? data.date, fileName),
    intent,
    related: asRelated(data.related),
    faqs: asFaqs(data.faqs, fileName),
    body: parsed.content.trim(),
  };
}

export async function getArticles(): Promise<Article[]> {
  const files = (await readdir(CONTENT_DIR)).filter((file) => file.endsWith(".md")).sort();
  const articles = await Promise.all(files.map((file) => readArticle(file)));
  const readingOrder = [
    "stocking-stuffers-for-a-framer-under-30",
    "cordless-tool-gift-without-the-wrong-battery",
    "gifts-for-a-framer-under-100",
    "air-nailer-or-cordless-for-remodel-work",
    "framing-belt-for-hot-dusty-weather",
    "knee-pads-for-framing-and-sheathing",
    "january-punch-list-before-another-tool",
    "cordless-batteries-in-a-hot-truck",
  ];
  const rank = (slug: string) => {
    const index = readingOrder.indexOf(slug);
    return index === -1 ? readingOrder.length : index;
  };
  return articles.sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return rank(a.slug) - rank(b.slug) || a.slug.localeCompare(b.slug);
  });
}

export async function getArticle(slug: string): Promise<Article | null> {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  const articles = await getArticles();
  return articles.find((article) => article.slug === slug) ?? null;
}

export function publicPaths(articles: Article[]): string[] {
  return [
    "/",
    "/calculators",
    "/calculators/stud-plate-board-foot",
    "/calculators/stair-stringer",
    "/calculators/roof-pitch-rafter",
    "/calculators/miter-bevel",
    "/calculators/siding-rip-reveal",
    "/calculators/concrete",
    "/calculators/deck-board-spacing",
    "/calculators/sheathing-siding-quantity",
    "/angle-pack",
    "/about",
    "/contact",
    "/privacy",
    "/disclosure",
    ...articles.map((article) => `/articles/${article.slug}`),
  ];
}
