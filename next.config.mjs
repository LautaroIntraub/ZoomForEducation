/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  basePath: '/mod/zoommeeting/static',
  assetPrefix: '/mod/zoommeeting/static',
  generateBuildId: async () => {
    return 'moodle-build'
  },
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
