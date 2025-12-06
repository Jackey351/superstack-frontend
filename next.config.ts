import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: '/margin',
        destination: '/credit',
      },
    ];
  },
  
  htmlLimitedBots: /.*/, // force metadata rendered in <head>
  productionBrowserSourceMaps: process.env.NEXT_PUBLIC_SITE_ENV !== 'prod', // for debugging
  async headers() {
    const headers = [
      {
        source: '/charting_library/charting_library/bundles/:slug*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];

    if (process.env.NODE_ENV === 'development') {
      // Allow wildcard CORS locally so browser tooling can reach the dev server.
      headers.unshift({
        source: '/:path*',
        headers: [
          {
            key: 'Access-Control-Allow-Origin',
            value: '*',
          },
          {
            key: 'Access-Control-Allow-Methods',
            value: 'GET,OPTIONS,PATCH,DELETE,POST,PUT',
          },
          {
            key: 'Access-Control-Allow-Headers',
            value:
              'Content-Type, Authorization, X-Requested-With, X-HTTP-Method-Override',
          },
        ],
      });
    }

    return headers;
  },
  turbopack: {
    rules: {
      '*.svg': {
        loaders: [
          {
            loader: '@svgr/webpack',
            options: {
              svgoConfig: {
                plugins: [
                  {
                    name: 'preset-default',
                    params: {
                      overrides: {
                        removeViewBox: false,
                        cleanupIds: false,
                      },
                    },
                  },
                ],
              },
            },
          },
        ],

        as: '*.js',
      },
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'app.hyperliquid.xyz',
      },
      {
        protocol: 'https',
        hostname: 'static.test.superstack.xyz',
      },
      {
        protocol: 'https',
        hostname: 'static.superstack.xyz',
      },
    ],
  },
  webpack(config) {
    // Grab the existing rule that handles SVG imports
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const fileLoaderRule = config.module.rules.find((rule: any) =>
      rule.test?.test?.('.svg'),
    );

    config.module.rules.push(
      // Reapply the existing rule, but only for svg imports ending in ?url
      {
        ...fileLoaderRule,
        test: /\.svg$/i,
        resourceQuery: /url/, // *.svg?url
      },
      // Convert all other *.svg imports to React components
      {
        test: /\.svg$/i,
        issuer: fileLoaderRule.issuer,
        resourceQuery: { not: [...fileLoaderRule.resourceQuery.not, /url/] }, // exclude if *.svg?url
        use: [
          {
            loader: '@svgr/webpack',
            options: {
              svgoConfig: {
                plugins: [
                  {
                    name: 'preset-default',
                    params: {
                      overrides: {
                        removeViewBox: false,
                        cleanupIds: false,
                      },
                    },
                  },
                ],
              },
            },
          },
        ],
      },
    );

    // Modify the file loader rule to ignore *.svg, since we have it handled now.
    fileLoaderRule.exclude = /\.svg$/i;

    config.externals.push('pino-pretty', 'lokijs', 'encoding');

    // if (dev && !isServer) {
    //   const originalEntry = config.entry;
    //   config.entry = async () => {
    //     const entries = await originalEntry();
    //     if (
    //       entries['main-app'] &&
    //       !entries['main-app'].includes('./why-did-you-render.js')
    //     ) {
    //       entries['main-app'].unshift('./why-did-you-render.js');
    //     }
    //     return entries;
    //   };
    // }

    return config;
  },
  output: 'standalone',
};

export default withNextIntl(nextConfig);
