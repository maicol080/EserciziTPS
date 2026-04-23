// 1. Creazione dell'oggetto 'libro'
const libro = {
    titolo: "Il Nome della Rosa",
    autore: "Umberto Eco",
    annoPubblicazione: 1980,
    genere: "Romanzo storico",
    numeroPagine: 512
};

// 2. Utilizzo del ciclo for...in per stampare proprietà e valori
console.log("--- Dettagli del Libro ---");

for (let key in libro) {
    // Stampiamo il nome della chiave e il valore associato
    // Usiamo la sintassi a parentesi quadre libro[key] perché 'key' è una variabile
    console.log(`${key} -> ${libro[key]}`);
}
