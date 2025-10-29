/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://localhost:3003/api/:path*'
      }
    ];
  },
  reactStrictMode: true,
  swcMinify: true,
}

module.exports = nextConfig
