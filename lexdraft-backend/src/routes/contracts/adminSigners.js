const express = require("express");
const router = express.Router();
const crypto = require("crypto");
const prisma = require("../../lib/prisma");
const auth = require("../../middlewares/auth.middleware");
const emailService = require("../../services/emailService"); // ✅ usa o seu service atual

/* ============================================================================
  ✅ ENVIAR LINKS PRA TODOS OS PENDENTES
============================================================================ */
router.post("/:id/send-links", auth, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const contrato = await prisma.contract.findFirst({
      where: { id, userId },
      include: { signers: true },
    });

    if (!contrato) {
      return res.status(404).json({ ok: false, message: "Contrato não encontrado." });
    }

    const allSigned =
      contrato.signers.length > 0 &&
      contrato.signers.every((s) => s.status === "SIGNED");

    if (allSigned) {
      return res.json({
        ok: true,
        message: "Contrato já está 100% assinado.",
        sent: 0,
      });
    }

    const FRONT_URL = process.env.FRONT_URL || "http://localhost:5173";
    const pendentes = contrato.signers.filter((s) => s.status === "PENDING");

    if (pendentes.length === 0) {
      return res.json({
        ok: true,
        message: "Não há assinantes pendentes.",
        sent: 0,
      });
    }

    let sent = 0;

    for (const a of pendentes) {
      // sem email? pula
      if (!a.email) continue;

      const tokenAssinatura =
        a.token_assinatura || crypto.randomBytes(32).toString("hex");

      // ✅ rota correta no front
      const link = `${FRONT_URL}/sign/token/${tokenAssinatura}`;


      await prisma.contractSigner.update({
        where: { id: a.id },
        data: {
          token_assinatura: tokenAssinatura,
          sign_url: link,
        },
      });

      // ✅ envia link via Brevo (método que você vai ter no emailService)
      // Retorna true/false
      let okEmail = false;

      if (typeof emailService.sendSignatureLink === "function") {
        okEmail = await emailService.sendSignatureLink(a.email, {
          name: a.nome,
          contractTitle: contrato.title,
          link,
        });
      } else {
        // Se ainda não criou o método, não quebra tudo.
        okEmail = false;
      }

      // log (mesmo se email falhar, registra que tentou)
      await prisma.signatureLog.create({
        data: {
          contract_id: contrato.id,
          signer_id: a.id,
          action: okEmail ? "LINK_ENVIADO" : "LINK_FALHOU",
          details: okEmail
            ? `Link enviado por email para ${a.email}`
            : `Falha ao enviar link por email para ${a.email}`,
        },
      });

      sent++;
    }

    return res.json({
      ok: true,
      message:
        sent > 0
          ? `Links processados para ${sent} assinante(s)!`
          : "Nenhum assinante pendente com e-mail para envio.",
      sent,
    });
  } catch (err) {
    console.error("❌ Erro ao enviar links:", err);
    return res.status(500).json({
      ok: false,
      message: "Erro ao enviar links.",
    });
  }
});

/* ============================================================================
  ✅ REMOVER ASSINANTE (SÓ SE AINDA NÃO ASSINOU)
============================================================================ */
router.delete("/:contractId/signers/:signerId", auth, async (req, res) => {
  try {
    const { contractId, signerId } = req.params;
    const userId = req.userId;

    const contrato = await prisma.contract.findFirst({
      where: { id: contractId, userId },
    });

    if (!contrato) {
      return res.status(404).json({ ok: false, message: "Contrato não encontrado." });
    }

    const signer = await prisma.contractSigner.findUnique({ where: { id: signerId } });

    if (!signer || signer.contract_id !== contractId) {
      return res.status(404).json({ ok: false, message: "Assinante não encontrado." });
    }

    if (signer.status === "SIGNED") {
      return res.status(400).json({
        ok: false,
        message: "Não pode remover: assinante já assinou.",
      });
    }

    await prisma.contractSigner.delete({ where: { id: signerId } });

    return res.json({ ok: true, message: "Assinante removido com sucesso." });
  } catch (err) {
    console.error("❌ Erro ao remover assinante:", err);
    return res.status(500).json({
      ok: false,
      message: "Erro ao remover assinante.",
    });
  }
});

/* ============================================================================
  ✅ ADICIONAR ASSINANTE (DEPOIS DO CONTRATO CRIADO)
============================================================================ */
router.post("/:id/signers", auth, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;
    const { nome, email, telefone, cpf, tipo } = req.body;

    const contrato = await prisma.contract.findFirst({
      where: { id, userId },
      include: { signers: true },
    });

    if (!contrato) {
      return res.status(404).json({ ok: false, message: "Contrato não encontrado." });
    }

    const allSigned =
      contrato.signers.length > 0 &&
      contrato.signers.every((s) => s.status === "SIGNED");

    if (allSigned) {
      return res.status(400).json({
        ok: false,
        message: "Contrato já está 100% assinado.",
      });
    }

    const FRONT_URL = process.env.FRONT_URL || "http://localhost:5173";
    const newSignerId = crypto.randomUUID();
    const tokenAssinatura = crypto.randomBytes(32).toString("hex");

    // ✅ rota correta no front
    const signUrl = `${FRONT_URL}/sign/${tokenAssinatura}`;

    const created = await prisma.contractSigner.create({
      data: {
        id: newSignerId,
        contract_id: id,
        nome: nome || "Assinante",
        cpf: cpf || null,
        telefone: telefone || null,
        email: email || null,
        tipo: tipo || "principal",
        status: "PENDING",
        sign_url: signUrl,
        token_assinatura: tokenAssinatura,
      },
    });

    return res.json({
      ok: true,
      message: "Assinante adicionado com sucesso.",
      signer: created,
    });
  } catch (err) {
    console.error("❌ Erro ao adicionar assinante:", err);
    return res.status(500).json({
      ok: false,
      message: "Erro ao adicionar assinante.",
    });
  }
});

module.exports = router;
