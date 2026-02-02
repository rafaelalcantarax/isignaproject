function escapeRegExp(str = "") {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function uniq(arr) {
  return [...new Set((arr || []).filter(Boolean))];
}

// Extrai e substitui padrões por placeholders {{...}}
function applyRegexDetectors(inputText = "") {
  let text = String(inputText || "");
  const found = [];

  // helper para substituir todos os matches por {{field}}
  function replaceAllMatches(re, field) {
    const matches = text.match(re) || [];
    if (!matches.length) return;

    // pega únicos (evita duplicar sugestão)
    const uniqueMatches = uniq(matches.map((m) => String(m).trim())).filter(Boolean);

    uniqueMatches.forEach((m) => {
      found.push({
        origem: "regex",
        valor_detectado: m,
        sugestao: `{{${field}}}`,
        field,
      });

      const safe = new RegExp(escapeRegExp(m), "g");
      text = text.replace(safe, `{{${field}}}`);
    });
  }

  // CPF
  replaceAllMatches(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, "cpf");

  // CEP
  replaceAllMatches(/\b\d{5}-?\d{3}\b/g, "cep");

  // EMAIL
  replaceAllMatches(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, "email");

  // TELEFONE (Brasil) (81) 98745-5055 | (81) 98745.5055 | 81987455055
  replaceAllMatches(/\(\d{2}\)\s?\d{4,5}[-.\s]?\d{4}\b/g, "telefone");
  replaceAllMatches(/\b\d{2}\s?\d{4,5}[-.\s]?\d{4}\b/g, "telefone");

  // Datas: 19/11/2025 ou 19-11-2025
  replaceAllMatches(/\b\d{1,2}[\/-]\d{1,2}[\/-]\d{2,4}\b/g, "data");

  // Datas por extenso: 19 de Novembro de 2025
  replaceAllMatches(
    /\b\d{1,2}\s+de\s+[A-Za-zÀ-ÿ]+\s+de\s+\d{4}\b/gi,
    "data_extenso"
  );

  // Cidade-UF (Joao Pessoa-PB | Recife-PE) — aceita acento
  replaceAllMatches(/\b[A-Za-zÀ-ÿ\s]{3,}-[A-Z]{2}\b/g, "cidade_uf");

  return { text, found };
}

module.exports = { applyRegexDetectors };
