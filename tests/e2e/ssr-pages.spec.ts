import { test, expect, request } from '@playwright/test';

/**
 * SSR / crawler-rendering tests for the pages that were previously
 * client-side-only (empty for crawlers and no-JS clients).
 *
 * Requires the frontend server (E2E_WEB_BASE, default http://localhost:3000).
 * No auth needed — these are all public pages.
 */
test.describe('Server-rendered public pages', () => {
  const web = process.env.E2E_WEB_BASE || 'http://localhost:3000';

  test('/courses serves course cards (or the empty state) in raw HTML', async () => {
    const ctx = await request.newContext();
    const res = await ctx.get(`${web}/courses`);
    expect(res.ok()).toBeTruthy();
    const html = await res.text();

    // The h1 must be in the server HTML, not injected client-side.
    expect(html).toContain('Explore Our');

    // Either real course cards link into the HTML, or the honest empty state
    // renders — a blank page (the original bug) must never come back.
    const hasCards = /href="\/courses\/[^"]+"/.test(html);
    const hasEmptyState = html.includes('Courses launching soon');
    expect(hasCards || hasEmptyState).toBe(true);

    // Static fallback courses are always in the catalog, so cards are the
    // expected outcome when JS never runs.
    expect(hasCards).toBe(true);
  });

  test('/courses HTML includes per-page SEO metadata', async () => {
    const ctx = await request.newContext();
    const res = await ctx.get(`${web}/courses`);
    const html = await res.text();
    expect(html).toContain('Free JEE, NEET &amp; Competitive Exam Courses');
    expect(html).toContain('rel="canonical"');
    expect(html).toContain('application/ld+json');
  });

  test('/results serves the verified-outcomes content in raw HTML', async () => {
    const ctx = await request.newContext();
    const res = await ctx.get(`${web}/results`);
    expect(res.ok()).toBeTruthy();
    const html = await res.text();
    expect(html).toContain('Student Outcomes');
    expect(html).toContain('Verified by Proof');
    // The verification-first promise copy must be crawlable too.
    expect(html).toContain('linked scorecard');
  });

  test('/free-videos serves the video grid h1 in raw HTML', async () => {
    const ctx = await request.newContext();
    const res = await ctx.get(`${web}/free-videos`);
    expect(res.ok()).toBeTruthy();
    const html = await res.text();
    // SSR fetch resolves the auto-synced free course and renders the grid
    // server-side: assert the grid body copy (not just the <title>, which
    // also contains "JEE is EASY") so spinner-only HTML fails this test.
    expect(html).toContain('Every lecture from the free series');
    expect(html).toContain('rel="canonical"');
  });

  test('/sitemap.xml lists the key public routes', async () => {
    const ctx = await request.newContext();
    const res = await ctx.get(`${web}/sitemap.xml`);
    expect(res.ok()).toBeTruthy();
    const xml = await res.text();
    for (const route of ['/courses', '/results', '/free-videos', '/faq']) {
      expect(xml).toContain(route);
    }
  });

  test('/robots.txt references the sitemap', async () => {
    const ctx = await request.newContext();
    const res = await ctx.get(`${web}/robots.txt`);
    expect(res.ok()).toBeTruthy();
    const body = await res.text();
    expect(body).toContain('Sitemap:');
  });
});
