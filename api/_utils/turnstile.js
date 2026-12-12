/**
 * Cloudflare Turnstile server-side token verification.
 * https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
 */

const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const MAX_TOKEN_LENGTH = 2048;

/**
 * Verify a Turnstile token with Cloudflare.
 * Fails closed: a missing secret, a network error or a bad response all count as failure.
 *
 * @param {unknown} token - The cf-turnstile-response value from the client
 * @param {string} [remoteIp] - The visitor's IP, passed to Cloudflare as an extra signal
 * @param {{ expectedAction?: string }} [options]
 * @returns {Promise<{ success: boolean, errorCodes: string[] }>}
 */
export async function verifyTurnstile(token, remoteIp, { expectedAction } = {}) {
    const secret = process.env.TURNSTILE_SECRET_KEY;
    if (!secret) {
        console.error('TURNSTILE_SECRET_KEY is not set');
        return { success: false, errorCodes: ['missing-secret'] };
    }

    if (typeof token !== 'string' || token.length === 0 || token.length > MAX_TOKEN_LENGTH) {
        return { success: false, errorCodes: ['invalid-input-response'] };
    }

    const body = new URLSearchParams({ secret, response: token });
    if (remoteIp && remoteIp !== 'unknown') {
        body.set('remoteip', remoteIp);
    }

    let result;
    try {
        const response = await fetch(SITEVERIFY_URL, {
            method: 'POST',
            body,
            signal: AbortSignal.timeout(10_000),
        });
        result = await response.json();
    } catch (error) {
        console.error('Turnstile siteverify request failed:', error);
        return { success: false, errorCodes: ['siteverify-unreachable'] };
    }

    const errorCodes = Array.isArray(result?.['error-codes']) ? result['error-codes'] : [];
    if (result?.success !== true) {
        return { success: false, errorCodes };
    }

    if (expectedAction && result.action !== expectedAction) {
        return { success: false, errorCodes: ['action-mismatch'] };
    }

    return { success: true, errorCodes };
}
