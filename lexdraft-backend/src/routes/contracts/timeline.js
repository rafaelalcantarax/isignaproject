const express = require("express");
const router = express.Router();
const prisma = require("../../lib/prisma");
const auth = require("../../middlewares/auth.middleware");

/* ============================================================================
   TIMELINE + DETALHES DO CONTRATO
   GET /contracts/timeline/:contractId
============================================================================ */
router.get("/:contractId", auth, async (req, res) => {
  try {
    const { contractId } = req.params;
    const userId = req.userId;

    // 1) Buscar contrato (garantindo que é do usuário)
    const contrato = await prisma.contract.findFirst({
      where: { id: contractId, userId },
    });

    if (!contrato) {
      return res.status(404).json({ ok: false, message: "Contrato não encontrado." });
    }

    // 2) Buscar assinantes
    const assinantes = await prisma.contractSigner.findMany({
      where: { contract_id: contractId },
      orderBy: { created_at: "asc" },
      select: {
        id: true,
        nome: true,
        email: true,
        telefone: true,
        cpf: true,
        tipo: true,
        status: true,
        sign_url: true,
        signed_at: true,
        created_at: true,
      },
    });

    // 3) Buscar timeline (logs)
    const logs = await prisma.signatureLog.findMany({
      where: { contract_id: contractId },
      orderBy: { created_at: "asc" },
      select: {
        id: true,
        signer_id: true,
        action: true,
        details: true,
        created_at: true,
      },
    });

    // 4) Agrupar timeline por assinante
    const timelineBySigner = {};

    for (const log of logs) {
      const key = log.signer_id || "GERAL";

      if (!timelineBySigner[key]) {
        timelineBySigner[key] = [];
      }

      timelineBySigner[key].push({
        action: log.action,
        details: log.details,
        created_at: log.created_at,
      });
    }

    return res.json({
      ok: true,
      contrato,
      assinantes,
      timeline: timelineBySigner,
    });
  } catch (err) {
    console.error("❌ ERRO EM /contracts/timeline:", err);
    return res.status(500).json({
      ok: false,
      message: "Erro ao buscar timeline do contrato.",
    });
  }
});

module.exports = router;
