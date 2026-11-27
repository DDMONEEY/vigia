/**
 * Modelos de documentos para a empresa cliente adaptar com o seu jurídico:
 * Política de Uso e Monitoramento, Termo de Ciência e Comunicado à equipe.
 * Não constituem aconselhamento jurídico.
 */

export interface PolicyFields {
  empresa: string;
  cnpj: string;
  cidade: string;
  contato: string;
  quemAcessa: string;
  retencao: string;
  horario: 'expediente' | 'sempre';
  vigencia: string;
  itens: Record<MonitorItemId, boolean>;
}

export type MonitorItemId =
  | 'sites'
  | 'atividade'
  | 'capturas'
  | 'aoVivo'
  | 'palavras'
  | 'usb'
  | 'bloqueios';

export const MONITOR_ITEMS: { id: MonitorItemId; label: string; text: string }[] = [
  { id: 'sites', label: 'Sites e programas usados', text: 'registro dos sites acessados e dos programas utilizados, com o respectivo tempo de uso;' },
  { id: 'atividade', label: 'Atividade e jornada', text: 'registro dos períodos de atividade e de inatividade no equipamento e dos horários de início e fim de uso;' },
  { id: 'capturas', label: 'Capturas de tela', text: 'capturas periódicas da tela do equipamento;' },
  { id: 'aoVivo', label: 'Telas ao vivo', text: 'visualização da tela do equipamento em tempo real por pessoas autorizadas;' },
  { id: 'palavras', label: 'Radar de Palavras', text: 'registro de pesquisas realizadas na internet que contenham palavras ou expressões de uma lista de risco definida pela EMPRESA, relacionada à segurança da informação e às atividades do negócio;' },
  { id: 'usb', label: 'Pendrive e USB', text: 'registro e bloqueio da conexão de dispositivos de armazenamento USB (pendrives, HDs externos, celulares conectados por cabo) não autorizados;' },
  { id: 'bloqueios', label: 'Bloqueio de sites e programas', text: 'bloqueio de acesso a sites e programas não relacionados ao trabalho ou que representem risco, conforme regras definidas pela EMPRESA;' },
];

export const DEFAULT_FIELDS: PolicyFields = {
  empresa: '',
  cnpj: '',
  cidade: '',
  contato: '',
  quemAcessa: 'gestores responsáveis por cada setor e a diretoria',
  retencao: '90',
  horario: 'sempre',
  vigencia: '',
  itens: { sites: true, atividade: true, capturas: true, aoVivo: true, palavras: true, usb: true, bloqueios: true },
};

export interface DocSection {
  title?: string;
  paras?: string[];
  items?: string[];
}

export interface DocModel {
  title: string;
  subtitle?: string;
  sections: DocSection[];
  signatures?: string[];
}

const blank = (v: string, label: string) => (v.trim() ? v.trim() : `[${label}]`);

function header(f: PolicyFields) {
  const empresa = blank(f.empresa, 'RAZÃO SOCIAL DA EMPRESA');
  const cnpj = blank(f.cnpj, 'CNPJ');
  return { empresa, cnpj };
}

export function buildPolicy(f: PolicyFields): DocModel {
  const { empresa, cnpj } = header(f);
  const contato = blank(f.contato, 'E-MAIL OU CANAL PARA DÚVIDAS E PEDIDOS SOBRE DADOS PESSOAIS');
  const retencao = blank(f.retencao, 'NÚMERO');
  const quem = blank(f.quemAcessa, 'CARGOS QUE TÊM ACESSO');
  const vigencia = blank(f.vigencia, 'DATA DE INÍCIO');
  const itens = MONITOR_ITEMS.filter((i) => f.itens[i.id]).map((i) => i.text);
  if (itens.length) {
    const last = itens.length - 1;
    itens[last] = itens[last].replace(/;$/, '.');
  }
  const periodo =
    f.horario === 'expediente'
      ? 'O monitoramento ocorre durante o horário de expediente.'
      : 'O monitoramento ocorre sempre que o equipamento corporativo estiver ligado e em uso.';

  return {
    title: 'Política de Uso de Recursos de Tecnologia e Monitoramento',
    subtitle: `${empresa} · CNPJ ${cnpj}`,
    sections: [
      {
        title: '1. Objetivo',
        paras: [
          `Esta Política estabelece as regras de uso dos computadores, programas, contas e acesso à internet fornecidos pela ${empresa} (“EMPRESA”) e informa, de forma clara, como esses recursos são monitorados, para quais finalidades e quais são os direitos dos colaboradores.`,
        ],
      },
      {
        title: '2. Abrangência',
        paras: [
          'Aplica-se a todos os empregados, estagiários, aprendizes, temporários e prestadores de serviço que utilizem equipamentos, contas ou sistemas fornecidos pela EMPRESA, no escritório ou em trabalho remoto (“COLABORADORES”).',
        ],
      },
      {
        title: '3. Recursos da empresa',
        paras: [
          'Os computadores, programas, contas corporativas e o acesso à internet disponibilizados pela EMPRESA são ferramentas de trabalho, de propriedade ou responsabilidade da EMPRESA, destinadas ao exercício das atividades profissionais.',
          'Recomenda-se que o COLABORADOR não utilize o equipamento corporativo para assuntos pessoais, como acesso a bancos, saúde, redes sociais ou conversas particulares, uma vez que essas atividades poderão ser registradas pelas ferramentas descritas nesta Política.',
        ],
      },
      {
        title: '4. Condutas não permitidas',
        items: [
          'copiar, enviar ou armazenar dados de clientes, documentos ou informações da EMPRESA em dispositivos pessoais, contas pessoais ou serviços externos não autorizados;',
          'conectar pendrives, HDs externos, celulares ou outros dispositivos de armazenamento sem autorização;',
          'instalar programas sem autorização da EMPRESA;',
          'acessar sites de apostas, conteúdo adulto, pirataria ou qualquer conteúdo ilícito;',
          'compartilhar senhas ou permitir que terceiros utilizem o seu acesso;',
          'desativar, desinstalar ou tentar burlar ferramentas de segurança e monitoramento, inclusive com programas ou dispositivos que simulem atividade no computador.',
        ],
      },
      {
        title: '5. Monitoramento',
        paras: [
          'A EMPRESA utiliza ferramenta de monitoramento (eVigia) instalada exclusivamente nos equipamentos corporativos. O monitoramento não se estende a dispositivos pessoais dos COLABORADORES. Podem ser realizados:',
        ],
        items: itens.length ? itens : ['[SELECIONE OS RECURSOS MONITORADOS]'],
      },
      { paras: [periodo] },
      {
        title: '6. Finalidades',
        paras: ['As informações obtidas serão utilizadas exclusivamente para:'],
        items: [
          'proteger a segurança da informação e prevenir o vazamento de dados da EMPRESA e de seus clientes;',
          'cumprir obrigações legais, regulatórias e contratuais;',
          'acompanhar a produtividade, a organização do trabalho e a jornada;',
          'apurar incidentes de segurança e descumprimentos desta Política.',
        ],
      },
      {
        title: '7. Limites e privacidade',
        items: [
          `O acesso às informações é restrito a: ${quem}, que devem mantê-las em sigilo.`,
          'As informações não serão utilizadas para fins discriminatórios nem divulgadas fora das finalidades desta Política.',
          'Caso sejam captados, de forma incidental, dados pessoais sensíveis ou de natureza íntima, a EMPRESA não fará uso deles e providenciará a sua eliminação assim que identificados, salvo obrigação legal.',
          'O monitoramento é proporcional: a EMPRESA pode ativar ou desativar recursos por setor, conforme a necessidade de cada área.',
        ],
      },
      {
        title: '8. Tratamento de dados pessoais (LGPD)',
        paras: [
          'O tratamento dos dados decorrentes do monitoramento tem como bases legais o legítimo interesse da EMPRESA na segurança da informação e na gestão do trabalho (Lei nº 13.709/2018, art. 7º, IX) e o cumprimento de obrigações legais e contratuais.',
          `Os registros serão mantidos por até ${retencao} dias e, depois, eliminados, salvo quando necessários para apuração de incidente, exercício de direitos em processo ou cumprimento de obrigação legal.`,
          'A EMPRESA é a controladora dos dados. O fornecedor da ferramenta de monitoramento atua como operador, tratando os dados apenas conforme as instruções da EMPRESA.',
        ],
      },
      {
        title: '9. Direitos do colaborador',
        paras: [
          `O COLABORADOR pode, nos termos do art. 18 da LGPD, solicitar confirmação e acesso aos seus dados, correção de dados incorretos e informações sobre o tratamento, pelo canal: ${contato}.`,
        ],
      },
      {
        title: '10. Descumprimento',
        paras: [
          'O descumprimento desta Política poderá resultar em medidas disciplinares, aplicadas de forma proporcional e conforme a legislação trabalhista e o regulamento interno da EMPRESA.',
        ],
      },
      {
        title: '11. Vigência',
        paras: [
          `Esta Política entra em vigor em ${vigencia}. Alterações serão comunicadas aos COLABORADORES com antecedência.`,
        ],
      },
    ],
  };
}

export function buildTerm(f: PolicyFields): DocModel {
  const { empresa, cnpj } = header(f);
  const cidade = blank(f.cidade, 'CIDADE');
  return {
    title: 'Termo de Ciência — Política de Uso e Monitoramento',
    subtitle: `${empresa} · CNPJ ${cnpj}`,
    sections: [
      {
        paras: [
          'Eu, ____________________________________________, CPF ____________________, cargo ____________________, declaro que:',
        ],
        items: [
          `recebi, li e compreendi a Política de Uso de Recursos de Tecnologia e Monitoramento da ${empresa};`,
          'estou ciente de que os computadores, programas, contas e o acesso à internet fornecidos pela empresa são ferramentas de trabalho e são monitorados nos termos e para as finalidades descritos na Política;',
          'estou ciente dos recursos de monitoramento utilizados, de quem tem acesso às informações e por quanto tempo elas são mantidas;',
          'fui orientado(a) a não utilizar o equipamento corporativo para assuntos pessoais;',
          'sei como exercer os meus direitos sobre dados pessoais pelo canal indicado na Política;',
          'comprometo-me a cumprir as regras de uso estabelecidas.',
        ],
      },
      { paras: [`${cidade}, ____ de ____________________ de ________.`] },
    ],
    signatures: ['Assinatura do colaborador', `${empresa} (representante)`],
  };
}

export function buildNotice(f: PolicyFields): DocModel {
  const { empresa } = header(f);
  const contato = blank(f.contato, 'CANAL PARA DÚVIDAS');
  const vigencia = blank(f.vigencia, 'DATA DE INÍCIO');
  const itens = MONITOR_ITEMS.filter((i) => f.itens[i.id]).map((i) => i.label.toLowerCase());
  return {
    title: 'Comunicado à equipe',
    subtitle: 'Modelo de mensagem para e-mail ou reunião',
    sections: [
      {
        paras: [
          'Olá, equipe!',
          `A partir de ${vigencia}, a ${empresa} passa a utilizar uma ferramenta de segurança e gestão nos computadores da empresa. O objetivo é proteger os dados dos nossos clientes e da empresa, evitar vazamentos e organizar melhor o trabalho.`,
          `A ferramenta funciona apenas nos computadores da empresa, nunca em celulares ou equipamentos pessoais. Ela registra: ${itens.length ? itens.join(', ') : '[recursos ativados]'}.`,
          'Todos vão receber a Política de Uso, com as regras e os direitos de cada um, e o Termo de Ciência para assinatura. Leiam com atenção.',
          'Uma recomendação importante: evitem usar o computador da empresa para assuntos pessoais, como banco, saúde ou conversas particulares.',
          `Dúvidas podem ser enviadas para ${contato}.`,
          'Obrigado!',
        ],
      },
    ],
  };
}

/** Texto puro (para copiar). */
export function docToText(doc: DocModel): string {
  const out: string[] = [doc.title.toUpperCase()];
  if (doc.subtitle) out.push(doc.subtitle);
  out.push('');
  for (const s of doc.sections) {
    if (s.title) out.push(s.title);
    for (const p of s.paras ?? []) out.push(p);
    for (const i of s.items ?? []) out.push(`• ${i}`);
    out.push('');
  }
  for (const sig of doc.signatures ?? []) out.push('', '________________________________________', sig);
  out.push('', 'Modelo fornecido pelo eVigia. Revise com o jurídico da sua empresa antes de usar. Não constitui aconselhamento jurídico.');
  return out.join('\n');
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** HTML simples que o Word abre como documento (.doc). */
export function docToWordHtml(doc: DocModel): string {
  const body: string[] = [`<h1>${esc(doc.title)}</h1>`];
  if (doc.subtitle) body.push(`<p class="sub">${esc(doc.subtitle)}</p>`);
  for (const s of doc.sections) {
    if (s.title) body.push(`<h2>${esc(s.title)}</h2>`);
    for (const p of s.paras ?? []) body.push(`<p>${esc(p)}</p>`);
    if (s.items?.length) body.push(`<ul>${s.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`);
  }
  for (const sig of doc.signatures ?? []) body.push(`<p class="sig">________________________________________<br>${esc(sig)}</p>`);
  body.push('<p class="note">Modelo fornecido pelo eVigia. Revise com o jurídico da sua empresa antes de usar. Não constitui aconselhamento jurídico.</p>');
  const brand = '<p class="brand">e<span>Vigia</span> · modelo de documento</p>';
  return `<html xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>${esc(doc.title)}</title><!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View></w:WordDocument></xml><![endif]--><style>body{font-family:Calibri,Arial,sans-serif;font-size:11pt;line-height:1.5}h1{font-size:16pt}h2{font-size:12pt;margin-top:14pt}.sub{color:#555}.sig{margin-top:36pt}.note{margin-top:28pt;font-size:9pt;color:#777}.brand{font-size:9pt;color:#9a9a9a;letter-spacing:1pt;margin:0 0 10pt}.brand span{color:#16a34a;font-weight:bold}</style></head><body><!--[if gte vml 1]><v:shapetype id="_x0000_t136" coordsize="21600,21600" o:spt="136" adj="10800" path="m@7,l@8,m@5,21600l@6,21600e"><v:path textpathok="t" o:connecttype="custom"/><v:textpath on="t" fitshape="t"/></v:shapetype><v:shape id="evigia_watermark" type="#_x0000_t136" style="position:absolute;margin-left:0;margin-top:0;width:420pt;height:110pt;rotation:315;z-index:-251654144;mso-position-horizontal:center;mso-position-horizontal-relative:margin;mso-position-vertical:center;mso-position-vertical-relative:margin" fillcolor="#e4e4e7" stroked="f"><v:fill opacity=".45"/><v:textpath style="font-family:Calibri;font-size:1pt" string="eVigia"/></v:shape><![endif]-->${brand}${body.join('')}</body></html>`;
}
