import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
    ],
  },
  devIndicators: {
    buildActivity: false,
  },
  // The following is required for Firebase Studio to work correctly.
  experimental: {
    // This is required for the Genkit inspector to work correctly.
    instrumentationHook: true,
    // The following is required for the Next.js dev server to work inside of a container.
    serverActions: {
      allowedOrigins: ['6000-firebase-studio-1762877899914.cluster-osvg2nzmmzhzqqjio6oojllbg4.cloudworkstations.dev'],
    },
  },
};

export default nextConfig;
