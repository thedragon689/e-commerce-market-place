# 🎨 Artistic E-commerce Database

Questo database contiene prodotti artistici e artigianali unici realizzati da artisti italiani.

## 📊 Struttura Database

### Tabelle Principali

- **`categories`** - Categorie di prodotti (Art, Pottery, Craft)
- **`artists`** - Artisti e brand (individuali, collettivi, studi)
- **`products`** - Prodotti artistici con dettagli completi
- **`users`** - Utenti del sistema (clienti e admin)
- **`orders`** - Ordini dei clienti
- **`order_items`** - Dettagli degli ordini

## 🎯 Prodotti Disponibili

### 001 - Vaso Raku "Nebbia"
- **Categoria**: Pottery
- **Artista**: Atelier TerraViva (Firenze)
- **Prezzo**: €45.00 (era €50.00)
- **Materiale**: Ceramica Raku
- **Tecnica**: Cottura Raku
- **Disponibilità**: 8 pezzi

### 002 - Quadro "Sussurri d'Inchiostro"
- **Categoria**: Art
- **Artista**: Studio Inkspire (Milano)
- **Prezzo**: €120.00 (era €150.00)
- **Materiale**: Carta, Inchiostro
- **Tecnica**: Disegno a mano
- **Disponibilità**: 3 pezzi

### 003 - Bracciale in lino e rame
- **Categoria**: Craft
- **Artista**: Officina Nomade (Bologna)
- **Prezzo**: €28.00 (era €35.00)
- **Materiale**: Lino, Rame
- **Tecnica**: Tessitura manuale
- **Disponibilità**: 12 pezzi

### 004 - Ciotola "Terra di Siena"
- **Categoria**: Pottery
- **Artista**: Ceramiche Milli (Prato)
- **Prezzo**: €32.00 (era €40.00)
- **Materiale**: Terracotta
- **Tecnica**: Tornio + smalto
- **Disponibilità**: Esaurito

### 005 - Mobiletto intagliato "Radici"
- **Categoria**: Craft
- **Artista**: Nexsite Design Lab (Prato)
- **Prezzo**: €250.00 (era €300.00)
- **Materiale**: Legno riciclato
- **Tecnica**: Intaglio a mano
- **Disponibilità**: 2 pezzi

## 🏛️ Categorie

- **A1 - Art**: Opere artistiche originali e stampe
- **P1 - Pottery**: Ceramiche, vasi, ciotole, piatti
- **C1 - Craft**: Oggetti artigianali, gioielli, tessili

## 👨‍🎨 Artisti e Brand

- **AR1 - Atelier TerraViva** (Collettivo, Firenze) - Ceramisti contemporanei con focus su Raku
- **AR2 - Studio Inkspire** (Individuale, Milano) - Illustratore astratto con stile monocromatico
- **AR3 - Officina Nomade** (Collettivo, Bologna) - Artigiani itineranti specializzati in tessili
- **AR4 - Ceramiche Milli** (Individuale, Prato) - Ceramista tradizionale con tocchi moderni
- **AR5 - Nexsite Design Lab** (Studio, Prato) - Design artigianale con ispirazione sci-fi

## 🚀 Setup Database

### Prerequisiti
- PostgreSQL installato e in esecuzione
- Utente `postgres` configurato

### Inizializzazione
```bash
# Esegui lo script di inizializzazione
./database/init.sh
```

### Setup Manuale
```bash
# Crea il database
createdb artistic_ecommerce

# Esegui lo schema
psql -d artistic_ecommerce -f database/schema.sql

# Popola con i dati
psql -d artistic_ecommerce -f database/seed.sql
```

## 🖼️ Immagini Placeholder

Tutti i prodotti utilizzano immagini placeholder SVG generate dinamicamente con:
- Colori specifici per categoria
- Icone rappresentative
- Testo del prodotto
- Design responsive

## 🔧 Caratteristiche Tecniche

- **Schema**: PostgreSQL con relazioni foreign key
- **Indici**: Ottimizzati per performance
- **Validazione**: Controlli di integrità
- **Timestamp**: Tracking creazione/modifica
- **Soft Delete**: Flag `is_active` per prodotti/artisti

## 📱 Integrazione Frontend

Il database è integrato con:
- Componenti React per visualizzazione prodotti
- Sistema di carrello con Zustand
- Filtri per categoria e ricerca
- Gestione ordini completa
- Tracking pacchi e messaggi

## 🎨 Design System

- **Colori categoria**:
  - Art: Purple (#8B5CF6)
  - Pottery: Orange (#F59E0B)
  - Craft: Green (#10B981)
- **Layout**: Responsive con Tailwind CSS
- **Icone**: Lucide React per consistenza
- **Animazioni**: Transizioni fluide

## 📈 Metriche

- **5 prodotti** artistici unici
- **3 categorie** principali
- **5 artisti/brand** italiani
- **3 città** rappresentate (Firenze, Milano, Bologna, Prato)
- **Tecniche diverse**: Raku, disegno, tessitura, tornio, intaglio
