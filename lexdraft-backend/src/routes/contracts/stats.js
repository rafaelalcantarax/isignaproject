const express = require("express");
const router = express.Router();

const prisma = require("../../lib/prisma");

// ajuste o caminho do seu middleware auth se estiver diferente:
const auth = require("../../middlewares/auth.middleware");

router.get("/stats", auth, async (req, res) => {
  try {
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({ error: "Não autenticado" });
    }

    // ✅ Use SOMENTE valores que existem no enum ContractStatus do Prisma
    // Padrão do seu sistema: DRAFT / PENDING / SIGNED
    const FINALIZED_STATUSES = ["SIGNED"];
    const AWAITING_STATUSES = ["PENDING", "DRAFT"];

    const [finalized, awaiting, total] = await Promise.all([
      prisma.contract.count({
        where: { userId, status: { in: FINALIZED_STATUSES } },
      }),
      prisma.contract.count({
        where: { userId, status: { in: AWAITING_STATUSES } },
      }),
      prisma.contract.count({
        where: { userId },
      }),
    ]);

    const active = Math.max(total - finalized, 0);

    return res.json({
      active,
      awaiting,
      finalized,
    });
  } catch (err) {
    console.error("❌ Erro ao buscar stats:", err);
    return res.status(500).json({ error: "Erro ao buscar stats" });
  }
});

module.exports = router;
