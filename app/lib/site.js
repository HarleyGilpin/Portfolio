// Shared between react-router.config.ts (prerender list) and the sitemap route.
export const SITE_URL = 'https://harleygilpin.com';

// Public pages that are pre-rendered and listed in the sitemap.
// Blog posts are added from the database at build time.
export const STATIC_PAGES = [
    '/',
    '/about',
    '/services',
    '/projects',
    '/case-studies',
    '/resume',
    '/contact',
    '/blog',
    '/faq',
];

export const postPath = (slug) => `/blog/${encodeURIComponent(slug)}`;

// Format in UTC with a fixed locale so the pre-rendered HTML and the
// hydrated client render the same string (avoids hydration mismatches).
export const formatPostDate = (value) =>
    new Date(value).toLocaleDateString('en-GB', {
        timeZone: 'UTC',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
