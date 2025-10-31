# Configurazione Chromium per ArtistHub Homepage

Questa guida mostra come integrare la landing page ArtistHub come homepage predefinita in una build personalizzata di Chromium.

## File da Modificare nel Codice Chromium

### 1. `chrome/common/chrome_constants.cc`

Modifica la costante della homepage:

```cpp
// Prima
const char kDefaultHomepageURL[] = "chrome://newtab/";

// Dopo
const char kDefaultHomepageURL[] = "file:///percorso/assoluto/landing-page/index.html";
```

### 2. `chrome/browser/prefs/browser_prefs.cc`

Nel metodo `RegisterBrowserUserPrefs()`, modifica:

```cpp
// Prima
prefs->SetString(prefs::kHomePage, "chrome://newtab/");

// Dopo
prefs->SetString(prefs::kHomePage, "file:///percorso/assoluto/landing-page/index.html");
```

### 3. Via GN Args (Build System)

Durante la configurazione della build con `gn args`, aggiungi:

```
default_homepage_url = "file:///percorso/assoluto/landing-page/index.html"
```

## Integrazione nel Chromium Build

### Opzione A: File System Locale

1. Copia la cartella `landing-page` in una posizione permanente (es. `/usr/local/share/chromium/landing-page/`)
2. Modifica i path nei file Chromium per puntare a quella posizione
3. Assicurati che i permessi di lettura siano corretti

### Opzione B: Bundle nella Build

1. Aggiungi i file HTML/CSS/JS nella build di Chromium:
   - Crea una directory `chrome/browser/resources/landing/`
   - Copia `index.html` e `logo.png` lì
   - Modifica il path per usare `chrome://landing/` invece di `file://`

2. Aggiungi la risorsa in `chrome/browser/resources.gni`:

```python
landing_html = [
  "landing/index.html",
]
```

3. Registra la risorsa in `chrome/browser/chrome_browser_main.cc`

### Opzione C: Embedded Resource

Per includere direttamente nel binario:

1. Converti HTML/CSS/JS in stringhe C++
2. Includi in `chrome/common/resources/`
3. Serve via `chrome://resources/landing/`

## Command Line Flag

Per una soluzione più flessibile, aggiungi un flag:

```cpp
// chrome/browser/chrome_browser_main.cc

const char kCustomHomepage[] = "custom-homepage";

base::CommandLine::ForCurrentProcess()->AppendSwitchASCII(
    kCustomHomepage,
    "file:///path/to/landing-page/index.html");
```

## Testing

Dopo aver modificato la build:

1. Compila Chromium
2. Avvia con: `./out/Default/chromium --homepage="file:///path/to/landing-page/index.html"`
3. Verifica che la homepage si carichi correttamente

## Note Importanti

- **Path assoluti**: Usa sempre path assoluti per `file://`
- **CORS**: I file locali potrebbero avere limitazioni CORS se usi fetch API
- **Permissions**: Assicurati che Chromium abbia i permessi per leggere i file
- **Portabilità**: Considera path relativi o configurazione dinamica per distribuzione

## Alternativa: HTTP Server Locale

Se preferisci evitare `file://`, puoi servire la pagina via HTTP locale:

1. Setup un server HTTP locale sulla porta 8080
2. Usa `http://localhost:8080/index.html` come homepage
3. Configura il server per servire la directory `landing-page`


