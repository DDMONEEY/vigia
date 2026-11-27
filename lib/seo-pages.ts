/**
 * Páginas de conteúdo para busca (SEO). Os textos citam apenas recursos que
 * o site já descreve; não prometer nada além disso sem confirmar no produto.
 */

export interface SeoSection {
  h2: string;
  paras?: string[];
  bullets?: string[];
}

export interface SeoPage {
  path: string;
  crumb: string;
  title: string;
  description: string;
  eyebrow: string;
  h1: string;
  lead: string;
  highlights: { label: string; text: string }[];
  sections: SeoSection[];
  steps?: { title: string; text: string }[];
  plan?: string;
  faq: { q: string; a: string }[];
  related: string[];
  updated: string;
}

export const SEO_PAGES: Record<string, SeoPage> = {
  pendrive: {
    path: '/recursos/bloqueio-de-pendrive-usb',
    crumb: 'Bloqueio de pendrive e USB',
    title: 'Bloquear Pendrive e USB nos PCs da Empresa | eVigia',
    description:
      'Bloqueie pendrives, HDs externos e celulares por cabo nos computadores da empresa, sem GPO nem regedit. Libere só os autorizados. Teste grátis por 7 dias.',
    eyebrow: 'Recurso · Proteção contra vazamento',
    h1: 'Bloqueio de pendrive e USB nos computadores da empresa',
    lead:
      'Um pendrive basta para levar a base de clientes, contratos e tabelas de preço. Com o eVigia, você libera só os dispositivos da empresa, bloqueia o resto e recebe um aviso a cada tentativa.',
    highlights: [
      { label: 'Bloqueio automático', text: 'Pendrives, HDs externos e celulares conectados por cabo, quando não autorizados.' },
      { label: 'Lista de liberados', text: 'Cadastre os pendrives da empresa para continuar usando normalmente.' },
      { label: 'Aviso na hora', text: 'Máquina, horário e modelo do dispositivo no painel.' },
    ],
    sections: [
      {
        h2: 'Por que bloquear pendrive na empresa',
        paras: [
          'A porta USB é a saída mais simples para dados da empresa. Ninguém precisa de senha nem de internet: basta plugar um pendrive e copiar. E o caminho inverso também existe: arquivos infectados entram por dispositivos trazidos de casa.',
        ],
        bullets: [
          'Vazamento de dados de clientes, que pode gerar responsabilidade perante a LGPD.',
          'Cópia de documentos, tabelas de preço e carteira de clientes antes de um funcionário sair.',
          'Entrada de vírus e programas maliciosos por dispositivos pessoais.',
        ],
      },
      {
        h2: 'Como funciona no eVigia',
        bullets: [
          'Dispositivos de armazenamento USB não autorizados são bloqueados no momento da conexão.',
          'Você mantém uma lista de dispositivos liberados, como os pendrives oficiais da empresa.',
          'Cada tentativa gera um alerta no painel com a máquina, o horário e o modelo do dispositivo.',
          'O histórico do que foi conectado fica registrado para consulta e auditoria.',
          'As regras podem ser diferentes por setor: o financeiro pode ter regra mais rígida que o comercial, por exemplo.',
        ],
      },
      {
        h2: 'Sem GPO, sem regedit, sem técnico em cada máquina',
        paras: [
          'Dá para bloquear USB pelo próprio Windows, mas o caminho é técnico. A Diretiva de Grupo (GPO) exige edições Pro ou Enterprise e, para valer em todas as máquinas, um servidor de domínio. Pelo editor de registro (regedit), é preciso alterar computador por computador. Nos dois casos, não existe lista de dispositivos liberados com poucos cliques nem aviso quando alguém tenta usar um pendrive.',
          'No eVigia, a regra é definida uma vez no painel web e vale para as máquinas escolhidas, com alerta e histórico.',
        ],
      },
    ],
    steps: [
      { title: 'Instale o agente', text: 'Um instalador leve para Windows, cerca de 5 minutos por máquina.' },
      { title: 'Cadastre os liberados', text: 'Informe os pendrives da empresa que podem continuar funcionando.' },
      { title: 'Acompanhe os alertas', text: 'Cada tentativa de uso de um dispositivo desconhecido aparece no painel.' },
    ],
    plan: 'O bloqueio de pendrive e USB está nos planos Profissional e Total.',
    faq: [
      {
        q: 'Posso continuar usando os pendrives da empresa?',
        a: 'Sim. Você cadastra os dispositivos autorizados e eles continuam funcionando normalmente. Os desconhecidos são bloqueados.',
      },
      {
        q: 'Fico sabendo quando alguém tenta usar um pendrive?',
        a: 'Sim. Cada tentativa gera um alerta no painel com a máquina, o horário e o modelo do dispositivo.',
      },
      {
        q: 'Preciso de servidor ou de técnico de TI?',
        a: 'Não. Você instala o agente em cada computador Windows e define as regras pelo painel web, de qualquer navegador.',
      },
      {
        q: 'Preciso avisar a equipe sobre o bloqueio?',
        a: 'Recomendamos que sim. Informe as regras em uma política de uso assinada. Oferecemos um modelo grátis para você adaptar com seu jurídico.',
      },
    ],
    related: ['radar', 'lgpd', 'homeoffice'],
    updated: '2026-11-27',
  },

  radar: {
    path: '/recursos/radar-de-palavras',
    crumb: 'Radar de Palavras',
    title: 'Radar de Palavras: Alerta de Pesquisas na Empresa | eVigia',
    description:
      'Receba um alerta quando alguém pesquisar uma palavra da sua lista de risco: nome do concorrente, lista de clientes, apostas. Teste grátis por 7 dias.',
    eyebrow: 'Recurso · Prevenção ativa',
    h1: 'Radar de Palavras: saiba na hora quando alguém pesquisa um termo de risco',
    lead:
      'A maioria dos sistemas só mostra o que já aconteceu. O Radar de Palavras avisa no mesmo minuto em que uma palavra da sua lista é pesquisada na internet, para você agir antes de o problema crescer.',
    highlights: [
      { label: 'Sua lista', text: 'Você define as palavras e expressões que importam para o seu negócio.' },
      { label: 'Alerta no minuto', text: 'Máquina, usuário e horário de cada ocorrência no painel.' },
      { label: 'Histórico', text: 'Todas as ocorrências ficam registradas para consulta.' },
    ],
    sections: [
      {
        h2: 'Para que serve',
        paras: [
          'Pesquisas na internet costumam revelar a intenção antes da ação. Alguém que procura “como exportar lista de clientes” ou o nome do concorrente pode estar prestes a levar dados da empresa. O Radar transforma esses sinais em alertas.',
        ],
        bullets: [
          'Prevenir vazamento de dados: “lista de clientes”, “exportar contatos”, “tabela de preços”.',
          'Proteger a carteira: o nome dos seus concorrentes.',
          'Reduzir distrações e riscos: “apostas”, “cassino” e termos ligados a sites proibidos.',
        ],
      },
      {
        h2: 'Como montar uma boa lista',
        paras: [
          'Foque em riscos do negócio, não na vida pessoal das pessoas. Uma boa lista é curta, ligada à segurança da informação e às atividades da empresa, e está descrita na política de uso que a equipe assina.',
        ],
        bullets: [
          'Comece com 10 a 20 termos e ajuste conforme os alertas aparecem.',
          'Inclua variações: singular e plural, com e sem acento.',
          'Evite termos sobre saúde, religião, política ou vida íntima: além de não ajudarem a proteger a empresa, envolvem dados pessoais sensíveis.',
        ],
      },
      {
        h2: 'O que nenhum outro monitor faz',
        paras: [
          'Os monitores de produtividade mais comuns mostram sites e programas usados, quase sempre em relatórios para olhar depois. Na pesquisa que fizemos com concorrentes nacionais e internacionais, não encontramos alerta por palavra pesquisada em plano para pequenas empresas: quando existe algo parecido, fica em módulos caros de prevenção de vazamento.',
        ],
      },
    ],
    steps: [
      { title: 'Cadastre os termos', text: 'Monte a lista de palavras e expressões de risco no painel.' },
      { title: 'Ative por setor', text: 'Escolha em quais equipes o Radar fica ligado.' },
      { title: 'Receba os alertas', text: 'Cada pesquisa com um termo da lista aparece no mesmo minuto.' },
    ],
    plan: 'O Radar de Palavras está nos planos Profissional e Total.',
    faq: [
      {
        q: 'O Radar lê conversas ou mensagens pessoais?',
        a: 'O Radar registra pesquisas na internet que contenham palavras da lista definida pela empresa. Recomendamos que a lista e o funcionamento estejam descritos na política de uso que a equipe assina.',
      },
      {
        q: 'Quantas palavras posso cadastrar?',
        a: 'Você monta a lista do seu jeito. Recomendamos começar com poucos termos, ligados a riscos reais do negócio, e ajustar com o tempo.',
      },
      {
        q: 'Quem recebe os alertas?',
        a: 'Os gestores com acesso ao setor. Cada gestor vê apenas a própria equipe.',
      },
      {
        q: 'É legal usar o Radar de Palavras?',
        a: 'O monitoramento de equipamentos da empresa é aceito quando a equipe é informada e o uso é proporcional. Veja o nosso guia sobre LGPD e monitoramento e use o modelo grátis de política de uso.',
      },
    ],
    related: ['pendrive', 'lgpd', 'homeoffice'],
    updated: '2026-11-27',
  },

  homeoffice: {
    path: '/monitoramento-home-office',
    crumb: 'Monitoramento de home office',
    title: 'Monitoramento de Home Office para Empresas | eVigia',
    description:
      'Acompanhe a equipe remota com transparência: jornada, produtividade e sites, nos notebooks da empresa. A partir de R$ 19,90 por máquina. Teste grátis.',
    eyebrow: 'Solução · Trabalho remoto',
    h1: 'Monitoramento de home office com transparência',
    lead:
      'Com a equipe em casa, ficou difícil saber como o trabalho está indo. O eVigia mostra jornada, produtividade e uso dos notebooks da empresa no mesmo painel do escritório, sem planilha e sem achismo.',
    highlights: [
      { label: 'Jornada', text: 'Início e fim de uso, pausas e atividade fora do horário.' },
      { label: 'Produtividade', text: 'Sites e programas classificados em produtivo, neutro ou improdutivo.' },
      { label: 'Mesmo painel', text: 'Escritório e home office juntos, por setor ou por pessoa.' },
    ],
    sections: [
      {
        h2: 'O que você acompanha',
        bullets: [
          'Horário de início e fim de uso do computador e atividade fora do expediente.',
          'Sites e programas usados, com o tempo em cada um.',
          'Produtividade por pessoa e por setor, com relatórios em PDF e Excel.',
          'Capturas de tela automáticas (plano Profissional) e telas ao vivo (plano Total).',
          'Anti-burla: movimentadores de mouse e teclas presas não contam como trabalho.',
        ],
      },
      {
        h2: 'Monitorar sem virar vigilância',
        paras: [
          'Monitoramento bem feito melhora a confiança, em vez de piorar. O segredo é transparência: regras claras, comunicadas antes, e foco no trabalho, não na vida pessoal.',
        ],
        bullets: [
          'Use o monitoramento apenas em notebooks fornecidos pela empresa, nunca em equipamentos pessoais.',
          'Comunique a equipe e colete o termo de ciência antes de ativar.',
          'Ative só os recursos necessários para cada setor.',
          'Use os dados para organizar o trabalho e reconhecer quem entrega, não apenas para punir.',
        ],
      },
      {
        h2: 'Quanto custa',
        paras: [
          'O eVigia é cobrado por máquina, com gestores ilimitados. O plano Essencial, com jornada, produtividade e bloqueio de sites e programas, custa R$ 19,90 por máquina por mês. Todos os planos têm 7 dias grátis, sem cartão.',
        ],
      },
    ],
    steps: [
      { title: 'Instale nos notebooks', text: 'O agente para Windows leva cerca de 5 minutos por máquina.' },
      { title: 'Comunique a equipe', text: 'Use o modelo grátis de política de uso e termo de ciência.' },
      { title: 'Acompanhe pelo painel', text: 'Jornada e produtividade de quem está em casa ou no escritório.' },
    ],
    faq: [
      {
        q: 'A empresa pode monitorar funcionário em home office?',
        a: 'Pode, no equipamento fornecido pela empresa, com a equipe informada por uma política de uso e de forma proporcional ao objetivo. Veja o nosso guia sobre LGPD e monitoramento.',
      },
      {
        q: 'Funciona em computador pessoal do funcionário?',
        a: 'O eVigia é feito para computadores da empresa. Não recomendamos instalar em equipamentos pessoais dos colaboradores.',
      },
      {
        q: 'Substitui o ponto eletrônico?',
        a: 'Não. O eVigia mostra o uso do computador e ajuda a organizar a jornada, mas não substitui o registro de ponto exigido pela legislação.',
      },
      {
        q: 'Funciona em Mac?',
        a: 'No momento, o agente é para Windows. O painel funciona em qualquer navegador, inclusive no celular.',
      },
    ],
    related: ['lgpd', 'pendrive', 'radar'],
    updated: '2026-11-27',
  },

  lgpd: {
    path: '/lgpd-monitoramento-de-funcionarios',
    crumb: 'É legal monitorar funcionários?',
    title: 'É Legal Monitorar Funcionários? O Que Diz a LGPD | eVigia',
    description:
      'A empresa pode monitorar o computador do funcionário? Veja o que a LGPD e a Justiça do Trabalho permitem, os cuidados e um modelo grátis de termo.',
    eyebrow: 'Guia · LGPD e legislação trabalhista',
    h1: 'É legal monitorar o computador dos funcionários?',
    lead:
      'Resposta curta: sim, quando o computador é da empresa, a equipe é informada antes e o monitoramento é proporcional ao objetivo. Abaixo, o que a lei e a Justiça do Trabalho dizem e o passo a passo para fazer do jeito certo.',
    highlights: [
      { label: 'Equipamento da empresa', text: 'Nunca em celulares ou computadores pessoais.' },
      { label: 'Equipe informada', text: 'Política de uso escrita e termo de ciência assinado.' },
      { label: 'Proporcional', text: 'Só o necessário para cada finalidade.' },
    ],
    sections: [
      {
        h2: 'O que diz a legislação trabalhista',
        paras: [
          'O empregador tem o poder de dirigir e fiscalizar o trabalho e as ferramentas que fornece. Computadores, programas e contas corporativas são ferramentas de trabalho, e a Justiça do Trabalho, inclusive o TST, reconhece a fiscalização moderada desses recursos, especialmente quando existe regra prévia sobre o uso.',
          'O limite é a intimidade e a vida privada, protegidas pela Constituição. Por isso, tribunais trabalhistas já condenaram empresas por monitoramento feito às escondidas, por acesso a conversas pessoais e por captura de senhas. O problema não é monitorar: é monitorar sem transparência ou além do necessário.',
        ],
      },
      {
        h2: 'O que diz a LGPD',
        paras: [
          'A Lei Geral de Proteção de Dados (Lei 13.709/2018) não proíbe o monitoramento, mas exige que o tratamento de dados tenha finalidade definida, use só o necessário e seja transparente com as pessoas.',
        ],
        bullets: [
          'Base legal: em geral, o legítimo interesse da empresa (art. 7º, IX) na segurança da informação e na gestão do trabalho, além do cumprimento de obrigações legais e contratuais.',
          'Consentimento do funcionário não é a melhor base: na relação de emprego, ele não é livre para recusar.',
          'Necessidade: colete apenas o que serve à finalidade. Capturas de tela e telas ao vivo só onde fizer sentido.',
          'Transparência: informe o que é monitorado, por quê, quem acessa e por quanto tempo os dados ficam guardados.',
          'Direitos: o funcionário pode pedir acesso e correção dos seus dados (art. 18).',
          'Papéis: a empresa é a controladora dos dados; o fornecedor da ferramenta atua como operador.',
        ],
      },
      {
        h2: 'O que evitar',
        bullets: [
          'Monitorar sem avisar ou vender o monitoramento como “invisível”.',
          'Instalar em celulares, notebooks ou contas pessoais dos funcionários.',
          'Ler conversas pessoais, e-mails pessoais ou capturar senhas.',
          'Usar listas de palavras sobre saúde, religião, política ou vida íntima.',
          'Guardar registros por tempo indefinido ou dar acesso a muita gente.',
        ],
      },
      {
        h2: 'Passo a passo para monitorar do jeito certo',
        bullets: [
          'Escreva uma política de uso dos recursos de tecnologia, explicando o que é monitorado e para quê.',
          'Comunique a equipe e colete o termo de ciência de cada pessoa, inclusive de quem já trabalha na empresa.',
          'Defina quem pode ver as informações e por quanto tempo elas ficam guardadas.',
          'Ative só os recursos necessários para cada setor.',
          'Crie um canal para dúvidas e pedidos sobre dados pessoais.',
          'Revise tudo com o seu advogado ou contador.',
        ],
      },
    ],
    faq: [
      {
        q: 'Preciso de autorização do funcionário para monitorar?',
        a: 'O mais indicado não é pedir consentimento, e sim informar: política de uso escrita e termo de ciência assinado. A base legal costuma ser o legítimo interesse da empresa, com transparência e proporcionalidade.',
      },
      {
        q: 'Posso usar o monitoramento como prova em uma demissão?',
        a: 'Registros obtidos em equipamento da empresa, com regra prévia e ciência do funcionário, tendem a ser aceitos. A validade depende de cada caso, por isso vale orientação jurídica.',
      },
      {
        q: 'Posso monitorar o WhatsApp do funcionário?',
        a: 'Conversas pessoais são protegidas. Tribunais já condenaram empresas por acessar mensagens privadas de trabalhadores. Foque nos equipamentos e contas da empresa.',
      },
      {
        q: 'O eVigia é “100% LGPD”?',
        a: 'Nenhuma ferramenta garante isso sozinha: a conformidade depende de como cada empresa usa. O eVigia oferece recursos que ajudam, como acesso por setor e escolha do que coletar, e um modelo grátis de política de uso.',
      },
    ],
    related: ['homeoffice', 'pendrive', 'radar'],
    updated: '2026-11-27',
  },
};

export const SEO_LIST = Object.values(SEO_PAGES);
