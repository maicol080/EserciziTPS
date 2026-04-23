// Prende gli argomenti da linea di comando
const args = process.argv.slice(2);

// Controllo base
if (args.length !== 3) {
  console.log("Uso: node calc.js <numero1> <operazione> <numero2>");
  console.log("Esempio: node calc.js 5 add 3");
  process.exit(1);
}

let num1 = parseFloat(args[0]);
let operation = args[1];
let num2 = parseFloat(args[2]);

let result;

// Controllo numeri validi
if (isNaN(num1) || isNaN(num2)) {
  console.log("Errore: inserisci numeri validi");
  process.exit(1);
}

// Operazioni
switch (operation) {
  case "add":
    result = num1 + num2;
    break;

  case "sub":
    result = num1 - num2;
    break;

  case "mul":
    result = num1 * num2;
    break;

  case "div":
    if (num2 === 0) {
      console.log("Errore: divisione per zero");
      process.exit(1);
    }
    result = num1 / num2;
    break;

  default:
    console.log("Operazione non valida");
    console.log("Usa: add, sub, mul, div");
    process.exit(1);
}

// Output
console.log("Risultato:", result);
