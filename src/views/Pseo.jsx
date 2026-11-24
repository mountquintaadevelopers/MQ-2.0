import { Landing } from './Home.jsx'

/**
 * The farmland pages (data/pseo/build.js → src/app/(site)/farmland, …/farmland-near), the /farmland hub included:
 * every one is the landing page (views/Home.jsx → Landing) - the same hero, films, amenities, "six things",
 * payment journey, site walk and reviews - with the page's own headline ("Managed farm plots near Kodathi") and
 * line, and its own questions in the FAQ.
 *
 * A place page's own facts - where it is, the drive, what's near it (nearby places linked to their pages), a
 * home's details - are questions in that FAQ (build.js), not a section of their own: the page looks like the
 * landing page, and the answers are still in the HTML and the FAQ schema for search engines and AI answers.
 *
 * Server component: only the headline, the line and the questions go to the browser, not the rest of the page's data.
 */
export function PseoPage({ page }) {
  return <Landing heroTitle={page.heroTitle || page.h1} heroSub={page.intro} heroSubShort={page.introShort} faqs={page.faqs} />
}
