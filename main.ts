// Boost X entry program: validates POSTS.json and copies it to the output folder.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot: string = dirname(fileURLToPath(import.meta.url));
const postsPath: string = join(repoRoot, "POSTS.json");

const raw: string = readFileSync(postsPath, "utf8");
const data: unknown = JSON.parse(raw);

if (typeof data !== "object" || data === null || Array.isArray(data)) {
  throw new Error("POSTS.json must be a JSON object");
}

const posts: unknown = (data as { posts?: unknown }).posts;
if (!Array.isArray(posts)) {
  throw new Error('POSTS.json must hold a "posts" array');
}
if (posts.length > 4) {
  throw new Error("POSTS.json may name at most 4 posts");
}

const statusPattern: RegExp =
  /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/([A-Za-z0-9_]{1,15}\/status|i\/web\/status)\/\d+([?#].*)?$/;

for (const post of posts) {
  if (typeof post !== "string" || !statusPattern.test(post)) {
    throw new Error(`not an X status URL: ${String(post)}`);
  }
}

const seenIds: Set<string> = new Set();
for (const post of posts as string[]) {
  const id: string = post.split("/status/")[1].split(/[?#]/)[0];
  if (seenIds.has(id)) {
    throw new Error(`duplicate post id in POSTS.json: ${id}`);
  }
  seenIds.add(id);
}

const outputDir: string = existsSync("/output") ? "/output" : join(process.cwd(), "output");
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "POSTS.json"), raw);

console.log(`Boost X posts: ${posts.length}`);
