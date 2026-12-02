'use client'

import Link from '@/components/ui/Link.jsx' // no prefetch on scroll - fetched on hover / touch (Vercel free plan)
import { usePathname } from 'next/navigation'

/**
 * Next.js stand-in for React Router's <NavLink>, with the same API:
 *   <NavLink to="/about" end className={({ isActive }) => …}>About</NavLink>
 * Active = exact match, or (without `end`) any path below it. Active links get aria-current="page".
 */
export function NavLink({ to, end = false, className, children, ...rest }) {
  const pathname = usePathname()
  const isActive = pathname === to || (!end && to !== '/' && pathname.startsWith(`${to}/`))
  return (
    <Link
      href={to}
      aria-current={isActive ? 'page' : undefined}
      className={typeof className === 'function' ? className({ isActive }) : className}
      {...rest}
    >
      {children}
    </Link>
  )
}
