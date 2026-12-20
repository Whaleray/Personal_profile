const isGithubActions = process.env.GITHUB_ACTIONS === 'true';

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  basePath: isGithubActions ? '/Personal_profile' : '',
  assetPrefix: isGithubActions ? '/Personal_profile/' : '',
  env: {
    NEXT_PUBLIC_BASE_PATH: isGithubActions ? '/Personal_profile' : '',
    NEXT_PUBLIC_SIGNAL_API:
      process.env.NEXT_PUBLIC_SIGNAL_API ||
      'https://whaleray-signal-counter.aoy05610.workers.dev',
  },
};

export default nextConfig;
