const GAMERPOWER_URL = 'https://www.gamerpower.com/api/giveaways';

export async function fetchGamerPowerGiveaways() {
  const response = await fetch(GAMERPOWER_URL, {
    headers: {
      'User-Agent': 'deal-radar-bot/1.0',
      'Accept': 'application/json',
    },
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`GamerPower API error: ${response.status} ${response.statusText} - ${text.slice(0, 200)}`);
  }

  const data = await response.json();

  // Filter for active giveaways and take top 25
  const activeGiveaways = data
    .filter((item) => item.status === 'active' || !item.status)
    .slice(0, 25);

  return activeGiveaways.map((item) => ({
    id: `gp-${item.id}`,
    title: item.title,
    url: item.open_giveaway_url,
    permalink: item.gamerpower_url,
    source: item.platforms || 'GamerPower',
    score: item.users || 0,
    publishedAt: new Date(item.published_date).toISOString(),
  }));
}