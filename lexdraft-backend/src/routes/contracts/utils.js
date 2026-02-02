const crypto = require("crypto");
const prisma = require("../../lib/prisma");


/* ============================================================================
    GERAR CÓDIGO DE 6 DÍGITOS
============================================================================ */
function gerarCodigo() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

/* ============================================================================
    GERAR TOKEN DE ASSINATURA
============================================================================ */
function gerarTokenAssinatura() {
  return crypto.randomBytes(32).toString("hex"); // 64 chars
}

/* ============================================================================
    REGISTRAR LOG (timeline)
============================================================================ */
async function registrarLog(contractId, signerId, action, details) {
  try {
    await prisma.signature_log.create({
      data: {
        contract_id: contractId,
        signer_id: signerId || null,
        action,
        details,
      },
    });
  } catch (err) {
    console.error("❌ ERRO AO REGISTRAR LOG:", err);
  }
}

module.exports = {
  gerarCodigo,
  gerarTokenAssinatura,
  registrarLog,
};
