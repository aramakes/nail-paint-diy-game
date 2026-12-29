import { describe, expect, it } from 'vitest';
import {
  GAME_URL,
  HUB_URL,
  OG_IMAGE,
  CF_BEACON_TOKEN,
  jsonLdGraph,
  jsonLdScript,
  robotsTxt,
  sitemapXml,
  llmsTxt,
  cfBeaconScript,
} from './seo.ts';

describe('jsonLdGraph', () => {
  it('includes a VideoGame entry with the game URL and free offer', () => {
    const graph = jsonLdGraph();
    const game = graph.find((e) => e['@type'] === 'VideoGame');
    expect(game).toBeDefined();
    expect(game!.url).toBe(GAME_URL);
    expect(game!.image).toBe(OG_IMAGE);
    expect(game!.isAccessibleForFree).toBe(true);
    expect((game!.offers as Record<string, unknown>).price).toBe('0');
    expect((game!.isPartOf as Record<string, unknown>).url).toBe(HUB_URL);
  });

  it('includes a BreadcrumbList from hub to game', () => {
    const graph = jsonLdGraph();
    const crumbs = graph.find((e) => e['@type'] === 'BreadcrumbList');
    expect(crumbs).toBeDefined();
    const items = (crumbs!.itemListElement as Record<string, unknown>[]);
    expect(items).toHaveLength(2);
    expect(items[0].item).toBe(HUB_URL);
    expect(items[1].item).toBe(GAME_URL);
  });
});

describe('jsonLdScript', () => {
  it('produces valid JSON with schema.org context and escapes <', () => {
    const script = jsonLdScript();
    expect(script).toContain('"@context":"https://schema.org"');
    expect(script).toContain('"@graph"');
    expect(script).not.toContain('<');
    const parsed = JSON.parse(script);
    expect(parsed['@context']).toBe('https://schema.org');
    expect(parsed['@graph']).toHaveLength(2);
  });
});

describe('robotsTxt', () => {
  it('allows all bots and points to the game sitemap', () => {
    const txt = robotsTxt();
    expect(txt).toContain('User-agent: *');
    expect(txt).toContain('Allow: /');
    expect(txt).toContain(`Sitemap: ${GAME_URL}sitemap.xml`);
    for (const bot of ['Googlebot', 'Bingbot', 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'ClaudeBot', 'Claude-SearchBot']) {
      expect(txt).toContain(`User-agent: ${bot}`);
    }
  });
});

describe('sitemapXml', () => {
  it('lists the game URL', () => {
    const xml = sitemapXml();
    expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(xml).toContain(`<loc>${GAME_URL}</loc>`);
    expect(xml).toContain('urlset');
  });
});

describe('llmsTxt', () => {
  it('describes the game, privacy, and links', () => {
    const txt = llmsTxt();
    expect(txt).toContain('# Nail Paint DIY Game');
    expect(txt).toContain(GAME_URL);
    expect(txt).toContain(HUB_URL);
    expect(txt).toContain('Cloudflare Web Analytics');
    expect(txt).toContain('no ads');
  });
});

describe('cfBeaconScript', () => {
  it('emits the Cloudflare beacon script tag with the token', () => {
    const script = cfBeaconScript();
    expect(script).toContain('https://static.cloudflareinsights.com/beacon.min.js');
    expect(script).toContain(`"token":"${CF_BEACON_TOKEN}"`);
    expect(script).toContain('data-cf-beacon');
  });
});
