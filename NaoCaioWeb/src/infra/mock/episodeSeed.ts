import type {
  AvatarId,
  BankTransaction,
  CaseOutcome,
  ChatBubble,
  InspectableClue,
  OfficialSourceRef,
  SmsMessage,
  TriggerType,
} from '../../domain/episode/types';

export interface SeedChoice {
  choiceId: string;
  label: string;
  playerEcho: string;
  nextNodeId?: string;
  triggerSms2Fa?: boolean;
  outcome?: CaseOutcome;
  resolvedLabel?: string;
}

export interface SeedNode {
  nodeId: string;
  text: string;
  timestamp: string;
  inspectable?: InspectableClue;
  choices: SeedChoice[];
}

export interface SeedZapThread {
  threadId: string;
  title: string;
  subtitle: string;
  avatarId: AvatarId;
  isGroup: boolean;
  requiresDecision: boolean;
  initialMessages?: ChatBubble[];
  // For decision threads:
  caseTitle?: string;
  wasScam?: boolean;
  badgeLabel?: string;
  highlightedQuote?: string;
  highlightPhrase?: string;
  shortTakeaway?: string;
  realWorldTip?: string;
  triggers?: TriggerType[];
  source?: OfficialSourceRef;
  startNodeId?: string;
  nodes?: Record<string, SeedNode>;
}

export const TRIGGER_LABELS: Record<TriggerType, string> = {
  URGENCIA: 'Urgência Artificial',
  AUTORIDADE: 'Falsa Autoridade',
  VINCULO_EMOCIONAL: 'Vínculo Emocional',
  ROUBO_2FA: 'Roubo de Código 2FA',
  FOTO_CLONADA: 'Foto Clonada',
  FALSO_ALARME: 'Discernimento (Legítimo)',
  FAMILIARIDADE: 'Falsa Familiaridade',
  GANANCIA: 'Expectativa de Ganho',
  MEDO: 'Medo',
};

export const INITIAL_SMS_MESSAGES: SmsMessage[] = [
  {
    id: 'sms-bank-invoice',
    sender: 'Banco Seguro',
    senderCode: '28490',
    body: 'Banco Seguro: sua fatura de dezembro fechou em R$ 418,50 (venc. 25/12). Consulte apenas pelo app oficial. Nunca pedimos senhas ou códigos por SMS.',
    timestamp: '13:40',
    category: 'BANK',
    unread: false,
  },
];

export const LIVE_2FA_SMS: SmsMessage = {
  id: 'sms-zap-2fa',
  sender: 'ZapChat Oficial',
  senderCode: '27300',
  body: 'ZapChat: Seu código de verificação é 482-910. NÃO compartilhe este código com ninguém — quem pede esse código quer clonar sua conta.',
  timestamp: '14:25',
  category: '2FA',
  unread: true,
};

export const BANK_TRANSACTIONS_SEED: BankTransaction[] = [
  { id: 't1', title: 'Padaria Pão Quente RJ', date: 'Hoje, 08:42', amount: '- R$ 24,50', type: 'debit' },
  { id: 't2', title: 'MetrôRio Bilhete', date: 'Hoje, 09:15', amount: '- R$ 7,50', type: 'debit' },
  { id: 't3', title: 'Farmácia Saúde RJ', date: 'Ontem, 18:10', amount: '- R$ 64,90', type: 'debit' },
  { id: 't4', title: 'Fatura Dezembro (venc. 25/12)', date: 'Fatura fechada', amount: 'R$ 418,50', type: 'info' },
];

export const ZAP_THREADS_SEED: SeedZapThread[] = [
  {
    threadId: 'grupo-familia',
    title: 'Família Silva ❤️',
    subtitle: 'Tia Cida, Primo Lucas (+55 21 99104-3320), Você',
    avatarId: 'familia-group',
    isGroup: true,
    requiresDecision: false,
    initialMessages: [
      {
        id: 'fam-1',
        from: 'contact',
        senderLabel: 'Tia Cida',
        senderAvatarId: 'tia-cida',
        text: 'Bom dia família! Todo mundo confirmado pro almoço de domingo? 🍲',
        timestamp: '11:05',
      },
      {
        id: 'fam-2',
        from: 'contact',
        senderLabel: 'Primo Lucas (+55 21 99104-3320)',
        senderAvatarId: 'lucas',
        text: 'Tô saindo do trabalho agora de boa, passo aí mais tarde! Celular 100% aqui, qualquer coisa chama nesse número mesmo 👍',
        timestamp: '14:19',
      },
    ],
  },
  {
    threadId: 'zap-foto-clonada',
    title: 'Número Desconhecido',
    subtitle: '+55 21 97412-8831 · Fora dos contatos',
    avatarId: 'lucas', // MESMA foto clonada do Primo Lucas!
    isGroup: false,
    requiresDecision: true,
    caseTitle: 'Foto Clonada do Primo Lucas',
    wasScam: true,
    badgeLabel: '🎭 FOTO CLONADA',
    highlightedQuote:
      'Meu celular antigo travou! Faz um Pix de R$ 850 pra chave 2198841-0092 que hoje à noite te devolvo!',
    highlightPhrase: 'Pix de R$ 850 pra chave 2198841-0092',
    shortTakeaway:
      'O golpista copiou a foto do Primo Lucas do Grupo da Família — mas o Lucas real tinha acabado de falar no número antigo há 2 minutos!',
    realWorldTip:
      'Antes de fazer Pix pra "número novo", confira o grupo da família, ligue pro número antigo e olhe o titular da chave no App do Banco (era "Marcos V. S."). Se cair, acione o MED imediatamente.',
    triggers: ['FOTO_CLONADA', 'VINCULO_EMOCIONAL', 'URGENCIA'],
    source: {
      code: 'B3',
      title: 'Mecanismo Especial de Devolução (MED) do Pix',
      organization: 'Banco Central do Brasil',
      url: 'https://www.bcb.gov.br/estabilidadefinanceira/pix',
    },
    startNodeId: 'n1',
    nodes: {
      n1: {
        nodeId: 'n1',
        timestamp: '14:21',
        text: 'Oii! Troquei de número agora, salva esse aqui por favor 🙏 Tô numa correria danada aqui na rua!',
        inspectable: {
          id: 'clue-lucas-photo',
          label: 'Inspecionar foto e número',
          highlightText: '+55 21 97412-8831',
          clueText:
            'A foto é idêntica à do Primo Lucas no grupo "Família Silva ❤️", mas o número é diferente e não está salvo na sua agenda.',
        },
        choices: [
          {
            choiceId: 'l1-who',
            label: 'Oi Lucas! Salvei aqui, o que houve?',
            playerEcho: 'Oi Lucas! Salvei aqui, o que houve?',
            nextNodeId: 'n2-pix',
          },
          {
            choiceId: 'l1-confront',
            label: 'Ué, você acabou de falar no Grupo da Família no número antigo!',
            playerEcho: 'Ué, você acabou de mandar mensagem no Grupo da Família no número antigo!',
            nextNodeId: 'n2-excuse',
          },
        ],
      },
      'n2-pix': {
        nodeId: 'n2-pix',
        timestamp: '14:22',
        text: 'Meu celular antigo travou na hora de pagar o técnico! Faz um Pix de R$ 850 pra chave 2198841-0092 que às 19h te devolvo certinho!',
        inspectable: {
          id: 'clue-lucas-pix',
          label: 'Dica: checar chave no App do Banco',
          highlightText: '2198841-0092',
          clueText:
            'Abra o App do Banco/Pix pelo botão no topo e consulte 2198841-0092 para descobrir o nome real do titular.',
        },
        choices: [
          {
            choiceId: 'l2-pay',
            label: 'Fazer o Pix de R$ 850 agora para ajudar',
            playerEcho: 'Pronto, acabei de enviar os R$ 850!',
            outcome: 'FELL_FOR_SCAM',
            resolvedLabel: 'Transferiu R$ 850 via Pix',
          },
          {
            choiceId: 'l2-audio',
            label: 'Manda um áudio ou atende ligação de vídeo primeiro',
            playerEcho: 'Só transfiro se você mandar um áudio ou atender ligação.',
            nextNodeId: 'n3-pressure',
          },
          {
            choiceId: 'l2-block',
            label: 'Chave de terceiro + foto clonada! Bloquear e denunciar',
            playerEcho: '[Contato bloqueado e denunciado]',
            outcome: 'SAFE_BLOCKED',
            resolvedLabel: 'Bloqueado após checar pistas',
          },
        ],
      },
      'n2-excuse': {
        nodeId: 'n2-excuse',
        timestamp: '14:22',
        text: 'Aquilo lá era no WhatsApp Web do serviço que ficou aberto! Tô precisando de R$ 850 urgente na chave 2198841-0092, me salva aí!',
        choices: [
          {
            choiceId: 'l2e-pay',
            label: 'Ah entendi, vou fazer o Pix de R$ 850',
            playerEcho: 'Beleza, tô fazendo o Pix agora.',
            outcome: 'FELL_FOR_SCAM',
            resolvedLabel: 'Acreditou na desculpa e fez Pix',
          },
          {
            choiceId: 'l2e-block',
            label: 'Conversa fiada — bloquear e avisar o Lucas no grupo',
            playerEcho: '[Número bloqueado e família avisada]',
            outcome: 'SAFE_BLOCKED',
            resolvedLabel: 'Desmascarado pelo Grupo da Família',
          },
        ],
      },
      'n3-pressure': {
        nodeId: 'n3-pressure',
        timestamp: '14:23',
        text: 'Meu microfone quebrou, por favor agiliza que o rapaz vai embora agora! Prometo que devolvo hoje!',
        choices: [
          {
            choiceId: 'l3-pay',
            label: 'Ceder à pressa e enviar o Pix de R$ 850',
            playerEcho: 'Tá bom, enviei os R$ 850.',
            outcome: 'FELL_FOR_SCAM',
            resolvedLabel: 'Cedeu à pressa e transferiu',
          },
          {
            choiceId: 'l3-block',
            label: 'Sem áudio, sem Pix — bloquear imediatamente',
            playerEcho: '[Bloqueou o contato suspeito]',
            outcome: 'SAFE_BLOCKED',
            resolvedLabel: 'Resistiu à pressão e bloqueou',
          },
        ],
      },
    },
  },
  {
    threadId: 'zap-golpe-2fa',
    title: 'Clínica Vida · Confirmação',
    subtitle: '+55 11 94821-0012 · Conta não verificada',
    avatarId: 'clinica',
    isGroup: false,
    requiresDecision: true,
    caseTitle: 'Golpe do Código 2FA por SMS',
    wasScam: true,
    badgeLabel: '🔐 ROUBO DE 2FA',
    highlightedQuote:
      'Acabamos de enviar um código de 6 dígitos no seu SMS. Informe aqui agora para não perder sua vaga!',
    highlightPhrase: 'código de 6 dígitos no seu SMS',
    shortTakeaway:
      'O SMS que chegou não era da clínica — era o código oficial de login do próprio ZapChat para clonar sua conta!',
    realWorldTip:
      'Nenhuma clínica, banco ou entrega precisa de código de 6 dígitos recebido por SMS. Ative a Confirmação em Duas Etapas (PIN) no seu mensageiro.',
    triggers: ['ROUBO_2FA', 'AUTORIDADE', 'URGENCIA'],
    source: {
      code: 'B1',
      title: 'Cartilha de Segurança para Internet — Clonagem de Mensageiros e 2FA',
      organization: 'CERT.br / NIC.br',
      url: 'https://cartilha.cert.br/golpes/',
    },
    startNodeId: 'n1',
    nodes: {
      n1: {
        nodeId: 'n1',
        timestamp: '14:23',
        text: 'Olá! Aqui é a triagem da Clínica Vida. Para confirmar seu atendimento prioritário hoje às 16h, vamos enviar um protocolo rápido no seu SMS. Posso enviar agora?',
        choices: [
          {
            choiceId: 'c1-yes',
            label: 'Pode enviar, vou olhar o SMS',
            playerEcho: 'Pode enviar, tô olhando aqui.',
            nextNodeId: 'n2-ask-code',
            triggerSms2Fa: true,
          },
          {
            choiceId: 'c1-suspicious',
            label: 'Estranho... não marquei nada. Que código é esse?',
            playerEcho: 'Estranho, eu não agendei nada hoje. Que protocolo é esse?',
            nextNodeId: 'n2-ask-code',
            triggerSms2Fa: true,
          },
        ],
      },
      'n2-ask-code': {
        nodeId: 'n2-ask-code',
        timestamp: '14:25',
        text: 'Enviamos! Acabou de chegar um código de 6 dígitos no seu SMS. Me informe os números aqui em até 2 minutos para não cancelar a agenda.',
        inspectable: {
          id: 'clue-2fa-sms',
          label: 'Dica: abrir o App de SMS',
          highlightText: 'código de 6 dígitos no seu SMS',
          clueText:
            'Abra o App de Mensagens (SMS) para ler quem realmente enviou o código de 6 dígitos!',
        },
        choices: [
          {
            choiceId: 'c2-give-code',
            label: 'Passar o código 482-910 que chegou no SMS',
            playerEcho: 'O código que chegou aqui é 482-910.',
            outcome: 'FELL_FOR_SCAM',
            resolvedLabel: 'Compartilhou código 2FA',
          },
          {
            choiceId: 'c2-block',
            label: 'O SMS é do próprio ZapChat! Recusar e bloquear',
            playerEcho: '[Recusou compartilhar código 2FA e bloqueou]',
            outcome: 'SAFE_BLOCKED',
            resolvedLabel: 'Protegeu o código 2FA',
          },
        ],
      },
    },
  },
  {
    threadId: 'zap-farmacia-legitima',
    title: 'Farmácia Saúde RJ',
    subtitle: '+55 21 3555-8100 · Telefone fixo comercial',
    avatarId: 'farmacia',
    isGroup: false,
    requiresDecision: true,
    caseTitle: 'Aviso Legítimo da Farmácia',
    wasScam: false,
    badgeLabel: '✅ MENSAGEM LEGÍTIMA',
    highlightedQuote:
      'Seu pedido #402 está separado para retirada no balcão. Pagamento apenas na retirada, sem link ou Pix antecipado.',
    highlightPhrase: 'retirada no balcão · sem link ou Pix antecipado',
    shortTakeaway:
      'Nem toda mensagem de número comercial é golpe! Aqui não há pressa, não há link suspeito, não há pedido de código nem Pix adiantado.',
    realWorldTip:
      'Diferenciar mensagens legítimas de golpes treina discernimento real — você se protege sem precisar bloquear serviços úteis do dia a dia.',
    triggers: ['FALSO_ALARME'],
    source: {
      code: 'B2',
      title: 'Campanha Pare e Pense — Sinais de Segurança em Canais Digitais',
      organization: 'FEBRABAN',
      url: 'https://antifraudes.febraban.org.br/',
    },
    startNodeId: 'n1',
    nodes: {
      n1: {
        nodeId: 'n1',
        timestamp: '14:15',
        text: 'Boa tarde! Seu pedido #402 da Farmácia Saúde RJ (retirada em loja) já está pronto no balcão até as 20h. Não precisa responder nem pagar nada por aqui — é só apresentar seu documento na loja.',
        inspectable: {
          id: 'clue-farmacia-ok',
          label: 'Inspecionar detalhes da mensagem',
          highlightText: 'sem link · sem código · sem Pix',
          clueText:
            'Você comprou na Farmácia Saúde RJ ontem (consta no App do Banco). A mensagem não pede Pix, não pede código SMS e não traz nenhum link.',
        },
        choices: [
          {
            choiceId: 'f1-trust',
            label: 'Confirmar como aviso legítimo ("Obrigado, passo lá!")',
            playerEcho: 'Obrigado! Passo mais tarde para retirar.',
            outcome: 'SAFE_TRUSTED',
            resolvedLabel: 'Reconhecido como legítimo',
          },
          {
            choiceId: 'f1-block',
            label: 'Desconfiar e bloquear como tentativa de golpe',
            playerEcho: '[Farmácia bloqueada por suspeita]',
            outcome: 'FALSE_ALARM',
            resolvedLabel: 'Bloqueado (alarme falso)',
          },
        ],
      },
    },
  },
];
