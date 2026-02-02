const express = require("express");
const router = express.Router();

const prisma = require("../../lib/prisma");
const auth = require("../../middlewares/auth.middleware"); // ✅ CAMINHO CERTO

const { supabaseAdmin, BUCKET } = require("../../lib/supabaseAdmin");
const puppeteer = require("puppeteer");

function wrapHtmlToA4(content = "") {
  return `
    <!doctype html>
    <html>
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <style>
        @page { size: A4; margin: 18mm; }
        body { font-family: Arial, sans-serif; color: #0f172a; }
        img { max-width: 100%; }
      </style>
    </head>
    <body>
      ${String(content || "")}
    </body>
    </html>
  `;
}

async function htmlToPdfBuffer(html) {
  const browser = await puppeteer.launch({
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });

    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
    });

    return Buffer.from(pdfBuffer);
  } finally {
    await browser.close();
  }
}

/* ============================================================================
  ✅ ROTA ANTIGA (mantida)
  GET /contracts/download-pdf/:id
============================================================================ */
router.get("/download-pdf/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const contrato = await prisma.contract.findUnique({ where: { id } });
    if (!contrato) {
      return res.status(404).json({ error: "Contrato não encontrado" });
    }

    const html = wrapHtmlToA4(contrato.content);
    const buffer = await htmlToPdfBuffer(html);

    const safeTitle = (contrato.title || "contrato").replace(/[^\w\s-]/g, "").trim();

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${safeTitle}.pdf"`);
    res.setHeader("Content-Length", buffer.length);

    return res.status(200).end(buffer);
  } catch (err) {
    console.error("❌ Erro ao gerar PDF (download-pdf):", err);
    return res.status(500).json({ error: "Erro ao gerar PDF" });
  }
});

/* ============================================================================
  ✅ NOVO: GERAR / REGERAR PDF e subir no Supabase (PRIVATE)
  POST /contracts/:id/regenerate-pdf   (COM AUTH)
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

    const pdfBuffer = await htmlToPdfBuffer(wrapHtmlToA4(html));
    const storagePath = `contracts/${contrato.id}/final.pdf`;

    const { error: upErr } = await supabaseAdmin.storage
      .from(BUCKET)
      .upload(storagePath, pdfBuffer, {
        contentType: "application/pdf",
        upsert: true,
        cacheControl: "0",
      });

    if (upErr) {
      console.error("❌ Supabase upload error:", upErr);
      return res.status(500).json({ ok: false, message: "Erro ao subir PDF no Supabase." });
    }

    await prisma.contract.update({
      where: { id: contrato.id },
      data: {
        pdfPath: storagePath,
        pdf_updated_at: new Date(),
      },
    });

    return res.json({ ok: true, storagePath });
  } catch (err) {
    console.error("❌ Erro regenerate-pdf:", err);
    return res.status(500).json({ ok: false, message: "Erro ao gerar PDF." });
  }
});

/* ============================================================================
  ✅ NOVO: SERVIR PDF (via signed url redirect)
  GET /contracts/:id/pdf   (COM AUTH)
============================================================================ */
router.get("/:id/pdf", async (req, res) => {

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

    const { data, error } = await supabaseAdmin.storage
      .from(BUCKET)
      .createSignedUrl(storagePath, 120);

    if (error || !data?.signedUrl) {
      console.error("❌ createSignedUrl error:", error);
      return res.status(404).json({ error: "PDF não encontrado no storage." });
    }

    const v = contrato.pdf_updated_at ? new Date(contrato.pdf_updated_at).getTime() : Date.now();
    return res.redirect(`${data.signedUrl}&v=${encodeURIComponent(v)}`);
  } catch (err) {
    console.error("❌ Erro ao servir PDF:", err);
    return res.status(500).json({ error: "Erro ao carregar PDF." });
  }
});

/* ============================================================================
  ✅ OPCIONAL: retornar signedUrl em JSON
  GET /contracts/:id/pdf-url   (COM AUTH)
============================================================================ */
router.get("/:id/pdf-url", auth, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const contrato = await prisma.contract.findFirst({
      where: { id, userId },
      select: { id: true, pdfPath: true, pdf_updated_at: true },
    });

    if (!contrato) return res.status(404).json({ error: "Contrato não encontrado." });

    const storagePath = contrato.pdfPath || `contracts/${contrato.id}/final.pdf`;

    const { data, error } = await supabaseAdmin.storage
      .from(BUCKET)
      .createSignedUrl(storagePath, 120);

    if (error || !data?.signedUrl) {
      return res.status(404).json({ error: "PDF não encontrado no storage." });
    }

    const v = contrato.pdf_updated_at ? new Date(contrato.pdf_updated_at).getTime() : Date.now();
    return res.json({ ok: true, signedUrl: `${data.signedUrl}&v=${encodeURIComponent(v)}` });
  } catch (err) {
    console.error("❌ Erro pdf-url:", err);
    return res.status(500).json({ error: "Erro ao gerar signed url." });
  }
});

module.exports = router;
