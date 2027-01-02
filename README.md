# WikiWorldWeb

**A Enciclopédia Livre, Rápida e Sem Anúncios**

[![Live Demo](https://img.shields.io/badge/Live-wikiworldweb.wazzimagiygg.com-blue?style=for-the-badge)](https://wikiworldweb.wazzimagiygg.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite)](https://vitejs.dev/)
[![Firebase](https://img.shields.io/badge/Firebase-Firestore-FFCA28?style=flat-square&logo=firebase)](https://firebase.google.com/)
[![Gemini](https://img.shields.io/badge/Google-Gemini-4285F4?style=flat-square&logo=google)](https://ai.google.dev/)

> Uma alternativa moderna, aberta e de alto desempenho à Wikipédia, MediaWiki, Wikidot e Fandom.  
> Além de enciclopédia colaborativa com IA e conformidade LGPD, inclui uma pasta completa de **aplicativos criativos e de produtividade** direto no navegador.

---

## ✨ Visão Geral

O **WikiWorldWeb** é uma plataforma colaborativa de nova geração que combina edição enciclopédica, pesquisa acadêmica, governança comunitária e estúdios multimídia:

- **Frontend**: React 19 + TypeScript + Vite 6 + Tailwind CSS 4 (domínios em `src/features/` com `React.lazy` + `Suspense`)
- **Backend / Servidor**: Express (`server.ts` modularizado com `src/server/` e `src/server/routes/`), compilado para `dist/server.cjs` em produção
- **Dados & Auth**: Firebase (Authentication + Cloud Firestore com `firestore.rules` e limites `SPARK_QUERY_LIMITS` compatíveis com o plano Spark)
- **IA nativa**: Integração server-side com Google Gemini (`@google/genai`)
- **PWA & i18n**: Suporte instalável e offline via `vite-plugin-pwa` / Workbox e internacionalização com tag HTML BCP-47 (`pt-BR` padrão via `getDocumentLangTag`, preservando variantes regionais e `dir="rtl"`)

---

## 🚀 Principais Diferenciais

| Recurso | WikiWorldWeb | MediaWiki / Wikipédia |
| --- | --- | --- |
| Custo de entrada | Próximo de zero | Servidor + manutenção constante |
| Configuração inicial | Minutos | Horas / dias |
| Escalabilidade | Automática (serverless) | Manual |
| Integração com IA | Nativa (Gemini) | Quase inexistente |
| Conformidade LGPD | Nativa e profunda | Via extensões |
| Experiência moderna (PWA) | Sim | Limitada |
| Temas e personalização visual | Rica e em tempo real | Via skins |
| Editores integrados | Texto/Wikitexto, Office, GIMP Studio, MIDI e Vídeo | VisualEditor + wikitexto |

---

## 🧰 Pasta de Aplicativos & Editores Integrados

Acessível pela barra lateral (**Aplicativos**), por **Ferramentas** ou pelo explorador administrativo, reunindo:

- **Editor de Texto (Writer / Wikitexto)** — edição em tempo real com validação de citações, barra de formatação inspirada no LibreOffice Writer e pré-visualização.
- **Suíte LibreOffice** (`src/components/libreoffice/`) — módulos inspirados no LibreOffice: **Calc** (planilhas), **Impress** (apresentações), **Draw** (vetorial), **Math** (fórmulas) e **Base** (banco de dados local).
- **GIMP Studio** (`src/components/gimp/GimpEditorView.tsx`) — editor de imagem raster inspirado no GNOME GIMP com camadas, modos de mesclagem, 18 ferramentas, seleções, histórico, histograma RGB, canais, filtros e exportação PNG/JPEG/WebP.
- **Editor de Imagens JSON** (`WAL.15.C`) — edição de imagens estruturadas e categorias anexadas em JSON.
- **Editor MIDI** (`src/components/apps/MidiEditorApp.tsx` + `MidiPianoRollCanvas.tsx`) — estúdio multifaixa (até 16 faixas) com Piano Roll virtualizado em `<canvas>` HiDPI (até 2048 steps / 128 compassos, 128 notas MIDI), bateria (10 faixas), sintetizador Web Audio em tempo real, importação/exportação `.mid` e renderização/exportação em **WAV** e **MP3** (128/192/320 kbps) via `@breezystack/lamejs`.
- **Editor de Vídeo — Alpha Player V1** (`src/components/apps/VideoEditorApp.tsx` + `AlphaPlayerV1Window.tsx` + `src/lib/alphaPlayerV1/`) — importado do repositório `WikiDesktop`, com timeline multifaixa, transições, keyframes, efeitos VFX, VU meter, modelos prontos, modo tela cheia, exportação **MP4 / WebM** (`mp4-muxer`) e biblioteca com 6 trilhas MP3 locais em `public/music/` servidas via `GET /api/music`.

---

## 🗂️ Categorias & Subcategorias (Taxonomia Hierárquica)

A enciclopédia conta com uma taxonomia curada em `src/data/collectionsTaxonomy.ts` com **68 categorias/coleções principais** e **291 subcategorias/subcoleções** (**359 itens** no total — sendo **56 enciclopédicas + 243 subcategorias** e **12 administrativas + 48 subcategorias**), compartilhada entre o diretório de **Coleções & Subcoleções** (com aba de filtro **Administrativas (60)** e selo **Adm**), o modal de criação de coleções (`CreatePageModal`), o editor **Wikitext** e a navegação automática entre páginas `Categoria:<Nome>`:

- **Exatas, Ciência & Tecnologia**: Ciência & Natureza, Tecnologia & Computação, Ciências Cognitivas & Interação Humano-Computador, Criptografia, Lógica & Computação Teórica, Robótica, IoT & Mecatrônica, Realidade Virtual, Aumentada & Simulação, Engenharia & Indústria, Biotecnologia & Genômica, Astronáutica & Exploração Espacial, Cosmologia, Astrobiologia & Observação do Céu, Telecomunicações & Conectividade, Energia & Recursos Naturais
- **Terra, Ambiente & Infraestrutura**: Geografia & Territórios, Oceanos, Mares & Hidrologia, Meteorologia, Clima Severo & Ciências Atmosféricas, Silvicultura, Ciências Florestais & Manejo, Meio Ambiente & Sustentabilidade, Urbanismo, Habitação & Cidades Inteligentes, Transporte & Infraestrutura, Logística, Cadeia de Suprimentos & Comércio Exterior
- **Humanas, História & Sociedade**: História & Civilizações, Arqueologia & Pré-História, Genealogia, Heráldica & Memória Documental, Direito, Política & Sociedade, Defesa, Geopolítica & Estudos Estratégicos, Ciências Sociais, Direitos Humanos & Cidadania, Família, Gerações & Estudos Demográficos, Propriedade Intelectual, Patentes & Normas Técnicas, Economia & Negócios, Seguros, Previdência & Ciências Atuariais, Finanças Pessoais, Contabilidade & Tributação, Filosofia & Religiões, Biografias & Personalidades
- **Saúde, Educação & Cultura**: Saúde & Medicina, Enfermagem, Socorrismo & Cuidados Paliativos, Saúde Mental, Terapias & Reabilitação, Farmácia, Toxicologia & Química Medicinal, Medicina Veterinária & Bem-Estar Animal, Educação & Academia, Línguas, Idiomas & Tradução, Artes, Cultura & Mídia, Escultura, Design Industrial & Objetos, Música, Acústica & Produção de Áudio *(incl. MIDI)*, Audiovisual, Fotografia & Design Gráfico, Entretenimento, Parques Temáticos & Indústria Criativa, Moda, Têxtil & Indumentária, Comunicação, Jornalismo & Mídia, Esportes & Atividade Física, Agricultura, Alimentação & Gastronomia, Turismo, Lazer & Patrimônio, Hotelaria, Turismo Cultural & Eventos, Ofícios, Artesanato & Cultura Maker
- **Informação, Segurança & Plataforma**: Ciência da Informação, Arquivos & Identificadores *(incl. ISBN, ISSN, DOI & CID)*, Ciências Forenses & Segurança Pública, Referências, Dados & Enciclopédia, Ecossistema Wiki & Projetos

### 🛡️ Categorias & Subcategorias Administrativas (12 principais + 48 subcategorias = 60 itens)

1. **Administração: Governança, Cargos & Eleições** — Burocratas/Admins e elegibilidade 2FA, Eleições e votações, Matriz de permissões (RBAC) e Estatutos/deliberações.
2. **Administração: Moderação, Arbitragem & Disciplina** — Bloqueios e pedidos de desbloqueio, Comitê de Arbitragem, CheckUser/prevenção de abuso e Antivandalismo/reversões.
3. **Administração: Segurança, 2FA & Conformidade LGPD** — Autenticação 2FA (TOTP), LGPD/portabilidade, Auditoria de extensões/quarentena e Regras do Firestore.
4. **Administração: Políticas Editoriais & Qualidade** — Verificabilidade/fontes, Antiplágio/direitos autorais, Ética de IA e Manutenção/curadoria.
5. **Administração: Operações Técnicas, Logs & Updates** — Central de Updates/PDFs, Logs de Fundo/TXT, Backups/recuperação e Governança de bots.
6. **Administração: Comunidade, Transparência & Suporte** — Ouvidoria/denúncias, Relatórios de transparência, Parcerias/termos de uso e Guia de onboarding administrativo.
7. **Administração: Infraestrutura, Servidores & SRE** — Deploy/build Express, Healthchecks/performance, PWA/Service Worker/cache e Quotas/FinOps.
8. **Administração: Taxonomia, Categorias & Redirecionamentos** — Árvore de categorias/subcategorias, Padronização de títulos/UIDs, Redirecionamentos/desambiguação e Curadoria de pré-definições/infoboxes.
9. **Administração: Gestão de Arquivos, Mídia & Licenças** — Moderação de Imagens JSON, Biblioteca de áudio/MP3/vídeo, Licenças livres/DMCA e Retenção/arquivos órfãos.
10. **Administração: Idiomas, Tradução & Acessibilidade** — Tradução universal (i18n), Conformidade WCAG/ARIA, Compatibilidade Smart TV/mobile e Localização regional.
11. **Administração: Incidentes, Post-mortems & Continuidade** — Resposta a incidentes/SLA, Post-mortems, Modo de manutenção e Runbooks operacionais.
12. **Administração: Integrações, APIs & Fontes Externas** — APIs de lookup (ISBN/ISSN/DOI/CID), Gestão server-side de chaves/proxy, Integrações acadêmicas e Webhooks/WZ507.

As listas de **Imagens JSON** (`JSON_IMAGE_CATEGORIES`, 28 categorias) e de **Pré-definições / Templates** (`STANDARD_CATEGORIES` / `CUSTOM_TEMPLATE_CATEGORIES`, 12 categorias) também acompanham a taxonomia expandida.

---

## 🌟 Outras Funcionalidades Principais

- **Busca Externa por Identificadores (ISBN, ISSN, DOI e CID)** — consulta metadados fora da Wiki em repositórios oficiais (livros, periódicos, artigos científicos, PubChem, CID-10 e IPFS) com suporte a validação e exportação.
- **Central de Updates com PDF de Origem, IDs Update e Log de Fundo** — exibe os recursos vinculados por ID Update (ex.: `WAL.1E.C.*`), pré-visualização inline do PDF que originou a atualização e registro contínuo de **Log de Fundo** (com mascaramento de dados sensíveis, visualização completa em modal e download em `.txt`).
- **Gemini Notebook & Assistente IA** — síntese de fontes, geração assistida de artigos e coleções.
- **Wiki Universitário & Wiki dos Livros** — busca integrada em bases acadêmicas e científicas.
- **Verificador Antiplágio (TCC)** — análise de similaridade e citações ABNT.
- **Histórico estilo navegador** (Voltar / Avançar por UID) e diff de revisões.
- **Sistema de Extensões** com auditoria de segurança, scanner de malware e quarentena.
- **Jornal WazzimaGiygg** — edição digital e notícias em tempo real.
- **Temas visuais** personalizáveis e modo de manutenção.
- **Sistema de reputação e checklist diário** (gamificação).
- **Central de Dados (Meus Dados)** — portabilidade, retificação e anonimização (LGPD / Lei nº 13.709/2018).
- **Mensagens diretas** e chat entre usuários em tempo real.
- **Tradução universal** (i18n) com preservação da tag HTML `lang="pt-BR"` para o português do Brasil (evitando sobrescrita por `pt` genérico), suporte a variantes regionais (`pt-PT`, `en`, `es`, etc.), escrita `RTL` (`ar`) e modo **Smart TV**.

---

## 🔐 Segurança & Governança

- **Cabeçalhos HTTP de Segurança (`helmet`)**: `src/server/securityHeaders.ts` remove `X-Powered-By`, aplica `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`, `Origin-Agent-Cluster`, `X-DNS-Prefetch-Control`, `Permissions-Policy`, HSTS em produção e `Content-Security-Policy` compatível com o iframe do Google AI Studio.
- **Autenticação em duas etapas (2FA / TOTP)** via `otpauth` (Google Authenticator).
- **Elegibilidade para Administrador**: um usuário só pode ser eleito/promovido a administrador se estiver com o **Google Authenticator (2FA)** ativado — com exceção dos primeiros burocratas do Wiki-site (validado tanto na interface em `src/utils/adminEligibility.ts` quanto nas regras do `firestore.rules`).
- **Políticas e Ética**: painéis de LGPD, ética de IA, governança Firebase, CheckUser, Comitê de Arbitragem e auditoria de bots.
- Consulte [`SECURITY.md`](./SECURITY.md) para detalhes e reporte de vulnerabilidades.

---

## 🛠 Stack Tecnológica

- **Frontend**: React 19, TypeScript 5.8, Vite 6, Tailwind CSS 4, Lucide React, Motion, Recharts
- **Backend / Servidor**: Express 4, `helmet`, `compression`, `dotenv`, `tsx` (dev), `esbuild` (bundle de `server.ts` → `dist/server.cjs`)
- **Dados & Autenticação**: Firebase Authentication + Cloud Firestore
- **IA**: `@google/genai` (Gemini)
- **Mídia & Editores**: `mp4-muxer` (MP4), `@breezystack/lamejs` (MP3), Web Audio API, Canvas 2D
- **Documentos & Utilidades**: `jspdf`, `html2canvas`, `jszip`, `katex`, `mammoth`, `pdfjs-dist`, `minisearch`, `tesseract.js`, `dompurify`, `diff`, `qrcode`, `otpauth`
- **Testes, E2E & Performance**: Vitest 5 (`@vitest/coverage-v8`), Playwright (`@playwright/test`), Lighthouse CI (`.lighthouserc.cjs` + `lighthouserc.budgets.json`) e `@firebase/rules-unit-testing`

---

## 📂 Estrutura do Projeto

```text
.
├── .github/workflows/
│   └── ci.yml                # Pipeline CI: lint, Vitest + cobertura, build, Playwright e Lighthouse CI
├── public/
│   └── music/                # Trilhas MP3 locais usadas pelo Editor de Vídeo (ambiente, cinema, eletronica, lofi)
├── scripts/
│   └── build.mjs             # Build customizado (esbuild + Tailwind v4 + Workbox + server.cjs)
├── src/
│   ├── components/
│   │   ├── apps/             # Pasta aplicativos, Editor MIDI e wrapper do Editor de Vídeo
│   │   ├── gimp/             # GIMP Studio (editor de imagem raster)
│   │   ├── libreoffice/      # Calc, Impress, Draw, Math e Base
│   │   ├── AlphaPlayerV1Window.tsx
│   │   ├── ModuleLoadingFallback.tsx
│   │   ├── VegasInspectorPanels.tsx
│   │   └── ToolsView.tsx
│   ├── context/              # Contextos React (incluindo LanguageContext com getDocumentLangTag)
│   ├── core/                 # ExtensionManager e núcleo de extensões
│   ├── data/                 # Taxonomia de 68 categorias / 291 subcategorias (60 itens adm.), seeds e specs
│   ├── features/             # Barrels por domínio (academic, admin, documents, editor, encyclopedia, gemini, graphics, multimedia, search, settings)
│   ├── lib/
│   │   └── alphaPlayerV1/    # Motor de renderização, áudio, templates e exportação de vídeo
│   ├── server/               # Módulos do servidor Express (auth, geminiClient, httpSecurity, securityHeaders)
│   │   └── routes/           # Rotas modularizadas (academic, antiplagiarism, firebaseRules, gemini, healthAndMedia, securityAndWayback, wz507)
│   ├── services/             # Firestore (SPARK_QUERY_LIMITS), storage, log de fundo, identificadores externos, i18n universal, etc.
│   └── utils/                # Idiomas/BCP-47, elegibilidade 2FA, exportadores PDF/MIDI/MP3/WAV, roteador de URL, SEO, VPN e sanitização
├── tests/                    # Suíte Vitest (regras Firestore, segurança/auth server, i18n, SEO, PDF, taxonomia, GIMP, MIDI, etc.)
│   └── e2e/                  # Testes E2E Playwright (app-smoke, health-and-security, identifier-and-updates)
├── firestore.rules           # Regras de segurança do Cloud Firestore
├── server.ts                 # Ponto de entrada enxuto do Express + Vite (dev) / estático (prod)
├── vite.config.ts
└── vitest.config.ts          # Configuração Vitest e limites globais de cobertura v8
```

---

## 🌐 Principais Endpoints da API (`server.ts` + `src/server/routes/`)

- **Saúde, rede e mídia (`healthAndMedia.ts`)**: `GET /api/health`, `GET /api/ping`, `GET /api/network/github`, `GET /api/music` (trilhas locais em `public/music/`) e `GET|POST /api/external/lookup-identifier` (`ISBN`, `ISSN`, `DOI` e `CID`).
- **Segurança & anti-arquivamento (`securityAndWayback.ts`)**: `GET|POST /api/security/wayback-policy`.
- **Regras Firestore (`firebaseRules.ts`)**: `GET|POST /api/firebase/rules`.
- **Google Gemini (`gemini.ts`)**: `GET /api/gemini/status`, `POST /api/gemini/search-grounding`, `POST /api/gemini/test-ping`, `POST /api/gemini/chat`, `POST /api/gemini/notebook-synthesize`, `POST /api/gemini/generate-article` e `POST /api/gemini/generate-collection`.
- **Antiplágio (`antiplagiarism.ts`)**: `POST /api/antiplagiarism/fetch-url` e `POST /api/antiplagiarism/analyze`.
- **Pesquisa acadêmica (`academic.ts`)**: `POST /api/academic/scholar/detect-url`, `POST /api/academic/scholar/search`, `POST /api/academic/repos/arxiv` e `POST /api/academic/repos/:repoId`.
- **Integração WZ507 (`wz507.ts`)**: `POST /api/wz507/scientific/trending`, `POST /api/wz507/external-wiki/fetch` e `POST /api/wz507/gemini-adapt-article`.

---

## 📦 Como Rodar Localmente

### Pré-requisitos
- Node.js 20+ (ou Bun)
- Projeto Firebase configurado (`firebase-applet-config.json`)
- Chave da API Gemini (`GEMINI_API_KEY`)

### 1. Clone o repositório e instale as dependências
```bash
git clone https://github.com/WazzimaGiygg/Wiki-alternative.git
cd Wiki-alternative
npm install
```

### 2. Configure as variáveis de ambiente
Copie `.env.example` para `.env` e preencha:
```env
GEMINI_API_KEY="SUA_CHAVE_GEMINI"
APP_URL="http://localhost:3000"
```

### 3. Execute em desenvolvimento
```bash
npm run dev
```
O servidor sobe na porta `3000` (ou na porta definida em `PORT`) com Express e middleware do Vite.

### 4. Build e execução em produção
```bash
npm run build
npm start
```
O comando `npm run build` gera o frontend em `dist/` e o servidor compilado em `dist/server.cjs`.  
O `npm start` executa `NODE_ENV=production node dist/server.cjs` (e o servidor também detecta automaticamente o bundle `dist/server.cjs` caso `NODE_ENV` não seja informado pelo ambiente de hospedagem).

### 5. Qualidade, E2E, segurança e performance
```bash
npm run lint              # Verificação TypeScript (tsc --noEmit)
npm test                  # Executa os testes unitários com Vitest (vitest.config.ts)
npm run test:watch        # Modo watch do Vitest
npm run test:coverage     # Executa Vitest com cobertura v8 (mínimos: 20% lines/statements/functions, 15% branches)
npm run test:e2e          # Executa os testes E2E com Playwright (desktop e mobile)
npm run test:e2e:smoke    # Executa smoke E2E no Chromium (playwright.config.ts)
npm run test:e2e:report   # Abre o relatório HTML do Playwright
npm run test:security     # Testa regras do Firestore no emulador
npm run test:sanitization # Valida sanitização de conteúdo HTML/Wikitext
npm run test:similarity   # Valida cálculo de similaridade do verificador antiplágio
npm run lhci:autorun      # Executa auditoria Lighthouse CI (.lighthouserc.cjs)
```

O pipeline de CI em `.github/workflows/ci.yml` executa automaticamente `build-and-test` (`lint`, `test:coverage` e `build`), seguido em paralelo por `e2e-playwright` (com `PLAYWRIGHT_USE_PROD=true` sobre o `dist/server.cjs`) e `lighthouse-ci`.

---

## 🤝 Contribuição & Segurança

- Veja [`MAINTAINERS.md`](./MAINTAINERS.md) para informações sobre os mantenedores.
- Veja [`SECURITY.md`](./SECURITY.md) para diretrizes de segurança.
