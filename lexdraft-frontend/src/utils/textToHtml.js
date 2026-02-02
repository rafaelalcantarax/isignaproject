// src/utils/textToHtml.js
export function escapeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

/**
 * Converte texto colado em HTML simples e seguro:
 * - Escapa tags (evita scripts)
 * - Preserva parágrafos (quebra dupla de linha)
 * - Preserva quebras de linha dentro do parágrafo (br)
 */
export function textToHtml(rawText = "") {
  const text = String(rawText || "").replace(/\r\n/g, "\n").trim();
  if (!text) return "";

  const escaped = escapeHtml(text);

  const paragraphs = escaped
    .split(/\n{2,}/g)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${p.replaceAll("\n", "<br/>")}</p>`);

  // Um "wrapper" leve ajuda a manter layout consistente no preview/PDF
  return `
<div class="imported-contract">
  ${paragraphs.join("\n")}
</div>
`.trim();
}
