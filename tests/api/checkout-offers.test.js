import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../../api/_utils/rate-limit.js', async (importOriginal) => ({
    ...(await importOriginal()),
    rateLimit: vi.fn().mockResolvedValue({ limited: false }),
}));

vi.mock('@vercel/postgres', () => ({
    sql: vi.fn(),
}));

const { createSession } = vi.hoisted(() => ({
    createSession: vi.fn(),
}));

vi.mock('stripe', () => {
    const StripeMock = function () {
        this.checkout = { sessions: { create: createSession } };
    };
    return { default: StripeMock };
});

import { sql } from '@vercel/postgres';
import handler from '../../api/create-checkout-session.js';
import { OFFERS, OFFER_ORDER, displayPrice } from '../../app/data/offers.js';

function call(body) {
    const req = { method: 'POST', body, headers: { origin: 'http://localhost:3000' } };
    const res = {
        statusCode: null,
        body: null,
        status(code) { this.statusCode = code; return this; },
        json(data) { this.body = data; return this; },
    };
    return handler(req, res).then(() => res);
}

const base = { clientName: 'Test', clientEmail: 'test@example.com' };

describe('fixed-scope offers at checkout', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        process.env.STRIPE_SECRET_KEY = 'sk_test_fake';
        sql.mockResolvedValue({ rows: [{ id: 1 }] });
        createSession.mockResolvedValue({ id: 'cs_test_123', url: 'https://checkout.stripe.com/test' });
    });

    it('every listed offer has a positive whole-dollar price', () => {
        for (const id of OFFER_ORDER) {
            expect(Number.isInteger(OFFERS[id].price)).toBe(true);
            expect(OFFERS[id].price).toBeGreaterThan(0);
        }
    });

    it('rejects the retired numeric tier ids', async () => {
        const res = await call({ ...base, tierId: '0' });
        expect(res.statusCode).toBe(400);
        expect(res.body.error).toBe('Invalid tier ID');
    });

    it('charges a one-time offer in payment mode at the server price', async () => {
        const res = await call({ ...base, tierId: 'security-review', price: 1 });
        expect(res.statusCode).toBe(200);
        const config = createSession.mock.calls[0][0];
        expect(config.mode).toBe('payment');
        expect(config.line_items).toHaveLength(1);
        expect(config.line_items[0].price_data.unit_amount).toBe(OFFERS['security-review'].price * 100);
        expect(config.line_items[0].price_data.recurring).toBeUndefined();
    });

    it('charges the deposit for a site build and labels it', async () => {
        const res = await call({ ...base, tierId: 'site-build' });
        expect(res.statusCode).toBe(200);
        const item = createSession.mock.calls[0][0].line_items[0];
        expect(item.price_data.unit_amount).toBe(OFFERS['site-build'].price * 100);
        expect(item.price_data.product_data.name).toContain('deposit');
        expect(OFFERS['site-build'].price * 2).toBe(OFFERS['site-build'].fromPrice);
    });

    it('allows hosting with a site build as a subscription', async () => {
        const res = await call({ ...base, tierId: 'site-build', hostingTier: 'business' });
        expect(res.statusCode).toBe(200);
        const config = createSession.mock.calls[0][0];
        expect(config.mode).toBe('subscription');
        expect(config.line_items).toHaveLength(2);
        expect(config.subscription_data.metadata.hostingTier).toBe('business');
    });

    it('refuses hosting on offers that are not site builds', async () => {
        const res = await call({ ...base, tierId: 'security-review', hostingTier: 'business' });
        expect(res.statusCode).toBe(400);
        expect(res.body.error).toBe('Hosting is not available for this offer');
        expect(sql).not.toHaveBeenCalled();
    });

    it('bills the care plan monthly as a subscription', async () => {
        const res = await call({ ...base, tierId: 'care-plan' });
        expect(res.statusCode).toBe(200);
        const config = createSession.mock.calls[0][0];
        expect(config.mode).toBe('subscription');
        expect(config.line_items).toHaveLength(1);
        expect(config.line_items[0].price_data.recurring).toEqual({ interval: 'month' });
        expect(config.subscription_data.metadata.hostingTier).toBe('care-plan');
    });

    it('writes billing-specific payment terms into the agreement', async () => {
        await call({ ...base, tierId: 'care-plan' });
        const insert = sql.mock.calls.find(c => c[0]?.some?.(s => s.includes('INSERT INTO orders')));
        const agreement = insert.slice(1).find(v => typeof v === 'string' && v.includes('SERVICE AGREEMENT'));
        expect(agreement).toContain('billed monthly');
        expect(agreement).not.toContain('Full payment');
    });

    it('formats headline prices', () => {
        expect(displayPrice(OFFERS['site-build'])).toMatch(/^From \$\d{1,3}(,\d{3})*$/);
        expect(displayPrice(OFFERS['care-plan'])).toMatch(/\/mo$/);
    });
});
