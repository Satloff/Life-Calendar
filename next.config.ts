import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Enable React strict mode for better development experience
  reactStrictMode: true,
  devIndicators: false,
  outputFileTracingIncludes: {
    '/api/collection/*': ['./lib/computer/patina.jpg', './public/fonts/DepartureMono-Regular.otf'],
    '/api/wear': ['./lib/computer/patina.jpg'],
    '/api/*': [
      './public/fonts/DepartureMono-Regular.otf',
      './node_modules/next/dist/compiled/@vercel/og/Geist-Regular.ttf',
    ],
  },
}

export default nextConfig
