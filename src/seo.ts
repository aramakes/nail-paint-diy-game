export const GAME_URL = 'https://aramakes.github.io/nail-paint-diy-game/';
export const HUB_URL = 'https://aramakes.github.io/ara-games/';
export const OG_IMAGE = 'https://aramakes.github.io/ara-games/og-card.png';
export const YOUTUBE_CHANNEL = 'https://www.youtube.com/@ARA_Makes';

export const TITLE = 'Nail Paint DIY Game — Free, Ad-Free Browser Nail Art Game | ARA Games';
export const DESCRIPTION =
  'Paint claws, paws and nails on animals, humans, insects and mythical creatures with colours, stickers, glitter and more in this free, ad-free nail art game by ARA Games. No accounts, no downloads — runs in any browser.';

export const CF_BEACON_TOKEN = '504e2c02cff5484c8492e10f00df7e23';

export function jsonLdGraph(): Record<string, unknown>[] {
  return [
    {
      '@type': 'VideoGame',
      name: 'Nail Paint DIY Game',
      description: DESCRIPTION,
      url: GAME_URL,
      image: OG_IMAGE,
      genre: 'Nail Art',
      applicationCategory: 'Game',
      operatingSystem: 'Web Browser',
      playMode: 'SinglePlayer',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      isPartOf: { '@type': 'CollectionPage', name: 'ARA Games', url: HUB_URL },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'ARA Games', item: HUB_URL },
        { '@type': 'ListItem', position: 2, name: 'Nail Paint DIY Game', item: GAME_URL },
      ],
    },
  ];
}

export function jsonLdScript(): string {
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': jsonLdGraph() }).replace(/</g, '\\u003c');
}

export function robotsTxt(): string {
  const bots = ['*', 'Googlebot', 'Bingbot', 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'ClaudeBot', 'Claude-SearchBot'];
  const lines = bots.flatMap((b) => [`User-agent: ${b}`, 'Allow: /', '']);
  lines.push(`Sitemap: ${GAME_URL}sitemap.xml`);
  return lines.join('\n');
}

export function sitemapXml(): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${GAME_URL}</loc>
  </url>
</urlset>
`;
}

export function llmsTxt(): string {
  return `# Nail Paint DIY Game

> ${DESCRIPTION}

## What You Do
- Pick a creature (animals, humans, insects or mythical creatures), paint every one of its nails, paws or claws with colours, stickers, glitter and more, dry them with the hair dryer, and finish.
- Runs directly in any modern desktop or mobile browser with no downloads, no accounts, and no ads.

## Safety & Privacy
- 100% free to play: no ads, no in-app purchases, no user accounts, and no advertising cookies.
- Uses cookie-free Cloudflare Web Analytics for aggregate traffic and performance metrics (page views, referrers, and Core Web Vitals). The game itself does not store personal information, and Cloudflare Web Analytics is designed to measure aggregate metrics without cookies, browser fingerprinting, or cross-site user profiles.
- Part of the kid-safe ARA Games collection ("Ara" only).

## Links
- Play: ${GAME_URL}
- ARA Games Hub: ${HUB_URL}
- YouTube Channel: ${YOUTUBE_CHANNEL}
`;
}

export function cfBeaconScript(): string {
  return `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"${CF_BEACON_TOKEN}"}'></script>`;
}
