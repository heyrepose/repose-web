const isProduction = process.env.NODE_ENV === "production";

/** Origin of an absolute URL; relative ones are already covered by 'self'. */
function originOf(url) {
  return url?.startsWith("http") ? new URL(url).origin : null;
}

const apiOrigin = originOf(
  process.env.API_BASE_URL ?? "http://localhost:4000/api/v1",
);
const socketOrigin = originOf(
  process.env.SOCKET_URL ?? "http://localhost:4000",
);

// Next.js needs inline scripts without a per-request nonce (which would turn off
// static pages), so this mainly limits where code, frames and data can go.
const contentSecurityPolicy = Object.entries({
  "default-src": ["'self'"],
  "script-src": [
    "'self'",
    "'unsafe-inline'",
    // React Fast Refresh needs eval in development only.
    !isProduction && "'unsafe-eval'",
    "https://accounts.google.com",
  ],
  "style-src": ["'self'", "'unsafe-inline'", "https://accounts.google.com"],
  "img-src": [
    "'self'",
    "data:",
    "blob:",
    "https://res.cloudinary.com",
    "https://lh3.googleusercontent.com",
  ],
  "font-src": ["'self'", "data:"],
  "connect-src": [
    "'self'",
    apiOrigin,
    socketOrigin,
    // http -> ws, https -> wss
    socketOrigin?.replace(/^http/, "ws"),
    "https://api.cloudinary.com",
    "https://accounts.google.com",
  ],
  "frame-src": ["https://accounts.google.com"],
  "object-src": ["'none'"],
  "base-uri": ["'self'"],
  "form-action": ["'self'"],
  "frame-ancestors": ["'none'"],
})
  .map(([name, values]) =>
    [name, ...new Set(values.filter(Boolean))].join(" "),
  )
  .join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  // Google sign-in opens a popup that has to report back.
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  ...(isProduction
    ? [
        {
          key: "Strict-Transport-Security",
          value: "max-age=63072000; includeSubDomains",
        },
      ]
    : []),
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Import only the icons and hooks that are used.
    optimizePackageImports: ["lucide-react", "@tanstack/react-query"],
  },
  // Lets a verification build run beside a live `next dev` (which locks .next).
  distDir: process.env.NEXT_DIST_DIR || ".next",
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  transpilePackages: ["@repose/ui", "@repose/api-types"],
  // Required for Docker prod image (copies only what's needed to run)
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  // Expose non-prefixed env keys to the client bundle (Vercel-friendly; no NEXT_PUBLIC_ required).
  //
  // Docker split-URL strategy
  // ─────────────────────────
  // Inside Docker there are two distinct callers of the API:
  //   1. Browser (client components, apiFetch)  — runs on the HOST machine,
  //      cannot reach Docker-internal hostnames like "api". Must use a URL
  //      the host can reach: either localhost:4000 directly, or a relative
  //      path that Next.js proxies via the rewrites below.
  //   2. Next.js server (serverFetch, RSC, sitemap) — runs INSIDE the web
  //      container, can reach "api:4000" over the Docker bridge network.
  //
  // Solution: set API_BASE_URL to the proxy path "/api/v1" for the
  // browser; the rewrite rule below forwards those requests to the API
  // container. Server-side fetches cannot use a relative URL, so serverFetch
  // calls INTERNAL_API_URL directly (see src/lib/api-client.ts).
  env: {
    API_BASE_URL:
      process.env.API_BASE_URL ?? "http://localhost:4000/api/v1",
    SOCKET_URL: process.env.SOCKET_URL ?? "http://localhost:4000",
    SITE_URL: process.env.SITE_URL ?? "http://localhost:4001",
    // Public OAuth client id (not a secret). Blank = Google sign-in buttons are hidden.
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID ?? "",
    // "true" on test deployments only: pre-fills demo login and shows the Stripe test card hint.
    DEMO_MODE: process.env.DEMO_MODE ?? "",
  },
  // Proxy /api/v1/* → real API (used in Docker where INTERNAL_API_URL is set).
  // In non-Docker environments INTERNAL_API_URL is unset and this rewrite is a no-op.
  // The public path must match the API's own: the refresh cookie is scoped to
  // /api/v1/auth, so under any other prefix the browser never sends it back.
  // /proxy/api/v1 is kept for already-registered URLs (e.g. the Stripe webhook).
  async rewrites() {
    const internalApi = process.env.INTERNAL_API_URL;
    if (!internalApi) return [];
    return ["/api/v1", "/proxy/api/v1"].map((prefix) => ({
      source: `${prefix}/:path*`,
      destination: `${internalApi}/:path*`,
    }));
  },
  // No images.remotePatterns on purpose: see src/components/ui/image.tsx.
  // bottom-left; CSS in globals offsets it above the mobile bottom nav so it stays visible
  devIndicators: {
    position: "bottom-left",
  },
};

export default nextConfig;
