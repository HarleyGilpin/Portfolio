import { startTransition, StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { HydratedRouter } from "react-router/dom";
import { initBotId } from "botid/client/core";
import { BOTID_PROTECTED_ROUTES } from "./lib/botid";

// Patch fetch before hydration so the first protected request carries BotID headers
initBotId({ protect: BOTID_PROTECTED_ROUTES });

startTransition(() => {
    hydrateRoot(
        document,
        <StrictMode>
            <HydratedRouter />
        </StrictMode>
    );
});
