import type { NextConfig } from 'next';

const config: NextConfig = {
  transpilePackages: ['@moto/types', '@moto/utils'],
  experimental: {
    typedRoutes: false,
  },
};

export default config;
