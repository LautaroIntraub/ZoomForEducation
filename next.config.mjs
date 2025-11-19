/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  basePath: '/mod/zoommeeting/static',
  assetPrefix: '/mod/zoommeeting/static',
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  compiler: {
    removeConsole: false,
  },
};

export default nextConfig;
