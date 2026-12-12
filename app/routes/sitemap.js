// Resource route pre-rendered to build/client/sitemap.xml.
import { SITE_URL, STATIC_PAGES, postPath } from '../lib/site.js';
import { getAllPosts } from '../lib/posts.server.js';

const escapeXml = (value) =>
    String(value).replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]);

const day = (iso) => iso.slice(0, 10);

export function buildSitemap(posts) {
    const latestPost = posts.reduce((latest, post) => (post.updated_at > latest ? post.updated_at : latest), '');

    const entries = [
        ...STATIC_PAGES.map((path) => ({
            loc: `${SITE_URL}${path}`,
            lastmod: path === '/blog' && latestPost ? day(latestPost) : null,
        })),
        ...posts.map((post) => ({
            loc: `${SITE_URL}${postPath(post.slug)}`,
            lastmod: post.updated_at ? day(post.updated_at) : null,
        })),
    ];

    const urls = entries
        .map(({ loc, lastmod }) =>
            `  <url>\n    <loc>${escapeXml(loc)}</loc>\n${lastmod ? `    <lastmod>${lastmod}</lastmod>\n` : ''}  </url>`)
        .join('\n');

    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export async function loader() {
    const posts = await getAllPosts();
    return new Response(buildSitemap(posts), {
        headers: { 'Content-Type': 'application/xml; charset=utf-8' },
    });
}
