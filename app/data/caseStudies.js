// Case studies shown on /case-studies.
//
// Everything here is drawn from app/data/resume.js and the Projects page.
// Nothing is invented: where a fact is still missing (a client name, a
// metric, a quote) the field is null or the list is empty, and the page
// simply leaves it out. Search for "TODO(Harley)" to find what's open.

export const caseStudies = [
    {
        slug: 'contractor-local-seo',
        category: 'Web',
        // TODO(Harley): confirm this is All Dirt, Inc. and whether the client
        // can be named. If yes, set client to 'All Dirt, Inc.' and link to
        // { label: 'Visit alldirtinc.com', href: 'https://alldirtinc.com' }.
        client: null,
        title: 'Local contractor: from SPA to search-ready static site',
        summary:
            'A Lane County contractor needed a site that brought in estimate requests from local search.',
        problem:
            'The first version was a React single-page app. It looked right, but search engines had to run JavaScript to see the content, and every visitor downloaded the whole app before seeing a page. For a local service business that lives on search traffic, that is the wrong trade.',
        built: [
            'Migrated the site to statically generated Astro, so every page ships as plain HTML.',
            'Service pages, a project gallery, reviews, and an estimate request form.',
            'schema.org JSON-LD, Open Graph tags, canonical URLs, and a sitemap on every page.',
            'Deployed on Vercel and documented so the client can update content without me.',
        ],
        results: [
            'Every page is crawlable without JavaScript and carries structured data search engines can read.',
            // TODO(Harley): add a measured result if you have one, e.g. change
            // in estimate requests, Search Console impressions/clicks, or
            // Lighthouse/Core Web Vitals before and after the Astro move.
        ],
        tags: ['Astro', 'React', 'Tailwind', 'JSON-LD', 'Vercel'],
        link: null,
    },
    {
        slug: 'coaching-membership-platform',
        category: 'Web',
        // TODO(Harley): is this Training by George Walcott? If so, and the
        // client is happy to be named, set client and link to the live site.
        client: null,
        title: 'Coaching membership platform: off WordPress, onto Stripe',
        summary:
            'A coaching business with paying subscribers on WordPress needed a proper member experience without losing anyone along the way.',
        problem:
            'The client already had a subscriber base billing through WordPress. They wanted tiered memberships, gated video, and an admin view of who had access to what, and they could not afford a gap in billing while it moved.',
        built: [
            'Next.js app with tiered Stripe subscriptions and webhook-driven entitlements.',
            'Google sign-in through Auth.js and a member portal that gates video by tier (Cloudflare Stream).',
            'An admin panel for managing members and access, backed by PostgreSQL.',
            'A migration of the existing WordPress subscribers onto Stripe.',
        ],
        results: [
            'Existing subscribers moved onto Stripe without an interruption in billing.',
            // TODO(Harley): add numbers if you can share them, e.g. how many
            // subscribers were migrated, churn after the move, or support
            // requests saved by the self-serve portal.
        ],
        tags: ['Next.js', 'Stripe', 'Auth.js', 'PostgreSQL', 'Cloudflare Stream'],
        link: null,
    },
    {
        slug: 'client-site-hardening',
        category: 'Security',
        client: '20+ small-business client sites',
        title: 'Hardening 20+ client sites and putting a WAF in front of them',
        summary:
            'Small-business sites get the same automated attacks as everyone else, with nobody watching the logs.',
        problem:
            'I maintain more than 20 production sites for small businesses. None of them has a security team, and each had been built at a different time with different defaults. A single injection or defacement would land on a client who had no way to respond to it.',
        built: [
            'A standard baseline applied across every site: TLS everywhere, Content Security Policy headers, and server-side input validation.',
            'A web application firewall in front of the sites, filtering SQL injection, XSS, and bot traffic.',
            'Logging on blocked requests so attack patterns are visible rather than guessed at.',
        ],
        results: [
            'The WAF blocked more than 15,000 intrusion attempts in one year.',
            'Zero client security incidents to date.',
        ],
        tags: ['Security', 'CSP / TLS', 'WAF', 'Logging'],
        link: null,
    },
];

// Client quotes. The section only renders once this has at least one entry.
// TODO(Harley): add real quotes with the client's permission. Shape:
// { quote: '...', name: 'First Last', role: 'Owner', company: 'Business name', caseStudy: 'contractor-local-seo' }
export const testimonials = [];
