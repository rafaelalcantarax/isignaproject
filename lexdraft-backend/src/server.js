require("dotenv").config({ path: __dirname + "/../.env" });
// NÃO chame dotenv de novo!

console.log("ENV CARREGADO NO SERVER:", process.env.INSTANCE_TOKEN);
console.log("DATABASE_URL (server):", process.env.DATABASE_URL);

// ✅ DEBUG JWT
console.log("JWT_SECRET exists?", !!process.env.JWT_SECRET);
console.log("JWT_SECRET length:", (process.env.JWT_SECRET || "").length);

const app = require("./app");
const http = require("http");

const PORT = process.env.PORT || 3001;

const server = http.createServer(app);

server.listen(PORT, () => {
  console.log("\n🔥 BACKEND RODANDO NA PORTA " + PORT);
  console.log("📡 Conectado ao Supabase");
});
