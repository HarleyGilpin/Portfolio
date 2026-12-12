import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { computeRoute } from "@vercel/analytics";
import { useLocation, useParams } from "react-router";
import { beforeSend } from "../lib/analytics";

const basePath = import.meta.env.VITE_VERCEL_OBSERVABILITY_BASEPATH;
const configString = import.meta.env.VITE_VERCEL_OBSERVABILITY_CLIENT_CONFIG;

// Vercel Web Analytics and Speed Insights. Neither package ships a React
// Router entry point, and their /remix ones import @remix-run/react. This
// does what those wrappers do with React Router's own hooks, so data is
// grouped by route ("/blog/[slug]").
export default function VercelInsights() {
    const params = useParams();
    const { pathname } = useLocation();
    const route = computeRoute(pathname, params);

    return (
        <>
            <Analytics
                mode={import.meta.env.DEV ? "development" : "production"}
                route={route}
                path={pathname}
                basePath={basePath}
                configString={configString}
                framework="react-router"
                beforeSend={beforeSend}
            />
            {!import.meta.env.DEV && (
                <SpeedInsights
                    route={route}
                    basePath={basePath}
                    configString={configString}
                    framework="react-router"
                    beforeSend={beforeSend}
                />
            )}
        </>
    );
}
