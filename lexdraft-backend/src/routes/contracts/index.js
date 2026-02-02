// backend/routes/contracts/index.js
const express = require("express");
const router = express.Router();

console.log("✅ LOADED routes/contracts/index.js");

// Importar módulos separados
const pdfRoutes = require("./pdf"); // ✅ vai conter /:id/pdf e /:id/regenerate-pdf
const createRoutes = require("./create");
const emailRoutes = require("./email");
const whatsappRoutes = require("./whatsapp");
const signerRoutes = require("./signer");
const loadSignerRoutes = require("./loadSigner");
const publicRoutes = require("./public");
const startedRoutes = require("./started");
const timelineRoutes = require("./timeline");
const detailsRoutes = require("./details");
const statsRoutes = require("./stats");
const adminSignersRoutes = require("./adminSigners");

// ==========================
// ORDEM CORRETA DAS ROTAS
// ==========================

// ✅ PDF primeiro (rotas bem específicas)
router.use("/", pdfRoutes);

// Criação / envio / detalhes / stats
router.use("/", createRoutes);
router.use("/", emailRoutes);
router.use("/", whatsappRoutes);
router.use("/", detailsRoutes);
router.use("/", statsRoutes);

// Feed geral (sem path base)
router.use(require("./timelineFeed.routes"));

// Admin (remover/adicionar assinantes etc.)
router.use("/", adminSignersRoutes);

// Rotas relacionadas a assinantes internos (app admin)
router.use("/", signerRoutes);

// Rota interna que carrega assinante para painel
router.use("/signer", loadSignerRoutes);

// Rotas públicas (fluxo de assinatura externo)
router.use("/public", publicRoutes);

// Listagem / painel
router.use("/", startedRoutes);

// Timeline — sempre por último
router.use("/timeline", timelineRoutes);

module.exports = router;
