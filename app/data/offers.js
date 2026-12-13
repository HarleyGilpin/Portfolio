// Fixed-scope service offers. Single source of truth for prices: the
// checkout API imports this file, so the server never trusts a client price.
//
// billing:
//   'one_time'  - full price charged at checkout
//   'deposit'   - `price` is the deposit charged at checkout; `fromPrice` is
//                 the advertised starting price, balance due at launch
//   'recurring' - `price` is charged monthly as a Stripe subscription
//
// allowHosting: whether the monthly hosting add-on is offered at checkout.

export const OFFERS = {
    'security-review': {
        name: 'Website Security Review',
        billing: 'one_time',
        price: 950,
        timeline: '5 business days',
        summary: 'A CISA-certified auditor checks your site the way an attacker and an auditor would, then tells you exactly what to fix.',
        features: [
            'TLS, security headers and Content-Security-Policy review',
            'Forms, logins and admin pages tested for common attacks',
            'Plugins, dependencies and hosting config checked for known issues',
            'Written report ranked by risk, in plain English',
            'One free retest after you fix the findings',
        ],
        allowHosting: false,
    },
    'ai-risk-review': {
        name: 'AI Readiness & Risk Review',
        billing: 'one_time',
        price: 1500,
        timeline: '7 business days',
        summary: 'Before you connect your business data to ChatGPT, Copilot or an AI agent, find out what it can see and where it could leak.',
        features: [
            'Inventory of the AI tools your team already uses',
            'Data-access and permission review for each tool',
            'Gaps mapped against your privacy and compliance obligations',
            'Shortlist of safe, high-value automations to build first',
            'Written report plus a 60-minute walkthrough call',
        ],
        allowHosting: false,
    },
    'site-build': {
        name: 'Small-Business Website',
        billing: 'deposit',
        fromPrice: 2500,
        price: 1250,
        timeline: '3 to 4 weeks',
        summary: 'A fast, secure site you own outright, built to be found on Google and hardened before it goes live.',
        features: [
            'Up to 6 pages, mobile-first, with your copy and photos',
            'Contact or quote form with spam and bot protection',
            'On-page SEO, local business schema and analytics',
            'Security headers and hardening included as standard',
            'Two rounds of revisions and 30 days of post-launch fixes',
        ],
        allowHosting: true,
    },
    'care-plan': {
        name: 'Security Care Plan',
        billing: 'recurring',
        price: 299,
        timeline: 'Monthly, cancel anytime',
        summary: 'Ongoing patching, monitoring and small changes for a site you already have, whoever built it.',
        features: [
            'Monthly updates and vulnerability patching',
            'Uptime and SSL monitoring with alerts',
            'Firewall rules and malware scanning',
            'Up to 2 hours of content or code changes a month',
            'Monthly security report',
        ],
        allowHosting: false,
    },
};

export const OFFER_ORDER = ['security-review', 'ai-risk-review', 'site-build', 'care-plan'];

export const HOSTING_TIERS = {
    'managed': { name: 'Managed Hosting', price: 29 },
    'business': { name: 'Business Hosting', price: 60 },
    'premium': { name: 'Premium Hosting + Care', price: 120 },
};

export function getOffer(id) {
    return typeof id === 'string' && Object.hasOwn(OFFERS, id) ? OFFERS[id] : null;
}

export function formatUsd(amount) {
    return `$${amount.toLocaleString('en-US')}`;
}

/** Headline price as shown on the services page, e.g. "From $2,500" or "$299/mo". */
export function displayPrice(offer) {
    if (offer.billing === 'deposit') return `From ${formatUsd(offer.fromPrice)}`;
    if (offer.billing === 'recurring') return `${formatUsd(offer.price)}/mo`;
    return formatUsd(offer.price);
}
