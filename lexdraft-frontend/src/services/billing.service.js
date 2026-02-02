import { api } from "./api";

export async function createPixCredits(credits) {
  const res = await api.post("/billing/credits/pix", { credits });
  return res.data; 
  // { paymentId, invoiceUrl, credits, value, pix: { encodedImage, payload, expirationDate } }
}
