import type { NextPage } from 'next'
import Head from 'next/head'
import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import LoginPage from '../components/LoginPage'

const Home: NextPage = () => {
  const router = useRouter()
  const [showLogin, setShowLogin] = useState(false)
  const [isChecking, setIsChecking] = useState(true)

  // Verifica se l'utente è già autenticato e mostra il login
  useEffect(() => {
    const checkAuth = () => {
      try {
        // Verifica che sia lato client
        if (typeof window === 'undefined') {
          setShowLogin(true)
          setIsChecking(false)
          return
        }

        const token = localStorage.getItem('token')
        const userType = localStorage.getItem('userType')
        const userData = localStorage.getItem('user')
        const companyData = localStorage.getItem('company')
        const sellerData = localStorage.getItem('casual_seller')
        
        if (token) {
          // Determina la destinazione in base al tipo di utente
          if (userType === 'company' && companyData) {
            router.push('/company-dashboard')
            return
          } else if (userType === 'casual_seller' && sellerData) {
            router.push('/casual-seller-admin')
            return
          } else if (userData) {
            try {
              const user = JSON.parse(userData)
              if (user.role === 'admin') {
                router.push('/admin-dashboard')
                return
              } else {
                router.push('/shop')
                return
              }
            } catch (e) {
              console.error('Error parsing user data:', e)
            }
          }
        }
      } catch (error) {
        console.error('Errore verifica auth:', error)
      }
      
      // Se non autenticato o errore, mostra il login
      setIsChecking(false)
      setShowLogin(true)
    }

    // Small delay per assicurarsi che localStorage sia disponibile
    const timer = setTimeout(checkAuth, 300)
    
    return () => clearTimeout(timer)
  }, [router])

  const handleLogin = (email: string, password: string) => {
    console.log('Login:', email);
    // Il reindirizzamento sarà gestito automaticamente dal LoginPage
  };

  // Mostra loading solo brevemente
  if (isChecking) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-white border-t-transparent mx-auto mb-4"></div>
          <p className="text-white text-lg">Caricamento...</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <Head>
        <title>ARTIST HUB - Benvenuto</title>
        <meta name="description" content="Marketplace per artisti e artigiani" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <LoginPage onLogin={handleLogin} />
    </>
  )
}

export default Home
