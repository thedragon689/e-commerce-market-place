import crypto from 'crypto';

// Funzione per hash delle password
export const hashPassword = (password: string): string => {
  return crypto.createHash('sha256').update(password).digest('hex');
};

// Funzione per verificare password
export const verifyPassword = (password: string, hashedPassword: string): boolean => {
  return hashPassword(password) === hashedPassword;
};

// Database hardcoded con password hashate
export const ADMIN_DATABASE = {
  users: [
    {
      id: 'admin-001',
      email: 'luca.faggi73@gmail.com',
      password: hashPassword('19Luca73!'), // Password hashata nel database
      firstName: 'Luca',
      lastName: 'Faggi',
      role: 'admin',
      userType: 'admin',
      privileges: {
        globalAccess: true,
        canDeleteUsers: true,
        canDeleteCompanies: true,
        canDeleteSellers: true,
        canDeleteProducts: true,
        canManageSystem: true,
        canViewAllData: true,
        canMakeDecisions: true
      },
      createdAt: new Date().toISOString(),
      lastLogin: null as string | null
    },
    {
      id: 'user-001',
      email: 'mario.rossi@hartisthub.com',
      password: hashPassword('Mario2024!'),
      firstName: 'Mario',
      lastName: 'Rossi',
      role: 'user',
      userType: 'user',
      createdAt: new Date().toISOString(),
      lastLogin: null as string | null
    },
    {
      id: 'company-001',
      email: 'techcorp@hartisthub.com',
      password: hashPassword('TechCorp2024!'),
      firstName: 'TechCorp',
      lastName: 'Solutions',
      role: 'company',
      userType: 'company',
      createdAt: new Date().toISOString(),
      lastLogin: null as string | null
    },
    {
      id: 'seller-001',
      email: 'artista.libero@hartisthub.com',
      password: hashPassword('Artista2024!'),
      firstName: 'Artista',
      lastName: 'Libero',
      role: 'casual_seller',
      userType: 'casual_seller',
      createdAt: new Date().toISOString(),
      lastLogin: null as string | null
    }
  ]
};

// Funzione per autenticazione sicura
export const authenticateUser = (email: string, password: string) => {
  const user = ADMIN_DATABASE.users.find(u => u.email === email);
  
  if (!user) {
    return null;
  }
  
  if (!verifyPassword(password, user.password)) {
    return null;
  }
  
  // Aggiorna ultimo login
  user.lastLogin = new Date().toISOString();
  
  // Ritorna dati utente senza password
  const { password: _, ...userWithoutPassword } = user;
  return userWithoutPassword;
};