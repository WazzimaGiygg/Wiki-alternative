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

- **Frontend**: React 19 + TypeScript + Vite 6 + Tailwind CSS 4
- **Backend / Servidor**: Express (`server.ts`) compilado para `dist/server.cjs` em produção
- **Dados & Auth**: Firebase (Authentication + Cloud Firestore com `firestore.rules`)
- **IA nativa**: Integração server-side com Google Gemini (`@google/genai`)
- **PWA**: Suporte instalável e offline via `vite-plugin-pwa` / Workbox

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

## 🌟 Outras Funcionalidades Principais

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
- **Tradução universal** (i18n) e modo **Smart TV**.

---

## 🔐 Segurança & Governança

- **Autenticação em duas etapas (2FA / TOTP)** via `otpauth` (Google Authenticator).
- **Elegibilidade para Administrador**: um usuário só pode ser eleito/promovido a administrador se estiver com o **Google Authenticator (2FA)** ativado — com exceção dos primeiros burocratas do Wiki-site (validado tanto na interface em `src/utils/adminEligibility.ts` quanto nas regras do `firestore.rules`).
- **Políticas e Ética**: painéis de LGPD, ética de IA, governança Firebase, CheckUser, Comitê de Arbitragem e auditoria de bots.
- Consulte [`SECURITY.md`](./SECURITY.md) para detalhes e reporte de vulnerabilidades.

---

## 🛠 Stack Tecnológica

- **Frontend**: React 19, TypeScript 5.8, Vite 6, Tailwind CSS 4, Lucide React, Motion, Recharts
- **Backend / Servidor**: Express 4, `compression`, `dotenv`, `tsx` (dev), `esbuild` (bundle de `server.ts` → `dist/server.cjs`)
- **Dados & Autenticação**: Firebase Authentication + Cloud Firestore
- **IA**: `@google/genai` (Gemini)
- **Mídia & Editores**: `mp4-muxer` (MP4), `@breezystack/lamejs` (MP3), Web Audio API, Canvas 2D
- **Documentos & Utilidades**: `jspdf`, `html2canvas`, `jszip`, `katex`, `mammoth`, `pdfjs-dist`, `minisearch`, `tesseract.js`, `dompurify`, `diff`, `qrcode`, `otpauth`
- **Testes**: Vitest 5 + `@firebase/rules-unit-testing`

---

## 📂 Estrutura do Projeto

```text
.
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
│   │   ├── VegasInspectorPanels.tsx
│   │   └── ToolsView.tsx
│   ├── lib/
│   │   └── alphaPlayerV1/    # Motor de renderização, áudio, templates e exportação de vídeo
│   ├── core/                 # ExtensionManager e núcleo de extensões
│   ├── services/             # Integrações Firestore, storage, similaridade, etc.
│   └── utils/                # Elegibilidade 2FA, exportadores MIDI/MP3/WAV, sanitização
├── tests/                    # Suíte Vitest (regras Firestore, GIMP, MIDI, LibreOffice, 2FA, etc.)
├── firestore.rules           # Regras de segurança do Cloud Firestore
├── server.ts                 # Servidor Express + rotas /api/* + Vite (dev) / estático (prod)
└── vite.config.ts
```

---

## 🌐 Principais Endpoints da API (`server.ts`)

- `GET /api/health` e `GET /api/ping` — verificação de disponibilidade
- `GET /api/music` — lista as trilhas de áudio locais em `public/music/` para o Editor de Vídeo
- `GET /api/firebase/rules` e `POST /api/firebase/rules` — consulta/gerenciamento de regras
- `POST /api/gemini/*` — status, chat, grounding, síntese do Notebook, geração de artigos e coleções
- `POST /api/antiplagiarism/*` — coleta de URL e análise de similaridade
- `POST /api/academic/*` — integração com Google Scholar, arXiv e demais repositórios científicos
- `POST /api/wz507/*` — importação de artigos externos e adaptação com IA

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

### 5. Qualidade e testes
```bash
npm run lint           # Verificação TypeScript (tsc --noEmit)
npm test               # Executa os testes com Vitest
npm run test:security  # Testa regras do Firestore no emulador
```

---

## 🤝 Contribuição & Segurança

- Veja [`MAINTAINERS.md`](./MAINTAINERS.md) para informações sobre os mantenedores.
- Veja [`SECURITY.md`](./SECURITY.md) para diretrizes de segurança.
