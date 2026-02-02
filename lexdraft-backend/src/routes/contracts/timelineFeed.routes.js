const express = require("express");
const router = express.Router();
const prisma = require("../../lib/prisma");
const auth = require("../../middlewares/auth.middleware");

/**
 * FEED GERAL (Topbar) — últimos eventos
 * GET /contracts/timeline-feed
 *
 * ✅ 1 query só (JOIN), sem buscar 2000 contracts antes
 * ✅ reduz MUITO chance de estourar pool
 */
router.get("/timeline-feed", auth, async (req, res) => {
  try {
    const userId = req.userId;

    const events = await prisma.$queryRawUnsafe(
      `
      SELECT
        l.id,
        l.action,
        l.details,
        l.created_at,
        l.contract_id,
        l.signer_id,
        c.title AS contract_title,
        s.nome  AS signer_nome,
        s.email AS signer_email
      FROM signature_log l
      JOIN "Contract" c ON c.id = l.contract_id
      LEFT JOIN contract_signers s ON s.id = l.signer_id
      WHERE c."userId" = $1
      ORDER BY l.created_at DESC
      LIMIT 30
      `,
      userId
    );

    return res.json({ events });
  } catch (err) {
    console.error("❌ Erro timeline-feed:", err);
    return res.status(500).json({ error: "Erro ao carregar timeline-feed" });
  }
});

module.exports = router;
