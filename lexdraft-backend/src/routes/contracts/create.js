// src/routes/contracts/create.js
const express = require("express");
const router = express.Router();
const prisma = require("../../lib/prisma");
const crypto = require("crypto");
const auth = require("../../middlewares/auth.middleware");

// ✅ supabase admin client
const { supabaseAdmin, BUCKET } = require("../../lib/supabaseAdmin");

// ✅ precisa devolver Buffer
const { htmlToPdfBuffer } = require("../../services/htmlToPdf");

/* ============================================================
   HELPERS — BLOCO DE ASSINATURA
============================================================ */
function gerarBlocoAssinaturaPendente({ signerId, nomeCadastro, tipo, cpf }) {
  const inicio = `<!-- SIGN_BLOCK:${signerId} -->`;
  const fim = `<!-- /SIGN_BLOCK:${signerId} -->`;

  return `
${inicio}
<div id="signature-${signerId}" class="assinatura-bloco" style="margin:28px 0 36px 0;">
  <div style="width:360px;border-bottom:0.5px solid #111;opacity:0.7;margin:6px 0;"></div>
  <div>
    ${tipo ? `<strong>${tipo}</strong>` : ""}
    ${nomeCadastro ? ` • ${nomeCadastro}` : ""}
    ${cpf ? ` • CPF ${cpf}` : ""}
  </div>
</div>
${fim}
`;
}

function upsertSignatureBlock(html, signerId, blockHtml) {
  const inicio = `<!-- SIGN_BLOCK:${signerId} -->`;
  const fim = `<!-- /SIGN_BLOCK:${signerId} -->`;

  if (html.includes(inicio) && html.includes(fim)) {
    const regex = new RegExp(`${inicio}[\\s\\S]*?${fim}`, "g");
    return html.replace(regex, blockHtml);
  }

  return html + "\n" + blockHtml;
}

/* ============================================================
   CREDITS — transação curta (DB rápido)
============================================================ */
async function consumeOneCreditOrFail(prismaClient, userId) {
  return prismaClient.$transaction(async (tx) => {
    const user = await tx.user.findUnique({
      where: { id: userId },
      select: { planCredits: true, oneOffCredits: true },
    });

    const total = (user?.planCredits || 0) + (user?.oneOffCredits || 0);
    if (!user || total <= 0) {
      const err = new Error("Sem créditos disponíveis");
      err.status = 403;
      throw err;
    }

    if ((user.planCredits || 0) > 0) {
      await tx.user.update({
        where: { id: userId },
        data: { planCredits: { decrement: 1 }, credits: total - 1 },
      });
    } else {
      await tx.user.update({
        where: { id: userId },
        data: { oneOffCredits: { decrement: 1 }, credits: total - 1 },
      });
    }
  });
}

/* ============================================================
   SUPABASE UPLOAD — 1 PDF por contrato (sempre sobrescreve)
============================================================ */
async function uploadFinalPdfToSupabase({ contractId, pdfBuffer }) {
  const filePath = `contracts/${contractId}/final.pdf`;

  const { error: upErr } = await supabaseAdmin.storage
    .from(BUCKET)
    .upload(filePath, pdfBuffer, {
      contentType: "application/pdf",
      upsert: true,
      cacheControl: "0",
    });

  if (upErr) throw upErr;

  const { data: pub } = supabaseAdmin.storage.from(BUCKET).getPublicUrl(filePath);
  return pub?.publicUrl || null;
}

/* ============================================================
   1) CRIAR CONTRATO SIMPLES
============================================================ */
router.post("/create", auth, async (req, res) => {
  let contrato = null;

  try {
    const { titulo, html } = req.body;
    const userId = req.userId;

    if (!titulo || !html) {
      return res.status(400).json({ error: "Título e HTML são obrigatórios." });
    }

    await consumeOneCreditOrFail(prisma, userId);

    // 1) DB rápido
    contrato = await prisma.contract.create({
      data: {
        title: titulo,
        content: html,
        status: "PENDING",
        userId,
      },
      select: { id: true },
    });

    // 2) PDF fora do banco (Buffer)
    const pdfBuffer = await htmlToPdfBuffer({ html });

    // 3) Upload supabase
    const pdfUrl = await uploadFinalPdfToSupabase({
      contractId: contrato.id,
      pdfBuffer,
    });

    if (!pdfUrl) {
      return res.status(500).json({ error: "Falha ao obter URL pública do PDF." });
    }

    // 4) DB rápido: salva URL
    await prisma.contract.update({
      where: { id: contrato.id },
      data: {
        pdf_url: pdfUrl,
        pdf_updated_at: new Date(),
      },
    });

    return res.json({ ok: true, contratoId: contrato.id, pdfUrl });
  } catch (err) {
    console.error("❌ create:", err);
    return res
      .status(err.status || 500)
      .json({ error: err.message || "Erro ao criar contrato." });
  }
});

/* ============================================================
   2) CRIAR CONTRATO COM ASSINANTES
   ✅ 1 transaction curta: contract + createMany(signers) + update(content)
   ✅ PDF/upload fora
============================================================ */
router.post("/create-with-signers", auth, async (req, res) => {
  let contratoId = null;
  let primeiroSigner = null;
  let htmlAtualizado = "";

  try {
    const { titulo, html, assinantes } = req.body;
    const userId = req.userId;

    if (!titulo || !html || !Array.isArray(assinantes) || assinantes.length === 0) {
      return res.status(400).json({ error: "Dados inválidos." });
    }

    await consumeOneCreditOrFail(prisma, userId);

    const FRONT_URL = process.env.FRONT_URL || "http://localhost:5173";

    // ✅ prepara dados fora do DB (rápido e sem await)
    const prepared = [];
    let htmlLocal = html;

    for (const a of assinantes) {
      const signerId = crypto.randomUUID();
      const tokenAssinatura = crypto.randomBytes(32).toString("hex");
      const signUrl = `${FRONT_URL}/public/sign/${tokenAssinatura}`;

      prepared.push({
        signerId,
        tokenAssinatura,
        signUrl,
        nome: a.nome,
        cpf: a.cpf,
        telefone: a.telefone,
        email: a.email,
        tipo: a.tipo,
      });

      htmlLocal = upsertSignatureBlock(
        htmlLocal,
        signerId,
        gerarBlocoAssinaturaPendente({
          signerId,
          nomeCadastro: a.nome,
          tipo: a.tipo,
          cpf: a.cpf,
        })
      );
    }

    // ✅ DB rápido (atomicidade) — e aumenta maxWait/timeout pra evitar P2028
    const result = await prisma.$transaction(
      async (tx) => {
        const contrato = await tx.contract.create({
          data: {
            title: titulo,
            content: html, // salva original primeiro
            status: "PENDING",
            userId,
          },
          select: { id: true },
        });

        // ✅ 1 query em vez de N queries
        await tx.contractSigner.createMany({
          data: prepared.map((p) => ({
            id: p.signerId,
            contract_id: contrato.id,
            nome: p.nome,
            cpf: p.cpf,
            telefone: p.telefone,
            email: p.email,
            tipo: p.tipo,
            sign_url: p.signUrl,
            token_assinatura: p.tokenAssinatura,
            status: "PENDING",
          })),
        });

        await tx.contract.update({
          where: { id: contrato.id },
          data: { content: htmlLocal },
        });

        return {
          contratoId: contrato.id,
          htmlAtualizado: htmlLocal,
          primeiroSigner: prepared[0]
            ? { signerId: prepared[0].signerId, signUrl: prepared[0].signUrl }
            : null,
        };
      },
      {
        maxWait: 15000, // ✅ espera até 15s por conexão (evita P2028 em pool curto)
        timeout: 60000, // ✅ transação pode durar até 60s (aqui deve durar bem menos)
      }
    );

    contratoId = result.contratoId;
    htmlAtualizado = result.htmlAtualizado;
    primeiroSigner = result.primeiroSigner;

    // ✅ PDF fora do banco
    const pdfBuffer = await htmlToPdfBuffer({ html: htmlAtualizado });

    // ✅ Upload supabase
    const pdfUrl = await uploadFinalPdfToSupabase({
      contractId: contratoId,
      pdfBuffer,
    });

    if (!pdfUrl) {
      return res.status(500).json({ error: "Falha ao obter URL pública do PDF." });
    }

    // ✅ DB rápido
    await prisma.contract.update({
      where: { id: contratoId },
      data: {
        pdf_url: pdfUrl,
        pdf_updated_at: new Date(),
      },
    });

    return res.json({
      ok: true,
      contratoId,
      pdfUrl,
      ...(primeiroSigner || {}),
    });
  } catch (err) {
    console.error("❌ create-with-signers:", err);
    return res
      .status(err.status || 500)
      .json({ error: err.message || "Erro ao criar contrato." });
  }
});

module.exports = router;
