 console.log("✅ SIGNER.JS CARREGADO:", __filename);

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
      (Array.isArray(req.ips) && req.ips[0]) ||
      req.ip ||
      req.socket?.remoteAddress ||
      req.connection?.remoteAddress ||
      "desconhecido";

    ip = String(ip);

    if (ip === "::1") ip = "127.0.0.1";
    if (ip.startsWith("::ffff:")) ip = ip.replace("::ffff:", "");

    return ip;
  }

  function getBrowserLabel(uaString) {
    const ua = uaString || "";
    const parsed = new UAParser(ua).getResult();

    const browser = [parsed.browser.name, parsed.browser.version]
      .filter(Boolean)
      .join(" ");
    const os = [parsed.os.name, parsed.os.version].filter(Boolean).join(" ");

    return [browser, os].filter(Boolean).join(" • ") || ua || "desconhecido";
  }

  /* ============================================================
    REMOVE HIGHLIGHT (AMARELO) DO HTML
  ============================================================ */
  function removerHighlightCampos(html) {
    if (!html) return html;

    let out = html;

    // remove <mark> mantendo o conteúdo
    out = out.replace(/<mark\b[^>]*>/gi, "");
    out = out.replace(/<\/mark>/gi, "");

    // remove background amarelo inline
    out = out.replace(/\sstyle="([^"]*)"/gi, (m, styles) => {
      const cleaned = String(styles || "")
        .replace(/background(?:-color)?\s*:\s*[^;"]+;?/gi, "")
        .replace(/color\s*:\s*#[fF]{3,6};?/gi, "")
        .trim();

      return cleaned ? ` style="${cleaned}"` : "";
    });

    // remove classes de highlight (se existirem)
    out = out.replace(/\sclass="([^"]*)"/gi, (m, cls) => {
      const cleaned = String(cls || "")
        .split(/\s+/)
        .filter(
          (c) =>
            ![
              "highlight",
              "placeholder",
              "variable",
              "dynamic-field",
              "field-highlight",
            ].includes(c)
        )
        .join(" ")
        .trim();

      return cleaned ? ` class="${cleaned}"` : "";
    });

    return out;
  }

  /* ============================================================
    0) GARANTE O BLOCO PROFISSIONAL (CSS + FONTE) 1x NO HTML
    (VERSÃO V2 — “DocuSign-like”)
  ============================================================ */
  function ensureSignatureAuditStyles(html) {
    const MARK = "<!-- SIGNATURE_AUDIT_V2 -->";
    if (!html) return html;
    if (html.includes(MARK)) return html;

    const styles = `
  ${MARK}
  <style>
    .sigv2{
      margin-top: 26px;
      padding-top: 16px;
      border-top: 1px solid #e5e7eb;
      font-family: Arial, sans-serif;
      color: #0f172a;
    }
    .sigv2-card{
      border: 1px solid #e5e7eb;
      border-radius: 12px;
      padding: 14px 16px;
      background: #fff;
    }
    .sigv2-top{
      display:flex;
      justify-content:space-between;
      align-items:flex-start;
      gap:14px;
      flex-wrap:wrap;
    }
    .sigv2-name{
      font-family: 'Great Vibes', cursive;
      font-size: 34px;
      margin: 0 0 6px 0;
      line-height: 1.05;
      color:#0b1220;
    }
    .sigv2-line{
      height:2px;
      background:#111827;
      opacity:.9;
      border-radius:2px;
      width: 360px;
      max-width:100%;
      margin: 6px 0 8px;
    }
    .sigv2-legal{
      font-size: 12px;
      color:#334155;
      margin:0;
    }
    .sigv2-badge{
      display:inline-flex;
      align-items:center;
      gap:8px;
      padding:8px 10px;
      border-radius:10px;
      border:1px solid #a7f3d0;
      background:#ecfdf5;
      color:#065f46;
      font-weight:700;
      font-size:12px;
      white-space:nowrap;
    }
    .sigv2-dot{width:10px;height:10px;border-radius:999px;background:#10b981;}
    .sigv2-auditTitle{
      margin-top:10px;
      font-size: 10px;
      letter-spacing:.08em;
      text-transform:uppercase;
      color:#64748b;
      font-weight:800;
    }
    .sigv2-audit{
      margin-top:6px;
      font-size: 11px;
      color:#475569;
      line-height:1.45;
    }
    .sigv2-audit code{
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono","Courier New", monospace;
      font-size:10px;
      background:#f1f5f9;
      border:1px solid #e2e8f0;
      padding:2px 6px;
      border-radius:8px;
      word-break: break-all;
    }
  </style>
  <style>@import url('https://fonts.googleapis.com/css2?family=Great+Vibes&display=swap');</style>
  `;

    if (html.includes("</head>")) return html.replace("</head>", `${styles}\n</head>`);
    return styles + "\n" + html;
  }

  /* ============================================================
    1) HELPER: FORMATA PAPEL/TIPO DO ASSINANTE (LABEL AMIGÁVEL)
    (cole acima do gerarBlocoAssinaturaPendente)
  ============================================================ */
  function formatSignerType(tipo = "") { 
  if (!tipo) return "ASSINANTE";

  let value = String(tipo).trim();

  // 1) troca _ por " - "
  value = value.replace(/_/g, " - ");

  // 2) separa camelCase (caso venha assim)
  value = value.replace(/([a-z])([A-Z])/g, "$1 $2");

  // 3) normaliza para minúsculo
  value = value.toLowerCase();

  // 4) corrige acentuação comum (pt-BR)
  const accentMap = {
    socio: "sócio",
    responsavel: "responsável",
    administrador: "administrador",
    legal: "legal",
    locatario: "locatário",
    fiador: "fiador",
    representante: "representante",
    procurador: "procurador",
    testemunha: "testemunha",
    conjuge: "cônjuge", 
    servico: "serviço", 
    usufrutuario: "usufrutuário"
  };

  value = value
    .split(/(\s-\s|\s+)/) // preserva " - "
    .map((part) => {
      const clean = part.replace(/\s/g, "");
      if (accentMap[clean]) return accentMap[clean];
      return part;
    })
    .join("");

  // 5) Capitaliza só a PRIMEIRA letra
  value = value.charAt(0).toUpperCase() + value.slice(1);

  return value;
}

  /* ============================================================
    1) BLOCO PENDENTE (OPCIONAL)
  ============================================================ */
  function gerarBlocoAssinaturaPendente({ signerId, nomeCadastro, tipo, cpf }) {
    const inicio = `<!-- SIGN_BLOCK:${signerId} -->`;
    const fim = `<!-- /SIGN_BLOCK:${signerId} -->`;

    const papel = formatSignerType(tipo);

    return `
  ${inicio}
  <div id="signature-${signerId}" class="sigv2">
    <div class="sigv2-card">
      <div class="sigv2-top">
        <div>
          <p class="sigv2-name"></p>
          <div class="sigv2-line"></div>
          <p class="sigv2-legal"><strong>${papel}</strong> • ${nomeCadastro || "—"} • CPF ${cpf || "—"}</p>
        </div>
        <div>
          <div class="sigv2-badge"><span class="sigv2-dot" style="background:#f59e0b;"></span>Pendente de assinatura</div>
        </div>
      </div>
    </div>
  </div>
  ${fim}
  `;
  }

  /* ============================================================
    1) BLOCO ASSINADO (V2 — PROFISSIONAL)
  ============================================================ */
  function gerarBlocoAssinaturaV2({
    signerId,
    nomeAssinatura,
    nomeCadastro,
    tipo,
    cpf,
    signedAt,
    signIp,
    signBrowser,
    signHash,
  }) {
    const inicio = `<!-- SIGN_BLOCK:${signerId} -->`;
    const fim = `<!-- /SIGN_BLOCK:${signerId} -->`;

    const papel = formatSignerType(tipo);
    const nome = (nomeCadastro || "").trim() || "—";
    const cpfTxt = (cpf || "").trim() || "—";

    return `
  ${inicio}
  <div class="sigv2">
    <div class="sigv2-card">
      <div class="sigv2-top">
        <div>
          <p class="sigv2-name">${nomeAssinatura || ""}</p>
          <div class="sigv2-line"></div>
          <p class="sigv2-legal"><strong>${papel}</strong> • ${nome} • CPF ${cpfTxt}</p>
        </div>

        <div>
          <div class="sigv2-badge"><span class="sigv2-dot"></span>Assinado digitalmente</div>
          <div class="sigv2-auditTitle">Evidências</div>
          <div class="sigv2-audit">
            <div><strong>Data:</strong> ${signedAt || "—"}</div>
            <div><strong>IP:</strong> ${signIp || "—"}</div>
            <div><strong>Navegador:</strong> ${signBrowser || "—"}</div>
            <div style="margin-top:6px;"><code>${signHash || "—"}</code></div>
          </div>
        </div>
      </div>
    </div>
  </div>
  ${fim}
  `;
  }

  /* ============================================================
    2) INSERE OU SUBSTITUI O BLOCO NO HTML DO CONTRATO (SEM DUPLICAR)
  ============================================================ */
  function upsertSignatureBlock(html, signerId, blockHtml) {
    const inicio = `<!-- SIGN_BLOCK:${signerId} -->`;
    const fim = `<!-- /SIGN_BLOCK:${signerId} -->`;

    if (!html) return blockHtml;

    if (html.includes(inicio) && html.includes(fim)) {
      const regex = new RegExp(`${inicio}[\\s\\S]*?${fim}`, "g");
      return html.replace(regex, blockHtml);
    }

    return html + "\n" + blockHtml;
  }

  /* ============================================================
    3) CARREGAR DADOS DO ASSINANTE (PAINEL INTERNO)
    GET /contracts/signer/:contractId/:signerId
  ============================================================ */
  router.get("/signer/:contractId/:signerId", async (req, res) => {
    try {
      const { contractId, signerId } = req.params;

      const contrato = await prisma.contract.findUnique({
        where: { id: contractId },
      });
      if (!contrato) return res.status(404).json({ error: "Contrato não encontrado" });

      // ✅ remove o amarelo APENAS para essa página (não altera o banco)
      contrato.content = removerHighlightCampos(contrato.content);

      const assinante = await prisma.contractSigner.findUnique({
        where: { id: signerId },
      });
      if (!assinante) return res.status(404).json({ error: "Assinante não encontrado" });

      const assinantes = await prisma.contractSigner.findMany({
        where: { contract_id: contractId },
        orderBy: { created_at: "asc" },
      });

      return res.json({ contrato, assinante, assinantes, timeline: [] });
    } catch (err) {
      console.error("🔥 ERRO NA ROTA /contracts/signer:", err);
      return res.status(500).json({ error: "Erro interno ao carregar dados" });
    }
  });

  /* ============================================================
    4) ASSINATURA DIRETA (DIGITADA)
    POST /contracts/signer/direct-sign
  ============================================================ */
  router.post("/signer/direct-sign", async (req, res) => {
    try {
      const { signerId, assinatura, browser } = req.body;

      if (!signerId || !assinatura) {
        return res
          .status(400)
          .json({ error: "signerId e assinatura são obrigatórios." });
      }

      const signer = await prisma.contractSigner.findUnique({ where: { id: signerId } });
      if (!signer) return res.status(404).json({ error: "Assinante não encontrado." });

      const ip = getClientIp(req);
      const browserLabel = getBrowserLabel(browser || req.headers["user-agent"]);
      const hash = crypto.randomBytes(32).toString("hex");
      const now = new Date();

      // 1) Atualiza o assinante
      await prisma.contractSigner.update({
        where: { id: signerId },
        data: {
          status: "SIGNED",
          signed_at: now,

          // ✅ salva o nome digitado no input (sem sobrescrever o nome do cadastro)
          assinatura_texto: assinatura || null,

          signBrowser: browserLabel,
          signIp: ip,
          signHash: hash,
          whatsapp_token: null,
          whatsapp_token_exp: null,
        },
      });

      // 2) Atualiza HTML do contrato (com o layout profissional V2)
      const contrato = await prisma.contract.findUnique({
        where: { id: signer.contract_id },
      });

      if (contrato) {
        // ✅ injeta css da assinatura v2 e fonte 1x
        let html = ensureSignatureAuditStyles(contrato.content);

        // ✅ remove highlight antes de salvar (pra PDF/visual ficar limpo)
        html = removerHighlightCampos(html);

        // ✅ pega o valor salvo no banco (pra garantir consistência)
        const signerAtualizado = await prisma.contractSigner.findUnique({
          where: { id: signerId },
          select: { assinatura_texto: true },
        });

        const bloco = gerarBlocoAssinaturaV2({
          signerId,
          nomeAssinatura:
            signerAtualizado?.assinatura_texto || assinatura || signer.nome || "",
          nomeCadastro: signer.nome || "",
          tipo: signer.tipo || "",
          cpf: signer.cpf || "",
          signedAt: now.toLocaleString("pt-BR"),
          signIp: ip,
          signBrowser: browserLabel,
          signHash: hash,
        });

        html = upsertSignatureBlock(html, signerId, bloco);

        await prisma.contract.update({
          where: { id: signer.contract_id },
          data: { content: html },
        });
      }

      // 3) Se todos assinarem, fecha contrato
      const todos = await prisma.contractSigner.findMany({
        where: { contract_id: signer.contract_id },
      });

      // ⚠️ correção: status no banco é "SIGNED" (uppercase),
      // mas aqui compara tudo em minúsculo.
      const finalizado = todos.every(
        (s) => String(s.status || "").toLowerCase() === "signed"
      );

      if (finalizado) {
        await prisma.contract.update({
          where: { id: signer.contract_id },
          data: { status: "SIGNED" },
        });
      }

      return res.json({ ok: true, message: "Assinatura salva com sucesso." });
    } catch (err) {
      console.error("❌ Erro ao registrar assinatura direta:", err);
      return res.status(500).json({ error: "Erro ao registrar assinatura." });
    }
  });

  module.exports = router;
