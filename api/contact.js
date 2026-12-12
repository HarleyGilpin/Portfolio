import { rateLimit, getClientIp } from './_utils/rate-limit.js';
import { validateOrigin } from './_utils/csrf.js';
import { rejectBots } from './_utils/botid.js';
import { verifyTurnstile } from './_utils/turnstile.js';

const EMAILJS_SEND_URL = 'https://api.emailjs.com/api/v1.0/email/send';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const LIMITS = {
    user_name: 100,
    user_email: 254,
    message: 5000,
};

function env(name) {
    // Fall back to the VITE_ names the client used before sending moved server-side
    return process.env[name] || process.env[`VITE_${name}`];
}

/**
 * Validate and normalise the submitted fields.
 * @returns {{ fields?: { user_name: string, user_email: string, message: string }, error?: string }}
 */
export function validateFields(body) {
    const fields = {};
    for (const [key, max] of Object.entries(LIMITS)) {
        const value = typeof body?.[key] === 'string' ? body[key].trim() : '';
        if (!value) {
            return { error: 'Please fill in your name, email and message.' };
        }
        if (value.length > max) {
            return { error: `That ${key === 'message' ? 'message' : 'field'} is too long.` };
        }
        fields[key] = value;
    }

    if (!EMAIL_PATTERN.test(fields.user_email)) {
        return { error: 'Please enter a valid email address.' };
    }

    return { fields };
}

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const csrf = validateOrigin(req);
    if (!csrf.valid) {
        return res.status(csrf.status).json(csrf.body);
    }

    // 5 messages per 10 minutes per IP
    const rl = await rateLimit(req, { maxRequests: 5, windowMs: 10 * 60_000, keyPrefix: 'contact' });
    if (rl.limited) {
        return res.status(429).json(rl.body);
    }

    const bot = await rejectBots(req);
    if (bot.blocked) {
        return res.status(bot.status).json(bot.body);
    }

    const { fields, error } = validateFields(req.body);
    if (error) {
        return res.status(400).json({ error });
    }

    const captcha = await verifyTurnstile(req.body['cf-turnstile-response'], getClientIp(req), {
        expectedAction: 'contact',
    });
    if (!captcha.success) {
        console.warn('Contact form rejected by Turnstile:', captcha.errorCodes.join(', '));
        return res.status(403).json({ error: 'Spam check failed. Please refresh the page and try again.' });
    }

    const serviceId = env('EMAILJS_SERVICE_ID');
    const templateId = env('EMAILJS_TEMPLATE_ID');
    const publicKey = env('EMAILJS_PUBLIC_KEY');
    const privateKey = process.env.EMAILJS_PRIVATE_KEY;
    if (!serviceId || !templateId || !publicKey || !privateKey) {
        console.error('EmailJS environment variables are not fully set');
        return res.status(500).json({ error: 'Email is not configured. Please email me directly.' });
    }

    try {
        const response = await fetch(EMAILJS_SEND_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                service_id: serviceId,
                template_id: templateId,
                user_id: publicKey,
                accessToken: privateKey,
                template_params: fields,
            }),
            signal: AbortSignal.timeout(10_000),
        });

        if (!response.ok) {
            console.error('EmailJS send failed:', response.status, await response.text());
            return res.status(502).json({ error: 'Could not send your message. Please email me directly.' });
        }
    } catch (sendError) {
        console.error('EmailJS request error:', sendError);
        return res.status(502).json({ error: 'Could not send your message. Please email me directly.' });
    }

    return res.status(200).json({ success: true });
}
