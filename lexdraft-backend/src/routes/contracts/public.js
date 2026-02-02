console.log("🔵 Public.js carregado!");

const express = require("express");
const router = express.Router();
const prisma = require("../../lib/prisma");

const crypto = require("crypto");
const UAParser = require("ua-parser-js");

/* ============================================================
   HELPERS: IP + BROWSER LABEL
============================================================ */
function getClientIp(req) {
  const xff = req.headers["x-forwarded-for"];
  let ip =
    (typeof xff === "string" && xff.split(",")[0].trim()) ||
    (Array.isArray(xff) && xff[0]) ||
    req.socket?.remoteAddress ||
    req.connection?.remoteAddress ||
    "desconhecido";

  ip = String(ip);

  // normaliza IPv6 localhost / mapped IPv4
  if (ip === "::1") ip = "127.0.0.1";
  if (ip.startsWith("::ffff:")) ip = ip.replace("::ffff:", "");

  return ip;
}

function getBrowserLabel(uaString) {
  const ua = uaString || "";
  const parsed = new UAParser(ua).getResult();

  const browser = [parsed.browser.name, parsed.browser.version].filter(Boolean).join(" ");
  const os = [parsed.os.name, parsed.os.version].filter(Boolean).join(" ");

  return [browser, os].filter(Boolean).join(" • ") || ua || "desconhecido";
}

/* ============================================================
   FUNÇÃO: GERAR BLOCO HTML DA ASSINATURA (marcado por signerId)
============================================================ */
function gerarBlocoAssinatura({
  signerId,
  nome,
  tipo,
  signed_at,
  signIp,
  signBrowser,
  signHash,
}) {
  const inicio = `<!-- SIGN_BLOCK:${signerId} -->`;
  const fim = `<!-- /SIGN_BLOCK:${signerId} -->`;

  return `
${inicio}
<div class="assinatura-bloco" style="margin-top:40px; padding:10px 0;">
  <p class="assinatura-nome"
     style="font-family:'Great Vibes', cursive; font-size:32px; margin:0;">
    ${nome || ""}
  </p>

  ${
    tipo
      ? `<div style="font-size:12px; color:#6b7280; letter-spacing:.06em; text-transform:uppercase; font-family:Arial, sans-serif; margin-top:4px;">
          ${String(tipo)}
        </div>`
      : ""
  }

  <div class="linha-assinatura"
       style="display:block; border-bottom:2px solid #333; width:300px; margin:5px 0 10px 0;">
  </div>

  <div class="assinatura-info" style="font-size:13px; color:#444; font-family:Arial, sans-serif;">
    <span style="display:inline-flex; align-items:center; justify-content:center; width:18px; height:18px; border-radius:999px; background:#16a34a; color:#fff; font-size:12px; margin-right:8px;">✓</span>
    <span style="color:#16a34a; font-weight:800;">Assinado digitalmente</span><br/>
    <strong>Data:</strong> ${signed_at || "—"}<br/>
    <strong>IP:</strong> ${signIp || "—"}<br/>
    <strong>Navegador:</strong> ${signBrowser || "—"}<br/>
    <strong>Hash:</strong> ${signHash || "—"}
  </div>
</div>
${fim}
`;
}

/* ============================================================
   FUNÇÃO: UPSERT DO BLOCO (se existir, substitui; se não, adiciona)
============================================================ */
function upsertBlocoAssinatura(html, signerId, bloco) {
  const inicio = `<!-- SIGN_BLOCK:${signerId} -->`;
  const fim = `<!-- /SIGN_BLOCK:${signerId} -->`;

  if (html.includes(inicio) && html.includes(fim)) {
    const regex = new RegExp(`${inicio}[\\s\\S]*?${fim}`, "g");
    return html.replace(regex, bloco);
  }

  return html + "\n" + bloco;
}

/* ============================================================================
   1) CARREGAR PÁGINA PÚBLICA DO ASSINANTE
   GET /contracts/public/sign/signer/:contractId/:signerId
============================================================================ */
router.get("/sign/signer/:contractId/:signerId", async (req, res) => {
  try {
    const { contractId, signerId } = req.params;

    const contrato = await prisma.contract.findUnique({
      where: { id: contractId },
    });
    if (!contrato) return res.status(404).json({ error: "Contrato não encontrado" });

    const assinante = await prisma.contractSigner.findUnique({
      where: { id: signerId },
    });
    if (!assinante) return res.status(404).json({ error: "Assinante não encontrado" });

    const assinantes = await prisma.contractSigner.findMany({
      where: { contract_id: contractId },
      orderBy: { created_at: "asc" },
    });

    return res.json({
      ok: true,
      contrato,
      assinante,
      assinantes,
      timeline: [],
    });
  } catch (err) {
    console.error("❌ ERRO EM /public/sign/signer:", err);
    return res.status(500).json({ error: "Erro ao carregar assinatura pública" });
  }
});

/* ============================================================================
   2) ENVIAR CÓDIGO VIA WHATSAPP
   POST /contracts/public/sign/send-code
============================================================================ */
router.post("/sign/send-code", async (req, res) => {
  try {
    const { signerId } = req.body;

    const signer = await prisma.contractSigner.findUnique({
      where: { id: signerId },
    });

    if (!signer) return res.status(404).json({ error: "Assinante não encontrado" });

    const codigo = String(Math.floor(100000 + Math.random() * 900000));

    await prisma.contractSigner.update({
      where: { id: signerId },
      data: {
        whatsapp_token: codigo,
        whatsapp_token_exp: new Date(Date.now() + 10 * 60000),
      },
    });

    const numero = (signer.telefone || "").replace(/\D/g, "");

    console.log("📲 Enviando WhatsApp público para", numero);
    console.log("🔑 Token:", codigo);

    return res.json({ ok: true });
  } catch (err) {
    console.error("❌ Erro em /public/sign/send-code:", err);
    return res.status(500).json({ error: "Erro ao enviar código" });
  }
});

/* ============================================================================
   3) VALIDAR CÓDIGO E ASSINAR
   POST /contracts/public/sign/verify-code
============================================================================ */
router.post("/sign/verify-code", async (req, res) => {
  try {
    const { signerId, code, browser } = req.body;

    console.log("🔥 ENTROU NA ROTA PUBLIC /sign/verify-code");

    const signer = await prisma.contractSigner.findUnique({
      where: { id: signerId },
    });

    if (!signer) return res.status(404).json({ error: "Assinante não encontrado" });

    if (signer.whatsapp_token !== code)
      return res.status(400).json({ error: "Código incorreto" });

    if (!signer.whatsapp_token_exp || new Date() > signer.whatsapp_token_exp)
      return res.status(400).json({ error: "Código expirado" });

    const ip = getClientIp(req);
    const browserLabel = getBrowserLabel(browser || req.headers["user-agent"]);
    const hash = crypto.randomBytes(32).toString("hex");
    const now = new Date();

    // 1) salvar auditoria no signer
    await prisma.contractSigner.update({
      where: { id: signerId },
      data: {
        status: "SIGNED",
        signed_at: now,
        signBrowser: browserLabel, // ✅ aqui usa de verdade
        signIp: ip,
        signHash: hash,
        whatsapp_token: null,
      },
    });

    // 2) inserir/substituir bloco no HTML do contrato (SEM DUPLICAR)
    const contrato = await prisma.contract.findUnique({
      where: { id: signer.contract_id },
    });

    if (contrato?.content) {
      const bloco = gerarBlocoAssinatura({
        signerId,
        nome: signer.nome,
        tipo: signer.tipo,
        signed_at: now.toLocaleString("pt-BR"),
        signIp: ip,
        signBrowser: browserLabel, // ✅ label bonito
        signHash: hash,
      });

      const novoHtml = upsertBlocoAssinatura(contrato.content, signerId, bloco);

      if (novoHtml !== contrato.content) {
        await prisma.contract.update({
          where: { id: signer.contract_id },
          data: { content: novoHtml },
        });
      }
    }

    // 3) se todos assinaram, finaliza contrato
    const todos = await prisma.contractSigner.findMany({
      where: { contract_id: signer.contract_id },
    });

    const finalizado = todos.every((s) => s.status === "SIGNED");

    if (finalizado) {
      await prisma.contract.update({
        where: { id: signer.contract_id },
        data: { status: "SIGNED" },
      });
    }

    return res.json({ ok: true, hash });
  } catch (err) {
    console.error("❌ Erro em /public/sign/verify-code:", err);
    return res.status(500).json({ error: "Erro ao validar código" });
  }
});

module.exports = router;
