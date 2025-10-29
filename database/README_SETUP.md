# 🗄️ Setup Database PostgreSQL - ArtistHub

## 📋 Requisiti

- PostgreSQL 12+ (o Docker)

## 🚀 Installazione PostgreSQL

### macOS (con Homebrew)

```bash
# Installa PostgreSQL
brew install postgresql@14

# Avvia PostgreSQL
brew services start postgresql@14

# Crea database
createdb artisthub
```

### Linux (Ubuntu/Debian)

```bash
# Installa PostgreSQL
sudo apt-get install postgresql postgresql-contrib

# Avvia PostgreSQL
sudo systemctl start postgresql

# Crea database
sudo -u postgres createdb artisthub
```

### Docker (Consigliato)

```bash
# Avvia PostgreSQL con Docker
docker run -d \
  --name artisthub-postgres \
  -p 5432:5432 \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=artisthub \
  postgres:14

# Verifica che sia avviato
docker ps
```

## 📝 Variabili Ambiente

Crea un file `.env` nella cartella `server/`:

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=artisthub
DB_USER=postgres
DB_PASSWORD=postgres

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-in-production
```

## 🗄️ Applicazione Schema

### Opzione 1: Auto-initialization (Consigliato)

Il server inizializza automaticamente il database all'avvio:

```bash
cd server
npm run dev
```

### Opzione 2: Manuale con psql

```bash
# Connetti a PostgreSQL
psql -U postgres

# Crea database
CREATE DATABASE artisthub;

# Esci e applica schema
\q
psql -U postgres -d artisthub -f database/schema_postgresql_complete.sql
```

### Opzione 3: Script Node.js

```bash
cd server
npx ts-node src/scripts/create-database.ts
```

## ✅ Verifica Setup

```bash
# Connetti al database
psql -U postgres -d artisthub

# Mostra tabelle
\dt

# Verifica struttura
\d users
\d companies
\d casual_sellers

# Esci
\q
```

## 📊 Schema Disponibile

- **schema_postgresql_complete.sql** - Schema completo (30+ tabelle)
- **schema_postgresql.sql** - Schema base
- **init-database.ts** - Auto-initialization nel server

## 🔧 Troubleshooting

### Errore: "role postgres does not exist"

```bash
# Crea utente postgres
sudo -u postgres createuser -s postgres
```

### Errore: "database artisthub does not exist"

```bash
# Crea database
createdb artisthub
```

### Errore: "password authentication failed"

Verifica le credenziali in `.env` e assicurati che PostgreSQL sia avviato.

### Reset Database

```bash
# Elimina e ricrea database
dropdb artisthub
createdb artisthub
psql -U postgres -d artisthub -f database/schema_postgresql_complete.sql
```

## 🎯 Prossimi Passi

1. Installa/avvia PostgreSQL
2. Configura variabili ambiente
3. Avvia il server: `npm run dev`
4. Il database si inizializza automaticamente!

