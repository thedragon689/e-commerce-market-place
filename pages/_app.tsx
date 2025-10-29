import type { AppProps } from 'next/app'
import Head from 'next/head'
import '../styles/globals.css'
import { LocaleProvider } from '../contexts/LocaleContext'

export default function App({ Component, pageProps }: AppProps) {
  return (
    <LocaleProvider>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <Component {...pageProps} />
    </LocaleProvider>
  )
}
