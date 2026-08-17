import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Consume the workspace packages from their built dist (real .js files).
  // For live library editing, run tsup watch alongside:
  //   pnpm --filter @jsonlens/core --filter @jsonlens/react dev
  // dist updates → Next Fast Refresh reloads the playground.
  transpilePackages: ["@jsonlens/core", "@jsonlens/react", "@jsonlens/themes"],
};

export default nextConfig;
