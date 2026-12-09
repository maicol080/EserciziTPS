const net = require('net');
const readline = require('readline');

const PORT = Number(process.env.PORT) || 3005;
const TIMEOUT_MS = Number(process.env.TIMEOUT_MS) || 5 * 60 * 1000;

const stats = {
    totalConnections: 0,
    activeConnections: 0,
    totalBytesReceived: 0,
    totalBytesSent: 0,
    startTime: Date.now()
};
const clients = new Set();

function formattaStats() {
    const uptime = Math.floor((Date.now() - stats.startTime) / 1000);
    return [
        'Statistiche Server:',
        `  Connessioni totali: ${stats.totalConnections}`,
        `  Connessioni attive: ${stats.activeConnections}`,
        `  Bytes ricevuti: ${stats.totalBytesReceived}`,
        `  Bytes inviati: ${stats.totalBytesSent}`,
        `  Uptime: ${uptime} secondi`
    ].join('\n');
}

function invia(socket, testo, chiudi = false) {
    if (socket.destroyed) return;
    const dati = testo + '\n';
    stats.totalBytesSent += Buffer.byteLength(dati);
    if (chiudi) {
        socket.end(dati);
    } else {
        socket.write(dati);
    }
}

function rispondi(riga) {
    const comando = riga.trim().toLowerCase();

    switch (comando) {
        case 'help':
            return {
                testo: [
                    'Comandi disponibili:',
                    '  help  - Mostra questo messaggio',
                    '  stats - Mostra statistiche server',
                    '  quit  - Disconnetti dal server'
                ].join('\n')
            };

        case 'stats':
            return { testo: formattaStats() };

        case 'quit':
        case 'exit':
            return { testo: 'Arrivederci!', chiudi: true };

        default:
            return { testo: `Echo: ${riga}` };
    }
}

const server = net.createServer((socket) => {
    const clientId = `${socket.remoteAddress}:${socket.remotePort}`;

    stats.totalConnections++;
    stats.activeConnections++;
    clients.add(socket);

    console.log(`[+] Connesso: ${clientId} (Attivi: ${stats.activeConnections})`);

    const benvenuto = [
        "Benvenuto nell'Echo Server!",
        `Il tuo ID è: ${clientId}`,
        "Scrivi 'help' per i comandi."
    ].join('\n');
    invia(socket, benvenuto);

    socket.setTimeout(TIMEOUT_MS);

    socket.on('data', (chunk) => {
        stats.totalBytesReceived += chunk.length;
    });

    const righe = readline.createInterface({
        input: socket,
        crlfDelay: Infinity
    });

    righe.on('line', (riga) => {
        if (riga.trim() === '') return;

        const { testo, chiudi } = rispondi(riga);
        invia(socket, testo, chiudi);
    });

    socket.on('timeout', () => {
        console.log(`[!] Timeout inattività per ${clientId}`);
        invia(socket, 'Timeout - connessione chiusa per inattività', true);
    });

    socket.on('error', (err) => {
        console.error(`[ERRORE Socket ${clientId}]: ${err.message}`);
    });

    socket.on('close', () => {
        righe.close();
        clients.delete(socket);
        stats.activeConnections--;
        console.log(`[-] Disconnesso: ${clientId} (Attivi: ${stats.activeConnections})`);
    });
});

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`Errore: Porta ${PORT} già in uso!`);
        process.exit(1);
    } else {
        console.error(`Errore del server: ${err.message}`);
    }
});

server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server TCP in ascolto su 0.0.0.0:${PORT}`);
    console.log(`Test con: telnet localhost ${PORT}`);
});

process.on('SIGINT', () => {
    console.log('\nRicevuto SIGINT - chiusura server...');
    console.log(formattaStats());

    for (const socket of clients) {
        invia(socket, 'Server in chiusura. Arrivederci!', true);
    }

    server.close(() => {
        console.log('Server chiuso correttamente');
        process.exit(0);
    });

    setTimeout(() => {
        clients.forEach((s) => s.destroy());
    }, 2000).unref();
});
