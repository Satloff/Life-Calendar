import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Enable React strict mode for better development experience
  reactStrictMode: true,
  devIndicators: false,
  outputFileTracingIncludes: { '/api/*': ['./public/fonts/DepartureMono-Regular.otf'] },
}

export default nextConfig
