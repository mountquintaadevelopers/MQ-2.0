import { MERGED } from './src/data/pseo/merged.js'

/** @type {import('next').NextConfig} */

// Blog images are uploaded to Supabase Storage (the public "blog-images" bucket). Allow exactly that
// folder of this project's Supabase address for next/image - nothing else from outside the site.
const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname : '*.supabase.co'

const nextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: [{ protocol: 'https', hostname: supabaseHost, pathname: '/storage/v1/object/public/blog-images/**' }],
    // Vercel's free plan allows 5,000 image transformations a month: keep each one for 31 days (uploads get a new
    // file name every time, so a long cache never shows an old picture)
    minimumCacheTTL: 2678400,
  },
  // Pictures, films and downloads in /public: a returning visitor's browser keeps them for a week instead of asking
  // Vercel again on every page (each ask is a counted request on the free plan). To change a picture, give the new
  // file a new name - the same name may show the old one to returning visitors for up to a week.
  async headers() {
    const week = [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=86400' }]
    return ['/images/:path*', '/videos/:path*', '/icons/:path*', '/downloads/:path*'].map((source) => ({ source, headers: week }))
  },
  // The old website's addresses Google still shows (Search Console): send them to the new pages instead of
  // "not found", so those clicks land somewhere real and Google moves to the new address (308, permanent).
  async redirects() {
    return [
      // the Projects pages were removed: every /projects address goes to View Plots (the same 33 plots)
      { source: '/projects', destination: '/view-plots', permanent: true },
      { source: '/projects/:path*', destination: '/view-plots', permanent: true },
      { source: '/blogs', destination: '/blog', permanent: true },
      { source: '/blogs/:path*', destination: '/blog', permanent: true },
      // search pages folded into a stronger page (src/data/pseo/merged.js)
      ...Object.entries(MERGED).map(([source, destination]) => ({ source, destination, permanent: true })),
    ]
  },
}

export default nextConfig
