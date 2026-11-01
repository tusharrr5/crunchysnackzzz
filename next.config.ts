import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
const canonical = new URL(siteUrl);
const isHttpsSite = canonical.protocol === "https:" && !/^(localhost|127\.0\.0\.1)$/.test(canonical.hostname);

const supabaseHost = (() => {
  try {
    return process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).host : null;
  } catch {
    return null;
  }
})();

/*
 * Content-Security-Policy. Without nonces (nonces would force every page to be
 * dynamically rendered, which hurts SEO and Core Web Vitals), so inline scripts
 * are allowed but everything else is locked to our own origin, Supabase and the
 * Google Maps embed.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob:${supabaseHost ? ` https://${supabaseHost}` : ""}`,
  "font-src 'self'",
  `connect-src 'self'${supabaseHost ? ` https://${supabaseHost} wss://${supabaseHost}` : ""}${isDev ? " ws: http://localhost:*" : ""}`,
  "frame-src https://www.google.com https://maps.google.com",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "media-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isHttpsSite ? ["upgrade-insecure-requests"] : []),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=(), interest-cohort=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
  ...(isHttpsSite ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }] : []),
];

/**
 * Permanent redirects to the canonical host:
 *  - www ↔ non-www;
 *  - on production with a custom domain, the old *.vercel.app address, so existing
 *    links and search results move to the domain. /api/ is left alone so the Vercel
 *    cron keeps working whichever host it calls. Preview deployments are untouched.
 */
function hostRedirects() {
  if (!isHttpsSite) return [];
  const host = canonical.hostname;
  const alternate = host.startsWith("www.") ? host.slice(4) : `www.${host}`;
  const fromHosts = [alternate];
  if (process.env.VERCEL_ENV === "production" && !host.endsWith(".vercel.app")) fromHosts.push(".+\\.vercel\\.app");
  return fromHosts.flatMap((value) => [
    {
      source: "/",
      has: [{ type: "host" as const, value }],
      destination: `${canonical.origin}/`,
      statusCode: 301 as const,
    },
    {
      source: "/:path((?!api/).+)",
      has: [{ type: "host" as const, value }],
      destination: `${canonical.origin}/:path`,
      statusCode: 301 as const,
    },
  ]);
}

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactStrictMode: true,
  poweredByHeader: false,
  trailingSlash: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 85],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: supabaseHost
      ? [{ protocol: "https", hostname: supabaseHost, pathname: "/storage/v1/object/public/**" }]
      : [],
  },
  experimental: {
    serverActions: { bodySizeLimit: "6mb" },
    // ~10 KB of Tailwind CSS: inlining removes a render-blocking request (better FCP/LCP).
    inlineCss: true,
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
      {
        source: "/admin",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
    ];
  },
  async redirects() {
    return hostRedirects();
  },
};

export default nextConfig;
