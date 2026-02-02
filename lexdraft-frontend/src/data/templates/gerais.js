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

export const gerais_templates = [  

    {
  id: "cessao_direitos_propriedade_intelectual",
  category: "Gerais",
  title: "Contrato de Cessão de Direitos de Propriedade Intelectual",
  description:
    "Modelo para cessão total e definitiva de direitos patrimoniais de propriedade intelectual, com exclusividade e abrangência mundial.",

  variables: [
    // CEDENTE
    "cedente_nome_completo",
    "cedente_nacionalidade",
    "cedente_estado_civil",
    "cedente_profissao",
    "cedente_doc_tipo",
    "cedente_doc_numero",
    "cedente_cpf_cnpj",
    "cedente_endereco_completo",

    // CESSIONÁRIA
    "cessionaria_razao_social",
    "cessionaria_tipo_pessoa",
    "cessionaria_cnpj_cpf",
    "cessionaria_endereco_completo",
    "cessionaria_rep_nome",
    "cessionaria_rep_cargo",
    "cessionaria_rep_doc_tipo",
    "cessionaria_rep_doc_numero",

    // OBJETO
    "descricao_projeto_ou_obra",

    // REMUNERAÇÃO
    "valor_cessao",
    "valor_cessao_extenso",
    "forma_pagamento",

    // FORO / ASSINATURA
    "foro_comarca",
    "numero_vias",
    "local_assinatura",
    "data_assinatura",
  ],

  content: `
<div>

  <h2 style="text-align: center;">
    <strong>CONTRATO DE CESSÃO DE DIREITOS DE PROPRIEDADE INTELECTUAL</strong>
  </h2>

  <p style="text-align: center;">
    Instrumento particular de cessão total e definitiva de direitos patrimoniais de propriedade intelectual.
  </p>

  <hr />
  <p><br/></p>

  <p style="text-align: justify;">
    Pelo presente instrumento particular, de um lado:
  </p>

  <p style="text-align: justify;">
    <strong>CEDENTE:</strong>
    <strong>{{cedente_nome_completo}}</strong>,
    {{cedente_nacionalidade}},
    {{cedente_estado_civil}},
    {{cedente_profissao}},
    portador(a) do {{cedente_doc_tipo}} nº <strong>{{cedente_doc_numero}}</strong>,
    inscrito(a) no CPF/CNPJ sob o nº <strong>{{cedente_cpf_cnpj}}</strong>,
    com endereço em <strong>{{cedente_endereco_completo}}</strong>.
  </p>

  <p style="text-align: justify;">
    E, de outro lado:
  </p>

  <p style="text-align: justify;">
    <strong>CESSIONÁRIA:</strong>
    <strong>{{cessionaria_razao_social}}</strong>,
    pessoa {{cessionaria_tipo_pessoa}},
    inscrita no CNPJ/CPF sob o nº <strong>{{cessionaria_cnpj_cpf}}</strong>,
    com sede/endereço em <strong>{{cessionaria_endereco_completo}}</strong>,
    neste ato representada por <strong>{{cessionaria_rep_nome}}</strong>,
    {{cessionaria_rep_cargo}},
    portador(a) do {{cessionaria_rep_doc_tipo}} nº
    <strong>{{cessionaria_rep_doc_numero}}</strong>.
  </p>

  <p>
    CEDENTE e CESSIONÁRIA, quando em conjunto denominadas <strong>“Partes”</strong>,
    resolvem celebrar o presente Contrato de Cessão de Direitos de Propriedade Intelectual,
    que se regerá pelas cláusulas e condições abaixo.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>1 — CLÁUSULA PRIMEIRA — DO OBJETO</strong></p>

  <p style="text-align: justify;">
    1.1. O presente contrato tem por objeto a cessão total, definitiva, irrevogável e irretratável
    à CESSIONÁRIA de todos os direitos patrimoniais de propriedade intelectual, atuais e futuros,
    sobre as obras, criações, conteúdos, materiais, desenvolvimentos, invenções, projetos,
    softwares, códigos-fonte, documentações, layouts, métodos, processos, know-how, textos,
    ilustrações, designs, bases de dados e demais criações intelectuais relacionadas a
    <strong>{{descricao_projeto_ou_obra}}</strong>, doravante denominadas <strong>“Obras”</strong>.
  </p>

  <p style="text-align: justify;">
    1.2. A cessão abrange todos os direitos patrimoniais previstos em lei, incluindo reprodução,
    edição, adaptação, modificação, distribuição, licenciamento, comercialização e quaisquer
    formas de exploração econômica, em qualquer meio ou suporte.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>2 — CLÁUSULA SEGUNDA — DO PRAZO E TERRITÓRIO</strong></p>

  <p style="text-align: justify;">
    2.1. A cessão é realizada em caráter definitivo, pelo prazo máximo de proteção legal.
  </p>

  <p style="text-align: justify;">
    2.2. A cessão possui abrangência territorial mundial, sem qualquer limitação geográfica.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>3 — CLÁUSULA TERCEIRA — DA EXCLUSIVIDADE</strong></p>

  <p style="text-align: justify;">
    3.1. A cessão é realizada em caráter exclusivo, comprometendo-se o(a) CEDENTE a não utilizar,
    ceder ou explorar as Obras, no todo ou em parte, sem autorização expressa da CESSIONÁRIA.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>4 — CLÁUSULA QUARTA — DA REMUNERAÇÃO</strong></p>

  <p style="text-align: justify;">
    4.1. Pela cessão dos direitos, a CESSIONÁRIA pagará ao(à) CEDENTE o valor de
    <strong>R$ {{valor_cessao}}</strong>
    (<strong>{{valor_cessao_extenso}}</strong>),
    conforme a seguinte forma de pagamento:
    <strong>{{forma_pagamento}}</strong>.
  </p>

  <p style="text-align: justify;">
    4.2. O valor ajustado é pleno e definitivo, não sendo devidos royalties ou quaisquer valores adicionais.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>5 — CLÁUSULA QUINTA — DOS DIREITOS MORAIS</strong></p>

  <p style="text-align: justify;">
    5.1. Os direitos morais do(a) CEDENTE permanecem resguardados nos termos da lei.
  </p>

  <p style="text-align: justify;">
    5.2. O(a) CEDENTE autoriza a CESSIONÁRIA a realizar adaptações, modificações e integrações,
    inclusive sem menção de autoria, quando necessário.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>6 — CLÁUSULA SEXTA — DAS DECLARAÇÕES E GARANTIAS</strong></p>

  <p style="text-align: justify;">
    6.1. O(a) CEDENTE declara ser o(a) legítimo(a) titular das Obras, garantindo que não há
    violação de direitos de terceiros.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>7 — CLÁUSULA SÉTIMA — DA RESPONSABILIDADE</strong></p>

  <p style="text-align: justify;">
    7.1. O(a) CEDENTE obriga-se a indenizar a CESSIONÁRIA por quaisquer prejuízos decorrentes
    de reivindicações de terceiros.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>8 — CLÁUSULA OITAVA — DA CONFIDENCIALIDADE</strong></p>

  <p style="text-align: justify;">
    8.1. O(a) CEDENTE compromete-se a manter sigilo sobre todas as informações da CESSIONÁRIA.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>9 — CLÁUSULA NONA — DA IRREVOGABILIDADE</strong></p>

  <p style="text-align: justify;">
    9.1. O presente contrato é celebrado em caráter irrevogável e irretratável.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>10 — CLÁUSULA DÉCIMA — DO FORO</strong></p>

  <p style="text-align: justify;">
    10.1. Fica eleito o foro da comarca de <strong>{{foro_comarca}}</strong>.
  </p>

  <hr />
  <p><br/></p>

  <p>
    E, por estarem assim justas e contratadas, as Partes assinam o presente instrumento
    em <strong>{{numero_vias}}</strong> vias de igual teor.
  </p>

  <p>
    <strong>{{local_assinatura}}</strong>,
    <strong>{{data_assinatura}}</strong>.
  </p>

</div>
`,
},


{
  id: "autorizacao_uso_imagem_voz_nome",
  category: "Gerais",
  title: "Termo/Contrato de Autorização de Uso de Imagem",
  description:
    "Modelo para autorização de uso de imagem, voz e nome, com finalidades, meios de veiculação, prazo, território, revogação, LGPD e responsabilidades.",

  variables: [
    // AUTORIZANTE (CEDENTE / TITULAR)
    "autorizante_nome_completo",
    "autorizante_nacionalidade",
    "autorizante_estado_civil",
    "autorizante_profissao",
    "autorizante_doc_tipo",
    "autorizante_doc_numero",
    "autorizante_cpf",
    "autorizante_endereco_completo",

    // AUTORIZADA (EMPRESA/CONTRATANTE)
    "autorizada_razao_social_ou_nome",
    "autorizada_cnpj_cpf",
    "autorizada_endereco_completo",
    "autorizada_rep_nome",
    "autorizada_rep_cargo",
    "autorizada_rep_doc_tipo",
    "autorizada_rep_doc_numero",
    "autorizada_rep_cpf",

    // OBJETO / CAPTAÇÃO
    "descricao_projeto_ou_campanha",
    "local_captacao",
    "datas_captacao",
    "meios_captacao",

    // FINALIDADES
    "finalidades",

    // ABRANGÊNCIA / PRAZO
    "carater_autorizacao",
    "exclusivo_ou_nao",
    "territorio",
    "prazo_autorizacao",
    "prazo_padrao_meses",

    // REMUNERAÇÃO (SE APLICÁVEL)
    "valor",
    "valor_extenso",
    "forma_pagamento",

    // DECLARAÇÕES
    "obs_exclusividade",

    // REVOGAÇÃO / REMOÇÃO
    "revogavel_ou_irrevogavel",
    "prazo_remocao",

    // MENOR / RESPONSÁVEL (SE APLICÁVEL)
    "resp_nome",
    "resp_nacionalidade",
    "resp_estado_civil",
    "resp_profissao",
    "resp_doc_tipo",
    "resp_doc_numero",
    "resp_cpf",
    "resp_endereco",

    // FORO / ASSINATURA
    "foro",
    "num_vias",
    "cidade",
    "data",
  ],

  content: `
<div>

  <h2 style="text-align: center;">
    <strong>TERMO/CONTRATO DE AUTORIZAÇÃO DE USO DE IMAGEM, VOZ E NOME</strong>
  </h2>

  <p style="text-align: center;">
    Instrumento particular para autorização de uso de imagem, voz e nome, para fins lícitos e determinados.
  </p>

  <hr />
  <p><br/></p>

  <p style="text-align: justify;">
    Pelo presente instrumento particular, de um lado:
  </p>

  <p style="text-align: justify;">
    <strong>CEDENTE / TITULAR DA IMAGEM (“AUTORIZANTE”):</strong>
    <strong>{{autorizante_nome_completo}}</strong>,
    {{autorizante_nacionalidade}},
    {{autorizante_estado_civil}},
    {{autorizante_profissao}},
    portador(a) do {{autorizante_doc_tipo}} nº
    <strong>{{autorizante_doc_numero}}</strong>,
    inscrito(a) no CPF nº <strong>{{autorizante_cpf}}</strong>,
    residente e domiciliado(a) em
    <strong>{{autorizante_endereco_completo}}</strong>.
  </p>

  <p style="text-align: justify;">
    E, de outro lado:
  </p>

  <p style="text-align: justify;">
    <strong>AUTORIZADA (“CONTRATANTE/EMPRESA”):</strong>
    <strong>{{autorizada_razao_social_ou_nome}}</strong>,
    inscrita no CNPJ/CPF sob nº <strong>{{autorizada_cnpj_cpf}}</strong>,
    com sede/endereço em <strong>{{autorizada_endereco_completo}}</strong>,
    neste ato representada por <strong>{{autorizada_rep_nome}}</strong>,
    {{autorizada_rep_cargo}},
    portador(a) do {{autorizada_rep_doc_tipo}} nº
    <strong>{{autorizada_rep_doc_numero}}</strong>,
    CPF nº <strong>{{autorizada_rep_cpf}}</strong>.
  </p>

  <p style="text-align: justify;">
    AUTORIZANTE e AUTORIZADA, em conjunto, <strong>“Partes”</strong>, resolvem celebrar o presente
    Termo/Contrato de Autorização de Uso de Imagem, Voz e Nome, que se regerá pelas cláusulas abaixo
    e pela legislação aplicável, especialmente o art. 20 do Código Civil e normas correlatas.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>1 — CLÁUSULA PRIMEIRA — DO OBJETO</strong></p>

  <p style="text-align: justify;">
    1.1. O(a) AUTORIZANTE autoriza, de forma livre, consciente e informada, o uso de sua
    <strong>imagem</strong> (fotografias, vídeos e gravações), <strong>voz</strong> e <strong>nome</strong>,
    captados e/ou fornecidos no contexto de
    <strong>{{descricao_projeto_ou_campanha}}</strong>, para as finalidades descritas neste Contrato.
  </p>

  <p style="text-align: justify;">
    1.2. A autorização abrange materiais captados em
    <strong>{{local_captacao}}</strong>, na(s) data(s)
    <strong>{{datas_captacao}}</strong>, por meio de
    <strong>{{meios_captacao}}</strong>.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>2 — CLÁUSULA SEGUNDA — FINALIDADES E FORMAS DE UTILIZAÇÃO</strong></p>

  <p style="text-align: justify;">
    2.1. A AUTORIZADA poderá utilizar a imagem/voz/nome do(a) AUTORIZANTE para as seguintes finalidades:
    <strong>{{finalidades}}</strong>.
  </p>

  <p style="text-align: justify;">
    2.2. A utilização poderá ocorrer em quaisquer meios e suportes, físicos ou digitais, incluindo:
  </p>

  <p style="text-align: justify;">
    a) website, landing pages e e-mail marketing;<br/>
    b) redes sociais (Instagram, TikTok, Facebook, YouTube, LinkedIn e similares);<br/>
    c) materiais impressos (folders, banners, catálogos, outdoors);<br/>
    d) mídia audiovisual (TV, rádio, streaming, cinema);<br/>
    e) anúncios patrocinados e remarketing;<br/>
    f) apresentações comerciais, propostas, pitch decks e materiais institucionais;<br/>
    g) plataformas de terceiros (marketplaces, imprensa, parceiros).
  </p>

  <p style="text-align: justify;">
    2.3. A AUTORIZADA poderá realizar tratamentos técnicos e edições no material (cortes, ajustes de cor/áudio,
    legendas, vinhetas, trilhas, inserção de logotipos, adaptação de formato e duração), desde que não resultem
    em distorção que atinja honra, reputação, dignidade ou gere contexto manifestamente ofensivo ao(à) AUTORIZANTE.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>3 — CLÁUSULA TERCEIRA — ABRANGÊNCIA, TERRITÓRIO E PRAZO</strong></p>

  <p style="text-align: justify;">
    3.1. A autorização é concedida em caráter <strong>{{carater_autorizacao}}</strong>,
    <strong>{{exclusivo_ou_nao}}</strong>, com abrangência <strong>{{territorio}}</strong>
    e pelo prazo de <strong>{{prazo_autorizacao}}</strong>.
  </p>

  <p style="text-align: justify;">
    3.2. Caso o prazo não seja preenchido, as Partes acordam, por padrão, prazo de
    <strong>{{prazo_padrao_meses}}</strong> meses, contado da assinatura.
  </p>

  <p style="text-align: justify;">
    3.3. Findo o prazo, a AUTORIZADA deverá cessar novas divulgações, ressalvadas as hipóteses do item 3.4.
  </p>

  <p style="text-align: justify;">
    3.4. Materiais já produzidos e veiculados durante a vigência poderão permanecer:
    (a) arquivados para fins de histórico e compliance; (b) em portfólios e registros institucionais;
    (c) em conteúdos já distribuídos a terceiros, quando a remoção não for tecnicamente viável, desde que a
    AUTORIZADA adote esforços razoáveis para despublicação quando possível e solicitado.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>4 — CLÁUSULA QUARTA — REMUNERAÇÃO (SE APLICÁVEL)</strong></p>

  <p style="text-align: justify;">
    4.1. Pela presente autorização, a AUTORIZADA pagará ao(à) AUTORIZANTE o valor de
    <strong>R$ {{valor}}</strong> (<strong>{{valor_extenso}}</strong>), na forma
    <strong>{{forma_pagamento}}</strong>.
  </p>

  <p style="text-align: justify;">
    4.2. Caso a autorização seja gratuita, as Partes reconhecem que não há contraprestação financeira,
    sendo a autorização concedida por liberalidade do(a) AUTORIZANTE.
  </p>

  <p style="text-align: justify;">
    4.3. Salvo ajuste expresso, a remuneração abrange a totalidade do uso autorizado, não sendo devidos
    pagamentos adicionais por veiculações, impulsionamentos, reproduções, mídia paga ou republicações.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>5 — CLÁUSULA QUINTA — DIREITOS DE TERCEIROS</strong></p>

  <p style="text-align: justify;">
    5.1. Se o material contiver trilhas, imagens, marcas ou conteúdos de terceiros, a AUTORIZADA buscará,
    quando aplicável, as licenças necessárias para o uso regular.
  </p>

  <p style="text-align: justify;">
    5.2. O(a) AUTORIZANTE declara que eventuais conteúdos fornecidos por ele(a) são de sua titularidade
    ou que possui permissão para disponibilizá-los.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>6 — CLÁUSULA SEXTA — GARANTIAS E DECLARAÇÕES DO(A) AUTORIZANTE</strong></p>

  <p style="text-align: justify;">
    6.1. O(a) AUTORIZANTE declara que:
    (a) é maior de 18 anos e plenamente capaz; ou, se menor/incapaz, este instrumento será assinado por responsável legal;
    (b) compreendeu o alcance da autorização e assina de forma livre;
    (c) não cedeu a terceiros exclusividade incompatível com este Contrato, salvo se informado previamente:
    <strong>{{obs_exclusividade}}</strong>.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>7 — CLÁUSULA SÉTIMA — LIMITES DE USO E PROTEÇÃO À HONRA/IMAGEM</strong></p>

  <p style="text-align: justify;">
    7.1. É vedado à AUTORIZADA utilizar o material:
    (a) em contexto discriminatório, difamatório, calunioso, injurioso, sexualizado ou ofensivo;
    (b) para promover atividades ilícitas;
    (c) para induzir o público a erro quanto a declarações que o(a) AUTORIZANTE não prestou.
  </p>

  <p style="text-align: justify;">
    7.2. A AUTORIZADA compromete-se a não associar imagem/voz/nome do(a) AUTORIZANTE a temas sensíveis
    sem base real e sem cuidado editorial, especialmente política partidária, religião, saúde e causas controversas,
    salvo autorização específica por escrito.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>8 — CLÁUSULA OITAVA — REVOGAÇÃO E RETIRADA DE CONTEÚDO</strong></p>

  <p style="text-align: justify;">
    8.1. As Partes acordam que a autorização é <strong>{{revogavel_ou_irrevogavel}}</strong> durante o prazo contratado,
    salvo hipótese de uso indevido (Cláusula 7).
  </p>

  <p style="text-align: justify;">
    8.2. Em caso de uso em desconformidade, o(a) AUTORIZANTE poderá exigir correção/retirada, e a AUTORIZADA
    adotará providências em prazo razoável de até <strong>{{prazo_remocao}}</strong> dias úteis, quando tecnicamente possível.
  </p>

  <p style="text-align: justify;">
    8.3. Em caso de revogação válida, o(a) AUTORIZANTE reconhece que conteúdos impressos e campanhas já distribuídas
    podem não ser plenamente recuperáveis, e conteúdos replicados por terceiros podem depender de medidas externas.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>9 — CLÁUSULA NONA — CONFIDENCIALIDADE (OPCIONAL)</strong></p>

  <p style="text-align: justify;">
    9.1. As Partes poderão tratar como confidenciais bastidores, valores, briefings e negociações, exceto quando
    exigido por lei ou por ordem judicial.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>10 — CLÁUSULA DÉCIMA — PROTEÇÃO DE DADOS (LGPD)</strong></p>

  <p style="text-align: justify;">
    10.1. As Partes reconhecem que dados pessoais do(a) AUTORIZANTE poderão ser tratados para execução do Contrato
    e finalidades autorizadas, observando a LGPD (Lei 13.709/2018).
  </p>

  <p style="text-align: justify;">
    10.2. O(a) AUTORIZANTE poderá solicitar informações sobre o tratamento e, quando aplicável, exercer direitos previstos na LGPD,
    observado o limite técnico e legal.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>11 — CLÁUSULA DÉCIMA PRIMEIRA — RESPONSABILIDADE E INDENIZAÇÃO</strong></p>

  <p style="text-align: justify;">
    11.1. A AUTORIZADA responderá por danos decorrentes de uso fora dos limites deste Contrato.
  </p>

  <p style="text-align: justify;">
    11.2. O(a) AUTORIZANTE responderá por direitos de terceiros quando fornecer material que viole direitos autorais/imagem de terceiros,
    devendo indenizar a AUTORIZADA por prejuízos comprovados.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>12 — CLÁUSULA DÉCIMA SEGUNDA — MENOR DE IDADE / RESPONSÁVEL LEGAL (SE APLICÁVEL)</strong></p>

  <p style="text-align: justify;">
    12.1. Caso o(a) AUTORIZANTE seja menor de 18 anos, este Contrato deverá ser assinado por seu responsável legal:
  </p>

  <p style="text-align: justify;">
    <strong>RESPONSÁVEL LEGAL:</strong>
    <strong>{{resp_nome}}</strong>,
    {{resp_nacionalidade}},
    {{resp_estado_civil}},
    {{resp_profissao}},
    {{resp_doc_tipo}} nº <strong>{{resp_doc_numero}}</strong>,
    CPF nº <strong>{{resp_cpf}}</strong>,
    endereço: <strong>{{resp_endereco}}</strong>.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>13 — CLÁUSULA DÉCIMA TERCEIRA — DISPOSIÇÕES GERAIS</strong></p>

  <p style="text-align: justify;">
    13.1. A tolerância não implica renúncia.
  </p>

  <p style="text-align: justify;">
    13.2. Este Contrato é o acordo integral entre as Partes.
  </p>

  <p style="text-align: justify;">
    13.3. Assinatura eletrônica: as Partes reconhecem a validade de assinatura eletrônica e meios digitais,
    inclusive aceite por plataforma, e-mail, token, WhatsApp e evidências de autoria/integridade, quando aplicável.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>14 — CLÁUSULA DÉCIMA QUARTA — FORO</strong></p>

  <p style="text-align: justify;">
    14.1. Fica eleito o foro da Comarca de <strong>{{foro}}</strong>, com renúncia de qualquer outro.
  </p>

  <hr />
  <p><br/></p>

  <p>
    E por estarem justas e contratadas, assinam o presente em
    <strong>{{num_vias}}</strong> vias de igual teor, juntamente com 2 testemunhas.
  </p>

  <p>
    <strong>{{cidade}}</strong>,
    <strong>{{data}}</strong>.
  </p>

</div>
`,
},



]