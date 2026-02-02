// src/routes/import.routes.js
const express = require("express");
const multer = require("multer");
const mammoth = require("mammoth");
const pdfParse = require("pdf-parse");

const router = express.Router();

// memória (não salva em disco)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 12 * 1024 * 1024 }, // 12MB
});

function getExt(name = "") {
  const i = name.lastIndexOf(".");
  return i >= 0 ? name.slice(i + 1).toLowerCase() : "";
}

router.post("/document", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "Envie um arquivo." });

    const filename = req.file.originalname || "arquivo";
    const ext = getExt(filename);

    let text = "";

    if (ext === "docx") {
      const result = await mammoth.extractRawText({ buffer: req.file.buffer });
      text = (result?.value || "").trim();
    } else if (ext === "pdf") {
      const data = await pdfParse(req.file.buffer);
      text = (data?.text || "").trim();
    } else if (ext === "txt") {
      text = req.file.buffer.toString("utf-8").trim();
    } else {
      return res.status(400).json({
        message: "Formato não suportado. Use PDF, DOCX ou TXT.",
      });
    }

    if (!text) {
      return res.status(422).json({
        message:
          "Não consegui extrair texto desse arquivo. Se for PDF escaneado (imagem), precisa de OCR (fase 2).",
      });
    }

    return res.json({ ok: true, filename, ext, text });
  } catch (err) {
    console.error("❌ Erro import/document:", err);
    return res.status(500).json({ message: "Erro ao importar documento." });
  }
});

module.exports = router;
