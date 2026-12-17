import type { NextConfig } from "next";

const isGitHubPages = process.env.GITHUB_PAGES === "true";
const repository = "LearningHub";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  ...(isGitHubPages ? {
    output: "export" as const,
    basePath: `/${repository}`,
    assetPrefix: `/${repository}/`,
  } : {}),
  images: { unoptimized: true },
};

export default nextConfig;
