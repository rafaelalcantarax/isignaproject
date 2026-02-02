const express = require("express");
const router = express.Router();
const prisma = require("../../lib/prisma");


/* =====================================================
   DETALHES DO CONTRATO
===================================================== */
router.get("/details/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // contrato
    const contrato = await prisma.contract.findUnique({
      where: { id },
    });

    if (!contrato) {
      return res.status(404).json({ error: "Contrato não encontrado" });
    }

    // assinantes
    const assinantes = await prisma.contractSigner.findMany({
      where: { contract_id: id },
      orderBy: { created_at: "asc" }
    });

    // timeline — AGORA USANDO O NOME CORRETO DO CLIENT
    const timeline = await prisma.signatureLog.findMany({
      where: { contract_id: id },
      orderBy: { created_at: "asc" }
    });

    return res.json({
      contrato,
      assinantes,
      timeline
    });

  } catch (err) {
    console.error("❌ Erro em /details:", err);
    return res.status(500).json({ error: "Erro ao buscar detalhes" });
  }
});

module.exports = router;
