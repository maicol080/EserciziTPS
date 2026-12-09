# Relazione: Echo Server TCP in Node.js

## Dati Studente
- **Nome e cognome:** [Inserisci il tuo nome]
- **Classe:** [Inserisci la tua classe]
- **Data:** [Inserisci la data]

## Descrizione dell'applicazione
L'applicazione implementa un server TCP multi-client in Node.js basato sul modulo nativo `net`. Il server accetta connessioni concorrenti, restituisce l'eco dei messaggi ricevuti mantenendo inalterata la formattazione e risponde a comandi specifici (`help`, `stats`, `quit`/`exit`), monitorando il traffico di rete e gestendo in sicurezza i timeout e lo spegnimento controllato.

## Protocollo
- **Trasporto e codifica:** Stream TCP con messaggi testuali codificati in **UTF-8**, delimitati da `\n` o `\r\n`.
- **Messaggi spontanei del server:**
  - *Benvenuto:* inviato alla connessione con l'ID univoco `IP:Porta`.
  - *Timeout:* `Timeout - connessione chiusa per inattività` prima della chiusura per inattività.
  - *Chiusura server:* `Server in chiusura. Arrivederci!` alla ricezione del segnale `SIGINT`.
- **Comandi client (case-insensitive):**
  - `help`: restituisce l'elenco dei comandi disponibili.
  - `stats`: restituisce connessioni totali, attive, byte ricevuti/inviati e uptime in secondi.
  - `quit` / `exit`: risponde `Arrivederci!` e chiude la connessione.
  - Qualsiasi altro testo non vuoto: risponde `Echo: <testo originale>`.

## Scelte implementative
- **Framing delle righe:** Poiché TCP è uno stream continuo di byte e non garantisce la corrispondenza 1:1 tra pacchetti inviati ed eventi `data`, è stato utilizzato `readline.createInterface({ input: socket, crlfDelay: Infinity })`. Questo accumula i chunk nel buffer e genera l'evento `line` solo al raggiungimento del terminatore di riga (`\n` o `\r\n`).
- **Statistiche:** I byte ricevuti vengono sommati nell'evento `data` tramite `chunk.length` (essendo `chunk` un `Buffer` binario), mentre i byte inviati vengono calcolati con `Buffer.byteLength(dati)` per contare correttamente i caratteri multi-byte UTF-8 (es. lettere accentate ed emoji).
- **Timeout e graceful shutdown:** Ogni socket utilizza `socket.setTimeout(TIMEOUT_MS)` per chiudere connessioni inattive tramite `socket.end()`. Tutti i socket attivi sono salvati in un `Set` globale (`clients`) per poterli avvisare e chiudere ordinatamente su `SIGINT` prima di invocare `server.close()`.

## Test effettuati

| Test | Descrizione | Esito |
|------|-------------|-------|
| Avvio e bind | Avvio su `0.0.0.0:3000` e verifica porta occupata (`EADDRINUSE`) | Superato |
| Echo e UTF-8 | Invio stringhe semplici, caratteri accentati (`àèì`) ed emoji | Superato |
| Comandi | Verifica `HELP`, `stats`, `quit`, `exit` e righe vuote | Superato |
| Framing | Invio di righe spezzate su più chunk e righe multiple in un solo invio | Superato |
| Concorrenza | Collegamento simultaneo di 3 client e verifica contatore `Connessioni attive` | Superato |
| Timeout | Avvio con `TIMEOUT_MS=5000` e verifica disconnessione automatica | Superato |
| Graceful Shutdown | Chiusura con `CTRL+C` con client connessi e verifica messaggio finale | Superato |

## Problemi riscontrati e soluzioni
- **Compatibilità con Telnet:** Telnet invia terminatori `\r\n` che impedivano il riconoscimento esatto dei comandi. Risolto impostando `crlfDelay: Infinity` su `readline` e applicando `.trim()` al comando.
- **Disconnessione improvvisa dei client:** La chiusura brusca del terminale client generava l'errore `ECONNRESET` facendo terminare l'intero processo server. Risolto aggiungendo un listener `socket.on('error', ...)` per loggare l'errore isolandolo alla singola connessione.

## Conclusioni e possibili miglioramenti
L'applicazione soddisfa tutti i requisiti funzionali e gestisce correttamente il ciclo di vita delle connessioni TCP. Possibili estensioni future includono il salvataggio dei log su file (`server.log`), l'implementazione di un sistema di rate-limiting anti-flood e la creazione di stanze di chat condivise tra client.
