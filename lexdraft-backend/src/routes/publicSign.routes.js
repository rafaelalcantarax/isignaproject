// src/routes/publicSign.routes.js
const express = require("express");
const router = express.Router();
const prisma = require("../lib/prisma");
const axios = require("axios");
const crypto = require("crypto");
const emailService = require("../services/emailService");

// ✅ NOVO: serviços para PDF assinado + envio final
const { regenerateSignedPdf } = require("../services/signedPdf.service");
const { sendSignedPdfToAll } = require("../services/signedPdfMailer.service");

// ============================================================================
// Helpers
// ============================================================================
function normalizeBrPhone(raw = "") {
  let digits = String(raw).replace(/\D/g, "");

  // remove zero à esquerda (ex: 0819...)
  digits = digits.replace(/^0+/, "");

  // se já vier com 55, ok
  if (digits.startsWith("55")) return digits;

  // se vier com 10 ou 11 dígitos (DDD + número), adiciona 55
  if (digits.length === 10 || digits.length === 11) return `55${digits}`;

  // se vier com 12/13 mas não começa com 55, ainda tenta forçar (casos raros)
  if (digits.length > 11 && !digits.startsWith("55")) return `55${digits.slice(-11)}`;

  return digits; // fallback
}

/**
 * ✅ IP real (funciona com proxy / cloud / nginx)
 * Importante: no seu server.js/app.js você deve ter:
 * app.set("trust proxy", true)
 */
function getClientIp(req) {
  // prioridade: X-Forwarded-For (pode ser lista)
  const xff = req.headers["x-forwarded-for"];
  if (xff) {
    const first = String(xff).split(",")[0].trim();
    if (first) return first.replace("::ffff:", "");
  }

  // fallback: req.ip (com trust proxy ligado fica perfeito)
  const ip = req.ip || req.socket?.remoteAddress || "";
  const clean = String(ip).replace("::ffff:", "").trim();
  return clean || "—";
}

function getUserAgent(req) {
  return String(req.headers["user-agent"] || req.headers["sec-ch-ua"] || "—");
}

// ============================================================================
// 6) GET /public/sign/timeline/:signerId
// Retorna a linha do tempo do assinante (signature_log)
// ============================================================================
router.get("/timeline/:signerId", async (req, res) => {
  const { signerId } = req.params;

  if (!signerId) {
    return res.status(400).json({ ok: false, message: "Informe o signerId." });
  }

  try {
    const rows = await prisma.$queryRawUnsafe(
      `
      SELECT id, action, details, created_at
      FROM signature_log
      WHERE signer_id = $1
      ORDER BY created_at ASC
      `,
      signerId
    );

    return res.json({ ok: true, timeline: rows || [] });
  } catch (err) {
    console.error("❌ ERRO TIMELINE:", err);
    return res.status(500).json({ ok: false, message: "Erro ao buscar timeline." });
  }
});

/* ============================================================================
   1) GET /public/sign/token/:token
   - carrega contrato + signer + todos assinantes
   - registra timeline: LINK_OPENED (1x)
============================================================================ */
router.get("/token/:token", async (req, res) => {
  const { token } = req.params;

  try {
    // Buscar assinante pelo token
    // 🔧 FIX: usar Prisma Client (fonte única da verdade)
    const signer = await prisma.contractSigner.findFirst({
      where: { token_assinatura: token },
    });

    if (!signer) {
      return res.status(404).json({ ok: false, message: "Token inválido." });
    }

    // ✅ LOG 1x: ABRIU O LINK
    const jaAbriu = await prisma.$queryRawUnsafe(
      `SELECT id FROM signature_log WHERE signer_id = $1 AND action = 'LINK_OPENED' LIMIT 1`,
      signer.id
    );

    if (jaAbriu.length === 0) {
      const logId = crypto.randomUUID();

      await prisma.$executeRawUnsafe(
        `
        INSERT INTO signature_log (id, contract_id, signer_id, action, details, created_at)
        VALUES ($1, $2, $3, $4, $5, NOW())
        `,
        logId,
        signer.contract_id,
        signer.id,
        "LINK_OPENED",
        "Documento visualizado (abriu o link)"
      );
    }

    // Buscar contrato
    const contrato = await prisma.contract.findUnique({
      where: { id: signer.contract_id },
    });

    if (!contrato) {
      return res.status(404).json({ ok: false, message: "Contrato não encontrado." });
    }

    // Buscar todos os assinantes
    // 🔧 FIX: Prisma garante consistência com updates
    const allSigners = await prisma.contractSigner.findMany({
      where: { contract_id: signer.contract_id },
      select: { id: true, nome: true, tipo: true, status: true, signed_at: true },
      orderBy: { created_at: "asc" },
    });

    return res.json({
      ok: true,
      contrato,
      signer,
      allSigners,
    });
  } catch (err) {
    console.error("❌ ERRO GET PUBLIC SIGN:", err);
    return res.status(500).json({ ok: false, message: "Erro interno" });
  }
});

/* ============================================================================
   2) POST /public/sign/send-code   (WhatsApp)
   body: { signerId }
============================================================================ */
router.post("/send-code", async (req, res) => {
  const { signerId } = req.body;

  if (!signerId) {
    return res.status(400).json({ ok: false, message: "Informe o signerId." });
  }

  try {
    const assinantes = await prisma.$queryRawUnsafe(
      `SELECT * FROM contract_signers WHERE id = $1 LIMIT 1`,
      signerId
    );

    if (assinantes.length === 0) {
      return res.status(404).json({ ok: false, message: "Assinante não encontrado." });
    }

    const a = assinantes[0];

    if (!a.telefone) {
      return res.status(400).json({ ok: false, message: "Assinante sem telefone." });
    }

    // Gerar token de 6 dígitos
    const codigo = String(Math.floor(100000 + Math.random() * 900000));

    // Registrar token
    await prisma.$executeRawUnsafe(
      `
      UPDATE contract_signers
      SET whatsapp_token = $1,
          whatsapp_token_exp = NOW() + INTERVAL '10 minutes'
      WHERE id = $2
      `,
      codigo,
      signerId
    );

    // ✅ LOG: WHATSAPP_CODE_SENT
    {
      const logId = crypto.randomUUID();
      await prisma.$executeRawUnsafe(
        `
        INSERT INTO signature_log (id, contract_id, signer_id, action, details, created_at)
        VALUES ($1, $2, $3, $4, $5, NOW())
        `,
        logId,
        a.contract_id,
        signerId,
        "WHATSAPP_CODE_SENT",
        "Código WhatsApp enviado"
      );
    }

    // enviar WhatsApp
    const numeroLimpo = normalizeBrPhone(a.telefone);

    await axios.post(
      `${process.env.UAZAPI_SERVER_URL}/send/text`,
      {
        number: numeroLimpo,
        text: `Seu código para assinar o documento é: ${codigo}`,
      },
      {
        headers: {
          "Content-Type": "application/json",
          token: process.env.INSTANCE_TOKEN,
        },
      }
    );

    return res.json({ ok: true, message: "Código enviado via WhatsApp!" });
  } catch (err) {
    console.error("❌ ERRO SEND CODE:", err);
    return res.status(500).json({ ok: false, message: "Erro ao enviar código" });
  }
});

/* ============================================================================
   3) POST /public/sign/send-email-code
   body: { signerId }
============================================================================ */
router.post("/send-email-code", async (req, res) => {
  const { signerId } = req.body;

  if (!signerId) {
    return res.status(400).json({ ok: false, message: "Informe o signerId." });
  }

  try {
    const assinantes = await prisma.$queryRawUnsafe(
      `SELECT * FROM contract_signers WHERE id = $1 LIMIT 1`,
      signerId
    );

    if (assinantes.length === 0) {
      return res.status(404).json({ ok: false, message: "Assinante não encontrado." });
    }

    const a = assinantes[0];

    if (!a.email) {
      return res
        .status(400)
        .json({ ok: false, message: "Assinante não possui e-mail cadastrado." });
    }

    const codigo = String(Math.floor(100000 + Math.random() * 900000));

    // Salva token de email no signer (colunas: email_token, email_token_exp)
    await prisma.$executeRawUnsafe(
      `
      UPDATE contract_signers
      SET email_token = $1,
          email_token_exp = NOW() + INTERVAL '10 minutes'
      WHERE id = $2
      `,
      codigo,
      signerId
    );

    // ✅ LOG: EMAIL_CODE_SENT
    {
      const logId = crypto.randomUUID();
      await prisma.$executeRawUnsafe(
        `
        INSERT INTO signature_log (id, contract_id, signer_id, action, details, created_at)
        VALUES ($1, $2, $3, $4, $5, NOW())
        `,
        logId,
        a.contract_id,
        signerId,
        "EMAIL_CODE_SENT",
        "Código e-mail enviado"
      );
    }

    // Envia email para O EMAIL DO ASSINANTE ATUAL
    const ok = await emailService.sendCode(a.email, codigo);

    if (!ok) {
      return res.status(500).json({ ok: false, message: "Falha ao enviar e-mail." });
    }

    return res.json({ ok: true, message: "Código enviado por e-mail!" });
  } catch (err) {
    console.error("❌ ERRO SEND EMAIL CODE:", err);
    return res.status(500).json({ ok: false, message: "Erro ao enviar código por e-mail." });
  }
});

/* ============================================================================
   4) POST /public/sign/verify-email-code
   body: { signerId, code }
============================================================================ */
router.post("/verify-email-code", async (req, res) => {
  const { signerId, code } = req.body;

  if (!signerId || !code) {
    return res.status(400).json({ ok: false, message: "Dados incompletos." });
  }

  try {
    const assinantes = await prisma.$queryRawUnsafe(
      `SELECT * FROM contract_signers WHERE id = $1 LIMIT 1`,
      signerId
    );

    if (assinantes.length === 0) {
      return res.status(404).json({ ok: false, message: "Assinante não encontrado." });
    }

    const a = assinantes[0];

    if (a.email_token !== code) {
      return res.status(400).json({ ok: false, message: "Código incorreto." });
    }

    if (a.email_token_exp && new Date() > new Date(a.email_token_exp)) {
      return res.status(400).json({ ok: false, message: "Código expirado." });
    }

    // ✅ LOG: EMAIL_VERIFIED
    {
      const logId = crypto.randomUUID();
      await prisma.$executeRawUnsafe(
        `
        INSERT INTO signature_log (id, contract_id, signer_id, action, details, created_at)
        VALUES ($1, $2, $3, $4, $5, NOW())
        `,
        logId,
        a.contract_id,
        signerId,
        "EMAIL_VERIFIED",
        "E-mail verificado"
      );
    }

    return res.json({ ok: true, message: "E-mail verificado com sucesso!" });
  } catch (err) {
    console.error("❌ ERRO VERIFY EMAIL CODE:", err);
    return res.status(500).json({ ok: false, message: "Erro ao validar código." });
  }
});

/* ============================================================================
   5) POST /public/sign/confirm
   body: { signerId, code }
   - confirma whatsapp token
   - registra assinatura e timeline
   - ✅ gera PDF assinado a cada assinatura
   - ✅ só envia e-mail quando TODOS assinarem
============================================================================ */
router.post("/confirm", async (req, res) => {
  const { signerId, code } = req.body;

  if (!signerId || !code) {
    return res.status(400).json({ ok: false, message: "Dados incompletos." });
  }

  try {
    const assinantes = await prisma.$queryRawUnsafe(
      `SELECT * FROM contract_signers WHERE id = $1 LIMIT 1`,
      signerId
    );

    if (assinantes.length === 0) {
      return res.status(404).json({ ok: false, message: "Assinante não encontrado." });
    }

    const a = assinantes[0];

    // 🔧 FIX: impede duplicar assinatura
    if (a.status === "SIGNED") {
      return res.json({ ok: true, message: "Assinatura já confirmada.", allSigned: true });
    }

    // Validar token
    if (a.whatsapp_token !== code) {
      return res.status(400).json({ ok: false, message: "Código incorreto." });
    }

    if (a.whatsapp_token_exp && new Date() > new Date(a.whatsapp_token_exp)) {
      return res.status(400).json({ ok: false, message: "Código expirado." });
    }

    // Registrar assinatura (✅ IP real + UA real)
    const ip = getClientIp(req);
    const browser = getUserAgent(req);
    const hash = crypto.randomBytes(32).toString("hex");

    await prisma.contractSigner.update({
      where: { id: signerId },
      data: {
        status: "SIGNED",
        signed_at: new Date(),
        signIp: String(ip || "—"),
        signBrowser: String(browser || "—"),
        signHash: hash,
      },
    });

    // ✅ LOG: SIGNED
    {
      const logId = crypto.randomUUID();
      await prisma.$executeRawUnsafe(
        `
        INSERT INTO signature_log (id, contract_id, signer_id, action, details, created_at)
        VALUES ($1, $2, $3, $4, $5, NOW())
        `,
        logId,
        a.contract_id,
        signerId,
        "SIGNED",
        "Assinatura concluída via token público"
      );
    }

    // ✅ AJUSTE IMPORTANTE:
    // - sempre regenera o PDF a cada assinatura
    // - só dispara e-mail quando allSigned === true
    const { allSigned } = await regenerateSignedPdf(a.contract_id);

    if (allSigned) {
      await sendSignedPdfToAll(a.contract_id);
    }

    return res.json({ ok: true, hash, allSigned });
  } catch (err) {
    console.error("❌ ERRO CONFIRM SIGN:", err);
    return res.status(500).json({ ok: false, message: "Erro ao confirmar assinatura." });
  }
});

module.exports = router;
