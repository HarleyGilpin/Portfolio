import { useRef, useState } from 'react';
import { toast } from 'sonner';

/**
 * Shared submit logic for the contact forms. Posts to /api/contact, which
 * verifies the Turnstile token before sending the email.
 */
export default function useContactForm(successMessage) {
    const formRef = useRef(null);
    const turnstileRef = useRef(null);
    const [token, setToken] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!token) {
            toast.error('Please complete the spam check first.');
            return;
        }

        setIsLoading(true);
        const form = e.currentTarget;
        try {
            const payload = Object.fromEntries(new FormData(form));
            payload['cf-turnstile-response'] = token;

            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            const data = await response.json().catch(() => ({}));
            if (!response.ok) {
                throw new Error(data.error || `Request failed (${response.status})`);
            }

            toast.success(successMessage);
            form.reset();
        } catch (error) {
            console.error('Contact form error:', error);
            toast.error(`Failed: ${error.message}`);
        } finally {
            turnstileRef.current?.reset();
            setIsLoading(false);
        }
    };

    return { formRef, turnstileRef, token, setToken, isLoading, handleSubmit };
}
