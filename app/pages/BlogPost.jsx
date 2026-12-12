import React from 'react';
import { useLoaderData, Navigate } from 'react-router';
import { useBlog } from '../context/BlogContext';
import SEO from '../components/SEO';
import ShareButtons from '../components/ShareButtons';
import DOMPurify from 'dompurify';
import { SITE_URL, postPath, formatPostDate } from '../lib/site';
import { ALLOWED_TAGS, ALLOWED_ATTR } from '../lib/sanitize-config';
import { getPostBySlug, sanitizePostHtml } from '../lib/posts.server';

// Links that open a new tab get rel="noopener noreferrer" so the opened page
// can't navigate this one via window.opener (reverse tabnabbing).
DOMPurify.addHook('afterSanitizeAttributes', (node) => {
    if (node.tagName === 'A' && node.getAttribute('target') === '_blank') {
        node.setAttribute('rel', 'noopener noreferrer');
    }
});

const sanitizeInBrowser = (html) =>
    DOMPurify.sanitize(html || '', { ALLOWED_TAGS, ALLOWED_ATTR });

// Runs at build time for every post in the database, so the post's text and
// meta tags are in the pre-rendered HTML that crawlers fetch.
export async function loader({ params }) {
    const post = await getPostBySlug(params.slug);
    if (!post) return { post: null };
    const { content, ...rest } = post;
    return { post: { ...rest, html: sanitizePostHtml(content) } };
}

// Client-side navigation reads the pre-rendered /blog/<slug>.data file.
// Posts published since the last build have no such file, so fall back to
// the API (the same request the page made before pre-rendering).
export async function clientLoader({ params, serverLoader }) {
    try {
        return await serverLoader();
    } catch {
        const res = await fetch(`/api/post?slug=${encodeURIComponent(params.slug)}`);
        if (!res.ok) return { post: null };
        const { content, ...rest } = await res.json();
        return { post: { ...rest, html: sanitizeInBrowser(content) } };
    }
}

export function HydrateFallback() {
    return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-accent-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
    );
}

// JSON-LD for rich results. "<" is escaped so post text can't close the tag.
const articleJsonLd = (post, url) =>
    JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.excerpt || undefined,
        image: post.image || undefined,
        datePublished: post.created_at,
        dateModified: post.updated_at || post.created_at,
        author: { '@type': 'Person', name: 'Harley Gilpin', url: SITE_URL },
        mainEntityOfPage: url,
    }).replace(/</g, '\\u003c');

const BlogPost = () => {
    const { post: builtPost } = useLoaderData();
    const { posts } = useBlog();
    const [scrollProgress, setScrollProgress] = React.useState(0);

    // The page is built at deploy time; if the post was edited since, show
    // the current version once the post list has loaded.
    const livePost = builtPost && posts.find((p) => p.id === builtPost.id);
    const isNewer = livePost && livePost.updated_at && livePost.updated_at !== builtPost.updated_at;
    const post = React.useMemo(
        () => (isNewer ? { ...livePost, html: sanitizeInBrowser(livePost.content) } : builtPost),
        [isNewer, livePost, builtPost]
    );

    React.useEffect(() => {
        const handleScroll = () => {
            const totalScroll = document.documentElement.scrollTop;
            const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
            const scroll = `${totalScroll / windowHeight}`;
            setScrollProgress(Number(scroll));
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    if (!post) {
        return <Navigate to="/blog" replace />;
    }

    const url = `${SITE_URL}${postPath(post.slug)}`;

    return (
        <div className="pt-4 pb-16 container mx-auto px-4 relative">
            {/* Scroll Progress Bar */}
            <div
                className="fixed top-0 left-0 h-1 bg-accent-primary z-[60]"
                style={{ width: `${scrollProgress * 100}%` }}
            />

            <SEO
                title={post.title}
                description={post.excerpt}
                keywords={post.keywords}
                type="article"
                url={url}
                image={post.image}
                publishedTime={post.created_at}
                modifiedTime={post.updated_at}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: articleJsonLd(post, url) }}
            />

            <article className="max-w-3xl mx-auto">
                <header className="mb-8 text-center">
                    {post.category && (
                        <span className="inline-block px-3 py-1 mb-4 text-xs font-bold tracking-wider text-accent-primary uppercase bg-accent-primary/10 rounded-full">
                            {post.category}
                        </span>
                    )}
                    <h1 className="text-4xl md:text-5xl font-bold mb-4">{post.title}</h1>
                    <p className="text-text-muted">
                        <time dateTime={post.created_at}>{formatPostDate(post.created_at)}</time>
                    </p>
                </header>

                {post.image && (
                    <div className="mb-10 rounded-2xl overflow-hidden shadow-2xl">
                        <img
                            src={post.image}
                            alt={post.title}
                            className="w-full h-auto object-cover max-h-[500px]"
                        />
                    </div>
                )}

                <div
                    className="prose prose-invert prose-lg max-w-none glass-panel p-8 md:p-12"
                    dangerouslySetInnerHTML={{ __html: post.html }}
                />

                <ShareButtons
                    title={post.title}
                    url={url}
                />
            </article>
        </div>
    );
};

export default BlogPost;
