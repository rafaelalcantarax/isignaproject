const express = require("express");
const router = express.Router();
const prisma = require("../../lib/prisma");


/* ============================================================================
   CARREGAR ASSINANTE PARA PAINEL INTERNO
   GET /contracts/signer/:contractId/:signerId
============================================================================ */
router.get("/:contractId/:signerId", async (req, res) => {
  try {
    const { contractId, signerId } = req.params;

    const contrato = await prisma.contract.findUnique({
      where: { id: contractId }
    });

    if (!contrato) {
      return res.status(404).json({ error: "Contrato não encontrado" });
    }

    const assinante = await prisma.contractSigner.findUnique({
      where: { id: signerId }
    });

    if (!assinante) {
      return res.status(404).json({ error: "Assinante não encontrado" });
    }

    const assinantes = await prisma.contractSigner.findMany({
      where: { contract_id: contractId },
      orderBy: { created_at: "asc" }
    });

    return res.json({
      contrato,
      assinante,
      assinantes,
      timeline: [],
    });

  } catch (err) {
    console.error("❌ ERRO EM loadSigner:", err);
    return res.status(500).json({ error: "Erro ao carregar assinante." });
  }
});

module.exports = router;
