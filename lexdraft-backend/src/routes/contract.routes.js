const express = require("express");
const router = express.Router();

const prisma = require("../lib/prisma");
const axios = require("axios");
const crypto = require("crypto");
const emailService = require("../services/emailService");
const auth = require("../../middlewares/auth.middleware"); // ajuste o caminho se necessário
const { supabaseAdmin, BUCKET } = require("../lib/supabaseAdmin");
const { htmlToPdfBuffer } = require("../services/pdfService");

// Gera código numérico de 6 dígitos
function gerarCodigo() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

// Gera um token longo e único para link de assinatura
function gerarTokenAssinatura() {
  return crypto.randomBytes(32).toString("hex"); // 64 caracteres
}

/* ============================================================================
  1B) CRIAR CONTRATO COM MÚLTIPLOS ASSINANTES — OFICIAL
============================================================================ */
router.post("/create-with-signers", auth, async (req, res) => {
  console.log("⚠️ ROTA CHAMADA → /create-with-signers");

  try {
    const userId = req.userId;
    const { titulo, html, assinantes } = req.body;

    if (!assinantes || !Array.isArray(assinantes) || assinantes.length === 0) {
      return res.status(400).json({ error: "Informe pelo menos um assinante." });
    }

    const contrato = await prisma.contract.create({
      data: {
        title: titulo,
        content: html,
        userId,
        status: "PENDING",
      },
    });

    const FRONT_URL = process.env.FRONT_URL || "http://localhost:5173";
    const assinantesCriados = [];

    for (const a of assinantes) {
      const signerId = crypto.randomUUID();
      const tokenAssinatura = gerarTokenAssinatura();

      // ✅ link padrão novo: por token
      const signUrl = `${FRONT_URL}/public/sign/${tokenAssinatura}`;

      await prisma.contractSigner.create({
        data: {
          id: signerId,
          contract_id: contrato.id,

          nome: a.nome || "Assinante",
          cpf: a.cpf || null,
          telefone: a.telefone || null,
          email: a.email || null,
          tipo: a.tipo || "principal",

          status: "PENDING",
          sign_url: signUrl,
          token_assinatura: tokenAssinatura,
        },
      });

      assinantesCriados.push({ id: signerId, signUrl });
      console.log(`👤 Assinante criado (${a.nome}) → ${signUrl}`);
    }

    return res.json({
      ok: true,
      contratoId: contrato.id,
      firstSignerId: assinantesCriados[0].id,
      firstSignUrl: assinantesCriados[0].signUrl,
    });
  } catch (err) {
    console.error("❌ Erro ao criar contrato com múltiplos assinantes:", err);
    return res.status(500).json({ error: "Erro ao criar contrato" });
  }
});

/* ============================================================================
  GET /contracts/stats ✅ (COM AUTH)
============================================================================ */
router.get("/stats", auth, async (req, res) => {
  try {
    const userId = req.userId;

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

/* ============================================================================
  ✅ REGENERATE PDF — GERA BUFFER E SOBE NO BUCKET PRIVATE
============================================================================ */
router.post("/:id/regenerate-pdf", auth, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const contrato = await prisma.contract.findFirst({
      where: { id, userId },
      select: { id: true, content: true },
    });

    if (!contrato) {
      return res.status(404).json({ ok: false, message: "Contrato não encontrado." });
    }

    const html = String(contrato.content || "").trim();
    if (!html) {
      return res.status(400).json({ ok: false, message: "Contrato sem conteúdo." });
    }

    // 1) gera PDF em memória
    const pdfBuffer = await htmlToPdfBuffer({ html });

    // 2) path padrão
    const storagePath = `contracts/${contrato.id}/final.pdf`;

    // 3) upload no bucket PRIVATE (upsert)
    const { error: upErr } = await supabaseAdmin.storage.from(BUCKET).upload(storagePath, pdfBuffer, {
      contentType: "application/pdf",
      upsert: true,
      cacheControl: "0",
    });

    if (upErr) {
      console.error("Supabase upload error:", upErr);
      return res.status(500).json({ ok: false, message: "Erro ao subir PDF no Supabase." });
    }

    // 4) salva NO BANCO o PATH (não URL pública)
    const updatedAt = new Date();

    await prisma.contract.update({
      where: { id: contrato.id },
      data: {
        pdfPath: storagePath,
        pdf_updated_at: updatedAt,
      },
    });

    return res.json({
      ok: true,
      storagePath,
      pdf_updated_at: updatedAt.toISOString(),
    });
  } catch (err) {
    console.error("❌ regenerate-pdf:", err);
    return res.status(500).json({ ok: false, message: "Erro ao gerar PDF." });
  }
});

/* ============================================================================
  ✅ NOVO: RETORNAR SIGNED URL (JSON) — para o iframe
  GET /contracts/:id/pdf-url
============================================================================ */
router.get("/:id/pdf-url", auth, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const contrato = await prisma.contract.findFirst({
      where: { id, userId },
      select: { id: true, pdfPath: true, pdf_updated_at: true },
    });

    if (!contrato) {
      return res.status(404).json({ ok: false, message: "Contrato não encontrado." });
    }

    const storagePath = contrato.pdfPath || `contracts/${contrato.id}/final.pdf`;

    const { data, error } = await supabaseAdmin.storage.from(BUCKET).createSignedUrl(storagePath, 120);

    if (error || !data?.signedUrl) {
      console.error("createSignedUrl error:", error);
      return res.status(404).json({ ok: false, message: "PDF não encontrado no storage." });
    }

    const v = contrato.pdf_updated_at ? new Date(contrato.pdf_updated_at).getTime() : Date.now();

    return res.json({
      ok: true,
      signedUrl: `${data.signedUrl}&v=${encodeURIComponent(v)}`,
      pdf_updated_at: contrato.pdf_updated_at,
      storagePath,
    });
  } catch (err) {
    console.error("❌ pdf-url:", err);
    return res.status(500).json({ ok: false, message: "Erro ao gerar link do PDF." });
  }
});

/* ============================================================================
  📄 SERVIR PDF DO CONTRATO (REDIRECT) — bom para botão "abrir"
  GET /contracts/:id/pdf
============================================================================ */
router.get("/:id/pdf", auth, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const contrato = await prisma.contract.findFirst({
      where: { id, userId },
      select: { id: true, pdfPath: true, pdf_updated_at: true },
    });

    if (!contrato) {
      return res.status(404).json({ error: "Contrato não encontrado." });
    }

    const storagePath = contrato.pdfPath || `contracts/${contrato.id}/final.pdf`;

    const { data, error } = await supabaseAdmin.storage.from(BUCKET).createSignedUrl(storagePath, 120);

    if (error || !data?.signedUrl) {
      console.error("createSignedUrl error:", error);
      return res.status(404).json({ error: "PDF não encontrado no storage." });
    }

    const v = contrato.pdf_updated_at ? new Date(contrato.pdf_updated_at).getTime() : Date.now();

    return res.redirect(`${data.signedUrl}&v=${encodeURIComponent(v)}`);
  } catch (err) {
    console.error("❌ Erro ao servir PDF (private):", err);
    return res.status(500).json({ error: "Erro ao carregar PDF." });
  }
});

/* ============================================================================
  ✅ FEED GERAL (ÚNICO) — /timeline-feed
============================================================================ */
router.get("/timeline-feed", auth, async (req, res) => {
  console.log("✅ contractRoutes carregado (tem timeline-feed)");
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
      JOIN contracts c ON c.id = l.contract_id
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

/* ============================================================================
  ASSINATURA DIRETA (SEM CÓDIGO)
============================================================================ */
router.post("/signer/direct-sign", async (req, res) => {
  try {
    const { signerId, assinatura, browser } = req.body;

    if (!signerId || !assinatura) {
      return res.status(400).json({ error: "Dados incompletos." });
    }

    const signer = await prisma.contractSigner.findUnique({
      where: { id: signerId },
    });

    if (!signer) {
      return res.status(404).json({ error: "Assinante não encontrado." });
    }

    await prisma.contractSigner.update({
      where: { id: signerId },
      data: {
        status: "SIGNED",
        signed_at: new Date(),
        assinatura_texto: assinatura,
        assinatura_navegador: browser || null,
      },
    });

    const todos = await prisma.contractSigner.findMany({
      where: { contract_id: signer.contract_id },
    });

    const todosAssinados = todos.every((p) => p.status === "SIGNED");

    if (todosAssinados) {
      await prisma.contract.update({
        where: { id: signer.contract_id },
        data: { status: "SIGNED" },
      });
    }

    return res.json({
      ok: true,
      message: "Assinatura registrada com sucesso.",
    });
  } catch (error) {
    console.error("❌ Erro ao registrar assinatura direta:", error);
    return res.status(500).json({ error: "Erro interno ao registrar assinatura." });
  }
});

/* ============================================================================
  rota pra abrir pagina assinar (interna)
============================================================================ */
router.get("/signer/:contractId/:signerId", async (req, res) => {
  try {
    const { contractId, signerId } = req.params;

    const contrato = await prisma.contract.findUnique({
      where: { id: contractId },
    });

    if (!contrato) {
      return res.status(404).json({ error: "Contrato não encontrado" });
    }

    const assinante = await prisma.contractSigner.findUnique({
      where: { id: signerId },
    });

    if (!assinante) {
      return res.status(404).json({ error: "Assinante não encontrado" });
    }

    const assinantes = await prisma.contractSigner.findMany({
      where: { contract_id: contractId },
    });

    return res.json({
      contrato,
      assinante,
      assinantes,
      timeline: [],
    });
  } catch (err) {
    console.error("🔥 ERRO NA ROTA /signer:", err);
    return res.status(500).json({ error: "Erro interno do servidor" });
  }
});

/* ============================================================================
  ENVIAR LINKS DE ASSINATURA PARA TODOS OS ASSINANTES PENDENTES
============================================================================ */
router.post("/:id/send-links", auth, async (req, res) => {
  console.log("✅ HIT /contracts/:id/send-links", req.params.id);
  try {
    const { id } = req.params;
    const userId = req.userId;

    const contrato = await prisma.contract.findFirst({
      where: { id, userId },
      include: { signers: true },
    });

    if (!contrato) {
      return res.status(404).json({ error: "Contrato não encontrado." });
    }

    const allSigned =
      contrato.signers.length > 0 && contrato.signers.every((s) => s.status === "SIGNED");

    if (allSigned) {
      return res.json({ ok: true, message: "Contrato já está 100% assinado.", sent: 0 });
    }

    const FRONT_URL = process.env.FRONT_URL || "http://localhost:5173";
    const pendentes = contrato.signers.filter((s) => s.status === "PENDING");

    if (pendentes.length === 0) {
      return res.json({ ok: true, message: "Não há assinantes pendentes.", sent: 0 });
    }

    let sent = 0;

    for (const a of pendentes) {
      if (!a.email) continue;

      const tokenAssinatura = a.token_assinatura || gerarTokenAssinatura();
      const link = `${FRONT_URL}/public/sign/${tokenAssinatura}`;

      await prisma.contractSigner.update({
        where: { id: a.id },
        data: {
          token_assinatura: tokenAssinatura,
          sign_url: link,
        },
      });

      await emailService.sendMail({
        to: a.email,
        subject: `Assinatura do contrato: ${contrato.title}`,
        html: `
          <div style="font-family: Arial, sans-serif">
            <p>Olá ${a.nome || ""},</p>
            <p>Você foi convidado para assinar um documento.</p>
            <p><a href="${link}">Clique aqui para assinar</a></p>
            <p>${link}</p>
          </div>
        `,
      });

      await prisma.signatureLog.create({
        data: {
          contract_id: contrato.id,
          signer_id: a.id,
          action: "LINK_ENVIADO",
          details: `Link enviado por email para ${a.email}`,
        },
      });

      sent++;
    }

    return res.json({ ok: true, message: `Links enviados para ${sent} assinante(s)!`, sent });
  } catch (err) {
    console.error("❌ Erro ao enviar links:", err);
    return res.status(500).json({ error: "Erro ao enviar links" });
  }
});

/* ============================================================================
  ✅ REMOVER ASSINANTE (ROTA ÚNICA)
============================================================================ */
router.delete("/:contractId/signers/:signerId", auth, async (req, res) => {
  try {
    const { contractId, signerId } = req.params;
    const userId = req.userId;

    const contrato = await prisma.contract.findFirst({
      where: { id: contractId, userId },
    });

    if (!contrato) return res.status(404).json({ error: "Contrato não encontrado." });

    const signer = await prisma.contractSigner.findUnique({ where: { id: signerId } });
    if (!signer || signer.contract_id !== contractId) {
      return res.status(404).json({ error: "Assinante não encontrado." });
    }

    if (signer.status === "SIGNED") {
      return res.status(400).json({ error: "Não pode remover: assinante já assinou." });
    }

    await prisma.contractSigner.delete({ where: { id: signerId } });

    return res.json({ ok: true });
  } catch (err) {
    console.error("❌ Erro ao remover assinante:", err);
    return res.status(500).json({ error: "Erro ao remover assinante" });
  }
});

/* ============================================================================
  ADICIONAR ASSINANTE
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

    if (!contrato) return res.status(404).json({ error: "Contrato não encontrado." });

    const allSigned =
      contrato.signers.length > 0 && contrato.signers.every((s) => s.status === "SIGNED");

    if (allSigned) {
      return res.status(400).json({ error: "Contrato já está 100% assinado." });
    }

    const FRONT_URL = process.env.FRONT_URL || "http://localhost:5173";
    const signerId = crypto.randomUUID();
    const tokenAssinatura = gerarTokenAssinatura();
    const signUrl = `${FRONT_URL}/public/sign/${tokenAssinatura}`;

    const created = await prisma.contractSigner.create({
      data: {
        id: signerId,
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

    return res.json({ ok: true, signer: created });
  } catch (err) {
    console.error("❌ Erro ao adicionar assinante:", err);
    return res.status(500).json({ error: "Erro ao adicionar assinante" });
  }
});

/* ============================================================================
  ASSINAR DOCUMENTO (via token) — POST /contracts/sign/:token
============================================================================ */
router.post("/sign/:token", async (req, res) => {
  try {
    const { token } = req.params;
    const { codigoDigitado } = req.body;

    const assinante = await prisma.$queryRawUnsafe(
      `SELECT * FROM contract_signers WHERE token_assinatura = $1`,
      token
    );

    if (assinante.length === 0) {
      return res.status(404).json({ error: "Token inválido." });
    }

    const a = assinante[0];

    if (a.whatsapp_token !== codigoDigitado) {
      return res.status(400).json({ error: "Código incorreto." });
    }

    if (new Date() > a.whatsapp_token_exp) {
      return res.status(400).json({ error: "Código expirado." });
    }

    await prisma.$executeRawUnsafe(
      `
      UPDATE contract_signers
      SET status = 'SIGNED',
          signed_at = NOW()
      WHERE id = $1
      `,
      a.id
    );

    await prisma.$executeRawUnsafe(
      `
      INSERT INTO signature_log (contract_id, signer_id, action, details, created_at)
      VALUES ($1, $2, 'ASSINADO', 'Assinatura concluída', NOW())
      `,
      a.contract_id,
      a.id
    );

    const pendentes = await prisma.$queryRawUnsafe(
      `SELECT COUNT(*)::int AS total FROM contract_signers WHERE contract_id = $1 AND status != 'SIGNED'`,
      a.contract_id
    );

    if (pendentes[0].total === 0) {
      await prisma.contract.update({
        where: { id: a.contract_id },
        data: { status: "SIGNED" },
      });

      await prisma.$executeRawUnsafe(
        `
        INSERT INTO signature_log (contract_id, action, details, created_at)
        VALUES ($1, 'CONTRATO_ASSINADO', 'Todos os assinantes assinaram', NOW())
        `,
        a.contract_id
      );
    }

    return res.json({ ok: true, message: "Assinado com sucesso!" });
  } catch (err) {
    console.error("❌ Erro ao assinar:", err);
    return res.status(500).json({ error: "Erro ao assinar documento" });
  }
});

/* ============================================================================
  ENVIAR TOKEN PARA UM ASSINANTE (WHATSAPP)
============================================================================ */
router.post("/send-signer-token", async (req, res) => {
  try {
    const { signerId } = req.body;

    const assinante = await prisma.$queryRawUnsafe(
      `SELECT * FROM contract_signers WHERE id = $1 LIMIT 1`,
      signerId
    );

    if (!assinante || assinante.length === 0) {
      return res.status(404).json({ error: "Assinante não encontrado." });
    }

    const a = assinante[0];
    const codigo = gerarCodigo();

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

    const numeroLimpo = (a.telefone || "").replace(/\D/g, "");

    const response = await axios.post(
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

    console.log("Token enviado:", response.data);
    return res.json({ ok: true });
  } catch (err) {
    console.error("❌ Erro ao enviar token:", err);
    return res.status(500).json({ error: "Erro ao enviar token" });
  }
});

/* ============================================================================
  ENVIAR TOKEN POR EMAIL
============================================================================ */
router.post("/send-email-token", async (req, res) => {
  try {
    const { contractId } = req.body;

    const contrato = await prisma.contract.findUnique({
      where: { id: contractId },
    });

    if (!contrato) {
      return res.status(404).json({ error: "Contrato não encontrado" });
    }

    const assinante = await prisma.$queryRawUnsafe(
      `
      SELECT email, nome
      FROM contract_signers
      WHERE contract_id = $1
      ORDER BY created_at ASC
      LIMIT 1;
      `,
      contractId
    );

    if (!assinante || assinante.length === 0 || !assinante[0].email) {
      return res.status(400).json({
        error: "Nenhum assinante com e-mail encontrado para este contrato.",
      });
    }

    const emailDestino = assinante[0].email;
    const nomeDestino = assinante[0].nome;

    const codigo = gerarCodigo();

    await prisma.contract.update({
      where: { id: contractId },
      data: {
        emailToken: codigo,
        emailTokenExp: new Date(Date.now() + 10 * 60000),
      },
    });

    await emailService.sendCode(emailDestino, codigo);

    return res.json({
      ok: true,
      destinatario: emailDestino,
      nome: nomeDestino,
    });
  } catch (err) {
    console.error("❌ Erro ao enviar email-token:", err);
    return res.status(500).json({ error: "Erro interno ao enviar token por e-mail." });
  }
});

/* ============================================================================
  VALIDAR TOKEN EMAIL
============================================================================ */
router.post("/verify-email-token", async (req, res) => {
  try {
    const { contractId, token } = req.body;

    const contrato = await prisma.contract.findUnique({
      where: { id: contractId },
    });

    if (!contrato) return res.status(404).json({ error: "Contrato não encontrado" });

    if (!contrato.emailToken || contrato.emailToken !== token)
      return res.status(400).json({ error: "Código inválido" });

    if (new Date() > contrato.emailTokenExp)
      return res.status(400).json({ error: "Código expirado" });

    await prisma.contract.update({
      where: { id: contractId },
      data: { emailVerified: true },
    });

    return res.json({ ok: true });
  } catch (err) {
    console.error("❌ Erro ao validar email token:", err);
    return res.status(500).json({ error: "Erro ao validar token" });
  }
});

/* ============================================================================
  ENVIAR TOKEN WHATSAPP (INTERNO)
============================================================================ */
router.post("/send-whatsapp-token", async (req, res) => {
  try {
    const { signerId } = req.body;

    if (!signerId) {
      return res.status(400).json({ error: "signerId é obrigatório" });
    }

    const signer = await prisma.contractSigner.findUnique({
      where: { id: signerId },
    });

    if (!signer) {
      return res.status(404).json({ error: "Assinante não encontrado" });
    }

    const codigo = gerarCodigo();

    await prisma.contractSigner.update({
      where: { id: signerId },
      data: {
        whatsapp_token: codigo,
        whatsapp_token_exp: new Date(Date.now() + 10 * 60000),
      },
    });

    const numeroLimpo = (signer.telefone || "").replace(/\D/g, "");

    const response = await axios.post(
      `${process.env.UAZAPI_SERVER_URL}/send/text`,
      {
        number: numeroLimpo,
        text: `Seu código de assinatura do LexDraft é: ${codigo}`,
      },
      {
        headers: {
          "Content-Type": "application/json",
          token: process.env.INSTANCE_TOKEN,
        },
      }
    );

    console.log("✅ Resposta UazAPI:", response.data);
    return res.json({ ok: true });
  } catch (err) {
    console.error("❌ Erro ao enviar WhatsApp:", err.response?.data || err);
    return res.status(500).json({ error: "Erro ao enviar WhatsApp" });
  }
});

/* ============================================================================
  PÁGINA PÚBLICA DO ASSINANTE (TOKEN)
============================================================================ */
router.get("/signer/:token", async (req, res) => {
  try {
    const { token } = req.params;

    const assinantes = await prisma.$queryRawUnsafe(
      `SELECT * FROM contract_signers WHERE token_assinatura = $1 LIMIT 1`,
      token
    );

    if (assinantes.length === 0) {
      return res.status(404).json({ error: "Token inválido." });
    }

    const assinante = assinantes[0];

    await prisma.$executeRawUnsafe(
      `
      INSERT INTO signature_log (contract_id, signer_id, action, details, created_at)
      SELECT $1::uuid, $2::uuid, 'LINK_OPENED', 'Documento visualizado pelo assinante', NOW()
      WHERE NOT EXISTS (
        SELECT 1 FROM signature_log
        WHERE contract_id = $1::uuid
          AND signer_id = $2::uuid
          AND action = 'LINK_OPENED'
          AND created_at > NOW() - INTERVAL '10 minutes'
      )
      `,
      assinante.contract_id,
      assinante.id
    );

    const contrato = await prisma.contract.findUnique({
      where: { id: assinante.contract_id },
    });

    if (!contrato) {
      return res.status(404).json({ error: "Contrato não encontrado." });
    }

    const listaAssinantes = await prisma.$queryRawUnsafe(
      `
      SELECT
        id,
        nome,
        email,
        telefone,
        cpf,
        tipo,
        status,
        signed_at,
        token_assinatura
      FROM contract_signers
      WHERE contract_id = $1::uuid
      ORDER BY created_at ASC
      `,
      contrato.id
    );

    const timeline = await prisma.$queryRawUnsafe(
      `
      SELECT id, action, details, signer_id, created_at
      FROM signature_log
      WHERE contract_id = $1::uuid
      ORDER BY created_at ASC
      `,
      contrato.id
    );

    return res.json({
      ok: true,
      contrato,
      assinante,
      assinantes: listaAssinantes,
      timeline,
    });
  } catch (err) {
    console.error("❌ Erro ao carregar página pública do assinante:", err);
    return res.status(500).json({ error: "Erro ao carregar informações" });
  }
});

/* ============================================================================
  SEND CODE (PÚBLICO)
============================================================================ */
router.post("/signer/send-code", async (req, res) => {
  try {
    const { signerId } = req.body;

    if (!signerId) {
      return res.status(400).json({ error: "signerId é obrigatório." });
    }

    const result = await prisma.$queryRawUnsafe(
      `SELECT * FROM contract_signers WHERE id = $1::uuid LIMIT 1`,
      signerId
    );

    if (result.length === 0) {
      return res.status(404).json({ error: "Assinante não encontrado." });
    }

    const signer = result[0];
    const token = gerarCodigo();

    await prisma.$executeRawUnsafe(
      `
      UPDATE contract_signers
      SET whatsapp_token = $1,
          whatsapp_token_exp = NOW() + INTERVAL '10 minutes'
      WHERE id = $2::uuid
      `,
      token,
      signerId
    );

    const numero = (signer.telefone || "").replace(/\D/g, "");

    try {
      if (numero) {
        await axios.post(
          `${process.env.UAZAPI_SERVER_URL}/send/text`,
          {
            number: numero,
            text: `Seu código para assinar o documento é: ${token}`,
          },
          {
            headers: {
              "Content-Type": "application/json",
              token: process.env.INSTANCE_TOKEN,
            },
          }
        );
      }
    } catch (e) {
      console.log("Erro ao enviar WhatsApp:", e.response?.data || e);
    }

    await prisma.$executeRawUnsafe(
      `
      INSERT INTO signature_log (contract_id, signer_id, action, details, created_at)
      VALUES ($1::uuid, $2::uuid, 'TOKEN_ENVIADO', 'Código enviado para o assinante', NOW())
      `,
      signer.contract_id,
      signer.id
    );

    return res.json({ ok: true, message: "Código enviado com sucesso." });
  } catch (err) {
    console.error("❌ Erro ao enviar código:", err);
    return res.status(500).json({ error: "Erro ao enviar código." });
  }
});

/* ============================================================================
  VERIFY CODE (PÚBLICO)
============================================================================ */
router.post("/signer/verify-code", async (req, res) => {
  try {
    const { signerId, code, ip, browser } = req.body;

    if (!signerId || !code) {
      return res.status(400).json({ error: "Campos obrigatórios: signerId, code." });
    }

    const result = await prisma.$queryRawUnsafe(
      `SELECT * FROM contract_signers WHERE id = $1::uuid LIMIT 1`,
      signerId
    );

    if (result.length === 0) {
      return res.status(404).json({ error: "Assinante não encontrado." });
    }

    const signer = result[0];

    if (signer.whatsapp_token !== code) {
      return res.status(400).json({ error: "Código incorreto." });
    }

    if (!signer.whatsapp_token_exp || new Date() > signer.whatsapp_token_exp) {
      return res.status(400).json({ error: "Código expirado." });
    }

    const hash = crypto.randomBytes(32).toString("hex");

    await prisma.$executeRawUnsafe(
      `
      UPDATE contract_signers
      SET status = 'SIGNED',
          signed_at = NOW(),
          "signIp" = $1,
          "signBrowser" = $2,
          "signHash" = $3
      WHERE id = $4::uuid
      `,
      ip || "desconhecido",
      browser || "desconhecido",
      hash,
      signerId
    );

    await prisma.$executeRawUnsafe(
      `
      INSERT INTO signature_log (contract_id, signer_id, action, details, created_at)
      VALUES ($1::uuid, $2::uuid, 'ASSINADO', 'Assinatura confirmada via token', NOW())
      `,
      signer.contract_id,
      signer.id
    );

    const pendentes = await prisma.$queryRawUnsafe(
      `
      SELECT COUNT(*)::int AS total
      FROM contract_signers
      WHERE contract_id = $1::uuid AND status != 'SIGNED'
      `,
      signer.contract_id
    );

    if (pendentes[0].total === 0) {
      await prisma.contract.update({
        where: { id: signer.contract_id },
        data: { status: "SIGNED" },
      });

      await prisma.$executeRawUnsafe(
        `
        INSERT INTO signature_log (contract_id, action, details, created_at)
        VALUES ($1::uuid, 'CONTRATO_ASSINADO', 'Todos os assinantes concluíram a assinatura', NOW())
        `,
        signer.contract_id
      );
    }

    return res.json({
      ok: true,
      message: "Assinatura concluída com sucesso!",
      hash,
    });
  } catch (err) {
    console.error("❌ Erro ao validar assinatura:", err);
    return res.status(500).json({ error: "Erro ao validar assinatura." });
  }
});

/* ============================================================================
  VERIFY WHATSAPP TOKEN (seu fluxo atual)
============================================================================ */
router.post("/verify-whatsapp-token", async (req, res) => {
  try {
    const { signerId, token } = req.body;

    if (!signerId || !token) {
      return res.status(400).json({ error: "Dados insuficientes." });
    }

    const signer = await prisma.contractSigner.findUnique({
      where: { id: signerId },
    });

    if (!signer) {
      return res.status(404).json({ error: "Assinante não encontrado." });
    }

    if (!signer.whatsapp_token || signer.whatsapp_token !== token) {
      return res.status(400).json({ error: "Código inválido." });
    }

    if (new Date() > new Date(signer.whatsapp_token_exp)) {
      return res.status(400).json({ error: "Código expirado." });
    }

    await prisma.contractSigner.update({
      where: { id: signerId },
      data: { whatsapp_token: null },
    });

    return res.json({ success: true });
  } catch (err) {
    console.error("❌ Erro ao validar código:", err);
    return res.status(500).json({ error: "Erro interno ao validar código." });
  }
});

module.exports = router;
