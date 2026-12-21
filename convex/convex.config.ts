import { defineApp } from "convex/server";
import rateLimiter from "@convex-dev/rate-limiter/convex.config";
import staticHosting from "@convex-dev/static-hosting/convex.config";

// The game client owns "/", our own HTTP routes (the 1998 web, webhooks) live under "/api".
const app = defineApp({ httpPrefix: "/api" });
app.use(rateLimiter);
app.use(staticHosting, { httpPrefix: "/" });
export default app;
