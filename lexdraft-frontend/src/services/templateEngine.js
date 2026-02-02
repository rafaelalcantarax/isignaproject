export function applyIfBlocks(html, ctx = {}) {
  if (html == null) return "";

  let out = String(html);

  // Normaliza dialetos de colchetes para Mustache
  out = out.replace(/\[#if\s+([^\]\s]+)[^\]]*\]/gi, "{{#if $1}}");
  out = out.replace(/\[else\]/gi, "{{else}}");
  out = out.replace(/\[\/if[^\]]*\]/gi, "{{/if}}");

  // Tokens: {{#if chave}}, {{else}}, {{/if}} (tolerante a espaços)
  const tokenRe = /{{\s*(#if\s+[\w.]+|else|\/if)\s*}}/gi;

  // Cada container TEM sempre "parts"
  const root = { type: "root", parts: [] };
  const stack = [{ container: root, mode: "if" }];

  let lastIndex = 0;
  let match;

  const pushPart = (part) => {
    const top = stack[stack.length - 1];
    // Se container for IF, guardamos por "mode" em parts
    top.container.parts.push({ ...part, mode: top.mode });
  };

  const pushText = (text) => {
    if (!text) return;
    pushPart({ type: "text", value: text });
  };

  const openIf = (key) => {
    const node = { type: "if", key, parts: [] };
    // adiciona o nó IF como parte do container atual
    pushPart({ type: "ifnode", node });
    // empilha o container do IF
    stack.push({ container: node, mode: "if" });
  };

  const setElse = () => {
    const top = stack[stack.length - 1];
    if (top?.container?.type === "if") top.mode = "else";
  };

  const closeIf = () => {
    const top = stack[stack.length - 1];
    if (top?.container?.type === "if") stack.pop();
  };

  while ((match = tokenRe.exec(out)) !== null) {
    const token = match[1];
    const start = match.index;
    const end = tokenRe.lastIndex;

    pushText(out.slice(lastIndex, start));
    lastIndex = end;

    if (/^#if\s+/i.test(token)) {
      const key = token.replace(/^#if\s+/i, "").trim();
      openIf(key);
      continue;
    }
    if (/^else$/i.test(token)) {
      setElse();
      continue;
    }
    if (/^\/if$/i.test(token)) {
      closeIf();
      continue;
    }
  }

  pushText(out.slice(lastIndex));

  // Renderiza recursivo
  const isTruthy = (v) => {
    if (v === true) return true;
    if (v === false || v == null) return false;
    if (typeof v === "string") return v.trim().length > 0;
    return !!v;
  };

  const renderParts = (parts) => {
    let res = "";
    for (const p of parts) {
      if (p.type === "text") {
        res += p.value;
        continue;
      }
      if (p.type === "ifnode") {
        const node = p.node;
        const cond = isTruthy(ctx?.[node.key]);

        const ifParts = node.parts.filter((x) => x.mode === "if");
        const elseParts = node.parts.filter((x) => x.mode === "else");

        res += cond ? renderParts(ifParts) : renderParts(elseParts);
        continue;
      }
    }
    return res;
  };

  return renderParts(root.parts);
}
