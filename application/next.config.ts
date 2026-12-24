import type { NextConfig } from "next";

// The public edition uses a local placeholder for listing media.
const nextConfig: NextConfig = { experimental: { cpus: 2 },
  ...(process.env.WHITETAIL_STAGING_BUILD === "1" ? { output: "standalone", images: { unoptimized: true } } : {}),
};

export default nextConfig;
