# ArtistHub Landing Page per Chromium

Questa è la landing page standalone per ArtistHub, progettata per essere utilizzata come homepage predefinita in Chromium.

## Struttura File

```
landing-page/
├── index.html          # Pagina HTML standalone completa
├── README.md          # Questo file
└── logo.png           # Logo ArtistHub (deve essere copiato qui)
```

## Caratteristiche

- ✅ **HTML/CSS/JS Puro**: Nessuna dipendenza esterna, funziona offline
- ✅ **Motore di Ricerca**: Cerca aziende artigianali per nome, regione o descrizione
- ✅ **Filtri per Settore**: 12 settori artigianali italiani
- ✅ **Design Responsive**: Ottimizzato per desktop, tablet e mobile
- ✅ **Branding ArtistHub**: Logo, colori e stile del brand

## Come Configurare come Homepage in Chromium

### Metodo 1: Via Impostazioni Chromium

1. Apri Chromium
2. Vai su `chrome://settings/`
3. Nella sezione "All'avvio", seleziona "Apri una pagina specifica o un insieme di pagine"
4. Clicca su "Aggiungi nuova pagina"
5. Inserisci il percorso del file:
   ```
   file:///percorso/completo/a/landing-page/index.html
   ```
   Esempio su macOS:
   ```
   file:///Users/lucafaggi/Documents/e-commerce/landing-page/index.html
   ```

### Metodo 2: Via Flag Chromium (Build Personalizzata)

Se stai creando una build personalizzata di Chromium, puoi impostare la homepage tramite:

1. **Modifica `chrome/common/chrome_constants.cc`**:
   ```cpp
   const char kDefaultHomepageURL[] = "file:///path/to/landing-page/index.html";
   ```

2. **O via command line flag**:
   ```bash
   chromium --homepage="file:///path/to/landing-page/index.html"
   ```

### Metodo 3: Via Preferenze Chromium (per build custom)

Aggiungi nelle preferenze di Chromium:
```json
{
  "homepage": "file:///path/to/landing-page/index.html",
  "homepage_is_newtabpage": false,
  "startup_pages": [
    "file:///path/to/landing-page/index.html"
  ]
}
```

## Setup Locale

1. **Copia il logo**:
   ```bash
   cp /Users/lucafaggi/Documents/e-commerce/public/logo.png \
      /Users/lucafaggi/Documents/e-commerce/landing-page/logo.png
   ```

2. **Testa la pagina**:
   - Apri `index.html` direttamente nel browser
   - Oppure serve via HTTP:
     ```bash
     cd landing-page
     python3 -m http.server 8000
     # Apri http://localhost:8000
     ```

## Personalizzazione

### Modificare i Dati

I dati delle aziende sono hardcoded nello script JavaScript nel file HTML. Per modificare:

1. Apri `index.html`
2. Trova l'array `AZIENDE` nel tag `<script>`
3. Modifica, aggiungi o rimuovi aziende

### Modificare i Colori

I colori sono definiti nelle variabili CSS in `:root` all'inizio del tag `<style>`. Modifica:

```css
:root {
    --blue-500: #3b82f6;    /* Colore principale blu */
    --purple-600: #9333ea;  /* Colore principale viola */
    /* ... altri colori ... */
}
```

### Aggiungere Settori

Modifica l'array `SETTORI_ARTIGIANALI` nel JavaScript.

## Note Tecniche

- **Offline-first**: La pagina funziona completamente offline
- **Self-contained**: Tutto il CSS e JavaScript è inline nel file HTML
- **No dipendenze**: Non richiede librerie esterne o CDN
- **Compatibilità**: Funziona su tutti i browser moderni

## Integrazione con API

Se vuoi collegare la pagina a un'API backend, modifica la funzione `filterAziende()` per fare chiamate fetch invece di filtrare un array locale.

## Supporto

Per domande o problemi, contatta il team di sviluppo ArtistHub.


