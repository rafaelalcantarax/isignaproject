const { chromium } = require("playwright");

/**
 * Gera PDF a partir de HTML e retorna Buffer
 * ❌ Não salva em disco
 * ✅ Ideal para upload em storage (Supabase, S3, etc.)
 */
async function htmlToPdfBuffer({ html }) {
  const browser = await chromium.launch({
    headless: true,
  });

  const page = await browser.newPage();

  const fullHtml = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>
    * {
      box-sizing: border-box;
    }
    body {
      font-family: Arial, Helvetica, sans-serif;
      color: #111;
      margin: 0;
      padding: 0;
      background: #fff;
    }
  </style>
</head>
<body>
${html || ""}
</body>
</html>
`;

  await page.setContent(fullHtml, {
    waitUntil: "networkidle",
  });

  // ✅ gera PDF em memória
  const pdfBuffer = await page.pdf({
    format: "A4",
    printBackground: true,
    margin: {
      top: "20mm",
      bottom: "20mm",
      left: "15mm",
      right: "15mm",
    },
  });

  await browser.close();

  return pdfBuffer;
}

module.exports = {
  htmlToPdfBuffer,
};
