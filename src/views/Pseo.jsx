import { Landing } from './Home.jsx'

/**
 * The farmland pages (data/pseo/build.js → src/app/(site)/farmland, …/farmland-near), the /farmland hub included:
 * every one is the landing page (views/Home.jsx → Landing) - the same hero, films, amenities, "six things",
 * payment journey, site walk and reviews - with the page's own headline ("Managed farm plots near Kodathi") and
 * line, and its own questions in the FAQ. Nothing else of its own (no lists of links).
 *
 * Server component: only the headline, the line and the questions go to the browser (Landing), not the rest of
 * the page's data.
 */
export function PseoPage({ page }) {
  return <Landing heroTitle={page.heroTitle || page.h1} heroSub={page.intro} heroSubShort={page.introShort} faqs={page.faqs} />
}
