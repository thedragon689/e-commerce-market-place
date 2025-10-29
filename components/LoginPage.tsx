import React, { useState } from 'react';
import PrismaticBurst from './PrismaticBurst';
import ScrollingText from './ScrollingText';
import PasswordStrengthMeter from './PasswordStrengthMeter';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { User, Lock, Mail, Eye, EyeOff, CheckCircle, AlertCircle, Shield, Crown, Info } from 'lucide-react';
import CredentialManager from '../lib/credentialManager';
import { sellerTiers, categoryCommissions } from '../lib/commissionStructure';

interface LoginPageProps {
  onLogin: (email: string, password: string) => void;
}

type AuthMode = 'login' | 'register' | 'forgot-password' | 'reset-password' | 'success';
type UserType = 'user' | 'company' | 'casual_seller';

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [userType, setUserType] = useState<UserType>('user');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [rememberMe, setRememberMe] = useState(false);
  const [showCommissionModal, setShowCommissionModal] = useState(false);

  // Campi specifici per venditori occasionali
  const [sellerName, setSellerName] = useState('');
  const [sellerSurname, setSellerSurname] = useState('');
  const [sellerPhone, setSellerPhone] = useState('');
  const [sellerAddress, setSellerAddress] = useState('');
  const [sellerCity, setSellerCity] = useState('');
  const [sellerPostalCode, setSellerPostalCode] = useState('');
  const [sellerCountry, setSellerCountry] = useState('');
  const [sellerDescription, setSellerDescription] = useState('');

  // Campi specifici per aziende
  const [companyName, setCompanyName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [vatNumber, setVatNumber] = useState('');
  const [businessLicense, setBusinessLicense] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('');
  const [website, setWebsite] = useState('');
  const [description, setDescription] = useState('');

  // Carica credenziali salvate dal browser
  React.useEffect(() => {
    if (mode === 'login') {
      const savedCredentials = CredentialManager.loadCredentials();
      if (savedCredentials) {
        setEmail(savedCredentials.email);
        setUserType(savedCredentials.userType);
        setRememberMe(true);
      }
    }
  }, [mode]);

  const clearForm = () => {
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setFirstName('');
    setLastName('');
    setPhone('');
    setResetToken('');
    setMessage(null);
    setUserType('user');
    setRememberMe(false);
    
    // Reset campi venditori occasionali
    setSellerName('');
    setSellerSurname('');
    setSellerPhone('');
    setSellerAddress('');
    setSellerCity('');
    setSellerPostalCode('');
    setSellerCountry('');
    setSellerDescription('');
    
    // Reset campi azienda
    setCompanyName('');
    setContactPerson('');
    setVatNumber('');
    setBusinessLicense('');
    setAddress('');
    setCity('');
    setPostalCode('');
    setCountry('');
    setWebsite('');
    setDescription('');
  };

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  const saveCredentials = (email: string, userType: UserType) => {
    CredentialManager.saveCredentials(email, userType, rememberMe);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const endpoint = userType === 'user' ? '/api/auth/login/user' : 
                      userType === 'casual_seller' ? '/api/auth/login/casual-seller' :
                      '/api/auth/login/company';
      
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();
      
      console.log('🔍 Login response:', data);

      if (data.success && data.data) {
        // Salva credenziali nel browser se richiesto
        saveCredentials(email, userType);
        
        // Salva token e dati utente usando CredentialManager
        CredentialManager.saveTokens(data.data.token, data.data.token);
        
        // Salva dati utente in base al tipo
        let userDataToSave = null;
        if (userType === 'user' && data.data.user) {
          userDataToSave = data.data.user;
        } else if (userType === 'company' && data.data.company) {
          userDataToSave = data.data.company;
        } else if (userType === 'casual_seller' && data.data.casualSeller) {
          userDataToSave = data.data.casualSeller;
        }
        
        if (userDataToSave) {
          CredentialManager.saveUserData(userDataToSave, userType);
        }
        
        // Chiama la funzione di login del componente padre
        onLogin(email, password);
        
        showMessage('success', 'Login effettuato con successo! Reindirizzamento...');
        
        // Reindirizza alla pagina appropriata basata sul tipo di utente E ruolo
        let redirectPath = '/shop'; // default
        
        // Controlla direttamente dalla risposta API se è admin
        console.log('🔍 Checking user data:', data.data.user);
        
        if (data.data.user && data.data.user.role === 'admin') {
          console.log('✅ User is admin, redirecting to admin dashboard');
          redirectPath = '/admin-dashboard';
          localStorage.setItem('userType', 'admin');
          localStorage.setItem('user', JSON.stringify(data.data.user));
        } else if (userType === 'company') {
          console.log('✅ User is company, redirecting to company dashboard');
          redirectPath = '/company-dashboard';
        } else if (userType === 'casual_seller') {
          console.log('✅ User is casual seller, redirecting to seller dashboard');
          redirectPath = '/casual-seller-admin';
        } else if (userType === 'user') {
          console.log('✅ User is normal user, redirecting to shop');
          redirectPath = '/shop';
        }
        
        console.log('🎯 Redirecting to:', redirectPath);
        
        setTimeout(() => {
          window.location.href = redirectPath;
        }, 1000);
      } else {
        showMessage('error', data.message);
      }
    } catch (error) {
      showMessage('error', 'Errore di connessione');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      showMessage('error', 'Le password non coincidono');
      return;
    }

    if (password.length < 8) {
      showMessage('error', 'La password deve essere di almeno 8 caratteri');
      return;
    }

    setIsLoading(true);

    try {
      const endpoint = userType === 'user' ? '/api/auth/register/user' : 
                      userType === 'casual_seller' ? '/api/auth/register/casual_seller' :
                      '/api/auth/register/company';
      
      const requestBody = userType === 'user' 
        ? {
            email,
            password,
            first_name: firstName,
            last_name: lastName,
            phone
          }
        : userType === 'casual_seller'
        ? {
            email,
            password,
            first_name: sellerName,
            last_name: sellerSurname,
            phone: sellerPhone,
            address: sellerAddress,
            city: sellerCity,
            postal_code: sellerPostalCode,
            country: sellerCountry,
            description: sellerDescription
          }
        : {
            company_name: companyName,
            email,
            password,
            contact_person: contactPerson,
            phone,
            vat_number: vatNumber,
            business_license: businessLicense,
            address,
            city,
            postal_code: postalCode,
            country,
            website,
            description
          };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      });

      const data = await response.json();

      if (data.success) {
        // Salva credenziali nel browser se richiesto
        saveCredentials(email, userType);
        
        // Salva token e dati utente usando CredentialManager
        CredentialManager.saveTokens(data.data.token, data.data.refreshToken);
        CredentialManager.saveUserData(
          userType === 'user' ? data.data.user : 
          userType === 'casual_seller' ? data.data.casualSeller :
          data.data.company, 
          userType
        );
        
        setMode('success');
        showMessage('success', data.message);
      } else {
        showMessage('error', data.message);
      }
    } catch (error) {
      showMessage('error', 'Errore di connessione');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/password-reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      const data = await response.json();
      showMessage('success', data.message);
      
      if (data.success) {
        setMode('login');
        clearForm();
      }
    } catch (error) {
      showMessage('error', 'Errore di connessione');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      showMessage('error', 'Le password non coincidono');
      return;
    }

    if (password.length < 8) {
      showMessage('error', 'La password deve essere di almeno 8 caratteri');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/password-reset/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: resetToken,
          password
        })
      });

      const data = await response.json();

      if (data.success) {
        setMode('login');
        clearForm();
        showMessage('success', 'Password reimpostata con successo!');
      } else {
        showMessage('error', data.message);
      }
    } catch (error) {
      showMessage('error', 'Errore di connessione');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdminLogin = () => {
    setEmail('luca@admin.com');
    setPassword('password28011973');
    showMessage('success', 'Credenziali admin inserite! Clicca "Accedi" per entrare nel pannello admin.');
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* PrismaticBurst Background */}
      <div className="fixed inset-0 z-0">
        <PrismaticBurst
          animationType="rotate3d"
          intensity={3.0}
          speed={0.6}
          distort={1.5}
          paused={false}
          offset={{ x: 0, y: 0 }}
          hoverDampness={0.5}
          rayCount={24}
          mixBlendMode="screen"
          colors={['#3b82f6', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#84cc16']}
        />
      </div>

      {/* Content Overlay */}
      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Logo e Titolo - Amazon Style */}
          <div className="text-center mb-8">
            {/* Compact Logo */}
            <div className="inline-flex items-center justify-center w-48 h-48 mb-6">
              <img 
                src="/logo.png" 
                alt="ARTIST HUB Logo" 
                className="w-full h-full object-contain drop-shadow-2xl"
              />
            </div>
            
            {/* Hero Title */}
            <h1 className="text-3xl md:text-4xl font-black text-white mb-2">
              {mode === 'login' && 'Accedi al tuo account'}
              {mode === 'register' && 'Crea il tuo account'}
              {mode === 'forgot-password' && 'Recupera la password'}
              {mode === 'reset-password' && 'Reimposta password'}
              {mode === 'success' && 'Benvenuto!'}
            </h1>
            
            {/* Subtitle */}
            <p className="text-white/70 text-sm md:text-base mb-6">
              {mode === 'login' && 'Accedi per continuare lo shopping su Artist Hub'}
              {mode === 'register' && 'Unisciti a migliaia di artisti e artigiani'}
              {mode === 'forgot-password' && 'Ti invieremo le istruzioni per reimpostare la tua password'}
              {mode === 'reset-password' && 'Crea una nuova password sicura'}
              {mode === 'success' && 'Il tuo account è stato creato con successo!'}
            </p>

            {/* Security Badges - Amazon Style */}
            {mode === 'login' && (
              <div className="flex flex-wrap justify-center gap-3 mb-4">
                <div className="flex items-center gap-2 text-white/60 text-xs bg-white/10 px-3 py-2 rounded-lg backdrop-blur-sm">
                  <Shield className="w-4 h-4 text-green-400" />
                  <span>Trasferimento sicuro</span>
                </div>
                <div className="flex items-center gap-2 text-white/60 text-xs bg-white/10 px-3 py-2 rounded-lg backdrop-blur-sm">
                  <Lock className="w-4 h-4 text-blue-400" />
                  <span>Crittografia SSL</span>
                </div>
              </div>
            )}
            
            {/* Messaggio di Benvenuto con Scrolling Text */}
            {mode === 'login' && (
              <div className="min-h-[80px] flex items-center justify-center mb-2">
                <div className="text-white/90 text-lg md:text-xl font-light tracking-wide px-4">
                  <ScrollingText 
                    text="Dove il tuo lavoro e passione prendono vita e comunicano con il mondo"
                    speed={80}
                    className="text-center"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Message Display */}
          {message && (
            <div className={`mb-4 p-4 rounded-lg flex items-center space-x-2 ${
              message.type === 'success' 
                ? 'bg-green-500/20 text-green-200 border border-green-500/30' 
                : 'bg-red-500/20 text-red-200 border border-red-500/30'
            }`}>
              {message.type === 'success' ? (
                <CheckCircle className="w-5 h-5" />
              ) : (
                <AlertCircle className="w-5 h-5" />
              )}
              <span>{message.text}</span>
            </div>
          )}

          {/* Auth Form */}
          <Card className="bg-white/5 backdrop-blur-xl border border-white/20 shadow-2xl rounded-2xl overflow-hidden">
            <CardHeader className="text-center pb-4 border-b border-white/10">
              <CardTitle className="text-lg font-semibold text-white">
                {mode === 'login' && 'Sei già cliente?'}
                {mode === 'register' && 'Nuovo su Artist Hub?'}
                {mode === 'forgot-password' && 'Password dimenticata?'}
                {mode === 'reset-password' && 'Crea nuova password'}
                {mode === 'success' && 'Registrazione completata!'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {mode === 'success' ? (
                <div className="text-center space-y-4">
                  <CheckCircle className="w-16 h-16 text-green-400 mx-auto" />
                  <p className="text-white/80">
                    Controlla la tua email per verificare l'account e completare la registrazione.
                  </p>
                  <Button
                    onClick={() => setMode('login')}
                    className="w-full bg-white/20 hover:bg-white/30 text-white border border-white/30"
                  >
                    Vai al Login
                  </Button>
                </div>
              ) : (
                <form onSubmit={
                  mode === 'login' ? handleLogin :
                  mode === 'register' ? handleRegister :
                  mode === 'forgot-password' ? handleForgotPassword :
                  handleResetPassword
                } className="space-y-6">
                  {/* Reset Token Field (only for reset-password mode) */}
                  {mode === 'reset-password' && (
                    <div className="space-y-2">
                      <Label htmlFor="resetToken" className="text-white font-medium">
                        Token di Reset
                      </Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/60 w-5 h-5" />
                        <Input
                          id="resetToken"
                          type="text"
                          placeholder="Inserisci il token ricevuto via email"
                          value={resetToken}
                          onChange={(e) => setResetToken(e.target.value)}
                          className="pl-10 bg-white/10 border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20"
                          required
                        />
                      </div>
                    </div>
                  )}

                  {/* User Type Selection (only for login mode) */}
                  {mode === 'login' && (
                    <div className="space-y-4">
                      <div className="text-center">
                        <Label className="text-white font-medium text-lg mb-4 block">
                          Tipo di accesso
                        </Label>
                        <div className="grid grid-cols-3 gap-4">
                          <button
                            type="button"
                            onClick={() => setUserType('user')}
                            className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                              userType === 'user'
                                ? 'border-purple-500 bg-purple-500/20 text-white'
                                : 'border-white/30 bg-white/10 text-white/70 hover:border-white/50'
                            }`}
                          >
                            <User className="w-8 h-8 mx-auto mb-2" />
                            <div className="font-medium">Utente</div>
                          </button>
                          <button
                            type="button"
                            onClick={() => setUserType('company')}
                            className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                              userType === 'company'
                                ? 'border-purple-500 bg-purple-500/20 text-white'
                                : 'border-white/30 bg-white/10 text-white/70 hover:border-white/50'
                            }`}
                          >
                            <Shield className="w-8 h-8 mx-auto mb-2" />
                            <div className="font-medium">Azienda</div>
                          </button>
                          <button
                            type="button"
                            onClick={() => setUserType('casual_seller')}
                            className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                              userType === 'casual_seller'
                                ? 'border-purple-500 bg-purple-500/20 text-white'
                                : 'border-white/30 bg-white/10 text-white/70 hover:border-white/50'
                            }`}
                          >
                            <Crown className="w-8 h-8 mx-auto mb-2" />
                            <div className="font-medium">Venditore</div>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Email Field (not for reset-password mode) */}
                  {mode !== 'reset-password' && (
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-white font-medium">
                        Email
                      </Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/60 w-5 h-5" />
                        <Input
                          id="email"
                          type="email"
                          placeholder="inserisci@email.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="pl-10 bg-white/10 border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20"
                          required
                        />
                      </div>
                    </div>
                  )}

                  {/* User Type Selection (only for register mode) */}
                  {mode === 'register' && (
                    <div className="space-y-4">
                      <div className="text-center">
                        <Label className="text-white font-medium text-lg mb-4 block">
                          Che tipo di account vuoi creare?
                        </Label>
                        <div className="grid grid-cols-3 gap-4">
                          <button
                            type="button"
                            onClick={() => setUserType('user')}
                            className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                              userType === 'user'
                                ? 'border-purple-500 bg-purple-500/20 text-white'
                                : 'border-white/30 bg-white/10 text-white/70 hover:border-white/50'
                            }`}
                          >
                            <User className="w-8 h-8 mx-auto mb-2" />
                            <div className="font-medium">Utente</div>
                          </button>
                          <button
                            type="button"
                            onClick={() => setUserType('casual_seller')}
                            className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                              userType === 'casual_seller'
                                ? 'border-purple-500 bg-purple-500/20 text-white'
                                : 'border-white/30 bg-white/10 text-white/70 hover:border-white/50'
                            }`}
                          >
                            <Crown className="w-8 h-8 mx-auto mb-2" />
                            <div className="font-medium">Venditore</div>
                          </button>
                          <button
                            type="button"
                            onClick={() => setUserType('company')}
                            className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                              userType === 'company'
                                ? 'border-purple-500 bg-purple-500/20 text-white'
                                : 'border-white/30 bg-white/10 text-white/70 hover:border-white/50'
                            }`}
                          >
                            <Shield className="w-8 h-8 mx-auto mb-2" />
                            <div className="font-medium">Azienda</div>
                          </button>
                        </div>
                        
                        {/* Small Info Button */}
                        {(userType === 'casual_seller' || userType === 'company') && (
                          <div className="mt-4 flex justify-center">
                            <button
                              type="button"
                              onClick={() => setShowCommissionModal(true)}
                              className="flex items-center gap-2 px-3 py-1.5 bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/40 rounded-lg text-purple-300 text-xs font-medium transition-all"
                            >
                              <Info className="w-4 h-4" />
                              <span>Commissioni e vantaggi</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Name Fields (only for register mode) */}
                  {mode === 'register' && userType === 'user' && (
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="firstName" className="text-white font-medium">
                          Nome
                        </Label>
                        <Input
                          id="firstName"
                          type="text"
                          placeholder="Mario"
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          className="bg-white/10 border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lastName" className="text-white font-medium">
                          Cognome
                        </Label>
                        <Input
                          id="lastName"
                          type="text"
                          placeholder="Rossi"
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          className="bg-white/10 border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20"
                        />
                      </div>
                    </div>
                  )}

                  {/* Casual Seller Fields (only for register mode and casual_seller type) */}
                  {mode === 'register' && userType === 'casual_seller' && (
                    <>
                      <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/30 rounded-lg p-4 mb-4">
                        <div className="flex items-center mb-2">
                          <Crown className="w-5 h-5 text-purple-400 mr-2" />
                          <h3 className="text-white font-semibold">Venditore Occasionale</h3>
                        </div>
                        <p className="text-white/70 text-sm">
                          Puoi vendere fino a <span className="text-purple-400 font-semibold">40 articoli al mese</span>.
                          Ideale per artisti e creativi che vendono occasionalmente.
                        </p>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="sellerName" className="text-white font-medium">
                            Nome *
                          </Label>
                          <Input
                            id="sellerName"
                            type="text"
                            placeholder="Il tuo nome"
                            value={sellerName}
                            onChange={(e) => setSellerName(e.target.value)}
                            className="bg-white/10 border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20"
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="sellerSurname" className="text-white font-medium">
                            Cognome *
                          </Label>
                          <Input
                            id="sellerSurname"
                            type="text"
                            placeholder="Il tuo cognome"
                            value={sellerSurname}
                            onChange={(e) => setSellerSurname(e.target.value)}
                            className="bg-white/10 border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20"
                            required
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="sellerPhone" className="text-white font-medium">
                          Telefono *
                        </Label>
                        <Input
                          id="sellerPhone"
                          type="tel"
                          placeholder="+39 123 456 7890"
                          value={sellerPhone}
                          onChange={(e) => setSellerPhone(e.target.value)}
                          className="bg-white/10 border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20"
                          required
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="sellerAddress" className="text-white font-medium">
                          Indirizzo *
                        </Label>
                        <Input
                          id="sellerAddress"
                          type="text"
                          placeholder="Via, numero civico"
                          value={sellerAddress}
                          onChange={(e) => setSellerAddress(e.target.value)}
                          className="bg-white/10 border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20"
                          required
                        />
                      </div>
                      
                      <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="sellerCity" className="text-white font-medium">
                            Città *
                          </Label>
                          <Input
                            id="sellerCity"
                            type="text"
                            placeholder="Milano"
                            value={sellerCity}
                            onChange={(e) => setSellerCity(e.target.value)}
                            className="bg-white/10 border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20"
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="sellerPostalCode" className="text-white font-medium">
                            CAP *
                          </Label>
                          <Input
                            id="sellerPostalCode"
                            type="text"
                            placeholder="20100"
                            value={sellerPostalCode}
                            onChange={(e) => setSellerPostalCode(e.target.value)}
                            className="bg-white/10 border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20"
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="sellerCountry" className="text-white font-medium">
                            Paese *
                          </Label>
                          <Input
                            id="sellerCountry"
                            type="text"
                            placeholder="Italia"
                            value={sellerCountry}
                            onChange={(e) => setSellerCountry(e.target.value)}
                            className="bg-white/10 border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20"
                            required
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="sellerDescription" className="text-white font-medium">
                          Descrizione Attività
                        </Label>
                        <textarea
                          id="sellerDescription"
                          rows={3}
                          placeholder="Descrivi la tua attività artistica e i prodotti che vendi..."
                          value={sellerDescription}
                          onChange={(e) => setSellerDescription(e.target.value)}
                          className="w-full px-4 py-2 bg-white/10 border border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20 rounded-lg"
                        />
                      </div>
                    </>
                  )}

                  {/* Phone Field (only for register mode) */}
                  {mode === 'register' && userType === 'user' && (
                    <div className="space-y-2">
                      <Label htmlFor="phone" className="text-white font-medium">
                        Telefono (opzionale)
                      </Label>
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="+39 123 456 7890"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="bg-white/10 border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20"
                      />
                    </div>
                  )}

                  {/* Company Fields (only for register mode and company type) */}
                  {mode === 'register' && userType === 'company' && (
                    <>
                      <div className="space-y-2">
                        <Label htmlFor="companyName" className="text-white font-medium">
                          Nome Azienda *
                        </Label>
                        <Input
                          id="companyName"
                          type="text"
                          placeholder="Nome della tua azienda"
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          className="bg-white/10 border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20"
                          required
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="contactPerson" className="text-white font-medium">
                          Persona di Contatto *
                        </Label>
                        <Input
                          id="contactPerson"
                          type="text"
                          placeholder="Nome e cognome"
                          value={contactPerson}
                          onChange={(e) => setContactPerson(e.target.value)}
                          className="bg-white/10 border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20"
                          required
                        />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="vatNumber" className="text-white font-medium">
                            Partita IVA
                          </Label>
                          <Input
                            id="vatNumber"
                            type="text"
                            placeholder="IT12345678901"
                            value={vatNumber}
                            onChange={(e) => setVatNumber(e.target.value)}
                            className="bg-white/10 border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="businessLicense" className="text-white font-medium">
                            Licenza Commerciale
                          </Label>
                          <Input
                            id="businessLicense"
                            type="text"
                            placeholder="Numero licenza"
                            value={businessLicense}
                            onChange={(e) => setBusinessLicense(e.target.value)}
                            className="bg-white/10 border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20"
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="address" className="text-white font-medium">
                          Indirizzo *
                        </Label>
                        <Input
                          id="address"
                          type="text"
                          placeholder="Via, numero civico"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          className="bg-white/10 border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20"
                          required
                        />
                      </div>
                      
                      <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="city" className="text-white font-medium">
                            Città *
                          </Label>
                          <Input
                            id="city"
                            type="text"
                            placeholder="Milano"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            className="bg-white/10 border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20"
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="postalCode" className="text-white font-medium">
                            CAP *
                          </Label>
                          <Input
                            id="postalCode"
                            type="text"
                            placeholder="20100"
                            value={postalCode}
                            onChange={(e) => setPostalCode(e.target.value)}
                            className="bg-white/10 border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20"
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="country" className="text-white font-medium">
                            Paese *
                          </Label>
                          <Input
                            id="country"
                            type="text"
                            placeholder="Italia"
                            value={country}
                            onChange={(e) => setCountry(e.target.value)}
                            className="bg-white/10 border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20"
                            required
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="website" className="text-white font-medium">
                          Sito Web
                        </Label>
                        <Input
                          id="website"
                          type="url"
                          placeholder="https://www.tuaazienda.com"
                          value={website}
                          onChange={(e) => setWebsite(e.target.value)}
                          className="bg-white/10 border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20"
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="description" className="text-white font-medium">
                          Descrizione Azienda
                        </Label>
                        <textarea
                          id="description"
                          rows={3}
                          placeholder="Descrivi la tua azienda e i prodotti che vendi..."
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          className="w-full px-4 py-2 bg-white/10 border border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20 rounded-lg"
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="phone" className="text-white font-medium">
                          Telefono *
                        </Label>
                        <Input
                          id="phone"
                          type="tel"
                          placeholder="+39 123 456 7890"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="bg-white/10 border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20"
                          required
                        />
                      </div>
                    </>
                  )}

                  {/* Password Field (not for forgot-password mode) */}
                  {mode !== 'forgot-password' && (
                    <div className="space-y-2">
                      <Label htmlFor="password" className="text-white font-medium">
                        Password
                      </Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/60 w-5 h-5" />
                        <Input
                          id="password"
                          type={showPassword ? 'text' : 'password'}
                          placeholder="Inserisci la password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="pl-10 pr-10 bg-white/10 border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/60 hover:text-white/80 transition-colors"
                        >
                          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                      
                      {/* Password Strength Meter - Solo in registrazione */}
                      {mode === 'register' && password && (
                        <PasswordStrengthMeter password={password} />
                      )}
                      
                      {/* Remember Me checkbox (only for login mode) */}
                      {mode === 'login' && (
                        <div className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id="rememberMe"
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)}
                            className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                          />
                          <Label htmlFor="rememberMe" className="text-white/70 text-sm">
                            Ricordami
                          </Label>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Confirm Password Field (for register and reset-password modes) */}
                  {(mode === 'register' || mode === 'reset-password') && (
                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword" className="text-white font-medium">
                        Conferma Password
                      </Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/60 w-5 h-5" />
                        <Input
                          id="confirmPassword"
                          type={showConfirmPassword ? 'text' : 'password'}
                          placeholder="Conferma la password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="pl-10 pr-10 bg-white/10 border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/20"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/60 hover:text-white/80 transition-colors"
                        >
                          {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold py-3.5 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50"
                  >
                    {isLoading ? (
                      <div className="flex items-center justify-center">
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                        <span>{mode === 'login' && 'Accesso...'}</span>
                        <span>{mode === 'register' && 'Registrazione...'}</span>
                        <span>{mode === 'forgot-password' && 'Invio...'}</span>
                        <span>{mode === 'reset-password' && 'Reset...'}</span>
                      </div>
                    ) : (
                      <>
                        {mode === 'login' && 'Accedi e continua'}
                        {mode === 'register' && 'Crea il tuo account'}
                        {mode === 'forgot-password' && 'Invia istruzioni'}
                        {mode === 'reset-password' && 'Salva password'}
                      </>
                    )}
                  </Button>

                  {/* Navigation Links */}
                  <div className="text-center space-y-3 mt-4">
                    {mode === 'login' && (
                      <>
                        <div className="flex items-center justify-between text-sm">
                          <button
                            type="button"
                            onClick={() => setMode('forgot-password')}
                            className="text-purple-300 hover:text-purple-200 transition-colors underline"
                          >
                            Password dimenticata?
                          </button>
                          <button
                            type="button"
                            onClick={() => setMode('register')}
                            className="text-purple-300 hover:text-purple-200 transition-colors underline font-semibold"
                          >
                            Crea account
                          </button>
                        </div>
                        
                        {/* Admin Login Button */}
                        <div className="pt-4 border-t border-white/10 mt-6">
                          <button
                            type="button"
                            onClick={handleAdminLogin}
                            className="flex items-center justify-center w-full px-4 py-2 bg-gradient-to-r from-purple-600/20 to-pink-600/20 hover:from-purple-600/30 hover:to-pink-600/30 border border-purple-500/30 hover:border-purple-500/50 text-white/90 hover:text-white rounded-lg transition-all duration-200 group"
                          >
                            <Crown className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform" />
                            <span className="text-sm font-medium">Login Admin</span>
                            <Shield className="w-4 h-4 ml-2 group-hover:scale-110 transition-transform" />
                          </button>
                          <p className="text-white/50 text-xs mt-2">
                            Accesso rapido al pannello amministratore
                          </p>
                        </div>
                      </>
                    )}

                    {mode === 'register' && (
                      <div className="flex items-center justify-center gap-2 text-sm text-white/60">
                        Hai già un account?{' '}
                        <button
                          type="button"
                          onClick={() => setMode('login')}
                          className="text-purple-300 hover:text-purple-200 font-semibold transition-colors underline"
                        >
                          Accedi
                        </button>
                      </div>
                    )}

                    {mode === 'forgot-password' && (
                      <div className="flex items-center justify-center gap-2 text-sm text-white/60">
                        Ricordi la password?{' '}
                        <button
                          type="button"
                          onClick={() => setMode('login')}
                          className="text-purple-300 hover:text-purple-200 font-semibold transition-colors underline"
                        >
                          Torna al Login
                        </button>
                      </div>
                    )}

                    {mode === 'reset-password' && (
                      <div className="text-white/60 text-sm">
                        Hai il token?{' '}
                        <button
                          type="button"
                          onClick={() => setMode('login')}
                          className="text-white hover:text-white/80 font-medium transition-colors"
                        >
                          Torna al Login
                        </button>
                      </div>
                    )}
                  </div>
                </form>
              )}
            </CardContent>
          </Card>

          {/* Footer */}
          <div className="text-center mt-8">
            <p className="text-white/60 text-sm">
              © 2024 ArtistHub. Tutti i diritti riservati.
            </p>
          </div>
        </div>
      </div>

      {/* Commission Info Modal */}
      {showCommissionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl border border-white/20 shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="sticky top-0 bg-gradient-to-r from-purple-600 to-pink-600 p-6 rounded-t-2xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Info className="w-6 h-6 text-white" />
                <h2 className="text-2xl font-bold text-white">Struttura Commissioni</h2>
              </div>
              <button
                onClick={() => setShowCommissionModal(false)}
                className="text-white hover:text-white/80 transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Vendor Tiers */}
              <div>
                <h3 className="text-white font-semibold text-lg mb-4">Tipi di Venditore</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {sellerTiers.map((tier) => (
                    <div
                      key={tier.id}
                      className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <Crown className={`w-5 h-5 ${
                            tier.id === 'premium_seller' ? 'text-yellow-400' :
                            tier.id === 'partner_company' ? 'text-blue-400' :
                            tier.id === 'certified_artisan' ? 'text-green-400' :
                            'text-purple-400'
                          }`} />
                          <h4 className="text-white font-semibold">{tier.name}</h4>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-white">{tier.baseFee}%</div>
                        </div>
                      </div>
                      <ul className="space-y-1">
                        {tier.benefits.map((benefit, i) => (
                          <li key={i} className="text-white/70 text-xs flex items-center gap-2">
                            <CheckCircle className="w-3 h-3 text-green-400" />
                            {benefit}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              {/* Category Commissions */}
              <div>
                <h3 className="text-white font-semibold text-lg mb-4">Commissioni per Categoria Prodotto</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {categoryCommissions.map((category) => (
                    <div
                      key={category.categoryId}
                      className="bg-white/5 rounded-lg p-3 border border-white/10 hover:bg-white/10 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <span className="text-white text-sm font-medium line-clamp-2">{category.categoryName}</span>
                        <span className="text-purple-400 font-bold text-lg ml-2 flex-shrink-0">{category.suggestedFee}%</span>
                      </div>
                      {category.notes && (
                        <p className="text-white/50 text-xs line-clamp-2">{category.notes}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Info Note */}
              <div className="p-4 bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-xl">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-purple-400 flex-shrink-0 mt-0.5" />
                  <div className="text-white/80 text-sm">
                    <strong>Come funziona:</strong> La commissione finale applicata è quella più alta tra il tuo tier 
                    di venditore e la categoria del prodotto. Ad esempio, un Venditore Occasionale (8%) che vende Bijoux (15%) 
                    pagherà il 15% di commissione.
                  </div>
                </div>
              </div>

              {/* Close Button */}
              <button
                onClick={() => setShowCommissionModal(false)}
                className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:from-purple-500 hover:to-pink-500 transition-all"
              >
                Chiudi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoginPage;
