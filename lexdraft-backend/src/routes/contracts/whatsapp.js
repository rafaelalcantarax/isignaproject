const express = require("express");
const router = express.Router();
const prisma = require("../../lib/prisma");

const axios = require("axios");

// gera código de 6 dígitos
function gerarCodigo() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

/* ============================================================
   1) ENVIAR TOKEN VIA WHATSAPP
   POST /contracts/send-whatsapp-token
============================================================ */
router.post("/send-whatsapp-token", async (req, res) => {
  try {
    const { signerId } = req.body;

    if (!signerId)
      return res.status(400).json({ error: "signerId é obrigatório." });

    // buscar assinante
    const signer = await prisma.contractSigner.findUnique({
      where: { id: signerId }
    });

    if (!signer)
      return res.status(404).json({ error: "Assinante não encontrado." });

    // gerar código
    const codigo = gerarCodigo();

    // salvar no banco
    await prisma.contractSigner.update({
      where: { id: signerId },
      data: {
        whatsapp_token: codigo,
        whatsapp_token_exp: new Date(Date.now() + 10 * 60000) // expira em 10 min
      }
    });

    const numero = signer.phone.replace(/\D/g, "");

    console.log("📲 Enviando WhatsApp para:", numero);

    await axios.post(
      `${process.env.UAZAPI_SERVER_URL}/send/text`,
      {
        number: numero,
        text: `Seu código de assinatura do LexDraft é: ${codigo}`
      },
      {
        headers: {
          "Content-Type": "application/json",
          token: process.env.INSTANCE_TOKEN
        }
      }
    );

    return res.json({ ok: true });

  } catch (err) {
    console.error("❌ Erro ao enviar WhatsApp:", err.response?.data || err);
    return res.status(500).json({ error: "Erro ao enviar código via WhatsApp." });
  }
});

/* ============================================================
   2) VALIDAR TOKEN WHATSAPP
   POST /contracts/verify-whatsapp-token
============================================================ */
router.post("/verify-whatsapp-token", async (req, res) => {
  try {
    const { signerId, token } = req.body;

    if (!signerId || !token)
      return res.status(400).json({ error: "signerId e token são obrigatórios." });

    // buscar assinante
    const signer = await prisma.contractSigner.findUnique({
      where: { id: signerId }
    });

    if (!signer)
      return res.status(404).json({ error: "Assinante não encontrado." });

    // validar token
    if (signer.whatsapp_token !== token)
      return res.status(400).json({ error: "Código inválido." });

    if (new Date() > new Date(signer.whatsapp_token_exp))
      return res.status(400).json({ error: "Código expirado." });

    // atualizar status
    await prisma.contractSigner.update({
      where: { id: signerId },
      data: {
        status: "whatsapp_verificado",
        whatsapp_token: null
      }
    });

    return res.json({ ok: true });

  } catch (err) {
    console.error("❌ Erro ao validar código WhatsApp:", err);
    return res.status(500).json({ error: "Erro ao validar código." });
  }
});

module.exports = router;
