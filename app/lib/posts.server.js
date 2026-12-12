// Build-time access to blog posts. Used by the pre-render list in
// react-router.config.ts and by route loaders while pre-rendering.
// Never imported by client code (the .server suffix enforces that).
import 'dotenv/config';
import { neon } from '@neondatabase/serverless';
import sanitizeHtml from 'sanitize-html';
import { ALLOWED_TAGS, ALLOWED_ATTR } from './sanitize-config.js';

let postsPromise;

function connectionString() {
    const url = process.env.POSTGRES_URL || process.env.DATABASE_URL;
    if (!url) {
        throw new Error(
            'POSTGRES_URL is not set. The build reads blog posts from the database to pre-render ' +
            '/blog/:slug and generate sitemap.xml. Add it to .env (or run `vercel env pull`).'
        );
    }
    return url;
}

const toIso = (value) => (value ? new Date(value).toISOString() : null);

function toPost(row) {
    return {
        id: row.id,
        slug: row.slug,
        title: row.title,
        excerpt: row.excerpt || '',
        content: row.content || '',
        image: row.image || null,
        category: row.category || null,
        keywords: row.keywords || '',
        created_at: toIso(row.created_at),
        updated_at: toIso(row.updated_at || row.created_at),
    };
}

// All posts, newest first. Queried once per build process over Neon's HTTP
// driver, which holds no open connection that would keep the build alive.
export function getAllPosts() {
    if (!postsPromise) {
        // CI checks the build without database access. It opts in explicitly,
        // so a production build with a missing URL still fails loudly. One
        // sample post stands in for the table, because ssr:false needs every
        // path of the /blog/:slug route (which has a loader) pre-rendered.
        if (!process.env.POSTGRES_URL && !process.env.DATABASE_URL && process.env.BUILD_WITHOUT_POSTS === '1') {
            console.warn('BUILD_WITHOUT_POSTS=1: building with one sample post instead of the database. Do not deploy this build.');
            postsPromise = Promise.resolve([toPost({
                id: 0,
                slug: 'ci-sample-post',
                title: 'CI sample post',
                excerpt: 'Stand-in post for builds without database access.',
                content: '<p>Stand-in post for builds without database access.</p>',
                created_at: '2026-01-01T00:00:00.000Z',
            })]);
            return postsPromise;
        }
        const sql = neon(connectionString());
        postsPromise = sql`SELECT * FROM posts ORDER BY created_at DESC`.then((rows) => rows.map(toPost));
    }
    return postsPromise;
}

export async function getPostBySlug(slug) {
    const posts = await getAllPosts();
    return posts.find((post) => post.slug === slug) || null;
}

export function sanitizePostHtml(html) {
    const attrs = Object.fromEntries(ALLOWED_TAGS.map((tag) => [tag, ALLOWED_ATTR]));
    attrs.a = [...ALLOWED_ATTR, 'rel'];
    return sanitizeHtml(html || '', {
        allowedTags: ALLOWED_TAGS,
        allowedAttributes: attrs,
        allowedSchemesByTag: { img: ['http', 'https', 'data'] },
        transformTags: {
            // Match the client: new-tab links can't reach window.opener
            a: (tagName, attribs) =>
                attribs.target === '_blank'
                    ? { tagName, attribs: { ...attribs, rel: 'noopener noreferrer' } }
                    : { tagName, attribs },
        },
    });
}
