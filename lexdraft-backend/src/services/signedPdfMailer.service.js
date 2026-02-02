// src/services/signedPdfMailer.service.js
const prisma = require("../lib/prisma");
const emailService = require("./emailService");
const { createClient } = require("@supabase/supabase-js");

// ✅ Supabase (SERVICE ROLE — obrigatório p/ bucket private + download)
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// ✅ seu bucket real
const BUCKET = process.env.SUPABASE_PDF_BUCKET || "contracts";

/**
 * Baixa um arquivo do Supabase Storage (bucket PRIVATE) e retorna Buffer
 */
async function downloadPdfBuffer(path) {
  const { data, error } = await supabase.storage.from(BUCKET).download(path);
  if (error) throw error;

  const ab = await data.arrayBuffer();
  return Buffer.from(ab);
}

/**
 * Envia o PDF (última versão assinada) para TODOS os assinantes com e-mail
 * - Usa contract.pdfPath se existir
 * - Se não existir, tenta fallback determinístico: `${contractId}/signed.pdf`
 */
async function sendSignedPdfToAll(contractId) {
  // 1️⃣ buscar contrato (para pegar pdfPath)
  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    select: { id: true, title: true, pdfPath: true },
  });

  if (!contract) {
    throw new Error("Contrato não encontrado.");
  }

  // ✅ path oficial: preferir o do banco, senão usar fallback fixo
  const fallbackPath = `${contractId}/signed.pdf`;
  const pdfPath = contract.pdfPath || fallbackPath;

  // 2️⃣ buscar todos os assinantes com e-mail
  const signers = await prisma.$queryRawUnsafe(
    `
    SELECT nome, email
    FROM contract_signers
    WHERE contract_id = $1
      AND email IS NOT NULL
      AND TRIM(email) <> ''
    ORDER BY created_at ASC
    `,
    contractId
  );

  if (!signers?.length) return true;

  // 3️⃣ obter o PDF como buffer (Supabase PRIVATE)
  // tenta baixar pelo pdfPath; se falhar e não era o fallback, tenta o fallback
  let pdfBuffer;
  try {
    pdfBuffer = await downloadPdfBuffer(pdfPath);
  } catch (e) {
    if (pdfPath !== fallbackPath) {
      pdfBuffer = await downloadPdfBuffer(fallbackPath);
    } else {
      throw new Error("PDF final assinado não encontrado.");
    }
  }

  // 4️⃣ enviar e-mail para cada assinante
  const subject = "Contrato assinado por todas as partes";
  for (const s of signers) {
    await emailService.sendWithAttachment({
      to: s.email,
      subject,
      html: `
        <p>Olá <strong>${s.nome || "assinante"}</strong>,</p>
        <p>O contrato foi assinado por todas as partes.</p>
        <p>Segue em anexo o PDF final com todas as assinaturas.</p>
      `,
      attachments: [
        {
          filename: "contrato-assinado.pdf",
          content: pdfBuffer,
        },
      ],
    });
  }

  return true;
}

module.exports = {
  sendSignedPdfToAll,
};
