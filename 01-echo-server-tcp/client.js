const net = require('net');
const readline = require('readline');

const HOST = process.env.HOST || '127.0.0.1';
const PORT = Number(process.env.PORT) || 3005;

const client = net.connect({ host: HOST, port: PORT }, () => {
    console.log(`Connesso al server ${HOST}:${PORT}\n`);
});

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: '> '
});

// Stampa i dati in arrivo dal server man mano che arrivano (supporta risposte multilinea)
client.on('data', (chunk) => {
    process.stdout.write('\r\x1b[K'); // Pulisce la riga corrente del prompt
    process.stdout.write(chunk.toString('utf8'));
    if (!client.destroyed) {
        rl.prompt(true);
    }
});

rl.on('line', (line) => {
    if (!client.destroyed) {
        client.write(line + '\n');
    }
});

client.on('end', () => {
    console.log('\nConnessione chiusa dal server.');
    rl.close();
});

client.on('error', (err) => {
    console.error(`\nErrore di connessione: ${err.message}`);
    rl.close();
});

rl.on('close', () => {
    if (!client.destroyed) {
        client.end();
    }
    process.exit(0);
});
