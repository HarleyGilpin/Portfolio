import { describe, it, expect, vi, beforeEach } from 'vitest';
import fs from 'fs';
import path from 'path';

vi.mock('botid/server', () => ({ checkBotId: vi.fn() }));
vi.mock('../../api/_utils/rate-limit.js', () => ({
    rateLimit: vi.fn(async () => ({ limited: false })),
    getClientIp: vi.fn(() => '203.0.113.7'),
}));

import { checkBotId } from 'botid/server';
import { rejectBots } from '../../api/_utils/botid.js';
import contactHandler from '../../api/contact.js';
import { BOTID_PROTECTED_ROUTES } from '../../app/lib/botid.js';

const API_DIR = path.resolve(import.meta.dirname, '../../api');

function mockReqRes(body = {}) {
    return {
        req: { method: 'POST', body, headers: { origin: 'https://harleygilpin.com' } },
        res: {
            statusCode: null,
            body: null,
            status(code) { this.statusCode = code; return this; },
            json(data) { this.body = data; return this; },
        },
    };
}

describe('rejectBots', () => {
    beforeEach(() => vi.clearAllMocks());

    it('blocks requests BotID classifies as bots', async () => {
        checkBotId.mockResolvedValue({ isBot: true, isHuman: false });
        const result = await rejectBots({ headers: {} });
        expect(result).toEqual({ blocked: true, status: 403, body: { error: 'Access denied' } });
    });

    it('allows humans', async () => {
        checkBotId.mockResolvedValue({ isBot: false, isHuman: true });
        expect((await rejectBots({ headers: {} })).blocked).toBe(false);
    });

    it('passes the request headers through for local runs', async () => {
        checkBotId.mockResolvedValue({ isBot: false });
        const headers = { host: 'example.com' };
        await rejectBots({ headers });
        expect(checkBotId).toHaveBeenCalledWith({ advancedOptions: { headers } });
    });

    it('fails open when BotID itself errors', async () => {
        const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
        checkBotId.mockRejectedValue(new Error('no OIDC token'));
        expect((await rejectBots({ headers: {} })).blocked).toBe(false);
        expect(spy).toHaveBeenCalled();
        spy.mockRestore();
    });

    it('stops /api/contact before Turnstile or EmailJS are called', async () => {
        checkBotId.mockResolvedValue({ isBot: true });
        const fetchMock = vi.fn();
        vi.stubGlobal('fetch', fetchMock);
        const { req, res } = mockReqRes({ user_name: 'a', user_email: 'a@b.co', message: 'hi' });
        await contactHandler(req, res);
        expect(res.statusCode).toBe(403);
        expect(fetchMock).not.toHaveBeenCalled();
        vi.unstubAllGlobals();
    });
});

describe('BotID route list', () => {
    // A handler that calls rejectBots() without a matching client entry would
    // see every real visitor as a bot, so the two lists must match exactly.
    it('matches the handlers that call rejectBots()', () => {
        const checked = fs.readdirSync(API_DIR)
            .filter((file) => file.endsWith('.js'))
            .filter((file) => fs.readFileSync(path.join(API_DIR, file), 'utf8').includes('rejectBots('))
            .map((file) => `/api/${file.replace(/\.js$/, '')}`)
            .sort();
        const listed = BOTID_PROTECTED_ROUTES.map((route) => route.path).sort();
        expect(listed).toEqual(checked);
    });
});
