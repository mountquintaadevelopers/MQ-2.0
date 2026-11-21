/** @type {import('next').NextConfig} */

// Blog images are uploaded to Supabase Storage (the public "blog-images" bucket). Allow exactly that
// folder of this project's Supabase address for next/image - nothing else from outside the site.
const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname : '*.supabase.co'

const nextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: [{ protocol: 'https', hostname: supabaseHost, pathname: '/storage/v1/object/public/blog-images/**' }],
  },
}

export default nextConfig
