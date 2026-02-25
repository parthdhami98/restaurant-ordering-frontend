/**
 * App config from environment variables.
 * All client-visible env vars must be prefixed with VITE_ (see https://vitejs.dev/guide/env-and-mode).
 */

const ENV = import.meta.env;

/** Backend base URL for API and Socket.IO. */
export const API_BASE_URL =
  typeof ENV.VITE_API_URL === "string" && ENV.VITE_API_URL.length > 0
    ? ENV.VITE_API_URL.replace(/\/$/, "") // strip trailing slash
    : "http://localhost:5000";

/** App title for the header (optional). */
export const APP_TITLE =
  typeof ENV.VITE_APP_TITLE === "string" && ENV.VITE_APP_TITLE.length > 0
    ? ENV.VITE_APP_TITLE
    : "Restaurant Ordering";
