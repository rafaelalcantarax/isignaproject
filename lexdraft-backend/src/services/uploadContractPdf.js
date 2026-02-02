const { createClient } = require("@supabase/supabase-js");

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const BUCKET = process.env.SUPABASE_STORAGE_BUCKET || "contracts";

/**
 * Faz upload (ou overwrite) do PDF do contrato
 * SEMPRE mantém apenas 1 PDF por contrato
 */
async function uploadContractPdf({ userId, contractId, pdfBuffer }) {
  const filePath = `${userId}/${contractId}.pdf`;

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(filePath, pdfBuffer, {
      contentType: "application/pdf",
      upsert: true, // 🔥 sobrescreve sempre
    });

  if (error) throw error;

  const { data } = supabase.storage
    .from(BUCKET)
    .getPublicUrl(filePath);

  return {
    pdfKey: filePath,
    pdfUrl: data.publicUrl,
  };
}

module.exports = {
  uploadContractPdf,
};
