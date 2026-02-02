const router = require("express").Router();
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const auth = require("../middlewares/auth.middleware");

const fs = require("fs");
const path = require("path");
const multer = require("multer");
const mammoth = require("mammoth");
const { spawn } = require("child_process");

// =========================
// Upload
// =========================
const uploadDir = path.join(process.cwd(), "tmp_uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const upload = multer({
  dest: uploadDir,
  limits: { fileSize: 15 * 1024 * 1024 },
});

function safeUnlink(filePath) {
  try {
    if (filePath && fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch {}
}

function safeRmdir(dirPath) {
  try {
    if (dirPath && fs.existsSync(dirPath)) {
      fs.rmSync(dirPath, { recursive: true, force: true });
    }
  } catch {}
}

// ======================================================
// ✅ helpers para renomear temp + validar PDF
// ======================================================
function ensureTempHasExt(filePath, ext) {
  try {
    if (!ext) return filePath;
    if (String(filePath).toLowerCase().endsWith(ext)) return filePath;

    const newPath = filePath + ext;
    fs.renameSync(filePath, newPath);
    return newPath;
  } catch {
    return filePath; // fallback: segue sem renomear
  }
}

function assertNonEmptyFile(p, label = "arquivo") {
  if (!fs.existsSync(p)) throw new Error(`${label}: arquivo não existe`);
  const st = fs.statSync(p);
  if (!st.size) throw new Error(`${label}: arquivo vazio (0 bytes)`);
  return st.size;
}

function assertPdfSignature(p) {
  const fd = fs.openSync(p, "r");
  const buf = Buffer.alloc(5);
  fs.readSync(fd, buf, 0, 5, 0);
  fs.closeSync(fd);
  const head = buf.toString("utf8");
  if (head !== "%PDF-") {
    throw new Error(
      "Arquivo não parece ser um PDF válido (assinatura %PDF- ausente)."
    );
  }
}

// ======================================================
// ✅ Poppler (pdftotext) helpers (PDF -> texto)
// ======================================================
function getPdftotextPath() {
  const base = process.env.POPPLER_BIN;
  if (base && base.toLowerCase().endsWith(".exe")) return base;
  return "pdftotext"; // se estiver no PATH
}

// ✅ atualizado: logs + timeout + erro mais explícito
function runPdfToText(pdfPath) {
  return new Promise((resolve, reject) => {
    const bin = getPdftotextPath();
    const args = ["-layout", "-enc", "UTF-8", pdfPath, "-"];

    console.log("🧾 PDFTOTEXT BIN:", bin);
    console.log("🧾 PDFTOTEXT ARGS:", args.join(" "));

    const p = spawn(bin, args, { windowsHide: true });

    const TIMEOUT_MS = 20000;
    const killTimer = setTimeout(() => {
      try {
        p.kill();
      } catch {}
      reject(new Error("pdftotext timeout"));
    }, TIMEOUT_MS);

    let stdout = "";
    let stderr = "";
    p.stdout.on("data", (d) => (stdout += d.toString("utf8")));
    p.stderr.on("data", (d) => (stderr += d.toString("utf8")));

    p.on("error", (err) => {
      clearTimeout(killTimer);
      reject(err);
    });

    p.on("close", (code) => {
      clearTimeout(killTimer);
      if (code !== 0) {
        return reject(
          new Error(stderr || `pdftotext falhou (code=${code})`)
        );
      }
      resolve(stdout);
    });
  });
}

async function extractPdfViaPopplerToHtml(pdfPath) {
  const raw = await runPdfToText(pdfPath);
  const plainText = normalizeSpaces(raw);

  console.log("🧾 PDFTOTEXT chars:", (plainText || "").length);

  // ✅ atualizado: limite mínimo menor (PDF curto)
  if (!plainText || plainText.length < 10) {
    return {
      html: "",
      plainText: "",
      meta: { pdf_strategy: "poppler_pdftotext", note: "empty_or_image_pdf" },
    };
  }

  return {
    html: "", // Gemini ou fallback <p>
    plainText,
    meta: { pdf_strategy: "poppler_pdftotext" },
  };
}

// =========================
// LibreOffice helpers (mantidos pra DOCX->PDF)
// =========================
function getSofficePath() {
  return (
    process.env.LIBREOFFICE_BIN ||
    "C:\\Program Files\\LibreOffice\\program\\soffice.exe"
  );
}

function toFileUrlWindows(p) {
  return "file:///" + String(p).replace(/\\/g, "/");
}

function runSofficeConvert(inputPath, outDir, toExt) {
  return new Promise((resolve, reject) => {
    const soffice = getSofficePath();

    if (!fs.existsSync(soffice)) {
      return reject(
        new Error(
          `LibreOffice não encontrado em: ${soffice}. Configure LIBREOFFICE_BIN corretamente.`
        )
      );
    }

    if (!fs.existsSync(inputPath)) {
      return reject(new Error(`Arquivo de entrada não existe: ${inputPath}`));
    }

    const profileDir = path.join(
      uploadDir,
      `lo_profile_${Date.now()}_${Math.random().toString(16).slice(2)}`
    );
    fs.mkdirSync(profileDir, { recursive: true });

    const args = [
      "--headless",
      "--nologo",
      "--nolockcheck",
      "--norestore",
      "--invisible",
      "--nodefault",
      "--nofirststartwizard",
      "--nocrashreport",
      `-env:UserInstallation=${toFileUrlWindows(profileDir)}`,
      "--convert-to",
      toExt,
      "--outdir",
      outDir,
      inputPath,
    ];

    const env = { ...process.env };
    delete env.PYTHONHOME;
    delete env.PYTHONPATH;
    delete env.PYTHONNOUSERSITE;
    delete env.PYTHONUTF8;

    console.log("🧾 LO BIN:", soffice);
    console.log("🧾 LO ARGS:", args.join(" "));

    const p = spawn(soffice, args, { windowsHide: true, env });

    const TIMEOUT_MS = 20000;
    const killTimer = setTimeout(() => {
      try {
        p.kill();
      } catch {}
    }, TIMEOUT_MS);

    let stdout = "";
    let stderr = "";
    p.stdout.on("data", (d) => (stdout += d.toString()));
    p.stderr.on("data", (d) => (stderr += d.toString()));

    p.on("error", (err) => {
      clearTimeout(killTimer);
      safeRmdir(profileDir);
      reject(err);
    });

    p.on("close", (code) => {
      clearTimeout(killTimer);
      safeRmdir(profileDir);
      resolve({ code, stdout, stderr });
    });
  });
}

function pickLatestByMtime(dirPath, ext) {
  const files = (fs.readdirSync(dirPath) || []).filter((x) =>
    String(x).toLowerCase().endsWith(ext)
  );
  if (!files.length) return null;

  files.sort((a, b) => {
    const pa = path.join(dirPath, a);
    const pb = path.join(dirPath, b);
    return fs.statSync(pb).mtimeMs - fs.statSync(pa).mtimeMs;
  });

  return path.join(dirPath, files[0]);
}

// =========================
// Normalizações e HTML wrapper (preview justificado)
// =========================
function normalizeSpaces(s = "") {
  return String(s || "")
    .replace(/\u00A0/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\r/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function htmlToPlainText(html = "") {
  return normalizeSpaces(
    String(html || "")
      .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, " ")
      .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, " ")
      .replace(/<\/(p|div|h1|h2|h3|h4|h5|h6|li|tr|table)>/gi, "\n")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<[^>]*>/g, " ")
  );
}

function wrapPreviewHtml(html) {
  const base = String(html || "").trim();
  const css = `
<style>
  .lexdoc {
    font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial;
    font-size: 14px;
    line-height: 1.55;
    color: #0f172a;
    text-align: justify;
  }
  .lexdoc p { margin: 0 0 10px; }
  .lexdoc h1, .lexdoc h2, .lexdoc h3 { margin: 14px 0 10px; font-weight: 700; text-align: left; }
  .lexdoc ul, .lexdoc ol { margin: 0 0 12px 20px; }
</style>
`.trim();

  const hasStyle = /<style[\s\S]*?>/i.test(base);
  const finalHtml = `
${hasStyle ? "" : css}
<div class="lexdoc">${base || ""}</div>
`.trim();

  return finalHtml;
}

function stripImagesAndBase64Server(html = "") {
  let out = String(html || "");
  out = out.replace(/<img[\s\S]*?>/gi, "");
  out = out.replace(/data:image\/[a-zA-Z]+;base64,[^"'\s>]+/gi, "");
  out = out.replace(/[A-Za-z0-9+/]{150,}={0,2}\s*"\s*\/?>/g, "");
  out = out.replace(/{{[^}]+}}[A-Za-z0-9+/]{50,}={0,2}\s*"\s*\/?>/g, "");
  return out.trim();
}

function toComparable(s = "") {
  return normalizeSpaces(
    String(s || "")
      .toLowerCase()
      .replace(/[^a-z0-9áéíóúàèìòùâêîôûãõç\s]/gi, " ")
      .replace(/\s+/g, " ")
  );
}

function removeDuplicateParagraphs(html) {
  const src = String(html || "");
  if (!src.trim()) return { html: "", removed: 0 };

  const paras = src.match(/<p[\s\S]*?<\/p>/gi) || [];
  if (!paras.length) return { html: src, removed: 0 };

  const seen = new Set();
  let removed = 0;

  const kept = [];
  for (const p of paras) {
    const t = toComparable(htmlToPlainText(p));
    if (!t) continue;
    if (seen.has(t)) {
      removed++;
      continue;
    }
    seen.add(t);
    kept.push(p);
  }

  if (kept.length && kept.length !== paras.length) {
    return { html: kept.join("\n"), removed };
  }

  return { html: src, removed: 0 };
}

// =========================
// Gemini (organização / limpeza / sem repetição)
// =========================
async function geminiOrganizeToHtml(plainText) {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
  if (!apiKey) throw new Error("GEMINI_API_KEY não configurada.");

  const prompt = `
Você é um ESPECIALISTA em contratos brasileiros e um “parser” de documentos (DOCX/PDF) para um editor rich text.
Seu trabalho é transformar o TEXTO BRUTO extraído de um documento em:

(1) HTML limpo e profissional (para editor Rich Text), e
(2) um JSON com os CAMPOS DINÂMICOS (placeholders) detectados e sugeridos.
 
⚠️ IMPORTANTE: você NÃO deve inventar cláusulas, nem criar conteúdo novo. Apenas organizar, limpar e marcar campos que já existem no texto.

========================================
OBJETIVOS
========================================

A) GERAR HTML PADRONIZADO (LexDraft-like)
- Estruturar em <div>, <h2>, <h3>, <p>, <hr />, <ol>, <ul>, <li>.
- Título principal centralizado (h2) com <strong>.
- Parágrafos com style="text-align: justify;" quando fizer sentido.
- Manter numeração (1, 1.1, 2, 2.1, I, II, etc) e listas quando apropriado.
- Marcar seções relevantes em negrito:
  exemplos: “CLÁUSULA”, “DO OBJETO”, “DAS PARTES”, “DO VALOR”, “PRAZO”, “VIGÊNCIA”, “RESCISÃO”, “FORO”, “MULTA”.
- Remover duplicações, cabeçalhos repetidos, rodapés, páginas, “assinatura digital”, números de página, “— continuação —”, etc.
- Ignorar referências a imagem/figura/assinatura escaneada.
- PROIBIDO usar <img>, SVG, base64, data-uri, links de imagens.
- Saída final do HTML deve ser consistente e “pronta para edição”.
- em hiptóse alguma adicione/coloque emojis
B) EXTRAIR CAMPOS DINÂMICOS (placeholders {{...}})
- Identificar informações variáveis típicas em contratos e substituir por placeholders no HTML.
- Usar placeholders no formato: {{snake_case}}
- Sempre que for um dado específico que muda (nome, CPF/CNPJ, endereço, valores, datas, prazos, cidade/UF, e-mail etc.), troque por placeholder.
- Quando houver duas partes (ex.: CONTRATANTE e CONTRATADA / LOCADOR e LOCATÁRIO), separar com prefixos:
  contratante_, contratado_, locador_, locatario_, comprador_, vendedor_, etc.
- Se houver representante legal, usar prefixo rep_:
  ex: contratante_rep_nome, contratante_rep_cpf, contratado_rep_cargo.
- Valores monetários: separar valor_num e valor_extenso quando aparecerem ambos.
  ex: {{valor_total}} e {{valor_total_extenso}}
- Datas: preferir {{data_assinatura}} ou {{data_inicio}} / {{data_fim}}.
- Prazos: {{prazo_dias}} / {{prazo_meses}} etc.
- Foro: {{foro_cidade_uf}}
- Multa: {{multa_percentual}}

C) PRODUZIR JSON DE SAÍDA (além do HTML)
Você deve retornar um JSON com esta estrutura EXATA:

{
  "html": "<div>...</div>",
  "variables": [
    {
      "key": "contratante_nome",
      "label": "Nome do contratante",
      "type": "text",
      "examples": ["João da Silva"],
      "confidence": 0.0,
      "source_snippet": "trecho curto do texto original"
    }
  ],
  "warnings": [
    "itens que você não conseguiu classificar bem",
    "campos duplicados detectados",
    "trechos com baixa confiança"
  ]
}

Regras do JSON:
- "html" deve conter APENAS HTML (sem markdown).
- "variables" deve ser única e sem repetição (não duplicar keys).
- "confidence" de 0 a 1 (quanto mais claro no texto, maior).
- "source_snippet" deve ser curto (máx. 160 caracteres).
- Se não achar variável, retorne [] e explique em warnings.

========================================
HEURÍSTICAS DE EXTRAÇÃO (para funcionar bem no Brasil)
========================================

1) PARTES
- Detectar blocos com “CONTRATANTE”, “CONTRATADA”, “LOCADOR(A)”, “LOCATÁRIO(A)”, “COMPRADOR(A)”, “VENDEDOR(A)”, “OUTORGANTE(A)”, “PROPIETÁRIA(A),  “OUTORGADO(A)”, “PROCURADOR(A)”, “FIADOR(A)”.
- Itens comuns:
  - Razão social / nome
  - CPF/CNPJ
  - Endereço completo
  - profissão
  - estado civil (casado, solteiro, divorciado)
  - Cidade/UF
  - E-mail e telefone (se aparecer)
  - Representante: nome, cargo, profissão, RG/CPF

  (campos que tem que virar dinamico se voce for alguma profissão ex: Advogado, Dentista, Analista, Policial, Empresário vira no caso {{profissão_parte}})
  - se voce ver que no texto já vem algo como " situado à Rua" o que vem a seguir é o endereço, voce ja colocar {{endereço}}
  - o titulo do documento nunca coloque "_" exemplo: contrato_de_locação.. coloque normal Contrato de locação
2) OBJETO / ESCOPO
- Se houver descrição específica (ex.: “criação de site...”), manter texto, mas se tiver detalhes variáveis (quantidade, endereço do imóvel, placa, etc) use placeholders.

3) VALORES E PAGAMENTO
- Detectar “R$”, “reais”, “(por extenso)”, “mensalidade”, “parcela”, “vencimento”, “forma de pagamento”.
- Extrair:
  {{valor_total}}, {{valor_total_extenso}}, {{valor_mensal}}, {{dia_vencimento}}, {{forma_pagamento}}, {{qtd_parcelas}}

4) PRAZOS / VIGÊNCIA
- Detectar “prazo de X dias/meses”, “início em”, “término em”, “vigência”.
- Extrair:
  {{prazo_dias}} / {{prazo_meses}}, {{data_inicio}}, {{data_fim}}, {{vigencia_meses}}

5) MULTA / JUROS
- Extrair percentuais e parâmetros:
  {{multa_percentual}}, {{juros_percentual_mes}} (se aparecer)

6) FORO / LOCAL / DATA
- Extrair:
  {{foro_cidade_uf}}, {{cidade_assinatura}}, {{data_assinatura}}

7

========================================
PADRÃO DE FORMATAÇÃO DO HTML (desejado)
========================================

- Um <h2> central com o nome do contrato (se existir no texto).
- Separadores com <hr /> e <p><br/></p> entre grandes seções (como nos templates).
- Seções numeradas ou “CLÁUSULA X” viram linhas com <p><strong>...</strong></p>.
- NÃO usar CSS complexo; apenas inline básico:
  - text-align: center / justify
- Pode usar <strong> dentro de <p> para destacar termos.
- Evitar spans e classes, EXCETO se for necessário para marcar variáveis (não é obrigatório).
  Preferência: <strong>{{variavel}}</strong> quando fizer sentido.

========================================
REGRAS CRÍTICAS
========================================
- NÃO repetir conteúdo.
- NÃO inventar.
- NÃO usar markdown.
- NÃO incluir <img>, SVG, base64/data-uri.
- Se houver assinaturas/imagens citadas, ignore.
- Se o texto estiver “quebrado” (linhas soltas), reconstituir parágrafos coerentes SEM mudar o significado.
- Se houver ambiguidade, mantenha o texto e coloque warning + confidence baixa.

========================================
ENTRADA
========================================
Texto (bruto extraído do PDF/DOCX):
"""${String(plainText || "").slice(0, 45000)}"""

========================================
SAÍDA
========================================
Retorne APENAS o JSON final (sem comentários, sem markdown).

Texto:
"""${String(plainText || "").slice(0, 45000)}"""
`.trim();

  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/` +
    `${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const body = {
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: { temperature: 0.2, topP: 0.9, maxOutputTokens: 8192 },
  };

  const resp = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await resp.json();
  if (!resp.ok) throw new Error(data?.error?.message || `Gemini error (${resp.status})`);

  const text =
    data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") || "";

  const cleaned = String(text || "")
    .trim()
    .replace(/^```html/i, "")
    .replace(/^```/i, "")
    .replace(/```$/i, "")
    .trim();

  return stripImagesAndBase64Server(cleaned);
}

// =========================
// Extratores principais
// =========================
async function extractDocxToHtml(docxPath) {
  const result = await mammoth.convertToHtml(
    { path: docxPath },
    {
      styleMap: [
        "p[style-name='Title'] => h1:fresh",
        "p[style-name='Heading 1'] => h2:fresh",
        "p[style-name='Heading 2'] => h3:fresh",
      ],
    }
  );

  let html = String(result?.value || "").trim();
  if (!html) return { html: "", plainText: "" };

  const dd = removeDuplicateParagraphs(html);
  html = dd.html;

  html = stripImagesAndBase64Server(html);

  const plainText = htmlToPlainText(html);
  return { html, plainText, removedParas: dd.removed };
}

// ======================================================
// ✅ Extractor unificado (TXT / DOCX / PDF)
// ======================================================
async function extractFromFile(file, opts = {}) {
  const ext = (path.extname(file.originalname || "") || "").toLowerCase();
  const filePath = file.path;

  // TXT
  if (ext === ".txt") {
    const raw = fs.readFileSync(filePath, "utf8");
    const plainText = normalizeSpaces(raw);
    return {
      mode: "text",
      text: plainText,
      html: "",
      content: plainText,
      plainText,
      meta: { engine: "txt" },
    };
  }

  // DOCX / DOC
  if (ext === ".docx" || ext === ".doc") {
    const { html, plainText, removedParas } = await extractDocxToHtml(filePath);
    const wrapped = wrapPreviewHtml(html);

    return {
      mode: "html",
      html: wrapped,
      text: plainText,
      content: wrapped,
      plainText,
      meta: {
        engine: "mammoth_docx",
        removed_duplicate_paras: removedParas || 0,
      },
    };
  }

  // PDF (Poppler -> Texto -> Gemini -> HTML)
  if (ext === ".pdf") {
    const pdfPath = ensureTempHasExt(filePath, ".pdf");
    assertNonEmptyFile(pdfPath, "PDF");
    assertPdfSignature(pdfPath);

    let base;
    try {
      base = await extractPdfViaPopplerToHtml(pdfPath);
    } catch (e) {
      return {
        mode: "text",
        text: "",
        html: "",
        content: "",
        plainText: "",
        meta: { engine: "pdf_poppler_error" },
        message:
          "Não consegui executar o pdftotext (Poppler). Instale o Poppler e configure POPPLER_BIN ou coloque pdftotext no PATH.",
        detail: e?.message,
      };
    }

    if (!base.plainText || base.plainText.length < 10) {
      return {
        mode: "text",
        text: "",
        html: "",
        content: "",
        plainText: "",
        meta: { engine: "pdf_poppler_empty", ...base.meta },
        message: "PDF parece escaneado (imagem). Para extrair texto, precisamos de OCR.",
      };
    }

    let html = "";
    let plainText = base.plainText;

    const forceAi = typeof opts.forceAi === "boolean" ? opts.forceAi : true;
    let aiUsed = false;

    if (forceAi && process.env.GEMINI_API_KEY) {
      try {
        const organizedHtml = await geminiOrganizeToHtml(plainText);
        if (organizedHtml && organizedHtml.trim().length > 20) {
          html = organizedHtml;
          plainText = htmlToPlainText(html);
          aiUsed = true;
        }
      } catch (e) {
        console.error("⚠️ Gemini organize failed:", e?.message);
      }
    }

    if (!html) {
      const esc = (s) =>
        String(s || "")
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;");
      html = plainText
        .split("\n\n")
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p) => `<p>${esc(p)}</p>`)
        .join("\n");
    }

    const wrapped = wrapPreviewHtml(html);

    return {
      mode: "html",
      html: wrapped,
      text: plainText,
      content: wrapped,
      plainText,
      meta: { engine: "pdf_poppler_gemini", ...base.meta, ai_used: aiUsed },
    };
  }

  return {
    mode: "text",
    text: "",
    html: "",
    content: "",
    plainText: "",
    meta: { engine: "unknown" },
  };
}

// =========================
// ✅ POST /user-templates/extract
// - CORRIGIDO: respeita out.message/detail/meta mesmo sem conteúdo
// =========================
router.post("/extract", auth, upload.single("file"), async (req, res) => {
  const file = req.file;
  if (!file) {
    return res.status(400).json({ message: "Envie um arquivo no campo 'file'." });
  }

  try {
    const forceAi = String(req.query.forceAi || "") === "1";
    const out = await extractFromFile(file, { forceAi });

    const hasAny =
      (out?.html && out.html.trim()) ||
      (out?.text && out.text.trim()) ||
      (out?.content && String(out.content).trim());

    if (!hasAny) {
      return res.status(200).json({
        mode: out?.mode || "text",
        text: out?.text || "",
        html: out?.html || "",
        content: out?.content || "",
        plainText: out?.plainText || "",
        meta: out?.meta || {},
        message:
          out?.message ||
          "Não consegui extrair conteúdo desse arquivo. Se for PDF escaneado (imagem), só com OCR.",
        detail: out?.detail,
      });
    }

    console.log("✅ /extract meta:", out?.meta);
    return res.json(out);
  } catch (err) {
    console.error("extract error:", err);
    return res.status(500).json({
      message: "Erro ao extrair conteúdo do arquivo.",
      detail: err?.message,
    });
  } finally {
    safeUnlink(file?.path);
    safeUnlink(file?.path + ".pdf");
    safeUnlink(file?.path + ".docx");
    safeUnlink(file?.path + ".doc");
  }
});

// =========================
// ✅ POST /user-templates/normalize-ai
// =========================
router.post("/normalize-ai", auth, async (req, res) => {
  try {
    const text = String(req.body?.text || "");
    if (!text.trim()) return res.status(400).json({ message: "Envie { text }." });

    if (!process.env.GEMINI_API_KEY) {
      return res.status(400).json({ message: "GEMINI_API_KEY não configurada." });
    }

    const html = await geminiOrganizeToHtml(text);
    const wrapped = wrapPreviewHtml(html);

    return res.json({
      mode: "html",
      html: wrapped,
      content: wrapped,
      plainText: htmlToPlainText(html),
      meta: { engine: "gemini_organize" },
    });
  } catch (err) {
    console.error("normalize-ai error:", err);
    return res.status(500).json({
      message: "Erro ao normalizar com IA.",
      detail: err?.message,
    });
  }
});

// =========================
// ✅ POST /user-templates/convert-pdf (DOCX → PDF) (mantido LO)
// =========================
router.post("/convert-pdf", auth, upload.single("file"), async (req, res) => {
  const file = req.file;
  if (!file) {
    return res.status(400).json({ message: "Envie um arquivo no campo 'file'." });
  }

  let outDir = "";
  let inputPath = file.path; // multer salva sem extensão
  try {
    const ext = (path.extname(file.originalname || "") || "").toLowerCase();
    if (ext !== ".docx" && ext !== ".doc") {
      return res
        .status(400)
        .json({ message: "Envie um arquivo .docx ou .doc para converter." });
    }

    const withExtPath = file.path + ext;
    try {
      fs.renameSync(file.path, withExtPath);
      inputPath = withExtPath;
    } catch (e) {
      inputPath = file.path;
    }

    outDir = path.join(uploadDir, "docx_to_pdf_" + Date.now());
    if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

    console.log("📄 convert-pdf input:", inputPath);
    console.log("📄 convert-pdf outDir:", outDir);

    const { code, stdout, stderr } = await runSofficeConvert(inputPath, outDir, "pdf");

    const pdfPath = pickLatestByMtime(outDir, ".pdf");
    console.log("📄 LO exit code:", code);
    if (stdout) console.log("📄 LO stdout:", stdout);
    if (stderr) console.log("📄 LO stderr:", stderr);

    if (code !== 0) throw new Error(stderr || "LibreOffice falhou.");
    if (!pdfPath) throw new Error("PDF não foi gerado.");

    const pdfBuf = fs.readFileSync(pdfPath);
    const pick = path.basename(pdfPath);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `inline; filename="${pick}"`);
    return res.send(pdfBuf);
  } catch (err) {
    console.error("convert-pdf error:", err);
    return res.status(500).json({
      message:
        "Erro ao converter DOCX → PDF. Verifique LIBREOFFICE_BIN e reinicie o backend após setx.",
      detail: err?.message,
      libreoffice_bin: getSofficePath(),
    });
  } finally {
    safeUnlink(inputPath);
    safeRmdir(outDir);
  }
});

// =========================
// CRUD: MEUS MODELOS
// =========================
router.get("/", auth, async (req, res) => {
  try {
    const userId = req.userId;
    const list = await prisma.userTemplate.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
    return res.json(list);
  } catch (err) {
    console.error("GET /user-templates error:", err);
    return res.status(500).json({ message: "Erro ao listar modelos." });
  }
});

router.get("/:id", auth, async (req, res) => {
  try {
    const userId = req.userId;
    const { id } = req.params;

    const tpl = await prisma.userTemplate.findFirst({ where: { id, userId } });
    if (!tpl) return res.status(404).json({ message: "Modelo não encontrado." });

    return res.json({
      id: tpl.id,
      userId: tpl.userId,
      title: tpl.title,
      content: tpl.content,
      required_fields: tpl.requiredFields || {},
      createdAt: tpl.createdAt,
      updatedAt: tpl.updatedAt,
    });
  } catch (err) {
    console.error("GET /user-templates/:id error:", err);
    return res.status(500).json({ message: "Erro ao buscar modelo." });
  }
});

router.post("/", auth, async (req, res) => {
  try {
    const userId = req.userId;
    const { title, content, required_fields } = req.body;

    if (!title?.trim()) return res.status(400).json({ message: "Informe um título." });
    if (!content?.trim()) return res.status(400).json({ message: "Conteúdo vazio." });

    const created = await prisma.userTemplate.create({
      data: {
        userId,
        title: title.trim(),
        content: String(content),
        requiredFields:
          required_fields && typeof required_fields === "object"
            ? required_fields
            : undefined,
      },
    });

    return res.json({
      id: created.id,
      userId: created.userId,
      title: created.title,
      content: created.content,
      required_fields: created.requiredFields || {},
      createdAt: created.createdAt,
      updatedAt: created.updatedAt,
    });
  } catch (err) {
    console.error("POST /user-templates error:", err);
    return res.status(500).json({ message: "Erro ao salvar modelo." });
  }
});

router.put("/:id", auth, async (req, res) => {
  try {
    const userId = req.userId;
    const { id } = req.params;
    const { title, content, required_fields } = req.body;

    const tpl = await prisma.userTemplate.findFirst({ where: { id, userId } });
    if (!tpl) return res.status(404).json({ message: "Modelo não encontrado." });

    const dataToUpdate = {};

    if (typeof title !== "undefined") {
      dataToUpdate.title = String(title || tpl.title || "Modelo Personalizado").trim();
    }

    if (typeof content !== "undefined") {
      dataToUpdate.content = String(content || "");
    }

    if (typeof required_fields !== "undefined") {
      dataToUpdate.requiredFields =
        required_fields && typeof required_fields === "object" ? required_fields : {};
    }

    const updated = await prisma.userTemplate.update({
      where: { id },
      data: dataToUpdate,
    });

    return res.json({
      id: updated.id,
      userId: updated.userId,
      title: updated.title,
      content: updated.content,
      required_fields: updated.requiredFields || {},
      createdAt: updated.createdAt,
      updatedAt: updated.updatedAt,
    });
  } catch (err) {
    console.error("PUT /user-templates/:id error:", err);
    return res.status(500).json({ message: "Erro ao atualizar modelo." });
  }
});

router.delete("/:id", auth, async (req, res) => {
  try {
    const userId = req.userId;
    const { id } = req.params;

    const tpl = await prisma.userTemplate.findFirst({ where: { id, userId } });
    if (!tpl) return res.status(404).json({ message: "Modelo não encontrado." });

    await prisma.userTemplate.delete({ where: { id } });
    return res.json({ ok: true });
  } catch (err) {
    console.error("DELETE /user-templates/:id error:", err);
    return res.status(500).json({ message: "Erro ao excluir modelo." });
  }
});

module.exports = router;
