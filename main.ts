// Publish the four quote-post links for this round to the output folder.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const raw = readFileSync(join(botDir, "POSTS.json"), "utf8");
const parsed = JSON.parse(raw) as { posts?: unknown };
if (!Array.isArray(parsed.posts) || parsed.posts.length === 0 || parsed.posts.length > 4) {
  throw new Error("expected one to four posts");
}
const ids = new Set<string>();
const posts: string[] = [];
for (const entry of parsed.posts) {
  const link = typeof entry === "string" ? entry.trim() : "";
  const match = link.match(/^https:\/\/x\.com\/BlankKouble\/status\/(\d+)$/);
  if (!match || match[1].length < 15) throw new Error(`invalid post link: ${String(entry)}`);
  if (ids.has(match[1])) throw new Error(`duplicate status ${match[1]}`);
  ids.add(match[1]);
  posts.push(link);
}
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "POSTS.json"), JSON.stringify({ posts }, null, 2) + "\n");
console.log(`wrote ${posts.length} post links`);
