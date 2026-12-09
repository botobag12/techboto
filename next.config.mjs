/** @type {import('next').NextConfig} */
const nextConfig = {
  /* Images: remote patterns are allow-listed per source as they are
     added (Supabase Storage, Unsplash editorial). None yet in Phase 1. */
  images: {
    remotePatterns: [],
  },
};

export default nextConfig;
