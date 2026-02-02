import axios from "axios";

const TOKEN = "4639ab94-c7ae-4dea-9551-b99617d67959"; // INSTANCE TOKEN

async function send() {
  try {
    const url = "https://geradordecontratos.uazapi.com/send/text";

    console.log("➡️ Enviando para:", url);

    const response = await axios.post(
      url,
      {
        number: "5581996047756",
        text: "Mensagem enviada com o Instance Token!"
      },
      {
        headers: {
          "Content-Type": "application/json",
          token: TOKEN
        }
      }
    );

    console.log("✅ RESPOSTA:", response.data);
  } catch (err) {
    if (err.response) {
      console.log("❌ ERRO:");
      console.log("Status:", err.response.status);
      console.log("Body:", err.response.data);
    } else {
      console.log(err);
    }
  }
}

send();
