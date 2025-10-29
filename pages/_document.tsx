import { Html, Head, Main, NextScript } from 'next/document'

export default function Document() {
  return (
    <Html lang="it">
      <Head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="description" content="ArtisticHub - Marketplace per prodotti artistici e artigianali unici" />
        <meta name="keywords" content="arte, artigianato, ceramica, gioielli, mobili, prodotti artistici" />
        
        {/* PWA Meta Tags */}
        <meta name="application-name" content="ArtisticHub" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="ArtisticHub" />
        <meta name="format-detection" content="telephone=no" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="msapplication-config" content="/icons/browserconfig.xml" />
        <meta name="msapplication-TileColor" content="#8B5CF6" />
        <meta name="msapplication-tap-highlight" content="no" />
        <meta name="theme-color" content="#8B5CF6" />
        
        {/* Icons */}
        <link rel="icon" href="/favicon.png" type="image/png" />
        <link rel="icon" href="/logo.png" type="image/png" />
        <link rel="apple-touch-icon" href="/logo.png" />
        <link rel="apple-touch-icon" sizes="152x152" href="/logo.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/logo.png" />
        <link rel="apple-touch-icon" sizes="167x167" href="/logo.png" />
        
        {/* Manifest */}
        <link rel="manifest" href="/manifest.json" />
        
        {/* Splash Screens */}
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        
        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content="ArtisticHub - E-commerce Artistico" />
        <meta property="og:description" content="Scopri prodotti artistici e artigianali unici da artisti talentuosi" />
        <meta property="og:site_name" content="ArtisticHub" />
        <meta property="og:url" content="https://artistichub.com" />
        <meta property="og:image" content="/images/og-image.jpg" />
        
        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content="https://artistichub.com" />
        <meta name="twitter:title" content="ArtisticHub - E-commerce Artistico" />
        <meta name="twitter:description" content="Scopri prodotti artistici e artigianali unici da artisti talentuosi" />
        <meta name="twitter:image" content="/images/twitter-image.jpg" />
        
        {/* Preconnect per performance */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}

Document.getInitialProps = async (ctx) => {
  const initialProps = await ctx.defaultGetInitialProps(ctx)
  return {
    ...initialProps,
  }
}
