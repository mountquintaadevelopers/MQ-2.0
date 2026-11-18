import { lazy } from 'react'
import { Route, Routes } from 'react-router'
import { Layout } from './components/layout/Layout.jsx'
import { ToastProvider } from './context/ToastContext.jsx'
import { LeadModalProvider } from './context/LeadModalContext.jsx'
import Home from './pages/Home.jsx'

/**
 * App routes + providers, WITHOUT a router — the browser entry (main.jsx) wraps this in
 * <BrowserRouter>, the prerender entry (entry-server.jsx) in <StaticRouter>.
 *
 * Home ships in the main bundle (fastest first paint); inner pages are code-split.
 * To add a page: add it to `pages` in data/config.js (SEO + sitemap + prerender), create the
 * component in src/pages, add a <Route> below, and link it from `nav` / `footerLinks`.
 */
const pages = () => import('./pages/Pages.jsx')
const About = lazy(() => pages().then((m) => ({ default: m.About })))
const Phase1 = lazy(() => pages().then((m) => ({ default: m.Phase1 })))
const ViewPlots = lazy(() => pages().then((m) => ({ default: m.ViewPlotsPage })))
const PlotPage = lazy(() => pages().then((m) => ({ default: m.PlotPage })))
const Amenities = lazy(() => pages().then((m) => ({ default: m.AmenitiesPage })))
const Gallery = lazy(() => pages().then((m) => ({ default: m.Gallery })))
const GalleryAlbum = lazy(() => pages().then((m) => ({ default: m.GalleryAlbum })))
const VirtualTour = lazy(() => pages().then((m) => ({ default: m.VirtualTourPage })))
const Blog = lazy(() => pages().then((m) => ({ default: m.Blog })))
const Contact = lazy(() => pages().then((m) => ({ default: m.Contact })))
const LegalDocuments = lazy(() => pages().then((m) => ({ default: m.LegalDocuments })))
const PrivacyPolicy = lazy(() => pages().then((m) => ({ default: m.PrivacyPolicy })))
const Terms = lazy(() => pages().then((m) => ({ default: m.Terms })))
const NotFound = lazy(() => pages().then((m) => ({ default: m.NotFound })))

export default function App() {
  return (
    <ToastProvider>
      <LeadModalProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="about" element={<About />} />
            <Route path="projects/phase-1" element={<Phase1 />} />
            <Route path="view-plots" element={<ViewPlots />} />
            <Route path="view-plots/:plotSlug" element={<PlotPage />} />
            <Route path="amenities" element={<Amenities />} />
            <Route path="gallery" element={<Gallery />} />
            <Route path="gallery/:album" element={<GalleryAlbum />} />
            <Route path="virtual-tour" element={<VirtualTour />} />
            <Route path="blog" element={<Blog />} />
            <Route path="contact" element={<Contact />} />
            <Route path="legal-documents" element={<LegalDocuments />} />
            <Route path="privacy-policy" element={<PrivacyPolicy />} />
            <Route path="terms" element={<Terms />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </LeadModalProvider>
    </ToastProvider>
  )
}
