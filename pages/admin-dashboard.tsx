import type { NextPage } from 'next'
import Head from 'next/head'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import dynamic from 'next/dynamic'

// Import dinamico dell'AdminDashboard
const AdminDashboard = dynamic(() => import('../client/src/pages/AdminDashboard'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-white border-t-transparent mx-auto mb-4"></div>
        <p className="text-white text-lg">Caricamento dashboard...</p>
      </div>
    </div>
  )
})

const AdminDashboardPage: NextPage = () => {
  const router = useRouter()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const checkAuth = () => {
      try {
        const token = localStorage.getItem('token')
        const userData = localStorage.getItem('user')
        const user = userData ? JSON.parse(userData) : null
        
        if (token && user && (user.role === 'admin' || user.email === 'luca@prova.com' || user.email === 'luca@admin.com')) {
          setIsAuthenticated(true)
        } else {
          console.log('❌ Accesso negato. Token:', token, 'User:', user);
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
    return null
  }

  return (
    <>
      <Head>
        <title>ARTIST HUB - Dashboard Admin</title>
        <meta name="description" content="Dashboard amministratore" />
      </Head>
      <AdminDashboard />
    </>
  )
}

export default AdminDashboardPage

