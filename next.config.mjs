/** @type {import('next').NextConfig} */
const nextConfig = {
  typedRoutes: true,
  ...(process.env.NEXT_OUTPUT_MODE === 'standalone' ? { output: 'standalone' } : {})
};

export default nextConfig;
