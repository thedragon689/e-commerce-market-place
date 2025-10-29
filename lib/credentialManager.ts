// Servizio per gestire le credenziali salvate nel browser in modo sicuro
export class CredentialManager {
  private static readonly CREDENTIALS_KEY = 'savedCredentials';
  private static readonly CREDENTIALS_EXPIRY_DAYS = 30;

  // Salva le credenziali nel browser
  static saveCredentials(email: string, userType: 'user' | 'company' | 'casual_seller', rememberMe: boolean = true): void {
    if (!rememberMe) {
      this.clearCredentials();
      return;
    }

    const credentials = {
      email: this.encrypt(email),
      userType,
      timestamp: Date.now(),
      expiry: Date.now() + (this.CREDENTIALS_EXPIRY_DAYS * 24 * 60 * 60 * 1000)
    };

    try {
      localStorage.setItem(this.CREDENTIALS_KEY, JSON.stringify(credentials));
    } catch (error) {
      console.error('Errore nel salvataggio delle credenziali:', error);
    }
  }

  // Carica le credenziali dal browser
  static loadCredentials(): { email: string; userType: 'user' | 'company' | 'casual_seller' } | null {
    try {
      const savedCredentials = localStorage.getItem(this.CREDENTIALS_KEY);
      if (!savedCredentials) return null;

      const credentials = JSON.parse(savedCredentials);
      
      // Verifica se le credenziali sono scadute
      if (credentials.expiry && Date.now() > credentials.expiry) {
        this.clearCredentials();
        return null;
      }

      return {
        email: this.decrypt(credentials.email),
        userType: credentials.userType
      };
    } catch (error) {
      console.error('Errore nel caricamento delle credenziali:', error);
      this.clearCredentials();
      return null;
    }
  }

  // Pulisce le credenziali salvate
  static clearCredentials(): void {
    try {
      localStorage.removeItem(this.CREDENTIALS_KEY);
    } catch (error) {
      console.error('Errore nella pulizia delle credenziali:', error);
    }
  }

  // Verifica se ci sono credenziali salvate
  static hasSavedCredentials(): boolean {
    return this.loadCredentials() !== null;
  }

  // Criptazione semplice (in produzione usare librerie più sicure)
  private static encrypt(text: string): string {
    // Implementazione base - in produzione usare crypto-js o simile
    return btoa(text);
  }

  // Decriptazione semplice (in produzione usare librerie più sicure)
  private static decrypt(encryptedText: string): string {
    // Implementazione base - in produzione usare crypto-js o simile
    try {
      return atob(encryptedText);
    } catch (error) {
      console.error('Errore nella decriptazione:', error);
      return '';
    }
  }

  // Salva i dati dell'utente dopo il login
  static saveUserData(userData: any, userType: 'user' | 'company' | 'casual_seller'): void {
    try {
      const key = userType === 'user' ? 'user' : userType === 'casual_seller' ? 'casual_seller' : 'company';
      localStorage.setItem(key, JSON.stringify(userData));
      localStorage.setItem('userType', userType);
    } catch (error) {
      console.error('Errore nel salvataggio dei dati utente:', error);
    }
  }

  // Carica i dati dell'utente
  static loadUserData(): { userData: any; userType: 'user' | 'company' | 'casual_seller' } | null {
    try {
      const userType = localStorage.getItem('userType') as 'user' | 'company' | 'casual_seller';
      if (!userType) return null;

      const key = userType === 'user' ? 'user' : userType === 'casual_seller' ? 'casual_seller' : 'company';
      const userData = localStorage.getItem(key);
      
      if (!userData) return null;

      return {
        userData: JSON.parse(userData),
        userType
      };
    } catch (error) {
      console.error('Errore nel caricamento dei dati utente:', error);
      return null;
    }
  }

  // Pulisce tutti i dati dell'utente
  static clearUserData(): void {
    try {
      localStorage.removeItem('user');
      localStorage.removeItem('company');
      localStorage.removeItem('casual_seller');
      localStorage.removeItem('userType');
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
    } catch (error) {
      console.error('Errore nella pulizia dei dati utente:', error);
    }
  }

  // Verifica se l'utente è autenticato
  static isAuthenticated(): boolean {
    const token = localStorage.getItem('token');
    const userData = this.loadUserData();
    return !!(token && userData);
  }

  // Ottiene il token di autenticazione
  static getToken(): string | null {
    return localStorage.getItem('token');
  }

  // Ottiene il refresh token
  static getRefreshToken(): string | null {
    return localStorage.getItem('refreshToken');
  }

  // Salva i token
  static saveTokens(token: string, refreshToken: string): void {
    try {
      localStorage.setItem('token', token);
      localStorage.setItem('refreshToken', refreshToken);
    } catch (error) {
      console.error('Errore nel salvataggio dei token:', error);
    }
  }
}

export default CredentialManager;

