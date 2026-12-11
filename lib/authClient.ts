import { createAuthClient } from "better-auth/react"
import { passkeyClient } from "@better-auth/passkey/client"
import { inferAdditionalFields, multiSessionClient } from "better-auth/client/plugins"
import { toast } from "sonner";
import type { auth } from "./auth";
import { config } from "@/config";

export const authClient = createAuthClient({
    // In the browser always call the page's own origin: www vs apex (or a preview URL)
    // would otherwise be cross-origin and blocked by the Content-Security-Policy.
    baseURL: typeof window === "undefined" ? config.BASE_URL : window.location.origin,
    plugins: [
        passkeyClient(),
        multiSessionClient(),
        inferAdditionalFields<typeof auth>(),
    ],
    fetchOptions: {
        onError(e) {
            if (e.error.status === 429) {
                toast.error(e.error.message || "Too many attempts. Please wait a few minutes and try again.", { id: "auth-rate-limit" });
            }
        },
    },
})