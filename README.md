# ArtistHub 🎨

**Il Marketplace Artigianale Italiano - Piattaforma E-commerce Multi-vendor**

ArtistHub è una piattaforma e-commerce completa e moderna dedicata ad artisti, artigiani e piccole aziende italiane per vendere i propri prodotti artigianali online. Si tratta di una soluzione marketplace multi-vendor che consente a venditori indipendenti e aziende di gestire le proprie attività commerciali attraverso un'unica piattaforma integrata.

## ✨ Caratteristiche Principali

### 🎯 Per gli Acquirenti
- **Catalogo Prodotti Affidabile**: Scopri opere d'arte originali e prodotti artigianali unici
- **Multi-Lingua**: Disponibile in Italiano e Inglese
- **Multi-Valuta**: Supporta EUR, USD e GBP con conversione automatica
- **Ricerca Avanzata**: Filtra per categoria, artista, materiale e molto altro
- **Rating e Recensioni**: Visualizza valutazioni e recensioni dei venditori
- **Carrello Intelligente**: Gestisci facilmente i tuoi acquisti
- **Checkout Semplificato**: Processo di pagamento veloce e sicuro
- **Spedizione Gratuita**: Su ordini superiori a €50

### 🏪 Per i Venditori
- **Profilo Venditore**: Crea il tuo negozio online con foto e descrizioni
- **Gestione Inventario**: Traccia scorte, prezzi e disponibilità
- **Dashboard Vendite**: Monitora le tue performance e ordini
- **Sconti e Promozioni**: Crea offerte speciali e gestisci discount
- **Tecniche di Artigianato**: Mostra materiali e tecniche utilizzate
- **Verificazione**: Badge "Verificato" per venditori certificati

### 👥 Tipi di Account
1. **Utente Standard**: Shopping completo e gestione ordini
2. **Venditore Occasionale**: Vendi senza azienda
3. **Azienda/Artigiano**: Profilo business completo
4. **Amministratore**: Gestione completa della piattaforma

### 🔐 Sicurezza
- **Trasferimento sicuro**: Crittografia SSL end-to-end
- **Pagamenti sicuri**: Carte di credito, bonifico, contrassegno
- **Garanzia 30 giorni**: Ritorna o rimborsato
- **Autenticità garantita**: Ogni prodotto è verificato

## 🚀 Tecnologie Utilizzate

- **Frontend**: Next.js, React, TypeScript
- **Backend**: Express.js, Node.js
- **Database**: PostgreSQL, SQLite (sviluppo)
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **State Management**: React Context API
- **Autenticazione**: JWT, bcrypt

## 📦 Categorie Prodotti

- 🖼️ **Arte**: Dipinti, Illustrazioni, Fotografie
- 🏺 **Ceramica**: Vasi, Sculture, Piatti artigianali
- 🪡 **Artigianato**: Tessuti, Abbigliamento, Accessori
- 📿 **Bijoux**: Gioielli fatti a mano, Bracciali, Collane
- 🏠 **Home & Garden**: Decorazioni, Oggetti d'arredo
- 🎁 **Regali**: Set personalizzati, Gift box
- ⚽ **Sport**: Attrezzature personalizzate
- 📚 **Libri**: Editoria indipendente, Fumetti

## 🌍 Internazionalizzazione

ArtistHub è disponibile in **Italiano** e **Inglese** con supporto per:
- **Valute**: Euro (€), Dollaro ($), Sterlina (£)
- **Conversioni**: Tassi di cambio aggiornati in tempo reale
- **Localizzazione**: Prezzi, formati data, e formattazioni per paese

## 💳 Metodi di Pagamento

- 💳 Carte di Credito/Debito
- 🏦 Bonifico Bancario
- 💵 Contrassegno (pagamento alla consegna)
- 🔄 Sistemi di reso e rimborso semplificati

## 📊 Feature Highlights

### Design Amazon-like
- Layout professionale e intuitivo
- Filtri avanzati per categoria, prezzo, rating
- Confronta prodotti side-by-side
- Lista desideri personale
- Ordine rapido con 1-Click (in sviluppo)

### Social & Community
- Rating e recensioni prodotti
- Profili venditori verificati
- Condivisione social media
- Newsletter per nuove collezioni

### Analytics per Venditori
- Dashboard metriche vendite
- Tracciamento stock
- Report performance
- Analisi clienti

## 🎨 Perché ArtistHub?

✅ **100% Italiano**: Supporta l'artigianato made in Italy
✅ **Sostenibile**: Promuove produzione locale e eco-friendly
✅ **Autentico**: Ogni prodotto è unico e certificato
✅ **Trasparente**: Recensioni reali e verificabili
✅ **Supporto**: Assistenza clienti 24/7 dedicata

## 🛠️ Setup Locale

### Prerequisiti

- Node.js 18+ 
- PostgreSQL (produzione) o SQLite (sviluppo)
- npm o yarn

### Installazione

```bash
# Clona il repository
git clone https://github.com/tuo-username/artist-hub.git
cd artist-hub

# Installa le dipendenze frontend
npm install

# Installa le dipendenze server
cd server && npm install && cd ..

# Configura le variabili d'ambiente
cp server/env.example server/.env
# Modifica server/.env con le tue credenziali

# Inizializza il database
# Vedere database/README_SETUP.md per istruzioni dettagliate

# Avvia il server backend (in un terminale)
cd server && npm run dev

# Avvia il frontend (in un altro terminale)
npm run dev

# L'app è disponibile su http://localhost:3000
```

### Database Setup

Per dettagli completi sul setup del database, vedere:
- [database/README_SETUP.md](database/README_SETUP.md)
- [database/README.md](database/README.md)

## 📝 Credenziali Admin

L'accesso admin è disponibile per gestire:
- Utenti e venditori
- Prodotti e categorie
- Ordini e transazioni
- Promozioni e sconti
- Configurazioni piattaforma

## 🌟 Roadmap

- [ ] Wishlist condivisibile
- [ ] Chat diretta con venditori
- [ ] Programma fedeltà clienti
- [ ] App mobile iOS/Android
- [ ] Marketplace API pubblica
- [ ] Integrazione shipping providers

## 📄 Licenza

Questo software è rilasciato sotto licenza NON COMMERCIALE. L'uso è consentito solo per scopi personali, educativi e di ricerca.

**⚠️ USO COMMERCIALE VIETATO**

- Il software NON può essere utilizzato per scopi commerciali senza autorizzazione esplicita
- Non può essere venduto, redistribuito o utilizzato in attività commerciali
- Richiede una licenza commerciale separata per uso aziendale

Per informazioni su licenze commerciali, contatta: info@artisthub.it

Vedi [LICENSE](LICENSE) e [LICENSE.md](LICENSE.md) per i dettagli completi.

© 2024 ArtistHub - Tutti i diritti riservati

## 🤝 Contatti

- 🌐 Sito: [artisthub.it](https://artisthub.it)
- 📧 Email: info@artisthub.it
- 📱 Supporto: support@artisthub.it
- 💬 Social: [@artisthub](https://twitter.com/artisthub)

---

## ⚠️ Avviso Legale e Restrizioni d'Uso

Questo è un progetto di **apprendimento e sviluppo personale**. Il software è protetto da copyright e rilasciato sotto licenza non commerciale.

### Restrizioni
- ❌ **VIETATO** uso commerciale senza licenza
- ❌ **VIETATO** pubblicare su repository pubblici
- ❌ **VIETATO** redistribuire o vendere
- ✅ Permesso uso personale ed educativo
- ✅ Permesso studio e modifica per scopi non commerciali

### Per Uso Commerciale
Se sei interessato a utilizzare questo software per scopi commerciali, contatta: info@artisthub.it

Vedi i file [LICENSE](LICENSE) e [LICENSE.md](LICENSE.md) per dettagli completi.

---

**Fatto con ❤️ per l'artigianato italiano** 🇮🇹

