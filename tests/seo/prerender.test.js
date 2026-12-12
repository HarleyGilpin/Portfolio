import { describe, it, expect } from 'vitest';
import { buildSitemap } from '../../app/routes/sitemap.js';
import { sanitizePostHtml } from '../../app/lib/posts.server.js';
import { STATIC_PAGES } from '../../app/lib/site.js';

describe('buildSitemap', () => {
    const posts = [
        { slug: 'newer', updated_at: '2026-11-05T10:00:00.000Z' },
        { slug: 'a&b', updated_at: '2026-10-01T09:00:00.000Z' },
    ];
    const xml = buildSitemap(posts);

    it('lists every static page, including /resume and /faq', () => {
        for (const page of STATIC_PAGES) {
            expect(xml).toContain(`<loc>https://harleygilpin.com${page}</loc>`);
        }
        expect(xml).toContain('<loc>https://harleygilpin.com/resume</loc>');
        expect(xml).toContain('<loc>https://harleygilpin.com/faq</loc>');
    });

    it('lists each post with its last update date', () => {
        expect(xml).toContain('<loc>https://harleygilpin.com/blog/newer</loc>\n    <lastmod>2026-11-05</lastmod>');
    });

    it('dates /blog by its newest post', () => {
        expect(xml).toContain('<loc>https://harleygilpin.com/blog</loc>\n    <lastmod>2026-11-05</lastmod>');
    });

    it('encodes slugs', () => {
        expect(xml).toContain('/blog/a%26b</loc>');
    });

    it('works with no posts', () => {
        expect(buildSitemap([])).toContain('<loc>https://harleygilpin.com/blog</loc>\n  </url>');
    });
});

describe('sanitizePostHtml', () => {
    it('keeps formatting and drops scripts and handlers', () => {
        const out = sanitizePostHtml('<p onclick="x()">Hi <strong>there</strong><script>alert(1)</script></p>');
        expect(out).toBe('<p>Hi <strong>there</strong></p>');
    });

    it('drops javascript: URLs', () => {
        expect(sanitizePostHtml('<a href="javascript:alert(1)">x</a>')).toBe('<a>x</a>');
    });

    it('adds rel to new-tab links', () => {
        expect(sanitizePostHtml('<a href="https://example.com" target="_blank">x</a>'))
            .toBe('<a href="https://example.com" target="_blank" rel="noopener noreferrer">x</a>');
    });
});
