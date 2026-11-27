import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  eslint: { ignoreDuringBuilds: true },
  transpilePackages: ['motion'],
  async redirects() {
    return [{ source: '/marca', destination: '/marca.html', permanent: false }];
  },
};

export default nextConfig;
