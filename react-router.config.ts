import type { Config } from "@react-router/dev/config";
import { STATIC_PAGES, postPath } from "./app/lib/site.js";
import { getAllPosts } from "./app/lib/posts.server.js";

export default {
    ssr: false,
    // Static pages, every blog post in the database, and the sitemap are
    // rendered to HTML at build time. Posts published after a deploy are
    // still served by the SPA fallback until the next build.
    async prerender() {
        const posts = await getAllPosts();
        return [...STATIC_PAGES, ...posts.map((post) => postPath(post.slug)), "/sitemap.xml"];
    },
} satisfies Config;
