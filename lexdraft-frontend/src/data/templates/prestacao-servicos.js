import { STYLE } from "./styles";

/**
 * ✅ Sem dropdown
 * Agora você terá:
 * - 1 template base (texto completo) SEM flags/ifs de dropdown
 * - 4 variações (PF/PJ) + (valor fixo / valor variável)
 *
 * 👉 Mantive o texto o mais igual possível.
 * 👉 Só padronizei formatação: h2 centralizado, espaçamentos, blocos e variáveis.
 */

export const TEMPLATES_SERVICOS = [
  // ========================================================================
  // 1) BASE (mantém seus 2 primeiros modelos como estão)
  // ========================================================================


  {
  id: "prestacao_servicos_criacao_site",
  category: "Prestação de Serviços",
  title: "Contrato – Criação de Site (com Manutenção)",
  description:
    "Modelo com prazo de criação, aprovação de layout, manutenção mensal e renovação automática.",

  variables: [
    // CONTRATADA
    "contratada_empresa_nome",
    "contratada_cidade_uf",
    "contratada_endereco",
    "contratada_cnpj",
    "contratada_representante_nome",
    "contratada_representante_profissao",
    "contratada_representante_cpf",

    // CONTRATANTE
    "contratante_empresa_nome",
    "contratante_cidade_uf",
    "contratante_endereco",
    "contratante_cnpj",
    "contratante_representante_nome",
    "contratante_representante_profissao",
    "contratante_representante_cpf",

    // PRAZOS
    "prazo_criacao_dias",
    "prazo_apresentacao_dias",
    "prazo_conclusao_pos_aprovacao_dias",

    // PAGAMENTO
    "valor_criacao",
    "valor_criacao_extenso",
    "forma_pagamento_criacao",

    // MANUTENÇÃO
    "valor_manutencao_mensal",
    "valor_manutencao_mensal_extenso",
    "dia_pagamento_mensal",
    "prazo_atendimento_alteracoes_dias",

    // VIGÊNCIA
    "vigencia_meses",
    "data_inicio",
    "data_fim",
    "aviso_previo_rescisao_dias",
    "reajuste_meses",
    "valor_base_reajuste",

    // FORO / DATA
    "foro_cidade_uf",
    "cidade_assinatura",
    "mes_assinatura",
    "ano_assinatura",
  ],

  content: `
<div>

  <h2 style="text-align: center;">
    <strong>CONTRATO DE PRESTAÇÃO DE SERVIÇOS – CRIAÇÃO DE SITE PARA INTERNET</strong>
  </h2>

  <p style="text-align: center;">
    Instrumento particular de prestação de serviços de criação e manutenção de site.
  </p>

  <hr />
  <p><br/></p>

  <p style="text-align: justify;">
    Por este instrumento particular, de um lado, a empresa
    <strong>{{contratada_empresa_nome}}</strong>, com sede em
    <strong>{{contratada_cidade_uf}}</strong>, à
    <strong>{{contratada_endereco}}</strong>, inscrita no CNPJ sob o nº
    <strong>{{contratada_cnpj}}</strong>, neste ato representada por
    <strong>{{contratada_representante_nome}}</strong>,
    <strong>{{contratada_representante_profissao}}</strong>, CPF nº
    <strong>{{contratada_representante_cpf}}</strong>,
    doravante denominada <strong>CONTRATADA</strong>;
  </p>

  <p style="text-align: justify;">
    e, de outro lado, a empresa
    <strong>{{contratante_empresa_nome}}</strong>, com sede em
    <strong>{{contratante_cidade_uf}}</strong>, à
    <strong>{{contratante_endereco}}</strong>, inscrita no CNPJ sob o nº
    <strong>{{contratante_cnpj}}</strong>, neste ato representada por
    <strong>{{contratante_representante_nome}}</strong>,
    <strong>{{contratante_representante_profissao}}</strong>, CPF nº
    <strong>{{contratante_representante_cpf}}</strong>,
    doravante denominada <strong>CONTRATANTE</strong>;
  </p>

  <p>
    têm entre si justo e contratado o que segue:
  </p>

  <hr />
  <p><br/></p>

  <p ><strong>1 — CLÁUSULA PRIMEIRA — DO OBJETO</strong></p>

  <p style="text-align: justify;">
    1.1. O objeto do presente contrato é a criação de um site para internet, a ser desenvolvido
    pela CONTRATADA de forma moderna, funcional e compatível com as necessidades da CONTRATANTE.
  </p>

  <p style="text-align: justify;">
    1.2. O prazo inicial para a criação do site será de
    <strong>{{prazo_criacao_dias}}</strong> dias, contados a partir da assinatura deste contrato
    e do fornecimento dos materiais necessários.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>2 — CLÁUSULA SEGUNDA — DA DILIGÊNCIA E EXECUÇÃO</strong></p>

  <p style="text-align: justify;">
    2.1. A CONTRATADA empregará toda a diligência técnica necessária para a correta execução
    dos serviços contratados.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>3 — CLÁUSULA TERCEIRA — DA APROVAÇÃO DO LAYOUT</strong></p>

  <p style="text-align: justify;">
    3.1. A CONTRATADA apresentará layout preliminar para aprovação da CONTRATANTE,
    que poderá solicitar ajustes antes da conclusão final.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>4 — CLÁUSULA QUARTA — DOS PRAZOS</strong></p>

  <p style="text-align: justify;">
    4.1. O prazo para apresentação do layout será de
    <strong>{{prazo_apresentacao_dias}}</strong> dias.
  </p>

  <p style="text-align: justify;">
    4.2. Após aprovação, o prazo para conclusão final será de
    <strong>{{prazo_conclusao_pos_aprovacao_dias}}</strong> dias.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>5 — CLÁUSULA QUINTA — DO PREÇO E FORMA DE PAGAMENTO</strong></p>

  <p style="text-align: justify;">
    5.1. Pelos serviços prestados, a CONTRATANTE pagará à CONTRATADA o valor de
    <strong>R$ {{valor_criacao}}</strong> (<strong>{{valor_criacao_extenso}}</strong>),
    conforme a seguinte forma de pagamento:
    <strong>{{forma_pagamento_criacao}}</strong>.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>6 — CLÁUSULA SEXTA — DA MANUTENÇÃO</strong></p>

  <p style="text-align: justify;">
    6.1. Após a entrega do site, a CONTRATADA prestará serviços de manutenção mediante
    pagamento mensal de <strong>R$ {{valor_manutencao_mensal}}</strong>
    (<strong>{{valor_manutencao_mensal_extenso}}</strong>), com vencimento todo dia
    <strong>{{dia_pagamento_mensal}}</strong>.
  </p>

  <p style="text-align: justify;">
    6.2. O prazo para atendimento de solicitações será de
    <strong>{{prazo_atendimento_alteracoes_dias}}</strong> dias.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>7 — CLÁUSULA SÉTIMA — DA VIGÊNCIA E RESCISÃO</strong></p>

  <p style="text-align: justify;">
    7.1. O presente contrato terá vigência de
    <strong>{{vigencia_meses}}</strong> meses, iniciando-se em
    <strong>{{data_inicio}}</strong> e encerrando-se em
    <strong>{{data_fim}}</strong>, podendo ser rescindido mediante aviso prévio de
    <strong>{{aviso_previo_rescisao_dias}}</strong> dias.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>8 — CLÁUSULA OITAVA — DO REAJUSTE</strong></p>

  <p style="text-align: justify;">
    8.1. O valor da manutenção será reajustado a cada
    <strong>{{reajuste_meses}}</strong> meses, tendo como base o valor de
    <strong>R$ {{valor_base_reajuste}}</strong>.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>9 — CLÁUSULA NONA — DO FORO</strong></p>

  <p style="text-align: justify;">
    9.1. As partes elegem o foro da comarca de
    <strong>{{foro_cidade_uf}}</strong>.
  </p>

  <hr />
  <p><br/></p>

  <p>
    E, por estarem justas e contratadas, assinam o presente instrumento por meio eletrônico.
  </p>

  <p>
    <strong>{{cidade_assinatura}}</strong>,
    <strong>{{mes_assinatura}}</strong> de
    <strong>{{ano_assinatura}}</strong>.
  </p>

</div>
`,
},


{
  id: "prestacao_servicos_evento_festa_com_sla",
  category: "Prestação de Serviços",
  title: "Contrato de Prestação de Serviços para Evento (Festa) – com SLA",
  description:
    "Modelo para serviços em evento (segurança, alimentação e/ou operações), com escopo, SLA, obrigações, cancelamento, responsabilidades e garantias.",

  variables: [
    // CONTRATANTE
    "contratante_nome_razao_social",
    "contratante_tipo_pessoa",
    "contratante_cpf_cnpj",
    "contratante_endereco_completo",
    "contratante_rep_nome",
    "contratante_rep_cargo",
    "contratante_rep_doc_tipo",
    "contratante_rep_doc_numero",
    "contratante_rep_cpf",

    // CONTRATADA
    "contratada_nome_razao_social",
    "contratada_tipo_pessoa",
    "contratada_cnpj_cpf",
    "contratada_endereco_completo",
    "contratada_rep_nome",
    "contratada_rep_cargo",
    "contratada_rep_doc_tipo",
    "contratada_rep_doc_numero",
    "contratada_rep_cpf",

    // SERVIÇO / EVENTO
    "tipo_servico",
    "nome_evento",
    "data_evento",
    "hora_inicio",
    "hora_fim",
    "hora_montagem",
    "hora_desmontagem",
    "local_evento_endereco_completo",
    "publico_estimado",
    "resp_local_nome",
    "resp_local_contato",
    "resp_oper_nome",
    "resp_oper_contato",
    "antecedencia_alteracao",

    // SLA / OCORRÊNCIAS
    "prazo_registro_ocorrencias",

    // PREÇO / PAGAMENTO
    "valor_total",
    "valor_total_extenso",
    "composicao_preco",
    "valor_sinal",
    "data_sinal",
    "valor_saldo",
    "data_saldo",
    "meio_pagamento",
    "multa",
    "juros",
    "indice",

    // ADICIONAIS
    "valor_hora_extra",
    "percentual_excesso",

    // CANCELAMENTO / REMARCAÇÃO
    "prazo_cancel_1",
    "prazo_cancel_2",
    "retencao_1",
    "retencao_2",
    "retencao_3",
    "prazo_credito",

    // PORTFÓLIO
    "regra_portfolio",

    // FORO / ASSINATURA
    "foro",
    "num_vias",
    "cidade",
    "data",
  ],

  content: `
<div>

  <h2 style="text-align: center;">
    <strong>CONTRATO DE PRESTAÇÃO DE SERVIÇOS PARA EVENTO (FESTA)</strong>
  </h2>

  <p style="text-align: center;">
   
  </p>

  <hr />
  <p><br/></p>

  <p style="text-align: justify;">
    Pelo presente instrumento particular, de um lado:
  </p>

  <p style="text-align: justify;">
    <strong>CONTRATANTE:</strong>
    <strong>{{contratante_nome_razao_social}}</strong>,
    {{contratante_tipo_pessoa}},
    inscrito(a) no CPF/CNPJ sob nº <strong>{{contratante_cpf_cnpj}}</strong>,
    com endereço em <strong>{{contratante_endereco_completo}}</strong>,
    neste ato representado(a) por <strong>{{contratante_rep_nome}}</strong>,
    {{contratante_rep_cargo}},
    portador(a) do {{contratante_rep_doc_tipo}} nº <strong>{{contratante_rep_doc_numero}}</strong>,
    CPF nº <strong>{{contratante_rep_cpf}}</strong>, quando aplicável.
  </p>

  <p style="text-align: justify;">
    E, de outro lado:
  </p>

  <p style="text-align: justify;">
    <strong>CONTRATADA (PRESTADORA):</strong>
    <strong>{{contratada_nome_razao_social}}</strong>,
    pessoa {{contratada_tipo_pessoa}},
    inscrita no CNPJ/CPF sob nº <strong>{{contratada_cnpj_cpf}}</strong>,
    com sede/endereço em <strong>{{contratada_endereco_completo}}</strong>,
    neste ato representada por <strong>{{contratada_rep_nome}}</strong>,
    {{contratada_rep_cargo}},
    portador(a) do {{contratada_rep_doc_tipo}} nº <strong>{{contratada_rep_doc_numero}}</strong>,
    CPF nº <strong>{{contratada_rep_cpf}}</strong>.
  </p>

  <p style="text-align: justify;">
    CONTRATANTE e CONTRATADA, em conjunto, <strong>“Partes”</strong>, resolvem celebrar o presente
    Contrato de Prestação de Serviços para Evento, que se regerá pelas cláusulas abaixo e legislação aplicável.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>1 — CLÁUSULA PRIMEIRA — DO OBJETO</strong></p>

  <p style="text-align: justify;">
    1.1. O presente Contrato tem por objeto a prestação, pela CONTRATADA, dos serviços de
    <strong>{{tipo_servico}}</strong> no evento descrito na Cláusula 2 (“Evento”),
    incluindo fornecimento de equipe, materiais, insumos e operação conforme escopo, padrões e quantidades
    definidos no <strong>Anexo I (Escopo e SLA)</strong>.
  </p>

  <p style="text-align: justify;">
    1.2. O escopo poderá abranger, conforme aplicável:
    (a) segurança privada; (b) serviço de alimentação; e/ou (c) serviços operacionais correlatos descritos no Anexo I.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>2 — CLÁUSULA SEGUNDA — DO EVENTO (IDENTIFICAÇÃO)</strong></p>

  <p style="text-align: justify;">
    <strong>Nome do evento:</strong> {{nome_evento}}<br/>
    <strong>Data:</strong> {{data_evento}}<br/>
    <strong>Horário:</strong> {{hora_inicio}} às {{hora_fim}} (montagem a partir de {{hora_montagem}}; desmontagem até {{hora_desmontagem}})<br/>
    <strong>Local:</strong> {{local_evento_endereco_completo}}<br/>
    <strong>Público estimado:</strong> {{publico_estimado}} pessoas<br/>
    <strong>Responsável no local (CONTRATANTE):</strong> {{resp_local_nome}} – {{resp_local_contato}}<br/>
    <strong>Responsável operacional (CONTRATADA):</strong> {{resp_oper_nome}} – {{resp_oper_contato}}
  </p>

  <p style="text-align: justify;">
    2.2. Alterações de local/horário/data deverão ser comunicadas com antecedência mínima de
    <strong>{{antecedencia_alteracao}}</strong> e estarão sujeitas a reprecificação, disponibilidade e custos adicionais.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>3 — CLÁUSULA TERCEIRA — DO ESCOPO, PADRÕES E NÍVEL DE SERVIÇO (SLA)</strong></p>

  <p style="text-align: justify;">
    3.1. O detalhamento do serviço constará do Anexo I, incluindo quantidade de profissionais, funções, escala,
    itens fornecidos, volumes de atendimento, tempo de operação e responsabilidades.
  </p>

  <p style="text-align: justify;">
    3.2. A CONTRATADA compromete-se a executar o serviço com diligência profissional, observando boas práticas do setor,
    normas do local, regras sanitárias (quando houver alimentos) e legislação aplicável.
  </p>

  <p style="text-align: justify;">
    3.3. Quaisquer itens não previstos no Anexo I serão considerados fora de escopo e poderão ser contratados à parte.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>4 — CLÁUSULA QUARTA — OBRIGAÇÕES DA CONTRATADA</strong></p>

  <p style="text-align: justify;">
    4.1. São obrigações da CONTRATADA:
  </p>

  <p style="text-align: justify;">
    a) disponibilizar equipe capacitada conforme Anexo I;<br/>
    b) cumprir horários de montagem/operação/desmontagem;<br/>
    c) manter padrão de conduta profissional (uniforme, identificação, postura);<br/>
    d) fornecer e manter equipamentos/insumos sob sua responsabilidade;<br/>
    e) cumprir normas de segurança do trabalho e, se aplicável, sanitárias;<br/>
    f) manter substitutos para ausências, quando necessário, sem prejuízo do serviço.
  </p>

  <p style="text-align: justify;">
    4.2. <strong>Serviço de Segurança (quando aplicável):</strong> atuação de apoio preventivo e de controle,
    sem substituir autoridade pública; ocorrências graves serão comunicadas e, se necessário, às autoridades.
  </p>

  <p style="text-align: justify;">
    4.3. <strong>Serviço de Alimentação (quando aplicável):</strong> a CONTRATADA observará boas práticas de manipulação,
    temperatura e higiene conforme normas sanitárias locais, conforme Anexo I.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>5 — CLÁUSULA QUINTA — OBRIGAÇÕES DA CONTRATANTE</strong></p>

  <p style="text-align: justify;">
    5.1. São obrigações da CONTRATANTE:
  </p>

  <p style="text-align: justify;">
    a) fornecer informações completas do evento;<br/>
    b) garantir acesso ao local em horário hábil;<br/>
    c) disponibilizar infraestrutura acordada (energia, água, espaço, autorizações), conforme Anexo I;<br/>
    d) manter responsável presente para decisões rápidas;<br/>
    e) zelar para que terceiros não interfiram na operação;<br/>
    f) respeitar condições de pagamento.
  </p>

  <p style="text-align: justify;">
    5.2. Se a infraestrutura prevista não for fornecida, a CONTRATADA não será responsabilizada por prejuízos decorrentes,
    podendo suspender a execução até regularização.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>6 — CLÁUSULA SEXTA — PREÇO, CONDIÇÕES DE PAGAMENTO E ADICIONAIS</strong></p>

  <p style="text-align: justify;">
    6.1. Pelos serviços, a CONTRATANTE pagará o valor total de
    <strong>R$ {{valor_total}}</strong> (<strong>{{valor_total_extenso}}</strong>),
    conforme composição: <strong>{{composicao_preco}}</strong>.
  </p>

  <p style="text-align: justify;">
    6.2. Forma de pagamento:<br/>
    <strong>Sinal/Reserva:</strong> R$ {{valor_sinal}} até {{data_sinal}} (para bloqueio de agenda);<br/>
    <strong>Saldo:</strong> R$ {{valor_saldo}} até {{data_saldo}} (ou no dia do evento, antes do início), por {{meio_pagamento}}.
  </p>

  <p style="text-align: justify;">
    6.3. A reserva da data somente será efetivada após o pagamento do sinal, quando aplicável.
  </p>

  <p style="text-align: justify;">
    6.4. Atraso no pagamento: multa de <strong>{{multa}}%</strong> + juros de <strong>{{juros}}%</strong> ao mês +
    correção monetária por <strong>{{indice}}</strong>.
  </p>

  <p style="text-align: justify;">
    6.5. Solicitações fora de escopo, exigências do local, aumento de público e horas extras serão cobrados conforme
    Anexo II (Adicionais) ou orçamento pontual.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>7 — CLÁUSULA SÉTIMA — HORAS EXTRAS, AUMENTO DE PÚBLICO E ALTERAÇÕES</strong></p>

  <p style="text-align: justify;">
    7.1. Hora extra será cobrada à razão de
    <strong>R$ {{valor_hora_extra}}</strong> por profissional/hora.
  </p>

  <p style="text-align: justify;">
    7.2. Se o público real exceder o estimado em mais de <strong>{{percentual_excesso}}%</strong>,
    a CONTRATADA poderá ajustar a operação aos limites contratados ou propor reforços mediante custo adicional.
  </p>

  <p style="text-align: justify;">
    7.3. Alterações de itens/quantidades/roteiro/layout deverão ser solicitadas com antecedência mínima de
    <strong>{{antecedencia_alteracao}}</strong>, sob pena de indisponibilidade e custo extra.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>8 — CLÁUSULA OITAVA — GARANTIA DE SERVIÇO E CRITÉRIOS DE ACEITE</strong></p>

  <p style="text-align: justify;">
    8.1. A CONTRATADA garante a execução conforme escopo do Anexo I.
  </p>

  <p style="text-align: justify;">
    8.2. Considera-se serviço entregue quando a CONTRATADA disponibilizar equipe/estrutura no local e operar dentro
    dos limites contratados.
  </p>

  <p style="text-align: justify;">
    8.3. Divergências deverão ser registradas pelo responsável no local até
    <strong>{{prazo_registro_ocorrencias}}</strong> após o término do evento.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>9 — CLÁUSULA NONA — RESPONSABILIDADES, LIMITAÇÕES E RISCOS</strong></p>

  <p style="text-align: justify;">
    9.1. A CONTRATADA não responde por falhas de infraestrutura do local, atos de terceiros, força maior ou
    mudanças impostas por autoridades/local no dia do evento.
  </p>

  <p style="text-align: justify;">
    9.2. Danos materiais: cada Parte responde por danos causados por seus prepostos, mediante comprovação.
  </p>

  <p style="text-align: justify;">
    9.3. Segurança: não se garante inexistência de ocorrências, mas atuação diligente dentro do escopo.
  </p>

  <p style="text-align: justify;">
    9.4. Alimentos: a CONTRATADA responde por qualidade e higiene dos itens sob sua guarda, desde que mantidas
    as condições previstas; a CONTRATANTE deve informar restrições relevantes quando aplicável.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>10 — CLÁUSULA DÉCIMA — CANCELAMENTO, REMARCAÇÃO E NO-SHOW</strong></p>

  <p style="text-align: justify;">
    10.1. Cancelamento pela CONTRATANTE:<br/>
    a) até {{prazo_cancel_1}} dias antes: retenção de {{retencao_1}}% do valor total;<br/>
    b) entre {{prazo_cancel_2}} e {{prazo_cancel_1}} dias: retenção de {{retencao_2}}%;<br/>
    c) com menos de {{prazo_cancel_2}} dias: retenção de {{retencao_3}}%.
  </p>

  <p style="text-align: justify;">
    10.2. Custos já incorridos poderão ser abatidos/retidos mediante comprovação.
  </p>

  <p style="text-align: justify;">
    10.3. Remarcação poderá ocorrer mediante disponibilidade, mantendo-se valores pagos como crédito por
    <strong>{{prazo_credito}}</strong> dias, com eventual ajuste de preço.
  </p>

  <p style="text-align: justify;">
    10.4. Força maior: as Partes buscarão solução equilibrada, com remarcação preferencial e abatimento de custos comprovados.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>11 — CLÁUSULA DÉCIMA PRIMEIRA — SUBCONTRATAÇÃO E EQUIPE</strong></p>

  <p style="text-align: justify;">
    11.1. A CONTRATADA poderá subcontratar profissionais/serviços auxiliares, mantendo responsabilidade pela execução.
  </p>

  <p style="text-align: justify;">
    11.2. Vínculo: os profissionais da CONTRATADA não possuem vínculo trabalhista com a CONTRATANTE.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>12 — CLÁUSULA DÉCIMA SEGUNDA — CONFIDENCIALIDADE E IMAGEM (OPCIONAL)</strong></p>

  <p style="text-align: justify;">
    12.1. Informações comerciais poderão ser tratadas como confidenciais.
  </p>

  <p style="text-align: justify;">
    12.2. Uso de imagem do evento em portfólio:
    <strong>{{regra_portfolio}}</strong>.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>13 — CLÁUSULA DÉCIMA TERCEIRA — LGPD (DADOS PESSOAIS)</strong></p>

  <p style="text-align: justify;">
    13.1. Havendo tratamento de dados pessoais (listas, credenciais, identificação), as Partes comprometem-se a cumprir a LGPD,
    utilizando dados apenas para execução do evento.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>14 — CLÁUSULA DÉCIMA QUARTA — ASSINATURA ELETRÔNICA E PROVAS</strong></p>

  <p style="text-align: justify;">
    14.1. As Partes reconhecem a validade de assinatura eletrônica e meios digitais (plataforma, token, e-mail e mensagens),
    desde que preservadas autoria e integridade.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>15 — CLÁUSULA DÉCIMA QUINTA — DISPOSIÇÕES GERAIS</strong></p>

  <p style="text-align: justify;">
    15.1. A tolerância não implica renúncia.
  </p>

  <p style="text-align: justify;">
    15.2. Este instrumento representa o acordo integral.
  </p>

  <p style="text-align: justify;">
    15.3. Alterações somente por aditivo escrito.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>16 — CLÁUSULA DÉCIMA SEXTA — FORO</strong></p>

  <p style="text-align: justify;">
    16.1. Fica eleito o foro da comarca de <strong>{{foro}}</strong>.
  </p>

  <hr />
  <p><br/></p>

  <p>
   E, por estarem justas e contratadas, assinam o presente instrumento por meio eletrônico.
  </p>

  <p>
    <strong>{{cidade_uf}}</strong>,
    <strong>{{data}}</strong>.
  </p>

</div>
`,
},


{
  id: "prestacao_servicos_influenciador_campanha_marketing",
  category: "Marketing e Publicidade",
  title: "Contrato de Prestação de Serviços de Influenciador(a) Digital – Campanha de Marketing",
  description:
    "Modelo para contratação de influenciador(a) digital com briefing, entregáveis, SLA, aprovação, licenciamento de conteúdo, CONAR, whitelisting/mídia paga, exclusividade opcional e cláusula moral.",

  variables: [
    // CONTRATANTE (EMPRESA/MARCA)
    "contratante_razao_social",
    "contratante_tipo_pessoa",
    "contratante_cnpj_cpf",
    "contratante_endereco_completo",
    "contratante_rep_nome",
    "contratante_rep_cargo",
    "contratante_rep_doc_tipo",
    "contratante_rep_doc_numero",
    "contratante_rep_cpf",

    // INFLUENCIADOR(A)
    "influencer_nome_completo",
    "influencer_nacionalidade",
    "influencer_estado_civil",
    "influencer_profissao",
    "influencer_doc_tipo",
    "influencer_doc_numero",
    "influencer_cpf_cnpj",
    "influencer_endereco_completo",
    "influencer_email",
    "influencer_whatsapp",

    // CAMPANHA / PRODUTO
    "marca_ou_produto",
    "marca",
    "segmento",

    // PRAZO / CRONOGRAMA
    "data_inicio",
    "data_fim",

    // ENTREGÁVEIS / BRIEFING
    "plataformas",
    "formatos",
    "qtd_entregaveis",
    "regra_raw",

    // APROVAÇÃO / SLA
    "prazo_aprovacao",
    "regra_silencio",
    "num_revisoes",

    // REMUNERAÇÃO / DESPESAS
    "valor_total",
    "valor_total_extenso",
    "forma_pagamento",
    "regra_despesas",
    "multa",
    "juros",
    "indice",

    // INTERAÇÃO
    "tempo_interacao",

    // LICENCIAMENTO / USO
    "prazo_licenca",
    "territorio",
    "canais_uso",
    "midia_paga_sim_nao",
    "prazo_whitelisting",
    "limites_midia",
    "regras_acesso",

    // EXCLUSIVIDADE (OPCIONAL)
    "prazo_exclusividade",
    "concorrentes_ou_categoria",

    // CONFIDENCIALIDADE
    "prazo_confid",

    // CLÁUSULA MORAL
    "regra_moral_clause",

    // CANCELAMENTO / RESCISÃO / MULTAS
    "retencao_1",
    "retencao_2",
    "multa_cancelamento",
    "multa_atraso",
    "prazo_correcao",
    "multa_correcao",

    // FORO / ASSINATURA
    "foro",
    "num_vias",
    "cidade",
    "data",
  ],

  content: `
<div>

  <h2 style="text-align: center;">
    <strong>CONTRATO DE PRESTAÇÃO DE SERVIÇOS DE INFLUENCIADOR(A) DIGITAL<br/>PARA CAMPANHA DE MARKETING</strong>
  </h2>

  <p style="text-align: center;">
    Instrumento particular com briefing, entregáveis, SLA, licenciamento e regras de publicidade (CONAR).
  </p>

  <hr />
  <p><br/></p>

  <p style="text-align: justify;">
    Pelo presente instrumento particular, de um lado:
  </p>

  <p style="text-align: justify;">
    <strong>CONTRATANTE (EMPRESA/MARCA):</strong>
    <strong>{{contratante_razao_social}}</strong>,
    pessoa {{contratante_tipo_pessoa}},
    inscrita no CNPJ/CPF sob nº <strong>{{contratante_cnpj_cpf}}</strong>,
    com sede/endereço em <strong>{{contratante_endereco_completo}}</strong>,
    neste ato representada por <strong>{{contratante_rep_nome}}</strong>,
    {{contratante_rep_cargo}},
    portador(a) do {{contratante_rep_doc_tipo}} nº <strong>{{contratante_rep_doc_numero}}</strong>,
    CPF nº <strong>{{contratante_rep_cpf}}</strong>, quando aplicável.
  </p>

  <p style="text-align: justify;">
    E, de outro lado:
  </p>

  <p style="text-align: justify;">
    <strong>CONTRATADO(A) (INFLUENCIADOR(A)):</strong>
    <strong>{{influencer_nome_completo}}</strong>,
    {{influencer_nacionalidade}},
    {{influencer_estado_civil}},
    {{influencer_profissao}},
    portador(a) do {{influencer_doc_tipo}} nº <strong>{{influencer_doc_numero}}</strong>,
    inscrito(a) no CPF/CNPJ sob nº <strong>{{influencer_cpf_cnpj}}</strong>,
    residente/sediado(a) em <strong>{{influencer_endereco_completo}}</strong>,
    e-mail: <strong>{{influencer_email}}</strong>,
    telefone/WhatsApp: <strong>{{influencer_whatsapp}}</strong>.
  </p>

  <p style="text-align: justify;">
    CONTRATANTE e INFLUENCIADOR(A), em conjunto, <strong>“Partes”</strong>, resolvem celebrar o presente Contrato
    de Prestação de Serviços para Campanha de Marketing (“Contrato”), regido pelas cláusulas abaixo e legislação aplicável.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>1 — CLÁUSULA PRIMEIRA — DO OBJETO</strong></p>

  <p style="text-align: justify;">
    1.1. O presente Contrato tem por objeto a prestação, pelo(a) INFLUENCIADOR(A), de serviços de criação e veiculação
    de conteúdo publicitário para divulgação de <strong>{{marca_ou_produto}}</strong> (“Campanha”), conforme entregáveis,
    cronograma e requisitos definidos no <strong>Anexo I (Briefing, Entregáveis e SLA)</strong>.
  </p>

  <p style="text-align: justify;">
    1.2. A prestação inclui, quando aplicável: planejamento criativo, captação (foto/vídeo), edição, legendas, copy,
    postagem nas plataformas definidas, interação mínima e entrega de relatórios/insights.
  </p>

  <p style="text-align: justify;">
    1.3. Este Contrato não cria vínculo de emprego, sociedade, representação comercial ou exclusividade automática,
    sendo relação estritamente civil/comercial.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>2 — CLÁUSULA SEGUNDA — DO PRAZO E CRONOGRAMA</strong></p>

  <p style="text-align: justify;">
    2.1. A Campanha terá vigência de <strong>{{data_inicio}}</strong> a <strong>{{data_fim}}</strong>,
    podendo haver janelas específicas de publicação (“drop dates”) conforme Anexo I.
  </p>

  <p style="text-align: justify;">
    2.2. Alterações de cronograma somente serão válidas mediante acordo por escrito (inclusive por e-mail/WhatsApp com confirmação).
  </p>

  <hr />
  <p><br/></p>

  <p><strong>3 — CLÁUSULA TERCEIRA — DOS ENTREGÁVEIS E ESPECIFICAÇÕES</strong></p>

  <p style="text-align: justify;">
    3.1. O(a) INFLUENCIADOR(A) deverá entregar exatamente o que estiver no Anexo I, incluindo:
  </p>

  <p style="text-align: justify;">
    <strong>Plataformas:</strong> {{plataformas}}<br/>
    <strong>Formatos:</strong> {{formatos}}<br/>
    <strong>Quantidades:</strong> {{qtd_entregaveis}}
  </p>

  <p style="text-align: justify;">
    3.2. O conteúdo deverá observar melhores práticas e políticas das plataformas, sendo vedado conteúdo que viole
    termos de uso, direitos de terceiros ou gere risco reputacional/jurídico à CONTRATANTE.
  </p>

  <p style="text-align: justify;">
    3.3. Entrega de arquivos (quando contratado): envio de raws/editáveis conforme <strong>{{regra_raw}}</strong>.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>4 — CLÁUSULA QUARTA — APROVAÇÃO, REVISÕES E SLA</strong></p>

  <p style="text-align: justify;">
    4.1. O(a) INFLUENCIADOR(A) enviará roteiros, prévias ou versões para aprovação conforme Anexo I.
  </p>

  <p style="text-align: justify;">
    4.2. A CONTRATANTE terá prazo de até <strong>{{prazo_aprovacao}}</strong> para aprovar ou solicitar ajustes.
    O silêncio será interpretado como <strong>{{regra_silencio}}</strong>.
  </p>

  <p style="text-align: justify;">
    4.3. Estão incluídas <strong>{{num_revisoes}}</strong> rodadas de revisão por entregável.
    Mudanças substanciais serão cobradas à parte.
  </p>

  <p style="text-align: justify;">
    4.4. Atrasos imputáveis à CONTRATANTE (aprovação tardia, falta de materiais/links/cupom) não geram penalidade ao(à) INFLUENCIADOR(A).
  </p>

  <hr />
  <p><br/></p>

  <p><strong>5 — CLÁUSULA QUINTA — REMUNERAÇÃO, PAGAMENTO E DESPESAS</strong></p>

  <p style="text-align: justify;">
    5.1. A CONTRATANTE pagará ao(à) INFLUENCIADOR(A) o valor total de
    <strong>R$ {{valor_total}}</strong> (<strong>{{valor_total_extenso}}</strong>).
  </p>

  <p style="text-align: justify;">
    5.2. Forma de pagamento: <strong>{{forma_pagamento}}</strong>.
  </p>

  <p style="text-align: justify;">
    5.3. Despesas reembolsáveis (se aplicável): <strong>{{regra_despesas}}</strong>.
  </p>

  <p style="text-align: justify;">
    5.4. Atraso no pagamento: multa de <strong>{{multa}}%</strong> + juros de <strong>{{juros}}%</strong> ao mês +
    correção monetária por <strong>{{indice}}</strong>.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>6 — CLÁUSULA SEXTA — OBRIGAÇÕES DO(A) INFLUENCIADOR(A)</strong></p>

  <p style="text-align: justify;">
    6.1. Cumprir cronograma e entregáveis, manter padrão técnico, seguir briefing e diretrizes aprovadas, inserir marcações obrigatórias
    (tags/links/cupom) e identificação publicitária, evitar alegações falsas, preservar confidencialidade quando aplicável e não utilizar engajamento artificial.
  </p>

  <p style="text-align: justify;">
    6.2. Interação mínima (se contratada): responder comentários/DMs relacionados ao post por <strong>{{tempo_interacao}}</strong>
    e/ou fixar comentário conforme Anexo I.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>7 — CLÁUSULA SÉTIMA — OBRIGAÇÕES DA CONTRATANTE</strong></p>

  <p style="text-align: justify;">
    7.1. Fornecer briefing, materiais oficiais, links/cupom e orientações; aprovar no prazo; informar restrições legais;
    efetuar pagamentos; zelar pela veracidade de claims do produto/serviço.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>8 — CLÁUSULA OITAVA — DIREITOS AUTORAIS, LICENCIAMENTO E USO DO CONTEÚDO</strong></p>

  <p style="text-align: justify;">
    8.1. Salvo disposição em contrário, o(a) INFLUENCIADOR(A) permanece titular dos direitos autorais, licenciando à CONTRATANTE
    o uso conforme as condições abaixo.
  </p>

  <p style="text-align: justify;">
    8.2. A CONTRATANTE poderá repostar, compartilhar, veicular e arquivar os conteúdos para fins de marketing, pelo prazo de
    <strong>{{prazo_licenca}}</strong>, no território <strong>{{territorio}}</strong>, nos canais <strong>{{canais_uso}}</strong>.
  </p>

  <p style="text-align: justify;">
    8.3. Uso em mídia paga (whitelisting/impulsionamento): <strong>{{midia_paga_sim_nao}}</strong>.
    Se “sim”, aplicam-se: (a) prazo <strong>{{prazo_whitelisting}}</strong>; (b) limites <strong>{{limites_midia}}</strong>;
    (c) regras de acesso <strong>{{regras_acesso}}</strong>; (d) vedação de edição que altere fala/contexto sem aprovação.
  </p>

  <p style="text-align: justify;">
    8.4. A CONTRATANTE não poderá vender o conteúdo a terceiros, manipular o conteúdo para criar declarações não feitas,
    ou usar a imagem do(a) INFLUENCIADOR(A) para endossos não relacionados sem autorização adicional.
  </p>

  <p style="text-align: justify;">
    8.5. Uso além do licenciado (TV, outdoor, embalagem, PDV, cinema, tempo maior etc.) exigirá licença adicional (“buyout”) em aditivo.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>9 — CLÁUSULA NONA — PUBLICIDADE, CONAR E TRANSPARÊNCIA (OBRIGATÓRIA)</strong></p>

  <p style="text-align: justify;">
    9.1. O(a) INFLUENCIADOR(A) deverá sinalizar claramente a publicidade (“Parceria paga”, #publi, #publicidade, #ad),
    conforme regras das plataformas e boas práticas do CONAR.
  </p>

  <p style="text-align: justify;">
    9.2. É proibido mascarar publicidade como opinião espontânea quando houver remuneração, permuta, comissão, cupom ou vantagem.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>10 — CLÁUSULA DÉCIMA — EXCLUSIVIDADE, NÃO CONCORRÊNCIA E CONFLITO (OPCIONAL)</strong></p>

  <p style="text-align: justify;">
    10.1. Se contratado, o(a) INFLUENCIADOR(A) não realizará publicidade para concorrentes diretos de
    <strong>{{marca}}</strong> no segmento <strong>{{segmento}}</strong>, pelo prazo de
    <strong>{{prazo_exclusividade}}</strong>, abrangendo <strong>{{concorrentes_ou_categoria}}</strong>.
  </p>

  <p style="text-align: justify;">
    10.2. Conflito de interesses prévio deverá ser informado antes da assinatura.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>11 — CLÁUSULA DÉCIMA PRIMEIRA — CONFIDENCIALIDADE E EMBARGO</strong></p>

  <p style="text-align: justify;">
    11.1. Estratégia, briefing, valores, resultados e materiais não publicados são confidenciais por
    <strong>{{prazo_confid}}</strong>.
  </p>

  <p style="text-align: justify;">
    11.2. Bastidores antes da publicação somente com autorização por escrito.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>12 — CLÁUSULA DÉCIMA SEGUNDA — CONDUTA, REPUTAÇÃO E CLÁUSULA MORAL</strong></p>

  <p style="text-align: justify;">
    12.1. As Partes comprometem-se com conduta ética e não praticar atos que causem dano relevante à imagem da outra Parte.
  </p>

  <p style="text-align: justify;">
    12.2. A CONTRATANTE poderá rescindir por justa causa se houver fato público grave com risco reputacional comprovado,
    conforme: <strong>{{regra_moral_clause}}</strong>.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>13 — CLÁUSULA DÉCIMA TERCEIRA — CANCELAMENTO, REMARCAÇÃO E RESCISÃO</strong></p>

  <p style="text-align: justify;">
    13.1. Cancelamento pela CONTRATANTE:<br/>
    a) antes do início da produção: retenção de {{retencao_1}}%;<br/>
    b) após início da produção: retenção de {{retencao_2}}% + custos incorridos;<br/>
    c) após entrega/aprovação: pagamento integral.
  </p>

  <p style="text-align: justify;">
    13.2. Cancelamento pelo(a) INFLUENCIADOR(A) sem motivo justo: devolução + multa de <strong>{{multa_cancelamento}}%</strong>
    e ressarcimento de prejuízos comprovados.
  </p>

  <p style="text-align: justify;">
    13.3. Força maior: as Partes buscarão remarcação e ajuste proporcional se necessário.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>14 — CLÁUSULA DÉCIMA QUARTA — PENALIDADES E DESCUMPRIMENTO</strong></p>

  <p style="text-align: justify;">
    14.1. Atraso por culpa do(a) INFLUENCIADOR(A), sem justificativa: multa de <strong>{{multa_atraso}}%</strong> por entregável
    e/ou desconto proporcional e/ou rescisão, conforme gravidade.
  </p>

  <p style="text-align: justify;">
    14.2. Postagem sem marcação obrigatória/sem identificação publicitária/fora do aprovado deverá ser corrigida em até
    <strong>{{prazo_correcao}}</strong> horas, sob pena de multa de <strong>{{multa_correcao}}%</strong>.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>15 — CLÁUSULA DÉCIMA QUINTA — RESPONSABILIDADES E LIMITAÇÕES</strong></p>

  <p style="text-align: justify;">
    15.1. O(a) INFLUENCIADOR(A) não garante métricas específicas, salvo SLA expresso no Anexo I.
  </p>

  <p style="text-align: justify;">
    15.2. A CONTRATANTE é responsável por claims técnicos do produto/serviço e não deverá exigir alegações sem comprovação.
  </p>

  <p style="text-align: justify;">
    15.3. Cada Parte responde por danos diretos comprovados decorrentes de sua culpa/dolo, nos limites legais.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>16 — CLÁUSULA DÉCIMA SEXTA — ASSINATURA ELETRÔNICA E PROVAS</strong></p>

  <p style="text-align: justify;">
    16.1. As Partes reconhecem a validade de assinatura eletrônica e meios digitais (plataforma, token, e-mail e mensagens),
    preservadas autoria e integridade.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>17 — CLÁUSULA DÉCIMA SÉTIMA — DISPOSIÇÕES GERAIS</strong></p>

  <p style="text-align: justify;">
    17.1. A tolerância não implica renúncia.
  </p>

  <p style="text-align: justify;">
    17.2. Este Contrato constitui o acordo integral.
  </p>

  <p style="text-align: justify;">
    17.3. Alterações somente por aditivo escrito.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>18 — CLÁUSULA DÉCIMA OITAVA — FORO</strong></p>

  <p style="text-align: justify;">
    18.1. Fica eleito o foro da comarca de <strong>{{foro}}</strong>.
  </p>

  <hr />
  <p><br/></p>

  <p>
     E, por estarem justas e contratadas, assinam o presente instrumento por meio eletrônico.
  </p>

  <p>
    <strong>{{cidade}}</strong>,
    <strong>{{data}}</strong>.
  </p>

</div>
`,
},




  // ========================================================================
  // 2) VARIAÇÕES SEM DROPDOWN (ANTES ERA 1 template com flags)
  // ========================================================================

  // -------------------------
  // 2.1 PF + VALOR FIXO
  // -------------------------
  {
    id: "prestacao_servico_pf_valor_fixo",
    category: "Prestação de Serviços",
    title: "Contrato de Prestação de Serviço – PF (Valor Fixo)",
    description:
      "Variação sem dropdown: Contratante PF + Contratado PF, pagamento fixo em parcela única.",
    variables: [
      // CONTRATANTE PF
      "contratante_pf_nome",
      "contratante_pf_nacionalidade",
      "contratante_pf_estado_civil",
      "contratante_pf_cpf",
      "contratante_pf_doc_tipo",
      "contratante_pf_doc_numero",
      "contratante_pf_doc_emissor",
      "contratante_pf_email",
      "contratante_pf_endereco_completo",

      // CONTRATADO PF
      "contratado_pf_nome",
      "contratado_pf_nacionalidade",
      "contratado_pf_estado_civil",
      "contratado_pf_cpf",
      "contratado_pf_doc_tipo",
      "contratado_pf_doc_numero",
      "contratado_pf_doc_emissor",
      "contratado_pf_email",
      "contratado_pf_endereco_completo",

      // OBJETO / PRAZO
      "servicos_descricao",
      "prazo_meses",
      "data_inicio",

      // PAGAMENTO FIXO
      "valor_total",
      "valor_total_extenso",
      "vencimento_parcela_unica",
      "forma_pagamento",

      // MULTA / LOCAL
      "multa_percentual",
      "foro_local",
      "local_assinatura",
      "data_assinatura_extenso",
    ],
    content: `
<div style="font-family: Arial, sans-serif; color:#000; line-height:1.7; padding:40px;">
  <style>
    .var { background:#fff2a8; color:#b36b00; border-bottom:1px dotted #c9a200; padding:2px 4px; }
    .h2 { text-align:center; font-size:20px; font-weight:800; margin:0 0 24px; text-transform:uppercase; }
    .section { margin-top:26px; }
    .badge { border:2px solid #1A365D; padding:10px 18px; border-radius:10px; display:inline-block; font-weight:700; background:#F0F6FF; margin:18px 0 12px; }
    p { margin:0 0 12px; }
    .boxTitle { border:3px solid #1A365D; padding:14px; border-radius:12px; margin-bottom:28px; }
  </style>

  <div class="boxTitle">
    <h2 class="h2"  style="text-align: center;">CONTRATO DE PRESTAÇÃO DE SERVIÇO</h2>
  </div>
<hr /> <p><br/></p>
  <div class="badge"> &nbsp; CONTRATANTE</div>
  <p style="text-align: justify;">
    <strong><span class="var">{{contratante_pf_nome}}</span></strong>,
    <span class="var">{{contratante_pf_nacionalidade}}</span>, <span class="var">{{contratante_pf_estado_civil}}</span>,
    CPF nº <span class="var">{{contratante_pf_cpf}}</span>,
    <span class="var">{{contratante_pf_doc_tipo}}</span> nº <span class="var">{{contratante_pf_doc_numero}}</span>, expedida por <span class="var">{{contratante_pf_doc_emissor}}</span>,
    E-mail <span class="var">{{contratante_pf_email}}</span>,
    com endereço em <span class="var">{{contratante_pf_endereco_completo}}</span>.
  </p>

  <div class="badge"> &nbsp; CONTRATADO</div>
  <p style="text-align: justify;">
    <strong><span class="var">{{contratado_pf_nome}}</span></strong>,
    <span class="var">{{contratado_pf_nacionalidade}}</span>, <span class="var">{{contratado_pf_estado_civil}}</span>,
    CPF nº <span class="var">{{contratado_pf_cpf}}</span>,
    <span class="var">{{contratado_pf_doc_tipo}}</span> nº <span class="var">{{contratado_pf_doc_numero}}</span>, expedida por <span class="var">{{contratado_pf_doc_emissor}}</span>,
    E-mail <span class="var">{{contratado_pf_email}}</span>,
    com endereço em <span class="var">{{contratado_pf_endereco_completo}}</span>.
  </p>

  <p style="text-align: justify;">As partes acima elencadas firmam entre si o presente Contrato de Prestação de Serviço, conforme cláusulas a seguir.</p>
<hr /> <p><br/></p>
  <div class="section">
    <strong> <div class="badge"> &nbsp; CLÁUSULA 1ª – DO OBJETO</div> </strong>
    <p style="text-align: justify;">O CONTRATADO se compromete a prestar ao CONTRATANTE os seguintes serviços: <span class="var">{{servicos_descricao}}</span>.</p>
    <p style="text-align: justify;"><strong>Parágrafo único.</strong> Os serviços serão prestados com total autonomia, liberdade de horário, sem pessoalidade e sem qualquer subordinação ao CONTRATANTE.</p>
  </div>
<hr /> <p><br/></p>
  <div class="section">
   <strong>  <div class="badge">  &nbsp; CLÁUSULA 2ª – DO PRAZO</div> </strong>
    <p style="text-align: justify;">Este contrato tem prazo de <span class="var">{{prazo_meses}}</span>, com início em <span class="var">{{data_inicio}}</span>.</p>
    <p style="text-align: justify;"><strong>Parágrafo único.</strong> Ao final deste prazo, o contrato poderá ser renovado, por igual ou inferior período.</p>
  </div>
<hr /> <p><br/></p>
  <div class="section">
  <strong>  <div class="badge"> &nbsp; CLÁUSULA 3ª – DA RETRIBUIÇÃO (VALOR FIXO)</div> </strong>
    <p style="text-align: justify;">Em retribuição, o CONTRATANTE pagará ao CONTRATADO o valor de <strong>R$ <span class="var">{{valor_total}}</span></strong> (<span class="var">{{valor_total_extenso}}</span>).</p>
    <p style="text-align: justify;"><strong>§ 1º.</strong> Tal valor será pago em parcela única com vencimento em <span class="var">{{vencimento_parcela_unica}}</span>.</p>
    <p style="text-align: justify;"><strong>§ 2º.</strong> O pagamento será realizado por <span class="var">{{forma_pagamento}}</span>, até a data de vencimento pactuada.</p>
    <p style="text-align: justify;"><strong>§ 3º.</strong> Em caso de atraso, incidirá multa moratória de <span class="var">{{multa_percentual}}</span>% sobre o valor devido, acrescida de juros de 1% ao mês, pro rata die, e correção monetária.</p>
  </div>
<hr /> <p><br/></p>
  <div class="section">
   <strong> <div class="badge"> &nbsp; CLÁUSULA 4ª – DAS OBRIGAÇÕES DO CONTRATADO</div> </strong>
    <p style="text-align: justify;">I. Prestar os serviços com dedicação e seriedade; II. Respeitar normas técnicas e segurança; III. Fornecer notas fiscais (se aplicável); IV. Arcar com tributos; V. Manter sigilo.</p>
  </div>
<hr /> <p><br/></p>
  <div class="section">
  <strong>  <div class="badge"> &nbsp; CLÁUSULA 5ª – DAS OBRIGAÇÕES DO CONTRATANTE</div> </strong>
    <p style="text-align: justify;">
    I. Fornecer informações;
     II. Efetuar pagamentos; 
     III. Comunicar reclamações;
     IV. Arcar com tributos que lhe competirem.</p>
  </div>
<hr /> <p><br/></p>
  <div class="section">
<strong>    <div class="badge"> &nbsp; CLÁUSULA 6ª – DA RESCISÃO</div> </strong>
    <p style="text-align: justify;">As partes poderão rescindir mediante aviso prévio, conforme prazo acordado, sem prejuízo de acerto de valores proporcionais e obrigações pendentes.</p>
  </div>
<hr /> <p><br/></p>
  <div class="section">
  <strong>  <div class="badge"> &nbsp; CLÁUSULA 7ª – DO DESCUMPRIMENTO</div> </strong>
    <p style="text-align: justify;">O descumprimento ensejará rescisão por justa causa e multa de <span class="var">{{multa_percentual}}</span>% da retribuição total, sem prejuízo de perdas e danos.</p>
  </div>
<hr /> <p><br/></p>
  <div class="section">
  <strong>  <div class="badge"> &nbsp; CLÁUSULA 8ª – DO FORO</div> </strong>
    <p style="text-align: justify;">As partes elegem o foro de <span class="var">{{foro_local}}</span> para dirimir litígios.</p>
  </div>

  <div style="margin-top:34px;">
        <p style="text-align: justify;">E, por estarem justas e contratadas, as partes assinam o presente instrumento por meio eletrônico, nos termos da legislação vigente.</p>
    <p style="text-align: justify;"><strong>Local e data:</strong> <span class="var">{{local_cidadeUF}}</span>, <span class="var">{{data_diamesano}}</span></p>
  </div>
</div>
`,
  },

  // -------------------------
  // 2.2 PF + VALOR VARIÁVEL (por hora)
  // -------------------------
  {
  id: "prestacao_servico_pf_valor_variavel_hora",
  category: "Prestação de Serviços",
  title: "Contrato de Prestação de Serviço – PF (Valor Variável por Hora)",
  description:
    "Variação sem dropdown: Contratante PF + Contratado PF, pagamento por hora trabalhada.",
  variables: [
    // CONTRATANTE PF
    "contratante_pf_nome",
    "contratante_pf_nacionalidade",
    "contratante_pf_estado_civil",
    "contratante_pf_cpf",
    "contratante_pf_doc_tipo",
    "contratante_pf_doc_numero",
    "contratante_pf_doc_emissor",
    "contratante_pf_email",
    "contratante_pf_endereco_completo",

    // CONTRATADO PF
    "contratado_pf_nome",
    "contratado_pf_nacionalidade",
    "contratado_pf_estado_civil",
    "contratado_pf_cpf",
    "contratado_pf_doc_tipo",
    "contratado_pf_doc_numero",
    "contratado_pf_doc_emissor",
    "contratado_pf_email",
    "contratado_pf_endereco_completo",

    // OBJETO / PRAZO
    "servicos_descricao",
    "prazo_meses",
    "data_inicio",

    // PAGAMENTO VARIÁVEL (HORA)
    "valor_hora",
    "valor_hora_extenso",
    "dia_pagamento_horas",
    "dia_pagamento_horas_extenso",
    "forma_pagamento",

    // MULTA / LOCAL
    "multa_percentual",
    "foro_local",
    "local_assinatura",
    "data_assinatura_extenso",
  ],
  content: `
<div style="font-family: Arial, sans-serif; color:#000; line-height:1.7; padding:40px;">

  <h2 style="text-align: center;">
    <strong>CONTRATO DE PRESTAÇÃO DE SERVIÇO</strong>
  </h2>

  <hr />
  <p><br/></p>

  <p><strong>CONTRATANTE</strong></p>
  <p style="text-align: justify;">
    <strong>{{contratante_pf_nome}}</strong>, <strong>{{contratante_pf_nacionalidade}}</strong>,
    <strong>{{contratante_pf_estado_civil}}</strong>, CPF nº <strong>{{contratante_pf_cpf}}</strong>,
    <strong>{{contratante_pf_doc_tipo}}</strong> nº <strong>{{contratante_pf_doc_numero}}</strong>,
    expedida por <strong>{{contratante_pf_doc_emissor}}</strong>,
    e-mail <strong>{{contratante_pf_email}}</strong>,
    com endereço em <strong>{{contratante_pf_endereco_completo}}</strong>.
  </p>

  <p><strong>CONTRATADO</strong></p>
  <p style="text-align: justify;">
    <strong>{{contratado_pf_nome}}</strong>, <strong>{{contratado_pf_nacionalidade}}</strong>,
    <strong>{{contratado_pf_estado_civil}}</strong>, CPF nº <strong>{{contratado_pf_cpf}}</strong>,
    <strong>{{contratado_pf_doc_tipo}}</strong> nº <strong>{{contratado_pf_doc_numero}}</strong>,
    expedida por <strong>{{contratado_pf_doc_emissor}}</strong>,
    e-mail <strong>{{contratado_pf_email}}</strong>,
    com endereço em <strong>{{contratado_pf_endereco_completo}}</strong>.
  </p>

  <p style="text-align: justify;">
    As partes acima elencadas firmam entre si o presente Contrato de Prestação de Serviço,
    conforme cláusulas a seguir.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>CLÁUSULA 1ª – DO OBJETO</strong></p>
  <p style="text-align: justify;">
    O CONTRATADO se compromete a prestar ao CONTRATANTE os seguintes serviços:
    <strong>{{servicos_descricao}}</strong>.
  </p>
  <p style="text-align: justify;">
    <strong>Parágrafo único.</strong> Os serviços serão prestados com total autonomia, liberdade de horário,
    sem pessoalidade e sem qualquer subordinação ao CONTRATANTE.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>CLÁUSULA 2ª – DO PRAZO</strong></p>
  <p style="text-align: justify;">
    Este contrato tem prazo de <strong>{{prazo_meses}}</strong>, com início em <strong>{{data_inicio}}</strong>.
  </p>
  <p style="text-align: justify;">
    <strong>Parágrafo único.</strong> Ao final deste prazo, o contrato poderá ser renovado, por igual ou inferior período.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>CLÁUSULA 3ª – DA RETRIBUIÇÃO (VALOR VARIÁVEL POR HORA)</strong></p>
  <p style="text-align: justify;">
    Em retribuição, o CONTRATANTE pagará ao CONTRATADO <strong>R$ {{valor_hora}}</strong>
    (<strong>{{valor_hora_extenso}}</strong>) por hora de serviço prestado.
  </p>
  <p style="text-align: justify;">
    <strong>§ 1º.</strong> As horas serão apuradas mensalmente e o pagamento ocorrerá até o dia
    <strong>{{dia_pagamento_horas}}</strong> (<strong>{{dia_pagamento_horas_extenso}}</strong>) do mês subsequente ao vencido,
    mediante envio de relatório/fatura pelo CONTRATADO.
  </p>
  <p style="text-align: justify;">
    <strong>§ 2º.</strong> O pagamento será realizado por <strong>{{forma_pagamento}}</strong>.
  </p>
  <p style="text-align: justify;">
    <strong>§ 3º.</strong> Em caso de atraso, incidirá multa moratória de <strong>{{multa_percentual}}</strong>%
    sobre o valor devido, acrescida de juros e correção monetária.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>CLÁUSULA 4ª – DAS OBRIGAÇÕES DO CONTRATADO</strong></p>
  <p style="text-align: justify;">
    I. Prestar os serviços com dedicação e seriedade;<br/>
    II. Respeitar normas técnicas e de segurança;<br/>
    III. Fornecer notas fiscais (se aplicável);<br/>
    IV. Arcar com tributos que lhe couberem;<br/>
    V. Manter sigilo sobre informações da CONTRATANTE.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>CLÁUSULA 5ª – DAS OBRIGAÇÕES DO CONTRATANTE</strong></p>
  <p style="text-align: justify;">
    I. Fornecer informações e materiais necessários ao serviço;<br/>
    II. Efetuar pagamentos nos prazos acordados;<br/>
    III. Comunicar reclamações e solicitações de ajuste;<br/>
    IV. Arcar com tributos que lhe competirem.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>CLÁUSULA 6ª – DA RESCISÃO</strong></p>
  <p style="text-align: justify;">
    As partes poderão rescindir o contrato mediante aviso prévio, conforme prazo acordado,
    sem prejuízo de acerto de valores proporcionais e obrigações pendentes.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>CLÁUSULA 8ª – DO DESCUMPRIMENTO</strong></p>
  <p style="text-align: justify;">
    O descumprimento de qualquer cláusula ensejará rescisão por justa causa e multa de
    <strong>{{multa_percentual}}</strong>% da retribuição total apurada, sem prejuízo de perdas e danos.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>CLÁUSULA 9ª – DO FORO</strong></p>
  <p style="text-align: justify;">
    As partes elegem o foro de <strong>{{foro_local}}</strong> para dirimir litígios.
  </p>

  <hr />
  <p><br/></p>

  <p style="text-align: justify;">
    E, por estarem justas e contratadas, as partes assinam o presente instrumento por meio eletrônico,
    nos termos da legislação vigente.
  </p>
  <p style="text-align: justify;">
    <strong>Local e data:</strong> <strong>{{local_assinatura}}</strong>, <strong>{{data_assinatura_extenso}}</strong>
  </p>

</div>
`,
},




  // -------------------------
  // 2.3 PJ + VALOR FIXO
  // -------------------------
  {
  id: "prestacao_servico_pj_valor_fixo",
  category: "Prestação de Serviços",
  title: "Contrato de Prestação de Serviço – PJ (Valor Fixo)",
  description:
    "Variação sem dropdown: Contratante PJ + Contratado PJ, pagamento fixo em parcela única.",
  variables: [
    // CONTRATANTE PJ
    "contratante_razao_social",
    "contratante_nome_fantasia",
    "contratante_cnpj",
    "contratante_email",
    "contratante_endereco_completo",
    "contratante_rep_nome",
    "contratante_rep_cargo",
    "contratante_rep_cpf",
    "contratante_rep_doc_tipo",
    "contratante_rep_doc_numero",
    "contratante_rep_doc_emissor",

    // CONTRATADO PJ
    "contratado_razao_social",
    "contratado_nome_fantasia",
    "contratado_cnpj",
    "contratado_email",
    "contratado_endereco_completo",
    "contratado_rep_nome",
    "contratado_rep_cargo",
    "contratado_rep_cpf",
    "contratado_rep_doc_tipo",
    "contratado_rep_doc_numero",
    "contratado_rep_doc_emissor",

    // OBJETO / PRAZO
    "servicos_descricao",
    "prazo_meses",
    "data_inicio",

    // PAGAMENTO FIXO
    "valor_total",
    "valor_total_extenso",
    "vencimento_parcela_unica",
    "forma_pagamento",

    // MULTA / LOCAL
    "multa_percentual",
    "foro_local",
    "local_assinatura",
    "data_assinatura_extenso",
  ],
  content: `
<div style="font-family: Arial, sans-serif; color:#000; line-height:1.7; padding:40px;">

  <h2 style="text-align: center;">
    <strong>CONTRATO DE PRESTAÇÃO DE SERVIÇO</strong>
  </h2>

  <hr />
  <p><br/></p>

  <p><strong>CONTRATANTE</strong></p>
  <p style="text-align: justify;">
    <strong>{{contratante_razao_social}}</strong>,
    <strong>{{contratante_nome_fantasia}}</strong>,
    CNPJ nº <strong>{{contratante_cnpj}}</strong>,
    e-mail <strong>{{contratante_email}}</strong>,
    com sede em <strong>{{contratante_endereco_completo}}</strong>,
    neste ato representada por <strong>{{contratante_rep_nome}}</strong>,
    na qualidade de <strong>{{contratante_rep_cargo}}</strong>,
    CPF nº <strong>{{contratante_rep_cpf}}</strong>,
    <strong>{{contratante_rep_doc_tipo}}</strong> nº <strong>{{contratante_rep_doc_numero}}</strong>,
    expedida por <strong>{{contratante_rep_doc_emissor}}</strong>.
  </p>

  <p><strong>CONTRATADO</strong></p>
  <p style="text-align: justify;">
    <strong>{{contratado_razao_social}}</strong>,
    <strong>{{contratado_nome_fantasia}}</strong>,
    CNPJ nº <strong>{{contratado_cnpj}}</strong>,
    e-mail <strong>{{contratado_email}}</strong>,
    com sede em <strong>{{contratado_endereco_completo}}</strong>,
    neste ato representada por <strong>{{contratado_rep_nome}}</strong>,
    na qualidade de <strong>{{contratado_rep_cargo}}</strong>,
    CPF nº <strong>{{contratado_rep_cpf}}</strong>,
    <strong>{{contratado_rep_doc_tipo}}</strong> nº <strong>{{contratado_rep_doc_numero}}</strong>,
    expedida por <strong>{{contratado_rep_doc_emissor}}</strong>.
  </p>

  <p style="text-align: justify;">
    As partes acima elencadas firmam entre si o presente Contrato de Prestação de Serviço,
    conforme cláusulas a seguir.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>CLÁUSULA 1ª – DO OBJETO</strong></p>
  <p style="text-align: justify;">
    O CONTRATADO se compromete a prestar ao CONTRATANTE os seguintes serviços:
    <strong>{{servicos_descricao}}</strong>.
  </p>
  <p style="text-align: justify;">
    <strong>Parágrafo único.</strong> Os serviços serão prestados com total autonomia, liberdade de horário,
    sem pessoalidade e sem qualquer subordinação ao CONTRATANTE.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>CLÁUSULA 2ª – DO PRAZO</strong></p>
  <p style="text-align: justify;">
    Este contrato tem prazo de <strong>{{prazo_meses}}</strong>, com início em <strong>{{data_inicio}}</strong>.
  </p>
  <p style="text-align: justify;">
    <strong>Parágrafo único.</strong> Ao final deste prazo, o contrato poderá ser renovado, por igual ou inferior período.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>CLÁUSULA 3ª – DA RETRIBUIÇÃO (VALOR FIXO)</strong></p>
  <p style="text-align: justify;">
    Em retribuição, o CONTRATANTE pagará ao CONTRATADO o valor de
    <strong>R$ {{valor_total}}</strong> (<strong>{{valor_total_extenso}}</strong>).
  </p>
  <p style="text-align: justify;">
    <strong>§ 1º.</strong> Tal valor será pago em parcela única com vencimento em
    <strong>{{vencimento_parcela_unica}}</strong>.
  </p>
  <p style="text-align: justify;">
    <strong>§ 2º.</strong> O pagamento será realizado por <strong>{{forma_pagamento}}</strong>, até a data de vencimento pactuada.
  </p>
  <p style="text-align: justify;">
    <strong>§ 3º.</strong> Em caso de atraso, incidirá multa moratória de <strong>{{multa_percentual}}</strong>%
    sobre o valor devido, acrescida de juros e correção monetária.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>CLÁUSULA 4ª – DAS OBRIGAÇÕES DO CONTRATADO</strong></p>
  <p style="text-align: justify;">
    I. Prestar os serviços com dedicação e seriedade;<br/>
    II. Respeitar normas técnicas e de segurança;<br/>
    III. Fornecer notas fiscais (se aplicável);<br/>
    IV. Arcar com tributos que lhe couberem;<br/>
    V. Manter sigilo sobre informações do CONTRATANTE.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>CLÁUSULA 5ª – DAS OBRIGAÇÕES DO CONTRATANTE</strong></p>
  <p style="text-align: justify;">
    I. Fornecer informações e materiais necessários ao serviço;<br/>
    II. Efetuar pagamentos nos prazos acordados;<br/>
    III. Comunicar reclamações e solicitações de ajuste;<br/>
    IV. Arcar com tributos que lhe competirem.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>CLÁUSULA 6ª – DA RESCISÃO</strong></p>
  <p style="text-align: justify;">
    As partes poderão rescindir o contrato mediante aviso prévio, conforme prazo acordado,
    sem prejuízo de acerto de valores proporcionais e obrigações pendentes.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>CLÁUSULA 7ª – DO DESCUMPRIMENTO</strong></p>
  <p style="text-align: justify;">
    O descumprimento de qualquer cláusula ensejará rescisão por justa causa e multa de
    <strong>{{multa_percentual}}</strong>% da retribuição total, sem prejuízo de perdas e danos.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>CLÁUSULA 8ª – DO FORO</strong></p>
  <p style="text-align: justify;">
    As partes elegem o foro de <strong>{{foro_local}}</strong> para dirimir litígios.
  </p>

  <hr />
  <p><br/></p>

  <p style="text-align: justify;">
    E, por estarem justas e contratadas, as partes assinam o presente instrumento por meio eletrônico,
    nos termos da legislação vigente.
  </p>
  <p style="text-align: justify;">
    <strong>Local e data:</strong> <strong>{{local_assinatura}}</strong>, <strong>{{data_assinatura_extenso}}</strong>
  </p>

</div>
`,
},

  // -------------------------
  // 2.4 PJ + VALOR VARIÁVEL (mensal)
  // -------------------------
 {
  id: "prestacao_servico_pj_valor_variavel_mensal",
  category: "Prestação de Serviços",
  title: "Contrato de Prestação de Serviço – PJ (Mensalidade)",
  description:
    "Variação sem dropdown: Contratante PJ + Contratado PJ, pagamento mensal recorrente.",
  variables: [
    // CONTRATANTE PJ
    "contratante_razao_social",
    "contratante_nome_fantasia",
    "contratante_cnpj",
    "contratante_email",
    "contratante_endereco_completo",
    "contratante_rep_nome",
    "contratante_rep_cargo",
    "contratante_rep_cpf",
    "contratante_rep_doc_tipo",
    "contratante_rep_doc_numero",
    "contratante_rep_doc_emissor",

    // CONTRATADO PJ
    "contratado_razao_social",
    "contratado_nome_fantasia",
    "contratado_cnpj",
    "contratado_email",
    "contratado_endereco_completo",
    "contratado_rep_nome",
    "contratado_rep_cargo",
    "contratado_rep_cpf",
    "contratado_rep_doc_tipo",
    "contratado_rep_doc_numero",
    "contratado_rep_doc_emissor",

    // OBJETO / PRAZO
    "servicos_descricao",
    "prazo_meses",
    "data_inicio",

    // PAGAMENTO MENSAL
    "valor_mensal",
    "valor_mensal_extenso",
    "dia_pagamento_mensal",
    "dia_pagamento_mensal_extenso",
    "forma_pagamento",

    // MULTA / LOCAL
    "multa_percentual",
    "foro_local",
    "local_assinatura",
    "data_assinatura_extenso",
  ],
  content: `
<div style="font-family: Arial, sans-serif; color:#000; line-height:1.7; padding:40px;">

  <h2 style="text-align: center;">
    <strong>CONTRATO DE PRESTAÇÃO DE SERVIÇO</strong>
  </h2>

  <hr />
  <p><br/></p>

  <p><strong>CONTRATANTE</strong></p>
  <p style="text-align: justify;">
    <strong>{{contratante_razao_social}}</strong>,
    <strong>{{contratante_nome_fantasia}}</strong>,
    CNPJ nº <strong>{{contratante_cnpj}}</strong>,
    e-mail <strong>{{contratante_email}}</strong>,
    com sede em <strong>{{contratante_endereco_completo}}</strong>,
    neste ato representada por <strong>{{contratante_rep_nome}}</strong>,
    na qualidade de <strong>{{contratante_rep_cargo}}</strong>,
    CPF nº <strong>{{contratante_rep_cpf}}</strong>,
    <strong>{{contratante_rep_doc_tipo}}</strong> nº <strong>{{contratante_rep_doc_numero}}</strong>,
    expedida por <strong>{{contratante_rep_doc_emissor}}</strong>.
  </p>

  <p><strong>CONTRATADO</strong></p>
  <p style="text-align: justify;">
    <strong>{{contratado_razao_social}}</strong>,
    <strong>{{contratado_nome_fantasia}}</strong>,
    CNPJ nº <strong>{{contratado_cnpj}}</strong>,
    e-mail <strong>{{contratado_email}}</strong>,
    com sede em <strong>{{contratado_endereco_completo}}</strong>,
    neste ato representada por <strong>{{contratado_rep_nome}}</strong>,
    na qualidade de <strong>{{contratado_rep_cargo}}</strong>,
    CPF nº <strong>{{contratado_rep_cpf}}</strong>,
    <strong>{{contratado_rep_doc_tipo}}</strong> nº <strong>{{contratado_rep_doc_numero}}</strong>,
    expedida por <strong>{{contratado_rep_doc_emissor}}</strong>.
  </p>

  <p style="text-align: justify;">
    As partes acima elencadas firmam entre si o presente Contrato de Prestação de Serviço,
    conforme cláusulas a seguir.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>CLÁUSULA 1ª – DO OBJETO</strong></p>
  <p style="text-align: justify;">
    O CONTRATADO se compromete a prestar ao CONTRATANTE os seguintes serviços:
    <strong>{{servicos_descricao}}</strong>.
  </p>
  <p style="text-align: justify;">
    <strong>Parágrafo único.</strong> Os serviços serão prestados com total autonomia, liberdade de horário,
    sem pessoalidade e sem qualquer subordinação ao CONTRATANTE.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>CLÁUSULA 2ª – DO PRAZO</strong></p>
  <p style="text-align: justify;">
    Este contrato tem prazo de <strong>{{prazo_meses}}</strong>, com início em <strong>{{data_inicio}}</strong>.
  </p>
  <p style="text-align: justify;">
    <strong>Parágrafo único.</strong> Ao final deste prazo, o contrato poderá ser renovado, por igual ou inferior período.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>CLÁUSULA 3ª – DA RETRIBUIÇÃO (MENSALIDADE)</strong></p>
  <p style="text-align: justify;">
    Em retribuição, o CONTRATADO receberá do CONTRATANTE a quantia mensal de
    <strong>R$ {{valor_mensal}}</strong> (<strong>{{valor_mensal_extenso}}</strong>),
    a ser paga até o dia <strong>{{dia_pagamento_mensal}}</strong>
    (<strong>{{dia_pagamento_mensal_extenso}}</strong>) do mês subsequente ao vencido.
  </p>
  <p style="text-align: justify;">
    <strong>§ 1º.</strong> O pagamento será realizado por <strong>{{forma_pagamento}}</strong>, até a data de vencimento pactuada.
  </p>
  <p style="text-align: justify;">
    <strong>§ 2º.</strong> Em caso de atraso, incidirá multa moratória de <strong>{{multa_percentual}}</strong>%
    sobre o valor devido, acrescida de juros e correção monetária.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>CLÁUSULA 4ª – DAS OBRIGAÇÕES DO CONTRATADO</strong></p>
  <p style="text-align: justify;">
    I. Prestar os serviços com dedicação e seriedade;<br/>
    II. Respeitar normas técnicas e de segurança;<br/>
    III. Fornecer notas fiscais (se aplicável);<br/>
    IV. Arcar com tributos que lhe couberem;<br/>
    V. Manter sigilo sobre informações do CONTRATANTE.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>CLÁUSULA 5ª – DAS OBRIGAÇÕES DO CONTRATANTE</strong></p>
  <p style="text-align: justify;">
    I. Fornecer informações e materiais necessários ao serviço;<br/>
    II. Efetuar pagamentos nos prazos acordados;<br/>
    III. Comunicar reclamações e solicitações de ajuste;<br/>
    IV. Arcar com tributos que lhe competirem.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>CLÁUSULA 6ª – DA RESCISÃO</strong></p>
  <p style="text-align: justify;">
    As partes poderão rescindir o contrato mediante aviso prévio, conforme prazo acordado,
    sem prejuízo de acerto de valores proporcionais e obrigações pendentes.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>CLÁUSULA 7ª – DO DESCUMPRIMENTO</strong></p>
  <p style="text-align: justify;">
    O descumprimento ensejará rescisão por justa causa e multa de
    <strong>{{multa_percentual}}</strong>% da retribuição total, sem prejuízo de perdas e danos.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>CLÁUSULA 8ª – DO FORO</strong></p>
  <p style="text-align: justify;">
    As partes elegem o foro de <strong>{{foro_local}}</strong> para dirimir litígios.
  </p>

  <hr />
  <p><br/></p>

  <p style="text-align: justify;">
    E, por estarem justas e contratadas, as partes assinam o presente instrumento por meio eletrônico,
    nos termos da legislação vigente.
  </p>
  <p style="text-align: justify;">
    <strong>Local e data:</strong> <strong>{{local_assinatura}}</strong>, <strong>{{data_assinatura_extenso}}</strong>
  </p>

</div>
`,
},

];
