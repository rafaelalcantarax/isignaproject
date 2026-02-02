function htmlToPlainText(html = "") {
  // backend não tem DOMParser, então simples:
  return String(html || "")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<[^>]*>/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

function escapeRegExp(str = "") {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function applySuggestionsToText(originalText, suggestions = []) {
  let out = String(originalText || "");

  (suggestions || []).forEach((s) => {
    const from = String(s?.valor_detectado || "").trim();
    const to = String(s?.sugestao || "").trim();
    if (!from || !to) return;

    const re = new RegExp(escapeRegExp(from), "g");
    out = out.replace(re, to);
  });

  return out;
}

module.exports = { htmlToPlainText, applySuggestionsToText };
