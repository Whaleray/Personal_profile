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
  },
};

export default nextConfig;
