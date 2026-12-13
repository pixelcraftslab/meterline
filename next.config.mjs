/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  transpilePackages: ['@fiber-pay/sdk', '@nervosnetwork/fiber-js'],
};
export default nextConfig;
