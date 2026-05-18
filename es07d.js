let casella = document.querySelector("input");

casella.addEventListener("input", () => {
    casella.value = casella.value.toUpperCase();
});
