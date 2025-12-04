/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@onboardflow/shared"],
  images: {
    domains: ["img.clerk.com"],
  },
};

module.exports = nextConfig;
