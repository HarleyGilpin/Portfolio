import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY;

let scriptPromise = null;

function loadTurnstile() {
    if (window.turnstile) return Promise.resolve(window.turnstile);
    scriptPromise ??= new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = SCRIPT_SRC;
        script.async = true;
        script.onload = () => resolve(window.turnstile);
        script.onerror = () => {
            scriptPromise = null;
            reject(new Error('Failed to load Turnstile'));
        };
        document.head.appendChild(script);
    });
    return scriptPromise;
}

/**
 * Cloudflare Turnstile widget. Renders inside a form and adds a hidden
 * `cf-turnstile-response` input that the server verifies.
 * Call ref.current.reset() after each submit: tokens are single-use.
 */
const TurnstileWidget = forwardRef(function TurnstileWidget({ action, onTokenChange, className = '' }, ref) {
    const containerRef = useRef(null);
    const widgetIdRef = useRef(null);
    const onTokenChangeRef = useRef(onTokenChange);
    onTokenChangeRef.current = onTokenChange;

    useImperativeHandle(ref, () => ({
        reset() {
            onTokenChangeRef.current?.(null);
            if (widgetIdRef.current !== null) window.turnstile?.reset(widgetIdRef.current);
        },
    }), []);

    useEffect(() => {
        if (!SITE_KEY) {
            console.error('VITE_TURNSTILE_SITE_KEY is not set; the contact form cannot be submitted.');
            return undefined;
        }

        let cancelled = false;
        loadTurnstile()
            .then((turnstile) => {
                if (cancelled || !containerRef.current) return;
                widgetIdRef.current = turnstile.render(containerRef.current, {
                    sitekey: SITE_KEY,
                    action,
                    theme: 'dark',
                    callback: (token) => onTokenChangeRef.current?.(token),
                    'expired-callback': () => onTokenChangeRef.current?.(null),
                    'error-callback': () => onTokenChangeRef.current?.(null),
                });
            })
            .catch((error) => console.error(error));

        return () => {
            cancelled = true;
            if (widgetIdRef.current !== null) {
                window.turnstile?.remove(widgetIdRef.current);
                widgetIdRef.current = null;
            }
        };
    }, [action]);

    return <div ref={containerRef} className={className} />;
});

export default TurnstileWidget;
