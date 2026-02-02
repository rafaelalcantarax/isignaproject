const PDFDocument = require("pdfkit");
const crypto = require("crypto");
const puppeteer = require("puppeteer");

// ✅ MANTÉM O SEU (PDF + manifesto de assinatura)
exports.generateSignedPdf = (contract, audit) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const buffers = [];
      doc.on("data", buffers.push.bind(buffers));
      doc.on("end", () => {
        const pdfBuffer = Buffer.concat(buffers);
        const hash = crypto.createHash("sha256").update(pdfBuffer).digest("hex");
        resolve({ buffer: pdfBuffer, hash });
      });

      doc
        .font("Times-Roman")
        .fontSize(12)
        .text(contract.content.replace(/<[^>]+>/g, "\n"), { align: "justify" });

      doc.addPage();
      doc.rect(0, 0, 612, 80).fill("#1e293b");
      doc.fillColor("white").fontSize(20).text("MANIFESTO DE ASSINATURA", 0, 30, {
        align: "center",
      });

      doc.moveDown(3);
      doc.fillColor("black").fontSize(10);
      doc.font("Helvetica-Bold").text("DADOS DO ASSINANTE", { underline: true });
      doc.moveDown(0.5);
      doc.font("Helvetica").text(`Nome: ${contract.signerName}`);
      doc.text(`Email: ${contract.signerEmail} (Validado)`);
      doc.text(`Telefone: ${contract.signerPhone} (Validado)`);

      doc.moveDown(2);
      doc.font("Helvetica-Bold").text("AUDITORIA TÉCNICA", { underline: true });
      doc.moveDown(0.5);
      doc.font("Helvetica").text(`Data/Hora (UTC): ${audit.signedAt.toISOString()}`);
      doc.text(`Endereço IP: ${audit.ip}`);
      doc.text(`Navegador: ${audit.userAgent}`);

      doc.end();
    } catch (e) {
      reject(e);
    }
  });
};

// ✅ NOVO: HTML -> PDF (pra preview FINAL igual ao editor)
exports.htmlToPdfBuffer = async (html) => {
  const browser = await puppeteer.launch({
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const page = await browser.newPage();

    // garante fundo branco e tamanho A4
    const fullHtml = `
      <html>
        <head>
          <meta charset="utf-8" />
          <style>
            body { margin: 0; padding: 0; background: white; }
            /* se você usa classes tipo .lexdraft-doc, pode manter */
          </style>
        </head>
        <body>${html || ""}</body>
      </html>
    `;

    await page.setContent(fullHtml, { waitUntil: "networkidle0" });

    const pdf = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: { top: "12mm", right: "12mm", bottom: "12mm", left: "12mm" },
    });

    return pdf; // Buffer
  } finally {
    await browser.close();
  }
};
