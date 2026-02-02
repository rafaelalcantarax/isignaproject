console.log("🟦 INICIANDO TESTE");

const path = require("path");
console.log("🟩 CWD:", process.cwd());
console.log("🟨 Caminho absoluto do .env:", path.resolve(".env"));

console.log("🟧 Tentando carregar dotenv...");
const result = require("dotenv").config();
console.log("🟥 Resultado do dotenv:", result);

console.log("🟪 TOKEN LIDO:", process.env.UAZAPI_ADMIN_TOKEN);
