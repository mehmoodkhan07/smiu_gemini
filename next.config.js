/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Allows images from any HTTPS domain found by Google Search
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**', // Matches any domain or subdomain
      },
    ],
  },
}

module.exports = nextConfig