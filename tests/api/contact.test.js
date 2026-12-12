import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('../../api/_utils/rate-limit.js', () => ({
    rateLimit: vi.fn(async () => ({ limited: false })),
    getClientIp: vi.fn(() => '203.0.113.7'),
}));

import { rateLimit } from '../../api/_utils/rate-limit.js';
import handler, { validateFields } from '../../api/contact.js';

const VALID_BODY = {
    user_name: 'Ada Lovelace',
    user_email: 'ada@example.com',
    message: 'I would like a website.',
    'cf-turnstile-response': 'token-123',
};

function createMockReqRes({ method = 'POST', body = VALID_BODY, headers = {} } = {}) {
    return {
        req: { method, body, headers: { origin: 'https://harleygilpin.com', ...headers } },
        res: {
            statusCode: null,
            body: null,
            status(code) { this.statusCode = code; return this; },
            json(data) { this.body = data; return this; },
        },
    };
}

function jsonResponse(data, ok = true) {
    return { ok, status: ok ? 200 : 400, json: async () => data, text: async () => JSON.stringify(data) };
}

describe('POST /api/contact', () => {
    let fetchMock;

    beforeEach(() => {
        vi.clearAllMocks();
        vi.stubEnv('TURNSTILE_SECRET_KEY', 'turnstile-secret');
        vi.stubEnv('EMAILJS_SERVICE_ID', 'service');
        vi.stubEnv('EMAILJS_TEMPLATE_ID', 'template');
        vi.stubEnv('EMAILJS_PUBLIC_KEY', 'public');
        vi.stubEnv('EMAILJS_PRIVATE_KEY', 'private');
        fetchMock = vi.fn(async (url) => {
            if (String(url).includes('siteverify')) {
                return jsonResponse({ success: true, action: 'contact', hostname: 'harleygilpin.com' });
            }
            return { ok: true, status: 200, text: async () => 'OK' };
        });
        vi.stubGlobal('fetch', fetchMock);
    });

    afterEach(() => {
        vi.unstubAllEnvs();
        vi.unstubAllGlobals();
    });

    it('rejects non-POST methods', async () => {
        const { req, res } = createMockReqRes({ method: 'GET' });
        await handler(req, res);
        expect(res.statusCode).toBe(405);
    });

    it('rejects cross-origin requests', async () => {
        const { req, res } = createMockReqRes({ headers: { origin: 'https://evil.example' } });
        await handler(req, res);
        expect(res.statusCode).toBe(403);
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('returns 429 when rate limited', async () => {
        rateLimit.mockResolvedValueOnce({ limited: true, status: 429, body: { error: 'Too many requests.' } });
        const { req, res } = createMockReqRes();
        await handler(req, res);
        expect(res.statusCode).toBe(429);
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('rejects a missing Turnstile token without sending mail', async () => {
        const { 'cf-turnstile-response': _omit, ...body } = VALID_BODY;
        const { req, res } = createMockReqRes({ body });
        await handler(req, res);
        expect(res.statusCode).toBe(403);
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('rejects a token Cloudflare says is invalid', async () => {
        fetchMock.mockImplementationOnce(async () =>
            jsonResponse({ success: false, 'error-codes': ['invalid-input-response'] })
        );
        const { req, res } = createMockReqRes();
        await handler(req, res);
        expect(res.statusCode).toBe(403);
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('rejects a token issued for a different action', async () => {
        fetchMock.mockImplementationOnce(async () => jsonResponse({ success: true, action: 'login' }));
        const { req, res } = createMockReqRes();
        await handler(req, res);
        expect(res.statusCode).toBe(403);
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('fails closed when siteverify is unreachable', async () => {
        fetchMock.mockImplementationOnce(async () => { throw new Error('network down'); });
        const { req, res } = createMockReqRes();
        await handler(req, res);
        expect(res.statusCode).toBe(403);
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('fails closed when the Turnstile secret is not configured', async () => {
        vi.stubEnv('TURNSTILE_SECRET_KEY', '');
        const { req, res } = createMockReqRes();
        await handler(req, res);
        expect(res.statusCode).toBe(403);
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('verifies the token, then sends the email with the private key', async () => {
        const { req, res } = createMockReqRes();
        await handler(req, res);

        expect(res.statusCode).toBe(200);
        expect(fetchMock).toHaveBeenCalledTimes(2);

        const [verifyUrl, verifyInit] = fetchMock.mock.calls[0];
        expect(verifyUrl).toBe('https://challenges.cloudflare.com/turnstile/v0/siteverify');
        expect(verifyInit.body.get('secret')).toBe('turnstile-secret');
        expect(verifyInit.body.get('response')).toBe('token-123');
        expect(verifyInit.body.get('remoteip')).toBe('203.0.113.7');

        const [sendUrl, sendInit] = fetchMock.mock.calls[1];
        expect(sendUrl).toBe('https://api.emailjs.com/api/v1.0/email/send');
        const sent = JSON.parse(sendInit.body);
        expect(sent).toMatchObject({
            service_id: 'service',
            template_id: 'template',
            user_id: 'public',
            accessToken: 'private',
            template_params: {
                user_name: 'Ada Lovelace',
                user_email: 'ada@example.com',
                message: 'I would like a website.',
            },
        });
        expect(sent.template_params).not.toHaveProperty('cf-turnstile-response');
    });

    it('returns 502 when EmailJS rejects the send', async () => {
        fetchMock
            .mockImplementationOnce(async () => jsonResponse({ success: true, action: 'contact' }))
            .mockImplementationOnce(async () => ({ ok: false, status: 403, text: async () => 'forbidden' }));
        const { req, res } = createMockReqRes();
        await handler(req, res);
        expect(res.statusCode).toBe(502);
    });
});

describe('validateFields', () => {
    it('trims and accepts valid input', () => {
        const { fields } = validateFields({ user_name: ' Ada ', user_email: 'a@b.co', message: ' hi ' });
        expect(fields).toEqual({ user_name: 'Ada', user_email: 'a@b.co', message: 'hi' });
    });

    it('rejects missing fields', () => {
        expect(validateFields({ user_name: 'Ada', user_email: 'a@b.co' }).error).toBeDefined();
    });

    it('rejects a bad email', () => {
        expect(validateFields({ user_name: 'Ada', user_email: 'nope', message: 'hi' }).error).toMatch(/email/);
    });

    it('rejects an oversized message', () => {
        expect(validateFields({ user_name: 'Ada', user_email: 'a@b.co', message: 'x'.repeat(5001) }).error).toBeDefined();
    });
});
