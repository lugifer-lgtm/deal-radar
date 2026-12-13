import { fetchRedditPosts } from './fetchers/reddit.js';
import { fetchGamerPowerGiveaways } from './fetchers/gamerpower.js';
import { readFile, writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = join(fileURLToPath(import.meta.url), '..');
const DOCS_DIR = join(__dirname, '..', 'docs');
const FEED_PATH = join(DOCS_DIR, 'feed.json');

async function readExistingFeed() {
  try {
    const content = await readFile(FEED_PATH, 'utf-8');
    return JSON.parse(content);
  } catch (error) {
    if (error.code === 'ENOENT') {
      return [];
    }
    throw error;
  }
}

async function main() {
  // Run both fetchers in parallel
  const [blueskyPosts, gamerpowerPosts] = await Promise.allSettled([
    fetchRedditPosts(),
    fetchGamerPowerGiveaways(),
  ]);

  const newPosts = [];
  
  if (blueskyPosts.status === 'fulfilled') {
    console.log(`Fetched ${blueskyPosts.value.length} posts from Bluesky`);
    newPosts.push(...blueskyPosts.value);
  } else {
    console.warn(`Warning: Failed to fetch Bluesky posts: ${blueskyPosts.reason.message}`);
  }

  if (gamerpowerPosts.status === 'fulfilled') {
    console.log(`Fetched ${gamerpowerPosts.value.length} giveaways from GamerPower`);
    newPosts.push(...gamerpowerPosts.value);
  } else {
    console.warn(`Warning: Failed to fetch GamerPower giveaways: ${gamerpowerPosts.reason.message}`);
  }

  const existingPosts = await readExistingFeed();
  console.log(`Loaded ${existingPosts.length} existing posts`);

  // Deduplicate by id, keeping the new post if it exists
  const existingIds = new Set(existingPosts.map((p) => p.id));
  const uniqueNewPosts = newPosts.filter((p) => !existingIds.has(p.id));

  // Merge and sort by publishedAt descending (newest first)
  const merged = [...uniqueNewPosts, ...existingPosts].sort(
    (a, b) => new Date(b.publishedAt) - new Date(a.publishedAt)
  );

  // Keep top 100
  const top100 = merged.slice(0, 100);

  // Ensure docs directory exists
  await mkdir(DOCS_DIR, { recursive: true });

  // Write formatted JSON
  await writeFile(FEED_PATH, JSON.stringify(top100, null, 2));
  console.log(`Wrote ${top100.length} posts to ${FEED_PATH}`);
}

main().catch((error) => {
  console.error('Error:', error);
  process.exit(1);
});