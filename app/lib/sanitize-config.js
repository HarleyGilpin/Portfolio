// One allowlist for post HTML, used by sanitize-html at build time and by
// DOMPurify in the browser, so both produce the same markup.
export const ALLOWED_TAGS = [
    'b', 'i', 'em', 'strong', 'a', 'p', 'div', 'br', 'ul', 'ol', 'li',
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'img', 'span', 'hr', 'pre', 'code',
];

export const ALLOWED_ATTR = [
    'href', 'target', 'src', 'alt', 'class', 'style', 'width', 'height', 'data-list',
];
