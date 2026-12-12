/**
 * API routes protected by Vercel BotID. initBotId() in entry.client.jsx attaches
 * BotID headers to fetches matching these, and each handler calls rejectBots()
 * from api/_utils/botid.js. Keep both sides in step.
 */
export const BOTID_PROTECTED_ROUTES = [
    { path: '/api/contact', method: 'POST' },
    { path: '/api/create-checkout-session', method: 'POST' },
    { path: '/api/login', method: 'POST' },
];
