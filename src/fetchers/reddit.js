const RSS_URL = 'https://bsky.app/profile/freegamefindings.bsky.social/rss';

export async function fetchRedditPosts() {
  const response = await fetch(RSS_URL, {
    headers: {
      'User-Agent': 'deal-radar-bot/1.0',
      'Accept': 'application/rss+xml, application/xml, text/xml',
    },
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`RSS fetch error: ${response.status} ${response.statusText} - ${text.slice(0, 200)}`);
  }

  const xml = await response.text();
  const items = [];

  // Parse RSS items using regex
  const itemRegex = /<item>([\s\S]*?)<\/item>/g;
  let match;
  while ((match = itemRegex.exec(xml)) !== null) {
    const itemXml = match[1];

    // Extract fields using regex
    const guidMatch = itemXml.match(/<guid[^>]*>([\s\S]*?)<\/guid>/);
    const linkMatch = itemXml.match(/<link[^>]*>([\s\S]*?)<\/link>/);
    const titleMatch = itemXml.match(/<title[^>]*>([\s\S]*?)<\/title>/);
    const descMatch = itemXml.match(/<description[^>]*>([\s\S]*?)<\/description>/);
    const pubDateMatch = itemXml.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/);

    const id = guidMatch?.[1]?.trim() || linkMatch?.[1]?.trim() || '';
    const url = linkMatch?.[1]?.trim() || '';
    const title = (titleMatch?.[1]?.trim() || descMatch?.[1]?.trim() || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/<[^>]+>/g, '').trim();
    const publishedAt = pubDateMatch?.[1]?.trim() ? new Date(pubDateMatch[1].trim()).toISOString() : new Date().toISOString();

    if (id && url) {
      items.push({
        id,
        title: title || 'Untitled',
        url,
        permalink: url,
        source: 'r/FreeGameFindings',
        score: 0,
        publishedAt,
      });
    }
  }

  return items.slice(0, 25);
}