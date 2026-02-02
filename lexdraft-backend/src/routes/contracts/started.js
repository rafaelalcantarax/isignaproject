const express = require("express");
const router = express.Router();
const prisma = require("../../lib/prisma");

const auth = require("../../middlewares/auth.middleware");


/* ============================================================================
   LISTAR CONTRATOS INICIADOS
   GET /contracts/started
============================================================================ */
router.get("/started", auth, async (req, res) => {
  try {
    const userId = req.userId;

    const rows = await prisma.$queryRaw`
      SELECT
        c.id,
        c.title,
        c.status,
        c."createdAt",
        COUNT(s.id)::int AS total_assinantes
      FROM "Contract" c
      LEFT JOIN contract_signers s
        ON s.contract_id = c.id
      WHERE c."userId" = ${userId}
      GROUP BY c.id
      ORDER BY c."createdAt" DESC;
    `;

    return res.json(rows);
  } catch (err) {
    console.error("❌ Erro ao listar contratos iniciados:", err);
    return res.status(500).json({ error: "Erro ao listar contratos" });
  }
});

module.exports = router;
