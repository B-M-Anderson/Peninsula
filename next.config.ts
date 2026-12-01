import type { NextConfig } from "next";

// Response headers every route carries. HSTS is added by Vercel on the custom
// domain; a full script-src CSP is deliberately not attempted here (inline
// theme script, analytics, embeds) — frame-ancestors covers the clickjacking
// case on its own.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
];

const nextConfig: NextConfig = {
  reactCompiler: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      // Darkroom prints live in the project's Vercel Blob store.
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com" },
      // YT/SUBSTACK OFF
      // Video posters, so they get a srcset and AVIF like every other image.
      // { protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/**" },
      // Substack post covers, from the RSS feed (see app/lib/posts.ts).
      // { protocol: "https", hostname: "substackcdn.com" },
      // { protocol: "https", hostname: "substack-post-media.s3.amazonaws.com" },
      // GitHub's social card for a repo, shown in the projects page's activity.mlx (app/lib/activity.ts).
      { protocol: "https", hostname: "opengraph.githubassets.com" },
    ],
  },
  // YT/SUBSTACK OFF: the Posts page is offline, so old links go home. Temporary (307)
  // so browsers don't remember it after the page returns.
  async redirects() {
    return [{ source: "/posts", destination: "/", permanent: false }];
  },
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      // Piece drawings rarely change: browsers keep them for a week instead of asking every visit.
      { source: "/chess/:file([a-z]{2}\\.svg)", headers: [{ key: "Cache-Control", value: "public, max-age=604800" }] },
    ];
  },
};

export default nextConfig;
