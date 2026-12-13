export async function fetchGamerPowerGiveaways() {
  const res = await fetch('https://www.gamerpower.com/api/giveaways');
  if (!res.ok) throw new Error(`GamerPower HTTP ${res.status}`);
  const data = await res.json();
  if (!Array.isArray(data)) return [];
  return data.filter(i => !i.status || i.status.toLowerCase() === 'active').slice(0, 25).map(i => ({
    id: `gp-${i.id}`,
    title: i.title,
    platform: (i.platforms || 'PC').split(',')[0].trim(),
    url: i.open_giveaway_url,
    permalink: i.gamerpower_url,
    source: 'GamerPower',
    score: i.users || 0,
    publishedAt: i.published_date ? new Date(i.published_date + ' UTC').toISOString() : new Date().toISOString()
  }));
}
export const fetchGamerPower = fetchGamerPowerGiveaways;
