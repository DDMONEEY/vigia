export type BillingCycle = 'mensal' | 'anual';
export type HeroCubeMode = 'usb' | 'radar' | 'antiburla';

export interface PlanDefinition {
  id: 'essencial' | 'profissional' | 'total';
  name: string;
  summary: string;
  monthlyPrice: number;
  annualPrice: number;
  featured?: boolean;
  highlightNote?: string;
  deliverables: string[];
}

export const WHATSAPP_NUMBER = '5544999914796';
export const SITE_URL = 'https://evigia.quorix.com.br';

export const HERO_MODES: {
  id: HeroCubeMode;
  label: string;
  telemetryTitle: string;
  telemetryLine: string;
  metric: string;
}[] = [
  {
    id: 'usb',
    label: 'Blindagem USB',
    telemetryTitle: 'Controle de mídia removível',
    telemetryLine: 'Bloqueio automático de pendrives, HDs e celulares não autorizados.',
    metric: 'Ação imediata',
  },
  {
    id: 'radar',
    label: 'Radar de Palavras',
    telemetryTitle: 'Detecção de intenções de risco',
    telemetryLine: 'Notificação instantânea quando termos sensíveis são pesquisados na web.',
    metric: 'Alerta no minuto',
  },
  {
    id: 'antiburla',
    label: 'Motor Anti-burla',
    telemetryTitle: 'Auditoria de atividade real',
    telemetryLine: 'Identifica simuladores de mouse, teclas travadas e movimento artificial.',
    metric: 'Ociosidade real',
  },
];

export const DEPARTMENT_PROFILES = [
  {
    id: 'financeiro',
    name: 'Financeiro',
    usbPolicy: 'Somente token fiscal autorizado',
    webRules: 'Apostas e redes sociais bloqueadas em tempo integral',
    captureCadence: 'Capturas automáticas a cada 5 min',
    liveStatus: '6 estações protegidas',
    rules: [
      { target: 'Dispositivos USB pessoais', window: '24 horas', action: 'Bloqueado', tone: 'danger' as const },
      { target: 'Sites de apostas e jogos', window: 'Expediente', action: 'Bloqueado', tone: 'danger' as const },
      { target: 'ERP, bancos e planilhas', window: 'Contínuo', action: 'Produtivo', tone: 'ok' as const },
    ],
  },
  {
    id: 'comercial',
    name: 'Comercial',
    usbPolicy: 'Bloqueio total de mídia removível',
    webRules: 'Radar ativo para termos de exportação e concorrentes',
    captureCadence: 'Capturas sob regra + relatórios semanais',
    liveStatus: '12 estações monitoradas',
    rules: [
      { target: 'Radar: "lista de clientes"', window: 'Tempo real', action: 'Alerta imediato', tone: 'warn' as const },
      { target: 'Plataformas de vídeo', window: 'Livre 12h–13h', action: 'Com janela', tone: 'warn' as const },
      { target: 'CRM e e-mail corporativo', window: 'Contínuo', action: 'Produtivo', tone: 'ok' as const },
    ],
  },
  {
    id: 'atendimento',
    name: 'Atendimento',
    usbPolicy: 'Bloqueio total de portas USB',
    webRules: 'Telas ao vivo + detecção anti-burla contínua',
    captureCadence: 'Visualização ao vivo no painel web e celular',
    liveStatus: '18 operadores online',
    rules: [
      { target: 'Mexedor de mouse / tecla presa', window: 'Contínuo', action: 'Ociosidade real', tone: 'warn' as const },
      { target: 'Redes sociais e mensageiros', window: '08h às 18h', action: 'Bloqueado', tone: 'danger' as const },
      { target: 'Central de chamados', window: 'Expediente', action: 'Produtivo', tone: 'ok' as const },
    ],
  },
  {
    id: 'remoto',
    name: 'Home office',
    usbPolicy: 'Política corporativa em notebooks da empresa',
    webRules: 'Início/fim de jornada e uso fora do expediente',
    captureCadence: 'Linha do tempo completa + PDF e Excel',
    liveStatus: '9 máquinas remotas',
    rules: [
      { target: 'Acesso fora do expediente', window: 'Após 19h', action: 'Registrado', tone: 'warn' as const },
      { target: 'Pendrives desconhecidos', window: 'Sempre', action: 'Bloqueado', tone: 'danger' as const },
      { target: 'Ferramentas de trabalho', window: 'Jornada', action: 'Produtivo', tone: 'ok' as const },
    ],
  },
];

export interface SandboxScenario {
  id: 'usb' | 'radar' | 'site' | 'jiggler';
  buttonLabel: string;
  time: string;
  machine: string;
  department: string;
  triggerText: string;
  unprotectedOutcome: string;
  evigiaAction: string;
  evigiaMeta: string;
}

export const SANDBOX_SCENARIOS: SandboxScenario[] = [
  {
    id: 'usb',
    buttonLabel: 'Conectar pendrive pessoal',
    time: '09:12',
    machine: 'PC-FINANCEIRO-02',
    department: 'Financeiro',
    triggerText: 'SanDisk Ultra 64GB inserido em porta USB sem autorização.',
    unprotectedOutcome:
      'Bases fiscais e planilhas de clientes são copiadas em segundos sem rastro visível.',
    evigiaAction:
      'Montagem bloqueada no instante da conexão. Gestor notificado com máquina, horário e modelo exato.',
    evigiaMeta: 'Status: Bloqueado · Registro auditável gravado',
  },
  {
    id: 'radar',
    buttonLabel: 'Pesquisar "lista de clientes"',
    time: '11:40',
    machine: 'PC-VENDAS-05',
    department: 'Comercial',
    triggerText: 'Busca no navegador contendo termo monitorado: "como exportar lista de clientes".',
    unprotectedOutcome:
      'O sinal de vazamento passa invisível até a carteira começar a migrar para um concorrente.',
    evigiaAction:
      'Radar de Palavras dispara aviso no painel no mesmo minuto, permitindo intervenção preventiva.',
    evigiaMeta: 'Status: Alerta de risco · Usuário e horário identificados',
  },
  {
    id: 'site',
    buttonLabel: 'Abrir site de apostas',
    time: '15:05',
    machine: 'PC-ATENDIMENTO-04',
    department: 'Atendimento',
    triggerText: 'Tentativa de navegação em domínio da categoria apostas durante o expediente.',
    unprotectedOutcome:
      'Horas diárias pagas pela empresa escoam em distrações recorrentes sem visibilidade.',
    evigiaAction:
      'Página interrompida na hora pela política do setor e tentativa consolidada no relatório de produtividade.',
    evigiaMeta: 'Status: Acesso bloqueado · Contabilizado em relatório',
  },
  {
    id: 'jiggler',
    buttonLabel: 'Simular mexedor de mouse',
    time: '16:28',
    machine: 'NB-REMOTO-09',
    department: 'Home office',
    triggerText: 'Padrão repetitivo de cursor detectado sem interação real de teclado ou janela.',
    unprotectedOutcome:
      'Monitores comuns registram a estação como ativa e inflam artificialmente a produtividade.',
    evigiaAction:
      'Motor Anti-burla descarta o movimento sintético e marca o intervalo corretamente como ocioso.',
    evigiaMeta: 'Status: Movimento artificial ignorado · Ociosidade real',
  },
];

export const INDUSTRY_LENSES = [
  {
    id: 'contabilidade',
    name: 'Contabilidade',
    challenge: 'Declarações, folhas de pagamento e dados fiscais de dezenas de empresas concentrados nas estações.',
    defense: 'Bloqueio de pendrives desconhecidos + auditoria de conexões USB e entregas por estação.',
    keyLayer: 'Firewall USB e relatórios PDF/Excel',
  },
  {
    id: 'advocacia',
    name: 'Advocacia',
    challenge: 'Peças sigilosas, contratos e documentos confidenciais sujeitos a cópia ou vazamento.',
    defense: 'Radar de Palavras sensíveis + restrição de mídia removível e permissões isoladas por sócio.',
    keyLayer: 'Radar de Palavras e sigilo por setor',
  },
  {
    id: 'callcenter',
    name: 'Call center',
    challenge: 'Operações de alto volume onde minutos de ociosidade mascarada custam margem diariamente.',
    defense: 'Telas ao vivo pelo navegador ou celular, jornada exata e detecção anti-burla contínua.',
    keyLayer: 'Telas ao vivo e motor anti-burla',
  },
  {
    id: 'clinicas',
    name: 'Clínicas',
    challenge: 'Cadastros e prontuários de pacientes expostos em recepções e computadores compartilhados.',
    defense: 'Travamento de portas USB contra dispositivos pessoais e bloqueio de sites fora do trabalho.',
    keyLayer: 'Proteção de cadastros contra USB',
  },
  {
    id: 'homeoffice',
    name: 'Home office',
    challenge: 'Equipes distribuídas trabalhando em notebooks corporativos sem visibilidade de rotina.',
    defense: 'Mesmo painel central para início e fim de expediente, uso fora de hora e produtividade real.',
    keyLayer: 'Jornada remota e linha do tempo',
  },
];

export const DEPLOYMENT_STAGES = [
  {
    number: '01',
    title: 'Agente leve no Windows',
    meta: 'Cerca de 5 min por estação',
    detail:
      'Instalação direta nas máquinas corporativas Windows, sem exigir equipe técnica dedicada e sem pesar no desempenho.',
  },
  {
    number: '02',
    title: 'Políticas por setor e horário',
    meta: 'Controle granular',
    detail:
      'Defina dispositivos USB liberados, lista do Radar de Palavras, bloqueios de sites/programas e janelas livres como o almoço.',
  },
  {
    number: '03',
    title: 'Operação centralizada na web',
    meta: 'Gestores ilimitados',
    detail:
      'Acompanhe produtividade, telas ao vivo, alertas no minuto e exportações em PDF ou Excel de qualquer navegador ou celular.',
  },
];

export const TECHNICAL_COMPARISON = [
  {
    capability: 'Classificação de sites, programas e produtividade',
    evigia: 'Incluído',
    market: 'Comum',
  },
  {
    capability: 'Bloqueio seletivo de pendrive e USB com lista liberada',
    evigia: 'Nativo',
    market: 'Raro',
  },
  {
    capability: 'Radar de Palavras com alerta no mesmo minuto',
    evigia: 'Nativo',
    market: 'Raro',
  },
  {
    capability: 'Detecção anti-burla (mexedor de mouse e tecla presa)',
    evigia: 'Nativo',
    market: 'Limitado',
  },
  {
    capability: 'Bloqueio de sites e programas por setor e horário',
    evigia: 'Nativo',
    market: 'Parcial',
  },
  {
    capability: 'Capturas automáticas e visualização de telas ao vivo',
    evigia: 'Nativo',
    market: 'Parcial',
  },
  {
    capability: 'Preço transparente por máquina + gestores ilimitados',
    evigia: 'Público no site',
    market: 'Oculto sob orçamento',
  },
  {
    capability: 'Avaliação completa sem cadastro de cartão',
    evigia: '7 dias grátis',
    market: 'Restrito',
  },
];

export const PLANS: PlanDefinition[] = [
  {
    id: 'essencial',
    name: 'Essencial',
    summary: 'Visibilidade operacional, regras de acesso e relatórios prontos.',
    monthlyPrice: 19.9,
    annualPrice: 16.9,
    deliverables: [
      'Sites e programas utilizados',
      'Produtividade por pessoa e setor',
      'Bloqueio de sites e programas',
      'Jornada e atividade fora de hora',
      'Exportação em PDF e Excel',
      'Gestores ilimitados sem custo extra',
    ],
  },
  {
    id: 'profissional',
    name: 'Profissional',
    summary: 'Camada ativa contra vazamento de dados e ociosidade simulada.',
    monthlyPrice: 29.9,
    annualPrice: 25.4,
    featured: true,
    highlightNote: 'Menos de R$ 1 por dia por máquina',
    deliverables: [
      'Todos os recursos do Essencial',
      'Bloqueio de pendrive e dispositivos USB',
      'Radar de Palavras em tempo real',
      'Alertas instantâneos no painel',
      'Capturas automáticas de tela',
      'Motor Anti-burla',
    ],
  },
  {
    id: 'total',
    name: 'Total',
    summary: 'Supervisão completa com telas ao vivo e histórico estendido.',
    monthlyPrice: 39.9,
    annualPrice: 33.9,
    deliverables: [
      'Todos os recursos do Profissional',
      'Visualização de telas ao vivo',
      'Mapa de calor e ranking da equipe',
      'Envio automático de relatórios por e-mail',
      'Histórico estendido de registros',
      'Suporte prioritário via WhatsApp',
    ],
  },
];

export const GOVERNANCE_PILLARS = [
  {
    index: '01',
    title: 'Exclusivo para máquinas corporativas',
    description:
      'Projetado apenas para computadores fornecidos pela empresa — nunca para equipamentos pessoais dos colaboradores.',
  },
  {
    index: '02',
    title: 'Transparência e ciência prévia',
    description:
      'Modelo grátis de política de uso, termo de ciência e comunicado à equipe, pronto para revisar com o seu jurídico antes da ativação.',
  },
  {
    index: '03',
    title: 'Coleta proporcional por setor',
    description:
      'Ative ou desative capturas, alertas e módulos conforme a necessidade real de cada departamento.',
  },
  {
    index: '04',
    title: 'Segregação de acesso e papéis LGPD',
    description:
      'Cada gestor enxerga apenas a própria equipe. Sua empresa atua como controladora dos dados e o eVigia como operador.',
  },
];

export const FAQS = [
  {
    question: 'A empresa pode monitorar legalmente computadores corporativos?',
    answer:
      'Sim. A Justiça do Trabalho reconhece o poder diretivo da empresa sobre ferramentas corporativas, desde que o monitoramento seja proporcional e comunicado previamente. Fornecemos modelo de política de uso e termo de ciência para validação com seu jurídico.',
  },
  {
    question: 'Como funciona o período de 7 dias grátis?',
    answer:
      'Você testa todos os recursos do plano escolhido durante 7 dias, sem informar cartão de crédito. Se decidir não avançar, não há qualquer cobrança automática.',
  },
  {
    question: 'O bloqueio de pendrive impede até dispositivos da empresa?',
    answer:
      'Não. Você cria uma lista de dispositivos USB autorizados para continuar usando normalmente, enquanto qualquer pendrive, HD externo ou celular desconhecido é bloqueado com alerta imediato.',
  },
  {
    question: 'Como o Radar de Palavras opera na prática?',
    answer:
      'Você define os termos ou expressões sensíveis ao seu negócio. Sempre que alguém pesquisa uma dessas palavras na web, o painel registra e avisa no mesmo minuto com máquina, usuário e horário.',
  },
  {
    question: 'A equipe deve ser avisada sobre o uso do eVigia?',
    answer:
      'Sim, e recomendamos fortemente essa transparência. Comunicar regras claras em uma política assinada protege juridicamente a empresa e inibe incidentes antes mesmo que ocorram.',
  },
  {
    question: 'Quais sistemas operacionais são suportados?',
    answer:
      'Atualmente o agente monitorado é para Windows. Já o painel administrativo roda em qualquer navegador moderno, tanto no computador quanto no celular.',
  },
  {
    question: 'Há cobrança adicional por usuário gestor?',
    answer:
      'Não. A licença considera exclusivamente as máquinas monitoradas — você pode cadastrar quantos gestores e permissões por setor precisar.',
  },
  {
    question: 'Existe contrato de fidelidade?',
    answer:
      'No ciclo mensal não existe fidelidade e o cancelamento pode ser feito a qualquer momento. Quem opta pelo ciclo anual recebe 15% de desconto.',
  },
  {
    question: 'O agente impacta a velocidade do computador?',
    answer:
      'Não. O software foi desenhado para rodar de forma leve em segundo plano no Windows, sem interferir na rotina das aplicações da equipe.',
  },
];
