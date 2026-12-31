/* ==========================================================================
   OPERAÇÃO PONTO FARMA — CASO 2210
   Dados narrativos, documentos, evidências e rádio da central.
   REGRA ESTRITA: Os nomes reais (Kevin / Iara) e a natureza romântica
   NUNCA aparecem fora de FINAL_REPORT e EMOTIONAL_FINALE.
   ========================================================================== */

window.OP2210 = window.OP2210 || {};

window.OP2210.DATA = {
  STORAGE_KEY: 'op2210_ponto_farma_save_v1',

  BOOT_LINES: [
    'CENTRAL DE INTELIGÊNCIA INVESTIGATIVA',
    'INICIALIZANDO TERMINAL...',
    'CARREGANDO ARQUIVOS...',
    'ACESSO AUTORIZADO'
  ],

  INTRO_TEXT:
    'Investigadora, você foi convocada para assumir a investigação de um acontecimento registrado em 2025. O arquivo foi encontrado incompleto e contém informações contraditórias, registros fragmentados e uma evidência aparentemente banal. Sua missão é reconstruir os fatos, identificar os envolvidos e descobrir o que realmente aconteceu. Não descarte nenhum detalhe. Às vezes, a pista mais importante está escondida no objeto mais comum.',

  RADIO_MESSAGES: [
    'CANAL 04 · "Unidade 12 reportando da zona sul: tudo calmo, só o trânsito e um café frio."',
    'CANAL 02 · "Setor de arquivo pede revisão da caixa 18-B antes que alguém coloque pizza em cima."',
    'CANAL 07 · "Perícia técnica deferida para o dossiê 1904. E sim, o estagiário esqueceu o carimbo de novo."',
    'CANAL 01 · "Atenção plantão: se sumiu uma manteiga de cacau do almoxarifado, não olhem pra mim."',
    'CANAL 05 · "Central para Equipe Delta: café no corredor do 2º andar acabou de sair. Corram antes que acabe."',
    'CANAL 03 · "Registro 2011 foi pro setor de casos frios. A equipe também trouxe blusa."',
    'CANAL 06 · "Checagem de câmeras na Av. Central concluída. Nenhuma fuga suspeita — só gente atrasada pro ônibus."',
    'CANAL 02 · "Lembrete interno: anotar telefones com calma. Um dígito errado já deu trabalho demais por aqui."'
  ],

  CHAPTERS: [
    {
      id: 1,
      code: 'CAP-01',
      title: 'Identificação do Local',
      objective: 'Cruzar os registros parciais, descartar a pista falsa e confirmar o estabelecimento.',
      warmth: 0
    },
    {
      id: 2,
      code: 'CAP-02',
      title: 'O Objeto da Operação',
      objective: 'Explorar a cena da farmácia e coletar o item registrado durante o atendimento.',
      warmth: 0
    },
    {
      id: 3,
      code: 'CAP-03',
      title: 'Reconstrução do Atendimento',
      objective: 'Restaurar o áudio corrompido e ordenar a sequência do encontro no balcão.',
      warmth: 0
    },
    {
      id: 4,
      code: 'CAP-04',
      title: 'O Número Desaparecido',
      objective: 'Recuperar o dígito ausente no registro telefônico usando os logs do terminal.',
      warmth: 0
    },
    {
      id: 5,
      code: 'CAP-05',
      title: 'Primeiro Contato',
      objective: 'Analisar os registros pós-farmácia e montar a cronologia da aproximação.',
      warmth: 0.34
    },
    {
      id: 6,
      code: 'CAP-06',
      title: 'Operação Internacional',
      objective: 'Mapear o deslocamento aos EUA e relacionar documentos às etapas corretas.',
      warmth: 0.62
    },
    {
      id: 7,
      code: 'CAP-07',
      title: 'Quadro de Investigação',
      objective: 'Conectar as pistas no mural, revisar as 6 evidências e liberar o relatório final.',
      warmth: 0.82
    }
  ],

  EVIDENCES: [
    {
      id: 'EV-001',
      num: '001',
      chapter: 2,
      title: 'Manteiga de Cacau',
      category: 'Objeto Físico',
      stamp: 'EVIDÊNCIA',
      location: 'Farmácia Ponto Farma — Balcão de Cuidado Pessoal',
      shortLabel: 'Item do balcão',
      description:
        'Produto adquirido pelo indivíduo durante o atendimento. À primeira vista, não apresenta nada de incomum. Entretanto, a análise posterior indica que sua finalidade pode ter sido diferente da inicialmente declarada.',
      analysisNote:
        'Embalagem simples, valor baixo, sem indício de uso urgente. Reaparece como ponto de origem nos registros posteriores.'
    },
    {
      id: 'EV-002',
      num: '002',
      chapter: 3,
      title: 'Abordagem Direta',
      category: 'Transcrição Recuperada',
      stamp: 'EVIDÊNCIA',
      location: 'Caixa / Atendimento Principal',
      shortLabel: 'Declaração no pagamento',
      description:
        'O indivíduo utilizou o atendimento como oportunidade para iniciar uma interação pessoal com a atendente. A declaração sugere que a compra pode ter sido apenas um pretexto.',
      analysisNote:
        'Trecho verificado: "Eu não vim aqui para pegar a manteiga de cacau... vim para pegar seu número."'
    },
    {
      id: 'EV-003',
      num: '003',
      chapter: 4,
      title: 'Registro de Contato',
      category: 'Log Telefônico',
      stamp: 'EVIDÊNCIA',
      location: 'Terminal de Recuperação — Registro 2210',
      shortLabel: 'Dígito divergente',
      description:
        'O contato foi registrado com uma divergência de um único dígito. A falha ocorreu durante a anotação feita pelo indivíduo, e não no fornecimento da informação pela atendente.',
      analysisNote:
        'Número recuperado: (31) 98971-7218. A gravação da tentativa anterior confirmou que o dígito errado levava à linha de um desconhecido.'
    },
    {
      id: 'EV-004',
      num: '004',
      chapter: 5,
      title: 'Aproximação',
      category: 'Registros de Conversa',
      stamp: 'EVIDÊNCIA',
      location: 'Pós-atendimento / Encontros 01 e 02',
      shortLabel: 'Evolução do vínculo',
      description:
        'O contato iniciado no estabelecimento evoluiu para conversas e encontros presenciais. O vínculo entre os envolvidos passou a demonstrar intenção de continuidade.',
      analysisNote:
        'Primeiro encontro ~1 semana após o balcão. No segundo encontro, surge o aviso sobre a viagem de 5 meses aos EUA.'
    },
    {
      id: 'EV-005',
      num: '005',
      chapter: 6,
      title: 'A Distância',
      category: 'Arquivo de Viagem',
      stamp: 'EVIDÊNCIA',
      location: 'Rota Brasil → Estados Unidos (5 meses)',
      shortLabel: 'Intercâmbio & despedida',
      description:
        'Mesmo diante de uma separação temporária e de uma mudança significativa na rotina, os envolvidos mantiveram o vínculo.',
      analysisNote:
        'Inclui hesitação inicial seguida de apoio e despedida no aeroporto, onde a frase "te amo" foi registrada pela primeira vez.'
    },
    {
      id: 'EV-006',
      num: '006',
      chapter: 6,
      title: 'O Reencontro',
      category: 'Relato de Retorno',
      stamp: 'EVIDÊNCIA',
      location: 'Pós-retorno — 5 meses depois',
      shortLabel: 'Surpresa no retorno',
      description:
        'Após o período de intercâmbio, houve um reencontro planejado com o objetivo de surpreender o indivíduo A. O acontecimento demonstra que a relação continuou durante a distância.',
      analysisNote:
        'Atendente B se escondeu antes da chegada do Indivíduo A para tornar o momento inesquecível.'
    }
  ],

  /* ---------------- CAPÍTULO 1 ---------------- */
  CH1_DOCS: [
    {
      id: 'DOC-101',
      code: 'DOC-101',
      title: 'Relatório de Ocorrência (Incompleto)',
      type: 'Relatório',
      isFalseLead: false,
      stamp: 'INCOMPLETO',
      summary: 'Anotação inicial do plantão sobre movimentação registrada no fim de tarde.',
      content: [
        'DATA DE REFERÊNCIA: 2025 · JANELA: 17h40 às 18h20.',
        'ESTABELECIMENTO: [TRECHO RASURADO] — nome termina com "F...MA".',
        'FACHADA OBSERVADA: tom escuro / azulado com cruz luminosa à esquerda.',
        'NOTA DO AGENTE: ocorrência envolve diálogo breve no balcão principal e um produto pequeno de uso pessoal.'
      ],
      clueTag: 'Horário: 17h40–18h20 · Nome parcial: P...TO F...MA'
    },
    {
      id: 'FOTO-102',
      code: 'FOTO-102',
      title: 'Fotografia Parcial da Fachada',
      type: 'Foto',
      isFalseLead: false,
      stamp: 'EVIDÊNCIA VISUAL',
      hasPhotoFilter: true,
      summary: 'Registro com baixa iluminação captado na entrada do estabelecimento.',
      content: [
        'Use o controle de contraste para realçar o letreiro parcialmente encoberto.',
        'Horário captado no relógio da porta: 17:58.',
        'Indicação visível de funcionamento: "ABERTO ATÉ 22H".'
      ],
      clueTag: 'Letreiro: P_NTO F_RMA · Cruz à esquerda'
    },
    {
      id: 'LOG-103',
      code: 'LOG-103',
      title: 'Registro de Localização Incompleto',
      type: 'Log',
      isFalseLead: false,
      stamp: 'PARCIAL',
      summary: 'Leitura aproximada do perímetro comercial às 17:52.',
      content: [
        'COORDENADA: Setor Comercial — Quadra 04 (aproximada).',
        'ESTABELECIMENTOS NO RAIO: (1) Ponto Farma — ativo até 22h; (2) Drogaria Sol Nascente — verificar horário.',
        'EVENTO REGISTRADO: entrada do Indivíduo A às 17:52, saída poucos minutos após 18:00.'
      ],
      clueTag: 'Raio aponta 2 candidatas — exige checagem cruzada'
    },
    {
      id: 'DEP-104',
      code: 'DEP-104',
      title: 'Trecho de Depoimento',
      type: 'Depoimento',
      isFalseLead: false,
      stamp: 'CONFIDENCIAL',
      summary: 'Relato curto sobre o ambiente interno durante o registro.',
      content: [
        '"A Atendente B estava atrás do balcão principal, perto do expositor de cuidado pessoal. Era fim de tarde, perto das 18h, e o estabelecimento ainda recebia movimento normal."',
        '"Lembro de um item pequeno ao lado do caixa sendo retirado pelo Indivíduo A."'
      ],
      clueTag: 'Balcão principal + expositor de cuidado pessoal'
    },
    {
      id: 'DOC-105',
      code: 'DOC-105',
      title: 'Drogaria Sol Nascente (Endereço B)',
      type: 'Registro Externo',
      isFalseLead: true,
      stamp: 'VERIFICAR',
      summary: 'Registro semelhante encontrado em anexo fora de ordem. Pode ser pista falsa.',
      content: [
        'ESTABELECIMENTO: Drogaria Sol Nascente — Rua Lateral, nº 214.',
        'HORÁRIO DE FUNCIONAMENTO: Seg–Sex 08h00 às 17h30 (fechado para balanço após 17h30).',
        'FACHADA: branca e laranja, sem cruz luminosa à esquerda.',
        'MOVIMENTAÇÃO 17h40–18h20: ZERO entradas registradas.'
      ],
      discrepancy:
        'CONFLITO DETECTADO: encerra atividades às 17h30 (antes do horário de 17:52–18:00 do LOG-103) e a fachada não corresponde à FOTO-102.',
      clueTag: 'Pista suspeita — execute a checagem cruzada'
    }
  ],

  CH1_CANDIDATES: [
    { id: 'sol_nascente', name: 'Drogaria Sol Nascente', note: 'Rua Lateral, 214 · fecha 17h30' },
    { id: 'ponto_farma', name: 'Ponto Farma', note: 'Setor Comercial · aberto até 22h' },
    { id: 'farma_central', name: 'Farmácia Central 24h', note: 'Não consta no perímetro do LOG-103' }
  ],

  CH1_HINTS: [
    'Nem tudo o que foi anexado ao dossiê pertence à mesma noite. Vale conferir os horários antes de confiar em qualquer endereço.',
    'Alguns registros parecem incompletos apenas por falta de nitidez — experimente ajustar a visualização fotográfica da fachada.',
    'Cruze o horário de funcionamento do DOC-105 (fecha às 17h30) com a janela real (17h40–18h20) e confirme o único local aberto até as 22h.'
  ],

  /* ---------------- CAPÍTULO 2 ---------------- */
  PHARMACY_ITEMS: [
    {
      id: 'cocoa_butter',
      name: 'Manteiga de Cacau',
      category: 'Cuidado Pessoal · Expositor do Caixa',
      isTarget: true,
      note: 'Item pequeno em tubo âmbar-claro posicionado estrategicamente ao alcance do balcão principal.',
      detail: 'Aparência inocente, valor baixo e ZERO indício de lábios rachados em estado crítico. Nível de suspeita de "compra-desculpa": 99,8%.'
    },
    {
      id: 'promo_poster',
      name: 'Cartaz de Promoção',
      category: 'Pista Secundária',
      isSecondary: true,
      docId: 'NOTA-201',
      note: 'Cartaz no balcão anunciando semana de cuidado labial. O carimbo de data coincide com o período do atendimento registrado.',
      detail: 'Confirma que o expositor estava em destaque naquele dia — dando o álibi perfeito para o Indivíduo A.'
    },
    {
      id: 'clock',
      name: 'Relógio da Parede',
      category: 'Pista Secundária',
      isSecondary: true,
      docId: 'NOTA-202',
      note: 'Relógio interno marcando 17:58. O único equipamento desta sala que estava realmente trabalhando na hora certa.',
      detail: 'Horário compatível com o registro LOG-103 e com a FOTO-102.'
    },
    {
      id: 'register',
      name: 'Caixa Registradora',
      category: 'Observação',
      note: 'Terminal de pagamento comum. Testemunha silenciosa de uma das abordagens mais ousadas já registradas neste turno.'
    },
    {
      id: 'vitamins',
      name: 'Prateleira de Vitaminas',
      category: 'Observação',
      note: 'Frascos perfeitamente alinhados. Pelo visto, ninguém entrou ali procurando vitamina C — o foco era outra receita.'
    },
    {
      id: 'sunscreen',
      name: 'Protetor Solar',
      category: 'Observação',
      note: 'Intacto na gôndola lateral. E olha que nem o FPS 70 protegeria o Indivíduo A do que aconteceu nesse balcão.'
    },
    {
      id: 'firstaid',
      name: 'Curativos e Bandagens',
      category: 'Observação',
      note: 'Seção de primeiros socorros. Infelizmente, a farmácia não vende band-aid para nervo na hora de pedir telefone.'
    },
    {
      id: 'gel',
      name: 'Álcool em Gel',
      category: 'Observação',
      note: 'Dispenser intacto na ponta do balcão. Higieniza as mãos em 99,9%, mas não removeu o nervosismo da anotação.'
    }
  ],

  CH2_HINTS: [
    'Esqueça as gôndolas mais distantes por um instante. A cena mais importante aconteceu onde quem compra e quem atende se encontram.',
    'Um pequeno detalhe visual sobre o balcão parece fora do padrão — vale ler o cartaz próximo antes de concluir sua varredura.',
    'Examine a bandeja escura de cuidado labial sobre o balcão principal, entre o cartaz promocional e o caixa.'
  ],

  /* ---------------- CAPÍTULO 3 ---------------- */
  CH3_AUDIO_SLOTS: [
    {
      id: 's1',
      before: '— Boa tarde... pode me ver uma ',
      after: '?',
      answer: 'manteiga de cacau'
    },
    {
      id: 's2',
      before: '— Claro, está logo aqui no ',
      after: '. Vou registrar no sistema.',
      answer: 'balcão'
    },
    {
      id: 's3',
      before: '— Na verdade... antes de ',
      after: ', ',
      answer: 'pagar'
    },
    {
      id: 's4',
      before: 'eu precisava fazer uma ',
      after: ' diferente.',
      answer: 'declaração'
    }
  ],

  CH3_AUDIO_BANK: [
    'manteiga de cacau',
    'balcão',
    'pagar',
    'declaração',
    'receita médica',
    'estacionamento',
    'comprovante'
  ],

  CH3_TIMELINE_ITEMS: [
    { id: 't1', text: 'O indivíduo se aproxima do balcão.' },
    { id: 't2', text: 'A atendente inicia o atendimento.' },
    { id: 't3', text: 'O indivíduo solicita a manteiga de cacau.' },
    { id: 't4', text: 'A atendente localiza e entrega o produto.' },
    { id: 't5', text: 'Durante o pagamento, o indivíduo faz uma declaração inesperada.' }
  ],

  CH3_REVEAL_QUOTE:
    'Eu não vim aqui para pegar a manteiga de cacau... vim para pegar seu número.',

  CH3_HINTS_AUDIO: [
    'Leia o diálogo em voz alta mentalmente: há palavras no banco que sequer fazem sentido dentro daquela conversa.',
    'Um dos fragmentos retoma o objeto recém-coletado; os outros seguem o fluxo de quem pede, é atendido e muda de assunto no final.',
    'A primeira lacuna é o item da EVIDÊNCIA 001; a segunda é o local do atendimento; a terceira antecede a revelação na hora do pagamento.'
  ],

  CH3_HINTS_TIMELINE: [
    'Imagine-se filmando a cena sem cortes. O que precisa acontecer fisicamente antes que uma conversa sequer comece?',
    'Repare que há uma diferença entre pedir algo e recebê-lo — e o momento inesperado não acontece logo na chegada.',
    'Comece pela aproximação e início do atendimento; o pedido vem antes da entrega, e a declaração inesperada fecha a sequência.'
  ],

  /* ---------------- CAPÍTULO 4 ---------------- */
  CH4_MASKED_DISPLAY: '(31) 98971-72',
  CH4_SUFFIX_DIGIT: '8',
  CH4_SOLUTION_DIGIT: '1',
  CH4_WRONG_AUDIO_SRC: 'assets/audio-numero-errado.mp3',
  CH4_WRONG_TRANSCRIPT:
    '“Ô mano, acho que cê tá confundindo, zé. Bota fé, cê mandou mensagem pro número errado. Eu não tava na farmácia não.”',
  CH4_LOGS: [
    {
      code: 'LOG-401',
      title: 'Anotação do Indivíduo A',
      text: 'Anotação feita às pressas após sair do balcão: (31) 98971-72[?]8. Há uma marca de borrão exatamente no penúltimo dígito.'
    },
    {
      code: 'LOG-402',
      title: 'Verificação da Origem',
      text: 'A checagem cruzada confirma que a Atendente B informou o número corretamente. O desvio de 1 dígito ocorreu apenas na transcrição feita pelo Indivíduo A.'
    },
    {
      code: 'LOG-403',
      title: 'Gravação de Linha Interceptada',
      text: 'Na tentativa com um dígito divergente, o terminal preservou o áudio enviado pela pessoa do outro lado da linha confirmando que não esteve na farmácia.'
    }
  ],

  CH4_HINTS: [
    'Dica 1/3 — A marca borrada no rascunho ainda deixa perceber um traço simples e enxuto. Não parece um algarismo cheio de curvas.',
    'Dica 2/3 — O dígito perdido é ímpar e está na primeira metade da escala numérica (entre 1 e 5).',
    'Dica 3/3 — Regra de conferência do terminal: os quatro últimos dígitos (7 + 2 + [?] + 8) precisam somar exatamente 18.'
  ],

  CH4_HINTS_ALT3: [
    'Dica 1/3 — A marca borrada no rascunho ainda deixa perceber um traço sinuoso, com duas curvas abertas à esquerda.',
    'Dica 2/3 — O dígito perdido é ímpar, está na primeira metade da escala numérica (entre 1 e 5) e é maior que 1.',
    'Dica 3/3 — Regra de conferência do terminal: os quatro últimos dígitos (7 + 2 + [?] + 8) precisam somar exatamente 20.'
  ],

  /* ---------------- CAPÍTULO 5 ---------------- */
  CH5_DOCS: [
    {
      id: 'MSG-501',
      code: 'MSG-501',
      title: 'Primeiro Contato Efetivado',
      tag: 'PÓS-CORREÇÃO',
      type: 'chat',
      messages: [
        { from: 'a', time: '19:42', text: 'Oii, tudo bem?\nSou eu quem estava aí na farmácia agora há pouco kkkkk' },
        { from: 'b', time: '19:45', text: 'hahaha finalmente! Por essa demora até arrependi de não ter deixado a entregadora, Bruna, te seguir para saber onde vc mora kkkkk' },
        { from: 'a', time: '19:46', text: 'Meio que eu anotei o seu número errado e tive que sair procurando de diversas formas😅' },
        { from: 'b', time: '19:48', text: 'Ainda bem que vc não desistiu' }
      ],
      body: [
        'Após corrigir o único dígito divergente do registro, o contato finalmente chegou ao destino.'
      ]
    },
    {
      id: 'MSG-502',
      code: 'MSG-502',
      title: 'Aproximação Gradual',
      tag: 'CONVERSAS',
      type: 'chat',
      messages: [
        { from: 'b', time: '21:10', text: 'E aí, a manteiga de cacau pelo menos funcionou?' },
        { from: 'a', time: '21:11', text: 'Sim, mas o melhor hidratante para a minha boca seria um beijo seu😝' },
        { from: 'b', time: '21:12', text: 'Ah é? E você sempre faz propaganda tão convincente assim ou é só pro meu balcão? kkkkk' },
        { from: 'a', time: '21:13', text: 'Só pro seu balcão. Que tal a gente testar essa teoria fora da farmácia essa semana?' }
      ],
      body: [
        'Os registros mostram mensagens cada vez mais frequentes nos dias seguintes, com risadas e curiosidade mútua.'
      ]
    },
    {
      id: 'DOC-503',
      code: 'DOC-503',
      title: 'Primeiro Encontro Presencial',
      tag: '~1 SEMANA DEPOIS',
      body: [
        'Aproximadamente uma semana após o atendimento no balcão da Ponto Farma, os envolvidos se encontraram fora da farmácia.',
        'O registro aponta conversa fluida e clara disposição de ambos para repetir o encontro.',
        'Observação anexa (sigilosa): há relato de um breve momento dentro de um carro estacionado com plateia inesperada na calçada. Quando os envolvidos abriram os olhos, o susto foi imediato — e ninguém sabe até hoje se existiu algum vídeo circulando por aí.'
      ]
    },
    {
      id: 'DOC-504',
      code: 'DOC-504',
      title: 'Segundo Encontro — Nova Variável',
      tag: 'PONTO DE INFLEXÃO',
      body: [
        'No segundo encontro, o Indivíduo A declara claramente que deseja namorar a Atendente B.',
        'Na mesma conversa, revela um dado crítico: em 2 semanas embarcaria para um intercâmbio de 5 meses nos Estados Unidos.',
        'A Atendente B hesita inicialmente diante da notícia — reação registrada como compreensível.'
      ]
    }
  ],

  CH5_TIMELINE_ITEMS: [
    { id: 'c5_1', text: 'Abordagem no balcão da farmácia' },
    { id: 'c5_2', text: 'Troca e correção do contato' },
    { id: 'c5_3', text: 'Início das conversas' },
    { id: 'c5_4', text: 'Primeiro encontro (~1 semana depois)' },
    { id: 'c5_5', text: 'Segundo encontro e declaração' }
  ],

  CH5_HINTS: [
    'Cada registro funciona como uma consequência direta do anterior. Quebre a sequência perguntando: "o que tornou isso possível?"',
    'Um diálogo contínuo só pode começar depois que o problema de anotação do capítulo anterior foi resolvido.',
    'Siga a linha: balcão → contato corrigido → conversas → primeiro encontro (~1 semana) → segundo encontro e declaração.'
  ],

  /* ---------------- CAPÍTULO 6 ---------------- */
  CH6_NODES: [
    {
      id: 'trip',
      phaseOrder: 1,
      code: 'DOC-601',
      title: 'Aviso da Viagem aos EUA',
      period: '2 semanas antes do embarque',
      dayLabel: 'T - 14 DIAS',
      stampText: 'ROTA CONFIRMADA',
      shortTitle: 'Viagem',
      summary:
        'Indivíduo A comunica oficialmente o intercâmbio de 5 meses nos Estados Unidos. A Atendente B hesita a princípio, pondera o impacto da distância, mas logo decide apoiar.'
    },
    {
      id: 'farewell',
      phaseOrder: 2,
      code: 'LOG-603',
      title: 'Despedida no Aeroporto',
      period: 'Dia do embarque',
      dayLabel: 'DIA 001 / 150',
      stampText: 'EMBARQUE AUTORIZADO',
      shortTitle: 'Despedida',
      summary:
        'Registro do embarque internacional. Antes de cruzar o portão, o Indivíduo A diz "te amo" pela primeira vez à Atendente B.'
    },
    {
      id: 'distance',
      phaseOrder: 3,
      code: 'MSG-602',
      title: 'Período à Distância',
      period: 'Durante os 5 meses',
      dayLabel: 'DIAS 002 — 149',
      stampText: 'SINAL MANTIDO',
      shortTitle: 'Período à distância',
      summary:
        'Fusos horários diferentes, saudade constante e troca frequente de mensagens. Apesar da rotina distinta, o vínculo permaneceu firme do início ao fim.'
    },
    {
      id: 'reunion',
      phaseOrder: 4,
      code: 'REL-604',
      title: 'Retorno e Surpresa',
      period: 'Após 5 meses',
      dayLabel: 'DIA 150 / 150',
      stampText: 'REENCONTRO CONFIRMADO',
      shortTitle: 'Reencontro',
      summary:
        'No dia do retorno, a Atendente B escondeu-se propositalmente para surpreender o Indivíduo A no reencontro. O gesto confirmou a continuidade da relação.'
    }
  ],

  CH6_PERIOD_OPTIONS: [
    { id: 'p_2w', label: '2 semanas antes do embarque', matchNode: 'trip' },
    { id: 'p_emb', label: 'Dia do embarque (aeroporto)', matchNode: 'farewell' },
    { id: 'p_5m', label: 'Durante os 5 meses', matchNode: 'distance' },
    { id: 'p_ret', label: 'Retorno após 5 meses', matchNode: 'reunion' }
  ],

  CH6_HINTS: [
    'Preste atenção nos verbos de tempo dentro de cada ponto do mapa: há algo anunciado antes, algo no momento da partida, um intervalo e o desfecho.',
    'A distância durou meses inteiros; o momento no aeroporto marca exatamente a transição entre o anúncio e a saudade.',
    'Ordem das etapas: aviso (2 semanas antes) → despedida (dia do embarque) → distância (5 meses) → reencontro (retorno).'
  ],

  /* ---------------- CAPÍTULO 7 ---------------- */
  BOARD_NODES: [
    { id: 'contato', label: 'Registro de Contato', sub: 'EV-003', evidenceId: 'EV-003', col: 0, row: 0 },
    { id: 'reencontro', label: 'Reencontro', sub: 'EV-006', evidenceId: 'EV-006', col: 1, row: 0 },
    { id: 'atendimento', label: 'Atendimento', sub: 'Balcão', col: 2, row: 0 },
    { id: 'viagem', label: 'Viagem', sub: 'EV-005 · EUA', evidenceId: 'EV-005', col: 0, row: 1 },
    { id: 'manteiga', label: 'Manteiga de Cacau', sub: 'EV-001', evidenceId: 'EV-001', col: 1, row: 1 },
    { id: 'abordagem', label: 'Abordagem Direta', sub: 'EV-002', evidenceId: 'EV-002', col: 2, row: 1 },
    { id: 'encontros', label: 'Encontros', sub: 'EV-004', evidenceId: 'EV-004', col: 0, row: 2 },
    { id: 'despedida', label: 'Despedida', sub: 'Aeroporto', col: 1, row: 2 },
    { id: 'conversas', label: 'Primeiras Conversas', sub: 'Pós-correção', col: 2, row: 2 }
  ],

  BOARD_REQUIRED_EDGES: [
    ['manteiga', 'atendimento'],
    ['atendimento', 'abordagem'],
    ['abordagem', 'contato'],
    ['contato', 'conversas'],
    ['conversas', 'encontros'],
    ['encontros', 'viagem'],
    ['viagem', 'despedida'],
    ['despedida', 'reencontro']
  ],

  BOARD_BONUS_EDGE: ['manteiga', 'reencontro'],

  /* ---------------- ARQUIVOS DESBLOQUEADOS NO HUB ---------------- */
  DOC_UNLOCK_MAP: {
    1: [
      { code: 'DOC-101', title: 'Relatório de Ocorrência (Incompleto)', chapter: 1, tag: 'LOCAL', text: 'Janela de horário 17h40–18h20, fachada escura com cruz luminosa à esquerda e nome terminando em "F...MA".' },
      { code: 'FOTO-102', title: 'Fotografia Parcial da Fachada', chapter: 1, tag: 'VISUAL', interactive: 'facade-photo', text: 'Letreiro parcialmente visível indicando "PONTO FARMA" e horário "ABERTO ATÉ 22H".' },
      { code: 'LOG-103', title: 'Registro de Localização', chapter: 1, tag: 'GPS', text: 'Entrada às 17:52 no setor comercial. Cruzamento descartou Drogaria Sol Nascente (fecha às 17h30).' },
      { code: 'DEP-104', title: 'Depoimento Parcial', chapter: 1, tag: 'BALCÃO', text: 'Atendente B posicionada atrás do balcão principal próximo ao expositor de cuidado pessoal.' },
      { code: 'DOC-105', title: 'Drogaria Sol Nascente [DESCARTADA]', chapter: 1, tag: 'PISTA FALSA', text: 'Horário e fachada incompatíveis com o evento real. Pista arquivada e descartada.' }
    ],
    2: [
      { code: 'NOTA-201', title: 'Cartaz Promocional de Cuidado Labial', chapter: 2, tag: 'SECUNDÁRIA', text: 'Indica destaque para itens labiais no expositor do caixa na data do ocorrido.' },
      { code: 'NOTA-202', title: 'Registro de Horário (17:58)', chapter: 2, tag: 'SECUNDÁRIA', text: 'Relógio interno confirma convergência com o LOG-103.' }
    ],
    3: [
      { code: 'REC-301', title: 'Transcrição de Áudio Restaurada', chapter: 3, tag: 'ÁUDIO', interactive: 'rec-301', text: '"Eu não vim aqui para pegar a manteiga de cacau... vim para pegar seu número."' }
    ],
    4: [
      { code: 'LOG-401', title: 'Registro Telefônico Recuperado', chapter: 4, tag: 'CONTATO', text: 'Número (31) 98971-7218 recuperado. Erro de anotação cometido exclusivamente pelo Indivíduo A.' },
      { code: 'LOG-403', title: 'Gravação de Linha Errada', chapter: 4, tag: 'ÁUDIO', interactive: 'wrong-audio', text: 'Registro preservado da tentativa com o dígito errado: a pessoa do outro lado confirmou que não esteve na farmácia.' }
    ],
    5: [
      { code: 'MSG-501', title: 'Primeiras Mensagens', chapter: 5, tag: 'CONTATO', text: 'Após correção do dígito, o diálogo ganhou fluidez rapidamente.' },
      { code: 'DOC-503', title: 'Registro do 1º e 2º Encontros', chapter: 5, tag: 'ENCONTROS', text: '1º encontro ~1 semana depois (com suspeita não confirmada de plateia na calçada). 2º encontro trouxe desejo de namoro e aviso da viagem em 2 semanas.' }
    ],
    6: [
      { code: 'DOC-601', title: 'Dossiê de Intercâmbio (EUA)', chapter: 6, tag: 'VIAGEM', text: '5 meses nos Estados Unidos. Hesitação inicial seguida de apoio da Atendente B.' },
      { code: 'LOG-603', title: 'Registro de Embarque', chapter: 6, tag: 'AEROPORTO', text: 'Despedida com a frase "te amo" registrada pela primeira vez antes do embarque.' },
      { code: 'REL-604', title: 'Relato do Reencontro', chapter: 6, tag: 'RETORNO', text: 'Atendente B escondeu-se para surpreender o Indivíduo A no retorno.' }
    ]
  },

  EASTER_EGGS: {
    clock: {
      code: 'NOTA SECRETA · RELÓGIO',
      title: '17:58 — Hora de Ouro',
      text: 'Você clicou 5 vezes no relógio! Nota do plantão: às 17:58 alguém decidiu entrar numa farmácia só pra inventar desculpa de conversa. Pontualidade impecável pro destino.'
    },
    badge: {
      code: 'NOTA SECRETA · ARQUIVO 2210',
      title: 'Curiosidade de Perito',
      text: 'Você achou um registro escondido do plantão! Consta no sistema: "a melhor investigação é aquela que faz a investigadora sorrir no final."'
    },
    allItems: {
      code: 'CONQUISTA · VARREDURA 8/8',
      title: 'Olhar Clínico',
      text: 'Você checou literalmente cada canto da farmácia Ponto Farma! Nada escapa dessa investigação.'
    }
  },

  /* ---------------- RELATÓRIO FINAL (REVELAÇÃO!) ---------------- */
  FINAL_REPORT: {
    verdict:
      'Após análise minuciosa dos registros, a equipe concluiu que não houve fraude financeira ou operação clandestina — mas um único crime grave foi devidamente registrado neste dossiê.',
    identities: {
      a: { codename: 'INDIVÍDUO A', real: 'KEVIN' },
      b: { codename: 'ATENDENTE B', real: 'IARA' }
    },
    boletim: {
      code: 'BO Nº 2210/2025',
      crimeTitle: 'VOCÊ ROUBOU O CORAÇÃO DO KEVIN',
      crimeSubtitle: 'E saiu da farmácia sem passar no caixa — nem deixou recibo.',
      article: 'ART. 2210 — Furto qualificado de coração com agravante de sorriso atrás do balcão.',
      suspect: 'Iara (codinome: "A atendente mais perigosa da Ponto Farma")',
      victim: 'Kevin (que se recusa terminantemente a retirar a queixa e afirma que gostou do assalto)',
      accomplices: '1 manteiga de cacau usada como disfarce, 1 dígito teimoso que quase atrapalhou tudo, 5 meses de fuso horário e um esconderijo muito bem planejado.',
      sentence: 'Prisão perpétua ao lado do Kevin — sem direito a fiança, com direito vitalício a abraços, risadas, saudade bem paga e manteiga de cacau ilimitada.',
      offenses: [
        { code: 'INF-01', title: 'Disfarce de baixo orçamento', text: 'A vítima comprou uma manteiga de cacau sem nem checar o preço. Claramente não era urgência dermatológica.' },
        { code: 'INF-02', title: 'Sinceridade em excesso no caixa', text: 'Confessou na cara dura que só queria o número dela. Resultado: saiu sem álibi, mas com o contato.' },
        { code: 'INF-03', title: 'Dígito foragido', text: 'Errou um único número na hora de anotar e rendeu o áudio mais lendário já anexado a este arquivo.' },
        { code: 'INF-04', title: 'Reincidência afetiva', text: 'Um encontro virou dois (mesmo com o susto da plateia do lado de fora do carro), dois viraram pedido de namoro — e junto veio o plot twist do intercâmbio.' },
        { code: 'INF-05', title: 'Resistência internacional', text: 'Nem 5 meses e milhares de quilômetros entre Brasil e EUA deram conta de arquivar esse processo.' },
        { code: 'INF-06', title: 'Emboscada no reencontro', text: 'Se escondeu para fazer surpresa na volta, quase causando um colapso cardíaco na vítima (de felicidade).' }
      ],
      bailResponse: 'FIANÇA NEGADA! O tribunal informa que o Kevin não aceita devolução e já perdeu a chave da cela.',
      confessResponse: 'CONFISSÃO REGISTRADA! Sentença confirmada em definitivo: juntos, sem prazo de encerramento.'
    },
    chronicle: [
      'Tudo começou atrás do balcão da farmácia Ponto Farma. Kevin viu Iara trabalhando e decidiu usar a compra de uma manteiga de cacau como pretexto para puxar conversa.',
      'Na hora de pagar, revelou o verdadeiro motivo: não queria o produto, queria o número dela. Iara passou o número corretamente, mas Kevin anotou um dígito errado — e mesmo assim encontrou o caminho para chegar até ela.',
      'Cerca de uma semana depois, aconteceu o primeiro encontro. No segundo, Kevin disse que queria namorar, mas avisou com honestidade que embarcaria para um intercâmbio de 5 meses nos Estados Unidos em duas semanas. Iara hesitou por um instante — e então decidiu apoiar.',
      'No aeroporto, durante a despedida antes do embarque, Kevin disse "te amo" pela primeira vez. Cinco meses depois, no retorno, Iara se escondeu para surpreender Kevin no reencontro.',
      'E em 27 de outubro de 2025, o namoro começou oficialmente.'
    ],
    officialDate: '27 DE OUTUBRO DE 2025'
  },

  /* ---------------- FINAL EMOCIONAL (EXATAMENTE COMO SOLICITADO) ---------------- */
  EMOTIONAL_FINALE: {
    letterParagraphs: [
      'Iara,',
      'Engraçado pensar que tudo começou com uma simples manteiga de cacau.',
      'Naquele dia, eu entrei naquela farmácia e encontrei uma desculpa para falar com você. A verdade é que eu não fazia ideia de tudo o que viria depois.',
      'Eu pedi seu número, errei um dígito na hora de anotar e, mesmo assim, consegui encontrar um caminho para chegar até você.',
      'Vieram os encontros, a viagem, a distância, a saudade, o reencontro e tantas outras histórias.',
      'Hoje, olhando para trás, percebo que aquele dia foi muito mais importante do que eu poderia imaginar.',
      'No meio de tantos produtos naquela farmácia, acabei encontrando algo que não estava à venda: você.',
      'E se eu pudesse voltar naquele dia, faria tudo novamente.',
      'Com amor,\nKevin. ❤️'
    ],
    dateStamp: '27 DE OUTUBRO DE 2025',
    line1: 'CASO ENCERRADO.',
    line2: 'HISTÓRIA EM ANDAMENTO.'
  }
};
