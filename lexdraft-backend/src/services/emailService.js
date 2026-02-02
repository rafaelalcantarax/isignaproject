const SibApiV3Sdk = require('@sendinblue/client');

// Instancia o client da Brevo (API, NÃO SMTP)
const brevo = new SibApiV3Sdk.TransactionalEmailsApi();
brevo.setApiKey(
  SibApiV3Sdk.TransactionalEmailsApiApiKeys.apiKey,
  process.env.BREVO_API_KEY
);

// Enviar código de assinatura
exports.sendCode = async (to, code) => {
  try {
    if (!to) {
      console.log("❌ Email não enviado: destinatário NULL");
      return false;
    }

    console.log("📧 Enviando email via Brevo API para:", to);

    const emailData = {
      sender: { email: process.env.EMAIL_FROM, name: "LexDraft" },
      to: [{ email: to }],
      subject: "Assinatura Eletrônica - Código de Segurança",
      htmlContent: `
        <div style="font-family: sans-serif; padding: 20px; border: 1px solid #ccc;">
          <h2>Código de Verificação</h2>
          <p>Use o código abaixo para validar sua assinatura:</p>
          <h1 style="background: #f4f4f4; padding: 10px; text-align: center; letter-spacing: 5px;">
            ${code}
          </h1>
          <p>Válido por 15 minutos.</p>
        </div>
      `
    };

    await brevo.sendTransacEmail(emailData);
    console.log("📨 Código enviado com sucesso!");
    return true;

  } catch (err) {
    console.error("❌ Erro ao enviar email via Brevo API:", err);
    return false;
  }
};

// Enviar outro tipo de email
exports.sendEmailToken = async ({ to, name, token }) => {
  try {
    if (!to) {
      console.log("❌ Email não enviado: destinatário NULL");
      return false;
    }

    console.log("📧 Enviando email customizado via Brevo API para:", to);

    const emailData = {
      sender: { email: process.env.EMAIL_FROM, name: "LexDraft" },
      to: [{ email: to }],
      subject: "Seu Token de Acesso",
      htmlContent: `
        <div style="font-family: sans-serif; padding: 20px;">
          <h2>Olá, ${name}</h2>
          <p>Seu token é:</p>
          <h1>${token}</h1>
        </div>
      `
    };

    await brevo.sendTransacEmail(emailData);
    console.log("📨 Email enviado ao usuário:", to);

  } catch (err) {
    console.error("❌ Erro ao enviar email customizado:", err);
  }
};


// ✅ Enviar link de assinatura (Brevo)
exports.sendSignatureLink = async (to, { name, contractTitle, link }) => {
  try {
    if (!to) {
      console.log("❌ Email não enviado: destinatário NULL");
      return false;
    }

    console.log("📧 Enviando LINK de assinatura via Brevo para:", to);

    const emailData = {
      sender: { email: process.env.EMAIL_FROM, name: "LexDraft" },
      to: [{ email: to }],
      subject: `Assinatura do contrato: ${contractTitle || "Documento"}`,
      htmlContent: `
        <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 12px;">
          <h2 style="margin: 0 0 12px;">Assinatura eletrônica</h2>
          <p style="margin: 0 0 10px;">
            Olá, <b>${name || "assinante"}</b>.
          </p>
          <p style="margin: 0 0 14px;">
            Você foi convidado para assinar o contrato <b>${contractTitle || ""}</b>.
          </p>

          <a href="${link}"
             style="display: inline-block; background: #2563eb; color: white; padding: 12px 16px; border-radius: 10px; text-decoration: none; font-weight: 700;">
            Abrir link para assinar
          </a>

          <p style="margin: 16px 0 6px; color: #666; font-size: 12px;">
            Se o botão não funcionar, copie e cole no navegador:
          </p>
          <p style="margin: 0; font-size: 12px; word-break: break-all;">
            ${link}
          </p>
        </div>
      `,
    };

    await brevo.sendTransacEmail(emailData);
    console.log("📨 Link enviado com sucesso!");
    return true;
  } catch (err) {
    console.error("❌ Erro ao enviar LINK via Brevo:", err);
    return false;
  }
};

// ✅ Enviar email com anexo (PDF) via Brevo API
exports.sendWithAttachment = async ({ to, subject, html, attachments = [], name }) => {
  try {
    if (!to) {
      console.log("❌ Email não enviado: destinatário NULL");
      return false;
    }

    console.log("📧 Enviando email com anexo via Brevo para:", to);

    // Brevo exige attachment.content em BASE64 (string)
    const brevoAttachments = (attachments || []).map((a) => {
      const filename = a.filename || "arquivo.pdf";

      // aceita Buffer, Uint8Array ou base64 string
      let contentBase64 = a.content;

      if (Buffer.isBuffer(a.content)) {
        contentBase64 = a.content.toString("base64");
      } else if (a.content instanceof Uint8Array) {
        contentBase64 = Buffer.from(a.content).toString("base64");
      } else if (typeof a.content !== "string") {
        // fallback
        contentBase64 = Buffer.from(String(a.content || "")).toString("base64");
      }

      return {
        name: filename,
        content: contentBase64,
      };
    });

    const emailData = {
      sender: { email: process.env.EMAIL_FROM, name: "LexDraft" },
      to: [{ email: to, name: name || undefined }].filter(Boolean),
      subject: subject || "Documento",
      htmlContent: html || "<p>Segue anexo.</p>",
      attachment: brevoAttachments.length ? brevoAttachments : undefined,
    };

    await brevo.sendTransacEmail(emailData);

    console.log("📨 Email com anexo enviado com sucesso!");
    return true;
  } catch (err) {
    console.error("❌ Erro ao enviar email com anexo via Brevo:", err);
    return false;
  }
};
