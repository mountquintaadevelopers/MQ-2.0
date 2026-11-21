import { Layout } from '@/components/layout/Layout.jsx'
import { LeadModalProvider } from '@/context/LeadModalContext.jsx'
import { ChatProvider } from '@/context/ChatContext.jsx'
import { Analytics, AnalyticsNoscript } from '@/components/seo/Analytics.jsx'
// the footer's list of location pages - built on the server from the pSEO data (only the links reach the browser)
import { pseoFooter } from '@/data/pseo/build.js'

/**
 * The public website's frame (every route in this "(site)" group; the group name is not part of the URL):
 * header, footer, lead forms, chat assistant and analytics. Staff pages (/login, /dashboard…) live
 * outside this group, so visitors' analytics never count staff and the dashboard stays light.
 */
export default function SiteLayout({ children }) {
  return (
    <>
      <AnalyticsNoscript />
      <LeadModalProvider>
        {/* inside the lead modal: an answer can open the site-visit form */}
        <ChatProvider>
          <Layout footerPlaces={pseoFooter}>{children}</Layout>
        </ChatProvider>
      </LeadModalProvider>
      <Analytics />
    </>
  )
}
