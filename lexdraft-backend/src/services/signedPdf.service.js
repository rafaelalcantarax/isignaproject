console.log("✅ signedPdf.service carregado (v2026-01-21-FIX-LEGACY-SIGNBLOCK)");

// src/services/signedPdf.service.js
const prisma = require("../lib/prisma");
const puppeteer = require("puppeteer");
const { createClient } = require("@supabase/supabase-js");

// ✅ Supabase (SERVICE ROLE — obrigatório p/ bucket private + delete)
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// ✅ seu bucket real
const BUCKET = process.env.SUPABASE_PDF_BUCKET || "contracts";

// ✅ se true: sempre sobrescreve o mesmo arquivo (recomendado)
const USE_FIXED_PATH = true;

/** ============================================================
 *  LOCK simples em memória (evita corrida de 2 assinaturas)
 *  - resolve duplicações/intermitências quando dois /confirm rodam junto
 *  - funciona bem pra 1 instância. (em cluster, precisa lock no banco/redis)
 * ============================================================ */
const __locks = new Map();
async function withContractLock(contractId, fn) {
  const prev = __locks.get(contractId) || Promise.resolve();
  let release;
  const next = new Promise((r) => (release = r));
  __locks.set(contractId, prev.then(() => next));

  await prev;
  try {
    return await fn();
  } finally {
    release();
    // limpa quando não houver mais fila
    if (__locks.get(contractId) === next) __locks.delete(contractId);
  }
}

function safeFileName(name = "contrato") {
  return String(name)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .toLowerCase();
}

/** evita quebrar HTML se tiver caracteres especiais no nome/email/browser */
function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

/**
 * Normaliza IP pra ficar igual ao frontend:
 * - pega só o primeiro se vier "ip, ip, ip"
 * - remove ::ffff:
 * - converte ::1 -> 127.0.0.1
 */
function normalizeIp(ipRaw = "") {
  let ip = String(ipRaw || "").trim();
  if (!ip) return "—";

  if (ip.includes(",")) ip = ip.split(",")[0].trim();
  ip = ip.replace(/^::ffff:/, "");
  if (ip === "::1") ip = "127.0.0.1";

  return ip || "—";
}

/**
 * Formata User-Agent pra ficar "Chrome 144.0.0.0 • Windows 10"
 * (igual o card de cima no ContractDetails)
 */
function formatBrowser(uaRaw = "") {
  const ua = String(uaRaw || "").trim();
  if (!ua || ua === "—") return "—";

  // OS
  let os = "—";
  if (/Windows NT 10\.0/i.test(ua)) os = "Windows 10";
  else if (/Windows NT 11\.0/i.test(ua)) os = "Windows 11";
  else if (/Windows NT 6\.3/i.test(ua)) os = "Windows 8.1";
  else if (/Windows NT 6\.2/i.test(ua)) os = "Windows 8";
  else if (/Windows NT 6\.1/i.test(ua)) os = "Windows 7";
  else if (/(iPhone|iPad|iPod)/i.test(ua)) os = "iOS";
  else if (/Android/i.test(ua)) os = "Android";
  else if (/Mac OS X/i.test(ua)) os = "macOS";
  else if (/Linux/i.test(ua)) os = "Linux";

  // Browser + versão (ordem importa)
  let browser = "—";
  let version = "";

  let m;
  if ((m = ua.match(/Edg\/([\d.]+)/))) {
    browser = "Edge";
    version = m[1];
  } else if ((m = ua.match(/Chrome\/([\d.]+)/))) {
    browser = "Chrome";
    version = m[1];
  } else if ((m = ua.match(/Firefox\/([\d.]+)/))) {
    browser = "Firefox";
    version = m[1];
  } else if ((m = ua.match(/Version\/([\d.]+).*Safari/))) {
    browser = "Safari";
    version = m[1];
  }

  const ver = version ? ` ${version}` : "";
  const left = `${browser}${ver}`.trim();

  if (left === "—" && os === "—") return ua; // fallback: mostra bruto
  if (os === "—") return left;
  if (left === "—") return os;

  return `${left} • ${os}`;
}

/** ============================================================
 *  ✅ REMOVE blocos legados do HTML salvo no contrato
 *  - remove <!-- SIGN_BLOCK:... --> ... <!-- /SIGN_BLOCK:... -->
 *  - remove uma seção antiga "Assinaturas eletrônicas" se existir dentro do content
 *  Assim o PDF final fica com UMA ÚNICA seção (a DocuSign-like no fim).
 * ============================================================ */
function stripLegacySignatureStuff(html = "") {
  let out = String(html || "");

  // 1) Remove blocos SIGN_BLOCK (pendente/antigo) por marcador
  out = out.replace(/<!--\s*SIGN_BLOCK:[\s\S]*?\/SIGN_BLOCK:[\s\S]*?-->/g, "");

  // 2) Caso seu bloco antigo não esteja totalmente comentado, remove por range
  // (isso pega <!-- SIGN_BLOCK:id --> ... <!-- /SIGN_BLOCK:id -->)
  out = out.replace(
    /<!--\s*SIGN_BLOCK:[^>]*?-->\s*[\s\S]*?\s*<!--\s*\/SIGN_BLOCK:[^>]*?-->/g,
    ""
  );

  // 3) Remove uma seção antiga "Assinaturas eletrônicas" que você possa ter salvo no content
  // (bem conservador: remove só o título e o wrapper sig-wrap se já tiver sido persistido)
  out = out.replace(/<div class="sig-wrap">[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/g, "");

  return out.trim();
}

// 🔥 monta HTML final com bloco “DocuSign-like” no fim
function buildSignedHtml({ contrato, signers }) {
  // helper: pega o primeiro campo existente (corrige snake/camel)
  const pick = (obj, keys, fallback = "") => {
    for (const k of keys) {
      const v = obj?.[k];
      if (v !== undefined && v !== null && String(v).trim() !== "") return v;
    }
    return fallback;
  };

  // ✅ importantíssimo: limpar o HTML base (evita “2 seções” no PDF)
  const baseContent = stripLegacySignatureStuff(contrato?.content || "");

  // ✅ só os assinados
  const signed = (signers || []).filter((s) => {
    const status = pick(s, ["status"], "");
    const signedAt = pick(s, ["signed_at", "signedAt"], null);
    return status === "SIGNED" || !!signedAt;
  });

  const signaturesHtml = `
    <div class="sig-wrap">
      <div class="sig-title">Assinaturas eletrônicas</div>

      ${
        signed.length === 0
          ? `<div class="sig-empty">Nenhuma assinatura registrada ainda.</div>`
          : ""
      }

      <div class="sig-grid">
        ${signed
          .map((s) => {
            const nome = pick(s, ["nome"], "—");
            const tipo = pick(s, ["tipo"], "Cliente");
            const email = pick(s, ["email"], "");
            const cpf = pick(s, ["cpf"], "");

            const signedAt = pick(s, ["signed_at", "signedAt"], null);

            // ✅ normaliza IP e formata browser igual UI
            const ip = normalizeIp(pick(s, ["signIp", "sign_ip"], "—"));

            const browserRaw = pick(
              s,
              ["signBrowser", "sign_browser", "assinatura_navegador"],
              "—"
            );
            const browser = formatBrowser(browserRaw);

            const hash = pick(s, ["signHash", "sign_hash"], "");

            // assinatura visual (texto “cursivo” estilo DocuSign)
            const assinaturaTexto = pick(s, ["assinatura_texto"], nome);

            const signedAtStr = signedAt
              ? new Date(signedAt).toLocaleString("pt-BR")
              : "—";

            return `
              <div class="sig-card">
                <div class="sig-signature">${escapeHtml(assinaturaTexto)}</div>
                <div class="sig-line"></div>

                <div class="sig-meta">
                  <span class="sig-role">${escapeHtml(tipo || "Cliente")}</span>
                  <span class="sig-dot">•</span>
                  <span class="sig-name">${escapeHtml(nome)}</span>
                  ${
                    cpf
                      ? `<span class="sig-dot">•</span><span class="sig-cpf">CPF ${escapeHtml(cpf)}</span>`
                      : ""
                  }
                  ${
                    email
                      ? `<span class="sig-dot">•</span><span class="sig-email">${escapeHtml(email)}</span>`
                      : ""
                  }
                </div>

                <div class="sig-badge">
                  <span class="sig-badge-dot"></span>
                  Assinado digitalmente
                </div>

                <div class="sig-evidence-title">EVIDÊNCIAS</div>
                <div class="sig-evidence">
                  <div><b>Data:</b> ${escapeHtml(signedAtStr)}</div>
                  <div><b>IP:</b> ${escapeHtml(String(ip))}</div>
                  <div class="sig-browser"><b>Navegador:</b> ${escapeHtml(String(browser))}</div>
                </div>

                ${
                  hash
                    ? `<div class="sig-hash">${escapeHtml(String(hash))}</div>`
                    : ""
                }
              </div>
            `;
          })
          .join("")}
      </div>
    </div>
  `;

  return `
    <!doctype html>
    <html>
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <style>
        @page { size: A4; margin: 18mm; }
        body { font-family: Arial, sans-serif; color:#0f172a; }
        img { max-width: 100%; }
        .page { width: 100%; }

        /* ===== Bloco DocuSign-like ===== */
        .sig-wrap { margin-top: 28px; padding-top: 16px; border-top: 1px solid #e5e7eb; }
        .sig-title { font-size: 14px; font-weight: 700; margin: 0 0 12px; color:#111827; }
        .sig-empty { color:#6b7280; font-size:12px; padding: 8px 0; }

        .sig-grid { display: grid; grid-template-columns: 1fr; gap: 14px; }

        .sig-card {
          border: 1px solid #e5e7eb;
          border-radius: 14px;
          padding: 14px;
          background: #fff;
        }

        .sig-signature {
          font-size: 38px;
          line-height: 1.05;
          font-family: "Brush Script MT", "Segoe Script", "Lucida Handwriting", cursive;
          color: #0f172a;
        }
        .sig-line {
          height: 3px;
          background: #111827;
          opacity: .9;
          margin: 8px 0 10px;
          border-radius: 2px;
        }

        .sig-meta {
          font-size: 13px;
          color: #334155;
          margin-bottom: 10px;
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          align-items: center;
        }
        .sig-role { font-weight: 700; color:#0f172a; }
        .sig-name { font-weight: 600; }
        .sig-dot { color:#94a3b8; margin: 0 2px; }
        .sig-email { color:#64748b; }
        .sig-cpf { color:#64748b; }

        .sig-badge {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: #eafff3;
          border: 1px solid #86efac;
          color: #065f46;
          font-weight: 700;
          font-size: 13px;
          padding: 8px 12px;
          border-radius: 999px;
          margin: 4px 0 10px;
        }
        .sig-badge-dot {
          width: 10px;
          height: 10px;
          border-radius: 999px;
          background: #22c55e;
        }

        .sig-evidence-title {
          margin-top: 8px;
          font-size: 12px;
          letter-spacing: .08em;
          color: #64748b;
          font-weight: 800;
        }
        .sig-evidence {
          margin-top: 8px;
          font-size: 13px;
          color: #334155;
          display: grid;
          gap: 6px;
        }
        .sig-browser { word-break: break-word; }

        .sig-hash {
          margin-top: 12px;
          font-size: 12px;
          color: #475569;
          background: #f1f5f9;
          border: 1px solid #e2e8f0;
          padding: 8px 10px;
          border-radius: 999px;
          word-break: break-all;
        }
      </style>
    </head>
    <body>
      <div class="page">
        ${baseContent}
        ${signaturesHtml}
      </div>
    </body>
    </html>
  `;
}

async function renderPdfBufferFromHtml(html) {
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

async function storageDeleteIfExists(path) {
  if (!path) return;
  await supabase.storage.from(BUCKET).remove([path]).catch(() => null);
}

async function storageUpload(path, buffer) {
  const body = buffer instanceof Buffer ? new Uint8Array(buffer) : buffer;

  const { error } = await supabase.storage.from(BUCKET).upload(path, body, {
    contentType: "application/pdf",
    upsert: true,
  });

  if (error) throw error;
  return path;
}

/**
 * ✅ Gera PDF assinado com as assinaturas atuais e substitui o anterior.
 * ✅ SEMPRE retorna pdfPath
 * Retorna: { pdfPath, allSigned }
 */
async function regenerateSignedPdf(contractId) {
  return withContractLock(contractId, async () => {
    // 1) pega contrato e signers
    const contrato = await prisma.contract.findUnique({ where: { id: contractId } });
    if (!contrato) throw new Error("Contrato não encontrado");

    // ✅ ordem estável (não influencia duplicação, mas evita variação)
    const signers = await prisma.contractSigner.findMany({
      where: { contract_id: contractId },
      orderBy: [{ created_at: "asc" }],
    });

    const allSigned =
      signers.length > 0 &&
      signers.every((s) => s.status === "SIGNED" || !!s.signed_at);

    // 2) monta html final e gera pdf buffer
    const html = buildSignedHtml({ contrato, signers });
    const buffer = await renderPdfBufferFromHtml(html);

    // 3) ✅ path do PDF (recomendado: fixo pra sobrescrever sempre)
    const safe = safeFileName(contrato.title || "contrato");

    const newPath = USE_FIXED_PATH
      ? `${contractId}/signed.pdf` // ✅ path fixo
      : `${contractId}/${safe}-${Date.now()}.pdf`;

    const oldPath = contrato.pdfPath || null;

    // 4) upload novo e atualiza db
    await storageUpload(newPath, buffer);

    await prisma.contract.update({
      where: { id: contractId },
      data: {
        pdfPath: newPath,
        pdf_updated_at: new Date(),
        status: allSigned ? "SIGNED" : contrato.status,
      },
    });

    // 5) remove antigo (só faz sentido se NÃO estiver usando path fixo)
    if (!USE_FIXED_PATH) {
      await storageDeleteIfExists(oldPath);
    }

    return { allSigned, pdfPath: newPath };
  });
}

module.exports = { regenerateSignedPdf };
