import type { NextConfig } from 'next';

const config: NextConfig = {
  transpilePackages: ['@moto/types', '@moto/utils'],
};

export default config;
