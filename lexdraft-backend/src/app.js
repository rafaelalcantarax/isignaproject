// app.js
const express = require("express");
const cors = require("cors");

const app = express();
// ✅ importante p/ req.ip funcionar atrás de proxy (Render, Nginx, etc.)
app.set("trust proxy", true);


// =======================
// MIDDLEWARES
// =======================
app.use(cors({ origin: "*" }));
app.use(express.json({ limit: "50mb" }));

// =======================
// IMPORTAÇÃO DAS ROTAS
// =======================
const authRoutes = require("./routes/auth.routes");
const publicSignRoutes = require("./routes/publicSign.routes");
const billingRoutes = require("./routes/billing.routes");
const webhookRoutes = require("./routes/webhooks.routes");
const contractsRoutes = require("./routes/contracts/index");
const blogRoutes = require("./routes/blog.routes");

// =======================
// REGISTRO DAS ROTAS
// =======================

// Healthcheck
app.get("/", (req, res) => {
  res.json({ status: "API LexDraft Online" });
});

app.use("/api", blogRoutes);
// Auth
app.use("/auth", authRoutes);

// Import / AI
app.use("/import", require("./routes/import.routes"));
app.use("/ai", require("./routes/aiFieldDetect.routes"));

// Billing
app.use("/billing", billingRoutes);

// ✅ USER TEMPLATES (fica só UM router, o completo)
const userTemplatesRoutes = require("./routes/userTemplates.routes");
app.use("/user-templates", userTemplatesRoutes);

// Webhooks
app.use("/webhooks", webhookRoutes);

// Rotas internas do sistema
app.use("/contracts", contractsRoutes);

// Rotas públicas (assinatura aberta)
app.use("/public/sign", publicSignRoutes);

module.exports = app;
