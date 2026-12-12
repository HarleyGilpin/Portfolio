/**
 * Vercel BotID server-side check.
 * https://vercel.com/docs/botid/get-started
 *
 * Every route that calls this must also be listed in BOTID_PROTECTED_ROUTES
 * (app/lib/botid.js). The client only attaches BotID headers to listed routes,
 * and an unlisted route sees every visitor as a bot.
 */
import { checkBotId } from 'botid/server';

/**
 * Ask BotID whether the request came from a bot.
 *
 * Fails open: if BotID itself errors (no OIDC token, Vercel API down), the
 * request is allowed and the error logged, so a BotID outage can't take down
 * checkout or login. Rate limits, CSRF checks and Turnstile still apply.
 *
 * @param {import('node:http').IncomingMessage} req
 * @returns {Promise<{ blocked: boolean, status?: number, body?: { error: string } }>}
 */
export async function rejectBots(req) {
    try {
        // On Vercel the headers come from the request context; passing them
        // only matters for local runs outside `vercel dev`.
        const verification = await checkBotId({ advancedOptions: { headers: req.headers } });
        if (verification.isBot) {
            return { blocked: true, status: 403, body: { error: 'Access denied' } };
        }
    } catch (error) {
        console.error('BotID check failed, allowing request:', error);
    }
    return { blocked: false };
}
