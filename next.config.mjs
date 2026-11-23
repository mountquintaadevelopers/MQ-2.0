/** @type {import('next').NextConfig} */

// Blog images are uploaded to Supabase Storage (the public "blog-images" bucket). Allow exactly that
// folder of this project's Supabase address for next/image - nothing else from outside the site.
const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname : '*.supabase.co'

const nextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: [{ protocol: 'https', hostname: supabaseHost, pathname: '/storage/v1/object/public/blog-images/**' }],
  },
  // The old website's addresses Google still shows (Search Console): send them to the new pages instead of
  // "not found", so those clicks land somewhere real and Google moves to the new address (308, permanent).
  async redirects() {
    return [
      // Only /projects itself: /projects/phase-1 is a real page (the "Projects" breadcrumb points there too)
      { source: '/projects', destination: '/projects/phase-1', permanent: true },
      { source: '/blogs', destination: '/blog', permanent: true },
      { source: '/blogs/:path*', destination: '/blog', permanent: true },
    ]
  },
}

export default nextConfig
