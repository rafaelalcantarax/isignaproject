import { TEMPLATES_IMOBILIARIO } from "./imobiliario";
import { TEMPLATES_SERVICOS } from "./prestacao-servicos";
import { gerais_templates } from "./gerais";

export const TEMPLATES = [
  ...TEMPLATES_IMOBILIARIO,
  ...TEMPLATES_SERVICOS,
  ...gerais_templates
];
