import Script from 'next/script'
import { site } from '../../data/config.js'

/**
 * GTM, GA4, the Google Ads tag and Meta Pixel - rendered only when their IDs are set in config.js →
 * site.analytics. Rendered once by src/app/(site)/layout.jsx. Lead conversion events fire from lib/analytics.js.
 * GA4 and Google Ads share one gtag.js: it loads once, and each ID gets its own `config`.
 */
export function Analytics() {
  const { gtmContainerId: gtm, ga4MeasurementId: ga4, googleAdsId: ads, metaPixelId: pixel } = site.analytics
  const tags = [ga4, ads].filter(Boolean)
  return (
    <>
      {gtm && (
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtm}');`}
        </Script>
      )}
      {tags.length > 0 && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${tags[0]}`} strategy="afterInteractive" />
          <Script id="gtag" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());${tags.map((t) => `gtag('config','${t}');`).join('')}`}
          </Script>
        </>
      )}
      {pixel && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixel}');fbq('track','PageView');`}
        </Script>
      )}
    </>
  )
}

/** No-JS fallbacks for GTM and the Pixel - first thing in <body>. */
export function AnalyticsNoscript() {
  const { gtmContainerId: gtm, metaPixelId: pixel } = site.analytics
  if (!gtm && !pixel) return null
  return (
    <noscript>
      {gtm && (
        <iframe
          src={`https://www.googletagmanager.com/ns.html?id=${gtm}`}
          height="0"
          width="0"
          style={{ display: 'none', visibility: 'hidden' }}
          title="Google Tag Manager"
        />
      )}
      {pixel && (
        // eslint-disable-next-line @next/next/no-img-element
        <img height="1" width="1" style={{ display: 'none' }} alt="" src={`https://www.facebook.com/tr?id=${pixel}&ev=PageView&noscript=1`} />
      )}
    </noscript>
  )
}
