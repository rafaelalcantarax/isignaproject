// src/routes/aiFieldDetect.routes.js
const express = require("express");
const router = express.Router();
const { GoogleGenerativeAI } = require("@google/generative-ai");

// =========================
// Helpers
// =========================
function safeJsonParse(maybeText) {
  if (!maybeText) return null;
  const s = String(maybeText).trim();

  try {
    return JSON.parse(s);
  } catch {}

  const start = s.indexOf("{");
  const end = s.lastIndexOf("}");
  if (start >= 0 && end > start) {
    const chunk = s.slice(start, end + 1);
    try {
      return JSON.parse(chunk);
    } catch {}
  }
  return null;
}

function normStr(v) {
  return String(v || "").trim();
}

function escapeRegExp(str = "") {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function uniqByKey(items) {
  const seen = new Set();
  const out = [];
  for (const it of items || []) {
    const vd = normStr(it?.valor_detectado);
    const sg = normStr(it?.sugestao);
    const k = `${vd}||${sg}`;
    if (!vd || !sg) continue;
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(it);
  }
  return out;
}

function applySuggestionsToText(text, suggestions = []) {
  let out = String(text || "");
  const sorted = [...suggestions].sort(
    (a, b) => String(b.valor_detectado || "").length - String(a.valor_detectado || "").length
  );

  sorted.forEach((s) => {
    const from = String(s?.valor_detectado || "").trim();
    const to = String(s?.sugestao || "").trim();
    if (!from || !to) return;
    const re = new RegExp(escapeRegExp(from), "g");
    out = out.replace(re, to);
  });

  return out;
}

// aceita sugestao em {{campo}} e também em [campo], normalizando pra {{campo}}
function normalizeSuggestionKey(s = "") {
  const v = normStr(s);

  // [campo] -> {{campo}}
  const m1 = v.match(/^\[([a-zA-Z0-9_]+)\]$/);
  if (m1) return `{{${m1[1]}}}`;

  // {{campo}} (com espaços) -> {{campo}}
  const m2 = v.match(/^\{\{\s*([a-zA-Z0-9_]+)\s*\}\}$/);
  if (m2) return `{{${m2[1]}}}`;

  return v;
}

// =========================
// Allowlist: schema fixo
// =========================
const ALLOWED_KEYS = [
  // Outorgante
  "{{outorgante_nome}}",
  "{{outorgante_rg}}", // pode ser identidade militar
  "{{outorgante_cpf}}",
  "{{outorgante_endereco_completo}}",
  "{{outorgante_cep}}",

  // extras (que você disse que faltou pegar)
  "{{outorgante_nacionalidade}}",
  "{{outorgante_estado_civil}}",
  "{{outorgante_profissao}}",

  // Procurador
  "{{procurador_nome}}",
  "{{procurador_oab}}",
  "{{procurador_endereco_completo}}",
  "{{procurador_cep}}",
  "{{procurador_email}}",
  "{{procurador_telefone}}",

  // Imóvel
  "{{imovel_endereco_completo}}",
  "{{imovel_municipio}}",
  "{{imovel_uf}}",

  // assinatura (cidade/data)
  "{{cidade_assinatura}}",
  "{{data_assinatura}}",
];

const ALLOWED_SET = new Set(ALLOWED_KEYS);

function clampSuggestion(item) {
  const sugestao = normalizeSuggestionKey(item?.sugestao);
  if (!ALLOWED_SET.has(sugestao)) return null;

  return {
    label: String(item?.label || "").slice(0, 120),
    sugestao,
    valor_detectado: String(item?.valor_detectado || "").slice(0, 400).trim(),
    confidence: Number.isFinite(Number(item?.confidence)) ? Number(item.confidence) : null,
    source: String(item?.source || "").trim(),
  };
}

// =========================
// Regex básicos (genéricos)
// =========================
function regexBasics(text = "") {
  const t = String(text || "");
  const out = [];

  // email
  const emails = t.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || [];
  emails.forEach((v) =>
    out.push({
      label: "E-mail",
      sugestao: "{{procurador_email}}",
      valor_detectado: v,
      confidence: 0.98,
      source: "regex",
    })
  );

  // CPF (com/sem máscara)
  const cpfs = t.match(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g) || [];
  cpfs.forEach((v) =>
    out.push({
      label: "CPF",
      sugestao: "{{outorgante_cpf}}",
      valor_detectado: v,
      confidence: 0.98,
      source: "regex",
    })
  );

  // CEP
  const ceps = t.match(/\b\d{5}-?\d{3}\b/g) || [];
  ceps.forEach((v) =>
    out.push({
      label: "CEP",
      sugestao: "{{outorgante_cep}}",
      valor_detectado: v,
      confidence: 0.97,
      source: "regex",
    })
  );

  // telefone BR
  const phones =
    t.match(/\b(?:\+?55\s*)?(?:\(?\d{2}\)?\s*)?(?:9?\d{4})[-.\s]?\d{4}\b/g) || [];
  phones.forEach((v) => {
    const vv = v.trim();
    if (vv.length < 8) return;
    out.push({
      label: "Telefone",
      sugestao: "{{procurador_telefone}}",
      valor_detectado: vv,
      confidence: 0.9,
      source: "regex",
    });
  });

  // OAB
  const oabs =
    t.match(/\bOAB\s*\/?\s*[A-Z]{2}\s*(?:sob\s*o\s*n[ºo]\s*)?\d[\d.\-]{2,}\b/gi) || [];
  oabs.forEach((v) =>
    out.push({
      label: "OAB",
      sugestao: "{{procurador_oab}}",
      valor_detectado: v,
      confidence: 0.92,
      source: "regex",
    })
  );

  return uniqByKey(out);
}

// =========================
// Extração por CONTEXTO (Procuração)
// =========================
function extractBetween(text, startRe, endRe, maxLen = 500) {
  const t = String(text || "");
  const start = t.search(startRe);
  if (start < 0) return "";

  const afterStart = t.slice(start);
  const mStart = afterStart.match(startRe);
  if (!mStart) return "";

  const fromIdx = start + mStart.index + mStart[0].length;
  const rest = t.slice(fromIdx);

  const endMatch = rest.search(endRe);
  const chunk = endMatch >= 0 ? rest.slice(0, endMatch) : rest.slice(0, maxLen);

  return chunk.replace(/\s+/g, " ").trim();
}

function firstMatch(text, re) {
  const m = String(text || "").match(re);
  return m ? String(m[0]).trim() : "";
}

function detectProcuracaoContext(text = "") {
  const t = String(text || "");
  const out = [];

  // OUTORGANTE NOME: geralmente começo do documento: "NOME, Brasileiro..."
  const outorganteNome = (() => {
    // tenta "NOME, Brasileiro"
    const a = firstMatch(
      t,
      /(^|\n)\s*([A-ZÀ-Ÿ][A-ZÀ-Ÿ\s.'-]{6,}?),\s*(Brasileiro|Brasileira)\b/m
    );
    if (a) {
      const m = a.match(/([A-ZÀ-Ÿ][A-ZÀ-Ÿ\s.'-]{6,}?),\s*(Brasileiro|Brasileira)\b/);
      return m ? m[1].trim() : "";
    }
    // fallback: primeira linha caps
    const b = firstMatch(t, /(^|\n)\s*([A-ZÀ-Ÿ][A-ZÀ-Ÿ\s.'-]{8,})\s*(,|\n)/m);
    if (b) {
      const m = b.match(/([A-ZÀ-Ÿ][A-ZÀ-Ÿ\s.'-]{8,})/);
      return m ? m[1].trim() : "";
    }
    return "";
  })();

  if (outorganteNome) {
    out.push({
      label: "Outorgante - Nome",
      sugestao: "{{outorgante_nome}}",
      valor_detectado: outorganteNome,
      confidence: 0.92,
      source: "context",
    });
  }

  // OUTORGANTE atributos logo após o nome:
  // "NOME, Brasileiro, divorciado, Funcionário Público,"
  // (não depende do nome estar detectado)
  const attrs = t.match(
    /(^|\n)\s*[A-ZÀ-Ÿ][A-ZÀ-Ÿ\s.'-]{6,}?,\s*([^,\n]{3,60}),\s*([^,\n]{3,60}),\s*([^,\n]{3,80})/m
  );
  if (attrs) {
    const nacionalidade = (attrs[2] || "").trim();
    const estadoCivil = (attrs[3] || "").trim();
    const profissao = (attrs[4] || "").trim();

    if (nacionalidade) {
      out.push({
        label: "Outorgante - Nacionalidade",
        sugestao: "{{outorgante_nacionalidade}}",
        valor_detectado: nacionalidade,
        confidence: 0.85,
        source: "context",
      });
    }
    if (estadoCivil) {
      out.push({
        label: "Outorgante - Estado civil",
        sugestao: "{{outorgante_estado_civil}}",
        valor_detectado: estadoCivil,
        confidence: 0.82,
        source: "context",
      });
    }
    if (profissao) {
      out.push({
        label: "Outorgante - Profissão",
        sugestao: "{{outorgante_profissao}}",
        valor_detectado: profissao,
        confidence: 0.82,
        source: "context",
      });
    }
  }

  // OUTORGANTE RG/Identidade Militar: "Identidade Militar no 22674 PMPB"
  const rg = firstMatch(t, /\bIdentidade\s+Militar\s+no\s+([0-9A-Z.\- ]{4,})/i);
  if (rg) {
    const v = rg.replace(/\s+/g, " ").trim();
    out.push({
      label: "Outorgante - RG / Identidade Militar",
      sugestao: "{{outorgante_rg}}",
      valor_detectado: v,
      confidence: 0.88,
      source: "context",
    });
  }

  // OUTORGANTE ENDEREÇO COMPLETO: "residente e domiciliado na ...., CEP: 58000000"
  const outEnd = extractBetween(
    t,
    /\bresidente\s+e\s+domiciliado\s+na\s+/i,
    /\bCEP\b\s*[:\-]?\s*\d{5}-?\d{3}\b/i,
    600
  );
  if (outEnd) {
    out.push({
      label: "Outorgante - Endereço completo",
      sugestao: "{{outorgante_endereco_completo}}",
      valor_detectado: outEnd,
      confidence: 0.86,
      source: "context",
    });
  }

  // OUTORGANTE CEP (o primeiro CEP perto desse bloco normalmente é do outorgante)
  const outCep = (() => {
    const bloco = extractBetween(t, /\bresidente\s+e\s+domiciliado\s+na\s+/i, /\bpor\s+este\b/i, 800);
    const c = firstMatch(bloco, /\b\d{5}-?\d{3}\b/);
    return c;
  })();
  if (outCep) {
    out.push({
      label: "Outorgante - CEP",
      sugestao: "{{outorgante_cep}}",
      valor_detectado: outCep,
      confidence: 0.96,
      source: "context",
    });
  }

  // PROCURADOR NOME: "nomeia e constitui seu procurador NOME, Brasileiro..."
  const procNome = (() => {
    const m = t.match(
      /\bnomeia\s+e\s+constitui\s+seu\s+procurador\s+([A-ZÀ-Ÿ][A-ZÀ-Ÿ\s.'-]{6,}?)(,|\bBrasileiro\b|\bBrasileira\b)/i
    );
    if (m && m[1]) return m[1].trim();

    const m2 = t.match(/\bseu\s+procurador\s+([A-ZÀ-Ÿ][A-ZÀ-Ÿ\s.'-]{6,}?),/i);
    return m2 && m2[1] ? m2[1].trim() : "";
  })();

  if (procNome) {
    out.push({
      label: "Procurador - Nome",
      sugestao: "{{procurador_nome}}",
      valor_detectado: procNome,
      confidence: 0.9,
      source: "context",
    });
  }

  // PROCURADOR ENDEREÇO COMPLETO: "com endereço físico à ... , CEP: 50.711-120"
  const procEnd = extractBetween(
    t,
    /\bcom\s+endere[cç]o\s+f[ií]sico\s+[àa]\s+/i,
    /\bCEP\b\s*[:\-]?\s*\d{5}-?\d{3}\b/i,
    600
  );
  if (procEnd) {
    out.push({
      label: "Procurador - Endereço completo",
      sugestao: "{{procurador_endereco_completo}}",
      valor_detectado: procEnd,
      confidence: 0.86,
      source: "context",
    });
  }

  // PROCURADOR CEP (CEP perto do endereço do procurador)
  const procCep = (() => {
    const bloco = extractBetween(
      t,
      /\bcom\s+endere[cç]o\s+f[ií]sico\s+[àa]\s+/i,
      /\bendere[cç]o\s+eletr[oô]nico\b/i,
      800
    );
    const c = firstMatch(bloco, /\b\d{5}-?\d{3}\b/);
    return c;
  })();
  if (procCep) {
    out.push({
      label: "Procurador - CEP",
      sugestao: "{{procurador_cep}}",
      valor_detectado: procCep,
      confidence: 0.96,
      source: "context",
    });
  }

  // IMÓVEL ENDEREÇO COMPLETO: "imóvel residencial situado à ... , na Serventia..."
  const imEnd = extractBetween(
    t,
    /\bim[oó]vel\s+residencial\s+situado\s+[àa]\s+/i,
    /\bna\s+Serventia\b|\bna\s+serventia\b|\bna\s+Serventia\s+Registral\b|\bna\s+Serventia\s+Registral\b/i,
    900
  );
  if (imEnd) {
    out.push({
      label: "Imóvel - Endereço completo",
      sugestao: "{{imovel_endereco_completo}}",
      valor_detectado: imEnd,
      confidence: 0.86,
      source: "context",
    });
  }

  // IMÓVEL MUNICÍPIO / UF: "Município de ABREU E Lima/PE"
  const mun = (() => {
    const m = t.match(/\bMunic[ií]pio\s+de\s+([A-ZÀ-Ÿ][A-ZÀ-Ÿ\s.'-]{2,})(\/[A-Z]{2})?\b/);
    if (!m) return { municipio: "", uf: "" };
    const municipio = (m[1] || "").replace(/\s+/g, " ").trim();
    const uf = (m[2] || "").replace("/", "").trim();
    return { municipio, uf };
  })();

  if (mun.municipio) {
    out.push({
      label: "Imóvel - Município",
      sugestao: "{{imovel_municipio}}",
      valor_detectado: mun.municipio,
      confidence: 0.85,
      source: "context",
    });
  }
  if (mun.uf) {
    out.push({
      label: "Imóvel - UF",
      sugestao: "{{imovel_uf}}",
      valor_detectado: mun.uf,
      confidence: 0.9,
      source: "context",
    });
  }

  // CPF: reforço se tiver “CPF sob o número ...”
  const cpfTrecho = firstMatch(
    t,
    /\bCPF\s+(?:sob\s+o\s+n[uú]mero|n[ºo]\s*)\s*[\d.\-]{11,}\b/i
  );
  if (cpfTrecho) {
    const num = firstMatch(cpfTrecho, /\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/);
    if (num) {
      out.push({
        label: "Outorgante - CPF",
        sugestao: "{{outorgante_cpf}}",
        valor_detectado: num,
        confidence: 0.98,
        source: "context",
      });
    }
  }

  // CIDADE/DATA assinatura: "Joao Pessoa-PB, 19 de Novembro de 2025."
  const assinatura = t.match(
    /\b([A-ZÀ-Ÿ][A-Za-zÀ-ÿ\s.'-]+?-[A-Z]{2})\s*,\s*(\d{1,2}\s+de\s+[A-Za-zÀ-ÿ]+\s+de\s+\d{4})\b/
  );
  if (assinatura) {
    out.push({
      label: "Cidade da assinatura",
      sugestao: "{{cidade_assinatura}}",
      valor_detectado: assinatura[1].trim(),
      confidence: 0.88,
      source: "context",
    });

    out.push({
      label: "Data da assinatura",
      sugestao: "{{data_assinatura}}",
      valor_detectado: assinatura[2].trim(),
      confidence: 0.88,
      source: "context",
    });
  }

  return uniqByKey(out);
}

// =========================
// Validator final: garante que não sobrou literal de cpf/cep/email/tel/oab
// (mas sempre mapeando pro schema fixo)
// =========================
function validateLeftovers(originalText = "", suggestions = []) {
  const replaced = applySuggestionsToText(originalText, suggestions);
  const more = regexBasics(replaced).map((s) => ({
    ...s,
    confidence: Math.max(0.8, s.confidence || 0.8),
    source: "validator",
  }));
  const trulyLeft = more.filter((s) => replaced.includes(s.valor_detectado));
  return uniqByKey([...suggestions, ...trulyLeft]);
}

// =========================
// Gemini call com retry simples (429)
// =========================
async function generateWithRetry(model, prompt, maxTries = 2) {
  let lastErr = null;
  for (let i = 0; i < maxTries; i++) {
    try {
      return await model.generateContent(prompt);
    } catch (e) {
      lastErr = e;
      const status = e?.status || e?.response?.status;
      const retryDelaySec =
        Number(
          String(
            e?.errorDetails?.find?.((d) => d["@type"]?.includes("RetryInfo"))?.retryDelay || ""
          ).replace("s", "")
        ) || 0;

      if (status === 429) {
        const waitMs = Math.max(1500, Math.min(15000, retryDelaySec * 1000 || 2500));
        await new Promise((r) => setTimeout(r, waitMs));
        continue;
      }
      break;
    }
  }
  throw lastErr;
}

// =========================
// Route
// =========================
router.post("/detect-fields", async (req, res) => {
  try {
    const { text, maxItems = 60 } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ message: "GEMINI_API_KEY não configurada no .env" });
    }

    const cleanText = String(text || "").trim();
    if (!cleanText || cleanText.length < 80) {
      return res.status(400).json({
        message: "Envie um texto maior (mínimo ~80 caracteres) para detectar campos.",
      });
    }

    // 1) Context-first (procuração) + regexBasics
    const ctxFields = detectProcuracaoContext(cleanText);
    const basic = regexBasics(cleanText);

    // Merge inicial e clamp no schema
    let merged = uniqByKey([...ctxFields, ...basic])
      .map(clampSuggestion)
      .filter(Boolean);

    // 2) Descobre quais chaves faltam (pra IA completar)
    const present = new Set(merged.map((x) => x.sugestao));
    const missing = ALLOWED_KEYS.filter((k) => !present.has(k));

    // 3) IA só se estiver faltando algo importante
    let aiFields = [];
    if (missing.length > 0) {
      const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
      const modelName = process.env.GEMINI_MODEL || "gemini-2.0-flash";
      const model = genAI.getGenerativeModel({ model: modelName });

      const prompt = `
Você é um assistente especialista em contratos brasileiros.
Extraia valores específicos do texto e retorne APENAS JSON.

IMPORTANTE:
- Você SÓ pode usar estas chaves (NENHUMA outra):
${ALLOWED_KEYS.map((k) => `- ${k}`).join("\n")}

REGRAS:
- NUNCA quebre endereço em vários campos. Endereço SEMPRE vai para:
  - {{outorgante_endereco_completo}}
  - {{procurador_endereco_completo}}
  - {{imovel_endereco_completo}}
- Também NÃO quebre nacionalidade/estado civil/profissão em subcampos; use exatamente:
  - {{outorgante_nacionalidade}}
  - {{outorgante_estado_civil}}
  - {{outorgante_profissao}}
- Para cidade/data da assinatura use:
  - {{cidade_assinatura}}
  - {{data_assinatura}}
- "valor_detectado" deve ser EXATAMENTE um trecho do texto.
- Não repita valores.
- Se não achar um campo, simplesmente não retorne ele.
- Máximo ${Math.min(30, Number(maxItems) || 60)} itens.

Campos que estão faltando (priorize estes):
${missing.map((k) => `- ${k}`).join("\n")}

Formato:
{
  "campos_detectados": [
    {
      "label": "Outorgante - Nome",
      "sugestao": "{{outorgante_nome}}",
      "valor_detectado": "EDNALDO JOSÉ BEZERRA",
      "confidence": 0.92
    }
  ]
}

Texto:
"""${cleanText.slice(0, 45000)}"""
`.trim();

      const result = await generateWithRetry(model, prompt, 2);
      const raw = result?.response?.text?.() || "";
      const json = safeJsonParse(raw);

      if (json && Array.isArray(json.campos_detectados)) {
        aiFields = json.campos_detectados
          .map((x) => ({
            label: String(x?.label || "").slice(0, 120),
            sugestao: normalizeSuggestionKey(String(x?.sugestao || "").slice(0, 80).trim()),
            valor_detectado: String(x?.valor_detectado || "").slice(0, 400).trim(),
            confidence: Number.isFinite(Number(x?.confidence)) ? Number(x.confidence) : 0.6,
            source: "ai",
          }))
          .map(clampSuggestion)
          .filter(Boolean);
      }
    }

    merged = uniqByKey([...merged, ...aiFields]);

    // 4) validator (pega cpf/cep/email/tel/oab que sobraram)
    merged = validateLeftovers(cleanText, merged)
      .map(clampSuggestion)
      .filter(Boolean);

    // 5) cap final
    merged = merged.slice(0, Math.min(100, Number(maxItems) || 60));

    return res.json({
      campos_detectados: merged,
      meta: {
        context: ctxFields.length,
        regex: basic.length,
        ai: aiFields.length,
        total: merged.length,
        missing_before_ai: missing.length,
      },
    });
  } catch (err) {
    console.error("❌ Erro detect-fields:", err);
    const status = err?.status || err?.response?.status;
    if (status === 429) {
      return res.status(429).json({
        message:
          "Quota/limite da Gemini API atingido (429). Verifique billing/limites e tente novamente em instantes.",
      });
    }
    return res.status(500).json({ message: "Erro interno ao detectar campos." });
  }
});

module.exports = router;
