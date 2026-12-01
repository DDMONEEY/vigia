<div align="center">

# eVigia: site oficial

**Monitoramento e segurança dos computadores da empresa: produtividade da equipe, bloqueio de pendrive, sites e programas e alertas em tempo real.**

[**evigia.com.br**](https://evigia.com.br)

![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=nextdotjs&logoColor=white&labelColor=0b1220)
![React](https://img.shields.io/badge/React-19-2ee59d?style=flat-square&logo=react&logoColor=white&labelColor=0b1220)
![Three.js](https://img.shields.io/badge/Three.js-0.187-2ee59d?style=flat-square&logo=threedotjs&logoColor=white&labelColor=0b1220)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-2ee59d?style=flat-square&logo=tailwindcss&logoColor=white&labelColor=0b1220)

</div>

![Página inicial do eVigia](docs/screenshot.png)

## Sobre

O eVigia é um sistema de monitoramento de computadores Windows para pequenas e médias empresas. Este repositório contém o **site de apresentação e venda** do produto (não o agente nem o painel): a página inicial, as páginas de recursos e os guias de conteúdo voltados para busca no Google.

O contato comercial e o pedido de teste grátis acontecem pelo WhatsApp; o site não tem back-end, banco de dados nem checkout.

## Funcionalidades

- **Página inicial** com núcleo de rede em 3D (Three.js, carregado depois do conteúdo e com modo mais leve em placas de vídeo fracas) e alternância entre os modos USB, Radar e Anti-burla.
- **Simulador de cenários**: mostra o que acontece com e sem o eVigia ao conectar um pendrive, pesquisar um termo sensível, abrir um site de apostas ou usar um "mexedor de mouse".
- **Calculadora de custo da ociosidade** (pessoas × custo/hora × minutos improdutivos por dia).
- **Planos e preços** com cálculo por quantidade de máquinas e ciclo mensal ou anual.
- **Formulário de teste grátis** que monta a mensagem e abre a conversa no WhatsApp.
- **Gerador de política de uso** (`/politica-de-uso`): política de uso dos computadores, termo de ciência e comunicado à equipe, com download em Word ou impressão em PDF.
- **Páginas de conteúdo para SEO**: bloqueio de pendrive/USB, Radar de Palavras, monitoramento de home office e guia sobre LGPD, cada uma com FAQ.
- **SEO técnico**: metadados e Open Graph por página, dados estruturados (JSON-LD: `SoftwareApplication`, `FAQPage`, `BreadcrumbList`), `sitemap.xml` e `robots.txt` gerados pelo Next.js.
- **Link curto** `/whatsapp` (usado no Instagram) redirecionando para o WhatsApp comercial.

## Stack

| Camada | Tecnologia |
|---|---|
| Framework | Next.js 15 (App Router) + React 19 + TypeScript |
| Estilo | Tailwind CSS 4 |
| 3D e animação | Three.js e Motion |
| Qualidade | ESLint 9 |
| Hospedagem | Vercel |

## Como rodar localmente

Requisitos: Node.js 20 ou superior e npm.

```bash
git clone https://github.com/DDMONEEY/vigia.git
cd vigia
npm install
npm run dev        # http://localhost:3000
```

Outros scripts:

| Comando | O que faz |
|---|---|
| `npm run build` | Gera a versão de produção |
| `npm run start` | Serve a versão de produção gerada pelo build |
| `npm run lint` | Verifica o código com ESLint |

## Variáveis de ambiente

Nenhuma. O site não lê variáveis de ambiente. Dados como número do WhatsApp, URL canônica e planos ficam em `lib/evigia-data.ts`.

## Deploy

Publicado na **Vercel** (`vercel.json` com `framework: nextjs`). Cada push na branch `main` gera um novo deploy de produção em [evigia.com.br](https://evigia.com.br); branches e pull requests geram deploys de pré-visualização.

## Estrutura

```
app/                      Rotas (App Router)
  page.tsx                Página inicial
  politica-de-uso/        Gerador de política de uso e termo de ciência
  recursos/               Páginas de recursos (pendrive/USB, Radar de Palavras)
  monitoramento-home-office/
  lgpd-monitoramento-de-funcionarios/
  sitemap.ts, robots.ts   SEO técnico
components/               Seções da home, Navbar, cena 3D, gerador de política
lib/
  evigia-data.ts          Planos, cenários, FAQ, WhatsApp e URL do site
  evigia-calc.ts          Cálculos (preços, ociosidade) e links de WhatsApp
  seo-pages.ts            Conteúdo das páginas de SEO
  politica-modelo.ts      Textos-modelo da política de uso
public/                   Logo, imagem Open Graph, página de marca
SITEMAP.md                Planejamento de páginas e palavras-chave
```

---

<div align="center">

Desenvolvido pela [**Quorix Solutions**](https://quorix.com.br), pelos sócios do eVigia [DDMONEEY](https://github.com/DDMONEEY) e [Rodrigo MS](https://github.com/Rodrigomsdevs).

</div>
