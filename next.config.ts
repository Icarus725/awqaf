import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  webpack: (config) => {
    config.module.rules.push(
      {
        test: /\.md$/,
        use: 'ignore-loader',
      },
      {
        test: /LICENSE|README/,
        use: 'ignore-loader',
      },
      {
        test: /\.d\.ts$/,
        use: 'ignore-loader',
      },
      {
        test: /\.node$/,
        use: 'node-loader',
      }
    );
    return config;
  },
};

export default nextConfig;
