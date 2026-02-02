const express = require("express");
const router = express.Router();
const prisma = require("../../lib/prisma");


const emailService = require("../../services/emailService");

// Gera código de 6 dígitos
function gerarCodigo() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

/* ============================================================
   1) ENVIAR CÓDIGO POR E-MAIL
   POST /contracts/send-email-token
============================================================ */
router.post("/send-email-token", async (req, res) => {
  try {
    const { contractId } = req.body;

    if (!contractId)
      return res.status(400).json({ error: "contractId é obrigatório." });

    // buscar contrato
    const contrato = await prisma.contract.findUnique({
      where: { id: contractId }
    });
    if (!contrato)
      return res.status(404).json({ error: "Contrato não encontrado." });

    // buscar o primeiro assinante com email
    const assinantes = await prisma.contractSigner.findMany({
      where: { contract_id: contractId, email: { not: null } },
      orderBy: { created_at: "asc" }
    });

    if (!assinantes || assinantes.length === 0)
      return res.status(400).json({
        error: "Nenhum assinante com e-mail encontrado neste contrato."
      });

    const destinatario = assinantes[0];

    // gerar código
    const codigo = gerarCodigo();

    // salvar no contrato
    await prisma.contract.update({
      where: { id: contractId },
      data: {
        emailToken: codigo,
        emailTokenExp: new Date(Date.now() + 10 * 60000) // 10 min
      }
    });

    // enviar email
    await emailService.sendCode(destinatario.email, codigo);

    console.log("📨 Email enviado para:", destinatario.email);

    return res.json({
      ok: true,
      email: destinatario.email,
      nome: destinatario.name
    });

  } catch (err) {
    console.error("❌ Erro ao enviar email-token:", err);
    return res.status(500).json({ error: "Erro ao enviar token por e-mail." });
  }
});

/* ============================================================
   2) VALIDAR CÓDIGO DE E-MAIL
   POST /contracts/verify-email-token
============================================================ */
router.post("/verify-email-token", async (req, res) => {
  try {
    const { contractId, token } = req.body;

    if (!contractId || !token)
      return res.status(400).json({ error: "contractId e token são obrigatórios." });

    const contrato = await prisma.contract.findUnique({
      where: { id: contractId }
    });

    if (!contrato)
      return res.status(404).json({ error: "Contrato não encontrado." });

    if (!contrato.emailToken || contrato.emailToken !== token)
      return res.status(400).json({ error: "Código inválido." });

    if (new Date() > contrato.emailTokenExp)
      return res.status(400).json({ error: "Código expirado." });

    // marcar como verificado
    await prisma.contract.update({
      where: { id: contractId },
      data: { emailVerified: true }
    });

    return res.json({ ok: true });

  } catch (err) {
    console.error("❌ Erro ao validar email:", err);
    return res.status(500).json({ error: "Erro ao validar token de e-mail." });
  }
});

module.exports = router;
