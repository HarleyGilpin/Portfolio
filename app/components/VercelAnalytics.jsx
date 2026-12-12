import { Analytics } from "@vercel/analytics/react";
import { computeRoute } from "@vercel/analytics";
import { useLocation, useParams } from "react-router";
import { beforeSend } from "../lib/analytics";

// @vercel/analytics ships no React Router entry point, and its /remix one
// imports @remix-run/react. This does what that wrapper does with React
// Router's own hooks, so pageviews are grouped by route ("/blog/[slug]").
export default function VercelAnalytics() {
    const params = useParams();
    const { pathname } = useLocation();

    return (
        <Analytics
            mode={import.meta.env.DEV ? "development" : "production"}
            route={computeRoute(pathname, params)}
            path={pathname}
            basePath={import.meta.env.VITE_VERCEL_OBSERVABILITY_BASEPATH}
            configString={import.meta.env.VITE_VERCEL_OBSERVABILITY_CLIENT_CONFIG}
            framework="react-router"
            beforeSend={beforeSend}
        />
    );
}
