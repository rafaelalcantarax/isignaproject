// src/components/importModal.utils.js

/**
 * Escape regex safely
 */
export function escapeRegExp(str = "") {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Normaliza texto para comparar/casar melhor (sem destruir o HTML final).
 * - remove NBSP
 * - colapsa espaços
 * - normaliza bullets
 */
export function normalizeComparableText(s = "") {
  return String(s || "")
    .replace(/\u00A0/g, " ")
    .replace(/[•·]/g, ".")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Troca "valor_detectado" por "sugestao" dentro de HTML,
 * mesmo que o trecho esteja "quebrado" por tags (<strong>, <span>, etc.)
 *
 * ⚠️ Mantido por compatibilidade (e útil em alguns casos),
 * mas NÃO é mais usado como estratégia principal no modo HTML,
 * porque pode tocar em atributos e causar replace dentro de base64.
 */
export function replaceInHtml(html, fromRaw, toRaw) {
  const from = String(fromRaw || "").trim();
  const to = String(toRaw || "").trim();
  if (!from || !to) return String(html || "");

  let out = String(html || "");
  if (!out) return out;

  // 1) replace direto
  if (out.includes(from)) return out.split(from).join(to);

  // 2) regex permissiva (permite tags no meio)
  const fromNorm = normalizeComparableText(from);
  if (!fromNorm) return out;

  const tokens = fromNorm.split(" ").filter(Boolean).map(escapeRegExp);
  if (!tokens.length) return out;

  const permissiveBetween = `[\\s\\u00A0]*(?:<[^>]+>[\\s\\u00A0]*)*`;
  const re = new RegExp(tokens.join(permissiveBetween), "g");

  if (re.test(out)) return out.replace(re, to);

  // 3) fallback seguro: não substitui para não quebrar html
  return out;
}

/**
 * Aplica sugestões no conteúdo (html ou text), sem destruir formatação.
 *
 * ✅ TEXT: replace global normal.
 * ✅ HTML: replace SOMENTE em nós de texto (Text Nodes),
 *          para NÃO mexer em atributos (ex.: src="data:image...base64,...").
 *
 * Observação:
 * - Isso resolve 99% do problema do replace entrar em base64 (porque base64 fica em atributo).
 * - Caso o trecho esteja "quebrado" por tags, essa abordagem não une nós.
 *   (Mas como você já está limpando <img> e base64 no ImportTemplateModal, fica seguro e estável.)
 */
export function applySuggestionsToString(content, suggestions = [], mode = "text") {
  const src = String(content || "");
  const list = Array.isArray(suggestions) ? suggestions : [];

  // ordena por maior -> menor para evitar substituições parciais
  const sorted = [...list].sort(
    (a, b) =>
      String(b?.valor_detectado || "").length - String(a?.valor_detectado || "").length
  );

  const applyReplacements = (text) => {
    let out = String(text || "");
    for (const s of sorted) {
      const from = String(s?.valor_detectado || "");
      const to = String(s?.sugestao || "");
      if (!from || !to) continue;

      // troca simples e previsível
      out = out.split(from).join(to);
    }
    return out;
  };

  // -------- TEXT --------
  if (mode !== "html") {
    // aqui pode ser split/join ou regex; split/join é mais simples e não explode com chars especiais
    return applyReplacements(src);
  }

  // -------- HTML (Text Nodes only) --------
  try {
    // precisa existir no browser (frontend)
    const parser = new DOMParser();
    const doc = parser.parseFromString(src, "text/html");

    // se não tiver body por algum motivo, cai pro src
    if (!doc?.body) return src;

    // TreeWalker só em nós de texto
    const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
    let node;

    while ((node = walker.nextNode())) {
      const original = node.nodeValue || "";
      if (!original) continue;

      const replaced = applyReplacements(original);
      if (replaced !== original) node.nodeValue = replaced;
    }

    return doc.body.innerHTML;
  } catch {
    // fallback: não substitui (evita reintroduzir o risco)
    return src;
  }
}
