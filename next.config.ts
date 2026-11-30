import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  eslint: { ignoreDuringBuilds: true },
  transpilePackages: ['motion'],
  async redirects() {
    return [
      { source: '/marca', destination: '/marca.html', permanent: false },
      // Link curto usado no Instagram (bio, Stories, resposta automática).
      {
        source: '/whatsapp',
        destination:
          'https://wa.me/5544999914796?text=Vim%20pelo%20Instagram%20e%20quero%20conhecer%20a%20eVigia',
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
