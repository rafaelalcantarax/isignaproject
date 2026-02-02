const axios = require("axios");

function normalizeBRNumber(phone) {
  let n = String(phone || "").replace(/\D/g, "");

  // remove prefixo 00 se vier tipo 0055...
  if (n.startsWith("00")) n = n.slice(2);

  // se já veio com 55 + DDD + número (>=12 dígitos), mantém
  if (n.startsWith("55") && n.length >= 12) return n;

  // se veio DDD + número (10 ou 11), prefixa 55
  if (n.length === 10 || n.length === 11) return `55${n}`;

  // fallback: devolve como está (mas loga)
  return n;
}

exports.sendCode = async (phone, text) => {
  const number = normalizeBRNumber(phone);

  console.log("📲 Enviando WhatsApp para:", number);
  console.log("🔑 Token usado (INSTANCE_TOKEN):", process.env.INSTANCE_TOKEN);
  console.log("🌐 UAZAPI_SERVER_URL:", process.env.UAZAPI_SERVER_URL);

  try {
    const response = await axios.post(
      `${process.env.UAZAPI_SERVER_URL}/send/text`,
      { number, text },
      {
        headers: {
          "Content-Type": "application/json",
          token: process.env.INSTANCE_TOKEN, // 👈 igual seu teste
        },
        timeout: 15000,
      }
    );

    console.log("📨 RESPOSTA UAZAPI:", response.data);
    return response.data;
  } catch (e) {
    const status = e?.response?.status;
    const data = e?.response?.data;
    const msg = data?.error || data?.message || e.message;

    console.error("❌ Erro ao enviar WhatsApp:", { status, msg, data });

    // opcional: joga um erro mais limpo
    const err = new Error(msg);
    err.status = status || 500;
    err.data = data;
    throw err;
  }
};

exports.sendWhatsToken = async ({ phone, token }) => {
  console.log("💬 ENVIAR WHATSAPP PARA:", phone, "TOKEN:", token);
  // Aqui você usa seu sendCode real do UAZAPI
  return exports.sendCode(phone, `Seu código para assinar o documento é: ${token}`);
};
