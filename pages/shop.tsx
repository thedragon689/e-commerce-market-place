import type { NextPage } from 'next'
import Head from 'next/head'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import dynamic from 'next/dynamic'

// Import dinamico della pagina products originale
const ProductsPage = dynamic(() => import('./products'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
    </div>
  )
})

const Shop: NextPage = () => {
  const router = useRouter()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Verifica se l'utente è autenticato
    const checkAuth = () => {
      try {
        const token = localStorage.getItem('token')
        const userData = localStorage.getItem('user') || localStorage.getItem('company') || localStorage.getItem('casual_seller')
        
        if (token && userData) {
          setIsAuthenticated(true)
        } else {
          // Reindirizza al login se non autenticato
          router.push('/')
        }
      } catch (error) {
        console.error('Errore verifica autenticazione:', error)
        router.push('/')
      } finally {
        setLoading(false)
      }
    }

    checkAuth()
  }, [router])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-white border-t-transparent mx-auto mb-4"></div>
          <p className="text-white text-lg">Caricamento in corso...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null // Il router sta reindirizzando
  }

  return (
    <>
      <Head>
        <title>ARTIST HUB - Marketplace</title>
        <meta name="description" content="Scopri prodotti artistici unici da artigiani talentuosi" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <ProductsPage />
    </>
  )
}

export default Shop

