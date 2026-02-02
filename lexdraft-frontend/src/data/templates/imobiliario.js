import { STYLE } from "./styles";

export const TEMPLATES_IMOBILIARIO = [
  {
    id: "locacao_temporada",
    category: "Imobiliário",
    title: "Contrato de Locação por Temporada",
    description:
      "Contrato de locação por temporada (Lei 8.245/91, art. 48), com cláusulas essenciais e campos variáveis.",

    variables: [
      "logo_url",
      "empresa_nome",

      // LOCADOR
      "nome_locador",
      "nacionalidade_locador",
      "estado_civil_locador",
      "profissao_locador",
      "cpf_locador",
      "rg_locador",
      "endereco_locador",

      // LOCATÁRIO
      "nome_locatario",
      "nacionalidade_locatario",
      "estado_civil_locatario",
      "profissao_locatario",
      "cpf_locatario",
      "rg_locatario",
      "endereco_locatario",

      // IMÓVEL / PRAZO
      "endereco_imovel",
      "finalidade_locacao",
      "quantidade_dias",
      "data_inicio",
      "data_fim",

      // VALORES
      "valor_total",
      "valor_total_extenso",
      "forma_pagamento",
      "data_pagamento",

      // DESPESAS
      "despesas_locatario",
      "despesas_locador",

      // MULTA / FORO / ASSINATURA
      "percentual_multa",
      "cidade_foro",
      "cidade_assinatura",
      "data_assinatura",
    ],

    content: `
<div>

  <h2 style="text-align: center"><strong>CONTRATO DE LOCAÇÃO DE IMÓVEL POR TEMPORADA</strong></h2>
  <p style="text-align: center">Instrumento particular nos termos da Lei nº 8.245/1991 (art. 48).</p>

 <hr />
<p><br/></p>


 <small> <p ><strong>  <small>1 — PARTES CONTRATANTES</small></strong></p> 

  <p>Pelo presente instrumento particular, de um lado:</p>

  <p style="text-align: justify;">
    <strong>1.1. LOCADOR:</strong><br/>
    <strong>{{nome_locador}}</strong>, <strong>{{nacionalidade_locador}}</strong>,
    <strong>{{estado_civil_locador}}</strong>, <strong>{{profissao_locador}}</strong>,
    portador do CPF nº <strong>{{cpf_locador}}</strong> e RG nº <strong>{{rg_locador}}</strong>,
    residente e domiciliado à <strong>{{endereco_locador}}</strong>.
  </p>

  <p>E, de outro lado:</p>

  <p style="text-align: justify;">
    <strong>1.2. LOCATÁRIO:</strong><br/>
    <strong>{{nome_locatario}}</strong>, <strong>{{nacionalidade_locatario}}</strong>,
    <strong>{{estado_civil_locatario}}</strong>, <strong>{{profissao_locatario}}</strong>,
    portador do CPF nº <strong>{{cpf_locatario}}</strong> e RG nº <strong>{{rg_locatario}}</strong>,
    residente e domiciliado à <strong>{{endereco_locatario}}</strong>.
  </p>

  <p >As partes acima qualificadas têm, entre si, justo e contratado o que segue.</p>

<hr />
<p><br/></p>


  <p><strong>2 — CLÁUSULA PRIMEIRA — DO OBJETO</strong></p>

  <p style="text-align: justify;">
    2.1. O LOCADOR dá em locação ao LOCATÁRIO o imóvel localizado à
    <strong>{{endereco_imovel}}</strong>, doravante denominado <strong>IMÓVEL</strong>,
    destinado exclusivamente à locação por temporada, nos termos do artigo 48 da Lei nº 8.245/1991.
  </p>

<hr />
<p><br/></p>


  <p><strong>3 — CLÁUSULA SEGUNDA — DA FINALIDADE</strong></p>

  <p style="text-align: justify;">
    3.1. A presente locação destina-se única e exclusivamente à finalidade de
    <strong>{{finalidade_locacao}}</strong>, sendo vedada sua utilização para fins comerciais,
    profissionais ou sublocação, ainda que temporária.
  </p>

<hr />
<p><br/></p>


  <p><strong>4 — CLÁUSULA TERCEIRA — DO PRAZO</strong></p>

  <p style="text-align: justify;">
    4.1. O prazo da locação é de <strong>{{quantidade_dias}}</strong> dias,
    iniciando-se em <strong>{{data_inicio}}</strong> e encerrando-se, impreterivelmente, em
    <strong>{{data_fim}}</strong>, independentemente de aviso ou notificação,
    não podendo ser prorrogado sem novo contrato escrito.
  </p>

<hr />
<p><br/></p>


  <p><strong>5 — CLÁUSULA QUARTA — DO VALOR</strong></p>

  <p style="text-align: justify;">
    5.1. O valor total da locação é de <strong>R$ {{valor_total}}</strong>
    (<strong>{{valor_total_extenso}}</strong>),
    pago de forma antecipada, por meio de <strong>{{forma_pagamento}}</strong>,
    até a data de <strong>{{data_pagamento}}</strong>.
  </p>

<hr />
<p><br/></p>


  <p><strong>6 — CLÁUSULA QUINTA — DAS DESPESAS</strong></p>

  <p>6.1. Ficam a cargo do LOCATÁRIO as despesas referentes a:</p>
  <p><strong>{{despesas_locatario}}</strong></p>

  <p>6.2. Permanecem sob responsabilidade do LOCADOR:</p>
  <p><strong>{{despesas_locador}}</strong></p>

<hr />
<p><br/></p>


  <p><strong>7 — CLÁUSULA SEXTA — DAS OBRIGAÇÕES DO LOCATÁRIO</strong></p>

  <p>7.1. Constituem obrigações do LOCATÁRIO:</p>

  <p>
    I. Utilizar o imóvel com zelo e boa-fé;<br/>
    II. Respeitar as normas do condomínio, se houver;<br/>
    III. Não ceder, transferir ou sublocar o imóvel;<br/>
    IV. Restituir o imóvel nas mesmas condições em que o recebeu, ressalvado o desgaste natural.
  </p>

<hr />
<p><br/></p>


  <p><strong>8 — CLÁUSULA SÉTIMA — DA MULTA</strong></p>

  <p>
    8.1. O descumprimento de qualquer cláusula contratual sujeitará a parte infratora ao pagamento
    de multa correspondente a <strong>{{percentual_multa}}</strong>% do valor total da locação,
    sem prejuízo de perdas e danos.
  </p>

<hr />
<p><br/></p>


  <p><strong>9 — CLÁUSULA OITAVA — DA RESCISÃO</strong></p>

  <p>
    9.1. O presente contrato poderá ser rescindido de pleno direito em caso de infração contratual,
    independentemente de interpelação judicial ou extrajudicial.
  </p>

<hr />
<p><br/></p>

  <p><strong>10 — CLÁUSULA NONA — DO FORO</strong></p>

  <p>
    10.1. Para dirimir quaisquer controvérsias oriundas deste contrato, as partes elegem o foro da comarca de
    <strong>{{cidade_foro}}</strong>, com renúncia expressa a qualquer outro, por mais privilegiado que seja.
  </p>

<hr />
<p><br/></p>


  <p><strong>ASSINATURAS</strong></p>

  <p>
    E, por estarem justas e contratadas, as partes assinam o presente instrumento por meio eletrônico,
    nos termos da legislação vigente.
  </p>

  <p><strong>{{cidade_UF}}</strong>, <strong>{{data_contrato}}</strong></p> 

  <p><br/></p>
  <p><br/></p>

</div>
    `,
  },


  {
  id: "autorizacao_venda_exclusividade_intermediacao_imobiliaria",
  category: "Intermediação Imobiliária",
  title: "Contrato de Autorização de Venda com Exclusividade",
  description:
    "Modelo de autorização de venda com exclusividade para intermediação imobiliária, com regras de comissão, prazo, causa e efeito e obrigações das partes.",

  variables: [
    // OUTORGANTE / PROPRIETÁRIO
    "proprietario_nome_completo",
    "proprietario_nacionalidade",
    "proprietario_estado_civil",
    "proprietario_profissao",
    "proprietario_doc_tipo",
    "proprietario_doc_numero",
    "proprietario_cpf_cnpj",
    "proprietario_endereco_completo",

    // OUTORGADA / INTERMEDIADORA
    "intermediadora_razao_social_ou_nome",
    "intermediadora_cnpj_cpf",
    "intermediadora_endereco_completo",
    "creci",
    "rep_nome",
    "rep_cargo",
    "rep_doc_tipo",
    "rep_doc_numero",
    "rep_cpf",

    // IMÓVEL
    "descricao_imovel_completa",
    "imovel_ocupacao",
    "itens_inclusos_exclusos",

    // PREÇO E CONDIÇÕES
    "preco",
    "preco_extenso",
    "condicoes_aceitas",
    "prazo_analise",

    // COMISSÃO
    "comissao_percentual",
    "comissao_fixa",
    "prazo_pagamento_comissao",
    "meio_pagamento",
    "regra_sinal_comissao",

    // PRAZOS
    "prazo_causa_efeito",
    "prazo_vigencia",
    "data_inicio",
    "prazo_cura",

    // DOCUMENTAÇÃO
    "declaracao_onus",

    // FORO / ASSINATURA
    "foro",
    "num_vias",
    "cidade",
    "data",
  ],

  content: `
<div>

  <h2 style="text-align: center;">
    <strong>CONTRATO DE AUTORIZAÇÃO DE VENDA COM EXCLUSIVIDADE<br/>
    (INTERMEDIAÇÃO IMOBILIÁRIA)</strong>
  </h2>

  <p style="text-align: center;">
    Instrumento particular de autorização para intermediação imobiliária com exclusividade.
  </p>

  <hr />
  <p><br/></p>

  <p style="text-align: justify;">
    Pelo presente instrumento particular, de um lado:
  </p>

  <p style="text-align: justify;">
    <strong>PROPRIETÁRIO(A):</strong>
    <strong>{{proprietario_nome_completo}}</strong>,
    {{proprietario_nacionalidade}},
    {{proprietario_estado_civil}},
    {{proprietario_profissao}},
    portador(a) do {{proprietario_doc_tipo}} nº
    <strong>{{proprietario_doc_numero}}</strong>,
    inscrito(a) no CPF/CNPJ sob nº
    <strong>{{proprietario_cpf_cnpj}}</strong>,
    residente/sediado(a) em
    <strong>{{proprietario_endereco_completo}}</strong>.
  </p>

  <p style="text-align: justify;">
    E, de outro lado:
  </p>

  <p style="text-align: justify;">
    <strong>IMOBILIÁRIA ou CORRETOR(A):</strong>
    <strong>{{intermediadora_razao_social_ou_nome}}</strong>,
    inscrito(a) no CNPJ/CPF sob nº
    <strong>{{intermediadora_cnpj_cpf}}</strong>,
    com endereço em
    <strong>{{intermediadora_endereco_completo}}</strong>,
    CRECI nº <strong>{{creci}}</strong>,
    neste ato representada por
    <strong>{{rep_nome}}</strong>,
    {{rep_cargo}},
    portador(a) do {{rep_doc_tipo}} nº
    <strong>{{rep_doc_numero}}</strong>,
    CPF nº <strong>{{rep_cpf}}</strong>.
  </p>

  <p>
    As Partes resolvem celebrar o presente Contrato de Autorização de Venda com Exclusividade,
    que se regerá pelas cláusulas abaixo, legislação aplicável e usos do mercado imobiliário.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>1 — CLÁUSULA PRIMEIRA — DO OBJETO</strong></p>

  <p style="text-align: justify;">
    1.1. O presente Contrato tem por objeto a autorização conferida pelo(a) OUTORGANTE à OUTORGADA
    para intermediar, promover e viabilizar a venda do imóvel descrito na Cláusula 2, com
    exclusividade, mediante comissão.
  </p>

  <p style="text-align: justify;">
    1.2. A OUTORGADA poderá divulgar, captar interessados, realizar visitas, apresentar propostas
    e conduzir tratativas comerciais.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>2 — CLÁUSULA SEGUNDA — DO IMÓVEL</strong></p>

  <p style="text-align: justify;">
    2.1. O Imóvel objeto deste Contrato é:
    <strong>{{descricao_imovel_completa}}</strong>.
  </p>

  <p style="text-align: justify;">
    2.2. Situação de ocupação:
    <strong>{{imovel_ocupacao}}</strong>.
  </p>

  <p style="text-align: justify;">
    2.3. Benfeitorias e itens incluídos/excluídos:
    <strong>{{itens_inclusos_exclusos}}</strong>.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>3 — CLÁUSULA TERCEIRA — DA EXCLUSIVIDADE</strong></p>

  <p style="text-align: justify;">
    3.1. Durante a vigência, o(a) OUTORGANTE não poderá negociar diretamente, contratar terceiros
    ou anunciar o Imóvel sem a intermediação da OUTORGADA.
  </p>

  <p style="text-align: justify;">
    3.2. Todo interessado captado deverá ser direcionado à OUTORGADA.
  </p>

  <p style="text-align: justify;">
    3.3. A exclusividade abrange vendas a pessoas relacionadas ao OUTORGANTE.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>4 — CLÁUSULA QUARTA — DO PREÇO E CONDIÇÕES</strong></p>

  <p style="text-align: justify;">
    4.1. Preço pretendido:
    <strong>R$ {{preco}}</strong>
    (<strong>{{preco_extenso}}</strong>).
  </p>

  <p style="text-align: justify;">
    4.2. Condições aceitas:
    <strong>{{condicoes_aceitas}}</strong>.
  </p>

  <p style="text-align: justify;">
    4.3. Propostas deverão ser submetidas ao OUTORGANTE para aceite formal.
  </p>

  <p style="text-align: justify;">
    4.4. O prazo de análise será de
    <strong>{{prazo_analise}}</strong> dias úteis.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>5 — CLÁUSULA QUINTA — DA COMISSÃO</strong></p>

  <p style="text-align: justify;">
    5.1. A comissão será de
    <strong>{{comissao_percentual}}%</strong>
    sobre o valor da venda, ou
    <strong>R$ {{comissao_fixa}}</strong>, se fixa.
  </p>

  <p style="text-align: justify;">
    5.2. A comissão será devida na ocorrência de qualquer evento que produza efeito econômico
    de venda.
  </p>

  <p style="text-align: justify;">
    5.3. Pagamento até
    <strong>{{prazo_pagamento_comissao}}</strong>,
    por <strong>{{meio_pagamento}}</strong>.
  </p>

  <p style="text-align: justify;">
    5.4. Regra sobre sinal/arras:
    <strong>{{regra_sinal_comissao}}</strong>.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>6 — CLÁUSULA SEXTA — OBRIGAÇÕES DA OUTORGADA</strong></p>

  <p style="text-align: justify;">
    6.1. Divulgar o imóvel, acompanhar visitas, coletar propostas, orientar documentação
    e observar normas do CRECI.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>7 — CLÁUSULA SÉTIMA — OBRIGAÇÕES DO OUTORGANTE</strong></p>

  <p style="text-align: justify;">
    7.1. Garantir legitimidade da venda, fornecer documentos, permitir visitas
    e cumprir a exclusividade.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>8 — CLÁUSULA OITAVA — VENDA DIRETA E CAUSA E EFEITO</strong></p>

  <p style="text-align: justify;">
    8.1. A venda realizada durante a vigência sem participação da OUTORGADA gera comissão integral.
  </p>

  <p style="text-align: justify;">
    8.2. Após o término, a comissão será devida se a venda ocorrer em até
    <strong>{{prazo_causa_efeito}}</strong> dias para comprador apresentado.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>9 — CLÁUSULA NONA — DOCUMENTAÇÃO E ÔNUS</strong></p>

  <p style="text-align: justify;">
    9.1. O OUTORGANTE fornecerá a documentação necessária à venda.
  </p>

  <p style="text-align: justify;">
    9.2. Declaração:
    <strong>{{declaracao_onus}}</strong>.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>10 — CLÁUSULA DÉCIMA — VIGÊNCIA E RESCISÃO</strong></p>

  <p style="text-align: justify;">
    10.1. Vigência de
    <strong>{{prazo_vigencia}}</strong>,
    a contar de <strong>{{data_inicio}}</strong>.
  </p>

  <p style="text-align: justify;">
    10.2. Prazo de cura:
    <strong>{{prazo_cura}}</strong> dias.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>11 — CLÁUSULA DÉCIMA PRIMEIRA — CONFIDENCIALIDADE E LGPD</strong></p>

  <p style="text-align: justify;">
    11.1. Os dados serão tratados conforme a LGPD.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>12 — CLÁUSULA DÉCIMA SEGUNDA — DISPOSIÇÕES GERAIS</strong></p>

  <p style="text-align: justify;">
    12.1. Este instrumento representa o acordo integral entre as Partes.
  </p>

  <hr />
  <p><br/></p>

  <p><strong>13 — CLÁUSULA DÉCIMA TERCEIRA — DO FORO</strong></p>

  <p style="text-align: justify;">
    13.1. Fica eleito o foro da Comarca de
    <strong>{{foro}}</strong>.
  </p>

  <hr />
  <p><br/></p>

  <p>
    E por estarem justas e contratadas, assinam em
    <strong>{{num_vias}}</strong> vias.
  </p>

  <p>
    <strong>{{cidade}}</strong>,
    <strong>{{data}}</strong>.
  </p>

</div>
`,
},

];
