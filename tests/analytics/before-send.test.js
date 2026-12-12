import { describe, it, expect } from 'vitest';
import { beforeSend } from '../../app/lib/analytics.js';

const event = (url) => ({ type: 'pageview', url });

describe('Vercel Analytics / Speed Insights beforeSend', () => {
    it('passes ordinary pages through unchanged', () => {
        const e = event('https://example.com/blog/hello?utm_source=x');
        expect(beforeSend(e)).toBe(e);
    });

    it('drops admin pages', () => {
        expect(beforeSend(event('https://example.com/admin'))).toBeNull();
        expect(beforeSend(event('https://example.com/admin/login'))).toBeNull();
    });

    it('does not drop paths that only start with "admin"', () => {
        expect(beforeSend(event('https://example.com/administration'))).not.toBeNull();
    });

    it('strips the Stripe session id from the success page', () => {
        const out = beforeSend(event('https://example.com/success?session_id=cs_test_123&x=1'));
        expect(out.url).toBe('https://example.com/success?x=1');
    });
});

describe('Speed Insights vitals', () => {
    it('keeps the route on vital events', () => {
        const e = { type: 'vital', url: 'https://example.com/blog/hello', route: '/blog/[slug]' };
        expect(beforeSend(e)).toBe(e);
    });

    it('drops admin vitals', () => {
        expect(beforeSend({ type: 'vital', url: 'https://example.com/admin', route: '/admin' })).toBeNull();
    });
});
