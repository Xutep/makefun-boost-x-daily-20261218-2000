// Boost-X entry program: copies the post list into the output folder.
// The house reads POSTS.json from the repository itself; this program only
// has to run cleanly twice and write the same bytes both times.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const botDir = process.env.MAKEFUN_BOT_DIR ?? here;
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const source = join(botDir, "POSTS.json");
const raw = readFileSync(source, "utf8");
const parsed = JSON.parse(raw) as { posts?: unknown };
if (!Array.isArray(parsed.posts) || parsed.posts.length < 1 || parsed.posts.length > 4) {
  throw new Error("POSTS.json must list between 1 and 4 posts");
}
const seen = new Set<string>();
for (const post of parsed.posts) {
  if (typeof post !== "string" || !/^https:\/\/(x|twitter)\.com\/[^/]+\/status\/\d+$/.test(post)) {
    throw new Error(`not an X post address: ${String(post)}`);
  }
  if (seen.has(post)) {
    throw new Error(`duplicate post address: ${post}`);
  }
  seen.add(post);
}

if (!existsSync(outputDir)) {
  mkdirSync(outputDir, { recursive: true });
}
const target = join(outputDir, "POSTS.json");
copyFileSync(source, target);
// Rewrite with the exact same bytes so both runs leave identical output.
writeFileSync(target, raw);
console.log(`wrote ${parsed.posts.length} posts to ${target}`);
