import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // In-app links are fully prefetched (prefetch on <Link>), which makes
    // clicks instant. Keep those prefetched copies for at most 30s so a
    // payment status that changed in the background (client paid, cron
    // released) never shows stale for long; after 30s, hovering refetches.
    staleTimes: {
      static: 30,
    },
  },
};

export default nextConfig;
