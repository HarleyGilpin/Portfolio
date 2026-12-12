// Filters every Vercel Web Analytics and Speed Insights event before it is sent.
// Admin pages are the site owner's own visits, so they're dropped.
// Stripe's checkout session id is removed from the URL so it never
// leaves the browser for the analytics store.
const PRIVATE_PARAMS = ['session_id'];

export function beforeSend(event) {
    const url = new URL(event.url);

    if (url.pathname === '/admin' || url.pathname.startsWith('/admin/')) {
        return null;
    }

    let changed = false;
    for (const param of PRIVATE_PARAMS) {
        if (url.searchParams.has(param)) {
            url.searchParams.delete(param);
            changed = true;
        }
    }

    return changed ? { ...event, url: url.toString() } : event;
}
