export async function fetchReddit() {
  const res = await fetch('https://bsky.app/profile/freegamefindings.bsky.social/rss');
  if (!res.ok) throw new Error(`Bluesky RSS HTTP ${res.status}`);
  const xml = await res.text();
  const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, 25);

  return items.map(([, block]) => {
    const get = tag => (block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`))?.[1] || '')
      .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').trim();
    const raw = (get('title') || get('description'))
      .replace(/See the \/r\/FreeGameFindings thread below\.[\s\S]*$/i, '')
      .replace(/#FGF[\s\S]*$/i, '')
      .replace(/https?:\/\/redd\.it\/\S+/gi, '')
      .replace(/\s+/g, ' ').trim();
    const platform = raw.match(/^\[([^\]]+)\]/)?.[1] || 'Other';
    const title = raw.replace(/^\[[^\]]+\]\s*(\([^)]+\)\s*)?/, '').trim() || raw;
    const link = get('link');
    const guid = get('guid') || link;
    const pubDate = get('pubDate');
    return {
      id: guid.split('/').pop() || guid,
      title,
      platform,
      url: link,
      permalink: link,
      source: 'r/FreeGameFindings',
      score: 0,
      publishedAt: pubDate ? new Date(pubDate).toISOString() : new Date().toISOString()
    };
  });
}
export const fetchRedditPosts = fetchReddit;
