import { WikiTemplate } from "../types";

// Pré-definições importadas integralmente de Wiki-WazzimaGiygg-World e NotMediaWiki-Beta- (641 entradas).
export const IMPORTED_REPO_TEMPLATES: WikiTemplate[] = [
  {
    "id": "seed-repo-aviso",
    "name": "Aviso",
    "description": "Exibe uma caixa de aviso destacada com ícone e mensagem personalizada",
    "content": "<includeonly><div class=\"my-3 p-3 bg-amber-50 dark:bg-amber-950/40 border-l-4 border-amber-500 rounded text-sm text-amber-900 dark:text-amber-200 flex items-start gap-2.5 shadow-xs\"><span class=\"text-amber-600 dark:text-amber-400 font-bold text-base leading-none mt-0.5\">ℹ</span><div class=\"min-w-0 flex-1\">{{#if:{{{título|}}}|<div class=\"font-semibold mb-0.5\">{{{título}}}</div>|}}<div>{{{texto|{{{1|Aviso importante.}}}}}}</div></div></div></includeonly><noinclude>\nEsta predefinição exibe uma caixa de aviso ou nota destacada no corpo do artigo.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Aviso|Mensagem simples de alerta ou observação.}}\n{{Aviso|título=Nota Editorial|texto=Conteúdo verificado conforme LGPD.}}\n</syntaxhighlight>\n\n== Parâmetros ==\n* `1` ou `texto`: Texto principal exibido dentro da caixa de aviso.\n* `título` (opcional): Título em negrito no topo do aviso.\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "título",
      "texto",
      "1"
    ],
    "category": "Geral",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-22T00:00:00.000Z",
    "updatedAt": "2026-11-22T00:00:00.000Z"
  },
  {
    "id": "seed-repo-ambox",
    "name": "Ambox",
    "description": "Caixa de mensagem de artigo (Article Message Box) clássica do MediaWiki com suporte a tipos (aviso, estilo, conteúdo, proteção, eliminação)",
    "content": "<includeonly><div class=\"my-3 mx-auto max-w-4xl p-3 rounded border border-[#a2a9b1] dark:border-gray-700 border-l-[6px] {{#switch:{{{tipo|aviso}}}|eliminação|eliminacao|grave=border-l-red-600 bg-red-50/70 dark:bg-red-950/25|conteúdo|conteudo=border-l-orange-500 bg-orange-50/70 dark:bg-orange-950/25|estilo=border-l-amber-400 bg-amber-50/60 dark:bg-amber-950/20|proteção|protecao=border-l-slate-500 bg-slate-100 dark:bg-slate-800/70|#default=border-l-[#3366cc] bg-[#f8f9fa] dark:bg-gray-800/80}} text-xs text-gray-800 dark:text-gray-200 flex items-start gap-3 shadow-2xs\"><div class=\"text-lg leading-none select-none shrink-0 mt-0.5\">{{#switch:{{{tipo|aviso}}}|eliminação|eliminacao|grave=⛔|conteúdo|conteudo=⚠️|estilo=🧹|proteção|protecao=🔒|#default=ℹ️}}</div><div class=\"min-w-0 flex-1 space-y-0.5\">{{#if:{{{título|{{{titulo|}}}}}}|<div class=\"font-bold text-sm text-gray-900 dark:text-gray-100\">{{{título|{{{titulo|}}}}}}</div>|}}<div class=\"leading-relaxed\">{{{texto|{{{1|Mensagem informativa do artigo.}}}}}}</div>{{#if:{{{data|}}}|<div class=\"text-[11px] text-gray-500 dark:text-gray-400 italic\">Marcado em: {{{data}}}</div>|}}</div></div></includeonly><noinclude>\nA '''Predefinição:Ambox''' (''Article Message Box'') é a caixa padronizada da MediaWiki para avisos editoriais no topo dos artigos.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Ambox\n| tipo = conteúdo\n| título = Este artigo necessita de atualização\n| texto = As seções técnicas abaixo referem-se a uma versão anterior.\n| data = Novembro de 2026\n}}\n</syntaxhighlight>\n\n== Parâmetros ==\n* `tipo`: Define cor da borda e ícone (`aviso`, `conteúdo`, `estilo`, `proteção`, `eliminação`).\n* `título`: Cabeçalho em negrito da mensagem.\n* `texto` (ou parâmetro posicional `1`): Descrição da mensagem.\n* `data` (opcional): Mês/ano da marcação.\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "tipo",
      "título",
      "titulo",
      "texto",
      "1",
      "data"
    ],
    "category": "Geral",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-22T00:00:00.000Z",
    "updatedAt": "2026-11-22T00:00:00.000Z"
  },
  {
    "id": "seed-repo-esboco",
    "name": "Esboço",
    "description": "Marca um artigo curto como esboço e o adiciona automaticamente à Categoria:Esboços",
    "content": "<includeonly><div class=\"my-4 p-3 rounded border border-[#a2a9b1] dark:border-gray-700 border-l-4 border-l-emerald-600 bg-[#f8f9fa] dark:bg-gray-800/80 text-xs text-gray-700 dark:text-gray-300 flex items-center gap-3 shadow-2xs\"><span class=\"text-xl leading-none shrink-0\" aria-hidden=\"true\">🧩</span><div>Este artigo {{#if:{{{1|}}}|sobre '''{{{1}}}''' |}}é um '''esboço'''. Você pode ajudar o WikiWazzimaGiygg [[{{{FULLPAGENAME}}}|expandindo-o]] com fontes verificáveis e informações adicionais.</div></div>[[Categoria:Esboços]]</includeonly><noinclude>\nUtilize esta predefinição ao final de artigos que ainda contêm apenas informações introdutórias ou breves.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Esboço}}\n{{Esboço|Ciência da Computação}}\n</syntaxhighlight>\n\n== Efeito Colateral ==\nAdiciona automaticamente a página à [[:Categoria:Esboços]].\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "1",
      "FULLPAGENAME"
    ],
    "category": "Geral",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-22T00:00:00.000Z",
    "updatedAt": "2026-11-22T00:00:00.000Z"
  },
  {
    "id": "seed-repo-carece-de-fontes",
    "name": "Carece de fontes",
    "description": "Aviso editorial para artigos sem referências bibliográficas suficientes",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-orange-300 dark:border-orange-800 border-l-[6px] border-l-orange-500 bg-orange-50/80 dark:bg-orange-950/30 text-xs text-orange-950 dark:text-orange-200 flex items-start gap-3 shadow-2xs\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">📚</span><div><div class=\"font-bold text-sm\">Este artigo ou seção necessita de fontes fiáveis{{#if:{{{data|{{{1|}}}}}}| <span class=\"font-normal text-[11px] opacity-80\">(desde {{{data|{{{1}}}}}})</span>|}}.</div><p class=\"mt-0.5 leading-relaxed\">Ajude a melhorar este conteúdo adicionando referências com <code>&lt;ref&gt;...&lt;/ref&gt;</code>. Afirmações sem verificabilidade podem ser questionadas ou removidas.</p></div></div>[[Categoria:Artigos que carecem de fontes]]</includeonly><noinclude>\nSinaliza que o conteúdo precisa de referências bibliográficas ou fontes documentais.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Carece_de_fontes}}\n{{Carece_de_fontes|data=Novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "data",
      "1"
    ],
    "category": "Geral",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-22T00:00:00.000Z",
    "updatedAt": "2026-11-22T00:00:00.000Z"
  },
  {
    "id": "seed-repo-em-construcao",
    "name": "Em construção",
    "description": "Informa aos leitores que o artigo está em elaboração ativa",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-sky-300 dark:border-sky-800 border-l-[6px] border-l-sky-600 bg-sky-50/80 dark:bg-sky-950/30 text-xs text-sky-950 dark:text-sky-200 flex items-start gap-3 shadow-2xs\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">🚧</span><div><div class=\"font-bold text-sm\">Página em construção ou grande edição</div><div class=\"mt-0.5 leading-relaxed\">Este artigo está passando por uma expansão ativa{{#if:{{{editor|{{{1|}}}}}}| coordenada por '''{{{editor|{{{1}}}}}}'''|}}. Aguarde alguns instantes antes de realizar alterações estruturais concorrentes ou utilize a aba '''Discussão'''.</div></div></div></includeonly><noinclude>\nIndica que o artigo está em desenvolvimento ativo por um editor.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Em_construção}}\n{{Em_construção|editor=João Silva}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "editor",
      "1"
    ],
    "category": "Geral",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-22T00:00:00.000Z",
    "updatedAt": "2026-11-22T00:00:00.000Z"
  },
  {
    "id": "seed-repo-desambiguacao",
    "name": "Desambiguação",
    "description": "Identifica uma página de desambiguação com múltiplos significados para o mesmo título",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-[#a2a9b1] dark:border-gray-700 border-l-4 border-l-indigo-500 bg-[#f8f9fa] dark:bg-gray-800/80 text-xs text-gray-800 dark:text-gray-200 flex items-center gap-3 shadow-2xs\"><span class=\"text-lg leading-none shrink-0\">🔀</span><div><span class=\"font-semibold\">Desambiguação:</span> Esta página lista artigos que podem compartilhar o título '''{{{1|{{PAGENAME}}}}}'''. Caso um link interno tenha trazido você até aqui, considere ajustá-lo para apontar diretamente para o artigo específico desejado.</div></div>[[Categoria:Desambiguação]]</includeonly><noinclude>\nColoque ao topo ou rodapé de páginas de desambiguação.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Desambiguação}}\n{{Desambiguação|Termo}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Geral",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-22T00:00:00.000Z",
    "updatedAt": "2026-11-22T00:00:00.000Z"
  },
  {
    "id": "seed-repo-artigo-principal",
    "name": "Artigo principal",
    "description": "Nota de topo (hatnote) apontando para o artigo principal de uma seção",
    "content": "<includeonly><div class=\"my-1.5 pl-4 text-xs italic text-gray-700 dark:text-gray-300\">↳ Artigo principal: [[{{{1|Página_principal}}}]]{{#if:{{{2|}}}| e [[{{{2}}}]]|}}</div></includeonly><noinclude>\nCria uma nota de topo clássica indicando o artigo principal sobre o tema da seção.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Artigo_principal|Arquitetura_WikiWazzimaGiygg}}\n{{Artigo_principal|Wiki:Política_de_Privacidade|Wiki:Termos_de_Uso}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Geral",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-22T00:00:00.000Z",
    "updatedAt": "2026-11-22T00:00:00.000Z"
  },
  {
    "id": "seed-repo-ver-tambem",
    "name": "Ver também",
    "description": "Nota de topo (hatnote) sugerindo artigos relacionados",
    "content": "<includeonly><div class=\"my-1.5 pl-4 text-xs italic text-gray-700 dark:text-gray-300\">↳ Ver também: [[{{{1|Página_principal}}}]]{{#if:{{{2|}}}|, [[{{{2}}}]]|}}{{#if:{{{3|}}}| e [[{{{3}}}]]|}}</div></includeonly><noinclude>\nSugere até 3 artigos relacionados logo abaixo de um cabeçalho de seção.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Ver_também|Ajuda:Wikitexto|Ajuda:Infobox}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "1",
      "2",
      "3"
    ],
    "category": "Geral",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-22T00:00:00.000Z",
    "updatedAt": "2026-11-22T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citacao",
    "name": "Citação",
    "description": "Bloco de citação destacado com atribuição opcional de autor e obra/fonte",
    "content": "<includeonly><blockquote class=\"my-4 px-4 py-3 border-l-4 border-[#3366cc] bg-[#f8f9fa] dark:bg-gray-800/70 rounded-r text-sm text-gray-800 dark:text-gray-200 shadow-2xs\"><div class=\"font-serif italic leading-relaxed\">«{{{texto|{{{1|Citação não informada.}}}}}}»</div>{{#if:{{{autor|{{{2|}}}}}}|<footer class=\"mt-1.5 text-xs font-sans text-gray-600 dark:text-gray-400\">— '''{{{autor|{{{2}}}}}}'''{{#if:{{{fonte|{{{3|}}}}}}|, em ''{{{fonte|{{{3}}}}}}''|}}</footer>|}}</blockquote></includeonly><noinclude>\nExibe um bloco de citação tipográfica com autor e fonte opcionais.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Citação|O conhecimento livre pertence a toda a humanidade.|Autor Exemplo|Obra de Referência}}\n{{Citação|texto=Texto citado|autor=Maria Silva|fonte=Revista Científica}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "texto",
      "1",
      "autor",
      "2",
      "fonte",
      "3"
    ],
    "category": "Geral",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-22T00:00:00.000Z",
    "updatedAt": "2026-11-22T00:00:00.000Z"
  },
  {
    "id": "seed-repo-fonte",
    "name": "Fonte",
    "description": "Formata referências bibliográficas padronizadas (compatível com uso dentro de <ref>...</ref>)",
    "content": "<includeonly><span class=\"mw-citation text-xs\">{{#if:{{{autor|{{{1|}}}}}}|{{{autor|{{{1}}}}}}. |}}''{{{título|{{{titulo|{{{2|Título da obra}}}}}}}}}''{{#if:{{{ano|{{{3|}}}}}}| ({{{ano|{{{3}}}}}})|}}{{#if:{{{url|{{{4|}}}}}}|. [{{{url|{{{4}}}}}} Acessar fonte]|}}.</span></includeonly><noinclude>\nPadroniza referências bibliográficas dentro de notas `<ref>...</ref>` ou listas de fontes.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n<ref>{{Fonte|Brasil|Lei nº 13.709 (LGPD)|2018|https://www.planalto.gov.br}}</ref>\n{{Fonte|autor=Autor|título=Relatório Técnico|ano=2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "autor",
      "1",
      "título",
      "titulo",
      "2",
      "ano",
      "3",
      "url",
      "4"
    ],
    "category": "Geral",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-22T00:00:00.000Z",
    "updatedAt": "2026-11-22T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info",
    "name": "Info",
    "description": "Quadro informativo azul no estilo clássico MediaWiki com título e descrição",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-blue-200 dark:border-blue-800 border-l-4 border-l-[#3366cc] bg-blue-50/70 dark:bg-blue-950/30 text-xs text-blue-950 dark:text-blue-200 flex items-start gap-2.5 shadow-2xs\"><span class=\"text-[#3366cc] dark:text-[#6ba4ff] font-bold text-sm leading-none mt-0.5\">ⓘ</span><div class=\"min-w-0 flex-1\">{{#if:{{{título|{{{1|}}}}}}|<div class=\"font-semibold mb-0.5\">{{{título|{{{1}}}}}}</div>|}}<div class=\"leading-relaxed\">{{{texto|{{{2|Informação complementar.}}}}}}</div></div></div></includeonly><noinclude>\nExibe um quadro informativo azul para observações técnicas ou esclarecimentos.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info|Dica Técnica|Você pode usar Predefinições aninhadas dentro de artigos!}}\n{{Info|título=Observação|texto=Texto informativo aqui.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "título",
      "1",
      "texto",
      "2"
    ],
    "category": "Geral",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-22T00:00:00.000Z",
    "updatedAt": "2026-11-22T00:00:00.000Z"
  },
  {
    "id": "seed-repo-nota",
    "name": "Nota",
    "description": "Bloco de nota contextual com variações de estilo (nota, dica, importante, cuidado)",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-l-4 text-xs shadow-2xs flex items-start gap-2.5 {{#switch:{{{tipo|nota}}}|dica=bg-emerald-50/75 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 border-l-emerald-600 text-emerald-950 dark:text-emerald-200|importante=bg-indigo-50/75 dark:bg-indigo-950/30 border-indigo-200 dark:border-indigo-800 border-l-indigo-600 text-indigo-950 dark:text-indigo-200|cuidado=bg-amber-50/80 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 border-l-amber-500 text-amber-950 dark:text-amber-200|#default=bg-[#f8f9fa] dark:bg-gray-800/80 border-[#a2a9b1] dark:border-gray-700 border-l-slate-500 text-gray-800 dark:text-gray-200}}\"><span class=\"text-sm leading-none shrink-0 mt-0.5\">{{#switch:{{{tipo|nota}}}|dica=💡|importante=📌|cuidado=⚠️|#default=📝}}</span><div class=\"min-w-0 flex-1\">{{#if:{{{título|{{{titulo|}}}}}}|<div class=\"font-bold mb-0.5\">{{{título|{{{titulo|}}}}}}</div>|}}<div class=\"leading-relaxed\">{{{texto|{{{1|Nota editorial.}}}}}}</div></div></div></includeonly><noinclude>\nExibe um bloco de nota contextual com suporte a variações visuais.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Nota|Este recurso requer autenticação no Firestore.}}\n{{Nota|tipo=dica|título=Dica para Editores|texto=Use Ctrl+B para aplicar negrito rapidamente.}}\n</syntaxhighlight>\n\n== Parâmetros ==\n* `tipo`: `nota` (padrão), `dica`, `importante` ou `cuidado`.\n* `título` (opcional): Título em negrito.\n* `texto` ou `1`: Conteúdo da nota.\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "tipo",
      "título",
      "titulo",
      "texto",
      "1"
    ],
    "category": "Geral",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-22T00:00:00.000Z",
    "updatedAt": "2026-11-22T00:00:00.000Z"
  },
  {
    "id": "seed-repo-atencao",
    "name": "Atenção",
    "description": "Banner vermelho de alerta crítico para segurança, compatibilidade ou conformidade legal",
    "content": "<includeonly><div class=\"my-3 p-3.5 rounded border border-red-300 dark:border-red-800 border-l-[6px] border-l-red-600 bg-red-50/85 dark:bg-red-950/35 text-xs text-red-950 dark:text-red-200 flex items-start gap-3 shadow-2xs\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">🚨</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm mb-0.5\">{{{título|{{{titulo|Atenção Crítica}}}}}}</div><div class=\"leading-relaxed\">{{{texto|{{{1|Verifique cuidadosamente os procedimentos antes de prosseguir.}}}}}}</div></div></div></includeonly><noinclude>\nUtilize para advertências críticas de segurança, perda de dados ou conformidade jurídica.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Atenção|Nunca compartilhe credenciais privadas no código-fonte de artigos.}}\n{{Atenção|título=Alteração Incompatível|texto=Revise as regras do Firestore antes de migrar coleções.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "título",
      "titulo",
      "texto",
      "1"
    ],
    "category": "Geral",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-22T00:00:00.000Z",
    "updatedAt": "2026-11-22T00:00:00.000Z"
  },
  {
    "id": "seed-repo-carece-de-revisao",
    "name": "Carece de revisão",
    "description": "Sinaliza que o artigo necessita de revisão técnica, ortográfica ou editorial",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-amber-300 dark:border-amber-800 border-l-[6px] border-l-amber-500 bg-amber-50/75 dark:bg-amber-950/30 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-3 shadow-2xs\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">🔍</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Este artigo ou seção necessita de revisão{{#if:{{{data|}}}| <span class=\"font-normal text-[11px] opacity-80\">({{{data}}})</span>|}}.</div><div class=\"mt-0.5 leading-relaxed\">{{#if:{{{motivo|{{{1|}}}}}}|'''Motivo indicado:''' {{{motivo|{{{1}}}}}}.|O conteúdo pode conter imprecisões técnicas, lacunas estruturais ou erros de formatação em wikitexto.}}</div></div></div>[[Categoria:Artigos que carecem de revisão]]</includeonly><noinclude>\nMarca uma página para revisão editorial e a adiciona à [[:Categoria:Artigos que carecem de revisão]].\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Carece_de_revisão}}\n{{Carece_de_revisão|motivo=Verificar sintaxe da seção de API|data=Novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "data",
      "motivo",
      "1"
    ],
    "category": "Geral",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-22T00:00:00.000Z",
    "updatedAt": "2026-11-22T00:00:00.000Z"
  },
  {
    "id": "seed-repo-atualizar",
    "name": "Atualizar",
    "description": "Indica que um artigo ou seção contém informações desatualizadas que precisam de atualização",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-yellow-300 dark:border-yellow-800 border-l-[6px] border-l-yellow-500 bg-yellow-50/80 dark:bg-yellow-950/30 text-xs text-yellow-950 dark:text-yellow-200 flex items-start gap-3 shadow-2xs\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">🔄</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">{{#if:{{{seção|{{{1|}}}}}}|A seção \"{{{seção|{{{1}}}}}}\"|Este artigo}} precisa ser atualizado(a){{#if:{{{data|}}}| <span class=\"font-normal text-[11px] opacity-80\">(desde {{{data}}})</span>|}}.</div><div class=\"mt-0.5 leading-relaxed\">Os dados descritos podem refletir uma versão anterior do projeto ou da legislação vigente. Considere atualizar com fontes recentes.</div></div></div>[[Categoria:Artigos desatualizados]]</includeonly><noinclude>\nSinaliza páginas ou seções cujo conteúdo precisa de atualização e categoriza em [[:Categoria:Artigos desatualizados]].\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Atualizar|data=Novembro de 2026}}\n{{Atualizar|seção=Configuração do Servidor|data=Novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "seção",
      "1",
      "data"
    ],
    "category": "Geral",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-22T00:00:00.000Z",
    "updatedAt": "2026-11-22T00:00:00.000Z"
  },
  {
    "id": "seed-repo-evento-atual",
    "name": "Evento atual",
    "description": "Banner para temas ou acontecimentos em andamento sujeitos a rápidas alterações",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-cyan-300 dark:border-cyan-800 border-l-[6px] border-l-cyan-600 bg-cyan-50/80 dark:bg-cyan-950/30 text-xs text-cyan-950 dark:text-cyan-200 flex items-start gap-3 shadow-2xs\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">⏱️</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Evento ou tópico em andamento</div><div class=\"mt-0.5 leading-relaxed\">Este artigo documenta {{#if:{{{assunto|{{{1|}}}}}}|'''{{{assunto|{{{1}}}}}}'''|um acontecimento recente}} cujas informações podem mudar rapidamente conforme novas fontes verificáveis são publicadas.</div></div></div>[[Categoria:Eventos atuais]]</includeonly><noinclude>\nInforma ao leitor que o artigo trata de um tópico em curso.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Evento_atual}}\n{{Evento_atual|assunto=Processo regulatório em curso}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "assunto",
      "1"
    ],
    "category": "Geral",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-22T00:00:00.000Z",
    "updatedAt": "2026-11-22T00:00:00.000Z"
  },
  {
    "id": "seed-repo-sem-referencias",
    "name": "Sem referências",
    "description": "Banner editorial para páginas que não citam nenhuma fonte bibliográfica",
    "content": "<includeonly><div class=\"my-3 p-3.5 rounded border border-red-300 dark:border-red-800 border-l-[6px] border-l-orange-600 bg-orange-50/90 dark:bg-orange-950/35 text-xs text-orange-950 dark:text-orange-200 flex items-start gap-3 shadow-2xs\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">📖</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Este artigo não cita nenhuma fonte ou referência{{#if:{{{data|{{{1|}}}}}}| <span class=\"font-normal text-[11px] opacity-80\">(desde {{{data|{{{1}}}}}})</span>|}}.</div><div class=\"mt-0.5 leading-relaxed\">Ajude a comprovar a verificabilidade deste conteúdo utilizando <code>&lt;ref&gt;{{Fonte|...}}&lt;/ref&gt;</code> e adicionando uma seção <code>== Referências ==</code> com <code>&lt;references /&gt;</code>.</div></div></div>[[Categoria:Artigos sem referências]]</includeonly><noinclude>\nUtilize no topo de artigos inteiros que ainda não possuem nenhuma fonte listada.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Sem_referências}}\n{{Sem_referências|data=Novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "data",
      "1"
    ],
    "category": "Geral",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-22T00:00:00.000Z",
    "updatedAt": "2026-11-22T00:00:00.000Z"
  },
  {
    "id": "seed-repo-atalho",
    "name": "Atalho",
    "description": "Caixa lateral à direita exibindo códigos de atalho rápido da página no estilo Wikipédia",
    "content": "<includeonly><div class=\"md:float-right md:ml-4 my-2 p-2.5 rounded border border-[#a2a9b1] dark:border-gray-700 bg-[#f8f9fa] dark:bg-gray-800/90 text-[11px] text-center min-w-[140px] shadow-2xs\"><div class=\"font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider text-[10px] pb-1 mb-1 border-b border-gray-200 dark:border-gray-700\">Atalho(s)</div><div class=\"font-mono font-semibold text-[#0645ad] dark:text-[#6ba4ff] space-y-0.5\"><div>[[{{{1|WP:ATALHO}}}]]</div>{{#if:{{{2|}}}|<div>[[{{{2}}}]]</div>|}}{{#if:{{{3|}}}|<div>[[{{{3}}}]]</div>|}}</div></div></includeonly><noinclude>\nExibe uma caixa compacta flutuando à direita com até 3 atalhos rápidos do wiki.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Atalho|Ajuda:Predefinições}}\n{{Atalho|WP:LGPD|Wiki:Política_de_Privacidade}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "1",
      "2",
      "3"
    ],
    "category": "Geral",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-22T00:00:00.000Z",
    "updatedAt": "2026-11-22T00:00:00.000Z"
  },
  {
    "id": "seed-repo-sim",
    "name": "Sim",
    "description": "Indicador visual verde positivo (✓ Sim) para tabelas comparativas e listas de verificação",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 font-semibold text-[11px]\">✓ {{{1|Sim}}}</span></includeonly><noinclude>\nIndicador verde positivo ideal para células de `wikitable`.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Sim}}\n{{Sim|Totalmente suportado}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Geral",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-22T00:00:00.000Z",
    "updatedAt": "2026-11-22T00:00:00.000Z"
  },
  {
    "id": "seed-repo-nao",
    "name": "Não",
    "description": "Indicador visual vermelho negativo (✗ Não) para tabelas comparativas",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300 border border-red-300 dark:border-red-800 font-semibold text-[11px]\">✗ {{{1|Não}}}</span></includeonly><noinclude>\nIndicador vermelho negativo ideal para células de `wikitable`.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Não}}\n{{Não|Incompatível}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Geral",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-22T00:00:00.000Z",
    "updatedAt": "2026-11-22T00:00:00.000Z"
  },
  {
    "id": "seed-repo-parcial",
    "name": "Parcial",
    "description": "Indicador visual âmbar de suporte parcial (◐ Parcial) para tabelas comparativas",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800 font-semibold text-[11px]\">◐ {{{1|Parcial}}}</span></includeonly><noinclude>\nIndicador âmbar de implementação parcial para células de `wikitable`.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Parcial}}\n{{Parcial|Em fase Beta}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Geral",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-22T00:00:00.000Z",
    "updatedAt": "2026-11-22T00:00:00.000Z"
  },
  {
    "id": "seed-repo-colunas",
    "name": "Colunas",
    "description": "Organiza listas ou blocos de texto em 2 ou 3 colunas responsivas",
    "content": "<includeonly><div class=\"my-3 gap-6 {{#switch:{{{colunas|2}}}|3=columns-1 md:columns-3|4=columns-1 sm:columns-2 lg:columns-4|#default=columns-1 md:columns-2}}\">\n{{{conteúdo|{{{conteudo|{{{1|* Item 1\n* Item 2}}}}}}}}}\n</div></includeonly><noinclude>\nDistribui listas longas em múltiplas colunas responsivas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Colunas|colunas=2|conteúdo=\n* Primeiro tópico\n* Segundo tópico\n* Terceiro tópico\n* Quarto tópico\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "colunas",
      "conteúdo",
      "conteudo",
      "1"
    ],
    "category": "Geral",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-22T00:00:00.000Z",
    "updatedAt": "2026-11-22T00:00:00.000Z"
  },
  {
    "id": "seed-repo-portal",
    "name": "Portal",
    "description": "Barra de portais temáticos relacionados ao artigo no estilo MediaWiki",
    "content": "<includeonly><div class=\"my-4 p-2.5 rounded border border-[#a2a9b1] dark:border-gray-700 bg-[#f8f9fa] dark:bg-gray-800/80 text-xs text-gray-800 dark:text-gray-200 flex flex-wrap items-center gap-2 shadow-2xs\"><span class=\"font-bold text-indigo-700 dark:text-indigo-300 flex items-center gap-1\">🧭 Portais relacionados:</span><span class=\"font-medium\">[[Portal:{{{1|Tecnologia}}}|{{{1|Tecnologia}}}]]</span>{{#if:{{{2|}}}|<span class=\"text-gray-400\">·</span><span class=\"font-medium\">[[Portal:{{{2}}}|{{{2}}}]]</span>|}}{{#if:{{{3|}}}|<span class=\"text-gray-400\">·</span><span class=\"font-medium\">[[Portal:{{{3}}}|{{{3}}}]]</span>|}}</div></includeonly><noinclude>\nExibe links para até 3 portais temáticos ao final do artigo.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Portal|TypeScript|Firestore|Privacidade}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "1",
      "2",
      "3"
    ],
    "category": "Geral",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-22T00:00:00.000Z",
    "updatedAt": "2026-11-22T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citar-web",
    "name": "Citar web",
    "description": "Formata referências a páginas e artigos da web no padrão bibliográfico da Wikipédia (compatível com <ref>)",
    "content": "<includeonly><span class=\"mw-citation text-xs\">{{#if:{{{autor|}}}|{{{autor}}}. |}}{{#if:{{{url|}}}|''[{{{url}}} {{{título|{{{titulo|Página web}}}}}}]''|''{{{título|{{{titulo|Página web}}}}}}''}}{{#if:{{{obra|{{{site|}}}}}}|. {{{obra|{{{site}}}}}}|}}{{#if:{{{publicado|{{{editora|}}}}}}|. {{{publicado|{{{editora}}}}}}|}}{{#if:{{{data|{{{ano|}}}}}}| ({{{data|{{{ano}}}}}})|}}{{#if:{{{língua|{{{idioma|}}}}}}| (em {{{língua|{{{idioma}}}}}})|}}{{#if:{{{acessodata|}}}|. Consultado em {{{acessodata}}}|}}.</span></includeonly><noinclude>\nPredefinição padrão da Wikipédia para citar fontes publicadas na internet dentro de tags `<ref>...</ref>` ou seções de ligações externas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n<ref>{{Citar web|url=https://wikiwazzimagiygg.wazzimagiygg.com|título=Portal WikiWazzimaGiygg|autor=Equipe Editorial|obra=WikiWazzimaGiygg|data=2026|acessodata=27 de novembro de 2026|língua=pt}}</ref>\n</syntaxhighlight>\n\n== Parâmetros ==\n* `url`: Endereço completo (https://...) da página citada.\n* `título`: Título da página ou matéria.\n* `autor`, `obra` (ou `site`), `publicado`, `data`, `acessodata`, `língua`.\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "autor",
      "url",
      "título",
      "titulo",
      "obra",
      "site",
      "publicado",
      "editora",
      "data",
      "ano",
      "língua",
      "idioma",
      "acessodata"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citar-livro",
    "name": "Citar livro",
    "description": "Formata referências bibliográficas de livros impressos ou digitais com suporte a ISBN, editora e páginas",
    "content": "<includeonly><span class=\"mw-citation text-xs\">{{#if:{{{autor|}}}|{{{autor}}}. |}}''{{{título|{{{titulo|Título do livro}}}}}}''{{#if:{{{edição|}}}| ({{{edição}}} ed.)|}}{{#if:{{{local|}}}|. {{{local}}}:|}}{{#if:{{{editora|}}}| {{{editora}}}|}}{{#if:{{{ano|{{{data|}}}}}}|, {{{ano|{{{data}}}}}}|}}{{#if:{{{páginas|}}}|. p. {{{páginas}}}|}}{{#if:{{{isbn|}}}|. ISBN {{{isbn}}}|}}.</span></includeonly><noinclude>\nFormata citações de livros em notas de rodapé e listas de bibliografia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n<ref>{{Citar livro|autor=SILVA, Maria|título=Arquitetura de Wikis Modernas|editora=Editora Aberta|local=São Paulo|ano=2026|edição=2ª|páginas=42-48|isbn=978-85-00000-00-0}}</ref>\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "autor",
      "título",
      "titulo",
      "edição",
      "local",
      "editora",
      "ano",
      "data",
      "páginas",
      "isbn"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citar-jornal",
    "name": "Citar jornal",
    "description": "Formata citações de reportagens e artigos publicados em jornais ou portais de notícias",
    "content": "<includeonly><span class=\"mw-citation text-xs\">{{#if:{{{autor|}}}|{{{autor}}}. |}}{{#if:{{{url|}}}|«[{{{url}}} {{{título|{{{titulo|Reportagem}}}}}}]»|«{{{título|{{{titulo|Reportagem}}}}}}»}}{{#if:{{{jornal|{{{agência|}}}}}}|. ''{{{jornal|{{{agência}}}}}}''|}}{{#if:{{{local|}}}| ({{{local}}})|}}{{#if:{{{data|}}}|, {{{data}}}|}}{{#if:{{{páginas|}}}|, p. {{{páginas}}}|}}{{#if:{{{acessodata|}}}|. Consultado em {{{acessodata}}}|}}.</span></includeonly><noinclude>\nPadroniza referências de matérias jornalísticas e periódicos de notícias.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n<ref>{{Citar jornal|autor=Redação|título=Enciclopédias digitais adotam TypeScript|jornal=Jornal da Tecnologia|data=15 de novembro de 2026|url=https://exemplo.com/materia|acessodata=27 de novembro de 2026}}</ref>\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "autor",
      "url",
      "título",
      "titulo",
      "jornal",
      "agência",
      "local",
      "data",
      "páginas",
      "acessodata"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citar-periodico",
    "name": "Citar periódico",
    "description": "Formata citações de artigos científicos e revistas acadêmicas com volume, número, páginas e DOI",
    "content": "<includeonly><span class=\"mw-citation text-xs\">{{#if:{{{autor|}}}|{{{autor}}}. |}}{{#if:{{{url|}}}|«[{{{url}}} {{{título|{{{titulo|Artigo científico}}}}}}]»|«{{{título|{{{titulo|Artigo científico}}}}}}»}}{{#if:{{{periódico|{{{revista|}}}}}}|. ''{{{periódico|{{{revista}}}}}}''|}}{{#if:{{{volume|}}}|, v. {{{volume}}}|}}{{#if:{{{número|}}}|, n. {{{número}}}|}}{{#if:{{{páginas|}}}|, p. {{{páginas}}}|}}{{#if:{{{ano|{{{data|}}}}}}|, {{{ano|{{{data}}}}}}|}}{{#if:{{{doi|}}}|. [https://doi.org/{{{doi}}} doi:{{{doi}}}]|}}.</span></includeonly><noinclude>\nEquivalente à `{{Cite journal}}` / `{{Citar periódico}}` da Wikipédia para artigos científicos revisados por pares.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n<ref>{{Citar periódico|autor=PERES, P. H.|título=Conformidade e Privacidade em Sistemas Colaborativos|periódico=Revista Brasileira de Sistemas|volume=12|número=3|páginas=101-125|ano=2026|doi=10.1000/182}}</ref>\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "autor",
      "url",
      "título",
      "titulo",
      "periódico",
      "revista",
      "volume",
      "número",
      "páginas",
      "ano",
      "data",
      "doi"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citar-video",
    "name": "Citar vídeo",
    "description": "Formata citações de vídeos, documentários, palestras e transmissões audiovisuais",
    "content": "<includeonly><span class=\"mw-citation text-xs\">{{#if:{{{autor|}}}|{{{autor}}}. |}}{{#if:{{{url|}}}|''[{{{url}}} {{{título|{{{titulo|Vídeo}}}}}}]''|''{{{título|{{{titulo|Vídeo}}}}}}''}} (vídeo){{#if:{{{plataforma|{{{publicado|}}}}}}|. {{{plataforma|{{{publicado}}}}}}|}}{{#if:{{{data|{{{ano|}}}}}}|, {{{data|{{{ano}}}}}}|}}{{#if:{{{duração|}}}|. Duração: {{{duração}}}|}}.</span></includeonly><noinclude>\nPadroniza referências a vídeos, documentários e palestras gravadas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n<ref>{{Citar vídeo|autor=Conferência Web|título=Introdução ao Wikitexto|plataforma=YouTube|url=https://exemplo.com/video|data=2026|duração=14m30s}}</ref>\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "autor",
      "url",
      "título",
      "titulo",
      "plataforma",
      "publicado",
      "data",
      "ano",
      "duração"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-sem-fonte",
    "name": "Sem fonte",
    "description": "Marcação sobrescrita inline [carece de fontes] ao lado de uma afirmação específica sem referência",
    "content": "<includeonly><sup class=\"text-[11px] text-[#0645ad] dark:text-[#6ba4ff] italic select-none\" title=\"Esta afirmação precisa de uma referência fiável{{#if:{{{data|{{{1|}}}}}}| ({{{data|{{{1}}}}}})|}}\">[<span class=\"underline decoration-dotted\">carece de fontes</span>]</sup>[[Categoria:Artigos que carecem de fontes]]</includeonly><noinclude>\nInsere a clássica marcação sobrescrita `[carece de fontes]` da Wikipédia exatamente após uma frase ou dado numérico que necessita de comprovação.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nO projeto atingiu um milhão de leitores no primeiro mês.{{Sem_fonte|data=Novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data",
      "1"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-carece-de-esclarecimento",
    "name": "Carece de esclarecimento",
    "description": "Marcação inline [esclarecer] para trechos ambíguos, vagos ou difíceis de compreender",
    "content": "<includeonly><sup class=\"text-[11px] text-amber-700 dark:text-amber-400 italic select-none\" title=\"{{{motivo|{{{1|Este trecho necessita de maior clareza ou explicação}}}}}}\">[<span class=\"underline decoration-dotted\">esclarecer</span>]</sup>[[Categoria:Artigos que carecem de esclarecimento]]</includeonly><noinclude>\nSinaliza uma passagem ambígua ou pouco clara diretamente no texto.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nO protocolo foi alterado posteriormente.{{Carece_de_esclarecimento|motivo=Indicar qual versão específica do protocolo foi alterada}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "motivo",
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-quando",
    "name": "Quando",
    "description": "Marcação inline [quando?] para afirmações vagas temporalmente (\"recentemente\", \"atualmente\")",
    "content": "<includeonly><sup class=\"text-[11px] text-amber-700 dark:text-amber-400 italic select-none\" title=\"Especifique a data ou o período exato desta afirmação\">[<span class=\"underline decoration-dotted\">quando?</span>]</sup>[[Categoria:Artigos com afirmações vagas]]</includeonly><noinclude>\nMarca expressões temporais vagas (como \"recentemente\", \"hoje em dia\", \"no ano passado\") para que sejam substituídas por datas precisas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nRecentemente{{Quando}}, o sistema recebeu suporte a notificações em tempo real.\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-quem",
    "name": "Quem",
    "description": "Marcação inline [quem?] para atribuições vagas (\"alguns especialistas\", \"críticos afirmam\")",
    "content": "<includeonly><sup class=\"text-[11px] text-amber-700 dark:text-amber-400 italic select-none\" title=\"Identifique quem sustenta esta afirmação ou opinião\">[<span class=\"underline decoration-dotted\">quem?</span>]</sup>[[Categoria:Artigos com afirmações vagas]]</includeonly><noinclude>\nUsada ao lado de sujeitos indeterminados (\"especialistas dizem\", \"muitos acreditam\") para solicitar atribuição nominal de fontes.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nMuitos estudiosos{{Quem}} consideram este método o mais eficiente.\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-onde",
    "name": "Onde",
    "description": "Marcação inline [onde?] para afirmações sem localização geográfica definida",
    "content": "<includeonly><sup class=\"text-[11px] text-amber-700 dark:text-amber-400 italic select-none\" title=\"Especifique o país, região ou local ao qual esta afirmação se aplica\">[<span class=\"underline decoration-dotted\">onde?</span>]</sup>[[Categoria:Artigos com afirmações vagas]]</includeonly><noinclude>\nSinaliza passagens que omitem o país, estado ou localidade de aplicação de uma regra ou fenômeno.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nA legislação exige retenção mínima de seis meses{{Onde}}.\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-verificar-credibilidade",
    "name": "Verificar credibilidade",
    "description": "Marcação inline [verificar credibilidade] para fontes cuja confiabilidade ou imparcialidade é questionável",
    "content": "<includeonly><sup class=\"text-[11px] text-red-700 dark:text-red-400 italic select-none\" title=\"{{{motivo|A fiabilidade da fonte citada aqui precisa ser verificada}}}\">[<span class=\"underline decoration-dotted\">verificar credibilidade</span>]</sup>[[Categoria:Artigos com fontes não fiáveis]]</includeonly><noinclude>\nEquivalente à `{{Fonte fiável?}}` / `{{Reliable source?}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nSegundo um blog pessoal...{{Verificar_credibilidade}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "motivo"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-ligacao-inativa",
    "name": "Ligação inativa",
    "description": "Marcação inline [ligação inativa] para URLs externas quebradas ou fora do ar (link rot)",
    "content": "<includeonly><sup class=\"text-[11px] text-red-700 dark:text-red-400 italic select-none\" title=\"Link externo inacessível{{#if:{{{data|{{{1|}}}}}}| desde {{{data|{{{1}}}}}}|}}\">[<span class=\"underline decoration-dotted\">ligação inativa</span>]</sup>[[Categoria:Artigos com ligações externas inativas]]</includeonly><noinclude>\nSinaliza ligações externas que retornam erro 404 ou deixaram de existir, preservando o registro histórico para arquivamento.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n[https://exemplo-antigo.org Documento original]{{Ligação_inativa|data=Novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data",
      "1"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-nao-confundir",
    "name": "Não confundir",
    "description": "Nota de topo (hatnote) clássica da Wikipédia: \"Não confundir com [[Outro artigo]].\"",
    "content": "<includeonly><div class=\"my-1.5 pl-4 text-xs italic text-gray-700 dark:text-gray-300\">↳ Não confundir com [[{{{1|Página_principal}}}]]{{#if:{{{2|}}}| ou [[{{{2}}}]]|}}.</div></includeonly><noinclude>\nNota de topo clássica usada quando dois assuntos possuem nomes muito semelhantes.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Não_confundir|JavaScript|Java}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de navegação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Navegação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-redirecionamento",
    "name": "Redirecionamento",
    "description": "Nota de topo indicando que um termo redireciona para o artigo atual e apontando outros significados",
    "content": "<includeonly><div class=\"my-1.5 pl-4 text-xs italic text-gray-700 dark:text-gray-300\">↳ \"{{{1|Termo}}}\" redireciona para este artigo. {{#if:{{{2|}}}|Para {{{3|outros significados}}}, veja [[{{{2}}}]].|}}</div></includeonly><noinclude>\nUsada no topo de artigos que recebem redirecionamentos de termos que também possuem outros sentidos.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Redirecionamento|MW|MediaWiki (desambiguação)|outros significados}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de navegação]]\n</noinclude>",
    "parameters": [
      "1",
      "2",
      "3"
    ],
    "category": "Navegação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-mais-detalhes",
    "name": "Mais detalhes",
    "description": "Nota de topo de seção apontando para um subartigo aprofundado sobre o tópico",
    "content": "<includeonly><div class=\"my-1.5 pl-4 text-xs italic text-gray-700 dark:text-gray-300\">↳ Para mais detalhes sobre {{{2|este tópico}}}, consulte [[{{{1|Página_principal}}}]]{{#if:{{{3|}}}| e [[{{{3}}}]]|}}.</div></includeonly><noinclude>\nIndica um artigo específico para aprofundamento logo abaixo de um cabeçalho de seção.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Mais_detalhes|Arquitetura_WikiWazzimaGiygg|a arquitetura no Firestore}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de navegação]]\n</noinclude>",
    "parameters": [
      "2",
      "1",
      "3"
    ],
    "category": "Navegação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-sobre",
    "name": "Sobre",
    "description": "Nota de topo \"Este artigo é sobre X. Para Y, veja Z.\" (uma das mais usadas da Wikipédia)",
    "content": "<includeonly><div class=\"my-1.5 pl-4 text-xs italic text-gray-700 dark:text-gray-300\">↳ Este artigo é sobre {{{1|este tema}}}. Para {{{2|outros significados}}}, veja [[{{{3|Página_principal}}}]].</div></includeonly><noinclude>\nUma das notas de topo mais utilizadas da Wikipédia para orientar leitores entre temas homônimos.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Sobre|a plataforma WikiWazzimaGiygg|o protocolo homônimo|Página_principal}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de navegação]]\n</noinclude>",
    "parameters": [
      "1",
      "2",
      "3"
    ],
    "category": "Navegação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-minidesambiguacao",
    "name": "Minidesambiguação",
    "description": "Nota de topo compacta para desambiguação rápida entre dois artigos relacionados",
    "content": "<includeonly><div class=\"my-1.5 pl-4 text-xs italic text-gray-700 dark:text-gray-300\">↳ Se procura por {{{1|outro significado}}}, consulte [[{{{2|Página_principal}}}]].</div></includeonly><noinclude>\nVersão resumida para desambiguação direta entre dois artigos.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Minidesambiguação|a política de privacidade|Wiki:Política_de_Privacidade}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de navegação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Navegação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-parcialidade",
    "name": "Parcialidade",
    "description": "Sinaliza que a neutralidade (ponto de vista imparcial / NPOV) do artigo foi questionada",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-orange-300 dark:border-orange-800 border-l-[6px] border-l-orange-600 bg-orange-50/80 dark:bg-orange-950/30 text-xs text-orange-950 dark:text-orange-200 flex items-start gap-3 shadow-2xs\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">⚖️</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">A neutralidade deste artigo ou seção foi questionada{{#if:{{{data|}}}| <span class=\"font-normal text-[11px] opacity-80\">(desde {{{data}}})</span>|}}.</div><div class=\"mt-0.5 leading-relaxed\">{{#if:{{{motivo|{{{1|}}}}}}|'''Motivo apontado:''' {{{motivo|{{{1}}}}}}. |}}O texto pode não apresentar todos os pontos de vista de maneira equilibrada e imparcial. Participe do debate na aba '''Discussão''' antes de remover esta marcação.</div></div></div>[[Categoria:Artigos parciais]]</includeonly><noinclude>\nEquivalente à predefinição `{{Parcial}}` / `{{POV}}` da Wikipédia quando o artigo viola o princípio do ponto de vista neutro.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Parcialidade|motivo=Apresenta apenas uma corrente historiográfica|data=Novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data",
      "motivo",
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-contraditorio",
    "name": "Contraditório",
    "description": "Indica inconsistências ou contradições internas entre informações do próprio artigo",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-amber-300 dark:border-amber-800 border-l-[6px] border-l-amber-500 bg-amber-50/80 dark:bg-amber-950/30 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-3 shadow-2xs\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">⚡</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Este artigo ou seção parece se contradizer{{#if:{{{data|}}}| <span class=\"font-normal text-[11px] opacity-80\">({{{data}}})</span>|}}.</div><div class=\"mt-0.5 leading-relaxed\">{{#if:{{{detalhe|{{{1|}}}}}}|{{{detalhe|{{{1}}}}}}|Por favor, consulte a página de discussão e ajuste as passagens conflitantes com base em fontes fiáveis.}}</div></div></div>[[Categoria:Artigos contraditórios]]</includeonly><noinclude>\nMarca artigos com informações conflitantes entre seções (ex: datas ou valores numéricos divergentes).\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Contraditório|detalhe=A introdução cita 2024 como lançamento, mas o Infobox indica 2026.|data=Novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data",
      "detalhe",
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-fusao",
    "name": "Fusão",
    "description": "Propõe a fusão (incorporação) deste artigo com outra página semelhante da wiki",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-purple-300 dark:border-purple-800 border-l-[6px] border-l-purple-600 bg-purple-50/80 dark:bg-purple-950/30 text-xs text-purple-950 dark:text-purple-200 flex items-start gap-3 shadow-2xs\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">🔗</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Proposta de fusão com [[{{{1|Artigo_relacionado}}}]]{{#if:{{{data|}}}| <span class=\"font-normal text-[11px] opacity-80\">(desde {{{data}}})</span>|}}</div><div class=\"mt-0.5 leading-relaxed\">Sugere-se que o conteúdo deste artigo seja fundido com [[{{{1|Artigo_relacionado}}}]] por tratarem do mesmo assunto ou de tópicos fortemente sobrepostos. Opine na aba '''Discussão'''.</div></div></div>[[Categoria:Artigos com proposta de fusão]]</includeonly><noinclude>\nBanner clássico da Wikipédia usado para propor a unificação de dois artigos redundantes.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Fusão|Arquitetura_WikiWazzimaGiygg|data=Novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "1",
      "data"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-reciclagem",
    "name": "Reciclagem",
    "description": "Indica que o artigo necessita de reformulação estrutural de acordo com o livro de estilo",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-amber-300 dark:border-amber-800 border-l-[6px] border-l-amber-400 bg-amber-50/70 dark:bg-amber-950/25 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-3 shadow-2xs\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">♻️</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Este artigo precisa ser reciclado{{#if:{{{data|}}}| <span class=\"font-normal text-[11px] opacity-80\">({{{data}}})</span>|}}.</div><div class=\"mt-0.5 leading-relaxed\">{{#if:{{{motivo|{{{1|}}}}}}|'''Observação:''' {{{motivo|{{{1}}}}}}. |}}O texto necessita de reorganização em seções, wikificação de links e adequação ao estilo enciclopédico. Consulte [[Ajuda:Wikitexto]].</div></div></div>[[Categoria:Artigos que precisam de reciclagem]]</includeonly><noinclude>\nEquivalente à `{{Reciclagem}}` / `{{Cleanup}}` da Wikipédia para artigos mal formatados.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Reciclagem|motivo=Falta divisão em seções e links internos|data=Novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data",
      "motivo",
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-contextualizar",
    "name": "Contextualizar",
    "description": "Sinaliza que a introdução não explica claramente o que é o assunto do artigo",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-amber-300 dark:border-amber-800 border-l-[6px] border-l-amber-500 bg-amber-50/75 dark:bg-amber-950/30 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-3 shadow-2xs\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">🧭</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Este artigo carece de contexto{{#if:{{{data|{{{1|}}}}}}| <span class=\"font-normal text-[11px] opacity-80\">(desde {{{data|{{{1}}}}}})</span>|}}.</div><div class=\"mt-0.5 leading-relaxed\">Leitores que não conhecem o tema previamente podem ter dificuldade para entender o assunto. Ajude escrevendo uma introdução clara que defina o tópico logo no primeiro parágrafo.</div></div></div>[[Categoria:Artigos sem contexto]]</includeonly><noinclude>\nBanner usado quando um artigo começa diretamente em detalhes técnicos sem definir o tema.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Contextualizar|data=Novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data",
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-globalizar",
    "name": "Globalizar",
    "description": "Alerta que o artigo adota uma perspectiva regional restrita em vez de uma visão mundial",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-sky-300 dark:border-sky-800 border-l-[6px] border-l-sky-600 bg-sky-50/80 dark:bg-sky-950/30 text-xs text-sky-950 dark:text-sky-200 flex items-start gap-3 shadow-2xs\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">🌍</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">A perspectiva deste artigo pode não representar uma visão mundial{{#if:{{{data|}}}| <span class=\"font-normal text-[11px] opacity-80\">({{{data}}})</span>|}}.</div><div class=\"mt-0.5 leading-relaxed\">Os exemplos e legislações abordados concentram-se principalmente em '''{{{região|{{{1|uma região específica}}}}}}'''. Ajude a ampliar o escopo internacional do artigo.</div></div></div>[[Categoria:Artigos com foco regional]]</includeonly><noinclude>\nEquivalente à `{{Globalizar}}` / `{{Globalize}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Globalizar|região=Brasil e Portugal|data=Novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data",
      "região",
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-traduzir",
    "name": "Traduzir",
    "description": "Indica que o artigo pode ser expandido traduzindo conteúdo de outro idioma",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-blue-200 dark:border-blue-800 border-l-[6px] border-l-[#3366cc] bg-blue-50/75 dark:bg-blue-950/30 text-xs text-blue-950 dark:text-blue-200 flex items-start gap-3 shadow-2xs\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">🌐</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Este artigo pode ser expandido mediante tradução{{#if:{{{idioma|{{{1|}}}}}}| do '''{{{idioma|{{{1}}}}}}'''|}}.</div><div class=\"mt-0.5 leading-relaxed\">{{#if:{{{artigo|{{{2|}}}}}}|Artigo de referência sugerido: '''{{{artigo|{{{2}}}}}}'''. |}}Ao traduzir trechos, lembre-se de importar também as referências verificáveis e atribuir o idioma de origem no resumo da edição{{#if:{{{data|}}}| ({{{data}}})|}}.</div></div></div>[[Categoria:Artigos para traduzir]]</includeonly><noinclude>\nSugere a expansão de um artigo por tradução de outra edição linguística.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Traduzir|idioma=inglês|artigo=MediaWiki|data=Novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "idioma",
      "1",
      "artigo",
      "2",
      "data"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-revisao-de-traducao",
    "name": "Revisão de tradução",
    "description": "Sinaliza tradução automática ou literal que precisa de revisão idiomática em português",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-amber-300 dark:border-amber-800 border-l-[6px] border-l-amber-500 bg-amber-50/80 dark:bg-amber-950/30 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-3 shadow-2xs\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">📝</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Este artigo necessita de revisão de tradução{{#if:{{{data|}}}| <span class=\"font-normal text-[11px] opacity-80\">({{{data}}})</span>|}}.</div><div class=\"mt-0.5 leading-relaxed\">O texto aparenta ter sido traduzido literalmente{{#if:{{{idioma|{{{1|}}}}}}| a partir do '''{{{idioma|{{{1}}}}}}'''|}} e requer ajustes gramaticais e terminológicos para o português natural.</div></div></div>[[Categoria:Artigos com tradução por revisar]]</includeonly><noinclude>\nBanner para artigos recém-traduzidos que ainda contêm expressões literais ou erros de concordância.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Revisão_de_tradução|idioma=inglês|data=Novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data",
      "idioma",
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-publicidade",
    "name": "Publicidade",
    "description": "Alerta que o texto possui tom promocional, panfletário ou publicitário incompatível com uma enciclopédia",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-orange-300 dark:border-orange-800 border-l-[6px] border-l-orange-600 bg-orange-50/85 dark:bg-orange-950/35 text-xs text-orange-950 dark:text-orange-200 flex items-start gap-3 shadow-2xs\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">📢</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Este artigo parece escrito em estilo publicitário{{#if:{{{data|{{{1|}}}}}}| <span class=\"font-normal text-[11px] opacity-80\">({{{data|{{{1}}}}}})</span>|}}.</div><div class=\"mt-0.5 leading-relaxed\">Por favor, ajude a reescrevê-lo em tom neutro, removendo adjetivos elogiosos sem fonte e declarações promocionais.</div></div></div>[[Categoria:Artigos com tom publicitário]]</includeonly><noinclude>\nEquivalente à `{{Publicidade}}` / `{{Advert}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Publicidade|data=Novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data",
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-orfao",
    "name": "Órfão",
    "description": "Indica que o artigo possui poucos ou nenhum link interno apontando para ele a partir de outras páginas",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-amber-300 dark:border-amber-800 border-l-[6px] border-l-amber-400 bg-amber-50/70 dark:bg-amber-950/25 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-3 shadow-2xs\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">🕸️</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Este artigo é órfão{{#if:{{{data|{{{1|}}}}}}| <span class=\"font-normal text-[11px] opacity-80\">(desde {{{data|{{{1}}}}}})</span>|}}.</div><div class=\"mt-0.5 leading-relaxed\">Poucos ou nenhum outro artigo da wiki possui ligação interna para esta página. Ajude criando links a partir de temas relacionados para melhorar a navegabilidade.</div></div></div>[[Categoria:Artigos órfãos]]</includeonly><noinclude>\nMarca artigos isolados da rede de links internos da enciclopédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Órfão|data=Novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data",
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-sem-categoria",
    "name": "Sem categoria",
    "description": "Sinaliza que a página ainda não foi classificada em nenhuma categoria enciclopédica",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-amber-300 dark:border-amber-800 border-l-[6px] border-l-amber-400 bg-amber-50/70 dark:bg-amber-950/25 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-3 shadow-2xs\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">🏷️</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Este artigo ainda não possui categorias{{#if:{{{data|{{{1|}}}}}}| <span class=\"font-normal text-[11px] opacity-80\">({{{data|{{{1}}}}}})</span>|}}.</div><div class=\"mt-0.5 leading-relaxed\">Ajude adicionando pelo menos uma categoria temática ao final do wikitexto no formato <code>[[Categoria:Nome]]</code>.</div></div></div>[[Categoria:Artigos sem categorias]]</includeonly><noinclude>\nEquivalente à `{{Sem categoria}}` / `{{Uncategorized}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Sem_categoria|data=Novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data",
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-protegido",
    "name": "Protegido",
    "description": "Exibe o cadeado clássico da Wikipédia informando que a página está protegida ou semi-protegida",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-slate-300 dark:border-slate-700 border-l-[6px] border-l-slate-500 bg-slate-100 dark:bg-slate-800/80 text-xs text-slate-900 dark:text-slate-200 flex items-start gap-3 shadow-2xs\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">{{#switch:{{{nível|semi}}}|total|locked=🔒|#default=🔐}}</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Página {{#switch:{{{nível|semi}}}|total|locked=totalmente protegida|burocrata=protegida para burocratas|#default=semi-protegida}} contra edições</div><div class=\"mt-0.5 leading-relaxed\">{{#if:{{{motivo|{{{1|}}}}}}|'''Motivo:''' {{{motivo|{{{1}}}}}}. |}}Sugestões de alteração podem ser propostas na aba '''Discussão'''.</div></div></div>[[Categoria:Páginas protegidas]]</includeonly><noinclude>\nInforma visualmente aos leitores e editores o nível de proteção da página.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Protegido|nível=semi|motivo=Página de alta visibilidade}}\n{{Protegido|nível=total|motivo=Política institucional oficial}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "nível",
      "motivo",
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-eliminacao-rapida",
    "name": "Eliminação rápida",
    "description": "Banner vermelho de Eliminação Rápida (ER) da Wikipédia indicando regra de exclusão imediata",
    "content": "<includeonly><div class=\"my-3 p-3.5 rounded border border-red-400 dark:border-red-800 border-l-[6px] border-l-red-600 bg-red-50/90 dark:bg-red-950/40 text-xs text-red-950 dark:text-red-200 flex items-start gap-3 shadow-2xs\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">🗑️</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Esta página foi marcada para Eliminação Rápida (ER)</div><div class=\"mt-0.5 leading-relaxed\">'''Regra / Justificativa:''' {{{regra|{{{1|Conteúdo de teste ou sem sentido enciclopédico}}}}}}{{#if:{{{proponente|}}}| — proposto por '''{{{proponente}}}'''|}}. Se você criou esta página e discorda, apresente argumentos na aba '''Discussão'''.</div></div></div>[[Categoria:Páginas para eliminação rápida]]</includeonly><noinclude>\nEquivalente à clássica predefinição `{{ER}}` da Wikipédia em Português.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Eliminação_rápida|regra=A1 - Página de teste sem conteúdo enciclopédico|proponente=Administrador}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "regra",
      "1",
      "proponente"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-paginas-para-eliminar",
    "name": "Páginas para eliminar",
    "description": "Banner de Páginas para Eliminar (PE) abrindo discussão comunitária sobre a permanência do artigo",
    "content": "<includeonly><div class=\"my-3 p-3.5 rounded border border-red-300 dark:border-red-800 border-l-[6px] border-l-red-500 bg-red-50/80 dark:bg-red-950/35 text-xs text-red-950 dark:text-red-200 flex items-start gap-3 shadow-2xs\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">🗳️</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Este artigo está em discussão para eliminação{{#if:{{{data|}}}| <span class=\"font-normal text-[11px] opacity-80\">(iniciada em {{{data}}})</span>|}}</div><div class=\"mt-0.5 leading-relaxed\">{{#if:{{{motivo|{{{1|}}}}}}|'''Justificativa:''' {{{motivo|{{{1}}}}}}. |}}A comunidade está avaliando se este conteúdo atende aos critérios de notoriedade. Participe na aba '''Discussão''' sem remover este aviso durante a votação.</div></div></div>[[Categoria:Páginas para eliminar]]</includeonly><noinclude>\nEquivalente à predefinição `{{PE}}` / `{{AfD}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Páginas_para_eliminar|motivo=Tema sem cobertura em fontes secundárias independentes|data=27/11/2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data",
      "motivo",
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-spoiler",
    "name": "Spoiler",
    "description": "Aviso clássico de revelação de enredo (spoilers) de filmes, livros, séries ou jogos",
    "content": "<includeonly><div class=\"my-3 p-2.5 rounded border border-slate-300 dark:border-slate-700 border-l-4 border-l-slate-600 bg-slate-50 dark:bg-slate-800/70 text-xs text-slate-800 dark:text-slate-200 flex items-center gap-2.5 shadow-2xs\"><span class=\"text-base leading-none shrink-0\">🎬</span><div>'''Aviso de enredo:''' As informações a seguir revelam detalhes importantes da trama{{#if:{{{obra|{{{1|}}}}}}| de ''{{{obra|{{{1}}}}}}''|}}.</div></div></includeonly><noinclude>\nAlerta os leitores antes de seções que descrevem o desfecho ou reviravoltas de uma obra de ficção.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Spoiler|obra=Nome da Obra}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "obra",
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-medico",
    "name": "Médico",
    "description": "Aviso padrão da Wikipédia para artigos sobre saúde, doenças, sintomas e medicamentos",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-teal-300 dark:border-teal-800 border-l-[6px] border-l-teal-600 bg-teal-50/80 dark:bg-teal-950/30 text-xs text-teal-950 dark:text-teal-200 flex items-start gap-3 shadow-2xs\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">⚕️</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Aviso Médico e de Saúde</div><div class=\"mt-0.5 leading-relaxed\">O conteúdo deste artigo tem finalidade exclusivamente informativa e enciclopédica, não substituindo diagnóstico, prescrição ou acompanhamento por profissional de saúde habilitado.</div></div></div></includeonly><noinclude>\nEquivalente ao tradicional aviso médico da Wikipédia para verbetes da área de saúde.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Médico}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-aviso-legal",
    "name": "Aviso legal",
    "description": "Aviso padrão da Wikipédia para artigos que tratam de leis, processos e temas jurídicos",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-slate-300 dark:border-slate-700 border-l-[6px] border-l-slate-700 bg-slate-50 dark:bg-slate-800/80 text-xs text-slate-900 dark:text-slate-200 flex items-start gap-3 shadow-2xs\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">📜</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Aviso Jurídico</div><div class=\"mt-0.5 leading-relaxed\">Este artigo possui caráter estritamente informativo e acadêmico. O {{SITENAME}} não presta consultoria jurídica nem garante a aplicabilidade das normas descritas a casos concretos sem assistência de advogado.</div></div></div></includeonly><noinclude>\nAviso utilizado em artigos sobre legislação, direitos e normas jurídicas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Aviso_legal}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-lang",
    "name": "Lang",
    "description": "Identifica termos e expressões em língua estrangeira com código ISO e itálico padronizado",
    "content": "<includeonly><span lang=\"{{{idioma|{{{1|en}}}}}}\" class=\"italic\" title=\"Termo em idioma: {{{idioma|{{{1|en}}}}}}\"><span class=\"not-italic text-[10px] font-mono text-gray-500 dark:text-gray-400 mr-0.5\">[{{{idioma|{{{1|en}}}}}}]</span>{{{texto|{{{2|texto}}}}}}</span></includeonly><noinclude>\nMarca palavras ou expressões estrangeiras com seu respectivo código de idioma ISO (ex: `en`, `fr`, `la`, `ja`).\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Lang|en|Open source}}\n{{Lang|idioma=la|texto=Cogito, ergo sum}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "idioma",
      "1",
      "texto",
      "2"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-pronuncia",
    "name": "Pronúncia",
    "description": "Exibe a transcrição fonética AFI/IPA padronizada no estilo da Wikipédia",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 text-xs text-gray-700 dark:text-gray-300\">{{#if:{{{idioma|}}}|<span>pronúncia em {{{idioma}}}:</span> |}}<span class=\"font-mono px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100\" title=\"Alfabeto Fonético Internacional (AFI)\">{{{afi|{{{1|/ˈwɪki/}}}}}}</span></span></includeonly><noinclude>\nExibe notação fonética no Alfabeto Fonético Internacional (AFI/IPA).\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Pronúncia|afi=/ˈwɪki/|idioma=inglês}}\n{{Pronúncia|/wi.kiˈpɛ.dʒɐ/}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "idioma",
      "afi",
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-etimologia",
    "name": "Etimologia",
    "description": "Formata a origem etimológica de um termo com idioma, étimo original, transliteração e significado",
    "content": "<includeonly><span class=\"text-gray-800 dark:text-gray-200\">(do {{{idioma|{{{1|grego antigo}}}}}} ''{{{termo|{{{2|termo}}}}}}''{{#if:{{{translit|{{{3|}}}}}}|, transl. ''{{{translit|{{{3}}}}}}''|}}{{#if:{{{significado|{{{4|}}}}}}|, «{{{significado|{{{4}}}}}}»|}})</span></includeonly><noinclude>\nPadroniza a apresentação da origem etimológica logo na introdução dos verbetes.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Etimologia|grego antigo|ἐγκύκλιος παιδεία|enkýklios paideía|instrução circular}}\n{{Etimologia|idioma=havaiano|termo=wiki wiki|significado=muito rápido}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "idioma",
      "1",
      "termo",
      "2",
      "translit",
      "3",
      "significado",
      "4"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-epigrafe",
    "name": "Epígrafe",
    "description": "Exibe uma epígrafe ou citação compacta alinhada à direita no início de artigos ou capítulos",
    "content": "<includeonly><div class=\"md:float-right md:ml-4 my-2 max-w-xs p-3 rounded border border-gray-200 dark:border-gray-700 bg-[#f8f9fa] dark:bg-gray-800/75 text-xs text-gray-800 dark:text-gray-200 shadow-2xs\"><div class=\"font-serif italic leading-relaxed text-right\">«{{{texto|{{{1|Epígrafe}}}}}}»</div>{{#if:{{{autor|{{{2|}}}}}}|<div class=\"mt-1.5 text-[11px] text-right text-gray-600 dark:text-gray-400\">— '''{{{autor|{{{2}}}}}}'''{{#if:{{{obra|{{{3|}}}}}}|, ''{{{obra|{{{3}}}}}}''|}}</div>|}}</div></includeonly><noinclude>\nEquivalente à `{{Epígrafe}}` / `{{Quote box}}` flutuante à direita da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Epígrafe|A simplicidade é o último grau de sofisticação.|Leonardo da Vinci}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "texto",
      "1",
      "autor",
      "2",
      "obra",
      "3"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-destaque",
    "name": "Destaque",
    "description": "Caixa de destaque tipográfico personalizável por cor (azul, verde, roxo, cinza)",
    "content": "<includeonly><div class=\"my-3 p-3.5 rounded border shadow-2xs text-xs {{#switch:{{{cor|azul}}}|verde=bg-emerald-50/75 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-950 dark:text-emerald-100|roxo=bg-purple-50/75 dark:bg-purple-950/30 border-purple-300 dark:border-purple-800 text-purple-950 dark:text-purple-100|cinza=bg-[#f8f9fa] dark:bg-gray-800/80 border-[#a2a9b1] dark:border-gray-700 text-gray-800 dark:text-gray-200|#default=bg-blue-50/75 dark:bg-blue-950/30 border-blue-300 dark:border-blue-800 text-blue-950 dark:text-blue-100}}\">{{#if:{{{título|}}}|<div class=\"font-serif font-bold text-sm mb-1\">{{{título}}}</div>|}}<div class=\"leading-relaxed\">{{{texto|{{{1|Conteúdo em destaque.}}}}}}</div></div></includeonly><noinclude>\nCria uma caixa emoldurada de destaque com opção de título e paleta de cor.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Destaque|cor=azul|título=Resumo Técnico|texto=Os dados são replicados em tempo real.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "cor",
      "título",
      "texto",
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-tecla",
    "name": "Tecla",
    "description": "Formata nomes de teclas e atalhos de teclado no visual clássico <kbd> da Wikipédia",
    "content": "<includeonly><kbd class=\"inline-block px-1.5 py-0.5 mx-0.5 text-[11px] font-mono font-semibold leading-none text-gray-800 dark:text-gray-100 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded shadow-[0_1px_0_rgba(0,0,0,0.2)]\">{{{1|Enter}}}</kbd>{{#if:{{{2|}}}|+<kbd class=\"inline-block px-1.5 py-0.5 mx-0.5 text-[11px] font-mono font-semibold leading-none text-gray-800 dark:text-gray-100 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded shadow-[0_1px_0_rgba(0,0,0,0.2)]\">{{{2}}}</kbd>|}}{{#if:{{{3|}}}|+<kbd class=\"inline-block px-1.5 py-0.5 mx-0.5 text-[11px] font-mono font-semibold leading-none text-gray-800 dark:text-gray-100 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded shadow-[0_1px_0_rgba(0,0,0,0.2)]\">{{{3}}}</kbd>|}}</includeonly><noinclude>\nEquivalente à `{{Tecla}}` / `{{Key press}}` da Wikipédia, aceitando de 1 a 3 teclas combinadas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nPressione {{Tecla|Ctrl|Shift|P}} ou {{Tecla|Enter}}.\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "2",
      "3"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-codigo",
    "name": "Código",
    "description": "Formata comandos, identificadores ou trechos curtos de código inline no estilo MediaWiki",
    "content": "<includeonly><code class=\"px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-pink-700 dark:text-pink-300 font-mono text-xs\">{{{1|código}}}</code></includeonly><noinclude>\nEquivalente à `{{Código}}` / `{{Code}}` da Wikipédia para comandos e trechos de sintaxe inline.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nUse o comando {{Código|npm run build}} para compilar.\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-cor",
    "name": "Cor",
    "description": "Exibe um quadrado de amostra visual de cor acompanhado do rótulo ou código hexadecimal",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1.5 text-xs align-middle\"><span class=\"inline-block w-3.5 h-3.5 rounded-xs border border-gray-400 dark:border-gray-500 shrink-0\" style=\"background-color: {{{1|#3366cc}}};\" title=\"{{{1|#3366cc}}}\"></span><span class=\"font-medium\">{{{2|{{{1|#3366cc}}}}}}</span></span></includeonly><noinclude>\nEquivalente à `{{Cor}}` / `{{Color sample}}` usada em artigos sobre bandeiras, design, heráldica e artes visuais.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Cor|#3366cc|Azul MediaWiki}} • {{Cor|#009c3b|Verde Bandeira}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-idade",
    "name": "Idade",
    "description": "Calcula dinamicamente a idade ou diferença de anos usando ParserFunctions ({{#expr:...}})",
    "content": "<includeonly><span class=\"font-medium\" title=\"Calculado automaticamente com base no ano atual ({{CURRENTYEAR}})\">{{#expr: {{{ano_atual|{{{2|{{CURRENTYEAR}}}}}}}} - {{{ano_nascimento|{{{1|2000}}}}}} }} anos</span></includeonly><noinclude>\nCalcula automaticamente a idade (ou tempo decorrido) subtraindo o ano inicial do ano atual (`{{CURRENTYEAR}}`) ou de um ano final informado.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* Nascido em 1995 ({{Idade|1995}})\n* Duração entre 1989 e 2026: {{Idade|ano_nascimento=1989|ano_atual=2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "ano_atual",
      "2",
      "ano_nascimento",
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-lista-horizontal",
    "name": "Lista horizontal",
    "description": "Exibe itens alinhados horizontalmente com separadores (estilo hlist clássico da Wikipédia)",
    "content": "<includeonly><span class=\"inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs\"><span>{{{1|Item 1}}}</span>{{#if:{{{2|}}}|<span class=\"text-gray-400 select-none\">•</span><span>{{{2}}}</span>|}}{{#if:{{{3|}}}|<span class=\"text-gray-400 select-none\">•</span><span>{{{3}}}</span>|}}{{#if:{{{4|}}}|<span class=\"text-gray-400 select-none\">•</span><span>{{{4}}}</span>|}}{{#if:{{{5|}}}|<span class=\"text-gray-400 select-none\">•</span><span>{{{5}}}</span>|}}{{#if:{{{6|}}}|<span class=\"text-gray-400 select-none\">•</span><span>{{{6}}}</span>|}}</span></includeonly><noinclude>\nEquivalente à `{{Hlist}}` / `{{Lista horizontal}}` da Wikipédia, ideal dentro de Navboxes e Infoboxes.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Lista_horizontal|[[Página_principal|Início]]|[[Ajuda:Wikitexto|Wikitexto]]|[[Ajuda:Predefinições|Predefinições]]}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "2",
      "3",
      "4",
      "5",
      "6"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-ocultar",
    "name": "Ocultar",
    "description": "Caixa colapsável expansível ao clicar (equivalente a {{Collapse}} / {{Ocultar}} da Wikipédia)",
    "content": "<includeonly><div class=\"my-3 rounded border border-[#a2a9b1] dark:border-gray-700 bg-[#f8f9fa] dark:bg-gray-800/80 text-xs overflow-hidden shadow-2xs\"><details class=\"group\"><summary class=\"px-3 py-2 font-semibold text-gray-900 dark:text-gray-100 bg-[#eaecf0] dark:bg-gray-800 cursor-pointer select-none flex items-center justify-between list-none\"><span>{{{título|{{{1|Clique para expandir ou ocultar}}}}}</span><span class=\"text-[11px] font-normal text-[#0645ad] dark:text-[#6ba4ff]\">[mostrar/ocultar]</span></summary><div class=\"p-3 bg-white dark:bg-gray-900/60 text-gray-800 dark:text-gray-200 border-t border-[#a2a9b1] dark:border-gray-700 leading-relaxed\">{{{conteúdo|{{{conteudo|{{{2|Conteúdo recolhido.}}}}}}}}}</div></details></div></includeonly><noinclude>\nPermite recolher listas extensas, transcrições ou dados técnicos dentro de um bloco expansível nativo.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Ocultar|título=Lista completa de versões|conteúdo=Versão 1.0, Versão 1.1 e Versão 2.0.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "título",
      "1",
      "conteúdo",
      "conteudo",
      "2"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-limpar",
    "name": "Limpar",
    "description": "Interrompe a flutuação lateral de imagens e Infoboxes (equivalente a {{-}} e {{Clear}} da Wikipédia)",
    "content": "<includeonly><div class=\"clear-both h-0 overflow-hidden\" aria-hidden=\"true\"></div></includeonly><noinclude>\nEquivalente às famosas predefinições `{{Clear}}` e `{{-}}` da Wikipédia. Impede que o texto ou seções seguintes invadam o espaço ao lado de uma Infobox ou imagem flutuante.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Limpar}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-navbox",
    "name": "Navbox",
    "description": "Caixa de navegação temática horizontal clássica colocada ao rodapé dos artigos da Wikipédia",
    "content": "<includeonly><div class=\"my-5 rounded border border-[#a2a9b1] dark:border-gray-700 bg-[#fdfdfd] dark:bg-gray-900 overflow-hidden text-xs shadow-2xs\"><div class=\"px-3 py-1.5 bg-[#ccccff] dark:bg-indigo-950/80 text-gray-900 dark:text-indigo-100 font-bold text-center border-b border-[#a2a9b1] dark:border-gray-700\">{{{título|{{{titulo|Navegação Temática}}}}}}</div><div class=\"divide-y divide-gray-200 dark:divide-gray-800\">{{#if:{{{lista1|{{{1|}}}}}}|<div class=\"grid grid-cols-1 sm:grid-cols-4\"><div class=\"px-3 py-1.5 bg-[#ddddff] dark:bg-indigo-950/40 font-semibold text-gray-800 dark:text-indigo-200 sm:text-right border-b sm:border-b-0 sm:border-r border-gray-200 dark:border-gray-800\">{{{grupo1|Tópicos}}}</div><div class=\"sm:col-span-3 px-3 py-1.5 text-gray-800 dark:text-gray-200\">{{{lista1|{{{1}}}}}}</div></div>|}}{{#if:{{{lista2|}}}|<div class=\"grid grid-cols-1 sm:grid-cols-4\"><div class=\"px-3 py-1.5 bg-[#ddddff] dark:bg-indigo-950/40 font-semibold text-gray-800 dark:text-indigo-200 sm:text-right border-b sm:border-b-0 sm:border-r border-gray-200 dark:border-gray-800\">{{{grupo2|Relacionados}}}</div><div class=\"sm:col-span-3 px-3 py-1.5 text-gray-800 dark:text-gray-200\">{{{lista2}}}</div></div>|}}{{#if:{{{lista3|}}}|<div class=\"grid grid-cols-1 sm:grid-cols-4\"><div class=\"px-3 py-1.5 bg-[#ddddff] dark:bg-indigo-950/40 font-semibold text-gray-800 dark:text-indigo-200 sm:text-right border-b sm:border-b-0 sm:border-r border-gray-200 dark:border-gray-800\">{{{grupo3|Documentação}}}</div><div class=\"sm:col-span-3 px-3 py-1.5 text-gray-800 dark:text-gray-200\">{{{lista3}}}</div></div>|}}</div>{{#if:{{{rodapé|}}}|<div class=\"px-3 py-1 bg-[#ddddff]/70 dark:bg-indigo-950/50 text-center text-[11px] text-gray-700 dark:text-indigo-200 border-t border-gray-200 dark:border-gray-800\">{{{rodapé}}}</div>|}}</div></includeonly><noinclude>\nA '''Predefinição:Navbox''' cria caixas de navegação agrupadas ao final dos artigos para conectar verbetes de uma mesma série ou tema.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Navbox\n| título = Ecossistema WikiWazzimaGiygg\n| grupo1 = Páginas Base\n| lista1 = [[Página_principal]] • [[Arquitetura_WikiWazzimaGiygg]] • [[Manual:LocalSettings.ts]]\n| grupo2 = Guias\n| lista2 = [[Ajuda:Wikitexto]] • [[Ajuda:Predefinições]] • [[Ajuda:Infobox]]\n| rodapé = [[Especial:Todas_as_páginas|Explorar índice completo]]\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de navegação]]\n</noinclude>",
    "parameters": [
      "título",
      "titulo",
      "lista1",
      "1",
      "grupo1",
      "lista2",
      "grupo2",
      "lista3",
      "grupo3",
      "rodapé"
    ],
    "category": "Navegação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-sucessao",
    "name": "Sucessão",
    "description": "Caixa de sucessão cronológica (Antecessor / Cargo e Período / Sucessor) muito usada em biografias",
    "content": "<includeonly><div class=\"my-4 rounded border border-[#a2a9b1] dark:border-gray-700 bg-[#f8f9fa] dark:bg-gray-900 overflow-hidden text-xs text-center shadow-2xs\"><div class=\"grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-gray-300 dark:divide-gray-700\"><div class=\"p-2.5 flex flex-col justify-center\"><span class=\"text-[10px] uppercase tracking-wider text-gray-500 dark:text-gray-400\">Precedido por</span><span class=\"font-semibold text-gray-900 dark:text-gray-100 mt-0.5\">{{{antes|—}}}</span></div><div class=\"p-2.5 bg-[#eaecf0] dark:bg-gray-800 flex flex-col justify-center\"><span class=\"font-bold text-gray-900 dark:text-gray-100\">{{{título|{{{titulo|Cargo ou Título}}}}}}</span>{{#if:{{{período|}}}|<span class=\"text-[11px] text-gray-600 dark:text-gray-400 mt-0.5\">{{{período}}}</span>|}}</div><div class=\"p-2.5 flex flex-col justify-center\"><span class=\"text-[10px] uppercase tracking-wider text-gray-500 dark:text-gray-400\">Sucedido por</span><span class=\"font-semibold text-gray-900 dark:text-gray-100 mt-0.5\">{{{depois|—}}}</span></div></div></div></includeonly><noinclude>\nCaixa clássica de linha sucessória para cargos públicos, prêmios, lideranças e versões históricas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Sucessão\n| título = Presidência da Entidade\n| antes = Antecessor Exemplo\n| período = 2022–2026\n| depois = Sucessor Exemplo\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de navegação]]\n</noinclude>",
    "parameters": [
      "antes",
      "título",
      "titulo",
      "período",
      "depois"
    ],
    "category": "Navegação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-projetos-irmaos",
    "name": "Projetos irmãos",
    "description": "Caixa lateral exibindo links para recursos e projetos irmãos relacionados ao artigo",
    "content": "<includeonly><div class=\"md:float-right md:ml-4 my-3 w-full md:w-64 rounded border border-[#a2a9b1] dark:border-gray-700 bg-[#f8f9fa] dark:bg-gray-800/90 p-2.5 text-xs shadow-2xs\"><div class=\"font-bold text-center text-gray-900 dark:text-gray-100 pb-1.5 mb-1.5 border-b border-gray-200 dark:border-gray-700\">📚 Projetos e Acervos Relacionados</div><div class=\"space-y-1 text-[11px] text-gray-700 dark:text-gray-300\">{{#if:{{{commons|}}}|<div>🖼️ '''Multimídia:''' {{{commons}}}</div>|}}{{#if:{{{wikisource|}}}|<div>📜 '''Documentos:''' {{{wikisource}}}</div>|}}{{#if:{{{wikiquote|}}}|<div>💬 '''Citações:''' {{{wikiquote}}}</div>|}}{{#if:{{{wiktionary|}}}|<div>📖 '''Dicionário:''' {{{wiktionary}}}</div>|}}{{#if:{{{wikibooks|}}}|<div>📘 '''Manuais:''' {{{wikibooks}}}</div>|}}{{#if:{{{repositório|}}}|<div>💻 '''Código-fonte:''' {{{repositório}}}</div>|}}</div></div></includeonly><noinclude>\nCaixa lateral inspirada na predefinição `{{Correlações}}` / `{{Sister project links}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Projetos_irmãos\n| commons = Galeria de Imagens\n| wikisource = Textos Originais\n| wikibooks = [[Ajuda:Wikitexto|Manual Wikitexto]]\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de navegação]]\n</noinclude>",
    "parameters": [
      "commons",
      "wikisource",
      "wikiquote",
      "wiktionary",
      "wikibooks",
      "repositório"
    ],
    "category": "Navegação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-controle-de-autoridade",
    "name": "Controle de autoridade",
    "description": "Barra clássica de identificadores bibliográficos internacionais (VIAF, LCCN, GND, ORCID, ISBN, BNF)",
    "content": "<includeonly><div class=\"my-4 p-2.5 rounded border border-[#a2a9b1] dark:border-gray-700 bg-[#f8f9fa] dark:bg-gray-800/80 text-[11px] text-gray-800 dark:text-gray-200 flex flex-wrap items-center gap-x-3 gap-y-1 shadow-2xs\"><span class=\"font-bold text-gray-900 dark:text-gray-100 px-2 py-0.5 rounded bg-[#eaecf0] dark:bg-gray-700\">Controle de autoridade</span>{{#if:{{{VIAF|}}}|<span>'''VIAF:''' <code>{{{VIAF}}}</code></span>|}}{{#if:{{{LCCN|}}}|<span>'''LCCN:''' <code>{{{LCCN}}}</code></span>|}}{{#if:{{{GND|}}}|<span>'''GND:''' <code>{{{GND}}}</code></span>|}}{{#if:{{{ORCID|}}}|<span>'''ORCID:''' <code>{{{ORCID}}}</code></span>|}}{{#if:{{{BNF|}}}|<span>'''BNF:''' <code>{{{BNF}}}</code></span>|}}{{#if:{{{ISBN|}}}|<span>'''ISBN:''' <code>{{{ISBN}}}</code></span>|}}</div>[[Categoria:Artigos com controle de autoridade]]</includeonly><noinclude>\nExibe identificadores de catalogação bibliotecária e acadêmica no rodapé dos artigos, igual à `{{Controle de autoridade}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Controle_de_autoridade|VIAF=123456789|ORCID=0000-0002-1825-0097|ISBN=978-85-00000-00-0}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de navegação]]\n</noinclude>",
    "parameters": [
      "VIAF",
      "LCCN",
      "GND",
      "ORCID",
      "BNF",
      "ISBN"
    ],
    "category": "Navegação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-artigo-destacado",
    "name": "Artigo destacado",
    "description": "Selo dourado de Artigo Destacado reconhecendo excelência editorial, imparcialidade e fontes completas",
    "content": "<includeonly><div class=\"my-3 p-2.5 rounded border border-amber-300 dark:border-amber-700 bg-amber-50/70 dark:bg-amber-950/30 text-xs text-amber-950 dark:text-amber-100 flex items-center gap-2.5 shadow-2xs\"><span class=\"text-lg leading-none text-amber-500 shrink-0\" aria-hidden=\"true\">★</span><div>'''Artigo destacado:''' Este verbete foi avaliado como um dos melhores conteúdos do {{SITENAME}}{{#if:{{{data|{{{1|}}}}}}| (eleito em {{{data|{{{1}}}}}})|}}, atendendo a altos padrões de rigor, clareza e verificabilidade.</div></div>[[Categoria:Artigos destacados]]</includeonly><noinclude>\nSelo equivalente à estrela dourada de `{{Artigo destacado}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Artigo_destacado|data=Novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "data",
      "1"
    ],
    "category": "Qualidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-artigo-bom",
    "name": "Artigo bom",
    "description": "Selo verde/azul de Artigo Bom reconhecendo qualidade editorial consistente",
    "content": "<includeonly><div class=\"my-3 p-2.5 rounded border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 text-xs text-emerald-950 dark:text-emerald-100 flex items-center gap-2.5 shadow-2xs\"><span class=\"text-base leading-none text-emerald-600 dark:text-emerald-400 font-bold shrink-0\" aria-hidden=\"true\">✚</span><div>'''Artigo bom:''' Este artigo cumpre os critérios de qualidade editorial, imparcialidade e cobertura bibliográfica do {{SITENAME}}{{#if:{{{data|{{{1|}}}}}}| ({{{data|{{{1}}}}}})|}}.</div></div>[[Categoria:Artigos bons]]</includeonly><noinclude>\nSelo equivalente à predefinição `{{Artigo bom}}` (`Good article`) da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Artigo_bom|data=Novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "data",
      "1"
    ],
    "category": "Qualidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-coordenadas",
    "name": "Coordenadas",
    "description": "Exibe coordenadas geográficas formatadas com ligação direta para visualização em mapa",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 text-xs text-sky-900 dark:text-sky-200\"><span>📍</span><span>{{#if:{{{local|}}}|'''{{{local}}}''': |}}{{#if:{{{lat|}}}|[https://www.openstreetmap.org/?mlat={{{lat}}}&mlon={{{lon|0}}}&zoom=12 {{{coordenadas|{{{1|{{{lat}}}, {{{lon|0}}}}}}}}}]|{{{coordenadas|{{{1|23° 33′ S, 46° 38′ O}}}}}}}}{{#if:{{{escala|}}}| ({{{escala}}})|}}</span></span></includeonly><noinclude>\nEquivalente à `{{Coord}}` / `{{Coordenadas}}` da Wikipédia, muito utilizada em artigos de cidades, monumentos, rios e países.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Coordenadas|coordenadas=23° 33′ S, 46° 38′ O|local=São Paulo|lat=-23.5505|lon=-46.6333}}\n{{Coordenadas|15° 47′ S, 47° 52′ O}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "local",
      "lat",
      "lon",
      "coordenadas",
      "1",
      "escala"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-boas-vindas",
    "name": "Boas-vindas",
    "description": "Mensagem clássica de boas-vindas para inserir em páginas de discussão de novos colaboradores",
    "content": "<includeonly><div class=\"my-3 p-4 rounded border border-blue-300 dark:border-blue-800 bg-blue-50/80 dark:bg-blue-950/35 text-xs text-blue-950 dark:text-blue-100 space-y-2 shadow-2xs\"><div class=\"font-serif font-bold text-base text-[#0645ad] dark:text-[#6ba4ff]\">👋 Seja bem-vindo(a) ao {{SITENAME}}{{#if:{{{usuário|{{{1|}}}}}}|, {{{usuário|{{{1}}}}}}|}}!</div><p class=\"leading-relaxed\">Agradecemos seu interesse em colaborar com a enciclopédia livre. Aqui estão alguns guias rápidos para começar:</p><ul class=\"list-disc pl-5 space-y-0.5\"><li>'''[[Ajuda:Wikitexto]]''' — Aprenda a formatar textos, tabelas, citações e imagens.</li><li>'''[[Ajuda:Predefinições]]''' — Conheça modelos e caixas reutilizáveis prontas.</li><li>'''[[Wiki:Código_Universal_de_Conduta]]''' — Regras de convivência respeitosa na comunidade.</li><li>'''[[Especial:Aplicativo]]''' — Ative alertas push de alterações nas páginas que você vigiar.</li></ul>{{#if:{{{mentor|}}}|<div class=\"text-[11px] text-gray-600 dark:text-gray-300\">Mensagem enviada por '''{{{mentor}}}'''.</div>|}}</div></includeonly><noinclude>\nPredefinição tradicional de recepção usada por editores experientes em páginas de discussão de novatos.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Boas-vindas|usuário=NovoEditor|mentor=Equipe Editorial}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "usuário",
      "1",
      "mentor"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-concordo",
    "name": "Concordo",
    "description": "Selo verde \"Concordo\" para votações, consensos e páginas de discussão da Wikipédia",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 font-bold text-[11px]\">✓ Concordo</span>{{#if:{{{observação|{{{1|}}}}}}| — {{{observação|{{{1}}}}}}|}}</includeonly><noinclude>\nSelo clássico utilizado em votações comunitárias e discussões de consenso.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{Concordo|Proposta clara e bem fundamentada.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "observação",
      "1"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-discordo",
    "name": "Discordo",
    "description": "Selo vermelho \"Discordo\" para votações, consensos e páginas de discussão da Wikipédia",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300 border border-red-300 dark:border-red-800 font-bold text-[11px]\">✗ Discordo</span>{{#if:{{{observação|{{{1|}}}}}}| — {{{observação|{{{1}}}}}}|}}</includeonly><noinclude>\nSelo clássico utilizado para registrar voto contrário em deliberações comunitárias.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{Discordo|Faltam fontes independentes que comprovem a notoriedade.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "observação",
      "1"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-comentario",
    "name": "Comentário",
    "description": "Selo azul \"Comentário\" para intervenções informativas em debates e votações",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-300 dark:border-blue-800 font-bold text-[11px]\">💬 Comentário</span>{{#if:{{{texto|{{{1|}}}}}}| — {{{texto|{{{1}}}}}}|}}</includeonly><noinclude>\nDestaca uma observação neutra em meio a uma seção de discussão ou votação.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{Comentário|Verifiquei o histórico e o trecho já foi corrigido.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "texto",
      "1"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-feito",
    "name": "Feito",
    "description": "Selo verde \"Feito\" indicando conclusão de pedido administrativo ou tarefa editorial",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 font-bold text-[11px]\">✔ Feito</span>{{#if:{{{detalhe|{{{1|}}}}}}| — {{{detalhe|{{{1}}}}}}|}}</includeonly><noinclude>\nEquivalente à `{{Feito}}` / `{{Done}}` usada por administradores e editores ao responder pedidos.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Feito|Links quebrados substituídos e referências atualizadas.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "detalhe",
      "1"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-em-andamento",
    "name": "Em andamento",
    "description": "Selo azul/âmbar \"Em andamento\" indicando tarefa ou análise técnica em execução",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded bg-sky-100 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 border border-sky-300 dark:border-sky-800 font-bold text-[11px]\">⏳ Em andamento</span>{{#if:{{{detalhe|{{{1|}}}}}}| — {{{detalhe|{{{1}}}}}}|}}</includeonly><noinclude>\nIndica que uma solicitação ou revisão está sendo tratada no momento.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Em_andamento|Revisando a tabela comparativa da seção 3.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "detalhe",
      "1"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-versao-estavel",
    "name": "Versão estável",
    "description": "Exibe a versão estável de um software com data de lançamento e notas de release",
    "content": "<includeonly><span class=\"inline-flex flex-wrap items-center gap-1.5 text-xs\"><span class=\"px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 font-mono font-semibold\">{{{versão|{{{1|1.0.0}}}}}}</span>{{#if:{{{software|}}}|<span>({{{software}}})</span>|}}{{#if:{{{data|{{{2|}}}}}}|<span class=\"text-gray-600 dark:text-gray-400\">— lançada em {{{data|{{{2}}}}}}</span>|}}{{#if:{{{notas|}}}|<span class=\"text-gray-600 dark:text-gray-400\">([[{{{notas}}}|notas de lançamento]])</span>|}}</span></includeonly><noinclude>\nMuito usada em artigos sobre softwares, sistemas operacionais e linguagens de programação.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Versão_estável|software=WikiWazzimaGiygg|versão={{VERSÃO}}|data=Novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "versão",
      "1",
      "software",
      "data",
      "2",
      "notas"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-traduzido-de",
    "name": "Traduzido de",
    "description": "Registra a atribuição de tradução de outro idioma conforme exigido pela licença CC BY-SA 4.0",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-blue-200 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/25 text-xs text-blue-950 dark:text-blue-200 flex items-start gap-2.5 shadow-2xs\"><span class=\"text-base leading-none shrink-0 mt-0.5\">🔄</span><div>Este artigo foi total ou parcialmente traduzido do verbete '''{{{artigo|{{{2|Artigo Original}}}}}}''' na edição em '''{{{idioma|{{{1|inglês}}}}}}'''{{#if:{{{versão|}}}| (revisão <code>{{{versão}}}</code>)|}}, preservando a atribuição de autoria sob CC BY-SA 4.0.</div></div>[[Categoria:Artigos traduzidos]]</includeonly><noinclude>\nPredefinição clássica colocada em páginas de discussão para documentar traduções entre wikis.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Traduzido_de|idioma=inglês|artigo=MediaWiki|versão=2026-11-27}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "artigo",
      "2",
      "idioma",
      "1",
      "versão"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-arquivo-de-discussao",
    "name": "Arquivo de discussão",
    "description": "Sinaliza que a página contém tópicos antigos arquivados apenas para consulta histórica",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-[#a2a9b1] dark:border-gray-700 border-l-4 border-l-slate-500 bg-[#f8f9fa] dark:bg-gray-800/80 text-xs text-gray-800 dark:text-gray-200 flex items-start gap-2.5 shadow-2xs\"><span class=\"text-base leading-none shrink-0 mt-0.5\">🗄️</span><div>'''Arquivo de Discussão{{#if:{{{número|{{{1|}}}}}}| nº {{{número|{{{1}}}}}}|}}:''' Esta página preserva discussões encerradas{{#if:{{{período|}}}| referentes ao período '''{{{período}}}'''|}}. Por favor, não edite tópicos arquivados; abra uma nova seção na página de discussão principal.</div></div>[[Categoria:Arquivos de discussão]]</includeonly><noinclude>\nIndica que uma página contém histórico arquivado de debates anteriores.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Arquivo_de_discussão|número=1|período=2025–2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "número",
      "1",
      "período"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-wikificar",
    "name": "Wikificar",
    "description": "Sinaliza que o artigo precisa ser formatado no padrão wikitexto (ligações internas, negrito, seções)",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-amber-300 dark:border-amber-800 border-l-[6px] border-l-amber-400 bg-amber-50/75 dark:bg-amber-950/25 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-3 shadow-2xs\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">🧩</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Este artigo precisa ser wikificado{{#if:{{{data|{{{1|}}}}}}| <span class=\"font-normal text-[11px] opacity-80\">(desde {{{data|{{{1}}}}}})</span>|}}.</div><div class=\"mt-0.5 leading-relaxed\">Ajude adicionando ligações internas para outros artigos, cabeçalhos de seção (<code>== Título ==</code>), categorias e um parágrafo introdutório claro seguindo o [[Ajuda:Wikitexto|guia de wikitexto]].</div></div></div>[[Categoria:Artigos que precisam ser wikificados]]</includeonly><noinclude>\nUma das predefinições de manutenção mais tradicionais da Wikipédia em Português.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Wikificar|data=Novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data",
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-formatar-referencias",
    "name": "Formatar referências",
    "description": "Indica que as referências do artigo estão apenas como URLs soltas e precisam ser formatadas",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-amber-300 dark:border-amber-800 border-l-[6px] border-l-amber-500 bg-amber-50/75 dark:bg-amber-950/30 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-3 shadow-2xs\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">📑</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">As referências deste artigo necessitam de formatação{{#if:{{{data|{{{1|}}}}}}| <span class=\"font-normal text-[11px] opacity-80\">(desde {{{data|{{{1}}}}}})</span>|}}.</div><div class=\"mt-0.5 leading-relaxed\">Substitua ligações nuas por predefinições bibliográficas completas como {{Código|&#123;&#123;Citar web&#125;&#125;}} ou {{Código|&#123;&#123;Citar livro&#125;&#125;}} dentro de notas <code>&lt;ref&gt;...&lt;/ref&gt;</code>.</div></div></div>[[Categoria:Artigos com referências por formatar]]</includeonly><noinclude>\nSolicita a conversão de URLs simples em citações bibliográficas padronizadas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Formatar_referências|data=Novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data",
      "1"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-expandir",
    "name": "Expandir",
    "description": "Banner indicando que uma seção específica ainda está incompleta e pode ser expandida",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-sky-300 dark:border-sky-800 border-l-[6px] border-l-sky-500 bg-sky-50/75 dark:bg-sky-950/25 text-xs text-sky-950 dark:text-sky-200 flex items-start gap-3 shadow-2xs\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">➕</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">{{#if:{{{seção|{{{1|}}}}}}|A seção \"{{{seção|{{{1}}}}}}\"|Esta seção}} pode ser expandida{{#if:{{{data|}}}| <span class=\"font-normal text-[11px] opacity-80\">({{{data}}})</span>|}}.</div><div class=\"mt-0.5 leading-relaxed\">Você pode colaborar acrescentando informações relevantes e referências fiáveis.</div></div></div>[[Categoria:Seções para expandir]]</includeonly><noinclude>\nEquivalente à `{{Expandir seção}}` / `{{Expand section}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Expandir|seção=História Recente|data=Novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "seção",
      "1",
      "data"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-falta-de-notoriedade",
    "name": "Falta de notoriedade",
    "description": "Sinaliza que a relevância enciclopédica (notoriedade) do assunto ainda não foi comprovada por fontes",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-orange-300 dark:border-orange-800 border-l-[6px] border-l-orange-600 bg-orange-50/85 dark:bg-orange-950/35 text-xs text-orange-950 dark:text-orange-200 flex items-start gap-3 shadow-2xs\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">🔎</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">A notoriedade enciclopédica deste tema não está claramente demonstrada{{#if:{{{data|{{{1|}}}}}}| <span class=\"font-normal text-[11px] opacity-80\">({{{data|{{{1}}}}}})</span>|}}.</div><div class=\"mt-0.5 leading-relaxed\">Adicione cobertura significativa proveniente de fontes secundárias independentes e fiáveis; caso contrário, o artigo poderá ser proposto para eliminação ou fusão.</div></div></div>[[Categoria:Artigos com notoriedade questionada]]</includeonly><noinclude>\nEquivalente à `{{Notoriedade}}` / `{{Notability}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Falta_de_notoriedade|data=Novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data",
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-conflito-de-interesses",
    "name": "Conflito de interesses",
    "description": "Alerta que um contribuidor com vínculo pessoal ou institucional pode ter editado o artigo (COI)",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-orange-300 dark:border-orange-800 border-l-[6px] border-l-orange-500 bg-orange-50/80 dark:bg-orange-950/30 text-xs text-orange-950 dark:text-orange-200 flex items-start gap-3 shadow-2xs\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">🤝</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Possível conflito de interesses{{#if:{{{data|{{{1|}}}}}}| <span class=\"font-normal text-[11px] opacity-80\">({{{data|{{{1}}}}}})</span>|}}</div><div class=\"mt-0.5 leading-relaxed\">Um dos principais contribuidores deste artigo pode possuir vínculo próximo com o tema abordado. Revise o texto para assegurar neutralidade e fontes independentes.</div></div></div>[[Categoria:Artigos com possível conflito de interesses]]</includeonly><noinclude>\nEquivalente à `{{COI}}` / `{{Conflito de interesses}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Conflito_de_interesses|data=Novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data",
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-direitos-autorais",
    "name": "Direitos autorais",
    "description": "Banner vermelho de suspeita de violação de direitos autorais (VDA / copyvio)",
    "content": "<includeonly><div class=\"my-3 p-3.5 rounded border border-red-400 dark:border-red-800 border-l-[6px] border-l-red-600 bg-red-50/90 dark:bg-red-950/40 text-xs text-red-950 dark:text-red-200 flex items-start gap-3 shadow-2xs\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">©️</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Suspeita de violação de direitos autorais (VDA)</div><div class=\"mt-0.5 leading-relaxed\">Trechos desta página aparentam ter sido copiados de fonte protegida{{#if:{{{fonte|{{{1|}}}}}}|: '''{{{fonte|{{{1}}}}}}'''|}}. Reescreva o conteúdo com suas próprias palavras sob licença CC BY-SA 4.0{{#if:{{{data|}}}| (marcado em {{{data}}})|}}.</div></div></div>[[Categoria:Suspeitas de violação de direitos autorais]]</includeonly><noinclude>\nEquivalente à `{{VDA}}` / `{{Copyright violation}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Direitos_autorais|fonte=https://exemplo.com/texto-original|data=Novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "fonte",
      "1",
      "data"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-sem-imagem",
    "name": "Sem imagem",
    "description": "Solicita fotografias, diagramas ou ilustrações livres para enriquecer o artigo",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-sky-200 dark:border-sky-800 border-l-4 border-l-sky-500 bg-sky-50/70 dark:bg-sky-950/25 text-xs text-sky-950 dark:text-sky-200 flex items-center gap-3 shadow-2xs\"><span class=\"text-lg leading-none shrink-0\">📷</span><div>Este artigo{{#if:{{{tema|{{{1|}}}}}}| sobre '''{{{tema|{{{1}}}}}}'''|}} beneficiar-se-ia de uma '''fotografia ou diagrama ilustrativo'''. Você pode enviar mídia compatível em [[Especial:Carregar_ficheiro]].</div></div>[[Categoria:Artigos sem imagens]]</includeonly><noinclude>\nEquivalente à `{{Sem imagem}}` / `{{Image requested}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Sem_imagem|tema=arquitetura de software}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "tema",
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-ver-desambiguacao",
    "name": "Ver desambiguação",
    "description": "Nota de topo apontando para a página de desambiguação de termos homônimos",
    "content": "<includeonly><div class=\"my-1.5 pl-4 text-xs italic text-gray-700 dark:text-gray-300\">↳ Para outros significados, veja [[{{{1|{{PAGENAME}}_(desambiguação)}}}]].</div></includeonly><noinclude>\nEquivalente à `{{Ver desambiguação}}` / `{{Other uses}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Ver_desambiguação|Python (desambiguação)}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de navegação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Navegação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-ping",
    "name": "Ping",
    "description": "Menciona outro colaborador em páginas de discussão com link para sua página de usuário (@Usuário)",
    "content": "<includeonly><span class=\"font-medium\">[[Usuário:{{{1|Usuário}}}|@{{{1|Usuário}}}]]</span>{{#if:{{{2|}}}|, <span class=\"font-medium\">[[Usuário:{{{2}}}|@{{{2}}}]]</span>|}}{{#if:{{{3|}}}|, <span class=\"font-medium\">[[Usuário:{{{3}}}|@{{{3}}}]]</span>|}}:</includeonly><noinclude>\nEquivalente à `{{Ping}}` / `{{Responder}}` usada nas discussões da Wikipédia para notificar ou citar até 3 editores.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Ping|Maria_Silva}} Concordo com a alteração sugerida!\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "1",
      "2",
      "3"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-resposta",
    "name": "Resposta",
    "description": "Formata resposta direta a um editor em páginas de discussão (\"↳ Em resposta a Usuário:\")",
    "content": "<includeonly><span class=\"text-xs text-gray-600 dark:text-gray-400 italic\">↳ Em resposta a [[Usuário:{{{1|Usuário}}}|{{{1|Usuário}}}]]:</span></includeonly><noinclude>\nIndica claramente a quem uma mensagem de discussão está respondendo em tópicos longos.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Resposta|João_Santos}} Atualizei a seção conforme combinado.\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-assinado",
    "name": "Assinado",
    "description": "Atribui autoria retroativa a comentários deixados sem assinatura em páginas de discussão",
    "content": "<includeonly><span class=\"text-xs text-gray-600 dark:text-gray-400\">— ''O comentário precedente foi deixado por'' [[Usuário:{{{1|Usuário}}}|{{{1|Usuário}}}]] ([[Discussão_Usuário:{{{1|Usuário}}}|discussão]]){{#if:{{{data|{{{2|}}}}}}| em {{{data|{{{2}}}}}}|}}, ''que não o assinou''.</span></includeonly><noinclude>\nEquivalente à `{{Não assinou}}` / `{{Unsigned}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Assinado|Colaborador_Exemplo|27 de novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "1",
      "data",
      "2"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-neutro",
    "name": "Neutro",
    "description": "Selo cinza \"Neutro\" para abstenções ou posições intermediárias em votações comunitárias",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 border border-gray-300 dark:border-gray-600 font-bold text-[11px]\">⚪ Neutro</span>{{#if:{{{observação|{{{1|}}}}}}| — {{{observação|{{{1}}}}}}|}}</includeonly><noinclude>\nRegistra posição neutra ou abstenção fundamentada em votações e consultas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{Neutro|Ambas as alternativas têm méritos equivalentes.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "observação",
      "1"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-nao-feito",
    "name": "Não feito",
    "description": "Selo vermelho \"Não feito\" para pedidos administrativos ou solicitações recusadas",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300 border border-red-300 dark:border-red-800 font-bold text-[11px]\">✘ Não feito</span>{{#if:{{{motivo|{{{1|}}}}}}| — {{{motivo|{{{1}}}}}}|}}</includeonly><noinclude>\nEquivalente à `{{Não feito}}` / `{{Not done}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Não_feito|Não há consenso na página de discussão para mover o título.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n</noinclude>",
    "parameters": [
      "motivo",
      "1"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-formula",
    "name": "Fórmula",
    "description": "Exibe equações matemáticas ou químicas centralizadas com numeração opcional à direita",
    "content": "<includeonly><div class=\"my-3 px-4 py-2.5 rounded border border-gray-200 dark:border-gray-700 bg-[#f8f9fa] dark:bg-gray-800/70 flex items-center justify-between gap-4\"><span class=\"flex-1 text-center font-serif text-base tracking-wide text-gray-900 dark:text-gray-100\">{{{1|E = mc²}}}</span>{{#if:{{{número|{{{2|}}}}}}|<span class=\"text-xs font-mono text-gray-500 dark:text-gray-400 shrink-0\">({{{número|{{{2}}}}}})</span>|}}</div></includeonly><noinclude>\nEquivalente à `{{Equação}}` / `{{Math}}` para destacar expressões matemáticas em artigos científicos.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Fórmula|E = mc²|número=1}}\n{{Fórmula|a² + b² = c²}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "número",
      "2"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-unidade",
    "name": "Unidade",
    "description": "Formata grandezas numéricas acompanhadas de unidade de medida sem quebra de linha",
    "content": "<includeonly><span class=\"whitespace-nowrap font-normal\">{{{1|100}}}&nbsp;{{{2|km}}}{{#if:{{{por|}}}|/{{{por}}}|}}</span></includeonly><noinclude>\nEquivalente à `{{Unidade}}` / `{{Val}}` da Wikipédia, evitando que o número e sua unidade se separem em quebras de linha.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nA distância é de {{Unidade|384 400|km}} e a velocidade chega a {{Unidade|299 792|km|por=s}}.\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "2",
      "por"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citar-tese",
    "name": "Citar tese",
    "description": "Formata citações acadêmicas de dissertações de mestrado e teses de doutorado",
    "content": "<includeonly><span class=\"mw-citation text-xs\">{{#if:{{{autor|}}}|{{{autor}}}. |}}{{#if:{{{url|}}}|''[{{{url}}} {{{título|{{{titulo|Título da tese}}}}}}]''|''{{{título|{{{titulo|Título da tese}}}}}}''}}{{#if:{{{ano|}}}| ({{{ano}}})|}}. {{{tipo|Tese de doutorado}}}{{#if:{{{instituição|}}}| — {{{instituição}}}|}}{{#if:{{{local|}}}|, {{{local}}}|}}.</span></includeonly><noinclude>\nEquivalente à `{{Citar tese}}` / `{{Cite thesis}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n<ref>{{Citar tese|autor=SOUZA, A.|título=Estruturas Hipertextuais Colaborativas|tipo=Dissertação de mestrado|instituição=USP|local=São Paulo|ano=2025}}</ref>\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "autor",
      "url",
      "título",
      "titulo",
      "ano",
      "tipo",
      "instituição",
      "local"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citar-enciclopedia",
    "name": "Citar enciclopédia",
    "description": "Formata citações de verbetes publicados em enciclopédias, dicionários ou obras de referência",
    "content": "<includeonly><span class=\"mw-citation text-xs\">{{#if:{{{autor|}}}|{{{autor}}}. |}}{{#if:{{{url|}}}|«[{{{url}}} {{{título|{{{verbete|Verbete}}}}}}]»|«{{{título|{{{verbete|Verbete}}}}}}»}}. In: ''{{{enciclopédia|Enciclopédia}}}''{{#if:{{{volume|}}}|, v. {{{volume}}}|}}{{#if:{{{editora|}}}|. {{{editora}}}|}}{{#if:{{{ano|}}}|, {{{ano}}}|}}{{#if:{{{páginas|}}}|. p. {{{páginas}}}|}}.</span></includeonly><noinclude>\nEquivalente à `{{Citar enciclopédia}}` / `{{Cite encyclopedia}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n<ref>{{Citar enciclopédia|título=Hipertexto|enciclopédia=Enciclopédia da Computação|editora=Ed. Acadêmica|ano=2025|páginas=210-214}}</ref>\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "autor",
      "url",
      "título",
      "verbete",
      "enciclopédia",
      "volume",
      "editora",
      "ano",
      "páginas"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-biografia",
    "name": "Info/Biografia",
    "description": "Caixa de informação padrão da Wikipédia para biografias de personalidades históricas ou contemporâneas",
    "content": "<includeonly>{{Infobox biografia\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{subtítulo|Biografia}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| nascimento = {{{nascimento|}}}\n| local_nascimento = {{{local_nascimento|}}}\n| falecimento = {{{falecimento|}}}\n| local_falecimento = {{{local_falecimento|}}}\n| nacionalidade = {{{nacionalidade|}}}\n| ocupação = {{{ocupação|}}}\n| cônjuge = {{{cônjuge|}}}\n| filhos = {{{filhos|}}}\n| prêmios = {{{prêmios|}}}\n| site = {{{site|}}}\n}}</includeonly><noinclude>\nCaixa lateral padronizada para artigos biográficos (equivalente à `{{Info/Biografia}}`).\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Biografia\n| nome = Ada Lovelace\n| subtítulo = Matemática e escritora britânica\n| nascimento = 10 de dezembro de 1815\n| local_nascimento = Londres, Reino Unido\n| falecimento = 27 de novembro de 1852\n| nacionalidade = Britânica\n| ocupação = Matemática, programadora pioneira\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "subtítulo",
      "imagem",
      "legenda",
      "nascimento",
      "local_nascimento",
      "falecimento",
      "local_falecimento",
      "nacionalidade",
      "ocupação",
      "cônjuge",
      "filhos",
      "prêmios",
      "site"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-pais",
    "name": "Info/País",
    "description": "Caixa de informação geográfica e política para países e territórios soberanos",
    "content": "<includeonly>{{Infobox país\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{lema|País soberano}}}\n| imagem = {{{bandeira|{{{imagem|}}}}}}\n| legenda = {{{legenda|}}}\n| capital = {{{capital|}}}\n| maior_cidade = {{{maior_cidade|}}}\n| idioma_oficial = {{{idioma_oficial|}}}\n| governo = {{{governo|}}}\n| área = {{{área|}}}\n| população = {{{população|}}}\n| pib = {{{pib|}}}\n| moeda = {{{moeda|}}}\n| fuso_horário = {{{fuso_horário|}}}\n| código_iso = {{{código_iso|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/País}}` da Wikipédia para fichas geográficas nacionais.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/País\n| nome = Brasil\n| lema = Ordem e Progresso\n| capital = Brasília\n| maior_cidade = São Paulo\n| idioma_oficial = Português\n| governo = República federativa presidencialista\n| área = 8 510 417 km²\n| moeda = Real (BRL)\n| código_iso = BRA\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "lema",
      "bandeira",
      "imagem",
      "legenda",
      "capital",
      "maior_cidade",
      "idioma_oficial",
      "governo",
      "área",
      "população",
      "pib",
      "moeda",
      "fuso_horário",
      "código_iso"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-municipio",
    "name": "Info/Município",
    "description": "Caixa de informação geográfica para cidades, municípios e divisões administrativas locais",
    "content": "<includeonly>{{Infobox município\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{estado|Município}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| país = {{{país|}}}\n| estado = {{{estado|}}}\n| fundação = {{{fundação|}}}\n| área = {{{área|}}}\n| população = {{{população|}}}\n| densidade = {{{densidade|}}}\n| gentílico = {{{gentílico|}}}\n| prefeito = {{{prefeito|}}}\n| fuso_horário = {{{fuso_horário|}}}\n| site = {{{site|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Município}}` / `{{Info/Cidade}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Município\n| nome = São Paulo\n| país = Brasil\n| estado = São Paulo\n| fundação = 25 de janeiro de 1554\n| população = 11 451 999 hab.\n| gentílico = Paulistano\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "estado",
      "imagem",
      "legenda",
      "país",
      "fundação",
      "área",
      "população",
      "densidade",
      "gentílico",
      "prefeito",
      "fuso_horário",
      "site"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-empresa",
    "name": "Info/Empresa",
    "description": "Ficha técnica institucional para empresas, corporações e startups",
    "content": "<includeonly>{{Infobox empresa\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{subtítulo|Empresa}}}\n| logotipo = {{{logotipo|{{{imagem|}}}}}}\n| legenda = {{{legenda|}}}\n| tipo = {{{tipo|}}}\n| indústria = {{{indústria|}}}\n| fundação = {{{fundação|}}}\n| fundadores = {{{fundadores|}}}\n| sede = {{{sede|}}}\n| produtos = {{{produtos|}}}\n| receita = {{{receita|}}}\n| funcionários = {{{funcionários|}}}\n| site = {{{site|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Empresa}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Empresa\n| nome = Empresa Exemplo S.A.\n| tipo = Sociedade anônima\n| indústria = Tecnologia da informação\n| fundação = 2020\n| sede = São Paulo, Brasil\n| site = https://exemplo.com\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "subtítulo",
      "logotipo",
      "imagem",
      "legenda",
      "tipo",
      "indústria",
      "fundação",
      "fundadores",
      "sede",
      "produtos",
      "receita",
      "funcionários",
      "site"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-organizacao",
    "name": "Info/Organização",
    "description": "Ficha institucional para ONGs, fundações, associações e organismos internacionais",
    "content": "<includeonly>{{Infobox organização\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{sigla|Organização}}}\n| logotipo = {{{logotipo|{{{imagem|}}}}}}\n| sigla = {{{sigla|}}}\n| tipo = {{{tipo|}}}\n| fundação = {{{fundação|}}}\n| sede = {{{sede|}}}\n| propósito = {{{propósito|}}}\n| membros = {{{membros|}}}\n| idioma_oficial = {{{idioma_oficial|}}}\n| site = {{{site|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Organização}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Organização\n| nome = Fundação Conhecimento Livre\n| sigla = FCL\n| tipo = Organização sem fins lucrativos\n| fundação = 2024\n| sede = Brasil\n| propósito = Educação e software livre\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "sigla",
      "logotipo",
      "imagem",
      "tipo",
      "fundação",
      "sede",
      "propósito",
      "membros",
      "idioma_oficial",
      "site"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-livro",
    "name": "Info/Livro",
    "description": "Caixa de ficha bibliográfica para livros, romances, ensaios e obras literárias",
    "content": "<includeonly>{{Infobox livro\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{subtítulo|Obra literária}}}\n| imagem = {{{capa|{{{imagem|}}}}}}\n| legenda = {{{legenda|}}}\n| autor = {{{autor|}}}\n| tradutor = {{{tradutor|}}}\n| ilustrador = {{{ilustrador|}}}\n| gênero = {{{gênero|}}}\n| idioma = {{{idioma|}}}\n| editora = {{{editora|}}}\n| lançamento = {{{lançamento|}}}\n| páginas = {{{páginas|}}}\n| isbn = {{{isbn|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Livro}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Livro\n| nome = Dom Casmurro\n| autor = Machado de Assis\n| gênero = Romance realista\n| idioma = Português\n| lançamento = 1899\n| páginas = 256\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "subtítulo",
      "capa",
      "imagem",
      "legenda",
      "autor",
      "tradutor",
      "ilustrador",
      "gênero",
      "idioma",
      "editora",
      "lançamento",
      "páginas",
      "isbn"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-filme",
    "name": "Info/Filme",
    "description": "Caixa de ficha técnica cinematográfica para filmes e documentários",
    "content": "<includeonly>{{Infobox filme\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{subtítulo|Filme}}}\n| imagem = {{{pôster|{{{imagem|}}}}}}\n| legenda = {{{legenda|}}}\n| direção = {{{direção|}}}\n| roteiro = {{{roteiro|}}}\n| elenco = {{{elenco|}}}\n| gênero = {{{gênero|}}}\n| país = {{{país|}}}\n| idioma = {{{idioma|}}}\n| duração = {{{duração|}}}\n| lançamento = {{{lançamento|}}}\n| distribuidora = {{{distribuidora|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Filme}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Filme\n| nome = O Auto da Compadecida\n| direção = Guel Arraes\n| gênero = Comédia dramática\n| país = Brasil\n| idioma = Português\n| duração = 104 min\n| lançamento = 2000\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "subtítulo",
      "pôster",
      "imagem",
      "legenda",
      "direção",
      "roteiro",
      "elenco",
      "gênero",
      "país",
      "idioma",
      "duração",
      "lançamento",
      "distribuidora"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-album",
    "name": "Info/Álbum",
    "description": "Ficha discográfica para álbuns musicais, EPs e coletâneas",
    "content": "<includeonly>{{Infobox álbum\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{tipo|Álbum de estúdio}}}\n| imagem = {{{capa|{{{imagem|}}}}}}\n| legenda = {{{legenda|}}}\n| artista = {{{artista|}}}\n| tipo = {{{tipo|}}}\n| lançamento = {{{lançamento|}}}\n| gênero = {{{gênero|}}}\n| duração = {{{duração|}}}\n| gravadora = {{{gravadora|}}}\n| produtor = {{{produtor|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Álbum}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Álbum\n| nome = Clube da Esquina\n| artista = Milton Nascimento & Lô Borges\n| tipo = Álbum de estúdio\n| lançamento = 1972\n| gênero = MPB, rock progressivo\n| gravadora = Odeon\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "tipo",
      "capa",
      "imagem",
      "legenda",
      "artista",
      "lançamento",
      "gênero",
      "duração",
      "gravadora",
      "produtor"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-jogo",
    "name": "Info/Jogo",
    "description": "Ficha técnica para jogos eletrônicos e videogames",
    "content": "<includeonly>{{Infobox jogo\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{série|Jogo eletrônico}}}\n| imagem = {{{capa|{{{imagem|}}}}}}\n| legenda = {{{legenda|}}}\n| desenvolvedor = {{{desenvolvedor|}}}\n| publicadora = {{{publicadora|}}}\n| diretor = {{{diretor|}}}\n| série = {{{série|}}}\n| plataforma = {{{plataforma|}}}\n| lançamento = {{{lançamento|}}}\n| gênero = {{{gênero|}}}\n| modos = {{{modos|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Jogo}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Jogo\n| nome = Jogo Exemplo\n| desenvolvedor = Estúdio Independente\n| plataforma = PC, Web\n| lançamento = 2026\n| gênero = Aventura / Estratégia\n| modos = Um jogador\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "série",
      "capa",
      "imagem",
      "legenda",
      "desenvolvedor",
      "publicadora",
      "diretor",
      "plataforma",
      "lançamento",
      "gênero",
      "modos"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-taxonomia",
    "name": "Info/Taxonomia",
    "description": "Caixa de classificação biológica (Reino, Filo, Classe, Ordem, Família, Gênero, Espécie)",
    "content": "<includeonly>{{Infobox taxonomia\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{nome_binomial|Classificação científica}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| reino = {{{reino|}}}\n| filo = {{{filo|}}}\n| classe = {{{classe|}}}\n| ordem = {{{ordem|}}}\n| família = {{{família|}}}\n| gênero = {{{gênero|}}}\n| espécie = {{{espécie|}}}\n| nome_binomial = {{{nome_binomial|}}}\n| estado_conservação = {{{estado_conservação|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Taxonomia}}` / `{{Taxocaixa}}` da Wikipédia para artigos de zoologia e botânica.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Taxonomia\n| nome = Onça-pintada\n| reino = Animalia\n| filo = Chordata\n| classe = Mammalia\n| ordem = Carnivora\n| família = Felidae\n| gênero = Panthera\n| espécie = P. onca\n| nome_binomial = Panthera onca\n| estado_conservação = Quase ameaçada (NT)\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "nome_binomial",
      "imagem",
      "legenda",
      "reino",
      "filo",
      "classe",
      "ordem",
      "família",
      "gênero",
      "espécie",
      "estado_conservação"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-evento",
    "name": "Info/Evento",
    "description": "Ficha resumida para acontecimentos históricos, conferências e eventos públicos",
    "content": "<includeonly>{{Infobox evento\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{tipo|Evento}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| data = {{{data|}}}\n| local = {{{local|}}}\n| tipo = {{{tipo|}}}\n| participantes = {{{participantes|}}}\n| resultado = {{{resultado|}}}\n| consequências = {{{consequências|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Evento}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Evento\n| nome = Conferência de Software Livre\n| data = 2026\n| local = São Paulo, Brasil\n| tipo = Congresso técnico\n| participantes = Comunidade aberta\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "tipo",
      "imagem",
      "legenda",
      "data",
      "local",
      "participantes",
      "resultado",
      "consequências"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-elemento-quimico",
    "name": "Info/Elemento químico",
    "description": "Ficha técnica da tabela periódica para elementos químicos",
    "content": "<includeonly>{{Infobox elemento químico\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{símbolo|Elemento químico}}}\n| símbolo = {{{símbolo|}}}\n| número_atômico = {{{número_atômico|}}}\n| massa_atômica = {{{massa_atômica|}}}\n| série_química = {{{série_química|}}}\n| grupo = {{{grupo|}}}\n| período = {{{período|}}}\n| estado_matéria = {{{estado_matéria|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Elemento químico}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Elemento_químico\n| nome = Carbono\n| símbolo = C\n| número_atômico = 6\n| massa_atômica = 12,011 u\n| série_química = Não metal\n| grupo = 14\n| período = 2\n| estado_matéria = Sólido\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "símbolo",
      "número_atômico",
      "massa_atômica",
      "série_química",
      "grupo",
      "período",
      "estado_matéria"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-referencias",
    "name": "Referências",
    "description": "Insere automaticamente a seção formatada de notas de rodapé (<references />)",
    "content": "<includeonly><references /></includeonly><noinclude>\nEquivalente à `{{Referências}}` / `{{Reflist}}` da Wikipédia para renderizar todas as notas `<ref>...</ref>` do artigo.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n== Referências ==\n{{Referências}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citar-lei",
    "name": "Citar lei",
    "description": "Formata referências jurídicas de leis, decretos, constituições e normas regulatórias",
    "content": "<includeonly><span class=\"mw-citation text-xs\">{{#if:{{{jurisdição|}}}|{{{jurisdição}}}. |}}{{#if:{{{url|}}}|[{{{url}}} '''{{{lei|{{{título|Lei}}}}}}''']|'''{{{lei|{{{título|Lei}}}}}}'''}}{{#if:{{{data|}}}|, de {{{data}}}|}}{{#if:{{{ementa|}}}|. ''{{{ementa}}}''|}}{{#if:{{{diário_oficial|}}}|. {{{diário_oficial}}}|}}{{#if:{{{acessodata|}}}|. Consultado em {{{acessodata}}}|}}.</span></includeonly><noinclude>\nFormata citações de normas jurídicas como LGPD, Marco Civil da Internet e resoluções regulatórias.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n<ref>{{Citar_lei|jurisdição=Brasil|lei=Lei nº 13.709 (LGPD)|data=14 de agosto de 2018|ementa=Lei Geral de Proteção de Dados Pessoais|url=https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm}}</ref>\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "jurisdição",
      "url",
      "lei",
      "título",
      "data",
      "ementa",
      "diário_oficial",
      "acessodata"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citar-comunicado",
    "name": "Citar comunicado",
    "description": "Formata referências a comunicados oficiais de imprensa e notas públicas",
    "content": "<includeonly><span class=\"mw-citation text-xs\">{{#if:{{{publicado|}}}|{{{publicado}}}. |}}{{#if:{{{url|}}}|«[{{{url}}} {{{título|Comunicado à imprensa}}}]»|«{{{título|Comunicado à imprensa}}}»}} (Nota oficial){{#if:{{{data|}}}|, {{{data}}}|}}{{#if:{{{acessodata|}}}|. Consultado em {{{acessodata}}}|}}.</span></includeonly><noinclude>\nEquivalente à `{{Citar comunicado de imprensa}}` / `{{Cite press release}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n<ref>{{Citar_comunicado|publicado=Assessoria|título=Lançamento da versão estável|data=27 de novembro de 2026|url=https://exemplo.com/nota}}</ref>\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "publicado",
      "url",
      "título",
      "data",
      "acessodata"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citar-mapa",
    "name": "Citar mapa",
    "description": "Formata citações de mapas, cartas topográficas e atlas geográficos",
    "content": "<includeonly><span class=\"mw-citation text-xs\">{{#if:{{{autor|}}}|{{{autor}}}. |}}{{#if:{{{url|}}}|''[{{{url}}} {{{título|Mapa}}}]''|''{{{título|Mapa}}}''}} [mapa]{{#if:{{{escala|}}}|, escala {{{escala}}}|}}{{#if:{{{editora|}}}|. {{{editora}}}|}}{{#if:{{{ano|}}}|, {{{ano}}}|}}.</span></includeonly><noinclude>\nEquivalente à `{{Citar mapa}}` / `{{Cite map}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n<ref>{{Citar_mapa|autor=IBGE|título=Mapa Político do Brasil|escala=1:5 000 000|ano=2025}}</ref>\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "autor",
      "url",
      "título",
      "escala",
      "editora",
      "ano"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citar-jogo",
    "name": "Citar jogo",
    "description": "Formata citações diretas de obras e jogos eletrônicos como fonte primária",
    "content": "<includeonly><span class=\"mw-citation text-xs\">{{#if:{{{desenvolvedora|}}}|{{{desenvolvedora}}}. |}}''{{{título|Jogo eletrônico}}}''{{#if:{{{plataforma|}}}| ({{{plataforma}}})|}}{{#if:{{{publicadora|}}}|. {{{publicadora}}}|}}{{#if:{{{ano|}}}|, {{{ano}}}|}}{{#if:{{{cena|}}}|. Cena/nível: {{{cena}}}|}}.</span></includeonly><noinclude>\nEquivalente à `{{Citar jogo eletrônico}}` / `{{Cite video game}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n<ref>{{Citar_jogo|desenvolvedora=Estúdio|título=Título do Jogo|plataforma=PC|ano=2026|cena=Capítulo 1}}</ref>\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "desenvolvedora",
      "título",
      "plataforma",
      "publicadora",
      "ano",
      "cena"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-isbn",
    "name": "ISBN",
    "description": "Formata identificador bibliográfico padrão ISBN com link de consulta",
    "content": "<includeonly><span class=\"text-xs font-mono\">ISBN [https://isbnsearch.org/isbn/{{{1|978-85-00000-00-0}}} {{{1|978-85-00000-00-0}}}]</span></includeonly><noinclude>\nEquivalente à `{{ISBN}}` da Wikipédia para referências de livros.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{ISBN|978-85-359-0277-8}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-doi",
    "name": "DOI",
    "description": "Formata identificador acadêmico DOI como ligação direta para doi.org",
    "content": "<includeonly><span class=\"text-xs font-mono\">doi:[https://doi.org/{{{1|10.1000/182}}} {{{1|10.1000/182}}}]</span></includeonly><noinclude>\nEquivalente à `{{DOI}}` da Wikipédia para artigos científicos.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{DOI|10.1000/182}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-wayback",
    "name": "Wayback",
    "description": "Cria ligação para cópia arquivada no Internet Archive (Wayback Machine)",
    "content": "<includeonly><span class=\"text-xs\">[https://web.archive.org/web/{{{data|{{{2|*}}}}}}/{{{url|{{{1|https://exemplo.com}}}}}} Cópia arquivada]{{#if:{{{título|}}}| de ''{{{título}}}''|}} no Wayback Machine</span></includeonly><noinclude>\nEquivalente à `{{Wayback}}` da Wikipédia para preservar referências contra links quebrados.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Wayback|url=https://exemplo.com/artigo|data=20261127000000|título=Artigo Original}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "data",
      "2",
      "url",
      "1",
      "título"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-carece-de-pagina",
    "name": "Carece de página",
    "description": "Marcação sobrescrita [carece de página] solicitando o número da página em citação de livro",
    "content": "<includeonly><sup class=\"text-[11px] text-amber-700 dark:text-amber-400 italic select-none\" title=\"Especifique o número da página exata desta referência\">[<span class=\"underline decoration-dotted\">carece de página</span>]</sup>[[Categoria:Artigos que carecem de fontes]]</includeonly><noinclude>\nEquivalente à `{{Carece de página}}` / `{{Page needed}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nSegundo o autor, o sistema foi publicado em 1995.<ref>{{Citar_livro|autor=Autor|título=Livro|ano=2020}}</ref>{{Carece_de_página}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-fonte-primaria",
    "name": "Fonte primária",
    "description": "Marcação inline [fonte primária] indicando necessidade de fonte secundária independente",
    "content": "<includeonly><sup class=\"text-[11px] text-amber-700 dark:text-amber-400 italic select-none\" title=\"Esta informação baseia-se em fonte primária e carece de fonte secundária independente\">[<span class=\"underline decoration-dotted\">fonte primária</span>]</sup>[[Categoria:Artigos com fontes primárias]]</includeonly><noinclude>\nEquivalente à `{{Fonte primária}}` / `{{Primary source inline}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nA empresa afirma ser líder de mercado.{{Fonte_primária}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-redireciona-aqui",
    "name": "Redireciona aqui",
    "description": "Nota de topo explicando que outro termo redireciona para o artigo atual",
    "content": "<includeonly><div class=\"my-1.5 pl-4 text-xs italic text-gray-700 dark:text-gray-300\">↳ \"{{{1|Termo}}}\" redireciona para este artigo. {{#if:{{{2|}}}|Para outros significados, veja [[{{{2}}}]].|Para outros significados, veja [[{{{1|Termo}}}_(desambiguação)]].}}</div></includeonly><noinclude>\nEquivalente à `{{Redireciona aqui}}` / `{{Redirect}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Redireciona_aqui|LGPD|LGPD (desambiguação)}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de navegação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Navegação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-homonimos",
    "name": "Homônimos",
    "description": "Nota de topo apontando para outros termos homônimos ou artigos com o mesmo nome",
    "content": "<includeonly><div class=\"my-1.5 pl-4 text-xs italic text-gray-700 dark:text-gray-300\">↳ '''Nota:''' Se procura por outros significados de '''{{{1|{{PAGENAME}}}}}''', consulte [[{{{2|{{{1|{{PAGENAME}}}}}_(desambiguação)}}}]].</div></includeonly><noinclude>\nEquivalente à `{{Homônimos}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Homônimos|Wiki|Wiki (desambiguação)}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de navegação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Navegação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-nota-historica",
    "name": "Nota histórica",
    "description": "Banner discreto contextualizando terminologia ou contexto histórico preservado",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-stone-300 dark:border-stone-700 border-l-4 border-l-stone-500 bg-stone-50/90 dark:bg-stone-900/50 text-xs text-stone-800 dark:text-stone-200 flex items-start gap-2.5\"><span class=\"text-base leading-none shrink-0\">🏛️</span><div><span class=\"font-semibold\">Contexto histórico:</span> {{{1|Este artigo descreve conceitos, nomenclaturas ou eventos dentro de seu contexto histórico original.}}}</div></div></includeonly><noinclude>\nÚtil para artigos históricos com nomes antigos de países, instituições ou leis revogadas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Nota_histórica|Esta seção descreve a legislação vigente antes de 2018.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de navegação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Navegação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-poucas-referencias",
    "name": "Poucas referências",
    "description": "Banner indicando que o artigo já possui algumas fontes, mas precisa de referências adicionais",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-amber-300 dark:border-amber-800 border-l-[6px] border-l-amber-500 bg-amber-50/75 dark:bg-amber-950/30 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-3\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">📑</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Este artigo precisa de fontes adicionais para verificação{{#if:{{{data|{{{1|}}}}}}| <span class=\"font-normal text-[11px] opacity-80\">({{{data|{{{1}}}}}})</span>|}}.</div><div class=\"mt-0.5 leading-relaxed\">Embora possua algumas referências, diversas seções ainda carecem de citações fiáveis e independentes.</div></div></div>[[Categoria:Artigos que carecem de fontes]]</includeonly><noinclude>\nEquivalente à `{{Mais fontes}}` / `{{More citations needed}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Poucas_referências|data=Novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data",
      "1"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-fontes-primarias",
    "name": "Fontes primárias",
    "description": "Alerta que o artigo depende excessivamente de fontes primárias e precisa de análise independente",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-amber-300 dark:border-amber-800 border-l-[6px] border-l-amber-500 bg-amber-50/75 dark:bg-amber-950/30 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-3\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">📄</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Este artigo depende excessivamente de fontes primárias{{#if:{{{data|{{{1|}}}}}}| <span class=\"font-normal text-[11px] opacity-80\">({{{data|{{{1}}}}}})</span>|}}.</div><div class=\"mt-0.5 leading-relaxed\">Adicione referências secundárias confiáveis e independentes para consolidar a verificabilidade e imparcialidade do verbete.</div></div></div>[[Categoria:Artigos com fontes primárias]]</includeonly><noinclude>\nEquivalente à `{{Fontes primárias}}` / `{{Primary sources}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Fontes_primárias|data=Novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data",
      "1"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-autobiografia",
    "name": "Autobiografia",
    "description": "Aviso para páginas biográficas possivelmente redigidas pelo próprio biografado",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-orange-300 dark:border-orange-800 border-l-[6px] border-l-orange-500 bg-orange-50/80 dark:bg-orange-950/30 text-xs text-orange-950 dark:text-orange-200 flex items-start gap-3\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">🪪</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Este artigo parece ser uma autobiografia ou conter autopromoção{{#if:{{{data|{{{1|}}}}}}| <span class=\"font-normal text-[11px] opacity-80\">({{{data|{{{1}}}}}})</span>|}}.</div><div class=\"mt-0.5 leading-relaxed\">Revise o texto para assegurar ponto de vista neutro, notoriedade enciclopédica e fontes externas independentes.</div></div></div>[[Categoria:Artigos com possível conflito de interesses]]</includeonly><noinclude>\nEquivalente à `{{Autobiografia}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Autobiografia|data=Novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data",
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-estilo-inadequado",
    "name": "Estilo inadequado",
    "description": "Sinaliza que a redação utiliza tom coloquial, opinativo ou ensaístico fora do padrão enciclopédico",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-amber-300 dark:border-amber-800 border-l-[6px] border-l-amber-500 bg-amber-50/75 dark:bg-amber-950/30 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-3\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">✍️</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">A redação deste artigo não segue o estilo enciclopédico{{#if:{{{data|{{{1|}}}}}}| <span class=\"font-normal text-[11px] opacity-80\">({{{data|{{{1}}}}}})</span>|}}.</div><div class=\"mt-0.5 leading-relaxed\">Reescreva trechos coloquiais, opinativos ou em primeira pessoa adotando linguagem objetiva e impessoal.</div></div></div>[[Categoria:Artigos que carecem de revisão]]</includeonly><noinclude>\nEquivalente à `{{Estilo de texto}}` / `{{Tone}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Estilo_inadequado|data=Novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data",
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-falta-de-contexto",
    "name": "Falta de contexto",
    "description": "Banner para artigos que iniciam sem definição clara do assunto ou público-alvo",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-amber-300 dark:border-amber-800 border-l-[6px] border-l-amber-500 bg-amber-50/75 dark:bg-amber-950/30 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-3\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">🧭</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Este artigo carece de contexto introdutório{{#if:{{{data|{{{1|}}}}}}| <span class=\"font-normal text-[11px] opacity-80\">({{{data|{{{1}}}}}})</span>|}}.</div><div class=\"mt-0.5 leading-relaxed\">Adicione um parágrafo inicial que defina claramente o tema, sua área de conhecimento e relevância para leitores não especialistas.</div></div></div>[[Categoria:Artigos que carecem de revisão]]</includeonly><noinclude>\nEquivalente à `{{Contexto}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Falta_de_contexto|data=Novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data",
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-lista-incompleta",
    "name": "Lista incompleta",
    "description": "Aviso discreto de que uma lista temática está incompleta e aberta a adições",
    "content": "<includeonly><div class=\"my-2.5 p-2.5 rounded border border-sky-200 dark:border-sky-800 border-l-4 border-l-sky-500 bg-sky-50/70 dark:bg-sky-950/25 text-xs text-sky-950 dark:text-sky-200 flex items-center gap-2.5\"><span class=\"text-base leading-none shrink-0\">📋</span><div>Esta é uma '''lista incompleta'''{{#if:{{{tema|{{{1|}}}}}}| sobre '''{{{tema|{{{1}}}}}}'''|}}. Você pode ajudar ampliando-a com itens referenciados.</div></div>[[Categoria:Seções para expandir]]</includeonly><noinclude>\nEquivalente à `{{Lista incompleta}}` / `{{Incomplete list}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Lista_incompleta|tema=ferramentas compatíveis}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "tema",
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-desatualizado",
    "name": "Desatualizado",
    "description": "Marcação inline [desatualizado] ao lado de estatísticas ou dados antigos",
    "content": "<includeonly><sup class=\"text-[11px] text-amber-700 dark:text-amber-400 italic select-none\" title=\"Informação possivelmente desatualizada{{#if:{{{desde|{{{1|}}}}}}| (dados de {{{desde|{{{1}}}}}})|}}\">[<span class=\"underline decoration-dotted\">desatualizado</span>]</sup>[[Categoria:Artigos desatualizados]]</includeonly><noinclude>\nMarcação inline discreta para dados específicos que mudaram ao longo do tempo.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nA população estimada era de 10 milhões de habitantes.{{Desatualizado|desde=2010}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "desde",
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-futuro",
    "name": "Futuro",
    "description": "Banner para projetos, obras ou eventos planejados para o futuro sujeitos a alterações",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-sky-300 dark:border-sky-800 border-l-[6px] border-l-sky-600 bg-sky-50/80 dark:bg-sky-950/30 text-xs text-sky-950 dark:text-sky-200 flex items-start gap-3\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">🗓️</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Evento ou lançamento futuro</div><div class=\"mt-0.5 leading-relaxed\">Este artigo aborda {{#if:{{{assunto|{{{1|}}}}}}|'''{{{assunto|{{{1}}}}}}'''|um projeto ou evento previsto para o futuro}}. Datas e especificações podem ser alteradas até sua concretização.</div></div></div>[[Categoria:Eventos atuais]]</includeonly><noinclude>\nEquivalente à `{{Evento futuro}}` / `{{Future}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Futuro|assunto=Missão espacial programada}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "assunto",
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-ficcao",
    "name": "Ficção",
    "description": "Alerta que o artigo descreve obra de ficção como se fosse realidade (perspectiva intra-universo)",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-amber-300 dark:border-amber-800 border-l-[6px] border-l-amber-500 bg-amber-50/75 dark:bg-amber-950/30 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-3\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">🎭</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Perspectiva ficcional</div><div class=\"mt-0.5 leading-relaxed\">Este artigo descreve um elemento de ficção como se fosse um fato real. Reescreva a partir da perspectiva do mundo real (autoria, publicação e recepção crítica).</div></div></div>[[Categoria:Artigos que carecem de revisão]]</includeonly><noinclude>\nEquivalente à `{{Ficção}}` / `{{In-universe}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Ficção}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-prosa",
    "name": "Prosa",
    "description": "Sugere converter uma seção em tópicos ou lista longa para texto dissertativo em prosa",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-amber-300 dark:border-amber-800 border-l-[6px] border-l-amber-500 bg-amber-50/75 dark:bg-amber-950/30 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-3\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">📝</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Converter lista em prosa{{#if:{{{seção|{{{1|}}}}}}| ({{{seção|{{{1}}}}}})|}}</div><div class=\"mt-0.5 leading-relaxed\">Esta seção contém uma lista extensa de tópicos que seria mais bem compreendida como texto enciclopédico contínuo.</div></div></div>[[Categoria:Artigos que carecem de revisão]]</includeonly><noinclude>\nEquivalente à `{{Prosa}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Prosa|seção=Curiosidades}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "seção",
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-dividir",
    "name": "Dividir",
    "description": "Propõe dividir um artigo muito extenso em subartigos especializados",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-purple-300 dark:border-purple-800 border-l-[6px] border-l-purple-600 bg-purple-50/75 dark:bg-purple-950/30 text-xs text-purple-950 dark:text-purple-200 flex items-start gap-3\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">✂️</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Proposta de divisão de artigo</div><div class=\"mt-0.5 leading-relaxed\">Sugere-se dividir este artigo{{#if:{{{1|}}}| separando conteúdo para [[{{{1}}}]]| em artigos menores e especializados}}. Participe do consenso na página de discussão.</div></div></div>[[Categoria:Artigos que carecem de revisão]]</includeonly><noinclude>\nEquivalente à `{{Dividir}}` / `{{Split}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Dividir|História_do_Projeto}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-dicionario",
    "name": "Dicionário",
    "description": "Sinaliza que o conteúdo atual se limita a uma definição dicionarizada e precisa de expansão enciclopédica",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-amber-300 dark:border-amber-800 border-l-[6px] border-l-amber-500 bg-amber-50/75 dark:bg-amber-950/30 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-3\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">📖</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Conteúdo em formato de dicionário</div><div class=\"mt-0.5 leading-relaxed\">Uma enciclopédia vai além da definição lexical de um termo. Amplie com história, contexto, aplicações e fontes secundárias.</div></div></div>[[Categoria:Artigos que carecem de revisão]]</includeonly><noinclude>\nEquivalente à `{{Dicionário}}` / `{{Mover para o Wikcionário}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Dicionário}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-pequeno",
    "name": "Pequeno",
    "description": "Exibe trecho de texto em tamanho reduzido para notas e legendas",
    "content": "<includeonly><span class=\"text-xs\">{{{1|Texto em tamanho reduzido}}}</span></includeonly><noinclude>\nEquivalente à `{{Pequeno}}` / `{{Small}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Pequeno|Nota explicativa compacta}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-grande",
    "name": "Grande",
    "description": "Exibe trecho de texto em tamanho ligeiramente ampliado",
    "content": "<includeonly><span class=\"text-base font-medium\">{{{1|Texto ampliado}}}</span></includeonly><noinclude>\nEquivalente à `{{Grande}}` / `{{Large}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Grande|Destaque tipográfico}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-sublinhado",
    "name": "Sublinhado",
    "description": "Sublinha um trecho de texto de forma legível",
    "content": "<includeonly><span class=\"underline decoration-gray-500 dark:decoration-gray-400 underline-offset-2\">{{{1|Texto sublinhado}}}</span></includeonly><noinclude>\nEquivalente à `{{Sublinhado}}` / `{{Underline}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Sublinhado|Termo destacado}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-sem-quebra",
    "name": "Sem quebra",
    "description": "Impede que palavras, datas ou fórmulas curtas quebrem entre duas linhas (Nowrap)",
    "content": "<includeonly><span class=\"whitespace-nowrap\">{{{1|texto sem quebra}}}</span></includeonly><noinclude>\nEquivalente à `{{Nowrap}}` / `{{Sem quebra}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Sem_quebra|Art. 15 da Lei nº 12.965/2014}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-data",
    "name": "Data",
    "description": "Formata datas enciclopédicas no padrão lusófono (dia de mês de ano)",
    "content": "<includeonly><span class=\"whitespace-nowrap\">{{{1|27}}} de {{#switch:{{{2|11}}}|1|01|jan|janeiro=janeiro|2|02|fev|fevereiro=fevereiro|3|03|mar|março=março|4|04|abr|abril=abril|5|05|mai|maio=maio|6|06|jun|junho=junho|7|07|jul|julho=julho|8|08|ago|agosto=agosto|9|09|set|setembro=setembro|10|out|outubro=outubro|11|nov|novembro=novembro|12|dez|dezembro=dezembro|#default={{{2|novembro}}}}} de {{{3|2026}}}</span></includeonly><noinclude>\nEquivalente à `{{Data}}` / `{{Dt}}` da Wikipédia lusófona para datas consistentes.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Data|27|11|2026}}\n{{Data|14|agosto|2018}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "2",
      "3"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-data-de-nascimento",
    "name": "Data de nascimento",
    "description": "Exibe data de nascimento formatada acompanhada da idade calculada",
    "content": "<includeonly><span class=\"whitespace-nowrap\">{{{3|10}}} de {{#switch:{{{2|12}}}|1|01=janeiro|2|02=fevereiro|3|03=março|4|04=abril|5|05=maio|6|06=junho|7|07=julho|8|08=agosto|9|09=setembro|10=outubro|11=novembro|12=dezembro|#default={{{2|dezembro}}}}} de {{{1|1990}}} ({{#expr:{{CURRENTYEAR}}-{{{1|1990}}}}}&nbsp;anos)</span></includeonly><noinclude>\nEquivalente à `{{Dni}}` / `{{Data de nascimento}}` da Wikipédia (ordem: ano | mês | dia).\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Data_de_nascimento|1995|05|18}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "3",
      "2",
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-moeda",
    "name": "Moeda",
    "description": "Formata valores monetários acompanhados de símbolo ou código ISO (BRL, USD, EUR)",
    "content": "<includeonly><span class=\"whitespace-nowrap font-normal\">{{#switch:{{{2|BRL}}}|BRL|R$=R$&nbsp;|USD|US$=US$&nbsp;|EUR|€=€&nbsp;|GBP|£=£&nbsp;|JPY|¥=¥&nbsp;|#default={{{2|BRL}}}&nbsp;}}{{{1|1.000,00}}}</span></includeonly><noinclude>\nEquivalente à `{{Moeda}}` / `{{Currency}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Moeda|1.500,00|BRL}}\n{{Moeda|250 milhões|USD}}\n{{Moeda|99,90|EUR}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "2",
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-bandeira",
    "name": "Bandeira",
    "description": "Exibe ícone de bandeira acompanhado do nome do país ou região com link wiki",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 whitespace-nowrap\">{{#switch:{{{1|Brasil}}}|BR|BRA|Brasil=🇧🇷 [[Brasil]]|PT|PRT|Portugal=🇵🇹 [[Portugal]]|US|USA|EUA|Estados Unidos=🇺🇸 [[Estados Unidos]]|AR|ARG|Argentina=🇦🇷 [[Argentina]]|DE|DEU|Alemanha=🇩🇪 [[Alemanha]]|FR|FRA|França=🇫🇷 [[França]]|GB|GBR|UK|Reino Unido=🇬🇧 [[Reino Unido]]|JP|JPN|Japão=🇯🇵 [[Japão]]|ES|ESP|Espanha=🇪🇸 [[Espanha]]|IT|ITA|Itália=🇮🇹 [[Itália]]|CA|CAN|Canadá=🇨🇦 [[Canadá]]|AO|AGO|Angola=🇦🇴 [[Angola]]|MZ|MOZ|Moçambique=🇲🇿 [[Moçambique]]|#default=🏳️ [[{{{1|País}}}]]}}</span></includeonly><noinclude>\nEquivalente à `{{Bandeira}}` / `{{BRA}}` / `{{Flag}}` da Wikipédia para tabelas esportivas, geográficas e listas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Bandeira|Brasil}} · {{Bandeira|Portugal}} · {{Bandeira|Japão}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-tooltip",
    "name": "Tooltip",
    "description": "Adiciona explicação flutuante ao passar o cursor sobre um termo técnico",
    "content": "<includeonly><abbr class=\"underline decoration-dotted cursor-help\" title=\"{{{2|Explicação adicional}}}\">{{{1|Termo}}}</abbr></includeonly><noinclude>\nEquivalente à `{{Tooltip}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Tooltip|LGPD|Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018)}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "2",
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-abreviatura",
    "name": "Abreviatura",
    "description": "Formata siglas e abreviações com significado completo no atributo title (<abbr>)",
    "content": "<includeonly><abbr class=\"underline decoration-dotted cursor-help font-medium\" title=\"{{{2|Significado completo}}}\">{{{1|SIGLA}}}</abbr></includeonly><noinclude>\nEquivalente à `{{Abreviatura}}` / `{{Abbr}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Abreviatura|API|Application Programming Interface}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "2",
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-ancora",
    "name": "Âncora",
    "description": "Cria uma âncora HTML invisível para links internos diretos (#identificador)",
    "content": "<includeonly><span id=\"{{{1|ancora}}}\" class=\"sr-only\"></span></includeonly><noinclude>\nEquivalente à `{{Âncora}}` / `{{Anchor}}` da Wikipédia para apontar links para parágrafos ou linhas de tabela específicas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Âncora|tabela-comparativa}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Navegação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-centrar",
    "name": "Centrar",
    "description": "Centraliza horizontalmente blocos de texto, fórmulas ou legendas",
    "content": "<includeonly><div class=\"my-2 text-center\">{{{1|Texto centralizado}}}</div></includeonly><noinclude>\nEquivalente à `{{Centrar}}` / `{{Center}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Centrar|'''Texto centralizado na página'''}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-apoio",
    "name": "Apoio",
    "description": "Selo verde \"Apoio\" para votações, consultas comunitárias e pedidos de estatuto",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 font-bold text-[11px]\">👍 Apoio</span>{{#if:{{{1|}}}| — {{{1}}}|}}</includeonly><noinclude>\nEquivalente à `{{Apoio}}` / `{{Support}}` das votações da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{Apoio|Proposta bem fundamentada e alinhada às políticas.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-contra",
    "name": "Contra",
    "description": "Selo vermelho \"Contra\" para votações e deliberações comunitárias",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300 border border-red-300 dark:border-red-800 font-bold text-[11px]\">👎 Contra</span>{{#if:{{{1|}}}| — {{{1}}}|}}</includeonly><noinclude>\nEquivalente à `{{Contra}}` / `{{Oppose}}` das votações da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{Contra|Carece de maior discussão prévia.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-abstencao",
    "name": "Abstenção",
    "description": "Selo neutro \"Abstenção\" para votações e decisões colegiadas",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-600 font-bold text-[11px]\">➖ Abstenção</span>{{#if:{{{1|}}}| — {{{1}}}|}}</includeonly><noinclude>\nEquivalente à `{{Abstenção}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{Abstenção|Sem posição formada no momento.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-pergunta",
    "name": "Pergunta",
    "description": "Destaca uma pergunta direta ao proponente em páginas de discussão e consultas",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded bg-sky-100 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 border border-sky-300 dark:border-sky-800 font-bold text-[11px]\">❓ Pergunta</span>{{#if:{{{1|}}}|: {{{1}}}|}}</includeonly><noinclude>\nEquivalente à `{{Pergunta}}` / `{{Question}}` usada em debates da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{Pergunta|Como esta regra interage com páginas semi-protegidas?}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-sugestao",
    "name": "Sugestão",
    "description": "Sinaliza uma sugestão construtiva em páginas de discussão e revisões",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-800 font-bold text-[11px]\">💡 Sugestão</span>{{#if:{{{1|}}}|: {{{1}}}|}}</includeonly><noinclude>\nDestaca propostas alternativas em discussões colaborativas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{Sugestão|Poderíamos unificar as duas tabelas na seção de comparação.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-resolvido",
    "name": "Resolvido",
    "description": "Banner compacto indicando que uma discussão ou pedido foi concluído com sucesso",
    "content": "<includeonly><div class=\"my-2.5 px-3 py-2 rounded border border-emerald-300 dark:border-emerald-800 bg-emerald-50/80 dark:bg-emerald-950/30 text-xs text-emerald-950 dark:text-emerald-200 flex items-center gap-2\"><span class=\"font-bold\">✔ Resolvido:</span><span>{{{1|Esta solicitação foi atendida e encerrada.}}}</span></div></includeonly><noinclude>\nEquivalente à `{{Resolvido}}` / `{{Resolved}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Resolvido|As referências solicitadas foram adicionadas ao artigo.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-em-analise",
    "name": "Em análise",
    "description": "Selo âmbar \"Em análise\" para pedidos administrativos ou revisões pendentes",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800 font-bold text-[11px]\">🔎 Em análise</span>{{#if:{{{1|}}}| — {{{1}}}|}}</includeonly><noinclude>\nIndica que um pedido ou denúncia está sendo avaliado pela equipe administrativa ou ArbCom.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Em_análise|Verificação de evidências em curso.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-estrela",
    "name": "Estrela",
    "description": "WikiPrêmio / Barnstar concedido a colaboradores em suas páginas de discussão ou usuário",
    "content": "<includeonly><div class=\"my-3 p-3.5 rounded border border-amber-300 dark:border-amber-700 bg-amber-50/80 dark:bg-amber-950/30 text-xs text-amber-950 dark:text-amber-100 flex items-start gap-3\"><span class=\"text-2xl leading-none shrink-0\">🏅</span><div class=\"min-w-0 flex-1\"><div class=\"font-serif font-bold text-sm text-amber-900 dark:text-amber-200\">{{{título|WikiPrêmio de Contribuição}}}</div><div class=\"mt-1 leading-relaxed\">{{{mensagem|{{{1|Em reconhecimento às valiosas contribuições e dedicação à qualidade da enciclopédia!}}}}}}</div>{{#if:{{{de|{{{2|}}}}}}|<div class=\"mt-1.5 text-[11px] opacity-80\">— Concedido por '''{{{de|{{{2}}}}}}'''</div>|}}</div></div></includeonly><noinclude>\nEquivalente ao clássico `{{WikiPrêmio}}` / `{{Barnstar}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Estrela|título=WikiPrêmio de Documentação|mensagem=Obrigado por ampliar os manuais e referências!|de=Equipe Editorial}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "título",
      "mensagem",
      "1",
      "de",
      "2"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-diff",
    "name": "Diff",
    "description": "Cria um link direto para a comparação (diff) entre revisões de uma página via Especial:Diff",
    "content": "<includeonly>{{#if:{{{oldid|}}}|[[Especial:Diff/{{{1|Página_principal}}}/{{{oldid}}}/{{{2|}}}|{{{3|{{{rótulo|ver diferença}}}}}}]]|[[Especial:Diff/{{{1|Página_principal}}}/{{{2|}}}|{{{3|{{{rótulo|ver diferença}}}}}}]]}}</includeonly><noinclude>\nEquivalente à `{{Diff}}` da Wikipédia: gera uma ligação direta para a comparação de revisões de qualquer artigo no WikiWazzimaGiygg.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Diff|CPTM|rev_cptm_1|ver edição inicial da CPTM}}\n{{Diff|CPTM|rev_cptm_2|oldid=rev_cptm_1|comparar duas revisões}}\n</syntaxhighlight>\n\n== Parâmetros ==\n* `1`: Nome ou slug do artigo.\n* `2`: ID da revisão mais recente (diff).\n* `oldid` *(opcional)*: ID da revisão anterior para comparação exata entre duas versões.\n* `3` ou `rótulo` *(opcional)*: Texto visível do link.\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de navegação]]\n</noinclude>",
    "parameters": [
      "oldid",
      "1",
      "2",
      "3",
      "rótulo"
    ],
    "category": "Navegação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-wikiquote",
    "name": "Wikiquote",
    "description": "Caixa lateral com ligação para citações relacionadas no Wikiquote",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border border-[#a2a9b1] dark:border-gray-700 bg-[#f8f9fa] dark:bg-gray-900 text-xs flex items-center gap-2.5\"><span class=\"text-lg leading-none\">💬</span><div>O '''[[Wikiquote]]''' possui citações relacionadas a '''[https://pt.wikiquote.org/wiki/{{{1|{{PAGENAME}}}}} {{{2|{{{1|{{PAGENAME}}}}}}}}]'''.</div></div></includeonly><noinclude>\nEquivalente à `{{Wikiquote}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Wikiquote|Machado de Assis}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de navegação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Navegação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-commons",
    "name": "Commons",
    "description": "Caixa informativa com ligação para galeria multimídia no Wikimedia Commons",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border border-[#a2a9b1] dark:border-gray-700 bg-[#f8f9fa] dark:bg-gray-900 text-xs flex items-center gap-2.5\"><span class=\"text-lg leading-none\">🖼️</span><div>O '''Wikimedia Commons''' possui imagens e mídias sobre '''[https://commons.wikimedia.org/wiki/{{{1|{{PAGENAME}}}}} {{{2|{{{1|{{PAGENAME}}}}}}}}]'''.</div></div></includeonly><noinclude>\nEquivalente à `{{Commons}}` / `{{Commonscat}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Commons|Category:CPTM|CPTM no Wikimedia Commons}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de navegação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Navegação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-wikcionario",
    "name": "Wikcionário",
    "description": "Caixa lateral com ligação para verbetes lexicais no Wikcionário",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border border-[#a2a9b1] dark:border-gray-700 bg-[#f8f9fa] dark:bg-gray-900 text-xs flex items-center gap-2.5\"><span class=\"text-lg leading-none\">📖</span><div>Procure por '''[https://pt.wiktionary.org/wiki/{{{1|{{PAGENAME}}}}} {{{2|{{{1|{{PAGENAME}}}}}}}}]''' no '''Wikcionário''', o dicionário livre.</div></div></includeonly><noinclude>\nEquivalente à `{{Wikcionário}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Wikcionário|ferrovia}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de navegação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Navegação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-indice-de-categorias",
    "name": "Índice de categorias",
    "description": "Barra de atalho para navegar para o explorador de categorias do wiki",
    "content": "<includeonly><div class=\"my-3 px-3 py-2 rounded border border-[#a2a9b1] dark:border-gray-700 bg-[#f8f9fa] dark:bg-gray-900 text-xs flex flex-wrap items-center justify-between gap-2\"><span class=\"font-semibold text-gray-800 dark:text-gray-200\">📚 Índice temático: {{{1|Explore as categorias enciclopédicas}}}</span><span>[[Especial:Categorias|Abrir explorador completo de categorias]] · [[Especial:Todas_as_páginas|Todas as páginas]]</span></div></includeonly><noinclude>\nEquivalente ao `{{Índice de categorias}}` / `{{CatTOC}}` da Wikipédia para páginas de índice e categorias.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Índice_de_categorias|Artigos de Infraestrutura e Transportes}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de navegação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Navegação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-transporte-publico",
    "name": "Info/Transporte público",
    "description": "Infobox para sistemas metroferroviários, redes de trens urbanos, VLT e corredores de ônibus",
    "content": "<includeonly>{{Infobox transporte público\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{subtítulo|Sistema de transporte público}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| país = {{{país|}}}\n| localidade = {{{localidade|}}}\n| operador = {{{operador|}}}\n| tipo = {{{tipo|}}}\n| inauguração = {{{inauguração|}}}\n| extensão = {{{extensão|}}}\n| linhas = {{{linhas|}}}\n| estações = {{{estações|}}}\n| bitola = {{{bitola|}}}\n| eletrificação = {{{eletrificação|}}}\n| passageiros = {{{passageiros|}}}\n| frota = {{{frota|}}}\n| tarifa = {{{tarifa|}}}\n| site = {{{site|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Transporte público}}` da Wikipédia lusófona para sistemas de metrô, trem metropolitano e BRT.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Transporte_público\n| nome = CPTM\n| localidade = Região Metropolitana de São Paulo\n| operador = Governo do Estado de São Paulo\n| inauguração = 28 de maio de 1992\n| linhas = 7\n| estações = 96\n| bitola = 1 600 mm\n| eletrificação = 3 000 V CC\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "subtítulo",
      "imagem",
      "legenda",
      "país",
      "localidade",
      "operador",
      "tipo",
      "inauguração",
      "extensão",
      "linhas",
      "estações",
      "bitola",
      "eletrificação",
      "passageiros",
      "frota",
      "tarifa",
      "site"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-estacao",
    "name": "Info/Estação",
    "description": "Ficha técnica para estações ferroviárias, metroviárias e terminais rodoviários",
    "content": "<includeonly>{{Infobox estação\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{subtítulo|Estação de transporte}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| localidade = {{{localidade|}}}\n| operador = {{{operador|}}}\n| linha = {{{linha|}}}\n| conexões = {{{conexões|}}}\n| inauguração = {{{inauguração|}}}\n| tipo = {{{tipo|}}}\n| coordenadas = {{{coordenadas|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Estação}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Estação\n| nome = Estação da Luz\n| localidade = [[São Paulo]], SP\n| operador = CPTM / Metrô de São Paulo\n| linha = Linhas 1, 4, 7, 10, 11 e 13\n| inauguração = 16 de fevereiro de 1867\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "subtítulo",
      "imagem",
      "legenda",
      "localidade",
      "operador",
      "linha",
      "conexões",
      "inauguração",
      "tipo",
      "coordenadas"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-rodovia",
    "name": "Info/Rodovia",
    "description": "Caixa de ficha técnica para rodovias federais, estaduais e autoestradas",
    "content": "<includeonly>{{Infobox rodovia\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{subtítulo|Rodovia}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| país = {{{país|}}}\n| extensão = {{{extensão|}}}\n| inauguração = {{{inauguração|}}}\n| início = {{{início|}}}\n| fim = {{{fim|}}}\n| cidades = {{{cidades|}}}\n| operador = {{{concessionária|{{{operador|}}}}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Rodovia}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Rodovia\n| nome = Rodovia Presidente Dutra (BR-116)\n| país = Brasil\n| extensão = 402 km\n| início = Rio de Janeiro\n| fim = São Paulo\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "subtítulo",
      "imagem",
      "legenda",
      "país",
      "extensão",
      "inauguração",
      "início",
      "fim",
      "cidades",
      "concessionária",
      "operador"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-software",
    "name": "Info/Software",
    "description": "Ficha técnica para programas de computador, aplicativos, frameworks e sistemas operacionais",
    "content": "<includeonly>{{Infobox software\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{subtítulo|Software}}}\n| imagem = {{{logotipo|{{{imagem|}}}}}}\n| legenda = {{{legenda|}}}\n| desenvolvedor = {{{desenvolvedor|}}}\n| lançamento = {{{lançamento|}}}\n| versão = {{{versão|}}}\n| linguagem = {{{linguagem|}}}\n| plataforma = {{{plataforma|}}}\n| gênero = {{{gênero|}}}\n| licença = {{{licença|}}}\n| site = {{{site|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Software}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Software\n| nome = MediaWiki\n| desenvolvedor = Fundação Wikimedia\n| lançamento = 25 de janeiro de 2002\n| linguagem = PHP\n| licença = GPLv2+\n| site = https://www.mediawiki.org\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "subtítulo",
      "logotipo",
      "imagem",
      "legenda",
      "desenvolvedor",
      "lançamento",
      "versão",
      "linguagem",
      "plataforma",
      "gênero",
      "licença",
      "site"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-universidade",
    "name": "Info/Universidade",
    "description": "Ficha institucional para universidades, faculdades e institutos de ensino superior",
    "content": "<includeonly>{{Infobox universidade\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{lema|Instituição de ensino superior}}}\n| imagem = {{{brasão|{{{imagem|}}}}}}\n| legenda = {{{legenda|}}}\n| tipo = {{{tipo|}}}\n| fundação = {{{fundação|}}}\n| reitor = {{{reitor|}}}\n| localização = {{{localização|}}}\n| estudantes = {{{estudantes|}}}\n| site = {{{site|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Universidade}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Universidade\n| nome = Universidade de São Paulo\n| tipo = Pública estadual\n| fundação = 25 de janeiro de 1934\n| localização = São Paulo, Brasil\n| estudantes = 98 000\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "lema",
      "brasão",
      "imagem",
      "legenda",
      "tipo",
      "fundação",
      "reitor",
      "localização",
      "estudantes",
      "site"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-serie",
    "name": "Info/Série",
    "description": "Ficha técnica para séries de televisão, animações e produções de streaming",
    "content": "<includeonly>{{Infobox série\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{subtítulo|Série de televisão}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| gênero = {{{gênero|}}}\n| criador = {{{criador|}}}\n| elenco = {{{elenco|}}}\n| país = {{{país|}}}\n| idioma = {{{idioma|}}}\n| temporadas = {{{temporadas|}}}\n| episódios = {{{episódios|}}}\n| emissora = {{{emissora|}}}\n| duração = {{{duração|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Televisão}}` / `{{Info/Série}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Série\n| nome = Série Exemplo\n| gênero = Drama / Ficção científica\n| temporadas = 3\n| episódios = 30\n| emissora = Emissora Nacional\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "subtítulo",
      "imagem",
      "legenda",
      "gênero",
      "criador",
      "elenco",
      "país",
      "idioma",
      "temporadas",
      "episódios",
      "emissora",
      "duração"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-clube-de-futebol",
    "name": "Info/Clube de futebol",
    "description": "Ficha esportiva para clubes e associações de futebol",
    "content": "<includeonly>{{Infobox clube de futebol\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{alcunha|Clube de futebol}}}\n| imagem = {{{escudo|{{{imagem|}}}}}}\n| legenda = {{{legenda|}}}\n| alcunha = {{{alcunha|}}}\n| fundação = {{{fundação|}}}\n| estádio = {{{estádio|}}}\n| capacidade = {{{capacidade|}}}\n| localização = {{{localização|}}}\n| treinador = {{{treinador|}}}\n| liga = {{{liga|}}}\n| site = {{{site|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Clube de futebol}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Clube_de_futebol\n| nome = Clube Atlético Exemplo\n| alcunha = Tricolor\n| fundação = 1910\n| estádio = Estádio Municipal\n| liga = Campeonato Nacional\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "alcunha",
      "escudo",
      "imagem",
      "legenda",
      "fundação",
      "estádio",
      "capacidade",
      "localização",
      "treinador",
      "liga",
      "site"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-montanha",
    "name": "Info/Montanha",
    "description": "Ficha geográfica para montanhas, picos, serras e vulcões",
    "content": "<includeonly>{{Infobox montanha\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{cordilheira|Montanha}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| altitude = {{{altitude|}}}\n| país = {{{país|}}}\n| localização = {{{localização|}}}\n| cordilheira = {{{cordilheira|}}}\n| coordenadas = {{{coordenadas|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Montanha}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Montanha\n| nome = Pico da Neblina\n| altitude = 2 995,3 m\n| país = Brasil\n| localização = Amazonas\n| cordilheira = Serra do Imeri\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "cordilheira",
      "imagem",
      "legenda",
      "altitude",
      "país",
      "localização",
      "coordenadas"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-rio",
    "name": "Info/Rio",
    "description": "Ficha hidrográfica para rios, bacias e cursos de água",
    "content": "<includeonly>{{Infobox rio\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{bacia|Curso de água}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| país = {{{país|}}}\n| comprimento = {{{comprimento|}}}\n| bacia = {{{bacia|}}}\n| nascente = {{{nascente|}}}\n| foz = {{{foz|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Rio}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Rio\n| nome = Rio Tietê\n| país = Brasil\n| comprimento = 1 100 km\n| nascente = Salesópolis (SP)\n| foz = Rio Paraná\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "bacia",
      "imagem",
      "legenda",
      "país",
      "comprimento",
      "nascente",
      "foz"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citar-podcast",
    "name": "Citar podcast",
    "description": "Formata referências a episódios de podcasts e programas de áudio digital",
    "content": "<includeonly><span class=\"mw-citation text-xs\">{{#if:{{{anfitrião|{{{autor|}}}}}}|{{{anfitrião|{{{autor}}}}}}. |}}{{#if:{{{url|}}}|«[{{{url}}} {{{título|{{{titulo|Episódio de podcast}}}}}}]»|«{{{título|{{{titulo|Episódio de podcast}}}}}}»}}{{#if:{{{podcast|{{{obra|}}}}}}| (Podcast). ''{{{podcast|{{{obra}}}}}}''| (Podcast)}}{{#if:{{{publicado|}}}|. {{{publicado}}}|}}{{#if:{{{data|}}}|, {{{data}}}|}}{{#if:{{{acessodata|}}}|. Consultado em {{{acessodata}}}|}}.</span></includeonly><noinclude>\nEquivalente à `{{Citar podcast}}` / `{{Cite podcast}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n<ref>{{Citar_podcast|anfitrião=Ana Silva|título=História das Ferrovias|podcast=Ciência em Movimento|data=2026|url=https://exemplo.com/ep1}}</ref>\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "anfitrião",
      "autor",
      "url",
      "título",
      "titulo",
      "podcast",
      "obra",
      "publicado",
      "data",
      "acessodata"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citar-relatorio",
    "name": "Citar relatório",
    "description": "Formata referências de relatórios técnicos, institucionais e balanços anuais",
    "content": "<includeonly><span class=\"mw-citation text-xs\">{{#if:{{{autor|}}}|{{{autor}}}. |}}{{#if:{{{url|}}}|''[{{{url}}} {{{título|{{{titulo|Relatório técnico}}}}}}]''|''{{{título|{{{titulo|Relatório técnico}}}}}}''}}{{#if:{{{publicado|{{{instituição|}}}}}}| (Relatório). {{{publicado|{{{instituição}}}}}}| (Relatório)}}{{#if:{{{data|{{{ano|}}}}}}|, {{{data|{{{ano}}}}}}|}}{{#if:{{{páginas|}}}|, p. {{{páginas}}}|}}{{#if:{{{acessodata|}}}|. Consultado em {{{acessodata}}}|}}.</span></includeonly><noinclude>\nEquivalente à `{{Citar relatório}}` / `{{Cite report}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n<ref>{{Citar_relatório|autor=CPTM|título=Relatório Integrado da Administração 2024|publicado=Governo do Estado de São Paulo|ano=2025}}</ref>\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "autor",
      "url",
      "título",
      "titulo",
      "publicado",
      "instituição",
      "data",
      "ano",
      "páginas",
      "acessodata"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citar-conferencia",
    "name": "Citar conferência",
    "description": "Formata citações de anais de congressos, simpósios e palestras acadêmicas",
    "content": "<includeonly><span class=\"mw-citation text-xs\">{{#if:{{{autor|}}}|{{{autor}}}. |}}{{#if:{{{url|}}}|«[{{{url}}} {{{título|{{{titulo|Artigo em conferência}}}}}}]»|«{{{título|{{{titulo|Artigo em conferência}}}}}}»}}{{#if:{{{conferência|{{{evento|}}}}}}|. In: ''{{{conferência|{{{evento}}}}}}''|}}{{#if:{{{local|}}}|, {{{local}}}|}}{{#if:{{{ano|{{{data|}}}}}}|, {{{ano|{{{data}}}}}}|}}{{#if:{{{páginas|}}}|, p. {{{páginas}}}|}}.</span></includeonly><noinclude>\nEquivalente à `{{Citar conferência}}` / `{{Cite conference}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n<ref>{{Citar_conferência|autor=Souza, L.|título=Sinalização Ferroviária Moderna|conferência=Simpósio Brasileiro de Transportes|local=São Paulo|ano=2025}}</ref>\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "autor",
      "url",
      "título",
      "titulo",
      "conferência",
      "evento",
      "local",
      "ano",
      "data",
      "páginas"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-issn",
    "name": "ISSN",
    "description": "Cria ligação padronizada para consulta de periódicos pelo código ISSN no Portal ISSN",
    "content": "<includeonly><span class=\"text-xs font-mono\">[[ISSN]] [https://portal.issn.org/resource/ISSN/{{{1|0000-0000}}} {{{1|0000-0000}}}]</span></includeonly><noinclude>\nEquivalente à `{{ISSN}}` da Wikipédia para publicações seriadas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{ISSN|0028-0836}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-arxiv",
    "name": "ArXiv",
    "description": "Formata identificadores de pré-impressões científicas no repositório arXiv",
    "content": "<includeonly><span class=\"text-xs font-mono\">[[arXiv]]:[https://arxiv.org/abs/{{{1|2401.00001}}} {{{1|2401.00001}}}]</span></includeonly><noinclude>\nEquivalente à `{{arXiv}}` da Wikipédia para preprints de física, matemática e ciência da computação.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{ArXiv|1706.03762}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-oclc",
    "name": "OCLC",
    "description": "Cria ligação padronizada para registros bibliográficos no catálogo WorldCat (OCLC)",
    "content": "<includeonly><span class=\"text-xs font-mono\">[[OCLC]] [https://www.worldcat.org/oclc/{{{1|1}}} {{{1|1}}}]</span></includeonly><noinclude>\nEquivalente à `{{OCLC}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{OCLC|12345678}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-lccn",
    "name": "LCCN",
    "description": "Cria ligação para o número de controle da Biblioteca do Congresso dos EUA (LCCN)",
    "content": "<includeonly><span class=\"text-xs font-mono\">[[LCCN]] [https://lccn.loc.gov/{{{1|}}} {{{1|}}}]</span></includeonly><noinclude>\nEquivalente à `{{LCCN}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{LCCN|2001023456}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-sem-notas",
    "name": "Sem notas",
    "description": "Aviso editorial para artigos que possuem bibliografia geral mas não usam notas de rodapé inline",
    "content": "<includeonly>{{Ambox\n| tipo = estilo\n| título = Este artigo possui fontes, mas não utiliza [[Ajuda:Predefinições|notas de rodapé]] inline.\n| texto = Ajude a melhorar a verificabilidade associando cada afirmação à respectiva referência usando `<ref>...</ref>`.{{#if:{{{data|}}}| ''({{{data}}})''|}}\n}}</includeonly><noinclude>\nEquivalente à `{{Sem notas}}` / `{{No footnotes}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Sem_notas|data=novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-mais-notas",
    "name": "Mais notas",
    "description": "Aviso para artigos ou seções que precisam de citações adicionais para verificação",
    "content": "<includeonly>{{Ambox\n| tipo = conteudo\n| título = Este artigo ou seção necessita de fontes adicionais para verificação.\n| texto = Por favor, contribua acrescentando referências confiáveis às passagens sem citação.{{#if:{{{1|}}}| Seção indicada: '''{{{1}}}'''.|}}\n}}</includeonly><noinclude>\nEquivalente à `{{Mais notas}}` / `{{Refimprove}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Mais_notas|História recente}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-revisao",
    "name": "Revisão",
    "description": "Aviso de revisão ortográfica, gramatical e de precisão técnica",
    "content": "<includeonly>{{Ambox\n| tipo = estilo\n| título = Este artigo precisa passar por uma revisão editorial e ortográfica.\n| texto = Verifique a concordância, a formatação wikitexto e a precisão das informações apresentadas.{{#if:{{{1|}}}| Motivo: ''{{{1}}}''.|}}\n}}</includeonly><noinclude>\nEquivalente à `{{Revisão}}` / `{{Copy edit}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Revisão|Ajustar tempos verbais e ligações internas.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-em-traducao",
    "name": "Em tradução",
    "description": "Banner indicando que o artigo encontra-se em processo ativo de tradução de outro idioma",
    "content": "<includeonly>{{Ambox\n| tipo = aviso\n| título = Este artigo está atualmente '''em tradução'''{{#if:{{{idioma|{{{1|}}}}}}| a partir do idioma {{{idioma|{{{1}}}}}}|}}.\n| texto = A estrutura e o texto podem estar temporariamente incompletos enquanto o colaborador conclui a tradução.\n}}</includeonly><noinclude>\nEquivalente à `{{Em tradução}}` / `{{Under construction/translation}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Em_tradução|inglês}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "idioma",
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-evento-futuro",
    "name": "Evento futuro",
    "description": "Banner para eventos, lançamentos ou obras agendadas cujo cronograma pode ser alterado",
    "content": "<includeonly>{{Ambox\n| tipo = noticia\n| título = Este artigo aborda um '''evento futuro''' ou projeto planejado.\n| texto = Datas, características e especificações podem sofrer alterações conforme novas informações forem divulgadas.{{#if:{{{1|}}}| Previsão: {{{1}}}.|}}\n}}</includeonly><noinclude>\nEquivalente à `{{Evento futuro}}` / `{{Future event}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Evento_futuro|Previsão de entrega em 2028}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-corrigir",
    "name": "Corrigir",
    "description": "Sinaliza que o texto contém erros factuais ou incongruências que exigem correção",
    "content": "<includeonly>{{Ambox\n| tipo = grave\n| título = O texto desta página pode conter imprecisões que necessitam de correção.\n| texto = {{#if:{{{1|}}}|Problema apontado: {{{1}}}|Compare as declarações com fontes independentes e corrija os dados inconsistentes.}}\n}}</includeonly><noinclude>\nEquivalente à `{{Corrigir}}` / `{{Disputed}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Corrigir|Verificar os números de extensão da linha no trecho sul.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-vda",
    "name": "VDA",
    "description": "Aviso urgente de suspeita de Violação de Direitos Autorais (VDA)",
    "content": "<includeonly>{{Ambox\n| tipo = grave\n| título = Suspeita de '''Violação de Direitos Autorais (VDA)'''\n| texto = Partes deste conteúdo podem ter sido copiadas sem licença compatível (CC BY-SA 4.0).{{#if:{{{url|{{{1|}}}}}}| Fonte apontada: {{{url|{{{1}}}}}}|}} Utilize a página de discussão ou reescreva com suas próprias palavras.\n}}</includeonly><noinclude>\nEquivalente à `{{VDA}}` / `{{Copyvio}}` da Wikipédia lusófona.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{VDA|url=https://exemplo.com/texto-original}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "url",
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-spam",
    "name": "Spam",
    "description": "Sinaliza uso excessivo de ligações promocionais ou propaganda comercial",
    "content": "<includeonly>{{Ambox\n| tipo = grave\n| título = Este artigo aparenta conter ligações ou linguagem de natureza promocional (spam).\n| texto = Remova links externos comerciais desnecessários e mantenha apenas referências enciclopédicas neutras.\n}}</includeonly><noinclude>\nEquivalente à `{{Spam}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Spam}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-sem-saida",
    "name": "Sem saída",
    "description": "Indica artigos sem ligações internas (wikilinks) para outras páginas do wiki",
    "content": "<includeonly>{{Ambox\n| tipo = estilo\n| título = Esta página possui poucos ou nenhum link interno para outros artigos.\n| texto = Ajude a integrar este conteúdo à rede de conhecimento do WikiWazzimaGiygg adicionando wikilinks `[[Termo]]` relevantes.\n}}</includeonly><noinclude>\nEquivalente à `{{Sem saída}}` / `{{Dead end}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Sem_saída}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-multiplos-problemas",
    "name": "Múltiplos problemas",
    "description": "Agrupa múltiplos avisos editoriais em uma única caixa compacta no topo do artigo",
    "content": "<includeonly>{{Ambox\n| tipo = conteudo\n| título = Esta página apresenta múltiplos pontos de melhoria editorial:\n| texto = {{#if:{{{1|}}}|{{{1}}}|Verifique a presença de fontes verificáveis, formatação wiki, categorização e imparcialidade do texto.}}\n}}</includeonly><noinclude>\nEquivalente à `{{Múltiplos problemas}}` / `{{Multiple issues}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Múltiplos_problemas|Falta de citações inline e seções desatualizadas desde 2024.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-converter",
    "name": "Converter",
    "description": "Exibe valores numéricos com suas unidades originais e equivalência convertida entre parênteses",
    "content": "<includeonly><span>{{{1|0}}} {{{2|km}}}{{#if:{{{3|}}}| ({{#switch:{{lc:{{{2}}}}}|km={{#expr:{{{1|0}}}*0.621371}} mi|mi={{#expr:{{{1|0}}}*1.60934}} km|m={{#expr:{{{1|0}}}*3.28084}} ft|ft={{#expr:{{{1|0}}}*0.3048}} m|kg={{#expr:{{{1|0}}}*2.20462}} lb|lb={{#expr:{{{1|0}}}*0.453592}} kg|#default={{{3}}}}})|}}</span></includeonly><noinclude>\nEquivalente à `{{Converter}}` / `{{Convert}}` da Wikipédia para exibir medidas em unidades métricas e imperiais.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Converter|100|km|mi}}\n{{Converter|250|m|ft}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "2",
      "3"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-porcentagem",
    "name": "Porcentagem",
    "description": "Calcula e formata automaticamente a porcentagem entre um valor parcial e o total",
    "content": "<includeonly><span>{{#expr:({{{1|0}}}/{{{2|1}}})*100}}%</span></includeonly><noinclude>\nEquivalente à `{{Porcentagem}}` / `{{Percentage}}` da Wikipédia usando `{{#expr:...}}`.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Porcentagem|45|100}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-aumento",
    "name": "Aumento",
    "description": "Seta verde de tendência positiva (aumento / crescimento) para tabelas e estatísticas",
    "content": "<includeonly><span class=\"inline-flex items-center gap-0.5 text-emerald-700 dark:text-emerald-400 font-semibold\" title=\"Aumento\">▲{{#if:{{{1|}}}| {{{1}}}|}}</span></includeonly><noinclude>\nEquivalente à `{{Aumento}}` / `{{Increase}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Aumento|+12,4%}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-diminuicao",
    "name": "Diminuição",
    "description": "Seta vermelha de tendência negativa (queda / redução) para tabelas e estatísticas",
    "content": "<includeonly><span class=\"inline-flex items-center gap-0.5 text-red-700 dark:text-red-400 font-semibold\" title=\"Redução\">▼{{#if:{{{1|}}}| {{{1}}}|}}</span></includeonly><noinclude>\nEquivalente à `{{Diminuição}}` / `{{Decrease}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Diminuição|-4,2%}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-estavel",
    "name": "Estável",
    "description": "Indicador azul de estabilidade (sem variação) para tabelas comparativas",
    "content": "<includeonly><span class=\"inline-flex items-center gap-0.5 text-blue-700 dark:text-blue-400 font-semibold\" title=\"Estável\">▬{{#if:{{{1|}}}| {{{1}}}|}}</span></includeonly><noinclude>\nEquivalente à `{{Estável}}` / `{{Steady}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Estável|0,0%}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-ordinal",
    "name": "Ordinal",
    "description": "Formata numerais ordinais em português (1.º, 2.ª) com tipografia adequada",
    "content": "<includeonly><span>{{{1|1}}}.{{#ifeq:{{lc:{{{2|m}}}}}|f|ª|º}}</span></includeonly><noinclude>\nEquivalente à `{{Ordinal}}` da Wikipédia lusófona.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Ordinal|7}} → 7.º\n{{Ordinal|12|f}} → 12.ª\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-duracao",
    "name": "Duração",
    "description": "Formata durações de faixas musicais, filmes e eventos no formato padronizado min:seg ou h:min:seg",
    "content": "<includeonly><span class=\"font-mono text-xs\">{{#if:{{{h|}}}|{{{h}}}:|}}{{{m|{{{1|0}}}}}}:{{{s|{{{2|00}}}}}}</span></includeonly><noinclude>\nEquivalente à `{{Duração}}` / `{{Duration}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Duração|m=3|s=45}}\n{{Duração|h=1|m=42|s=10}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "h",
      "m",
      "1",
      "s",
      "2"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-ipa",
    "name": "IPA",
    "description": "Formata transcrições fonéticas do Alfabeto Fonético Internacional (AFI/IPA)",
    "content": "<includeonly><span class=\"font-sans text-[13px] px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700\" title=\"Transcrição pelo Alfabeto Fonético Internacional (AFI/IPA)\">{{{1|/ˈwiki/}}}</span></includeonly><noinclude>\nEquivalente à `{{IPA}}` / `{{AFI}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{IPA|[kõpɐˈɲiɐ]}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-nihongo",
    "name": "Nihongo",
    "description": "Formata termos em língua japonesa exibindo português, kanji/kana e romanização Hepburn",
    "content": "<includeonly><span>{{{1|Termo}}}{{#if:{{{2|}}}| (<span lang=\"ja\">{{{2}}}</span>{{#if:{{{3|}}}|, ''{{{3}}}''|}}{{#if:{{{4|}}}|, {{{4}}}|}})|}}</span></includeonly><noinclude>\nEquivalente à `{{Nihongo}}` da Wikipédia para artigos de cultura, tecnologia e geografia japonesa.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Nihongo|Trem-bala|新幹線|Shinkansen}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "2",
      "3",
      "4"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-quimica",
    "name": "Química",
    "description": "Exibe fórmulas químicas com destaque tipográfico limpo em artigos científicos",
    "content": "<includeonly><span class=\"font-sans tracking-tight font-medium\">{{{1|H₂O}}}</span></includeonly><noinclude>\nEquivalente à `{{Química}}` / `{{Chem}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Química|H₂SO₄}}\n{{Química|CO₂}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-nota-de-rodape",
    "name": "Nota de rodapé",
    "description": "Cria uma nota explicativa estilizada separada das referências bibliográficas",
    "content": "<includeonly><sup class=\"text-[#0645ad] dark:text-[#6ba4ff] font-semibold\" title=\"{{{1|Nota explicativa}}}\">[nota{{#if:{{{n|}}}| {{{n}}}|}}]</sup></includeonly><noinclude>\nEquivalente à `{{Nota de rodapé}}` / `{{Efn}}` da Wikipédia para notas explicativas rápidas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nTexto do artigo{{Nota_de_rodapé|Valores referentes ao censo oficial.|n=1}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "n"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-caixa-de-texto",
    "name": "Caixa de texto",
    "description": "Cria uma caixa destacada genérica com título opcional e conteúdo formatado",
    "content": "<includeonly><div class=\"my-3 p-3.5 rounded border border-[#a2a9b1] dark:border-gray-700 bg-[#f8f9fa] dark:bg-gray-900 text-xs leading-relaxed\">{{#if:{{{título|}}}|<div class=\"font-serif font-bold text-sm text-gray-900 dark:text-gray-100 pb-1.5 mb-2 border-b border-gray-200 dark:border-gray-800\">{{{título}}}</div>|}}<div>{{{1|{{{texto|Conteúdo da caixa}}}}}}</div></div></includeonly><noinclude>\nEquivalente à `{{Caixa de texto}}` / `{{Quote box}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Caixa_de_texto|título=Resumo Histórico|texto=A ferrovia desempenhou papel central na industrialização paulista.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "título",
      "1",
      "texto"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-galeria",
    "name": "Galeria",
    "description": "Bloco estruturado para apresentar legendas e arquivos enviados ao wiki em grade visual",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-[#a2a9b1] dark:border-gray-700 bg-[#f8f9fa] dark:bg-gray-900 text-xs\"><div class=\"font-bold text-gray-800 dark:text-gray-200 mb-2\">🖼️ {{{título|Galeria de imagens}}}</div><div class=\"grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2\">{{{1|}}}</div></div></includeonly><noinclude>\nEquivalente simplificado à `{{Galeria}}` da Wikipédia para organizar arquivos enviados via `Especial:Carregar_ficheiro`.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Galeria|título=Estações históricas|[[Ficheiro:Estacao.jpg]]}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "título",
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-lista-dobravel",
    "name": "Lista dobrável",
    "description": "Cria uma lista colapsável com título interativo usando elemento nativo details/summary",
    "content": "<includeonly><details class=\"my-2.5 border border-[#a2a9b1] dark:border-gray-700 rounded bg-[#f8f9fa] dark:bg-gray-900 text-xs\"><summary class=\"px-3 py-2 font-semibold text-gray-800 dark:text-gray-200 bg-[#eaecf0] dark:bg-gray-800 cursor-pointer select-none\">{{{título|{{{1|Lista expandível}}}}}}</summary><div class=\"p-3 leading-relaxed\">{{{conteúdo|{{{2|Nenhum item informado.}}}}}}</div></details></includeonly><noinclude>\nEquivalente à `{{Lista dobrável}}` / `{{Collapsible list}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Lista_dobrável|título=Estações da Linha 7-Rubi|conteúdo=Luz, Barra Funda, Água Branca, Lapa, Piqueri...}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "título",
      "1",
      "conteúdo",
      "2"
    ],
    "category": "Navegação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-observacao",
    "name": "Observação",
    "description": "Marcador inline \"Observação\" para votações, pedidos de eliminação e páginas de discussão",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded bg-sky-100 dark:bg-sky-950/60 text-sky-900 dark:text-sky-200 border border-sky-300 dark:border-sky-800 font-bold text-[11px]\">📝 Observação</span>{{#if:{{{1|}}}|: {{{1}}}|}}</includeonly><noinclude>\nEquivalente à `{{Observação}}` / `{{Note}}` da Wikipédia em discussões comunitárias.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Observação|Verifique também o histórico de revisões antes de fechar o pedido.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-duvida",
    "name": "Dúvida",
    "description": "Selo inline para levantar dúvidas pontuais em discussões editoriais e votações",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded bg-purple-100 dark:bg-purple-950/60 text-purple-900 dark:text-purple-200 border border-purple-300 dark:border-purple-800 font-bold text-[11px]\">❔ Dúvida</span>{{#if:{{{1|}}}|: {{{1}}}|}}</includeonly><noinclude>\nEquivalente à `{{Dúvida}}` / `{{Question}}` usada nas esplanadas e páginas de discussão da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Dúvida|Esta categoria deve ser subcategoria de Transportes em São Paulo?}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-mantenha",
    "name": "Mantenha",
    "description": "Voto/parecer \"Manter\" para Páginas para eliminar (PE) e debates de notoriedade",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-800 font-bold text-[11px]\">✔ Manter</span>{{#if:{{{1|}}}| — {{{1}}}|}}</includeonly><noinclude>\nEquivalente à `{{Manter}}` / `{{Keep}}` usada em Páginas para eliminar na Wikipédia lusófona.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Mantenha|Notoriedade comprovada por fontes secundárias independentes.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-elimine",
    "name": "Elimine",
    "description": "Voto/parecer \"Eliminar\" para debates de Páginas para eliminar (PE)",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-100 dark:bg-red-950/60 text-red-900 dark:text-red-200 border border-red-300 dark:border-red-800 font-bold text-[11px]\">✖ Eliminar</span>{{#if:{{{1|}}}| — {{{1}}}|}}</includeonly><noinclude>\nEquivalente à `{{Eliminar}}` / `{{Delete}}` usada em Páginas para eliminar na Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Elimine|Conteúdo promocional sem fontes independentes.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-arquivado",
    "name": "Arquivado",
    "description": "Banner cinza indicando que uma discussão ou votação foi arquivada e não deve ser editada",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border border-gray-300 dark:border-gray-700 bg-[#eaecf0] dark:bg-gray-800/80 text-xs text-gray-800 dark:text-gray-200\"><div class=\"font-bold\">🗄️ Discussão arquivada{{#if:{{{resultado|}}}| — Resultado: {{{resultado}}}|}}</div><div class=\"mt-1 text-[11px] opacity-85\">{{{1|Esta página ou seção contém um debate encerrado. Por favor, não modifique o histórico desta discussão.}}}</div></div></includeonly><noinclude>\nEquivalente à `{{Arquivado}}` / `{{Archive top}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Arquivado|resultado=Consenso pela manutenção do artigo|Proposta encerrada após 7 dias de debate.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "resultado",
      "1"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-votacao-encerrada",
    "name": "Votação encerrada",
    "description": "Aviso formal de encerramento de votação, consenso ou deliberação do Conselho de Arbitragem",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border border-indigo-300 dark:border-indigo-800 bg-indigo-50/80 dark:bg-indigo-950/30 text-xs text-indigo-950 dark:text-indigo-200\"><div class=\"font-bold\">🏛️ Votação / Deliberação encerrada{{#if:{{{resultado|{{{1|}}}}}}| — {{{resultado|{{{1}}}}}}|}}</div>{{#if:{{{2|}}}|<div class=\"mt-1\">{{{2}}}</div>|}}</div></includeonly><noinclude>\nEquivalente à `{{Votação encerrada}}` da Wikipédia lusófona.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Votação_encerrada|Aprovada por consenso|Implementação imediata pelos administradores.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "resultado",
      "1",
      "2"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-bloqueado",
    "name": "Bloqueado",
    "description": "Aviso oficial exibido em páginas de usuário ou discussão indicando bloqueio administrativo ativo",
    "content": "<includeonly><div class=\"my-3 p-3.5 rounded border border-red-400 dark:border-red-800 border-l-[6px] border-l-red-600 bg-red-50/90 dark:bg-red-950/40 text-xs text-red-950 dark:text-red-200 flex items-start gap-3 shadow-2xs\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">⛔</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Esta conta está bloqueada de editar{{#if:{{{prazo|}}}| ({{{prazo}}})|}}</div><div class=\"mt-1 leading-relaxed\">{{#if:{{{motivo|{{{1|}}}}}}|'''Motivo:''' {{{motivo|{{{1}}}}}}. |}}Caso deseje contestar ou solicitar revisão administrativa, utilize [[Especial:Pedidos_de_desbloqueio|Pedidos de desbloqueio]] ou adicione <code>{{Pedido_de_desbloqueio}}</code> nesta página de discussão.{{#if:{{{administrador|}}}| <span class=\"opacity-80\">(Aplicado por '''{{{administrador}}}'''{{#if:{{{data|}}}| em {{{data}}}|}})</span>|}}</div></div></div>[[Categoria:Usuários bloqueados]]</includeonly><noinclude>\nPredefinição administrativa padrão para notificar bloqueios aplicados por Sysops.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Bloqueado|motivo=Vandalismo recorrente após avisos|prazo=7 dias|administrador=Administrador|data=30/11/2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "prazo",
      "motivo",
      "1",
      "administrador",
      "data"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-desbloqueado",
    "name": "Desbloqueado",
    "description": "Registro administrativo informando o levantamento ou revogação de um bloqueio anterior",
    "content": "<includeonly><div class=\"my-3 p-3.5 rounded border border-emerald-300 dark:border-emerald-800 border-l-[6px] border-l-emerald-600 bg-emerald-50/85 dark:bg-emerald-950/30 text-xs text-emerald-950 dark:text-emerald-200 flex items-start gap-3 shadow-2xs\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">🔓</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Conta desbloqueada após revisão administrativa</div><div class=\"mt-1 leading-relaxed\">{{#if:{{{motivo|{{{1|}}}}}}|'''Parecer:''' {{{motivo|{{{1}}}}}}. |O bloqueio anterior foi revogado e os privilégios regulares de edição foram restabelecidos.}}{{#if:{{{administrador|}}}| <span class=\"opacity-80\">— Analisado por '''{{{administrador}}}'''{{#if:{{{data|}}}| em {{{data}}}|}}.</span>|}}</div></div></div></includeonly><noinclude>\nSubstitui ou complementa `{{Bloqueado}}` após deferimento em [[Especial:Pedidos_de_desbloqueio]].\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Desbloqueado|motivo=Esclarecimentos aceitos e compromisso com as políticas editoriais|administrador=Administrador|data=30/11/2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "motivo",
      "1",
      "administrador",
      "data"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-pedido-de-desbloqueio",
    "name": "Pedido de desbloqueio",
    "description": "Caixa de contestação e pedido formal de desbloqueio em página de discussão do usuário",
    "content": "<includeonly><div class=\"my-3 p-3.5 rounded border border-amber-400 dark:border-amber-800 border-l-[6px] border-l-amber-600 bg-amber-50/90 dark:bg-amber-950/35 text-xs text-amber-950 dark:text-amber-100 space-y-1.5 shadow-2xs\"><div class=\"font-bold text-sm flex items-center justify-between gap-2\"><span>⚖️ Pedido de revisão de bloqueio</span><span class=\"px-2 py-0.5 rounded bg-amber-200/80 dark:bg-amber-900/70 text-[10px] font-semibold\">{{{status|Aguardando administrador}}}</span></div><div class=\"leading-relaxed\">'''Justificativa apresentada:''' {{{justificativa|{{{1|Solicito reavaliação do bloqueio aplicado a esta conta.}}}}}}</div><div class=\"text-[11px] opacity-85\">Acompanhe ou protocole formalmente em [[Especial:Pedidos_de_desbloqueio]].</div></div></includeonly><noinclude>\nEquivalente à `{{Pedido de desbloqueio}}` / `{{Unblock}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Pedido_de_desbloqueio|justificativa=O bloqueio ocorreu por engano de rede compartilhada.|status=Em análise}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "status",
      "justificativa",
      "1"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-aviso-de-vandalismo",
    "name": "Aviso de vandalismo",
    "description": "Notificação graduada de níveis 1 a 4 para edições improdutivas ou vandalismo em páginas de discussão",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border border-amber-300 dark:border-amber-800 border-l-[6px] border-l-amber-500 bg-amber-50/80 dark:bg-amber-950/30 text-xs text-amber-950 dark:text-amber-100 flex items-start gap-2.5\"><span class=\"text-base leading-none shrink-0 mt-0.5\">{{#switch:{{{nível|1}}}|3|4=🚨|#default=⚠️}}</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold\">Aviso editorial (Nível {{{nível|1}}})</div><div class=\"mt-0.5 leading-relaxed\">{{#switch:{{{nível|1}}}|1=Suas alterações recentes{{#if:{{{página|{{{1|}}}}}}| em '''[[{{{página|{{{1}}}}}}]]'''|}} foram revertidas por não seguirem o formato enciclopédico. Utilize uma página de testes para experimentos.|2=Por favor, interrompa a remoção ou adulteração injustificada de conteúdo{{#if:{{{página|{{{1|}}}}}}| em '''[[{{{página|{{{1}}}}}}]]'''|}}. Novas ocorrências poderão gerar advertência formal.|3=Esta é uma advertência formal contra vandalismo{{#if:{{{página|{{{1|}}}}}}| em '''[[{{{página|{{{1}}}}}}]]'''|}}. A reincidência levará ao bloqueio da conta por um administrador.|4=Este é seu último aviso. Se continuar realizando edições destrutivas{{#if:{{{página|{{{1|}}}}}}| em '''[[{{{página|{{{1}}}}}}]]'''|}}, sua conta será bloqueada sem novos avisos.|Suas edições recentes{{#if:{{{página|{{{1|}}}}}}| em '''[[{{{página|{{{1}}}}}}]]'''|}} foram revertidas pela moderação.}}</div></div></div></includeonly><noinclude>\nEquivalente às predefinições `{{Bv-vandalismo}}` / `{{Uw-vandalism1..4}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Aviso_de_vandalismo|nível=1|página=CPTM}}\n{{Aviso_de_vandalismo|nível=3|página=Página_principal}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "nível",
      "página",
      "1"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-ultimo-aviso",
    "name": "Último aviso",
    "description": "Advertência administrativa final antes da aplicação de bloqueio na conta",
    "content": "<includeonly><div class=\"my-3 p-3.5 rounded border border-red-400 dark:border-red-800 border-l-[6px] border-l-red-600 bg-red-50/90 dark:bg-red-950/35 text-xs text-red-950 dark:text-red-200 flex items-start gap-2.5\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">🛑</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Última advertência antes de bloqueio</div><div class=\"mt-0.5 leading-relaxed\">A próxima edição em desacordo com as políticas editoriais{{#if:{{{página|}}}| em '''[[{{{página}}}]]'''|}} resultará no bloqueio imediato de edição.{{#if:{{{motivo|{{{1|}}}}}}| '''Motivo:''' {{{motivo|{{{1}}}}}}.|}}</div></div></div></includeonly><noinclude>\nEquivalente à `{{Último aviso}}` / `{{Uw-vandalism4im}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Último_aviso|página=CPTM|motivo=Remoção reiterada de conteúdo referenciado}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "página",
      "motivo",
      "1"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-guerra-de-edicoes",
    "name": "Guerra de edições",
    "description": "Aviso administrativo sobre reversões sucessivas e violação da regra das três reversões (R3R)",
    "content": "<includeonly><div class=\"my-3 p-3.5 rounded border border-orange-400 dark:border-orange-800 border-l-[6px] border-l-orange-600 bg-orange-50/90 dark:bg-orange-950/35 text-xs text-orange-950 dark:text-orange-200 flex items-start gap-2.5\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">⚔️</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Aviso de Guerra de Edições (R3R)</div><div class=\"mt-0.5 leading-relaxed\">Evite realizar reversões contínuas{{#if:{{{página|{{{1|}}}}}}| na página '''[[{{{página|{{{1}}}}}}]]'''|}}. Busque consenso na página de discussão antes de novas alterações; a continuidade do conflito pode acarretar proteção do artigo ou bloqueio preventivo.</div></div></div></includeonly><noinclude>\nEquivalente à `{{Guerra de edições}}` / `{{Uw-3rr}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Guerra_de_edições|página=Artigo_em_Disputa}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "página",
      "1"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-fantoche-confirmado",
    "name": "Fantoche confirmado",
    "description": "Selo oficial de CheckUser atestando conta alternativa (sockpuppet) confirmada por auditoria técnica",
    "content": "<includeonly><div class=\"my-3 p-3.5 rounded border border-rose-400 dark:border-rose-800 border-l-[6px] border-l-rose-700 bg-rose-50/90 dark:bg-rose-950/40 text-xs text-rose-950 dark:text-rose-200 flex items-start gap-3 shadow-2xs\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">🎭</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Conta fantoche (sockpuppet) confirmada por CheckUser</div><div class=\"mt-1 leading-relaxed\">Verificação técnica em [[Especial:CheckUser|Verificação de Contas]] confirmou vínculo irregular desta conta{{#if:{{{mestre|{{{1|}}}}}}| com a conta principal '''[[Usuário:{{{mestre|{{{1}}}}}}|{{{mestre|{{{1}}}}}}]]'''|}}.{{#if:{{{caso|}}}| Caso registrado: '''{{{caso}}}'''.|}}{{#if:{{{verificador|}}}| Auditado por '''{{{verificador}}}'''.|}}</div></div></div>[[Categoria:Usuários bloqueados]]</includeonly><noinclude>\nEquivalente à `{{Fantoche confirmado}}` / `{{Sockpuppet|proven}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Fantoche_confirmado|mestre=ContaPrincipal|caso=SPI-2026-01|verificador=Burocrata Fundador}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "mestre",
      "1",
      "caso",
      "verificador"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-investigacao-de-fantoche",
    "name": "Investigação de fantoche",
    "description": "Aviso de investigação de contas múltiplas (SPI / CheckUser) em andamento",
    "content": "<includeonly><div class=\"my-3 p-3.5 rounded border border-purple-300 dark:border-purple-800 border-l-[6px] border-l-purple-600 bg-purple-50/85 dark:bg-purple-950/35 text-xs text-purple-950 dark:text-purple-200 flex items-start gap-3\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">🕵️</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Investigação técnica de fantoches em curso</div><div class=\"mt-0.5 leading-relaxed\">Esta conta encontra-se em análise no módulo [[Especial:CheckUser|CheckUser]]{{#if:{{{caso|{{{1|}}}}}}| (Caso '''{{{caso|{{{1}}}}}}''')|}}. Status atual: '''{{{status|Sob verificação}}}'''.</div></div></div></includeonly><noinclude>\nEquivalente à `{{Suspeita de fantoche}}` / `{{Sockpuppet|investigate}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Investigação_de_fantoche|caso=SPI-2026-04|status=Aguardando evidências técnicas}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "caso",
      "1",
      "status"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-direitos-concedidos",
    "name": "Direitos concedidos",
    "description": "Notificação formal de ação de Burocrata informando atribuição de grupos e privilégios",
    "content": "<includeonly><div class=\"my-3 p-3.5 rounded border border-purple-300 dark:border-purple-800 border-l-[6px] border-l-purple-600 bg-purple-50/90 dark:bg-purple-950/35 text-xs text-purple-950 dark:text-purple-100 flex items-start gap-3 shadow-2xs\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">🎖️</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Atribuição de estatuto de usuário (Ação de Burocrata)</div><div class=\"mt-1 leading-relaxed\">O usuário '''{{{usuário|{{PAGENAME}}}}}''' recebeu o estatuto de '''{{{grupo|{{{1|administrador}}}}}}'''{{#if:{{{prazo|}}}| (vigência: {{{prazo}}})|}}{{#if:{{{burocrata|}}}| por decisão do burocrata '''{{{burocrata}}}'''|}}.{{#if:{{{motivo|}}}| '''Justificativa:''' {{{motivo}}}.|}} Consulte o registro em [[Especial:Administração]].</div></div></div></includeonly><noinclude>\nNotifica na página de discussão do colaborador a concessão de privilégios por um Burocrata.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Direitos_concedidos|usuário=NomeDoEditor|grupo=reversor|burocrata=Burocrata Fundador|prazo=Indefinido|motivo=Atuação exemplar no combate ao vandalismo}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "usuário",
      "grupo",
      "1",
      "prazo",
      "burocrata",
      "motivo"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-direitos-revogados",
    "name": "Direitos revogados",
    "description": "Notificação formal de ação de Burocrata comunicando remoção ou expiração de privilégios",
    "content": "<includeonly><div class=\"my-3 p-3.5 rounded border border-slate-400 dark:border-slate-700 border-l-[6px] border-l-slate-600 bg-slate-100/90 dark:bg-slate-800/75 text-xs text-slate-900 dark:text-slate-200 flex items-start gap-3\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">📜</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Revogação de estatuto de usuário (Ação de Burocrata)</div><div class=\"mt-1 leading-relaxed\">O estatuto de '''{{{grupo|{{{1|administrador}}}}}}''' atribuído a '''{{{usuário|{{PAGENAME}}}}}''' foi removido{{#if:{{{burocrata|}}}| pelo burocrata '''{{{burocrata}}}'''|}}.{{#if:{{{motivo|}}}| '''Motivo:''' {{{motivo}}}.|}} Registro auditável em [[Especial:Administração]].</div></div></div></includeonly><noinclude>\nDocumenta a retirada ou expiração de estatutos de usuário pela equipe de Burocratas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Direitos_revogados|usuário=NomeDoEditor|grupo=eliminador|burocrata=Burocrata Fundador|motivo=A pedido do próprio usuário}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "grupo",
      "1",
      "usuário",
      "burocrata",
      "motivo"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-pedido-de-burocrata",
    "name": "Pedido de burocrata",
    "description": "Ficha formal para solicitações dirigidas aos Burocratas (estatutos, bandeira de bot, renomeação)",
    "content": "<includeonly><div class=\"my-3 p-3.5 rounded border border-purple-300 dark:border-purple-800 bg-purple-50/70 dark:bg-purple-950/30 text-xs text-purple-950 dark:text-purple-100 space-y-1.5\"><div class=\"flex flex-wrap items-center justify-between gap-2 font-bold text-sm\"><span>🏛️ Pedido aos Burocratas — {{{tipo|Atribuição de estatuto}}}</span><span class=\"px-2 py-0.5 rounded bg-purple-200 dark:bg-purple-900 text-[10px] font-semibold\">{{{status|Pendente}}}</span></div><div>'''Conta solicitante/alvo:''' {{{usuário|Não informado}}}</div><div>'''Justificativa:''' {{{justificativa|{{{1|Sem justificativa detalhada.}}}}}}</div></div></includeonly><noinclude>\nPadroniza pedidos encaminhados aos Burocratas na wiki.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Pedido_de_burocrata|tipo=Bandeira de robô (Bot)|usuário=WikiBotBR|status=Em análise|justificativa=Automação de manutenção de categorias e links quebrados.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "tipo",
      "status",
      "usuário",
      "justificativa",
      "1"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-conta-renomeada",
    "name": "Conta renomeada",
    "description": "Aviso oficial de Burocrata registrando a alteração de nome de usuário",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border border-indigo-300 dark:border-indigo-800 bg-indigo-50/80 dark:bg-indigo-950/30 text-xs text-indigo-950 dark:text-indigo-200 flex items-start gap-2.5\"><span class=\"text-base leading-none shrink-0 mt-0.5\">🪪</span><div>'''Renomeação de conta (Ação de Burocrata):''' O nome de usuário '''{{{antigo|{{{1|AntigoNome}}}}}}''' foi oficialmente renomeado para '''[[Usuário:{{{novo|{{{2|NovoNome}}}}}}|{{{novo|{{{2|NovoNome}}}}}}]]'''{{#if:{{{burocrata|}}}| por '''{{{burocrata}}}'''|}}{{#if:{{{data|}}}| em {{{data}}}|}}.</div></div></includeonly><noinclude>\nEquivalente à `{{Conta renomeada}}` / `{{Renamed user}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Conta_renomeada|antigo=Editor123|novo=EditorOficial|burocrata=Burocrata Fundador|data=30/11/2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "antigo",
      "1",
      "novo",
      "2",
      "burocrata",
      "data"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-bot",
    "name": "Bot",
    "description": "Caixa identificadora oficial para páginas de usuário de robôs autorizados por Burocratas",
    "content": "<includeonly><div class=\"my-3 p-3.5 rounded border border-slate-300 dark:border-slate-700 border-l-[6px] border-l-slate-600 bg-[#f8f9fa] dark:bg-gray-900 text-xs text-gray-800 dark:text-gray-200 flex items-start gap-3\"><span class=\"text-2xl leading-none shrink-0\">🤖</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Esta é uma conta de Robô (Bot) autorizada</div><div class=\"mt-1 leading-relaxed\">Esta conta executa tarefas automatizadas no WikiWazzimaGiygg sob supervisão de '''[[Usuário:{{{operador|{{{1|Operador}}}}}}|{{{operador|{{{1|Operador}}}}}}]]'''.{{#if:{{{função|}}}| '''Função:''' {{{função}}}.|}}{{#if:{{{aprovado_por|}}}| Bandeira aprovada pelo burocrata '''{{{aprovado_por}}}'''.|}}</div></div></div>[[Categoria:Robôs do WikiWazzimaGiygg]]</includeonly><noinclude>\nEquivalente à `{{Bot}}` da Wikipédia para identificar contas automatizadas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Bot|operador=Burocrata Fundador|função=Padronização automática de categorias e referências|aprovado_por=Burocrata Fundador}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "operador",
      "1",
      "função",
      "aprovado_por"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-administrador",
    "name": "Administrador",
    "description": "Userbox / selo oficial para páginas de usuário de Administradores (Sysops) ativos",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border border-blue-300 dark:border-blue-800 bg-blue-50/90 dark:bg-blue-950/35 text-xs text-blue-950 dark:text-blue-100 inline-flex items-center gap-2.5 shadow-2xs\"><span class=\"text-xl leading-none\">🛡️</span><div><div class=\"font-bold\">Administrador (Sysop) do WikiWazzimaGiygg</div><div class=\"text-[11px] opacity-85\">{{#if:{{{desde|}}}|Ativo desde {{{desde}}}. |}}Possui acesso às ferramentas de proteção, bloqueio e moderação em [[Especial:Administração]].</div></div></div></includeonly><noinclude>\nSelo identificador de Administrador (Sysop) para páginas pessoais de usuário.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Administrador|desde=Novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "desde"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-burocrata",
    "name": "Burocrata",
    "description": "Userbox / selo oficial para páginas de usuário de Burocratas ativos",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border border-purple-300 dark:border-purple-800 bg-purple-50/90 dark:bg-purple-950/35 text-xs text-purple-950 dark:text-purple-100 inline-flex items-center gap-2.5 shadow-2xs\"><span class=\"text-xl leading-none\">👑</span><div><div class=\"font-bold\">Burocrata do WikiWazzimaGiygg</div><div class=\"text-[11px] opacity-85\">{{#if:{{{desde|}}}|Ativo desde {{{desde}}}. |}}Autorizado a gerir estatutos de usuários, bandeiras de robô e governança técnica.</div></div></div></includeonly><noinclude>\nSelo identificador de Burocrata para páginas pessoais de usuário.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Burocrata|desde=Novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "desde"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-pagina-restaurada",
    "name": "Página restaurada",
    "description": "Aviso administrativo na página de discussão informando restauração após eliminação anterior",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border border-emerald-300 dark:border-emerald-800 bg-emerald-50/80 dark:bg-emerald-950/30 text-xs text-emerald-950 dark:text-emerald-200 flex items-start gap-2.5\"><span class=\"text-base leading-none shrink-0 mt-0.5\">♻️</span><div>'''Página restaurada:''' Este artigo foi restabelecido após pedido de revisão{{#if:{{{administrador|}}}| por '''{{{administrador}}}'''|}}{{#if:{{{data|}}}| em {{{data}}}|}}.{{#if:{{{motivo|{{{1|}}}}}}| '''Justificativa:''' {{{motivo|{{{1}}}}}}.|}}</div></div></includeonly><noinclude>\nRegistra na página de discussão que o artigo foi restaurado por um Eliminador ou Administrador.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Página_restaurada|motivo=Novas fontes independentes comprovam notoriedade|administrador=Administrador|data=30/11/2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "administrador",
      "data",
      "motivo",
      "1"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-historico-unido",
    "name": "Histórico unido",
    "description": "Registro administrativo documentando fusão de históricos de revisões entre páginas",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border border-blue-300 dark:border-blue-800 bg-blue-50/80 dark:bg-blue-950/30 text-xs text-blue-950 dark:text-blue-200 flex items-start gap-2.5\"><span class=\"text-base leading-none shrink-0 mt-0.5\">🔀</span><div>'''Fusão de histórico:''' As revisões de '''[[{{{origem|{{{1|Artigo_origem}}}}}}]]''' foram unificadas nesta página para preservação da atribuição CC BY-SA 4.0{{#if:{{{administrador|}}}| pelo administrador '''{{{administrador}}}'''|}}{{#if:{{{data|}}}| em {{{data}}}|}}.</div></div></includeonly><noinclude>\nEquivalente à `{{Histórico unido}}` / `{{Histmerge}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Histórico_unido|origem=CPTM_antigo|administrador=Administrador|data=30/11/2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "origem",
      "1",
      "administrador",
      "data"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-revisao-eliminada",
    "name": "Revisão eliminada",
    "description": "Aviso de supressão administrativa de revisão por VDA grave, ataque pessoal ou sigilo LGPD",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border border-rose-300 dark:border-rose-800 bg-rose-50/80 dark:bg-rose-950/30 text-xs text-rose-950 dark:text-rose-200 flex items-start gap-2.5\"><span class=\"text-base leading-none shrink-0 mt-0.5\">🕶️</span><div>'''Supressão de revisão (RevDelete):''' Uma ou mais revisões históricas desta página{{#if:{{{revisão|}}}| (<code>{{{revisão}}}</code>)|}} foram ocultadas do histórico público{{#if:{{{motivo|{{{1|}}}}}}| por motivo de: '''{{{motivo|{{{1}}}}}}'''|}}.{{#if:{{{administrador|}}}| Ação registrada por '''{{{administrador}}}'''.|}}</div></div></includeonly><noinclude>\nDocumenta ações de eliminação/ocultação seletiva de revisões (RevDelete / Oversight).\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Revisão_eliminada|revisão=rev_12345|motivo=Remoção de dados pessoais expostos indevidamente (LGPD)|administrador=Burocrata Fundador}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "revisão",
      "motivo",
      "1",
      "administrador"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-acao-lgpd",
    "name": "Ação LGPD",
    "description": "Registro administrativo de atendimento de pedido de privacidade, anonimização ou eliminação (LGPD)",
    "content": "<includeonly><div class=\"my-3 p-3.5 rounded border border-emerald-400 dark:border-emerald-800 border-l-[6px] border-l-emerald-600 bg-emerald-50/85 dark:bg-emerald-950/30 text-xs text-emerald-950 dark:text-emerald-200 space-y-1 shadow-2xs\"><div class=\"flex flex-wrap items-center justify-between gap-2 font-bold text-sm\"><span>🔐 Registro de Conformidade LGPD{{#if:{{{protocolo|}}}| — Protocolo {{{protocolo}}}|}}</span><span class=\"px-2 py-0.5 rounded bg-emerald-200 dark:bg-emerald-900 text-[10px]\">{{{status|Atendido}}}</span></div><div class=\"leading-relaxed\">'''Tipo de solicitação:''' {{{tipo|Anonimização / Acesso a dados}}}{{#if:{{{encarregado|}}}| · '''Encarregado (DPO) / Responsável:''' {{{encarregado}}}|}}. Consulte [[Especial:Privacidade]] ou [[Wiki:Política_de_Privacidade]].</div></div></includeonly><noinclude>\nSelo utilizado por administradores e burocratas ao documentar resoluções do painel Pedidos de LGPD.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Ação_LGPD|protocolo=LGPD-2026-09|tipo=Anonimização de conta|status=Concluído|encarregado=Encarregado DPO}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "protocolo",
      "status",
      "tipo",
      "encarregado"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-decisao-arbcom",
    "name": "Decisão ArbCom",
    "description": "Caixa oficial de deliberação, mediação ou sanção emitida pelo Conselho de Arbitragem",
    "content": "<includeonly><div class=\"my-3 p-3.5 rounded border border-indigo-400 dark:border-indigo-800 border-l-[6px] border-l-indigo-600 bg-indigo-50/90 dark:bg-indigo-950/35 text-xs text-indigo-950 dark:text-indigo-200 space-y-1 shadow-2xs\"><div class=\"font-bold text-sm\">⚖️ Deliberação do Conselho de Arbitragem (ArbCom){{#if:{{{caso|}}}| — Caso {{{caso}}}|}}</div><div class=\"leading-relaxed\">'''Decisão:''' {{{decisão|{{{1|Medida arbitral registrada conforme regulamento vigente.}}}}}}</div><div class=\"text-[11px] opacity-85\">{{#if:{{{relator|}}}|Relatoria: '''{{{relator}}}''' · |}}Consulte [[Especial:ArbCom]] e [[Wiki:Conselho_de_Arbitragem]].</div></div></includeonly><noinclude>\nPublica decisões arbitrais oficiais em páginas de discussão, disputas ou contas envolvidas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Decisão_ArbCom|caso=ARB-2026-03|decisão=Restrição temática de 30 dias aplicada com mediação obrigatória.|relator=Árbitro Principal}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "caso",
      "decisão",
      "1",
      "relator"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-medida-ucoc",
    "name": "Medida UCoC",
    "description": "Notificação administrativa de medida aplicada nos termos do Código Universal de Conduta (UCoC)",
    "content": "<includeonly><div class=\"my-3 p-3.5 rounded border border-violet-400 dark:border-violet-800 border-l-[6px] border-l-violet-600 bg-violet-50/90 dark:bg-violet-950/35 text-xs text-violet-950 dark:text-violet-200 space-y-1\"><div class=\"font-bold text-sm\">📜 Medida do Código Universal de Conduta (UCoC)</div><div class=\"leading-relaxed\">{{#if:{{{incidente|}}}|'''Ocorrência:''' {{{incidente}}}. |}}'''Providência:''' {{{medida|{{{1|Advertência formal e registro de conduta.}}}}}}{{#if:{{{responsável|}}}| <span class=\"opacity-80\">(Aplicada por '''{{{responsável}}}''')</span>|}}. Consulte [[Wiki:UCoC]].</div></div></includeonly><noinclude>\nDocumenta advertências e sanções vinculadas ao Código Universal de Conduta.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Medida_UCoC|incidente=Ataques pessoais em página de discussão|medida=Remoção de comentários ofensivos e advertência formal|responsável=Administrador}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "incidente",
      "medida",
      "1",
      "responsável"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-discussao-administrativa",
    "name": "Discussão administrativa",
    "description": "Cabeçalho estruturado para abertura de pautas na Área de Discussão de Administradores e Burocratas",
    "content": "<includeonly><div class=\"my-3 p-3.5 rounded border border-slate-400 dark:border-slate-700 bg-[#f8f9fa] dark:bg-gray-900 text-xs text-gray-800 dark:text-gray-200 space-y-1.5 shadow-2xs\"><div class=\"flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 dark:border-gray-800 pb-1.5\"><span class=\"font-bold text-sm\">🗂️ Pauta Administrativa: {{{assunto|{{{1|Deliberação interna}}}}}}</span><span class=\"px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 text-[10px] font-semibold\">{{{status|Em debate}}}</span></div><div class=\"flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-gray-600 dark:text-gray-400\"><span>'''Proponente:''' {{{proponente|Administração}}}</span><span>'''Urgência:''' {{{urgência|Normal}}}</span><span>'''Local:''' [[Especial:Administração]]</span></div></div></includeonly><noinclude>\nCabeçalho padronizado para organizar pautas internas entre Administradores e Burocratas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Discussão_administrativa|assunto=Revisão de proteção da Página Principal|proponente=Administrador|urgência=Alta|status=Em votação}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "assunto",
      "1",
      "status",
      "proponente",
      "urgência"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-musica",
    "name": "Info/Música",
    "description": "Ficha técnica musical para canções, singles e composições",
    "content": "<includeonly>{{Infobox música\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{subtítulo|Canção}}}\n| imagem = {{{capa|{{{imagem|}}}}}}\n| legenda = {{{legenda|}}}\n| artista = {{{artista|}}}\n| álbum = {{{álbum|}}}\n| lançamento = {{{lançamento|}}}\n| gênero = {{{gênero|}}}\n| duração = {{{duração|}}}\n| compositor = {{{compositor|}}}\n| gravadora = {{{gravadora|}}}\n| produtor = {{{produtor|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Canção}}` / `{{Info/Música}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Música\n| nome = Águas de Março\n| artista = Elis Regina e Tom Jobim\n| álbum = Elis & Tom\n| lançamento = 1974\n| gênero = MPB / Bossa nova\n| compositor = Tom Jobim\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "subtítulo",
      "capa",
      "imagem",
      "legenda",
      "artista",
      "álbum",
      "lançamento",
      "gênero",
      "duração",
      "compositor",
      "gravadora",
      "produtor"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-personagem",
    "name": "Info/Personagem",
    "description": "Caixa informativa para personagens fictícios de literatura, cinema, séries e jogos",
    "content": "<includeonly>{{Infobox personagem\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{obra|Personagem fictício}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| obra = {{{obra|}}}\n| criador = {{{criador|}}}\n| intérprete = {{{intérprete|}}}\n| espécie = {{{espécie|}}}\n| ocupação = {{{ocupação|}}}\n| primeira_aparição = {{{primeira_aparição|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Personagem}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Personagem\n| nome = Capitu\n| obra = Dom Casmurro\n| criador = Machado de Assis\n| primeira_aparição = 1899\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "obra",
      "imagem",
      "legenda",
      "criador",
      "intérprete",
      "espécie",
      "ocupação",
      "primeira_aparição"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-politico",
    "name": "Info/Político",
    "description": "Ficha biográfica institucional para chefes de Estado, governadores, prefeitos e parlamentares",
    "content": "<includeonly>{{Infobox político\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{cargo|Autoridade pública}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| cargo = {{{cargo|}}}\n| mandato = {{{mandato|}}}\n| antecessor = {{{antecessor|}}}\n| sucessor = {{{sucessor|}}}\n| partido = {{{partido|}}}\n| nascimento_data = {{{nascimento_data|}}}\n| nascimento_local = {{{nascimento_local|}}}\n| nacionalidade = {{{nacionalidade|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Político}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Político\n| nome = Exemplo da Silva\n| cargo = Governador\n| mandato = 2023–2026\n| partido = Partido Exemplo\n| nacionalidade = Brasileiro\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "cargo",
      "imagem",
      "legenda",
      "mandato",
      "antecessor",
      "sucessor",
      "partido",
      "nascimento_data",
      "nascimento_local",
      "nacionalidade"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-banda",
    "name": "Info/Banda",
    "description": "Ficha técnica musical para bandas, grupos musicais, corais e duplas",
    "content": "<includeonly>{{Infobox banda\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{gênero|Grupo musical}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| origem = {{{origem|}}}\n| país = {{{país|}}}\n| gênero = {{{gênero|}}}\n| período_atividade = {{{período_atividade|}}}\n| gravadora = {{{gravadora|}}}\n| integrantes = {{{integrantes|}}}\n| site = {{{site|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Música/artista}}` / `{{Info/Banda}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Banda\n| nome = Os Mutantes\n| origem = São Paulo, SP\n| país = Brasil\n| gênero = Rock psicodélico, Tropicália\n| período_atividade = 1966–1978, 2006–presente\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "gênero",
      "imagem",
      "legenda",
      "origem",
      "país",
      "período_atividade",
      "gravadora",
      "integrantes",
      "site"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-edificio",
    "name": "Info/Edifício",
    "description": "Ficha arquitetônica para edifícios, arranha-céus, palácios, museus e monumentos",
    "content": "<includeonly>{{Infobox edifício\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{tipo|Edificação}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| tipo = {{{tipo|}}}\n| localização = {{{localização|}}}\n| país = {{{país|}}}\n| altura = {{{altura|}}}\n| andares = {{{andares|}}}\n| inauguração = {{{inauguração|}}}\n| arquiteto = {{{arquiteto|}}}\n| coordenadas = {{{coordenadas|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Edifício}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Edifício\n| nome = Edifício Martinelli\n| localização = São Paulo, SP\n| país = Brasil\n| altura = 105,65 m\n| andares = 30\n| inauguração = 1929\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "tipo",
      "imagem",
      "legenda",
      "localização",
      "país",
      "altura",
      "andares",
      "inauguração",
      "arquiteto",
      "coordenadas"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-aeroporto",
    "name": "Info/Aeroporto",
    "description": "Ficha aeroportuária para aeroportos internacionais, regionais e bases aéreas",
    "content": "<includeonly>{{Infobox aeroporto\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{iata|Aeroporto}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| iata = {{{iata|}}}\n| icao = {{{icao|}}}\n| tipo = {{{tipo|}}}\n| operador = {{{operador|}}}\n| localidade = {{{localidade|}}}\n| inauguração = {{{inauguração|}}}\n| pistas = {{{pistas|}}}\n| passageiros = {{{passageiros|}}}\n| site = {{{site|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Aeroporto}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Aeroporto\n| nome = Aeroporto Internacional de São Paulo-Guarulhos\n| iata = GRU\n| icao = SBGR\n| localidade = Guarulhos, SP\n| operador = GRU Airport\n| pistas = 2\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "iata",
      "imagem",
      "legenda",
      "icao",
      "tipo",
      "operador",
      "localidade",
      "inauguração",
      "pistas",
      "passageiros",
      "site"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-linguagem-de-programacao",
    "name": "Info/Linguagem de programação",
    "description": "Ficha técnica para linguagens de programação e especificação",
    "content": "<includeonly>{{Infobox linguagem de programação\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{paradigma|Linguagem de programação}}}\n| imagem = {{{logotipo|{{{imagem|}}}}}}\n| legenda = {{{legenda|}}}\n| paradigma = {{{paradigma|}}}\n| criador = {{{criador|}}}\n| lançamento = {{{lançamento|}}}\n| versão = {{{versão|}}}\n| tipagem = {{{tipagem|}}}\n| extensão_arquivo = {{{extensão_arquivo|}}}\n| licença = {{{licença|}}}\n| site = {{{site|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Linguagem de programação}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Linguagem_de_programação\n| nome = TypeScript\n| paradigma = Multiparadigma (funcional, orientado a objetos)\n| criador = Microsoft (Anders Hejlsberg)\n| lançamento = 1 de outubro de 2012\n| tipagem = Estática, forte, estrutural\n| extensão_arquivo = .ts, .tsx\n| licença = Apache 2.0\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "paradigma",
      "logotipo",
      "imagem",
      "legenda",
      "criador",
      "lançamento",
      "versão",
      "tipagem",
      "extensão_arquivo",
      "licença",
      "site"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-carece-de-fontes-biograficas",
    "name": "Carece de fontes biográficas",
    "description": "Aviso rigoroso para biografias de pessoas vivas (BPV) sem fontes verificáveis",
    "content": "<includeonly>{{Ambox\n| tipo = grave\n| título = Esta biografia de pessoa viva não cita fontes fiáveis e independentes.\n| texto = Afirmações contenciosas sobre pessoas vivas sem referência devem ser removidas imediatamente conforme as diretrizes de verificabilidade.{{#if:{{{data|}}}| ''({{{data}}})''|}}\n}}[[Categoria:Artigos que carecem de fontes]]</includeonly><noinclude>\nEquivalente à `{{BPV sem fontes}}` / `{{BLP unsourced}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Carece_de_fontes_biográficas|data=novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-traducao-automatica",
    "name": "Tradução automática",
    "description": "Alerta para artigos provenientes de tradução literal automática que necessitam de revisão linguística",
    "content": "<includeonly>{{Ambox\n| tipo = estilo\n| título = Este texto aparenta ter sido traduzido automaticamente e precisa de revisão humana.\n| texto = Corrija construções literais, falsos cognatos e concordância em português antes de remover este aviso.{{#if:{{{idioma|{{{1|}}}}}}| Idioma de origem provável: '''{{{idioma|{{{1}}}}}}'''.|}}\n}}[[Categoria:Artigos que carecem de revisão]]</includeonly><noinclude>\nEquivalente à `{{Tradução automática}}` / `{{Rough translation}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Tradução_automática|inglês}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "idioma",
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-curiosidades",
    "name": "Curiosidades",
    "description": "Aviso editorial recomendando integrar listas soltas de curiosidades ao corpo enciclopédico do texto",
    "content": "<includeonly>{{Ambox\n| tipo = estilo\n| título = Esta seção contém uma lista de curiosidades ou trivialidades.\n| texto = Recomenda-se incorporar os fatos relevantes ao texto corrido das seções principais com apoio de fontes fiáveis.\n}}</includeonly><noinclude>\nEquivalente à `{{Curiosidades}}` / `{{Trivia}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Curiosidades}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-linguagem-informal",
    "name": "Linguagem informal",
    "description": "Sinaliza uso de coloquialismos, opiniões pessoais ou tom inadequado para texto enciclopédico",
    "content": "<includeonly>{{Ambox\n| tipo = estilo\n| título = A redação deste artigo utiliza tom informal ou pouco enciclopédico.\n| texto = Reescreva em norma-padrão objetiva, evitando gírias, adjetivos subjetivos e tratamento direto ao leitor.\n}}[[Categoria:Artigos que carecem de revisão]]</includeonly><noinclude>\nEquivalente à `{{Linguagem informal}}` / `{{Tone}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Linguagem_informal}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-ordem-cronologica",
    "name": "Ordem cronológica",
    "description": "Aviso solicitando ordenação temporal em listas, filmografias, discografias ou seções históricas",
    "content": "<includeonly>{{Ambox\n| tipo = estilo\n| título = Esta seção ou lista precisa ser organizada em ordem cronológica.\n| texto = Ordene os acontecimentos ou lançamentos do mais antigo para o mais recente (ou conforme o padrão da seção).\n}}</includeonly><noinclude>\nEquivalente à `{{Ordem cronológica}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Ordem_cronológica}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-falta-de-ligacoes",
    "name": "Falta de ligações",
    "description": "Indica que o texto necessita de mais wikilinks internos para outros verbetes relacionados",
    "content": "<includeonly>{{Ambox\n| tipo = estilo\n| título = Este artigo possui poucas ligações internas para outros verbetes.\n| texto = Adicione ligações `[[Nome do Artigo]]` aos termos centrais mencionados no texto.\n}}</includeonly><noinclude>\nEquivalente à `{{Falta de ligações}}` / `{{Underlinked}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Falta_de_ligações}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-wikidata",
    "name": "Wikidata",
    "description": "Cria ligação padronizada para o identificador Q-ID correspondente no Wikidata",
    "content": "<includeonly><span class=\"text-xs font-mono\">Wikidata: [https://www.wikidata.org/wiki/{{{1|Q42}}} {{{1|Q42}}}]</span></includeonly><noinclude>\nEquivalente à `{{Wikidata}}` da Wikipédia para referenciar itens estruturados no Wikidata.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Wikidata|Q2976054}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-pmid",
    "name": "PMID",
    "description": "Ligação bibliográfica padronizada para artigos indexados no PubMed (PMID)",
    "content": "<includeonly><span class=\"text-xs font-mono\">[[PMID]] [https://pubmed.ncbi.nlm.nih.gov/{{{1|12345678}}}/ {{{1|12345678}}}]</span></includeonly><noinclude>\nEquivalente à `{{PMID}}` da Wikipédia para publicações médicas e biomédicas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{PMID|25410123}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-orcid",
    "name": "ORCID",
    "description": "Ligação para identificador acadêmico ORCID de autores e pesquisadores",
    "content": "<includeonly><span class=\"text-xs font-mono\">ORCID: [https://orcid.org/{{{1|0000-0000-0000-0000}}} {{{1|0000-0000-0000-0000}}}]</span></includeonly><noinclude>\nEquivalente à `{{ORCID}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{ORCID|0000-0002-1825-0097}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-texto-colorido",
    "name": "Texto colorido",
    "description": "Destaca trechos curtos de texto com cor semântica predefinida",
    "content": "<includeonly><span class=\"{{#switch:{{lc:{{{1|azul}}}}}|vermelho|red=text-red-700 dark:text-red-400|verde|green=text-emerald-700 dark:text-emerald-400|âmbar|ambar|amarelo|amber=text-amber-700 dark:text-amber-400|roxo|purple=text-purple-700 dark:text-purple-400|cinza|gray=text-gray-500 dark:text-gray-400|#default=text-[#0645ad] dark:text-[#6ba4ff]}} font-medium\">{{{2|Texto}}}</span></includeonly><noinclude>\nEquivalente segura à `{{Texto colorido}}` / `{{Font color}}` da Wikipédia usando classes semânticas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Texto_colorido|verde|Aprovado}}\n{{Texto_colorido|vermelho|Rejeitado}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-riscado",
    "name": "Riscado",
    "description": "Aplica tachado tipográfico (strike-through) útil para retratações em discussões e votações",
    "content": "<includeonly><s class=\"opacity-75\" title=\"{{{motivo|Texto riscado}}}\">{{{1|texto}}}</s></includeonly><noinclude>\nEquivalente à `{{Riscado}}` / `{{Strike}}` usada para retirar declarações em páginas de discussão sem apagar o histórico.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Riscado|Proposta anterior superada|motivo=Retirado pelo autor}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "motivo",
      "1"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citar",
    "name": "Citar",
    "description": "Formata citações curtas entre aspas tipográficas com atribuição opcional de autor",
    "content": "<includeonly><span class=\"italic text-gray-800 dark:text-gray-200\">«{{{1|Trecho citado}}}»</span>{{#if:{{{2|}}}| <span class=\"text-xs text-gray-500 dark:text-gray-400\">— {{{2}}}</span>|}}</includeonly><noinclude>\nEquivalente à `{{Citar}}` / `{{Quote inline}}` da Wikipédia para citações curtas dentro de parágrafos.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Citar|A imaginação é mais importante que o conhecimento.|Albert Einstein}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-fuso-horario",
    "name": "Fuso horário",
    "description": "Formata indicações de fuso horário padrão (UTC)",
    "content": "<includeonly><span class=\"font-mono text-xs px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700\">[[UTC]]{{{1|−3}}}{{#if:{{{2|}}}| ({{{2}}})|}}</span></includeonly><noinclude>\nEquivalente à `{{Fuso horário}}` / `{{UTC}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Fuso_horário|−3|Horário de Brasília}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-lista-de-colunas",
    "name": "Lista de colunas",
    "description": "Organiza itens e listas extensas em 2 ou 3 colunas responsivas",
    "content": "<includeonly><div class=\"my-2 grid grid-cols-1 {{#ifeq:{{{colunas|2}}}|3|sm:grid-cols-2 lg:grid-cols-3|sm:grid-cols-2}} gap-x-6 gap-y-1 text-xs leading-relaxed\">{{{1|}}}</div></includeonly><noinclude>\nEquivalente à `{{Lista de colunas}}` / `{{Div col}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Lista_de_colunas|colunas=3|* Item A\n* Item B\n* Item C}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "colunas",
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-ver-secao",
    "name": "Ver seção",
    "description": "Hatnote direcionando o leitor para uma seção específica de outro artigo",
    "content": "<includeonly><div class=\"my-1.5 pl-4 text-xs italic text-gray-600 dark:text-gray-400\">↳ Veja também a seção '''[[{{{1|Página_principal}}}#{{{2|}}}|{{{3|{{{2|seção relacionada}}}}}}]]''' em '''[[{{{1|Página_principal}}}]]'''.</div></includeonly><noinclude>\nEquivalente à `{{Ver seção}}` / `{{See also section}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Ver_seção|CPTM|Frota|Material rodante da CPTM}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de navegação]]\n</noinclude>",
    "parameters": [
      "1",
      "2",
      "3"
    ],
    "category": "Navegação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-pagina-de-usuario",
    "name": "Página de usuário",
    "description": "Banner identificador padrão exibido no topo de páginas pessoais de editores",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border border-[#a2a9b1] dark:border-gray-700 bg-[#f8f9fa] dark:bg-gray-900 text-xs text-gray-700 dark:text-gray-300 flex items-center gap-2.5\"><span class=\"text-lg leading-none shrink-0\">👤</span><div>Esta é a '''página de usuário''' de '''{{{1|{{PAGENAME}}}}}''' no WikiWazzimaGiygg. Para deixar uma mensagem pública, utilize a aba '''Discussão'''.</div></div></includeonly><noinclude>\nEquivalente à `{{Página de usuário}}` / `{{Userpage}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Página_de_usuário|NomeDoEditor}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-pagina-de-testes",
    "name": "Página de testes",
    "description": "Banner para páginas de rascunho ou caixa de areia (sandbox) de editores",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border border-amber-300 dark:border-amber-800 bg-amber-50/75 dark:bg-amber-950/30 text-xs text-amber-950 dark:text-amber-200 flex items-center gap-2.5\"><span class=\"text-lg leading-none shrink-0\">🧪</span><div>'''Página de testes (Sandbox):''' Este espaço destina-se a rascunhos, ensaios de wikitexto e validação de predefinições antes da publicação no domínio principal.</div></div></includeonly><noinclude>\nEquivalente à `{{Página de testes}}` / `{{User sandbox}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Página_de_testes}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-arquivos",
    "name": "Arquivos",
    "description": "Caixa lateral de navegação para listar arquivos históricos de páginas de discussão",
    "content": "<includeonly><div class=\"my-2 p-3 rounded border border-[#a2a9b1] dark:border-gray-700 bg-[#f8f9fa] dark:bg-gray-900 text-xs space-y-1\"><div class=\"font-bold text-gray-800 dark:text-gray-200 flex items-center gap-1.5\"><span>🗄️</span><span>Arquivos de discussão</span></div><div class=\"text-gray-700 dark:text-gray-300\">{{{1|Nenhum arquivo listado.}}}</div></div></includeonly><noinclude>\nEquivalente à `{{Arquivos}}` / `{{Archives}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Arquivos|[[Discussão:Página_principal/Arquivo_1|Arquivo 1 (2025)]] · [[Discussão:Página_principal/Arquivo_2|Arquivo 2 (2026)]]}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Navegação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-voto",
    "name": "Voto",
    "description": "Selo configurável de voto ou parecer (apoio, contra, neutro, abstenção) em deliberações",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded border font-bold text-[11px] {{#switch:{{lc:{{{1|apoio}}}}}|contra|não|nao=bg-red-100 dark:bg-red-950/60 text-red-900 dark:text-red-200 border-red-300 dark:border-red-800|neutro|abstenção|abstencao=bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 border-gray-300 dark:border-gray-700|#default=bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 border-emerald-300 dark:border-emerald-800}}\">{{#switch:{{lc:{{{1|apoio}}}}}|contra|não|nao=✖ Contra|neutro=⚖️ Neutro|abstenção|abstencao=➖ Abstenção|#default=✔ A favor}}</span>{{#if:{{{2|}}}| — {{{2}}}|}}</includeonly><noinclude>\nSelo unificado de votação equivalente a `{{Voto}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Voto|apoio|Concordo com a proposta apresentada.}}\n{{Voto|contra|Faltam critérios objetivos.}}\n{{Voto|neutro}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-em-votacao",
    "name": "Em votação",
    "description": "Banner informativo indicando que uma proposta, reforma ou candidatura está aberta à votação da comunidade",
    "content": "<includeonly><div class=\"my-3 p-3.5 rounded border border-blue-400 dark:border-blue-800 border-l-[6px] border-l-blue-600 bg-blue-50/85 dark:bg-blue-950/35 text-xs text-blue-950 dark:text-blue-100 flex items-start gap-3\"><span class=\"text-lg leading-none shrink-0 mt-0.5\">🗳️</span><div class=\"min-w-0 flex-1\"><div class=\"font-bold text-sm\">Proposta aberta para votação da comunidade</div><div class=\"mt-0.5 leading-relaxed\">{{#if:{{{1|}}}|'''Tema:''' {{{1}}}. |}}{{#if:{{{prazo|}}}|'''Encerramento previsto:''' {{{prazo}}}. |}}Participe registrando seu parecer com `{{Voto}}` ou `{{Apoio}}` / `{{Contra}}` e assinatura.</div></div></div></includeonly><noinclude>\nEquivalente à `{{Em votação}}` da Wikipédia lusófona.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Em_votação|Adoção de novo padrão para infoboxes ferroviárias|prazo=10 de dezembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "1",
      "prazo"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-nao-assinado",
    "name": "Não assinado",
    "description": "Atribui autoria e data a comentários publicados sem assinatura em páginas de discussão",
    "content": "<includeonly><span class=\"text-xs text-gray-500 dark:text-gray-400 italic\">— O comentário precedente foi escrito por '''[[Usuário:{{{1|Anônimo}}}|{{{1|Anônimo}}}]]'''{{#if:{{{2|}}}| ({{{2}}})|}} <span class=\"not-italic text-[10px]\">(não assinou)</span>.</span></includeonly><noinclude>\nEquivalente à `{{Não assinou}}` / `{{Unsigned}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Não_assinado|EditorExemplo|30 de novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-estado",
    "name": "Info/Estado",
    "description": "Ficha geográfica e institucional para estados, províncias e unidades federativas",
    "content": "<includeonly>{{Infobox estado\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{lema|Unidade federativa}}}\n| imagem = {{{bandeira|{{{imagem|}}}}}}\n| legenda = {{{legenda|}}}\n| país = {{{país|}}}\n| região = {{{região|}}}\n| capital = {{{capital|}}}\n| maior_cidade = {{{maior_cidade|}}}\n| governador = {{{governador|}}}\n| área = {{{área|}}}\n| população = {{{população|}}}\n| gentílico = {{{gentílico|}}}\n| fuso_horário = {{{fuso_horário|}}}\n| site = {{{site|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Estado}}` / `{{Info/Subdivisão}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Estado\n| nome = São Paulo\n| país = Brasil\n| região = Sudeste\n| capital = São Paulo\n| área = 248 219 km²\n| população = 44 411 238 hab.\n| gentílico = Paulista\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "lema",
      "bandeira",
      "imagem",
      "legenda",
      "país",
      "região",
      "capital",
      "maior_cidade",
      "governador",
      "área",
      "população",
      "gentílico",
      "fuso_horário",
      "site"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-bairro",
    "name": "Info/Bairro",
    "description": "Ficha urbana para bairros, distritos e regiões administrativas municipais",
    "content": "<includeonly>{{Infobox bairro\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{município|Bairro}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| país = {{{país|}}}\n| estado = {{{estado|}}}\n| município = {{{município|}}}\n| região = {{{região|}}}\n| área = {{{área|}}}\n| população = {{{população|}}}\n| fundação = {{{fundação|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Bairro}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Bairro\n| nome = Bela Vista\n| município = São Paulo\n| estado = São Paulo\n| país = Brasil\n| região = Centro\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "município",
      "imagem",
      "legenda",
      "país",
      "estado",
      "região",
      "área",
      "população",
      "fundação"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-museu",
    "name": "Info/Museu",
    "description": "Ficha cultural para museus, pinacotecas, memoriais e centros de exposições",
    "content": "<includeonly>{{Infobox museu\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{tipo|Museu}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| tipo = {{{tipo|}}}\n| localização = {{{localização|}}}\n| país = {{{país|}}}\n| fundação = {{{fundação|}}}\n| acervo = {{{acervo|}}}\n| curador = {{{curador|}}}\n| site = {{{site|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Museu}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Museu\n| nome = Museu do Ipiranga\n| tipo = História do Brasil\n| localização = São Paulo, SP\n| fundação = 1895\n| acervo = Mais de 450 mil peças\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "tipo",
      "imagem",
      "legenda",
      "localização",
      "país",
      "fundação",
      "acervo",
      "curador",
      "site"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-hospital",
    "name": "Info/Hospital",
    "description": "Ficha institucional para hospitais, clínicas universitárias e centros médicos",
    "content": "<includeonly>{{Infobox hospital\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{tipo|Unidade hospitalar}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| tipo = {{{tipo|}}}\n| localização = {{{localização|}}}\n| país = {{{país|}}}\n| fundação = {{{fundação|}}}\n| leitos = {{{leitos|}}}\n| especialidade = {{{especialidade|}}}\n| site = {{{site|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Hospital}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Hospital\n| nome = Hospital das Clínicas da FMUSP\n| tipo = Público universitário\n| localização = São Paulo, SP\n| fundação = 1944\n| leitos = 2 400\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "tipo",
      "imagem",
      "legenda",
      "localização",
      "país",
      "fundação",
      "leitos",
      "especialidade",
      "site"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-planeta",
    "name": "Info/Planeta",
    "description": "Ficha astronômica para planetas, satélites naturais, planetas anões e exoplanetas",
    "content": "<includeonly>{{Infobox planeta\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{categoria|Corpo celeste}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| descoberta = {{{descoberta|}}}\n| descobridor = {{{descobridor|}}}\n| órbita = {{{órbita|}}}\n| período = {{{período|}}}\n| raio = {{{raio|}}}\n| massa = {{{massa|}}}\n| categoria = {{{categoria|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Planeta}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Planeta\n| nome = Marte\n| categoria = Planeta telúrico\n| período = 686,98 dias terrestres\n| raio = 3 389,5 km\n| massa = 6,417 × 10²³ kg\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "categoria",
      "imagem",
      "legenda",
      "descoberta",
      "descobridor",
      "órbita",
      "período",
      "raio",
      "massa"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-estrela",
    "name": "Info/Estrela",
    "description": "Ficha astronômica para estrelas, sistemas estelares e nebulosas",
    "content": "<includeonly>{{Infobox estrela\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{constelação|Estrela}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| constelação = {{{constelação|}}}\n| distância = {{{distância|}}}\n| magnitude = {{{magnitude|}}}\n| massa = {{{massa|}}}\n| raio = {{{raio|}}}\n| tipo = {{{tipo|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Estrela}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Estrela\n| nome = Sirius\n| constelação = Canis Major\n| distância = 8,6 anos-luz\n| magnitude = −1,46\n| tipo = Estrela binária\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "constelação",
      "imagem",
      "legenda",
      "distância",
      "magnitude",
      "massa",
      "raio",
      "tipo"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-doenca",
    "name": "Info/Doença",
    "description": "Ficha médica para patologias, síndromes e condições clínicas (com CID-10)",
    "content": "<includeonly>{{Infobox doença\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{especialidade|Condição médica}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| cid10 = {{{cid10|}}}\n| especialidade = {{{especialidade|}}}\n| sintomas = {{{sintomas|}}}\n| causas = {{{causas|}}}\n| tratamento = {{{tratamento|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Doença}}` da Wikipédia. Recomenda-se combinar com `{{Médico}}`.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Doença\n| nome = Hipertensão arterial\n| cid10 = I10–I15\n| especialidade = Cardiologia\n| tratamento = Mudanças de estilo de vida e medicação\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "especialidade",
      "imagem",
      "legenda",
      "cid10",
      "sintomas",
      "causas",
      "tratamento"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-medicamento",
    "name": "Info/Medicamento",
    "description": "Ficha farmacológica para fármacos e princípios ativos",
    "content": "<includeonly>{{Infobox medicamento\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{classe|Fármaco}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| fórmula_química = {{{fórmula_química|}}}\n| massa = {{{massa_molar|{{{massa|}}}}}}\n| via_administração = {{{via_administração|}}}\n| classe = {{{classe|}}}\n| status = {{{status|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Fármaco}}` / `{{Info/Medicamento}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Medicamento\n| nome = Paracetamol\n| fórmula_química = C₈H₉NO₂\n| via_administração = Oral, intravenosa\n| classe = Analgésico e antipirético\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "classe",
      "imagem",
      "legenda",
      "fórmula_química",
      "massa_molar",
      "massa",
      "via_administração",
      "status"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-idioma",
    "name": "Info/Idioma",
    "description": "Ficha linguística para línguas naturais, construídas e famílias idiomáticas",
    "content": "<includeonly>{{Infobox idioma\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{família_linguística|Idioma}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| país = {{{países|{{{país|}}}}}}\n| falantes = {{{falantes|}}}\n| família_linguística = {{{família_linguística|}}}\n| escrita = {{{escrita|}}}\n| iso639 = {{{iso639|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Língua}}` / `{{Info/Idioma}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Idioma\n| nome = Língua portuguesa\n| país = Brasil, Portugal, Angola, Moçambique e outros\n| falantes = ~265 milhões\n| família_linguística = Indo-europeia (Românica)\n| escrita = Alfabeto latino\n| iso639 = pt / por\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "família_linguística",
      "imagem",
      "legenda",
      "países",
      "país",
      "falantes",
      "escrita",
      "iso639"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-premio",
    "name": "Info/Prêmio",
    "description": "Ficha institucional para prêmios científicos, literários, cinematográficos e condecorações",
    "content": "<includeonly>{{Infobox prêmio\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{categoria|Premiação}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| outorgante = {{{outorgante|}}}\n| país = {{{país|}}}\n| categoria = {{{categoria|}}}\n| fundação = {{{fundação|}}}\n| site = {{{site|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Prêmio}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Prêmio\n| nome = Prêmio Jabuti\n| outorgante = Câmara Brasileira do Livro\n| país = Brasil\n| categoria = Literatura\n| fundação = 1959\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "categoria",
      "imagem",
      "legenda",
      "outorgante",
      "país",
      "fundação",
      "site"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-automovel",
    "name": "Info/Automóvel",
    "description": "Ficha técnica automotiva para modelos de veículos terrestres",
    "content": "<includeonly>{{Infobox automóvel\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{fabricante|Automóvel}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| fabricante = {{{fabricante|}}}\n| produção = {{{produção|}}}\n| categoria = {{{categoria|}}}\n| motor = {{{motor|}}}\n| comprimento = {{{comprimento|}}}\n| país = {{{país|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Automóvel}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Automóvel\n| nome = Volkswagen Fusca\n| fabricante = Volkswagen\n| produção = 1938–2003\n| categoria = Compacto\n| país = Alemanha\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "fabricante",
      "imagem",
      "legenda",
      "produção",
      "categoria",
      "motor",
      "comprimento",
      "país"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-aeronave",
    "name": "Info/Aeronave",
    "description": "Ficha aeronáutica para aviões comerciais, militares, helicópteros e espaçonaves",
    "content": "<includeonly>{{Infobox aeronave\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{tipo|Aeronave}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| tipo = {{{tipo|}}}\n| fabricante = {{{fabricante|}}}\n| país = {{{país|}}}\n| lançamento = {{{primeiro_voo|{{{lançamento|}}}}}}\n| produção = {{{produção|}}}\n| motor = {{{motor|}}}\n| comprimento = {{{comprimento|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Aeronave}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Aeronave\n| nome = Embraer E195-E2\n| tipo = Jato comercial bimotor\n| fabricante = Embraer\n| país = Brasil\n| lançamento = 29 de março de 2017\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "tipo",
      "imagem",
      "legenda",
      "fabricante",
      "país",
      "primeiro_voo",
      "lançamento",
      "produção",
      "motor",
      "comprimento"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-navio",
    "name": "Info/Navio",
    "description": "Ficha naval para embarcações civis, transatlânticos e navios históricos",
    "content": "<includeonly>{{Infobox navio\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{tipo|Embarcação}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| operador = {{{operador|}}}\n| estaleiro = {{{estaleiro|}}}\n| lançamento = {{{lançamento|}}}\n| comprimento = {{{comprimento|}}}\n| tipo = {{{tipo|}}}\n| status = {{{status|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Navio}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Navio\n| nome = NVe Cisne Branco\n| tipo = Navio-veleiro\n| operador = Marinha do Brasil\n| lançamento = 4 de agosto de 1999\n| comprimento = 76 m\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "tipo",
      "imagem",
      "legenda",
      "operador",
      "estaleiro",
      "lançamento",
      "comprimento",
      "status"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-selecao-de-futebol",
    "name": "Info/Seleção de futebol",
    "description": "Ficha esportiva para seleções nacionais de futebol",
    "content": "<includeonly>{{Infobox seleção de futebol\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{alcunha|Seleção nacional}}}\n| imagem = {{{escudo|{{{imagem|}}}}}}\n| legenda = {{{legenda|}}}\n| confederação = {{{confederação|}}}\n| cód_fifa = {{{cód_fifa|}}}\n| treinador = {{{treinador|}}}\n| alcunha = {{{alcunha|}}}\n| estádio = {{{estádio|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Seleção de futebol}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Seleção_de_futebol\n| nome = Seleção Brasileira de Futebol\n| alcunha = Seleção Canarinho\n| confederação = CONMEBOL\n| cód_fifa = BRA\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "alcunha",
      "escudo",
      "imagem",
      "legenda",
      "confederação",
      "cód_fifa",
      "treinador",
      "estádio"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-competicao-esportiva",
    "name": "Info/Competição esportiva",
    "description": "Ficha técnica para campeonatos, copas, ligas e eventos multiesportivos",
    "content": "<includeonly>{{Infobox competição esportiva\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{edição|Competição esportiva}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| edição = {{{edição|}}}\n| local = {{{local|}}}\n| data = {{{data|}}}\n| participantes = {{{participantes|}}}\n| campeão = {{{campeão|}}}\n| site = {{{site|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Competição esportiva}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Competição_esportiva\n| nome = Campeonato Brasileiro de Futebol\n| edição = Série A\n| local = Brasil\n| participantes = 20 clubes\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "edição",
      "imagem",
      "legenda",
      "local",
      "data",
      "participantes",
      "campeão",
      "site"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-empresa-aerea",
    "name": "Info/Empresa aérea",
    "description": "Ficha técnica para companhias aéreas comerciais e regionais",
    "content": "<includeonly>{{Infobox empresa aérea\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{iata|Companhia aérea}}}\n| imagem = {{{logotipo|{{{imagem|}}}}}}\n| legenda = {{{legenda|}}}\n| iata = {{{iata|}}}\n| icao = {{{icao|}}}\n| fundação = {{{fundação|}}}\n| hub = {{{hub|}}}\n| frota = {{{frota|}}}\n| destinos = {{{destinos|}}}\n| sede = {{{sede|}}}\n| site = {{{site|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Empresa aérea}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Empresa_aérea\n| nome = Companhia Aérea Exemplo\n| iata = EX\n| icao = EXA\n| fundação = 2010\n| hub = Aeroporto Internacional de Guarulhos\n| sede = São Paulo, Brasil\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "iata",
      "logotipo",
      "imagem",
      "legenda",
      "icao",
      "fundação",
      "hub",
      "frota",
      "destinos",
      "sede",
      "site"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-website",
    "name": "Info/Website",
    "description": "Ficha técnica para sites, portais digitais, plataformas colaborativas e redes sociais",
    "content": "<includeonly>{{Infobox website\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{tipo|Site / Plataforma web}}}\n| imagem = {{{logotipo|{{{imagem|}}}}}}\n| legenda = {{{legenda|}}}\n| registro = {{{registro|}}}\n| tipo = {{{tipo|}}}\n| idioma = {{{idioma|}}}\n| proprietário = {{{proprietário|}}}\n| lançamento = {{{lançamento|}}}\n| status = {{{status|}}}\n| site = {{{site|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Sítio}}` / `{{Info/Rede social}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Website\n| nome = WikiWazzimaGiygg\n| tipo = Enciclopédia colaborativa livre\n| idioma = Português\n| lançamento = 2026\n| status = Ativo\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "tipo",
      "logotipo",
      "imagem",
      "legenda",
      "registro",
      "idioma",
      "proprietário",
      "lançamento",
      "status",
      "site"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-conflito-militar",
    "name": "Info/Conflito militar",
    "description": "Ficha histórica para batalhas, campanhas e guerras",
    "content": "<includeonly>{{Infobox conflito militar\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{parte_de|Conflito histórico}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| data = {{{data|}}}\n| local = {{{local|}}}\n| resultado = {{{resultado|}}}\n| beligerantes = {{{beligerantes|}}}\n| comandantes = {{{comandantes|}}}\n| baixas = {{{baixas|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Conflito militar}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Conflito_militar\n| nome = Revolução Constitucionalista de 1932\n| data = 9 de julho – 2 de outubro de 1932\n| local = São Paulo, Brasil\n| resultado = Vitória militar do Governo Federal\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "parte_de",
      "imagem",
      "legenda",
      "data",
      "local",
      "resultado",
      "beligerantes",
      "comandantes",
      "baixas"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-sem-interwiki",
    "name": "Sem interwiki",
    "description": "Sinaliza artigos que ainda não possuem ligações interlínguas para outros projetos ou Wikidata",
    "content": "<includeonly>{{Ambox\n| tipo = estilo\n| título = Esta página ainda não possui ligações interwiki ou associação ao Wikidata.\n| texto = Caso exista artigo equivalente em outro idioma, associe o identificador correspondente com `{{Wikidata|Q...}}`.\n}}</includeonly><noinclude>\nEquivalente à `{{Sem interwiki}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Sem_interwiki}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-renomear-pagina",
    "name": "Renomear página",
    "description": "Banner propondo a movimentação/alteração do título atual do artigo por convenção de nomenclatura",
    "content": "<includeonly>{{Ambox\n| tipo = aviso\n| título = Propõe-se renomear esta página{{#if:{{{1|}}}| para '''[[{{{1}}}]]'''|}}.\n| texto = {{#if:{{{motivo|}}}|'''Justificativa:''' {{{motivo}}}. |}}Apresente opiniões na aba '''Discussão''' antes de mover o artigo.\n}}</includeonly><noinclude>\nEquivalente à `{{Renomear página}}` / `{{Requested move}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Renomear_página|Novo_Título_Proposto|motivo=Título mais comum em fontes em língua portuguesa}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "1",
      "motivo"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-morte-recente",
    "name": "Morte recente",
    "description": "Banner temporário para biografias de personalidades falecidas recentemente",
    "content": "<includeonly>{{Ambox\n| tipo = noticia\n| título = Este artigo biográfico trata de uma personalidade falecida recentemente.\n| texto = Informações sobre os acontecimentos recentes podem mudar rapidamente à medida que novas fontes fiáveis forem publicadas.\n}}</includeonly><noinclude>\nEquivalente à `{{Morte recente}}` / `{{Recent death}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Morte_recente}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-substituir-predefinicao",
    "name": "Substituir predefinição",
    "description": "Aviso técnico na documentação indicando que a predefinição deve ser usada com subst: ou migrada",
    "content": "<includeonly>{{Ambox\n| tipo = aviso\n| título = Esta predefinição é obsoleta ou requer substituição direta (<code>subst:</code>).\n| texto = {{#if:{{{1|}}}|Utilize preferencialmente '''[[Predefinição:{{{1}}}]]'''.|Recomenda-se empregar a sintaxe `{{subst:...}}` ao inseri-la em discussões.}}\n}}</includeonly><noinclude>\nEquivalente à `{{Substituir predefinição}}` / `{{Deprecated template}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Substituir_predefinição|Nova_Predefinição}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-parcial-secao",
    "name": "Parcial seção",
    "description": "Aviso localizado de parcialidade (POV) aplicado apenas a uma seção específica do artigo",
    "content": "<includeonly>{{Ambox\n| tipo = conteudo\n| título = A neutralidade desta seção foi contestada.\n| texto = {{#if:{{{motivo|{{{1|}}}}}}|'''Motivo:''' {{{motivo|{{{1}}}}}}. |}}Equilibre os diferentes pontos de vista com apoio de fontes independentes e debata na aba '''Discussão'''.\n}}</includeonly><noinclude>\nEquivalente à `{{Parcial seção}}` / `{{POV section}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Parcial_seção|motivo=Apresenta apenas a perspectiva institucional sem dados independentes}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "motivo",
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-em-uso",
    "name": "Em uso",
    "description": "Aviso temporário indicando que um editor está realizando grande revisão neste momento",
    "content": "<includeonly>{{Ambox\n| tipo = aviso\n| título = Este artigo encontra-se em edição ativa neste momento{{#if:{{{usuário|{{{1|}}}}}}| por '''{{{usuário|{{{1}}}}}}'''|}}.\n| texto = Para evitar conflitos de edição, aguarde alguns minutos antes de fazer alterações extensas nesta página.\n}}</includeonly><noinclude>\nEquivalente à `{{Em uso}}` / `{{In use}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Em_uso|NomeDoEditor}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "usuário",
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-texto-em-excesso",
    "name": "Texto em excesso",
    "description": "Indica que o artigo está excessivamente longo e deve ser sintetizado ou dividido em subartigos",
    "content": "<includeonly>{{Ambox\n| tipo = estilo\n| título = Este artigo pode estar longo demais para leitura e navegação confortáveis.\n| texto = Considere resumir trechos detalhados e transferir subtópicos extensos para artigos específicos usando `{{Artigo_principal}}`.\n}}</includeonly><noinclude>\nEquivalente à `{{Muito longo}}` / `{{Very long}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Texto_em_excesso}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-secao-vazia",
    "name": "Seção vazia",
    "description": "Sinaliza uma seção criada apenas com cabeçalho que aguarda redação de conteúdo",
    "content": "<includeonly>{{Ambox\n| tipo = estilo\n| título = Esta seção está vazia ou contém apenas um esboço preliminar.\n| texto = Você pode ajudar expandindo este tópico com informações verificáveis e referências fiáveis.\n}}</includeonly><noinclude>\nEquivalente à `{{Seção vazia}}` / `{{Empty section}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Seção_vazia}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-carece-de-data",
    "name": "Carece de data",
    "description": "Marcação inline solicitando precisão temporal/cronológica em uma afirmação",
    "content": "<includeonly><sup class=\"text-amber-700 dark:text-amber-400 font-semibold\" title=\"Carece de data precisa\">[<i>data?</i>]</sup></includeonly><noinclude>\nEquivalente inline à `{{Carece de data}}` / `{{When}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nA nova linha entrou em operação recentemente{{Carece_de_data}}.\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-verificar-fontes",
    "name": "Verificar fontes",
    "description": "Solicita auditoria e conferência da fidelidade entre o texto e as referências citadas",
    "content": "<includeonly>{{Ambox\n| tipo = conteudo\n| título = As referências citadas neste artigo necessitam de verificação.\n| texto = Confira se as fontes apresentadas realmente corroboram os dados informados no texto e se atendem aos critérios de confiabilidade.\n}}[[Categoria:Artigos que carecem de fontes]]</includeonly><noinclude>\nEquivalente à `{{Verificar fontes}}` / `{{Verify sources}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Verificar_fontes}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-lista-dinamica",
    "name": "Lista dinâmica",
    "description": "Banner para artigos de listas contínuas que estão sempre em expansão (ex: discografias, estações)",
    "content": "<includeonly>{{Ambox\n| tipo = nota\n| título = Esta é uma lista dinâmica e pode nunca satisfazer padrões particulares de completude.\n| texto = Você pode ajudar expandindo-a com entradas verificáveis apoiadas em fontes fiáveis.\n}}</includeonly><noinclude>\nEquivalente à `{{Lista dinâmica}}` / `{{Dynamic list}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Lista_dinâmica}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citar-discurso",
    "name": "Citar discurso",
    "description": "Formata referências a discursos, palestras e pronunciamentos públicos",
    "content": "<includeonly><span class=\"mw-citation text-xs\">{{#if:{{{autor|}}}|{{{autor}}}. |}}{{#if:{{{url|}}}|«[{{{url}}} {{{título|{{{titulo|Discurso}}}}}}]»|«{{{título|{{{titulo|Discurso}}}}}}»}}{{#if:{{{evento|}}}|. {{{evento}}}|}}{{#if:{{{local|}}}|, {{{local}}}|}}{{#if:{{{data|}}}|, {{{data}}}|}}.</span></includeonly><noinclude>\nEquivalente à `{{Citar discurso}}` / `{{Cite speech}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n<ref>{{Citar_discurso|autor=Silva, M.|título=Abertura do Congresso de Mobilidade|evento=Fórum Nacional|local=São Paulo|data=2026}}</ref>\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "autor",
      "url",
      "título",
      "titulo",
      "evento",
      "local",
      "data"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citar-entrevista",
    "name": "Citar entrevista",
    "description": "Formata referências a entrevistas publicadas em imprensa, rádio, TV ou portais",
    "content": "<includeonly><span class=\"mw-citation text-xs\">{{#if:{{{entrevistado|{{{autor|}}}}}}|{{{entrevistado|{{{autor}}}}}}. |}}{{#if:{{{url|}}}|«[{{{url}}} {{{título|{{{titulo|Entrevista}}}}}}]»|«{{{título|{{{titulo|Entrevista}}}}}}»}} (Entrevista){{#if:{{{entrevistador|}}}| concedida a {{{entrevistador}}}|}}{{#if:{{{obra|}}}|. ''{{{obra}}}''|}}{{#if:{{{data|}}}|, {{{data}}}|}}.</span></includeonly><noinclude>\nEquivalente à `{{Citar entrevista}}` / `{{Cite interview}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n<ref>{{Citar_entrevista|entrevistado=João Souza|entrevistador=Revista Ferroviária|título=Modernização das linhas metropolitanas|obra=Revista Ferroviária|data=2026}}</ref>\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "entrevistado",
      "autor",
      "url",
      "título",
      "titulo",
      "entrevistador",
      "obra",
      "data"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citar-episodio",
    "name": "Citar episódio",
    "description": "Formata citações de episódios de séries de televisão, documentários seriados ou programas de rádio",
    "content": "<includeonly><span class=\"mw-citation text-xs\">«{{{título|{{{titulo|Episódio}}}}}}»{{#if:{{{série|}}}|. ''{{{série}}}''|}}{{#if:{{{temporada|}}}|, temporada {{{temporada}}}|}}{{#if:{{{número|}}}|, episódio {{{número}}}|}}{{#if:{{{emissora|}}}|. {{{emissora}}}|}}{{#if:{{{data|}}}|, {{{data}}}|}}.</span></includeonly><noinclude>\nEquivalente à `{{Citar episódio}}` / `{{Cite episode}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n<ref>{{Citar_episódio|título=Piloto|série=Série Exemplo|temporada=1|número=1|emissora=TV Cultura|data=2025}}</ref>\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "título",
      "titulo",
      "série",
      "temporada",
      "número",
      "emissora",
      "data"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citar-patente",
    "name": "Citar patente",
    "description": "Formata citações de documentos e registros oficiais de patentes industriais",
    "content": "<includeonly><span class=\"mw-citation text-xs\">{{#if:{{{inventor|{{{autor|}}}}}}|{{{inventor|{{{autor}}}}}}. |}}''{{{título|{{{titulo|Patente}}}}}}''{{#if:{{{país|}}}|. {{{país}}}|}}{{#if:{{{número|}}}| Patente nº {{{número}}}|}}{{#if:{{{data|}}}|, {{{data}}}|}}.</span></includeonly><noinclude>\nEquivalente à `{{Citar patente}}` / `{{Cite patent}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n<ref>{{Citar_patente|inventor=Santos, A.|título=Sistema de acoplamento eletromagnético|país=Brasil|número=BR1020250001|data=2025}}</ref>\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "inventor",
      "autor",
      "título",
      "titulo",
      "país",
      "número",
      "data"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citar-lista-de-discussao",
    "name": "Citar lista de discussão",
    "description": "Formata citações de mensagens arquivadas em listas de discussão técnicas e RFCs",
    "content": "<includeonly><span class=\"mw-citation text-xs\">{{#if:{{{autor|}}}|{{{autor}}}. |}}{{#if:{{{url|}}}|«[{{{url}}} {{{título|{{{titulo|Mensagem em lista}}}}}}]»|«{{{título|{{{titulo|Mensagem em lista}}}}}}»}}{{#if:{{{lista|}}}|. Lista de discussão ''{{{lista}}}''|}}{{#if:{{{data|}}}|, {{{data}}}|}}.</span></includeonly><noinclude>\nEquivalente à `{{Cite mailing list}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n<ref>{{Citar_lista_de_discussão|autor=Torvalds, L.|título=Linux 0.01 release|lista=comp.os.minix|data=1991}}</ref>\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "autor",
      "url",
      "título",
      "titulo",
      "lista",
      "data"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-wikisource",
    "name": "Wikisource",
    "description": "Caixa de projeto irmão para textos originais e documentos em domínio público no Wikisource",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border border-[#a2a9b1] dark:border-gray-700 bg-[#f8f9fa] dark:bg-gray-900 text-xs flex items-center gap-2.5\"><span class=\"text-lg leading-none\">📜</span><div>O '''Wikisource''' possui textos originais relacionados a '''[https://pt.wikisource.org/wiki/{{{1|{{PAGENAME}}}}} {{{2|{{{1|{{PAGENAME}}}}}}}}]'''.</div></div></includeonly><noinclude>\nEquivalente à `{{Wikisource}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Wikisource|Dom Casmurro}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de navegação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Navegação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-wikivoyage",
    "name": "Wikivoyage",
    "description": "Caixa de projeto irmão com ligação para guias turísticos no Wikivoyage",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border border-[#a2a9b1] dark:border-gray-700 bg-[#f8f9fa] dark:bg-gray-900 text-xs flex items-center gap-2.5\"><span class=\"text-lg leading-none\">🧭</span><div>O guia de viagens '''Wikivoyage''' possui informações sobre '''[https://pt.wikivoyage.org/wiki/{{{1|{{PAGENAME}}}}} {{{2|{{{1|{{PAGENAME}}}}}}}}]'''.</div></div></includeonly><noinclude>\nEquivalente à `{{Wikivoyage}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Wikivoyage|São Paulo}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de navegação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Navegação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-wikinoticias",
    "name": "Wikinotícias",
    "description": "Caixa de projeto irmão para reportagens jornalísticas livres no Wikinotícias",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border border-[#a2a9b1] dark:border-gray-700 bg-[#f8f9fa] dark:bg-gray-900 text-xs flex items-center gap-2.5\"><span class=\"text-lg leading-none\">📰</span><div>O '''Wikinotícias''' possui notícias relacionadas a '''[https://pt.wikinews.org/wiki/{{{1|{{PAGENAME}}}}} {{{2|{{{1|{{PAGENAME}}}}}}}}]'''.</div></div></includeonly><noinclude>\nEquivalente à `{{Wikinotícias}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Wikinotícias|Transporte ferroviário em São Paulo}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de navegação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Navegação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-wikilivros",
    "name": "Wikilivros",
    "description": "Caixa de projeto irmão com ligação para manuais didáticos abertos no Wikilivros",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border border-[#a2a9b1] dark:border-gray-700 bg-[#f8f9fa] dark:bg-gray-900 text-xs flex items-center gap-2.5\"><span class=\"text-lg leading-none\">📚</span><div>O '''Wikilivros''' possui um livro ou manual aberto sobre '''[https://pt.wikibooks.org/wiki/{{{1|{{PAGENAME}}}}} {{{2|{{{1|{{PAGENAME}}}}}}}}]'''.</div></div></includeonly><noinclude>\nEquivalente à `{{Wikilivros}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Wikilivros|Programação em TypeScript}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de navegação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Navegação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-wikiversidade",
    "name": "Wikiversidade",
    "description": "Caixa de projeto irmão para cursos e recursos educacionais abertos na Wikiversidade",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border border-[#a2a9b1] dark:border-gray-700 bg-[#f8f9fa] dark:bg-gray-900 text-xs flex items-center gap-2.5\"><span class=\"text-lg leading-none\">🎓</span><div>A '''Wikiversidade''' possui materiais de aprendizagem sobre '''[https://pt.wikiversity.org/wiki/{{{1|{{PAGENAME}}}}} {{{2|{{{1|{{PAGENAME}}}}}}}}]'''.</div></div></includeonly><noinclude>\nEquivalente à `{{Wikiversidade}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Wikiversidade|Engenharia de Software}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de navegação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Navegação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-viaf",
    "name": "VIAF",
    "description": "Ligação para registro de autoridade internacional no VIAF (Virtual International Authority File)",
    "content": "<includeonly><span class=\"text-xs font-mono\">VIAF: [https://viaf.org/viaf/{{{1|1}}} {{{1|1}}}]</span></includeonly><noinclude>\nEquivalente à `{{VIAF}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{VIAF|95151633}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-isni",
    "name": "ISNI",
    "description": "Ligação padronizada para o Identificador Internacional Normalizado de Nomes (ISNI)",
    "content": "<includeonly><span class=\"text-xs font-mono\">ISNI: [https://isni.org/isni/{{{1|0000000121032683}}} {{{1|0000000121032683}}}]</span></includeonly><noinclude>\nEquivalente à `{{ISNI}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{ISNI|0000000121032683}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-arvore-genealogica",
    "name": "Árvore genealógica",
    "description": "Estrutura visual em três gerações para representar linhagens familiares ou sucessões históricas",
    "content": "<includeonly><div class=\"my-3 p-3 rounded border border-[#a2a9b1] dark:border-gray-700 bg-[#f8f9fa] dark:bg-gray-900 text-xs text-center space-y-2\"><div class=\"font-serif font-bold text-gray-800 dark:text-gray-200\">{{{título|Árvore Genealógica}}}</div><div class=\"flex justify-center items-center gap-3 flex-wrap\"><span class=\"px-2.5 py-1 rounded bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700\">{{{pai|Ascendente 1}}}</span><span class=\"text-gray-400\">+</span><span class=\"px-2.5 py-1 rounded bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700\">{{{mãe|Ascendente 2}}}</span></div><div class=\"text-gray-400 leading-none\">↓</div><div class=\"flex justify-center\"><span class=\"px-3 py-1.5 rounded bg-blue-50 dark:bg-blue-950/50 border border-blue-300 dark:border-blue-800 font-semibold\">{{{filho|{{{1|Descendente}}}}}}</span></div>{{#if:{{{netos|}}}|<div class=\"text-gray-400 leading-none\">↓</div><div class=\"text-[11px] text-gray-600 dark:text-gray-300\">{{{netos}}}</div>|}}</div></includeonly><noinclude>\nEquivalente simplificada à `{{Árvore genealógica}}` / `{{Chart}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Árvore_genealógica|título=Linhagem Imperial|pai=D. Pedro I|mãe=D. Leopoldina|filho=D. Pedro II|netos=Princesa Isabel · Leopoldina}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "título",
      "pai",
      "mãe",
      "filho",
      "1",
      "netos"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-data-de-falecimento",
    "name": "Data de falecimento",
    "description": "Formata data de falecimento exibindo opcionalmente a idade calculada em biografias",
    "content": "<includeonly><span>{{{3|{{{dia|01}}}}}} de {{{2|{{{mês|janeiro}}}}}} de {{{1|{{{ano|2000}}}}}}{{#if:{{{4|}}}| ({{#expr:{{{1|2000}}}-{{{4|1950}}}}} anos)|}}</span></includeonly><noinclude>\nEquivalente à `{{Morte}}` / `{{Data de falecimento}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Data_de_falecimento|1908|setembro|29|1839}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "3",
      "dia",
      "2",
      "mês",
      "1",
      "ano",
      "4"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-idade-em-anos-e-dias",
    "name": "Idade em anos e dias",
    "description": "Calcula e exibe a diferença temporal em anos entre duas datas para mandatos e biografias",
    "content": "<includeonly><span>{{#expr:{{{2|2026}}}-{{{1|2000}}}}} anos{{#if:{{{dias|}}}| e {{{dias}}} dias|}}</span></includeonly><noinclude>\nEquivalente à `{{Idade em anos e dias}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Idade_em_anos_e_dias|1992|2026|dias=187}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "2",
      "1",
      "dias"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-legenda",
    "name": "Legenda",
    "description": "Exibe quadrado colorido com rótulo explicativo para legendas de mapas, gráficos e linhas de transporte",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1.5 text-xs\"><span class=\"inline-block w-3 h-3 rounded-xs border border-black/20 dark:border-white/20 shrink-0\" style=\"background-color:{{{1|#3366cc}}};\"></span><span>{{{2|Item da legenda}}}</span></span></includeonly><noinclude>\nEquivalente à clássica `{{Legenda}}` / `{{Legend}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Legenda|#9e1c40|Linha 7-Rubi (CPTM)}}\n{{Legenda|#007b5f|Linha 11-Coral (CPTM)}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-subtitulo",
    "name": "Subtítulo",
    "description": "Renderiza subtítulo editorial discreto e elegante abaixo de títulos ou seções",
    "content": "<includeonly><div class=\"text-sm text-gray-600 dark:text-gray-400 italic -mt-1 mb-2\">{{{1|Subtítulo explicativo}}}</div></includeonly><noinclude>\nEquivalente à `{{Subtítulo}}` / `{{Subhead}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Subtítulo|Evolução histórica da malha ferroviária metropolitana}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-sem-ligacao",
    "name": "Sem ligação",
    "description": "Exibe um termo de forma limpa sem gerar wikilink vermelho ou azul",
    "content": "<includeonly><span title=\"Termo mantido sem ligação interna intencionalmente\">{{{1|termo}}}</span></includeonly><noinclude>\nEquivalente à `{{Sem ligação}}` / `{{Nolink}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Sem_ligação|Termo Técnico}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-codigo-fonte",
    "name": "Código fonte",
    "description": "Exibe trecho curto de código inline com etiqueta opcional de linguagem",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1\">{{#if:{{{lang|}}}|<span class=\"text-[10px] font-sans px-1 py-0.2 rounded bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200\">{{{lang}}}</span>|}}<code class=\"px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 font-mono text-[11px]\">{{{1|código}}}</code></span></includeonly><noinclude>\nEquivalente à `{{Código}}` / `{{Sxhl}}` inline para artigos de computação.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Código_fonte|lang=ts|const wiki = 'WikiWazzimaGiygg';}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "lang",
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-celula-sim",
    "name": "Célula sim",
    "description": "Selo verde estilizado \"Sim\" para uso em células de tabelas comparativas da Wikipédia",
    "content": "<includeonly><span class=\"inline-block px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/70 text-emerald-900 dark:text-emerald-200 font-semibold text-xs border border-emerald-300 dark:border-emerald-800\">{{{1|Sim}}}</span></includeonly><noinclude>\nEquivalente à `{{Sim2}}` / `{{Yes}}` usada em tabelas comparativas de recursos na Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Célula_sim|Suportado}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-celula-nao",
    "name": "Célula não",
    "description": "Selo vermelho estilizado \"Não\" para uso em células de tabelas comparativas da Wikipédia",
    "content": "<includeonly><span class=\"inline-block px-2 py-0.5 rounded bg-red-100 dark:bg-red-950/70 text-red-900 dark:text-red-200 font-semibold text-xs border border-red-300 dark:border-red-800\">{{{1|Não}}}</span></includeonly><noinclude>\nEquivalente à `{{Não2}}` / `{{No}}` usada em tabelas comparativas de recursos na Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Célula_não|Indisponível}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-celula-neutro",
    "name": "Célula neutro",
    "description": "Selo cinza/âmbar \"N/A\" ou \"Parcial\" para uso em células de tabelas comparativas",
    "content": "<includeonly><span class=\"inline-block px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 font-medium text-xs border border-gray-300 dark:border-gray-700\">{{{1|N/A}}}</span></includeonly><noinclude>\nEquivalente à `{{N/A}}` / `{{Maybe}}` usada em tabelas comparativas na Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Célula_neutro|Opcional}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-lista-numerada",
    "name": "Lista numerada",
    "description": "Renderiza bloco estruturado de lista ordenada com título opcional",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border border-gray-200 dark:border-gray-800 bg-[#f8f9fa] dark:bg-gray-900 text-xs\">{{#if:{{{título|}}}|<div class=\"font-bold mb-1\">{{{título}}}</div>|}}<div class=\"pl-2\">{{{1|}}}</div></div></includeonly><noinclude>\nEquivalente à `{{Lista numerada}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Lista_numerada|título=Etapas principais|# Primeiro passo\n# Segundo passo}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "título",
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-placar",
    "name": "Placar",
    "description": "Exibe placa compacta com resultado de partidas esportivas entre duas equipes",
    "content": "<includeonly><div class=\"my-2 inline-flex items-center gap-2 px-3 py-1.5 rounded border border-[#a2a9b1] dark:border-gray-700 bg-[#f8f9fa] dark:bg-gray-900 text-xs font-medium\"><span class=\"font-semibold\">{{{1|Mandante}}}</span><span class=\"px-2 py-0.5 rounded bg-[#eaecf0] dark:bg-gray-800 font-mono font-bold\">{{{2|0}}} – {{{3|0}}}</span><span class=\"font-semibold\">{{{4|Visitante}}}</span></div></includeonly><noinclude>\nEquivalente à `{{FutebolResultado}}` / `{{Score}}` da Wikipédia para registrar placares esportivos.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Placar|Brasil|4|1|Coreia do Sul}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "2",
      "3",
      "4"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-medalha",
    "name": "Medalha",
    "description": "Exibe medalha olímpica ou esportiva (ouro, prata, bronze) com competição opcional",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[11px] font-bold {{#switch:{{lc:{{{1|ouro}}}}}|prata|silver=bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-600|bronze=bg-orange-100 dark:bg-orange-950/60 text-orange-900 dark:text-orange-200 border-orange-300 dark:border-orange-800|#default=bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border-amber-300 dark:border-amber-700}}\">{{#switch:{{lc:{{{1|ouro}}}}}|prata|silver=🥈 Prata|bronze=🥉 Bronze|#default=🥇 Ouro}}{{#if:{{{2|}}}| · {{{2}}}|}}</span></includeonly><noinclude>\nEquivalente à `{{Medalha}}` / `{{MedalGold}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Medalha|ouro|Jogos Olímpicos de 2024}}\n{{Medalha|prata|Campeonato Mundial}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-nota-de-traducao",
    "name": "Nota de tradução",
    "description": "Aviso discreto de rodapé atribuindo crédito pela tradução parcial ou integral de outra edição da Wikipédia",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border border-gray-200 dark:border-gray-800 bg-[#f8f9fa] dark:bg-gray-900 text-[11px] text-gray-600 dark:text-gray-300\">🌐 ''Este artigo foi inicialmente traduzido, total ou parcialmente, do artigo da Wikipédia em {{{idioma|{{{1|inglês}}}}}} cujo título é «'''{{{artigo|{{{2|{{PAGENAME}}}}}}'''»''.</div></includeonly><noinclude>\nEquivalente à `{{Nota de tradução}}` / `{{Translated page}}` usada na seção Notas e Referências.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Nota_de_tradução|inglês|Companhia Paulista de Trens Metropolitanos}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "idioma",
      "1",
      "artigo",
      "2"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-esplanada",
    "name": "Esplanada",
    "description": "Caixa de convite direcionando discussões amplas para a Esplanada ou fórum comunitário",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border border-blue-300 dark:border-blue-800 bg-blue-50/75 dark:bg-blue-950/30 text-xs text-blue-950 dark:text-blue-200 flex items-center gap-2.5\"><span class=\"text-lg leading-none shrink-0\">🏛️</span><div>'''Debate comunitário:''' Propostas gerais e políticas editoriais são debatidas na Esplanada e no [[Especial:Conselho_de_Arbitragem|Conselho de Arbitragem]].{{#if:{{{1|}}}| Tópico: '''{{{1}}}'''.|}}</div></div></includeonly><noinclude>\nEquivalente à `{{Esplanada}}` / `{{Village pump}}` da Wikipédia lusófona.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Esplanada|Padronização de categorias ferroviárias}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Navegação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-consenso",
    "name": "Consenso",
    "description": "Selo verde oficial indicando que uma discussão foi encerrada por consenso comunitário",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-800 font-bold text-[11px]\">🤝 Consenso alcançado</span>{{#if:{{{1|}}}| — {{{1}}}|}}</includeonly><noinclude>\nEquivalente à `{{Consenso}}` da Wikipédia para fechamento de debates e propostas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Consenso|Aprovada a unificação das predefinições de transporte.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-sem-consenso",
    "name": "Sem consenso",
    "description": "Selo indicando que uma proposta ou discussão foi encerrada sem obtenção de consenso",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-800 font-bold text-[11px]\">⚖️ Sem consenso</span>{{#if:{{{1|}}}| — {{{1}}}|}}</includeonly><noinclude>\nEquivalente à `{{Sem consenso}}` / `{{No consensus}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Sem_consenso|Mantido o estado anterior da página por ausência de maioria clara.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-cancelado",
    "name": "Cancelado",
    "description": "Selo indicando que um pedido, proposta ou votação foi cancelado ou retirado pelo proponente",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded bg-gray-200 dark:bg-gray-800 text-gray-800 dark:text-gray-200 border border-gray-300 dark:border-gray-700 font-bold text-[11px]\">🚫 Cancelado</span>{{#if:{{{1|}}}| — {{{1}}}|}}</includeonly><noinclude>\nEquivalente à `{{Cancelado}}` / `{{Withdrawn}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Cancelado|Pedido retirado pelo autor antes do encerramento.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-ator",
    "name": "Info/Ator",
    "description": "Caixa informativa biográfica para atores, atrizes e profissionais de cinema, teatro e televisão",
    "content": "<includeonly>{{Infobox ator\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{ocupação|Ator / Atriz}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| ocupação = {{{ocupação|}}}\n| nascimento = {{{nascimento|}}}\n| nacionalidade = {{{nacionalidade|}}}\n| cônjuge = {{{cônjuge|}}}\n| período_atividade = {{{atividade|{{{período_atividade|}}}}}}\n| prêmios = {{{prêmios|}}}\n| site = {{{site|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Ator}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Ator\n| nome = Fernanda Montenegro\n| ocupação = Atriz\n| nascimento = 16 de outubro de 1929\n| nacionalidade = Brasileira\n| atividade = 1945–presente\n| prêmios = Urso de Prata, Emmy Internacional\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "ocupação",
      "imagem",
      "legenda",
      "nascimento",
      "nacionalidade",
      "cônjuge",
      "atividade",
      "período_atividade",
      "prêmios",
      "site"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-futebolista",
    "name": "Info/Futebolista",
    "description": "Ficha esportiva para jogadores, ex-jogadores e técnicos de futebol",
    "content": "<includeonly>{{Infobox futebolista\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{posição|Futebolista}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| nascimento = {{{nascimento|}}}\n| nacionalidade = {{{nacionalidade|}}}\n| altura = {{{altura|}}}\n| posição = {{{posição|}}}\n| clube_atual = {{{clube_atual|}}}\n| camisa = {{{camisa|}}}\n| seleção = {{{seleção|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Futebolista}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Futebolista\n| nome = Marta Vieira da Silva\n| nacionalidade = Brasileira\n| posição = Atacante / Meia\n| altura = 1,62 m\n| clube_atual = Orlando Pride\n| camisa = 10\n| seleção = Seleção Brasileira\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "posição",
      "imagem",
      "legenda",
      "nascimento",
      "nacionalidade",
      "altura",
      "clube_atual",
      "camisa",
      "seleção"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-cientista",
    "name": "Info/Cientista",
    "description": "Caixa biográfica para pesquisadores, físicos, matemáticos, biólogos e inventores",
    "content": "<includeonly>{{Infobox cientista\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{campo|Cientista}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| nascimento = {{{nascimento|}}}\n| falecimento = {{{falecimento|}}}\n| nacionalidade = {{{nacionalidade|}}}\n| campo = {{{campo|}}}\n| instituição = {{{instituição|}}}\n| alma_mater = {{{alma_mater|}}}\n| descobertas = {{{descobertas|}}}\n| prêmios = {{{prêmios|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Cientista}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Cientista\n| nome = César Lattes\n| nascimento = 11 de julho de 1924\n| falecimento = 8 de março de 2005\n| nacionalidade = Brasileiro\n| campo = Física nuclear e partículas\n| instituição = USP / Unicamp / CBPF\n| descobertas = Méson pi (píon)\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "campo",
      "imagem",
      "legenda",
      "nascimento",
      "falecimento",
      "nacionalidade",
      "instituição",
      "alma_mater",
      "descobertas",
      "prêmios"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-escritor",
    "name": "Info/Escritor",
    "description": "Ficha literária para romancistas, poetas, dramaturgos, jornalistas e ensaístas",
    "content": "<includeonly>{{Infobox escritor\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{ocupação|Escritor(a)}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| nascimento = {{{nascimento|}}}\n| falecimento = {{{falecimento|}}}\n| nacionalidade = {{{nacionalidade|}}}\n| ocupação = {{{ocupação|}}}\n| gênero = {{{gênero|}}}\n| movimento = {{{movimento|}}}\n| obras_notáveis = {{{obras_notáveis|}}}\n| prêmios = {{{prêmios|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Escritor}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Escritor\n| nome = Machado de Assis\n| nascimento = 21 de junho de 1839\n| falecimento = 29 de setembro de 1908\n| nacionalidade = Brasileiro\n| gênero = Romance, conto, crônica\n| movimento = Realismo\n| obras_notáveis = Dom Casmurro, Memórias Póstumas de Brás Cubas\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "ocupação",
      "imagem",
      "legenda",
      "nascimento",
      "falecimento",
      "nacionalidade",
      "gênero",
      "movimento",
      "obras_notáveis",
      "prêmios"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-monarca",
    "name": "Info/Monarca",
    "description": "Ficha histórica para imperadores, reis, príncipes regentes e soberanos",
    "content": "<includeonly>{{Infobox monarca\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{título|Monarca}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| título = {{{título|}}}\n| reinado = {{{reinado|}}}\n| coroação = {{{coroação|}}}\n| predecessor = {{{predecessor|}}}\n| sucessor = {{{sucessor|}}}\n| dinastia = {{{dinastia|}}}\n| nascimento = {{{nascimento|}}}\n| falecimento = {{{falecimento|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Monarca}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Monarca\n| nome = Pedro II do Brasil\n| título = Imperador do Brasil\n| reinado = 1831–1889\n| coroação = 18 de julho de 1841\n| predecessor = Pedro I do Brasil\n| dinastia = Casa de Bragança\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "título",
      "imagem",
      "legenda",
      "reinado",
      "coroação",
      "predecessor",
      "sucessor",
      "dinastia",
      "nascimento",
      "falecimento"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-santo",
    "name": "Info/Santo",
    "description": "Caixa hagiográfica para santos, beatos e mártires reconhecidos por tradições religiosas",
    "content": "<includeonly>{{Infobox santo\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{título|Santo}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| título = {{{título|}}}\n| nascimento = {{{nascimento|}}}\n| falecimento = {{{falecimento|}}}\n| venerado_em = {{{venerado_em|}}}\n| canonização = {{{canonização|}}}\n| dia_festivo = {{{dia_festivo|}}}\n| padroado = {{{padroado|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Santo}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Santo\n| nome = Irmã Dulce\n| título = Santa Dulce dos Pobres\n| venerado_em = Igreja Católica\n| canonização = 13 de outubro de 2019\n| dia_festivo = 13 de agosto\n| padroado = Pobres e enfermos\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "título",
      "imagem",
      "legenda",
      "nascimento",
      "falecimento",
      "venerado_em",
      "canonização",
      "dia_festivo",
      "padroado"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-partido-politico",
    "name": "Info/Partido político",
    "description": "Ficha institucional para partidos políticos, frentes parlamentares e agremiações",
    "content": "<includeonly>{{Infobox partido político\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{sigla|Partido político}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| sigla = {{{sigla|}}}\n| presidente = {{{presidente|}}}\n| fundação = {{{fundação|}}}\n| sede = {{{sede|}}}\n| ideologia = {{{ideologia|}}}\n| espectro = {{{espectro|}}}\n| cores = {{{cores|}}}\n| país = {{{país|}}}\n| site = {{{site|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Partido político}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Partido_político\n| nome = Partido Exemplo\n| sigla = PE\n| fundação = 1988\n| ideologia = Social-democracia\n| espectro = Centro\n| país = Brasil\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "sigla",
      "imagem",
      "legenda",
      "presidente",
      "fundação",
      "sede",
      "ideologia",
      "espectro",
      "cores",
      "país",
      "site"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-ilha",
    "name": "Info/Ilha",
    "description": "Ficha geográfica para ilhas, atóis e arquipélagos",
    "content": "<includeonly>{{Infobox ilha\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{arquipélago|Ilha}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| localização = {{{localização|}}}\n| arquipélago = {{{arquipélago|}}}\n| país = {{{país|}}}\n| área = {{{área|}}}\n| altitude = {{{altitude|}}}\n| população = {{{população|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Ilha}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Ilha\n| nome = Fernando de Noronha\n| localização = Oceano Atlântico Sul\n| arquipélago = Fernando de Noronha\n| país = Brasil\n| área = 18,6 km²\n| altitude = 323 m (Morro do Pico)\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "arquipélago",
      "imagem",
      "legenda",
      "localização",
      "país",
      "área",
      "altitude",
      "população"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-ponte",
    "name": "Info/Ponte",
    "description": "Ficha técnica de engenharia para pontes, viadutos e passarelas",
    "content": "<includeonly>{{Infobox ponte\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{tipo|Ponte / Viaduto}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| localização = {{{localização|}}}\n| travessia = {{{travessia|}}}\n| tipo = {{{tipo|}}}\n| comprimento = {{{comprimento|}}}\n| altura = {{{altura|}}}\n| vão_principal = {{{vão_principal|}}}\n| inauguração = {{{inauguração|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Ponte}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Ponte\n| nome = Ponte Rio–Niterói\n| localização = Rio de Janeiro / Niterói\n| travessia = Baía de Guanabara\n| tipo = Ponte em viga caixão\n| comprimento = 13,29 km\n| vão_principal = 300 m\n| inauguração = 4 de março de 1974\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "tipo",
      "imagem",
      "legenda",
      "localização",
      "travessia",
      "comprimento",
      "altura",
      "vão_principal",
      "inauguração"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-galaxia",
    "name": "Info/Galáxia",
    "description": "Ficha astronômica para galáxias, aglomerados estelares e nebulosas",
    "content": "<includeonly>{{Infobox galáxia\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{tipo|Galáxia}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| tipo = {{{tipo|}}}\n| constelação = {{{constelação|}}}\n| ascensão_reta = {{{ascensão_reta|}}}\n| declinação = {{{declinação|}}}\n| distância = {{{distância|}}}\n| magnitude = {{{magnitude|}}}\n| descoberta = {{{descoberta|}}}\n| descobridor = {{{descobridor|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Galáxia}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Galáxia\n| nome = Galáxia de Andrômeda (M31)\n| tipo = Espiral (SA(s)b)\n| constelação = Andrômeda\n| distância = 2,54 milhões de anos-luz\n| magnitude = +3,44\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "tipo",
      "imagem",
      "legenda",
      "constelação",
      "ascensão_reta",
      "declinação",
      "distância",
      "magnitude",
      "descoberta",
      "descobridor"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-constelacao",
    "name": "Info/Constelação",
    "description": "Ficha astronômica para as 88 constelações oficiais da União Astronômica Internacional",
    "content": "<includeonly>{{Infobox constelação\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = Constelação da UAI\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| genitivo = {{{genitivo|}}}\n| abreviatura = {{{abreviatura|}}}\n| área = {{{área|}}}\n| estrela_brilhante = {{{estrela_brilhante|}}}\n| vizinhas = {{{vizinhas|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Constelação}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Constelação\n| nome = Cruzeiro do Sul\n| genitivo = Crucis\n| abreviatura = Cru\n| área = 68 graus quadrados\n| estrela_brilhante = Acrux (α Crucis)\n| vizinhas = Centaurus, Musca\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "imagem",
      "legenda",
      "genitivo",
      "abreviatura",
      "área",
      "estrela_brilhante",
      "vizinhas"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-anime",
    "name": "Info/Anime",
    "description": "Ficha cultural para séries de anime, mangás, light novels e OVAs",
    "content": "<includeonly>{{Infobox animangá\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{gênero|Anime / Mangá}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| criador = {{{criador|}}}\n| gênero = {{{gênero|}}}\n| estúdio = {{{estúdio|}}}\n| emissora = {{{emissora|}}}\n| episódios = {{{episódios|}}}\n| volumes = {{{volumes|}}}\n| ano = {{{ano|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Animangá}}` / `{{Info/Anime}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Anime\n| nome = A Viagem de Chihiro\n| criador = Hayao Miyazaki\n| gênero = Fantasia, Aventura\n| estúdio = Studio Ghibli\n| ano = 2001\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "gênero",
      "imagem",
      "legenda",
      "criador",
      "estúdio",
      "emissora",
      "episódios",
      "volumes",
      "ano"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-podcast",
    "name": "Info/Podcast",
    "description": "Caixa informativa para programas em áudio digital, videocasts e web-séries em podcast",
    "content": "<includeonly>{{Infobox podcast\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{gênero|Podcast}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| apresentador = {{{apresentador|}}}\n| gênero = {{{gênero|}}}\n| idioma = {{{idioma|}}}\n| episódios = {{{episódios|}}}\n| duração = {{{duração|}}}\n| plataforma = {{{plataforma|}}}\n| início = {{{início|}}}\n| site = {{{site|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Podcast}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Podcast\n| nome = Ciência Aberta Cast\n| apresentador = Equipe Editorial\n| gênero = Divulgação científica\n| idioma = Português\n| episódios = 120\n| duração = 45 min\n| início = 2023\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "gênero",
      "imagem",
      "legenda",
      "apresentador",
      "idioma",
      "episódios",
      "duração",
      "plataforma",
      "início",
      "site"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-console",
    "name": "Info/Console",
    "description": "Ficha técnica de hardware para consoles de videogame de mesa e portáteis",
    "content": "<includeonly>{{Infobox console\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{geração|Console de videogame}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| fabricante = {{{fabricante|}}}\n| geração = {{{geração|}}}\n| lançamento = {{{lançamento|}}}\n| descontinuado = {{{descontinuado|}}}\n| mídia = {{{mídia|}}}\n| cpu = {{{cpu|}}}\n| vendas = {{{vendas|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Console}}` / `{{Info/Videogame}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Console\n| nome = Super Nintendo Entertainment System\n| fabricante = Nintendo\n| geração = Quarta geração (16-bit)\n| lançamento = 21 de novembro de 1990\n| mídia = Cartucho\n| vendas = 49,1 milhões de unidades\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "geração",
      "imagem",
      "legenda",
      "fabricante",
      "lançamento",
      "descontinuado",
      "mídia",
      "cpu",
      "vendas"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-instrumento-musical",
    "name": "Info/Instrumento musical",
    "description": "Ficha organológica para instrumentos musicais acústicos e eletrônicos",
    "content": "<includeonly>{{Infobox instrumento musical\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{classificação|Instrumento musical}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| classificação = {{{classificação|}}}\n| extensão_sonora = {{{extensão_sonora|}}}\n| origem = {{{origem|}}}\n| materiais = {{{materiais|}}}\n| músicos = {{{músicos|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Instrumento musical}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Instrumento_musical\n| nome = Violão\n| classificação = Cordofone beliscado\n| origem = Península Ibérica\n| materiais = Madeira (jacarandá, abeto), cordas de náilon ou aço\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "classificação",
      "imagem",
      "legenda",
      "extensão_sonora",
      "origem",
      "materiais",
      "músicos"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-anexo-destacado",
    "name": "Anexo destacado",
    "description": "Selo superior indicando que a lista ou anexo foi eleito conteúdo destacado pela comunidade",
    "content": "<includeonly><div class=\"my-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-amber-400 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 text-xs font-semibold\"><span>⭐</span><span>Anexo / Lista Destacada</span>{{#if:{{{1|}}}|<span class=\"font-normal opacity-80\">({{{1}}})</span>|}}</div></includeonly><noinclude>\nEquivalente à `{{Anexo destacado}}` da Wikipédia em português para listas e anexos que atingiram excelência editorial.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Anexo_destacado}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-portal-destacado",
    "name": "Portal destacado",
    "description": "Selo indicando que um portal temático foi reconhecido como destaque editorial",
    "content": "<includeonly><div class=\"my-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-indigo-400 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200 text-xs font-semibold\"><span>🌐</span><span>Portal Destacado</span>{{#if:{{{1|}}}|<span class=\"font-normal opacity-80\">— {{{1}}}</span>|}}</div></includeonly><noinclude>\nEquivalente à `{{Portal destacado}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Portal_destacado|Transporte ferroviário}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-nao-enciclopedico",
    "name": "Não enciclopédico",
    "description": "Aviso de manutenção indicando que o texto apresenta tom ensaístico, opinativo ou não enciclopédico",
    "content": "<includeonly>{{Ambox|tipo=estilo|título=Texto não enciclopédico|texto=Esta página ou seção parece conter linguagem opinativa, ensaio pessoal ou formato incompatível com o estilo enciclopédico neutro.{{#if:{{{motivo|}}}| Motivo: {{{motivo}}}.|}}|data={{{data|}}}}}[[Categoria:Artigos que carecem de revisão]]</includeonly><noinclude>\nEquivalente à `{{Não enciclopédico}}` / `{{Tom opinativo}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Não_enciclopédico|data=Dezembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "motivo",
      "data"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-sinopse-longa",
    "name": "Sinopse longa",
    "description": "Aviso para seções de enredo ou sinopse de filmes, livros e jogos excessivamente detalhadas",
    "content": "<includeonly>{{Ambox|tipo=estilo|título=Resumo de enredo muito longo|texto=O resumo da trama desta obra está excessivamente detalhado. Recomenda-se condensar a sinopse mantendo foco nos acontecimentos principais e na análise crítica.|data={{{data|}}}}}[[Categoria:Artigos que carecem de revisão]]</includeonly><noinclude>\nEquivalente à `{{Sinopse longa}}` / `{{Plot}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Sinopse_longa|data=Dezembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-trivialidade",
    "name": "Trivialidade",
    "description": "Sinaliza seção com curiosidades soltas que devem ser integradas ao corpo do artigo ou removidas",
    "content": "<includeonly>{{Ambox|tipo=estilo|título=Seção de trivialidades|texto=Esta seção contém uma lista de fatos triviais ou desconexos. Informações relevantes e verificáveis devem ser integradas de forma orgânica ao texto principal.|data={{{data|}}}}}[[Categoria:Artigos que carecem de revisão]]</includeonly><noinclude>\nEquivalente à `{{Trivialidade}}` / `{{Trivia}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Trivialidade|data=Dezembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-atualizar-secao",
    "name": "Atualizar seção",
    "description": "Banner específico de manutenção sinalizando que uma seção do artigo está desatualizada",
    "content": "<includeonly>{{Ambox|tipo=aviso|título=Seção desatualizada|texto=Esta seção específica necessita de atualização para incorporar dados, normas ou acontecimentos recentes.{{#if:{{{1|}}}| Detalhe: {{{1}}}.|}}|data={{{data|}}}}}[[Categoria:Artigos desatualizados]]</includeonly><noinclude>\nEquivalente à `{{Atualizar seção}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Atualizar_seção|Frota operacional de 2026|data=Dezembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "1",
      "data"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-revisao-ortografica",
    "name": "Revisão ortográfica",
    "description": "Marcação editorial solicitando revisão gramatical, ortográfica e de concordância",
    "content": "<includeonly>{{Ambox|tipo=estilo|título=Revisão ortográfica e gramatical|texto=Este texto apresenta desvios ortográficos, problemas de pontuação ou concordância e requer revisão linguística para adequação à norma culta.|data={{{data|}}}}}[[Categoria:Artigos que carecem de revisão]]</includeonly><noinclude>\nEquivalente à `{{Revisão ortográfica}}` / `{{Copy edit}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Revisão_ortográfica|data=Dezembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-formatar-artigo",
    "name": "Formatar artigo",
    "description": "Aviso solicitando organização de seções, negrito inicial, infobox e formatação ao livro de estilo",
    "content": "<includeonly>{{Ambox|tipo=estilo|título=Formatar conforme o livro de estilo|texto=Este artigo precisa de padronização estrutural (títulos de seção, introdução objetiva, ligações internas e formatação de referências).|data={{{data|}}}}}[[Categoria:Artigos que carecem de revisão]]</includeonly><noinclude>\nEquivalente à `{{Formatar artigo}}` / `{{Cleanup}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Formatar_artigo|data=Dezembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-controversia",
    "name": "Controvérsia",
    "description": "Aviso indicando que o artigo aborda tema controverso e exige equilíbrio rigoroso de fontes",
    "content": "<includeonly>{{Ambox|tipo=aviso|título=Tema controverso — mantenha a neutralidade|texto=Este artigo trata de um assunto objeto de debate ou controvérsia pública. Edições devem apresentar todos os pontos de vista relevantes com peso proporcional e fontes independentes.|data={{{data|}}}}}</includeonly><noinclude>\nEquivalente à `{{Controvérsia}}` / `{{Controversial}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Controvérsia|data=Dezembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-em-revisao",
    "name": "Em revisão",
    "description": "Banner indicando que o artigo passa por avaliação por pares ou candidatura a destaque",
    "content": "<includeonly>{{Ambox|tipo=nota|título=Artigo em processo de revisão|texto=Este verbete está sob revisão editorial ou candidatura a artigo bom/destacado. Sugestões de melhoria podem ser deixadas na página de discussão.{{#if:{{{revisor|}}}| Revisor: {{{revisor}}}.|}}|data={{{data|}}}}}</includeonly><noinclude>\nEquivalente à `{{Em revisão}}` / `{{Peer review}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Em_revisão|revisor=EditorExemplo|data=Dezembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "revisor",
      "data"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-carece-de-verificacao",
    "name": "Carece de verificação",
    "description": "Marcação inline [verificar] alertando que uma informação específica precisa ser conferida na fonte",
    "content": "<includeonly><sup class=\"text-[10px] text-amber-700 dark:text-amber-400 font-semibold\" title=\"Esta afirmação carece de verificação direta na fonte citada\">[verificar{{#if:{{{data|}}}| ({{{data}}})|}}]</sup></includeonly><noinclude>\nEquivalente à `{{Verificar}}` / `{{Verify source}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nA linha atingiu 120 km de extensão em 2025.{{Carece_de_verificação}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-exemplo-necessario",
    "name": "Exemplo necessário",
    "description": "Marcação inline [exemplo necessário] solicitando caso ilustrativo ou evidência concreta",
    "content": "<includeonly><sup class=\"text-[10px] text-blue-700 dark:text-blue-400 font-semibold\" title=\"Esta afirmação genérica se beneficiaria de um exemplo concreto com fonte\">[exemplo necessário]</sup></includeonly><noinclude>\nEquivalente à `{{Exemplo necessário}}` / `{{Example needed}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nVários municípios adotaram o modelo posteriormente.{{Exemplo_necessário}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-segundo-quem",
    "name": "Segundo quem",
    "description": "Marcação inline [segundo quem?] sinalizando opiniões ou avaliações atribuídas de forma vaga",
    "content": "<includeonly><sup class=\"text-[10px] text-amber-700 dark:text-amber-400 font-semibold\" title=\"Especifique qual autor, entidade ou crítico sustenta esta afirmação\">[segundo quem?]</sup></includeonly><noinclude>\nEquivalente à `{{Segundo quem}}` / `{{According to whom}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nA obra é considerada um marco arquitetônico.{{Segundo_quem}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-paywall",
    "name": "Paywall",
    "description": "Etiqueta inline avisando que a fonte externa citada exige assinatura ou registro pago",
    "content": "<includeonly><span class=\"inline-flex items-center gap-0.5 text-[10px] px-1.5 py-0.2 rounded bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 font-medium\" title=\"O acesso integral a esta fonte pode exigir assinatura paga\">🔒 subscrição necessária</span></includeonly><noinclude>\nEquivalente à `{{Paywall}}` / `{{Subscrição}}` da Wikipédia em referências jornalísticas e periódicos.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n<ref>{{Citar_jornal|título=Matéria especial|jornal=Diário|url=https://exemplo.com}} {{Paywall}}</ref>\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citar-album",
    "name": "Citar álbum",
    "description": "Formata referências extraídas de encartes e notas técnicas de álbuns musicais",
    "content": "<includeonly><span class=\"mw-citation text-xs\">{{#if:{{{artista|}}}|{{{artista}}} |}}({{{ano|{{{data|s.d.}}}}}}). ''{{{título|{{{titulo|Álbum}}}}}}'' (encarte de álbum){{#if:{{{gravadora|}}}|. {{{gravadora}}}|}}{{#if:{{{catálogo|}}}| ({{{catálogo}}})|}}.</span></includeonly><noinclude>\nEquivalente à `{{Citar álbum}}` / `{{Cite album notes}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n<ref>{{Citar_álbum|artista=Elis Regina & Tom Jobim|título=Elis & Tom|gravadora=Philips Records|ano=1974}}</ref>\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "artista",
      "ano",
      "data",
      "título",
      "titulo",
      "gravadora",
      "catálogo"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citar-revista",
    "name": "Citar revista",
    "description": "Formata citações de reportagens e entrevistas publicadas em revistas impressas ou digitais",
    "content": "<includeonly><span class=\"mw-citation text-xs\">{{#if:{{{autor|}}}|{{{autor}}}. |}}{{#if:{{{url|}}}|«[{{{url}}} {{{título|{{{titulo|Artigo de revista}}}}}}]»|«{{{título|{{{titulo|Artigo de revista}}}}}}»}}{{#if:{{{revista|}}}|. ''{{{revista}}}''|}}{{#if:{{{edição|}}}| (n.º {{{edição}}})|}}{{#if:{{{data|}}}|, {{{data}}}|}}{{#if:{{{páginas|}}}|, pp. {{{páginas}}}|}}{{#if:{{{issn|}}}|. ISSN {{{issn}}}|}}.</span></includeonly><noinclude>\nEquivalente à `{{Citar revista}}` / `{{Cite magazine}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n<ref>{{Citar_revista|autor=Oliveira, Ana|título=O futuro dos trilhos urbanos|revista=Revista Engenharia|edição=645|data=2026|páginas=22–29}}</ref>\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "autor",
      "url",
      "título",
      "titulo",
      "revista",
      "edição",
      "data",
      "páginas",
      "issn"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citar-filme",
    "name": "Citar filme",
    "description": "Formata referências a filmes, longas-metragens e documentários audiovisuais",
    "content": "<includeonly><span class=\"mw-citation text-xs\">{{#if:{{{diretor|}}}|{{{diretor}}} (direção). |}}''{{{título|{{{titulo|Obra audiovisual}}}}}}'' (filme/documentário){{#if:{{{país|}}}|. {{{país}}}|}}{{#if:{{{distribuidora|}}}|: {{{distribuidora}}}|}}{{#if:{{{ano|}}}|, {{{ano}}}|}}{{#if:{{{duração|}}}| ({{{duração}}})|}}.</span></includeonly><noinclude>\nEquivalente à `{{Citar filme}}` / `{{Cite AV media}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n<ref>{{Citar_filme|título=Central do Brasil|diretor=Walter Salles|país=Brasil|ano=1998|duração=110 min}}</ref>\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "diretor",
      "título",
      "titulo",
      "país",
      "distribuidora",
      "ano",
      "duração"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-bibcode",
    "name": "Bibcode",
    "description": "Cria ligação externa formatada para identificadores astronômicos NASA ADS Bibcode",
    "content": "<includeonly><span class=\"text-xs font-mono\">[[Bibcode]]: [https://ui.adsabs.harvard.edu/abs/{{{1|}}} {{{1|2026ApJ...000..000A}}}]</span></includeonly><noinclude>\nEquivalente à `{{Bibcode}}` da Wikipédia para artigos de astronomia e astrofísica.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Bibcode|1998AJ....116.1009R}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-jstor",
    "name": "JSTOR",
    "description": "Cria ligação externa formatada para identificadores de artigos científicos no JSTOR",
    "content": "<includeonly><span class=\"text-xs font-mono\">JSTOR: [https://www.jstor.org/stable/{{{1|}}} {{{1|000000}}}]</span></includeonly><noinclude>\nEquivalente à `{{JSTOR}}` da Wikipédia para citações acadêmicas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{JSTOR|2303923}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-s2cid",
    "name": "S2CID",
    "description": "Cria ligação externa para identificadores de artigos no Semantic Scholar (S2CID)",
    "content": "<includeonly><span class=\"text-xs font-mono\">S2CID: [https://api.semanticscholar.org/CorpusID:{{{1|}}} {{{1|000000}}}]</span></includeonly><noinclude>\nEquivalente à `{{S2CID}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{S2CID|14892145}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-imdb",
    "name": "IMDb",
    "description": "Link padronizado de ligações externas para fichas de filmes, séries ou artistas no IMDb",
    "content": "<includeonly><span class=\"text-xs\">🎬 [https://www.imdb.com/{{#switch:{{lc:{{{tipo|title}}}}}|name|pessoa|ator=name|title}}/{{{id|{{{1|tt0000000}}}}}}/ '''{{{nome|{{{2|{{PAGENAME}}}}}}''' no IMDb]</span></includeonly><noinclude>\nEquivalente à `{{IMDb}}` da Wikipédia em português.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{IMDb|id=tt0140888|nome=Central do Brasil|tipo=title}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "tipo",
      "id",
      "1",
      "nome",
      "2"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-musicbrainz",
    "name": "MusicBrainz",
    "description": "Link padronizado para registros de artistas, álbuns e obras musicais no MusicBrainz",
    "content": "<includeonly><span class=\"text-xs\">🎵 [https://musicbrainz.org/{{{tipo|artist}}}/{{{1|}}} {{{nome|{{{2|{{PAGENAME}}}}}}}} no MusicBrainz]</span></includeonly><noinclude>\nEquivalente à `{{MusicBrainz}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{MusicBrainz|00000000-0000-0000-0000-000000000000|tipo=artist|nome=Artista Exemplo}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "tipo",
      "1",
      "nome",
      "2"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-openlibrary",
    "name": "OpenLibrary",
    "description": "Link formatado para edições, obras ou autores catalogados na Open Library",
    "content": "<includeonly><span class=\"text-xs\">📚 [https://openlibrary.org/works/{{{1|}}} {{{título|{{{2|Obra na Open Library}}}}}}] (Open Library: {{{1|OL1W}}})</span></includeonly><noinclude>\nEquivalente à `{{Open Library}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{OpenLibrary|OL26320A|Dom Casmurro}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1",
      "título",
      "2"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-lattes",
    "name": "Lattes",
    "description": "Link oficial para o Currículo Lattes (CNPq) de pesquisadores e docentes brasileiros",
    "content": "<includeonly><span class=\"text-xs\">🎓 [http://lattes.cnpq.br/{{{1|}}} Currículo Lattes de {{{2|{{PAGENAME}}}}}] (CNPq)</span></includeonly><noinclude>\nEquivalente à `{{Lattes}}` amplamente usada na Wikipédia em português em biografias de cientistas e professores.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{Lattes|1234567890123456|Nome do Pesquisador}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-ibge",
    "name": "IBGE",
    "description": "Link oficial padronizado para o portal Cidades@ e estatísticas municipais do IBGE",
    "content": "<includeonly><span class=\"text-xs\">🗺️ [https://cidades.ibge.gov.br/brasil/{{{uf|sp}}}/{{{1|sao-paulo}}}/panorama Dados oficiais no portal IBGE Cidades@]{{#if:{{{código|}}}| (Código IBGE: `{{{código}}}`)|}}</span></includeonly><noinclude>\nEquivalente à `{{IBGE}}` da Wikipédia em português para municípios e estados brasileiros.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{IBGE|sao-paulo|uf=sp|código=3550308}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "uf",
      "1",
      "código"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-dominio-publico",
    "name": "Domínio público",
    "description": "Caixa de atribuição indicando que parte do texto foi adaptada de obra em domínio público",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border border-gray-300 dark:border-gray-700 bg-[#f8f9fa] dark:bg-gray-900 text-[11px] text-gray-700 dark:text-gray-300\">⚖️ ''Este artigo incorpora texto de uma publicação atualmente em '''[[Direitos autorais|domínio público]]''': {{{1|Fonte original não especificada}}}.''</div></includeonly><noinclude>\nEquivalente à `{{Domínio público}}` / `{{IncorporaTextoPD}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Domínio_público|Encyclopædia Britannica (11.ª edição, 1911)}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-q",
    "name": "Q",
    "description": "Cria link direto formatado para itens semânticos (Q-IDs) no repositório Wikidata",
    "content": "<includeonly><span class=\"text-xs font-mono\">[https://www.wikidata.org/wiki/{{{1|Q42}}} {{#if:{{{2|}}}|{{{2}}} ({{{1|Q42}}})|{{{1|Q42}}}}}]</span></includeonly><noinclude>\nEquivalente à `{{Q}}` da Wikipédia para referenciar identificadores semânticos do Wikidata em discussões e documentações.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Q|Q174|São Paulo}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-outros-significados",
    "name": "Outros significados",
    "description": "Nota de desambiguação no topo do artigo direcionando para outros sentidos do mesmo termo",
    "content": "<includeonly><div class=\"my-1.5 pl-6 text-xs italic text-gray-600 dark:text-gray-400\">↳ Nota: Para outros significados, veja [[{{{1|{{PAGENAME}} (desambiguação)}}}]].</div></includeonly><noinclude>\nEquivalente à `{{Outros significados}}` / `{{Other uses}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Outros_significados|São Paulo (desambiguação)}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de navegação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Navegação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-ver-lista",
    "name": "Ver lista",
    "description": "Hatnote direcionando o leitor de uma seção para o anexo ou lista completa correspondente",
    "content": "<includeonly><div class=\"my-1.5 pl-6 text-xs italic text-gray-600 dark:text-gray-400\">↳ Ver lista completa: '''[[{{{1|Lista}}}]]'''</div></includeonly><noinclude>\nEquivalente à `{{Ver lista}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Ver_lista|Lista_de_estações_da_CPTM}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de navegação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Navegação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-topo",
    "name": "Topo",
    "description": "Link discreto para retornar rapidamente ao início de páginas extensas",
    "content": "<includeonly><div class=\"my-1 text-right text-[11px]\"><a href=\"#top\" class=\"text-[#3366cc] dark:text-[#729fcf] hover:underline\">↑ {{{1|Voltar ao topo}}}</a></div></includeonly><noinclude>\nEquivalente à `{{Topo}}` / `{{Back to top}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Topo}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de navegação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Navegação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-hlist",
    "name": "Hlist",
    "description": "Renderiza itens em lista horizontal separada por pontos médios (equivalente à {{hlist}})",
    "content": "<includeonly><span class=\"inline-flex flex-wrap items-center gap-x-1.5 text-xs\"><span>{{{1|}}}</span>{{#if:{{{2|}}}|<span class=\"opacity-50\">·</span><span>{{{2}}}</span>|}}{{#if:{{{3|}}}|<span class=\"opacity-50\">·</span><span>{{{3}}}</span>|}}{{#if:{{{4|}}}|<span class=\"opacity-50\">·</span><span>{{{4}}}</span>|}}{{#if:{{{5|}}}|<span class=\"opacity-50\">·</span><span>{{{5}}}</span>|}}{{#if:{{{6|}}}|<span class=\"opacity-50\">·</span><span>{{{6}}}</span>|}}</span></includeonly><noinclude>\nEquivalente à `{{hlist}}` da Wikipédia para listas horizontais dentro de infoboxes e caixas de navegação (Navbox).\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Hlist|São Paulo|Rio de Janeiro|Belo Horizonte|Curitiba}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "2",
      "3",
      "4",
      "5",
      "6"
    ],
    "category": "Navegação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-ubl",
    "name": "Ubl",
    "description": "Lista vertical limpa sem marcadores (equivalente à {{ubl}} / {{unbulleted list}})",
    "content": "<includeonly><div class=\"space-y-0.5 text-xs leading-snug\"><div>{{{1|}}}</div>{{#if:{{{2|}}}|<div>{{{2}}}</div>|}}{{#if:{{{3|}}}|<div>{{{3}}}</div>|}}{{#if:{{{4|}}}|<div>{{{4}}}</div>|}}{{#if:{{{5|}}}|<div>{{{5}}}</div>|}}{{#if:{{{6|}}}|<div>{{{6}}}</div>|}}</div></includeonly><noinclude>\nEquivalente à `{{ubl}}` (`{{unbulleted list}}`) da Wikipédia para empilhar valores sem marcadores dentro de infoboxes e tabelas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Ubl|Linha 7–Rubi|Linha 10–Turquesa|Linha 11–Coral|Linha 12–Safira|Linha 13–Jade}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "2",
      "3",
      "4",
      "5",
      "6"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-sigla",
    "name": "Sigla",
    "description": "Exibe sigla em destaque tipográfico com significado completo em dica suspensa (<abbr>)",
    "content": "<includeonly><abbr class=\"cursor-help border-b border-dotted border-gray-400 dark:border-gray-600 no-underline font-medium\" title=\"{{{2|Significado da sigla}}}\">{{{1|SIGLA}}}</abbr></includeonly><noinclude>\nEquivalente à `{{Sigla}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nA {{Sigla|CPTM|Companhia Paulista de Trens Metropolitanos}} opera na Região Metropolitana de São Paulo.\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "2",
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-bloco-de-citacao",
    "name": "Bloco de citação",
    "description": "Caixa de citação extensa recuada com borda lateral, autor e referência da obra",
    "content": "<includeonly><blockquote class=\"my-3 pl-4 pr-3 py-2 border-l-4 border-[#3366cc] dark:border-[#729fcf] bg-[#f8f9fa] dark:bg-gray-900/70 rounded-r text-xs leading-relaxed text-gray-800 dark:text-gray-200\"><div class=\"italic\">{{{1|Texto da citação.}}}</div>{{#if:{{{autor|{{{2|}}}}}}|<footer class=\"mt-1.5 not-italic text-[11px] font-semibold text-gray-600 dark:text-gray-400\">— {{{autor|{{{2}}}}}}{{#if:{{{fonte|{{{3|}}}}}}|, em ''{{{fonte|{{{3}}}}}}''|}}</footer>|}}</blockquote></includeonly><noinclude>\nEquivalente à `{{Bloco de citação}}` / `{{Quote}}` da Wikipédia para citações literais longas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Bloco_de_citação|A informação livre fortalece a ciência e a educação.|autor=Autor Exemplo|fonte=Manual Aberto}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "autor",
      "2",
      "fonte",
      "3"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-estrelas",
    "name": "Estrelas",
    "description": "Exibe avaliação visual de 1 a 5 estrelas para recepção crítica de filmes, álbuns e jogos",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 text-xs font-medium\" title=\"Avaliação: {{{1|5}}} de 5\"><span class=\"text-amber-500 tracking-tight\">{{#switch:{{{1|5}}}|1=★☆☆☆☆|2=★★☆☆☆|3=★★★☆☆|4=★★★★☆|5=★★★★★|#default={{{1|★★★★★}}}}}</span>{{#if:{{{2|}}}|<span class=\"text-[11px] text-gray-600 dark:text-gray-400\">({{{2}}})</span>|}}</span></includeonly><noinclude>\nEquivalente à `{{Classificação}}` / `{{Rating}}` da Wikipédia em tabelas de recepção crítica.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Estrelas|4|4/5 estrelas}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-inflacao",
    "name": "Inflação",
    "description": "Nota explicativa para contextualizar valores monetários históricos ajustados pela inflação",
    "content": "<includeonly><span class=\"text-xs\">{{{1|valor}}} <span class=\"text-[11px] text-gray-600 dark:text-gray-400\" title=\"Valor referente ao ano-base indicado\">(em valores de {{{ano|{{{2|época}}}}}}{{#if:{{{atualizado|}}}|; equivalente a {{{atualizado}}} em {{{ano_atual|2026}}}|}})</span></span></includeonly><noinclude>\nEquivalente à `{{Inflação}}` da Wikipédia para contextualização histórica de orçamentos, preços e PIB.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Inflação|US$ 10 milhões|ano=1970|atualizado=US$ 81 milhões|ano_atual=2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "ano",
      "2",
      "atualizado",
      "ano_atual"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-matematica",
    "name": "Matemática",
    "description": "Caixa destacada para enunciados formais de teoremas, lemas, axiomas e demonstrações",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border border-indigo-200 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-950/25 text-xs\"><div class=\"font-bold text-indigo-950 dark:text-indigo-200 mb-1\">∑ {{{tipo|Teorema}}}{{#if:{{{nome|}}}| ({{{nome}}})|}}</div><div class=\"text-gray-800 dark:text-gray-200 leading-relaxed\">{{{1|Enunciado formal aqui.}}}</div></div></includeonly><noinclude>\nEquivalente à `{{Teorema}}` / `{{Caixa matemática}}` da Wikipédia para artigos de ciências exatas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Matemática|tipo=Teorema|nome=Pitágoras|Em qualquer triângulo retângulo, o quadrado da hipotenusa é igual à soma dos quadrados dos catetos: a² + b² = c².}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "tipo",
      "nome",
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-gol",
    "name": "Gol",
    "description": "Ícone esportivo de gol marcado com minuto opcional para súmulas e fichas de partidas",
    "content": "<includeonly><span class=\"inline-flex items-center gap-0.5 text-[11px] font-medium\" title=\"Gol marcado\">⚽{{#if:{{{1|}}}| <span class=\"font-mono text-gray-700 dark:text-gray-300\">{{{1}}}'</span>|}}{{#if:{{{tipo|}}}| <span class=\"text-[10px] text-gray-500\">({{{tipo}}})</span>|}}</span></includeonly><noinclude>\nEquivalente à `{{Gol}}` / `{{Goal}}` da Wikipédia em fichas de jogos de futebol.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nJogador Exemplo {{Gol|23}} {{Gol|87|tipo=pên.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "tipo"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-cartao-amarelo",
    "name": "Cartão amarelo",
    "description": "Ícone esportivo de advertência disciplinar por cartão amarelo com minuto opcional",
    "content": "<includeonly><span class=\"inline-flex items-center gap-0.5 text-[11px] font-medium\" title=\"Cartão amarelo\"><span class=\"inline-block w-2.5 h-3.5 rounded-[1px] bg-amber-400 border border-amber-600 align-middle\"></span>{{#if:{{{1|}}}| <span class=\"font-mono text-gray-700 dark:text-gray-300\">{{{1}}}'</span>|}}</span></includeonly><noinclude>\nEquivalente à `{{Cartão amarelo}}` / `{{Yel}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nAtleta Exemplo {{Cartão_amarelo|41}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-cartao-vermelho",
    "name": "Cartão vermelho",
    "description": "Ícone esportivo de expulsão por cartão vermelho com minuto opcional",
    "content": "<includeonly><span class=\"inline-flex items-center gap-0.5 text-[11px] font-medium\" title=\"Cartão vermelho\"><span class=\"inline-block w-2.5 h-3.5 rounded-[1px] bg-red-600 border border-red-800 align-middle\"></span>{{#if:{{{1|}}}| <span class=\"font-mono text-gray-700 dark:text-gray-300\">{{{1}}}'</span>|}}</span></includeonly><noinclude>\nEquivalente à `{{Cartão vermelho}}` / `{{Sent off}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nAtleta Exemplo {{Cartão_vermelho|78}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-substituicao",
    "name": "Substituição",
    "description": "Indica substituição (entrada ou saída) de atleta em súmulas de competições esportivas",
    "content": "<includeonly><span class=\"inline-flex items-center gap-0.5 text-[11px] font-medium\" title=\"{{#switch:{{lc:{{{1|sai}}}}}|entra|in=Entrou em campo|#default=Saiu de campo}}\">{{#switch:{{lc:{{{1|sai}}}}}|entra|in=<span class=\"text-emerald-600 dark:text-emerald-400 font-bold\">▲</span>|#default=<span class=\"text-red-600 dark:text-red-400 font-bold\">▼</span>}}{{#if:{{{2|}}}| <span class=\"font-mono text-gray-700 dark:text-gray-300\">{{{2}}}'</span>|}}</span></includeonly><noinclude>\nEquivalente à `{{Subon}}` / `{{Suboff}}` da Wikipédia em fichas técnicas de partidas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nJogador Titular {{Substituição|sai|64}} / Jogador Reserva {{Substituição|entra|64}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-manter",
    "name": "Manter",
    "description": "Selo oficial de parecer/voto pela manutenção da página em Páginas para Eliminar (PE)",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-800 font-bold text-[11px]\">✔ Manter</span>{{#if:{{{1|}}}| — {{{1}}}|}}</includeonly><noinclude>\nEquivalente à `{{Manter}}` / `{{Keep}}` usada nas deliberações de [[Wiki:Política_de_eliminação|Páginas para Eliminar]].\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{Manter}} Notoriedade comprovada por múltiplas fontes independentes.\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-eliminar",
    "name": "Eliminar",
    "description": "Selo oficial de parecer/voto pela eliminação da página em Páginas para Eliminar (PE)",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-100 dark:bg-red-950/60 text-red-900 dark:text-red-200 border border-red-300 dark:border-red-800 font-bold text-[11px]\">✖ Eliminar</span>{{#if:{{{1|}}}| — {{{1}}}|}}</includeonly><noinclude>\nEquivalente à `{{Eliminar}}` / `{{Delete}}` usada em Páginas para Eliminar.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{Eliminar}} Tema não atende aos critérios de notoriedade enciclopédica.\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-fundir",
    "name": "Fundir",
    "description": "Selo oficial de parecer pela fusão do conteúdo com outro artigo existente",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded bg-purple-100 dark:bg-purple-950/60 text-purple-900 dark:text-purple-200 border border-purple-300 dark:border-purple-800 font-bold text-[11px]\">🔀 Fundir</span>{{#if:{{{1|}}}| com [[{{{1}}}]]|}}</includeonly><noinclude>\nEquivalente à `{{Fundir}}` / `{{Merge}}` em debates editoriais.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{Fundir|Artigo_Principal}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-mover",
    "name": "Mover",
    "description": "Selo oficial de parecer pela movimentação ou redirecionamento do título em discussão",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded bg-sky-100 dark:bg-sky-950/60 text-sky-900 dark:text-sky-200 border border-sky-300 dark:border-sky-800 font-bold text-[11px]\">➡️ Mover</span>{{#if:{{{1|}}}| para [[{{{1}}}]]|}}</includeonly><noinclude>\nEquivalente à `{{Mover}}` / `{{Move}}` da Wikipédia em português.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{Mover|Título_Padronizado}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-eliminador",
    "name": "Eliminador",
    "description": "Caixa de usuário identificando editores com estatuto de Eliminador de páginas",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border border-rose-300 dark:border-rose-800 bg-rose-50/75 dark:bg-rose-950/30 text-xs text-rose-950 dark:text-rose-200 flex items-center gap-2.5\"><span class=\"text-lg leading-none shrink-0\">🗑️</span><div>'''Eliminador(a):''' Esta conta possui o estatuto técnico de '''Eliminador''' para avaliar pedidos de eliminação rápida e encerrar consensos em Páginas para Eliminar.</div></div></includeonly><noinclude>\nEquivalente à `{{User eliminador}}` da Wikipédia lusófona.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Eliminador}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-reversor",
    "name": "Reversor",
    "description": "Caixa de usuário identificando editores com permissão de Reversor no combate ao vandalismo",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border border-sky-300 dark:border-sky-800 bg-sky-50/75 dark:bg-sky-950/30 text-xs text-sky-950 dark:text-sky-200 flex items-center gap-2.5\"><span class=\"text-lg leading-none shrink-0\">↩️</span><div>'''Reversor(a):''' Este usuário possui ferramentas de '''Reversor''' para patrulhamento das [[Especial:Mudanças_recentes|mudanças recentes]] e reversão rápida de vandalismos.</div></div></includeonly><noinclude>\nEquivalente à `{{User reversor}}` da Wikipédia em português.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Reversor}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-autorrevisor",
    "name": "Autorrevisor",
    "description": "Caixa de usuário identificando editores experientes com estatuto de Autorrevisor",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border border-teal-300 dark:border-teal-800 bg-teal-50/75 dark:bg-teal-950/30 text-xs text-teal-950 dark:text-teal-200 flex items-center gap-2.5\"><span class=\"text-lg leading-none shrink-0\">☑️</span><div>'''Autorrevisor(a):''' As edições desta conta são marcadas automaticamente como patrulhadas devido ao histórico de conformidade com as políticas editoriais.</div></div></includeonly><noinclude>\nEquivalente à `{{User autorrevisor}}` da Wikipédia em português.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Autorrevisor}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-tutoria",
    "name": "Tutoria",
    "description": "Caixa indicando participação no programa comunitário de tutoria a novos editores",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border border-emerald-300 dark:border-emerald-800 bg-emerald-50/75 dark:bg-emerald-950/30 text-xs text-emerald-950 dark:text-emerald-200 flex items-center gap-2.5\"><span class=\"text-lg leading-none shrink-0\">🧭</span><div>'''Programa de Tutoria:''' Este editor participa da orientação colaborativa de novos usuários sobre sintaxe wikitexto, fontes fiáveis e boas práticas.{{#if:{{{tutor|}}}| Tutor(a): [[Usuário:{{{tutor}}}]].|}}</div></div></includeonly><noinclude>\nEquivalente à `{{Tutoria}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Tutoria|tutor=EditorExperiente}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "tutor"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-aviso-de-guerra-de-edicoes",
    "name": "Aviso de guerra de edições",
    "description": "Notificação formal em página de discussão alertando sobre reversões repetidas e a regra das três reversões",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border-l-4 border-amber-600 bg-amber-50 dark:bg-amber-950/40 text-xs text-amber-950 dark:text-amber-200\"><div class=\"font-bold mb-1\">⚠️ Aviso sobre guerra de edições{{#if:{{{página|}}}| em [[{{{página}}}]]|}}</div><div>Reversões sucessivas sem busca de consenso violam as políticas de convivência editorial e podem resultar em bloqueio preventivo. Utilize a página de discussão para resolver divergências.</div></div></includeonly><noinclude>\nEquivalente à `{{Aviso-R3R}}` / `{{Uw-3rr}}` enviada a editores envolvidos em disputas de reversão.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Aviso_de_guerra_de_edições|página=Artigo_Exemplo}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "página"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-conta-comprometida",
    "name": "Conta comprometida",
    "description": "Selo administrativo indicando bloqueio preventivo por suspeita de invasão ou comprometimento de conta",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border-l-4 border-red-600 bg-red-50 dark:bg-red-950/40 text-xs text-red-950 dark:text-red-200\"><div class=\"font-bold mb-1\">🔐 Conta preventivamente bloqueada por comprometimento</div><div>Esta conta foi suspensa pela administração por indícios de acesso não autorizado. A reativação depende de comprovação de identidade junto aos [[Especial:Burocratas|burocratas]].{{#if:{{{protocolo|}}}| Protocolo: `{{{protocolo}}}`.|}}</div></div></includeonly><noinclude>\nEquivalente à `{{Conta comprometida}}` / `{{Compromised account}}` usada pela administração para proteger contas invadidas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Conta_comprometida|protocolo=SEC-2026-04}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "protocolo"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-vulcao",
    "name": "Info/Vulcão",
    "description": "Ficha geológica para vulcões ativos, dormentes, extintos e caldeiras vulcânicas",
    "content": "<includeonly>{{Infobox vulcão\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{tipo|Vulcão}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| altitude = {{{altitude|}}}\n| localização = {{{localização|}}}\n| cordilheira = {{{cordilheira|}}}\n| país = {{{país|}}}\n| tipo = {{{tipo|}}}\n| última_erupção = {{{última_erupção|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Vulcão}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Vulcão\n| nome = Monte Fuji\n| altitude = 3 776 m\n| país = Japão\n| tipo = Estratovulcão\n| última_erupção = 1707–1708\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "tipo",
      "imagem",
      "legenda",
      "altitude",
      "localização",
      "cordilheira",
      "país",
      "última_erupção"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-lago",
    "name": "Info/Lago",
    "description": "Ficha hidrográfica para lagos, lagoas, reservatórios e mares interiores",
    "content": "<includeonly>{{Infobox lago\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = Lago / Lagoa\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| localização = {{{localização|}}}\n| país = {{{país|}}}\n| área = {{{área|}}}\n| profundidade = {{{profundidade|}}}\n| altitude = {{{altitude|}}}\n| afluentes = {{{afluentes|}}}\n| efluentes = {{{efluentes|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Lago}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Lago\n| nome = Lago Titicaca\n| localização = Cordilheira dos Andes\n| país = Bolívia / Peru\n| área = 8 372 km²\n| profundidade = 281 m\n| altitude = 3 812 m\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "imagem",
      "legenda",
      "localização",
      "país",
      "área",
      "profundidade",
      "altitude",
      "afluentes",
      "efluentes"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-deserto",
    "name": "Info/Deserto",
    "description": "Ficha geográfica e climática para regiões desérticas e semiáridas",
    "content": "<includeonly>{{Infobox deserto\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = Deserto / Bioma árido\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| localização = {{{localização|}}}\n| país = {{{país|}}}\n| área = {{{área|}}}\n| comprimento = {{{comprimento|}}}\n| clima = {{{clima|}}}\n| temperatura = {{{temperatura|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Deserto}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Deserto\n| nome = Deserto do Atacama\n| localização = América do Sul\n| país = Chile\n| área = 105 000 km²\n| clima = Hiperárido frio/temperado\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "imagem",
      "legenda",
      "localização",
      "país",
      "área",
      "comprimento",
      "clima",
      "temperatura"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-parque",
    "name": "Info/Parque",
    "description": "Ficha para parques urbanos, reservas ecológicas, parques nacionais e jardins botânicos",
    "content": "<includeonly>{{Infobox parque\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{tipo|Parque}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| localização = {{{localização|}}}\n| país = {{{país|}}}\n| área = {{{área|}}}\n| fundação = {{{fundação|}}}\n| visitantes = {{{visitantes|}}}\n| administrador = {{{administrador|}}}\n| site = {{{site|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Parque}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Parque\n| nome = Parque Ibirapuera\n| localização = São Paulo, SP\n| país = Brasil\n| área = 1,584 km²\n| fundação = 21 de agosto de 1954\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "tipo",
      "imagem",
      "legenda",
      "localização",
      "país",
      "área",
      "fundação",
      "visitantes",
      "administrador",
      "site"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-teatro",
    "name": "Info/Teatro",
    "description": "Ficha arquitetônica e cultural para teatros, casas de ópera e salas de concerto",
    "content": "<includeonly>{{Infobox teatro\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = Teatro / Casa de espetáculos\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| localização = {{{localização|}}}\n| país = {{{país|}}}\n| inauguração = {{{inauguração|}}}\n| arquiteto = {{{arquiteto|}}}\n| capacidade = {{{capacidade|}}}\n| site = {{{site|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Teatro}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Teatro\n| nome = Theatro Municipal de São Paulo\n| localização = Praça Ramos de Azevedo, São Paulo\n| inauguração = 12 de setembro de 1911\n| arquiteto = Ramos de Azevedo\n| capacidade = 1 523 lugares\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "imagem",
      "legenda",
      "localização",
      "país",
      "inauguração",
      "arquiteto",
      "capacidade",
      "site"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-estadio",
    "name": "Info/Estádio",
    "description": "Ficha esportiva e de engenharia para estádios, arenas multiuso e ginásios",
    "content": "<includeonly>{{Infobox estádio\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{nome_oficial|Estádio / Arena}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| nome_oficial = {{{nome_oficial|}}}\n| localização = {{{localização|}}}\n| país = {{{país|}}}\n| inauguração = {{{inauguração|}}}\n| capacidade = {{{capacidade|}}}\n| gramado = {{{gramado|}}}\n| mandante = {{{mandante|}}}\n| proprietário = {{{proprietário|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Estádio}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Estádio\n| nome = Maracanã\n| nome_oficial = Estádio Jornalista Mário Filho\n| localização = Rio de Janeiro, RJ\n| inauguração = 16 de junho de 1950\n| capacidade = 78 838 espectadores\n| mandante = Flamengo e Fluminense\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "nome_oficial",
      "imagem",
      "legenda",
      "localização",
      "país",
      "inauguração",
      "capacidade",
      "gramado",
      "mandante",
      "proprietário"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-zoologico",
    "name": "Info/Zoológico",
    "description": "Ficha institucional para jardins zoológicos, aquários públicos e bioparques",
    "content": "<includeonly>{{Infobox zoológico\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = Jardim zoológico / Bioparque\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| localização = {{{localização|}}}\n| país = {{{país|}}}\n| abertura = {{{abertura|}}}\n| área = {{{área|}}}\n| espécies = {{{espécies|}}}\n| animais = {{{animais|}}}\n| site = {{{site|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Zoológico}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Zoológico\n| nome = Parque Zoológico de São Paulo\n| localização = São Paulo, SP\n| abertura = 16 de março de 1958\n| área = 824 529 m²\n| animais = Mais de 3 000 espécimes\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "imagem",
      "legenda",
      "localização",
      "país",
      "abertura",
      "área",
      "espécies",
      "animais",
      "site"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-fossil",
    "name": "Info/Fóssil",
    "description": "Ficha paleontológica para táxons extintos, dinossauros e registros fósseis",
    "content": "<includeonly>{{Infobox fóssil\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{era_geológica|Registro fóssil}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| era_geológica = {{{era_geológica|}}}\n| período = {{{período|}}}\n| reino = {{{reino|}}}\n| família = {{{família|}}}\n| espécie = {{{espécie|}}}\n| localização = {{{localização|}}}\n| descobridor = {{{descobridor|}}}\n| descoberta = {{{descoberta|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Fóssil}}` / `{{Taxocaixa fóssil}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Fóssil\n| nome = Luzia (fóssil)\n| era_geológica = Holoceno inicial\n| período = Cerca de 11 mil anos AP\n| localização = Lapa Vermelha, Lagoa Santa (MG)\n| descoberta = 1974–1975\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "era_geológica",
      "imagem",
      "legenda",
      "período",
      "reino",
      "família",
      "espécie",
      "localização",
      "descobridor",
      "descoberta"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-mineral",
    "name": "Info/Mineral",
    "description": "Ficha mineralógica com fórmula química, dureza Mohs, sistema cristalino e clivagem",
    "content": "<includeonly>{{Infobox mineral\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{fórmula_química|Mineral}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| categoria = {{{categoria|}}}\n| fórmula_química = {{{fórmula_química|}}}\n| sistema_cristalino = {{{sistema_cristalino|}}}\n| cor = {{{cor|}}}\n| dureza_mohs = {{{dureza_mohs|}}}\n| brilho = {{{brilho|}}}\n| clivagem = {{{clivagem|}}}\n| densidade = {{{densidade|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Mineral}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Mineral\n| nome = Quartzo\n| categoria = Tectossilicatos\n| fórmula_química = SiO₂\n| sistema_cristalino = Trigonal\n| dureza_mohs = 7\n| brilho = Vítreo\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "fórmula_química",
      "imagem",
      "legenda",
      "categoria",
      "sistema_cristalino",
      "cor",
      "dureza_mohs",
      "brilho",
      "clivagem",
      "densidade"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-sistema-operacional",
    "name": "Info/Sistema operacional",
    "description": "Ficha técnica de computação para sistemas operacionais, distribuições Linux e kernels",
    "content": "<includeonly>{{Infobox sistema operacional\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{família|Sistema operacional}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| desenvolvedor = {{{desenvolvedor|}}}\n| família = {{{família|}}}\n| lançamento = {{{lançamento|}}}\n| versão_estável = {{{versão|}}}\n| núcleo = {{{núcleo|}}}\n| interface = {{{interface|}}}\n| licença = {{{licença|}}}\n| site = {{{site|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Sistema operacional}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Sistema_operacional\n| nome = Debian\n| desenvolvedor = Projeto Debian\n| família = Tipo Unix (GNU/Linux)\n| lançamento = 16 de agosto de 1993\n| núcleo = Linux / Hurd\n| licença = Software livre (DFSG)\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "família",
      "imagem",
      "legenda",
      "desenvolvedor",
      "lançamento",
      "versão",
      "núcleo",
      "interface",
      "licença",
      "site"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-rede-social",
    "name": "Info/Rede social",
    "description": "Ficha técnica para redes sociais, fóruns e plataformas digitais colaborativas",
    "content": "<includeonly>{{Infobox rede social\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{tipo|Rede social}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| desenvolvedor = {{{desenvolvedor|}}}\n| proprietário = {{{proprietário|}}}\n| lançamento = {{{lançamento|}}}\n| tipo = {{{tipo|}}}\n| usuários = {{{usuários|}}}\n| idiomas = {{{idiomas|}}}\n| registro = {{{registro|}}}\n| site = {{{site|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Rede social}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Rede_social\n| nome = Mastodon\n| desenvolvedor = Mastodon gGmbH\n| lançamento = 5 de outubro de 2016\n| tipo = Microblogging descentralizado (ActivityPub)\n| registro = Gratuito (por instância)\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "tipo",
      "imagem",
      "legenda",
      "desenvolvedor",
      "proprietário",
      "lançamento",
      "usuários",
      "idiomas",
      "registro",
      "site"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-prato",
    "name": "Info/Prato",
    "description": "Ficha gastronômica para pratos típicos, sobremesas e preparações culinárias regionais",
    "content": "<includeonly>{{Infobox prato\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{culinária|Gastronomia}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| culinária = {{{culinária|}}}\n| região = {{{região|}}}\n| tipo = {{{tipo|}}}\n| ingredientes = {{{ingredientes|}}}\n| servido = {{{servido|}}}\n| temperatura = {{{temperatura|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Alimento}}` / `{{Info/Prato}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Prato\n| nome = Feijoada brasileira\n| culinária = Brasileira\n| tipo = Prato principal\n| ingredientes = Feijão-preto, carnes suínas e bovinas salgadas, arroz, couve\n| servido = Quente\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "culinária",
      "imagem",
      "legenda",
      "região",
      "tipo",
      "ingredientes",
      "servido",
      "temperatura"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-bebida",
    "name": "Info/Bebida",
    "description": "Ficha informativa para bebidas tradicionais, cafés, chás, sucos, vinhos e destilados",
    "content": "<includeonly>{{Infobox bebida\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{tipo|Bebida}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| tipo = {{{tipo|}}}\n| origem = {{{origem|}}}\n| fabricante = {{{fabricante|}}}\n| teor_alcoólico = {{{teor_alcoólico|}}}\n| ingredientes = {{{ingredientes|}}}\n| cor = {{{cor|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Bebida}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Bebida\n| nome = Chimarrão\n| tipo = Infusão\n| origem = Bacia do Prata (povos guaranis)\n| teor_alcoólico = 0% (não alcoólica)\n| ingredientes = Erva-mate e água quente\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "tipo",
      "imagem",
      "legenda",
      "origem",
      "fabricante",
      "teor_alcoólico",
      "ingredientes",
      "cor"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-eleicao",
    "name": "Info/Eleição",
    "description": "Ficha institucional para pleitos eleitorais, referendos e votações parlamentares",
    "content": "<includeonly>{{Infobox eleição\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{data|Processo eleitoral}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| país = {{{país|}}}\n| data = {{{data|}}}\n| tipo = {{{tipo|}}}\n| eleitorado = {{{eleitorado|}}}\n| comparecimento = {{{comparecimento|}}}\n| vencedor = {{{vencedor|}}}\n| antecessor = {{{antecessor|}}}\n| sucessor = {{{sucessor|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Eleição}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Eleição\n| nome = Eleição presidencial no Brasil em 2022\n| país = Brasil\n| data = 2 e 30 de outubro de 2022\n| tipo = Direta em dois turnos\n| comparecimento = 79,42% (2.º turno)\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "data",
      "imagem",
      "legenda",
      "país",
      "tipo",
      "eleitorado",
      "comparecimento",
      "vencedor",
      "antecessor",
      "sucessor"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-sem-dados",
    "name": "Sem dados",
    "description": "Marca célula de tabela indicando ausência de dado estatístico ou registro conhecido (s/d)",
    "content": "<includeonly><span class=\"text-xs text-gray-500 dark:text-gray-400 italic\" title=\"Dados não disponíveis ou não publicados\">— ({{{1|s/d}}})</span></includeonly><noinclude>\nEquivalente à `{{SD}}` / `{{N/D}}` da Wikipédia para tabelas estatísticas sem dado oficial divulgado.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Sem_dados}} ou {{Sem_dados|não divulgado}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-mais-imagens",
    "name": "Mais imagens",
    "description": "Aviso discreto solicitando diagramas, mapas ou fotografias adicionais para ilustrar o tema",
    "content": "<includeonly>{{Ambox|tipo=nota|título=Necessita de mais imagens ou diagramas|texto=Este artigo beneficiar-se-ia de fotografias, mapas ou esquemas visuais adicionais que auxiliem na compreensão do conteúdo.{{#if:{{{1|}}}| Sugestão: {{{1}}}.|}}|data={{{data|}}}}}[[Categoria:Artigos sem imagens]]</includeonly><noinclude>\nEquivalente à `{{Mais imagens}}` / `{{Reqphoto}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Mais_imagens|Mapa esquemático das estações|data=Dezembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "1",
      "data"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-ligacao-externa-excessiva",
    "name": "Ligação externa excessiva",
    "description": "Aviso de manutenção alertando para excesso de links externos fora da seção apropriada",
    "content": "<includeonly>{{Ambox|tipo=estilo|título=Excesso de ligações externas|texto=As ligações externas deste artigo podem não seguir o livro de estilo: evite diretórios de links no corpo do texto e mantenha apenas referências estritamente relevantes ao assunto.|data={{{data|}}}}}[[Categoria:Artigos que carecem de revisão]]</includeonly><noinclude>\nEquivalente à `{{Ligações externas}}` / `{{External links}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Ligação_externa_excessiva|data=Dezembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-traducao-em-curso",
    "name": "Tradução em curso",
    "description": "Aviso de edição ativa sinalizando que o artigo está sendo traduzido de outro idioma",
    "content": "<includeonly>{{Ambox|tipo=nota|título=Tradução em andamento|texto=Esta página encontra-se em processo ativo de tradução a partir da Wikipédia em {{{idioma|{{{1|outro idioma}}}}}}. Trechos ainda não convertidos podem permanecer temporariamente ocultos ou em revisão.|data={{{data|}}}}}</includeonly><noinclude>\nEquivalente à `{{Em tradução}}` / `{{In use-translation}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Tradução_em_curso|inglês|data=Dezembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "idioma",
      "1",
      "data"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-traduzir-secao",
    "name": "Traduzir seção",
    "description": "Solicita tradução de texto ainda em língua estrangeira dentro de uma seção específica",
    "content": "<includeonly>{{Ambox|tipo=aviso|título=Seção precisa ser traduzida|texto=Esta seção contém trechos não traduzidos para o português{{#if:{{{idioma|}}}| (original em {{{idioma}}})|}}. Ajude a revisar e converter o texto mantendo as fontes originais.|data={{{data|}}}}}[[Categoria:Artigos que carecem de revisão]]</includeonly><noinclude>\nEquivalente à `{{Traduzir seção}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Traduzir_seção|idioma=espanhol|data=Dezembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "idioma",
      "data"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citacao-necessaria",
    "name": "Citação necessária",
    "description": "Marcação inline [citação necessária] para afirmações entre aspas ou atribuições sem referência exata",
    "content": "<includeonly><sup class=\"text-[10px] text-amber-700 dark:text-amber-400 font-semibold\" title=\"Trecho atribuído ou citação direta sem referência verificável\">[citação necessária{{#if:{{{data|}}}| ({{{data}}})|}}]</sup></includeonly><noinclude>\nEquivalente à `{{Citação necessária}}` / `{{Quote without source}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nSegundo relatório da época, a obra seria concluída em três anos.{{Citação_necessária}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-desmembrar",
    "name": "Desmembrar",
    "description": "Propõe desmembrar seção ou lista muito extensa para um anexo ou artigo próprio",
    "content": "<includeonly>{{Ambox|tipo=aviso|título=Proposta de desmembramento|texto=Sugere-se desmembrar esta seção ou tabela extensa para um artigo ou anexo independente{{#if:{{{1|}}}| com o título '''[[{{{1}}}]]'''|}}, deixando aqui apenas um resumo.|data={{{data|}}}}}</includeonly><noinclude>\nEquivalente à `{{Desmembrar}}` / `{{Split section}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Desmembrar|Lista_de_estações_da_CPTM|data=Dezembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "1",
      "data"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-introducao-insuficiente",
    "name": "Introdução insuficiente",
    "description": "Sinaliza que o parágrafo introdutório é curto demais e não resume os pontos centrais do verbete",
    "content": "<includeonly>{{Ambox|tipo=estilo|título=Introdução muito curta|texto=A seção introdutória deste artigo não resume adequadamente os principais pontos desenvolvidos ao longo do texto. Recomenda-se ampliá-la seguindo o livro de estilo.|data={{{data|}}}}}[[Categoria:Artigos que carecem de revisão]]</includeonly><noinclude>\nEquivalente à `{{Lead missing}}` / `{{Introdução insuficiente}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Introdução_insuficiente|data=Dezembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-introducao-longa",
    "name": "Introdução longa",
    "description": "Sinaliza que a introdução está longa ou detalhada demais e deve ser movida às seções internas",
    "content": "<includeonly>{{Ambox|tipo=estilo|título=Introdução excessivamente longa|texto=O texto introdutório antes da primeira seção está extenso demais. Considere condensar o resumo inicial e mover detalhes específicos para seções dedicadas.|data={{{data|}}}}}[[Categoria:Artigos que carecem de revisão]]</includeonly><noinclude>\nEquivalente à `{{Lead too long}}` / `{{Introdução longa}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Introdução_longa|data=Dezembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-curriculo",
    "name": "Currículo",
    "description": "Aviso indicando que uma biografia está redigida em formato de currículo ou portfólio pessoal",
    "content": "<includeonly>{{Ambox|tipo=estilo|título=Formato semelhante a currículo|texto=Este artigo biográfico parece estruturado como um currículo profissional ou memorial descritivo, devendo ser reescrito em prosa enciclopédica neutra com fontes secundárias.|data={{{data|}}}}}[[Categoria:Artigos que carecem de revisão]]</includeonly><noinclude>\nEquivalente à `{{Currículo}}` / `{{Like resume}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Currículo|data=Dezembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-falta-infobox",
    "name": "Falta infobox",
    "description": "Solicita a inclusão de caixa informativa lateral (Infobox) adequada ao tema do artigo",
    "content": "<includeonly>{{Ambox|tipo=nota|título=Artigo sem caixa informativa (Infobox)|texto=Este verbete se beneficiaria da inclusão de uma predefinição `{{Info/...}}` padronizada para resumir seus principais dados técnicos.{{#if:{{{tipo|}}}| Sugestão: `{{Info/{{{tipo}}}}}`.|}}|data={{{data|}}}}}</includeonly><noinclude>\nEquivalente à `{{Falta infobox}}` da Wikipédia lusófona (usada frequentemente em artigos ou páginas de discussão).\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Falta_infobox|tipo=Município|data=Dezembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "tipo",
      "data"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-evento-recente",
    "name": "Evento recente",
    "description": "Marca artigo sobre acontecimento muito recente cujas informações ainda estão sendo consolidadas",
    "content": "<includeonly>{{Ambox|tipo=nota|título=Acontecimento recente|texto=Este artigo documenta um evento ocorrido recentemente. Os dados e desdobramentos podem passar por revisões frequentes à medida que novas fontes fiáveis forem publicadas.|data={{{data|}}}}}[[Categoria:Eventos atuais]]</includeonly><noinclude>\nEquivalente à `{{Evento recente}}` / `{{Recent death}}` / `{{Current}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Evento_recente|data=Dezembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-protecao-permanente",
    "name": "Proteção permanente",
    "description": "Selo discreto indicando página ou predefinição protegida indefinidamente por alto risco de vandalismo",
    "content": "<includeonly><div class=\"my-1.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-red-300 dark:border-red-800 bg-red-50/80 dark:bg-red-950/40 text-red-900 dark:text-red-200 text-xs font-medium\" title=\"Proteção administrativa indefinida\"><span>🔐</span><span>Página protegida permanentemente</span>{{#if:{{{motivo|}}}|<span class=\"opacity-80\">— {{{motivo}}}</span>|}}</div>[[Categoria:Páginas protegidas]]</includeonly><noinclude>\nEquivalente à `{{Pp-template}}` / `{{Proteção permanente}}` da Wikipédia para predefinições de alto uso e páginas estruturais.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Proteção_permanente|motivo=Predefinição de alto uso}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "motivo"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-esboco-minimo",
    "name": "Esboço mínimo",
    "description": "Marcação para artigo muito curto (esboço mínimo) que precisa urgentemente de ampliação e fontes",
    "content": "<includeonly><div class=\"my-3 p-2.5 rounded border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 text-xs flex items-center gap-2\"><span class=\"text-base leading-none\">🌱</span><div>'''Esboço mínimo:''' Este artigo contém apenas informações iniciais sobre '''{{{1|este assunto}}}'''. Você pode ajudar expandindo o texto com contexto enciclopédico e referências verificáveis.</div></div>[[Categoria:Esboços]]</includeonly><noinclude>\nEquivalente à `{{Esboço mínimo}}` / `{{Mínimo}}` da Wikipédia lusófona.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Esboço_mínimo|transporte ferroviário}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citar-arxiv",
    "name": "Citar arXiv",
    "description": "Formata citações acadêmicas completas para preprints científicos hospedados no arXiv",
    "content": "<includeonly><span class=\"mw-citation text-xs\">{{#if:{{{autor|}}}|{{{autor}}} |}}{{#if:{{{ano|}}}|({{{ano}}}). |}}«{{{título|{{{titulo|Preprint científico}}}}}}». arXiv:[https://arxiv.org/abs/{{{eprint|{{{1|2401.00001}}}}}} {{{eprint|{{{1|2401.00001}}}}}}]{{#if:{{{classe|}}}| [{{{classe}}}]|}}.</span></includeonly><noinclude>\nEquivalente à `{{Citar arXiv}}` / `{{Cite arXiv}}` da Wikipédia para referenciar manuscritos científicos em acesso aberto.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n<ref>{{Citar_arXiv|autor=Silva, A.|título=Modelos em física teórica|ano=2025|eprint=2501.01234|classe=hep-th}}</ref>\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "autor",
      "ano",
      "título",
      "titulo",
      "eprint",
      "1",
      "classe"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citar-bula",
    "name": "Citar bula",
    "description": "Formata referências oficiais a bulas de medicamentos registradas em agências reguladoras",
    "content": "<includeonly><span class=\"mw-citation text-xs\">{{#if:{{{fabricante|}}}|{{{fabricante}}}. |}}''Bula do medicamento {{{medicamento|{{{1|Medicamento}}}}}}''{{#if:{{{agência|}}}| ({{{agência}}})| (ANVISA)}}{{#if:{{{ano|}}}|, {{{ano}}}|}}{{#if:{{{url|}}}|. [{{{url}}} Texto integral]|}}.</span></includeonly><noinclude>\nEquivalente à `{{Citar bula}}` da Wikipédia em português para verbetes de farmacologia e medicina.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n<ref>{{Citar_bula|medicamento=Paracetamol 500 mg|fabricante=Laboratório Exemplo|agência=ANVISA|ano=2026}}</ref>\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "fabricante",
      "medicamento",
      "1",
      "agência",
      "ano",
      "url"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citar-norma",
    "name": "Citar norma",
    "description": "Formata referências a normas técnicas oficiais (ABNT NBR, ISO, IEC, IETF, DIN)",
    "content": "<includeonly><span class=\"mw-citation text-xs\">{{{entidade|ABNT}}}. ''{{{código|NBR 6023}}}: {{{título|Título da norma técnica}}}''{{#if:{{{ano|}}}|. {{{ano}}}|}}{{#if:{{{url|}}}|. [{{{url}}} Documento oficial]|}}.</span></includeonly><noinclude>\nEquivalente à `{{Citar norma}}` da Wikipédia para referenciar padrões técnicos e normas regulamentadoras.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n<ref>{{Citar_norma|entidade=ABNT|código=NBR 6023|título=Informação e documentação — Referências — Elaboração|ano=2018}}</ref>\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "entidade",
      "código",
      "título",
      "ano",
      "url"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-archive-today",
    "name": "Archive today",
    "description": "Link padronizado para cópia arquivada de página web preservada no Archive.today / archive.ph",
    "content": "<includeonly><span class=\"text-xs\">[https://archive.today/{{{1|}}} {{{título|{{{2|Cópia arquivada no Archive.today}}}}}}]{{#if:{{{data|}}}| (arquivado em {{{data}}})|}}</span></includeonly><noinclude>\nEquivalente à `{{Archive.today}}` / `{{Archive.is}}` da Wikipédia para preservar referências contra links quebrados.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Archive_today|20261127000000/https://exemplo.com|Artigo arquivado|data=27 de novembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1",
      "título",
      "2",
      "data"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-webcite",
    "name": "WebCite",
    "description": "Link padronizado para cópia arquivada no repositório WebCite",
    "content": "<includeonly><span class=\"text-xs\">[https://www.webcitation.org/{{{1|}}} {{{título|{{{2|Cópia arquivada no WebCite}}}}}}]{{#if:{{{data|}}}| (arquivado em {{{data}}})|}}</span></includeonly><noinclude>\nEquivalente à `{{WebCite}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{WebCite|6abc12345|Documento preservado|data=2015}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1",
      "título",
      "2",
      "data"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-pubmed",
    "name": "PubMed",
    "description": "Link padronizado para o banco bibliográfico biomédico PubMed (NCBI)",
    "content": "<includeonly><span class=\"text-xs font-mono\">PubMed: [https://pubmed.ncbi.nlm.nih.gov/{{{1|}}}/ {{{1|00000000}}}]</span></includeonly><noinclude>\nEquivalente à `{{PubMed}}` da Wikipédia em artigos médicos e biológicos.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{PubMed|25600000}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-pmc",
    "name": "PMC",
    "description": "Link direto para artigo científico em texto integral aberto no PubMed Central",
    "content": "<includeonly><span class=\"text-xs font-mono\">PMC: [https://pmc.ncbi.nlm.nih.gov/articles/PMC{{{1|}}}/ PMC{{{1|000000}}}]</span></includeonly><noinclude>\nEquivalente à `{{PMC}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{PMC|4321000}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-rfc",
    "name": "RFC",
    "description": "Link oficial para especificações técnicas Request for Comments (IETF)",
    "content": "<includeonly><span class=\"text-xs font-mono\">[https://datatracker.ietf.org/doc/html/rfc{{{1|}}} RFC {{{1|9110}}}]</span></includeonly><noinclude>\nEquivalente à `{{RFC}}` da Wikipédia para artigos de redes, protocolos da internet e segurança.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nO protocolo HTTP é especificado na {{RFC|9110}}.\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-youtube",
    "name": "YouTube",
    "description": "Link padronizado de ligações externas para canais oficiais ou vídeos no YouTube",
    "content": "<includeonly><span class=\"text-xs\">▶️ [https://www.youtube.com/{{#if:{{{canal|}}}|@{{{canal}}}|watch?v={{{1|}}}}} {{{título|{{{2|{{PAGENAME}} no YouTube}}}}}}]</span></includeonly><noinclude>\nEquivalente à `{{YouTube}}` da Wikipédia para seções de Ligações externas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{YouTube|canal=cptmoficial|título=Canal oficial da CPTM no YouTube}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de navegação]]\n</noinclude>",
    "parameters": [
      "canal",
      "1",
      "título",
      "2"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-github",
    "name": "GitHub",
    "description": "Link padronizado para repositórios de código aberto ou organizações no GitHub",
    "content": "<includeonly><span class=\"text-xs\">💻 [https://github.com/{{{1|}}} {{{nome|{{{2|Repositório {{{1|}}} no GitHub}}}}}}]</span></includeonly><noinclude>\nEquivalente à `{{GitHub}}` da Wikipédia para artigos de software livre e bibliotecas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{GitHub|microsoft/TypeScript|Repositório oficial do TypeScript no GitHub}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de navegação]]\n</noinclude>",
    "parameters": [
      "1",
      "nome",
      "2"
    ],
    "category": "Navegação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-meta-wiki",
    "name": "Meta-Wiki",
    "description": "Caixa de projeto-irmão direcionando para políticas globais ou coordenação na Meta-Wiki",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border border-gray-300 dark:border-gray-700 bg-[#f8f9fa] dark:bg-gray-900 text-xs flex items-center gap-2.5\"><span class=\"text-lg leading-none\">🌐</span><div>A [[Meta-Wiki]] mantém documentação de governança global sobre '''[https://meta.wikimedia.org/wiki/{{{1|Main_Page}}} {{{2|{{{1|este tema}}}}}}]'''.</div></div></includeonly><noinclude>\nEquivalente à `{{Meta-Wiki}}` da Wikipédia para referenciar o Código Universal de Conduta (UCoC) e projetos globais.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Meta-Wiki|Universal_Code_of_Conduct|Código Universal de Conduta}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de navegação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Navegação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-mediawiki",
    "name": "MediaWiki",
    "description": "Caixa de projeto-irmão apontando para manuais técnicos e extensões no MediaWiki.org",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border border-gray-300 dark:border-gray-700 bg-[#f8f9fa] dark:bg-gray-900 text-xs flex items-center gap-2.5\"><span class=\"text-lg leading-none\">🌻</span><div>O portal '''MediaWiki.org''' disponibiliza manuais técnicos sobre '''[https://www.mediawiki.org/wiki/{{{1|MediaWiki}}} {{{2|{{{1|este recurso}}}}}}]'''.</div></div></includeonly><noinclude>\nEquivalente à `{{MediaWiki}}` da Wikipédia para páginas técnicas e extensões.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{MediaWiki|Help:Templates|Ajuda sobre predefinições no MediaWiki}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de navegação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Navegação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-efn",
    "name": "Efn",
    "description": "Insere nota explicativa inline diferenciada das citações bibliográficas (equivalente à {{efn}})",
    "content": "<includeonly><sup class=\"text-[10px] text-indigo-700 dark:text-indigo-300 font-semibold cursor-help\" title=\"{{{1|Nota explicativa}}}\">[nota{{#if:{{{nome|}}}| {{{nome}}}|}}]</sup></includeonly><noinclude>\nEquivalente à `{{efn}}` (`{{Nota explicativa}}`) da Wikipédia para observações editoriais separadas das referências.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nO ramal foi eletrificado em 1957.{{Efn|A conversão para 3 000 V CC ocorreu em etapas até 1959.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1",
      "nome"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-lista-de-notas",
    "name": "Lista de notas",
    "description": "Bloco estruturado para agrupar notas explicativas ao final do artigo (equivalente à {{notelist}})",
    "content": "<includeonly><div class=\"my-2 p-3 rounded border border-gray-200 dark:border-gray-800 bg-[#f8f9fa] dark:bg-gray-900/70 text-xs space-y-1\"><div class=\"font-bold text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400\">Notas explicativas</div><div>{{{1|Nenhuma nota explicativa listada.}}}</div></div></includeonly><noinclude>\nEquivalente à `{{notelist}}` / `{{Lista de notas}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n== Notas ==\n{{Lista_de_notas|# '''a.''': Texto explicativo da primeira nota.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-espaco",
    "name": "Espaço",
    "description": "Insere espaçamento vertical controlado entre blocos de texto ou caixas informativas",
    "content": "<includeonly><div class=\"h-3\" aria-hidden=\"true\"></div></includeonly><noinclude>\nEquivalente à `{{Espaço}}` / `{{Spacer}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Espaço}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-data-extenso",
    "name": "Data extenso",
    "description": "Exibe data por extenso padronizada no formato lusófono (ex: 1 de dezembro de 2026)",
    "content": "<includeonly><span>{{{1|1}}} de {{#switch:{{{2|1}}}|1|01=janeiro|2|02=fevereiro|3|03=março|4|04=abril|5|05=maio|6|06=junho|7|07=julho|8|08=agosto|9|09=setembro|10=outubro|11=novembro|12=dezembro|#default={{{2|janeiro}}}}} de {{{3|2026}}}</span></includeonly><noinclude>\nEquivalente à `{{Dataext}}` da Wikipédia em português para grafar datas com o mês por extenso em minúsculas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Data_extenso|28|05|1992}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "2",
      "3"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-intervalo-de-anos",
    "name": "Intervalo de anos",
    "description": "Formata intervalos cronológicos com travessão enciclopédico sem quebra de linha",
    "content": "<includeonly><span class=\"whitespace-nowrap\">{{{1|1992}}}–{{{2|presente}}}</span></includeonly><noinclude>\nEquivalente à `{{Anos}}` / `{{Ndash}}` da Wikipédia para intervalos históricos e mandatos.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Intervalo_de_anos|1992|2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-nota-musical",
    "name": "Nota musical",
    "description": "Exibe símbolos de notação musical (sustenido ♯, bemol ♭, bequadro ♮) em tipografia legível",
    "content": "<includeonly><span class=\"font-sans whitespace-nowrap\">{{#switch:{{lc:{{{1|s}}}}}|b|bemol=♭|n|bequadro=♮|dobrado-s|##=𝄪|bb=𝄫|#default=♯}}</span></includeonly><noinclude>\nEquivalente à `{{Música}}` / `{{Music}}` da Wikipédia para artigos de teoria musical e partituras.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nFá{{Nota_musical|s}} menor ou Si{{Nota_musical|b}} maior.\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-tabela-climatica",
    "name": "Tabela climática",
    "description": "Quadro resumido de médias climáticas anuais (máxima, mínima e precipitação) para cidades e regiões",
    "content": "<includeonly><div class=\"my-3 overflow-x-auto rounded border border-[#a2a9b1] dark:border-gray-700 bg-[#f8f9fa] dark:bg-gray-900 p-2.5 text-xs\"><div class=\"font-bold mb-1.5 text-center\">🌦️ Dados climáticos médios — {{{local|{{PAGENAME}}}}}</div><div class=\"grid grid-cols-3 gap-2 text-center\"><div class=\"p-1.5 rounded bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900\"><div class=\"text-[10px] text-gray-500\">Máxima média</div><div class=\"font-bold text-red-700 dark:text-red-300\">{{{max|25 °C}}}</div></div><div class=\"p-1.5 rounded bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900\"><div class=\"text-[10px] text-gray-500\">Mínima média</div><div class=\"font-bold text-sky-700 dark:text-sky-300\">{{{min|15 °C}}}</div></div><div class=\"p-1.5 rounded bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900\"><div class=\"text-[10px] text-gray-500\">Precipitação anual</div><div class=\"font-bold text-indigo-700 dark:text-indigo-300\">{{{chuva|1 400 mm}}}</div></div></div></div></includeonly><noinclude>\nEquivalente simplificado à `{{Tabela climática}}` / `{{Weather box}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Tabela_climática|local=São Paulo|max=24,9 °C|min=15,5 °C|chuva=1 658 mm}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "local",
      "max",
      "min",
      "chuva"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-classificacao-indicativa",
    "name": "Classificação indicativa",
    "description": "Exibe selo colorido oficial da Classificação Indicativa brasileira (L, 10, 12, 14, 16, 18)",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1.5 text-xs\"><span class=\"inline-flex items-center justify-center w-5 h-5 rounded font-bold text-white text-[10px] {{#switch:{{lc:{{{1|L}}}}}|10=bg-sky-500|12=bg-amber-400 text-black|14=bg-orange-500|16=bg-red-600|18=bg-zinc-900|#default=bg-emerald-600}}\" title=\"Classificação Indicativa (Brasil)\">{{#switch:{{lc:{{{1|L}}}}}|10=10|12=12|14=14|16=16|18=18|#default=L}}</span>{{#if:{{{desc|}}}|<span class=\"text-[11px] text-gray-600 dark:text-gray-400\">{{{desc}}}</span>|}}</span></includeonly><noinclude>\nEquivalente à `{{Classificação indicativa}}` / `{{DJCTQ}}` amplamente usada na Wikipédia em português em artigos de filmes, séries e jogos.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Classificação_indicativa|L|desc=Livre para todos os públicos}} {{Classificação_indicativa|14}} {{Classificação_indicativa|18}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "desc"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-medalhista",
    "name": "Medalhista",
    "description": "Exibe selo compacto de colocação olímpica/desportiva (1º ouro, 2º prata, 3º bronze)",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 text-xs\">{{#switch:{{{1|1}}}|2|prata=🥈 '''2.º'''|3|bronze=🥉 '''3.º'''|#default=🥇 '''1.º'''}} {{#if:{{{2|}}}|<span>{{{2}}}</span>|}}{{#if:{{{evento|}}}|<span class=\"text-gray-500\">({{{evento}}})</span>|}}</span></includeonly><noinclude>\nEquivalente à `{{Medalhista}}` / `{{SortMedal}}` em quadros de competições esportivas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Medalhista|1|Rebeca Andrade|evento=Solo — Paris 2024}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "2",
      "evento"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-placar-agregado",
    "name": "Placar agregado",
    "description": "Exibe placar agregado de confrontos eliminatórios de ida e volta",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#eaecf0] dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-[11px] font-mono\">Agregado: '''{{{1|0}}}–{{{2|0}}}'''{{#if:{{{obs|}}}| ({{{obs}}})|}}</span></includeonly><noinclude>\nEquivalente à `{{Placar agregado}}` da Wikipédia em tabelas de torneios mata-mata.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Placar_agregado|3|2|obs=após prorrogação}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "2",
      "obs"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-penalti",
    "name": "Pênalti",
    "description": "Ícone indicando cobrança de pênalti convertida ou defendida/perdida em disputas",
    "content": "<includeonly><span class=\"inline-flex items-center gap-0.5 text-[11px] font-semibold\" title=\"{{#switch:{{lc:{{{1|sim}}}}}|nao|não|perdido|errado=Pênalti perdido|#default=Pênalti convertido}}\">{{#switch:{{lc:{{{1|sim}}}}}|nao|não|perdido|errado=<span class=\"text-red-600 dark:text-red-400\">❌</span>|#default=<span class=\"text-emerald-600 dark:text-emerald-400\">⚽✓</span>}}{{#if:{{{2|}}}| <span class=\"font-normal\">{{{2}}}</span>|}}</span></includeonly><noinclude>\nEquivalente à `{{Pengoal}}` / `{{Penmiss}}` da Wikipédia em súmulas de futebol.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Pênalti|sim|Cobrador A}} {{Pênalti|não|Cobrador B}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-trofeu",
    "name": "Troféu",
    "description": "Etiqueta com ícone de taça para destacar títulos conquistados em listas de palmarés",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-[11px] font-semibold\">🏆 {{{1|Campeão}}}{{#if:{{{ano|}}}| ({{{ano}}})|}}</span></includeonly><noinclude>\nEquivalente à `{{Trophy}}` / `{{Campeão}}` da Wikipédia em biografias esportivas e listas de títulos.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Troféu|Campeonato Brasileiro|ano=2025}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "ano"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-subscrito",
    "name": "Subscrito",
    "description": "Formata caracteres ou índices em subscrito (<sub>) para fórmulas e notações científicas",
    "content": "<includeonly><sub>{{{1|}}}</sub></includeonly><noinclude>\nEquivalente à `{{Sub}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nH{{Subscrito|2}}O e CO{{Subscrito|2}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-sobrescrito",
    "name": "Sobrescrito",
    "description": "Formata expoentes, ordinais ou marcas em sobrescrito (<sup>)",
    "content": "<includeonly><sup>{{{1|}}}</sup></includeonly><noinclude>\nEquivalente à `{{Sup}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n10{{Sobrescrito|6}} metros ou 1{{Sobrescrito|o}} lugar.\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-versalete",
    "name": "Versalete",
    "description": "Aplica estilo tipográfico em versalete (small caps) comum em bibliografias e séculos romanos",
    "content": "<includeonly><span class=\"uppercase tracking-wider text-[0.85em] font-medium\">{{{1|Texto}}}</span></includeonly><noinclude>\nEquivalente à `{{Versalete}}` / `{{Smallcaps}}` da Wikipédia para estilização editorial de sobrenomes e séculos em romanos.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nSéculo {{Versalete|xxi}} ou {{Versalete|Assis}}, Machado de.\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-boas-vindas-ip",
    "name": "Boas-vindas IP",
    "description": "Mensagem cordial de boas-vindas para editores anônimos incentivando a criação de conta",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border border-emerald-300 dark:border-emerald-800 bg-emerald-50/75 dark:bg-emerald-950/30 text-xs text-emerald-950 dark:text-emerald-200\"><div class=\"font-bold mb-1\">👋 Boas-vindas ao WikiWazzimaGiygg!</div><div>Obrigado pelas suas contribuições! Caso deseje acompanhar suas edições no histórico, receber notificações e personalizar o editor, considere [[Especial:Entrar|criar ou conectar uma conta registrada]]. Consulte também [[Ajuda:Wikitexto]].</div></div></includeonly><noinclude>\nEquivalente à `{{Bv-ip}}` / `{{Welcome-anon}}` da Wikipédia lusófona.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Boas-vindas_IP}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-convite-projeto",
    "name": "Convite projeto",
    "description": "Caixa de convite amigável convidando editores para colaborar em um WikiProjeto temático",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border border-blue-300 dark:border-blue-800 bg-blue-50/75 dark:bg-blue-950/30 text-xs text-blue-950 dark:text-blue-200 flex items-center gap-2.5\"><span class=\"text-lg leading-none shrink-0\">🧩</span><div>'''Convite para WikiProjeto:''' Olá! Pelo seu interesse em temas relacionados, convidamos você a participar do '''WikiProjeto {{{1|Temático}}}'''.{{#if:{{{convidado_por|}}}| Convite enviado por [[Usuário:{{{convidado_por}}}]].|}}</div></div></includeonly><noinclude>\nEquivalente à `{{Convite}}` de WikiProjetos na Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Convite_projeto|Ferrovias e Metrôs|convidado_por=EditorExemplo}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "1",
      "convidado_por"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-wikiprojeto",
    "name": "WikiProjeto",
    "description": "Banner de página de discussão vinculando o artigo a um WikiProjeto e registrando qualidade/importância",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border border-[#a2a9b1] dark:border-gray-700 bg-[#f8f9fa] dark:bg-gray-900 text-xs\"><div class=\"font-bold text-gray-900 dark:text-gray-100\">📁 Este artigo faz parte do âmbito do WikiProjeto {{{1|Geral}}}</div><div class=\"mt-1 flex flex-wrap gap-2 text-[11px] text-gray-600 dark:text-gray-400\"><span>Qualidade: '''{{{qualidade|não avaliada}}}'''</span><span>•</span><span>Importância: '''{{{importância|não avaliada}}}'''</span></div></div></includeonly><noinclude>\nEquivalente à `{{Marca de projeto}}` / `{{WikiProjeto}}` usada nas páginas de discussão da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{WikiProjeto|Transporte ferroviário|qualidade=4|importância=alta}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "1",
      "qualidade",
      "importância"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-escala-de-qualidade",
    "name": "Escala de qualidade",
    "description": "Exibe selo colorido da escala oficial de avaliação de artigos da Wikipédia lusófona (1 a 6)",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[11px] font-bold {{#switch:{{lc:{{{1|1}}}}}|6|destaque=bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border-amber-400|5|bom=bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 border-emerald-400|4=bg-sky-100 dark:bg-sky-950/60 text-sky-900 dark:text-sky-200 border-sky-300|3=bg-indigo-100 dark:bg-indigo-950/60 text-indigo-900 dark:text-indigo-200 border-indigo-300|#default=bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 border-gray-300}}\">📊 Qualidade {{{1|1}}}</span></includeonly><noinclude>\nEquivalente à `{{Escala}}` da Wikipédia em português para classificar a maturidade de um artigo (níveis 1 a 6).\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Escala_de_qualidade|4}} {{Escala_de_qualidade|6}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-discussao-encerrada",
    "name": "Discussão encerrada",
    "description": "Banner superior sinalizando que uma seção ou proposta já foi encerrada e não deve ser editada",
    "content": "<includeonly><div class=\"my-2.5 p-2.5 rounded border border-gray-400 dark:border-gray-600 bg-gray-100 dark:bg-gray-800/80 text-xs text-gray-800 dark:text-gray-200\"><div class=\"font-bold\">🗄️ Discussão encerrada e arquivada</div><div class=\"text-[11px] text-gray-600 dark:text-gray-400\">Por favor, não modifique este registro histórico.{{#if:{{{resultado|}}}| Resultado: '''{{{resultado}}}'''.|}}</div></div></includeonly><noinclude>\nEquivalente à `{{Archive top}}` / `{{Discussão encerrada}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Discussão_encerrada|resultado=Proposta aprovada por consenso}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "resultado"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-aguardando-resposta",
    "name": "Aguardando resposta",
    "description": "Selo de status indicando que um pedido aguarda resposta ou esclarecimento do requerente",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-800 font-bold text-[11px]\">⏳ Aguardando resposta</span>{{#if:{{{1|}}}| — {{{1}}}|}}</includeonly><noinclude>\nEquivalente à `{{Aguardando}}` / `{{On hold}}` usada em pedidos administrativos e de verificação.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Aguardando_resposta|Solicitado complemento de justificativa ao proponente.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-em-analise-burocrata",
    "name": "Em análise burocrata",
    "description": "Selo administrativo indicando que a solicitação está sob avaliação dos burocratas",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950/60 text-indigo-900 dark:text-indigo-200 border border-indigo-300 dark:border-indigo-800 font-bold text-[11px]\">🏛️ Em análise pelos burocratas</span>{{#if:{{{1|}}}| — {{{1}}}|}}</includeonly><noinclude>\nEquivalente aos marcadores de fila dos burocratas em pedidos de estatuto, renomeação e bots.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Em_análise_burocrata|Conferindo histórico de edições e elegibilidade.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-pedido-aprovado",
    "name": "Pedido aprovado",
    "description": "Selo formal de deferimento para pedidos comunitários, estatutos, bots ou desbloqueios",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-800 font-bold text-[11px]\">✅ Pedido aprovado</span>{{#if:{{{1|}}}| — {{{1}}}|}}</includeonly><noinclude>\nEquivalente à `{{Aprovado}}` / `{{Deferido}}` da Wikipédia em pedidos administrativos e burocráticos.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Pedido_aprovado|Estatuto atribuído conforme consenso comunitário.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-pedido-recusado",
    "name": "Pedido recusado",
    "description": "Selo formal de indeferimento para pedidos administrativos, de bloqueio ou estatuto",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-100 dark:bg-red-950/60 text-red-900 dark:text-red-200 border border-red-300 dark:border-red-800 font-bold text-[11px]\">❌ Pedido recusado</span>{{#if:{{{1|}}}| — {{{1}}}|}}</includeonly><noinclude>\nEquivalente à `{{Recusado}}` / `{{Indeferido}}` da Wikipédia em pedidos a administradores e burocratas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Pedido_recusado|Não houve consenso ou comprovação técnica suficiente.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-checkuser-negativo",
    "name": "CheckUser negativo",
    "description": "Selo oficial de verificação de contas indicando ausência de vínculo técnico entre os usuários analisados",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border-l-4 border-emerald-600 bg-emerald-50 dark:bg-emerald-950/35 text-xs text-emerald-950 dark:text-emerald-200\"><div class=\"font-bold\">🔎 Verificação CheckUser: Sem relação técnica comprovada</div><div>A análise técnica de registros não encontrou evidências de uso compartilhado ou fantoches entre as contas investigadas{{#if:{{{caso|}}}| (caso `{{{caso}}}`)|}}.</div></div></includeonly><noinclude>\nEquivalente à `{{Não relacionado}}` / `{{Unrelated}}` usada por verificadores (CheckUsers) ao encerrar investigações de fantoches.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{CheckUser_negativo|caso=CU-2026-12}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "caso"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-regiao",
    "name": "Info/Região",
    "description": "Ficha geográfica para regiões administrativas, regiões metropolitanas e macrorregiões",
    "content": "<includeonly>{{Infobox região\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{país|Região}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| país = {{{país|}}}\n| maior_cidade = {{{maior_cidade|}}}\n| municípios = {{{municípios|}}}\n| área = {{{área|}}}\n| população = {{{população|}}}\n| pib = {{{pib|}}}\n| gentílico = {{{gentílico|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Região}}` / `{{Info/Região metropolitana}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Região\n| nome = Região Metropolitana de São Paulo\n| país = Brasil\n| maior_cidade = São Paulo\n| municípios = 39 municípios\n| área = 7 946,96 km²\n| população = 20 743 587 hab.\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "país",
      "imagem",
      "legenda",
      "maior_cidade",
      "municípios",
      "área",
      "população",
      "pib",
      "gentílico"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-praia",
    "name": "Info/Praia",
    "description": "Ficha geográfica costeira para praias, baías e faixas litorâneas",
    "content": "<includeonly>{{Infobox praia\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = Praia / Litoral\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| localização = {{{localização|}}}\n| município = {{{município|}}}\n| país = {{{país|}}}\n| oceano = {{{oceano|}}}\n| extensão = {{{extensão|}}}\n| características = {{{características|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Praia}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Praia\n| nome = Praia de Copacabana\n| município = Rio de Janeiro\n| país = Brasil\n| oceano = Oceano Atlântico\n| extensão = 4,15 km\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "imagem",
      "legenda",
      "localização",
      "município",
      "país",
      "oceano",
      "extensão",
      "características"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-cachoeira",
    "name": "Info/Cachoeira",
    "description": "Ficha hidrográfica para cataratas, cachoeiras e saltos naturais",
    "content": "<includeonly>{{Infobox cachoeira\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = Queda d'água\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| localização = {{{localização|}}}\n| país = {{{país|}}}\n| rio = {{{rio|}}}\n| altura = {{{altura|}}}\n| quedas = {{{quedas|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Cachoeira}}` / `{{Info/Queda de água}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Cachoeira\n| nome = Cataratas do Iguaçu\n| localização = Paraná / Misiones\n| país = Brasil / Argentina\n| rio = Rio Iguaçu\n| altura = 82 m\n| quedas = 275 saltos\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "imagem",
      "legenda",
      "localização",
      "país",
      "rio",
      "altura",
      "quedas"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-barragem",
    "name": "Info/Barragem",
    "description": "Ficha técnica de engenharia hidráulica para barragens, represas e usinas hidrelétricas",
    "content": "<includeonly>{{Infobox barragem\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = Barragem / Usina Hidrelétrica\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| localização = {{{localização|}}}\n| país = {{{país|}}}\n| rio = {{{rio|}}}\n| altura = {{{altura|}}}\n| comprimento = {{{comprimento|}}}\n| capacidade = {{{capacidade|}}}\n| potência = {{{potência|}}}\n| inauguração = {{{inauguração|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Barragem}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Barragem\n| nome = Usina Hidrelétrica de Itaipu\n| país = Brasil / Paraguai\n| rio = Rio Paraná\n| altura = 196 m\n| comprimento = 7 919 m\n| potência = 14 000 MW\n| inauguração = 5 de maio de 1984\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "imagem",
      "legenda",
      "localização",
      "país",
      "rio",
      "altura",
      "comprimento",
      "capacidade",
      "potência",
      "inauguração"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-farol",
    "name": "Info/Farol",
    "description": "Ficha marítima para faróis costeiros e sinais náuticos históricos",
    "content": "<includeonly>{{Infobox farol\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = Farol marítimo\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| localização = {{{localização|}}}\n| país = {{{país|}}}\n| inauguração = {{{inauguração|}}}\n| altura = {{{altura|}}}\n| alcance = {{{alcance|}}}\n| automação = {{{automação|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Farol}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Farol\n| nome = Farol da Barra\n| localização = Salvador, BA\n| país = Brasil\n| inauguração = 1698 (estrutura atual de 1839)\n| altura = 22 m\n| alcance = 38 milhas náuticas\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "imagem",
      "legenda",
      "localização",
      "país",
      "inauguração",
      "altura",
      "alcance",
      "automação"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-missao-espacial",
    "name": "Info/Missão espacial",
    "description": "Ficha aeroespacial para missões tripuladas, sondas interplanetárias e telescópios espaciais",
    "content": "<includeonly>{{Infobox missão espacial\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{tipo|Missão espacial}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| agência = {{{agência|}}}\n| tipo = {{{tipo|}}}\n| lançamento = {{{lançamento|}}}\n| veículo = {{{veículo|}}}\n| duração = {{{duração|}}}\n| tripulação = {{{tripulação|}}}\n| destino = {{{destino|}}}\n| status = {{{status|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Missão espacial}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Missão_espacial\n| nome = Apollo 11\n| agência = NASA\n| tipo = Voo espacial tripulado\n| lançamento = 16 de julho de 1969\n| veículo = Saturno V\n| duração = 8 dias, 3 horas e 18 min\n| destino = Lua (Mare Tranquillitatis)\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "tipo",
      "imagem",
      "legenda",
      "agência",
      "lançamento",
      "veículo",
      "duração",
      "tripulação",
      "destino",
      "status"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-satelite-natural",
    "name": "Info/Satélite natural",
    "description": "Ficha astronômica para luas e satélites naturais de planetas e asteroides",
    "content": "<includeonly>{{Infobox satélite natural\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{planeta|Satélite natural}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| planeta = {{{planeta|}}}\n| descobridor = {{{descobridor|}}}\n| descoberta = {{{descoberta|}}}\n| raio = {{{raio|}}}\n| massa = {{{massa|}}}\n| órbita = {{{órbita|}}}\n| período = {{{período|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Satélite natural}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Satélite_natural\n| nome = Titã\n| planeta = Saturno\n| descobridor = Christiaan Huygens\n| descoberta = 25 de março de 1655\n| raio = 2 574,7 km\n| período = 15,945 dias\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "planeta",
      "imagem",
      "legenda",
      "descobridor",
      "descoberta",
      "raio",
      "massa",
      "órbita",
      "período"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-escola",
    "name": "Info/Escola",
    "description": "Ficha educacional para escolas, colégios técnicos e institutos de ensino básico",
    "content": "<includeonly>{{Infobox escola\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{tipo|Instituição de ensino}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| localização = {{{localização|}}}\n| país = {{{país|}}}\n| tipo = {{{tipo|}}}\n| fundação = {{{fundação|}}}\n| mantenedora = {{{mantenedora|}}}\n| diretor = {{{diretor|}}}\n| alunos = {{{alunos|}}}\n| site = {{{site|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Escola}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Escola\n| nome = Colégio Pedro II\n| localização = Rio de Janeiro, RJ\n| país = Brasil\n| tipo = Instituição federal de ensino básico\n| fundação = 2 de dezembro de 1837\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "tipo",
      "imagem",
      "legenda",
      "localização",
      "país",
      "fundação",
      "mantenedora",
      "diretor",
      "alunos",
      "site"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-biblioteca",
    "name": "Info/Biblioteca",
    "description": "Ficha cultural para bibliotecas públicas, nacionais, universitárias e arquivos históricos",
    "content": "<includeonly>{{Infobox biblioteca\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{tipo|Biblioteca}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| tipo = {{{tipo|}}}\n| localização = {{{localização|}}}\n| país = {{{país|}}}\n| fundação = {{{fundação|}}}\n| acervo = {{{acervo|}}}\n| diretor = {{{diretor|}}}\n| visitantes = {{{visitantes|}}}\n| site = {{{site|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Biblioteca}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Biblioteca\n| nome = Biblioteca Nacional do Brasil\n| tipo = Biblioteca nacional\n| localização = Rio de Janeiro, RJ\n| fundação = 29 de outubro de 1810\n| acervo = Cerca de 10 milhões de itens\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "tipo",
      "imagem",
      "legenda",
      "localização",
      "país",
      "fundação",
      "acervo",
      "diretor",
      "visitantes",
      "site"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-emissora-de-tv",
    "name": "Info/Emissora de TV",
    "description": "Ficha institucional para redes e emissoras de televisão aberta, por assinatura ou pública",
    "content": "<includeonly>{{Infobox emissora de televisão\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{slogan|Rede de televisão}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| país = {{{país|}}}\n| sede = {{{sede|}}}\n| fundação = {{{fundação|}}}\n| proprietário = {{{proprietário|}}}\n| slogan = {{{slogan|}}}\n| canais = {{{canais|}}}\n| site = {{{site|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Rede de televisão}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Emissora_de_TV\n| nome = TV Cultura\n| país = Brasil\n| sede = São Paulo, SP\n| fundação = 15 de junho de 1969\n| proprietário = Fundação Padre Anchieta\n| canais = Canal 2.1 (São Paulo)\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "slogan",
      "imagem",
      "legenda",
      "país",
      "sede",
      "fundação",
      "proprietário",
      "canais",
      "site"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-jornal",
    "name": "Info/Jornal",
    "description": "Ficha editorial para jornais diários, semanários e portais jornalísticos",
    "content": "<includeonly>{{Infobox jornal\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{tipo|Jornal}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| tipo = {{{tipo|}}}\n| proprietário = {{{proprietário|}}}\n| editor = {{{editor|}}}\n| fundação = {{{fundação|}}}\n| sede = {{{sede|}}}\n| idioma = {{{idioma|}}}\n| tiragem = {{{tiragem|}}}\n| site = {{{site|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Jornal}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Jornal\n| nome = Jornal Exemplo\n| tipo = Diário\n| fundação = 1921\n| sede = São Paulo, SP\n| idioma = Português\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "tipo",
      "imagem",
      "legenda",
      "proprietário",
      "editor",
      "fundação",
      "sede",
      "idioma",
      "tiragem",
      "site"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-revista",
    "name": "Info/Revista",
    "description": "Ficha editorial para revistas periódicas, científicas ou de interesse geral",
    "content": "<includeonly>{{Infobox revista\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{categoria|Revista}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| categoria = {{{categoria|}}}\n| frequência = {{{frequência|}}}\n| editora = {{{editora|}}}\n| fundação = {{{fundação|}}}\n| país = {{{país|}}}\n| idioma = {{{idioma|}}}\n| tiragem = {{{tiragem|}}}\n| site = {{{site|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Revista}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Revista\n| nome = Revista Pesquisa FAPESP\n| categoria = Divulgação científica\n| frequência = Mensal\n| fundação = 1995\n| país = Brasil\n| idioma = Português\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "categoria",
      "imagem",
      "legenda",
      "frequência",
      "editora",
      "fundação",
      "país",
      "idioma",
      "tiragem",
      "site"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-religiao",
    "name": "Info/Religião",
    "description": "Ficha cultural e histórica para religiões, denominações e tradições filosóficas",
    "content": "<includeonly>{{Infobox religião\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = Tradição religiosa\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| fundador = {{{fundador|}}}\n| textos_sagrados = {{{textos_sagrados|}}}\n| origem = {{{origem|}}}\n| sede = {{{sede|}}}\n| seguidores = {{{seguidores|}}}\n| idioma = {{{idioma|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Religião}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Religião\n| nome = Budismo\n| fundador = Sidarta Gautama (Buda)\n| textos_sagrados = Cânone Páli, Sutras\n| origem = Índia antiga (século V a.C.)\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "imagem",
      "legenda",
      "fundador",
      "textos_sagrados",
      "origem",
      "sede",
      "seguidores",
      "idioma"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-mitologia",
    "name": "Info/Mitologia",
    "description": "Ficha enciclopédica para divindades, heróis e entidades mitológicas de diversas culturas",
    "content": "<includeonly>{{Infobox mitologia\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{panteão|Figura mitológica}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| panteão = {{{panteão|}}}\n| domínio = {{{domínio|}}}\n| símbolos = {{{símbolos|}}}\n| equivalentes = {{{equivalentes|}}}\n| cônjuge = {{{cônjuge|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Mitologia}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Mitologia\n| nome = Atena\n| panteão = Mitologia grega\n| domínio = Sabedoria, estratégia e artes\n| símbolos = Coruja, oliveira, égide\n| equivalentes = Minerva (mitologia romana)\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "panteão",
      "imagem",
      "legenda",
      "domínio",
      "símbolos",
      "equivalentes",
      "cônjuge"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-escrita",
    "name": "Info/Escrita",
    "description": "Ficha linguística para alfabetos, silabários, sistemas logográficos e escritas históricas",
    "content": "<includeonly>{{Infobox escrita\n| nome = {{{nome|{{PAGENAME}}}}}\n| subtítulo = {{{tipo|Sistema de escrita}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| tipo = {{{tipo|}}}\n| idiomas = {{{idiomas|}}}\n| criador = {{{criador|}}}\n| época = {{{época|}}}\n| direção = {{{direção|}}}\n| unicode = {{{unicode|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Escrita}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Escrita\n| nome = Alfabeto latino\n| tipo = Alfabeto\n| idiomas = Português, latim, inglês, espanhol e centenas de outros\n| época = Século VII a.C.–presente\n| direção = Esquerda para a direita\n}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "tipo",
      "imagem",
      "legenda",
      "idiomas",
      "criador",
      "época",
      "direção",
      "unicode"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-nao-verificavel",
    "name": "Não verificável",
    "description": "Banner alertando que o conteúdo carece de verificabilidade em fontes independentes",
    "content": "<includeonly>{{Ambox|tipo=conteúdo|título=Verificabilidade questionada|texto=Parte ou a totalidade deste artigo baseia-se em afirmações que não puderam ser verificadas em fontes fiáveis independentes. Conteúdos sem comprovação podem ser removidos.|data={{{data|}}}}}[[Categoria:Artigos que carecem de fontes]]</includeonly><noinclude>\nEquivalente à `{{Não verificável}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Não_verificável|data=Dezembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-em-exibicao",
    "name": "Em exibição",
    "description": "Aviso para artigos sobre séries, programas de TV ou produções atualmente no ar",
    "content": "<includeonly>{{Ambox|tipo=nota|título=Produção em exibição|texto=Este artigo trata de uma obra audiovisual ou programa atualmente em exibição. Dados de episódios, elenco e audiência podem ser atualizados com frequência.|data={{{data|}}}}}[[Categoria:Eventos atuais]]</includeonly><noinclude>\nEquivalente à `{{Em exibição}}` da Wikipédia em português.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Em_exibição|data=Dezembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-spoiler-fim",
    "name": "Spoiler fim",
    "description": "Delimitador de encerramento de seção contendo revelações sobre enredo (par de {{Spoiler}})",
    "content": "<includeonly><div class=\"my-2 px-3 py-1 rounded border border-gray-300 dark:border-gray-700 bg-[#f8f9fa] dark:bg-gray-900 text-[11px] text-gray-600 dark:text-gray-400 text-center\">— Fim das revelações sobre o enredo —</div></includeonly><noinclude>\nEquivalente à `{{Spoiler-fim}}` / `{{Endspoiler}}` usada em conjunto com `{{Spoiler}}`.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Spoiler}}\n... texto do enredo ...\n{{Spoiler_fim}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-mais-notas-biograficas",
    "name": "Mais notas biográficas",
    "description": "Banner específico para biografias de pessoas vivas (BPV) que requerem fontes adicionais",
    "content": "<includeonly>{{Ambox|tipo=conteúdo|título=Biografia de pessoa viva com poucas referências|texto=Este artigo biográfico sobre pessoa viva necessita de fontes adicionais fiáveis para todas as afirmações factuais. Declarações controversas sem referência devem ser removidas imediatamente.|data={{{data|}}}}}[[Categoria:Artigos que carecem de fontes]]</includeonly><noinclude>\nEquivalente à `{{BPV sem fontes}}` / `{{Mais notas biográficas}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Mais_notas_biográficas|data=Dezembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-ma-traducao",
    "name": "Má tradução",
    "description": "Aviso editorial severo para textos traduzidos de forma confusa ou com erros graves de sentido",
    "content": "<includeonly>{{Ambox|tipo=conteúdo|título=Tradução com problemas graves de legibilidade|texto=Este artigo apresenta falhas sérias decorrentes de tradução inadequada{{#if:{{{idioma|}}}| do {{{idioma}}}|}} e necessita de reescrita completa em português correto.|data={{{data|}}}}}[[Categoria:Artigos que carecem de revisão]]</includeonly><noinclude>\nEquivalente à `{{Má tradução}}` / `{{Rough translation}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Má_tradução|idioma=inglês|data=Dezembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "idioma",
      "data"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-universo-ficticio",
    "name": "Universo fictício",
    "description": "Alerta para artigos escritos dentro da perspectiva interna da ficção em vez do mundo real",
    "content": "<includeonly>{{Ambox|tipo=estilo|título=Escrito sob perspectiva interna da ficção|texto=Este artigo descreve elementos ficcionais como se fossem fatos reais. Reescreva contextualizando a obra no mundo real (criação, autores, publicação e recepção crítica).|data={{{data|}}}}}[[Categoria:Artigos que carecem de revisão]]</includeonly><noinclude>\nEquivalente à `{{Universo fictício}}` / `{{In-universe}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Universo_fictício|data=Dezembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-fonte-nao-fiavel",
    "name": "Fonte não fiável",
    "description": "Marcação inline [fonte não fiável?] para blogs pessoais, fóruns ou fontes sem revisão editorial",
    "content": "<includeonly><sup class=\"text-[10px] text-red-700 dark:text-red-400 font-semibold\" title=\"A fonte citada pode não atender aos critérios de fiabilidade editorial\">[fonte não fiável?{{#if:{{{data|}}}| ({{{data}}})|}}]</sup></includeonly><noinclude>\nEquivalente à `{{Fonte não fiável}}` / `{{Unreliable source?}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nO projeto começou em 2018.{{Fonte_não_fiável}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-melhorar-fonte",
    "name": "Melhorar fonte",
    "description": "Marcação inline [melhor fonte necessária] solicitando referência secundária independente",
    "content": "<includeonly><sup class=\"text-[10px] text-amber-700 dark:text-amber-400 font-semibold\" title=\"Solicita fonte secundária mais robusta ou independente\">[melhor fonte necessária]</sup></includeonly><noinclude>\nEquivalente à `{{Melhor fonte}}` / `{{Better source needed}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nA empresa lidera o segmento regional.{{Melhorar_fonte}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-vago",
    "name": "Vago",
    "description": "Marcação inline [vago] indicando expressão imprecisa ou ambígua no texto",
    "content": "<includeonly><sup class=\"text-[10px] text-blue-700 dark:text-blue-400 font-semibold\" title=\"Expressão vaga; especifique valores, datas ou critérios objetivos\">[vago{{#if:{{{motivo|}}}|: {{{motivo}}}|}}]</sup></includeonly><noinclude>\nEquivalente à `{{Vago}}` / `{{Vague}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nA frota recebeu vários trens novos recentemente.{{Vago}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "motivo"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-anacronismo",
    "name": "Anacronismo",
    "description": "Marcação inline [anacronismo?] alertando para possível incompatibilidade cronológica no texto",
    "content": "<includeonly><sup class=\"text-[10px] text-orange-700 dark:text-orange-400 font-semibold\" title=\"Possível anacronismo histórico ou temporal; revise as datas\">[anacronismo?]</sup></includeonly><noinclude>\nEquivalente à `{{Anacronismo}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nEm 1880, a linha já operava com computadores digitais.{{Anacronismo}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-prosa-para-lista",
    "name": "Prosa para lista",
    "description": "Sugere converter enumeração longa em prosa ou parágrafo confuso para uma lista estruturada",
    "content": "<includeonly>{{Ambox|tipo=estilo|título=Converter prosa em lista|texto=Esta seção contém enumerações extensas em parágrafo único e ficaria mais clara se organizada em forma de lista ou tabela.|data={{{data|}}}}}[[Categoria:Artigos que carecem de revisão]]</includeonly><noinclude>\nEquivalente à `{{Prosa para lista}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Prosa_para_lista|data=Dezembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-protecao-parcial",
    "name": "Proteção parcial",
    "description": "Selo discreto indicando que a página encontra-se semi-protegida contra edições anônimas",
    "content": "<includeonly><div class=\"my-1.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/80 text-slate-800 dark:text-slate-200 text-xs font-medium\" title=\"Semi-proteção ativa contra vandalismos\"><span>🔓</span><span>Página semi-protegida</span>{{#if:{{{motivo|}}}|<span class=\"opacity-80\">— {{{motivo}}}</span>|}}</div>[[Categoria:Páginas protegidas]]</includeonly><noinclude>\nEquivalente à `{{Pp-semi}}` / `{{Proteção parcial}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Proteção_parcial|motivo=Prevenção contra vandalismo recorrente}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "motivo"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citar-biblia",
    "name": "Citar Bíblia",
    "description": "Formata referências bíblicas padronizadas com livro, capítulo, versículo e tradução",
    "content": "<includeonly><span class=\"mw-citation text-xs\">📖 {{{livro|{{{1|Gênesis}}}}}} {{{capítulo|{{{2|1}}}}}}:{{{versículo|{{{3|1}}}}}}{{#if:{{{versão|}}}| ({{{versão}}})|}}.</span></includeonly><noinclude>\nEquivalente à `{{Citar Bíblia}}` / `{{Ref Bíblia}}` da Wikipédia em português.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n<ref>{{Citar_Bíblia|livro=Salmos|capítulo=23|versículo=1|versão=Almeida}}</ref>\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "livro",
      "1",
      "capítulo",
      "2",
      "versículo",
      "3",
      "versão"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citar-diario-oficial",
    "name": "Citar diário oficial",
    "description": "Formata citações de decretos, portarias e leis publicadas no Diário Oficial da União ou dos Estados",
    "content": "<includeonly><span class=\"mw-citation text-xs\">{{{órgão|Brasil}}}. ''{{{ato|Lei/Decreto}}}'' — {{{título|Ementa do ato oficial}}}. Publicado no ''{{{diário|Diário Oficial da União}}}''{{#if:{{{seção|}}}| (Seção {{{seção}}})|}}{{#if:{{{data|}}}| em {{{data}}}|}}{{#if:{{{página|}}}|, p. {{{página}}}|}}{{#if:{{{url|}}}|. [{{{url}}} Texto oficial]|}}.</span></includeonly><noinclude>\nEquivalente à `{{Citar diário oficial}}` da Wikipédia em português.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n<ref>{{Citar_diário_oficial|órgão=São Paulo (Estado)|ato=Lei Estadual nº 7.861|título=Autoriza a criação da CPTM|diário=Diário Oficial do Estado de São Paulo|data=28 de maio de 1992}}</ref>\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "órgão",
      "ato",
      "título",
      "diário",
      "seção",
      "data",
      "página",
      "url"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citar-jurisprudencia",
    "name": "Citar jurisprudência",
    "description": "Formata citações jurídicas de acórdãos, súmulas e julgados de tribunais superiores",
    "content": "<includeonly><span class=\"mw-citation text-xs\">⚖️ {{{tribunal|STF}}}. ''{{{processo|Processo nº 0000}}}''{{#if:{{{relator|}}}| (Rel. {{{relator}}})|}}{{#if:{{{data|}}}|, julgado em {{{data}}}|}}{{#if:{{{url|}}}|. [{{{url}}} Íntegra da decisão]|}}.</span></includeonly><noinclude>\nEquivalente à `{{Citar jurisprudência}}` da Wikipédia lusófona para verbetes jurídicos.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n<ref>{{Citar_jurisprudência|tribunal=STF|processo=ADI 6387|relator=Min. Rosa Weber|data=7 de maio de 2020}}</ref>\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "tribunal",
      "processo",
      "relator",
      "data",
      "url"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-google-livros",
    "name": "Google Livros",
    "description": "Link padronizado para visualização digitalizada de livros no Google Books",
    "content": "<includeonly><span class=\"text-xs\">📘 [https://books.google.com/books?id={{{id|{{{1|}}}}}}{{#if:{{{página|}}}|&pg=PA{{{página}}}|}} {{{título|{{{2|Visualização no Google Livros}}}}}}]</span></includeonly><noinclude>\nEquivalente à `{{Google Livros}}` / `{{Google books}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Google_Livros|id=ABC123xyz|título=História Ferroviária Paulista|página=45}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "id",
      "1",
      "página",
      "título",
      "2"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-internet-archive",
    "name": "Internet Archive",
    "description": "Link padronizado para obras, livros e documentos digitalizados no acervo Internet Archive",
    "content": "<includeonly><span class=\"text-xs\">🏛️ [https://archive.org/details/{{{1|}}} {{{título|{{{2|Item no Internet Archive}}}}}}]</span></includeonly><noinclude>\nEquivalente à `{{Internet Archive}}` / `{{Archive.org}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{Internet_Archive|domcasmurro00assi|Dom Casmurro (edição digitalizada no Internet Archive)}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1",
      "título",
      "2"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-rotten-tomatoes",
    "name": "Rotten Tomatoes",
    "description": "Link padronizado para índice de aprovação crítica de filmes e séries no Rotten Tomatoes",
    "content": "<includeonly><span class=\"text-xs\">🍅 [https://www.rottentomatoes.com/{{{tipo|m}}}/{{{1|}}} '''{{{nome|{{{2|{{PAGENAME}}}}}}''' no Rotten Tomatoes]</span></includeonly><noinclude>\nEquivalente à `{{Rotten Tomatoes}}` da Wikipédia em artigos de cinema e televisão.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{Rotten_Tomatoes|central_station|Central do Brasil|tipo=m}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "tipo",
      "1",
      "nome",
      "2"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-metacritic",
    "name": "Metacritic",
    "description": "Link padronizado para média crítica de jogos, filmes e álbuns no Metacritic",
    "content": "<includeonly><span class=\"text-xs\">📊 [https://www.metacritic.com/{{{tipo|game}}}/{{{1|}}} '''{{{nome|{{{2|{{PAGENAME}}}}}}''' no Metacritic]</span></includeonly><noinclude>\nEquivalente à `{{Metacritic}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{Metacritic|tipo=movie|central-station|Central do Brasil}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "tipo",
      "1",
      "nome",
      "2"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-spotify",
    "name": "Spotify",
    "description": "Link padronizado de ligações externas para perfil oficial de artista, álbum ou podcast no Spotify",
    "content": "<includeonly><span class=\"text-xs\">🎧 [https://open.spotify.com/{{{tipo|artist}}}/{{{1|}}} {{{nome|{{{2|{{PAGENAME}} no Spotify}}}}}}]</span></includeonly><noinclude>\nEquivalente à `{{Spotify}}` da Wikipédia para artigos musicais e podcasts.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{Spotify|tipo=artist|000000000|Artista no Spotify}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de navegação]]\n</noinclude>",
    "parameters": [
      "tipo",
      "1",
      "nome",
      "2"
    ],
    "category": "Navegação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-google-academico",
    "name": "Google Acadêmico",
    "description": "Link oficial para perfil de citações acadêmicas no Google Scholar / Google Acadêmico",
    "content": "<includeonly><span class=\"text-xs\">🎓 [https://scholar.google.com/citations?user={{{1|}}} Publicações de {{{2|{{PAGENAME}}}}} no Google Acadêmico]</span></includeonly><noinclude>\nEquivalente à `{{Google Scholar id}}` da Wikipédia para biografias de cientistas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{Google_Acadêmico|ID_PESQUISADOR|Nome do Cientista}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-itau-cultural",
    "name": "Itaú Cultural",
    "description": "Link oficial de referência e biografia cultural na Enciclopédia Itaú Cultural",
    "content": "<includeonly><span class=\"text-xs\">🎨 [https://enciclopedia.itaucultural.org.br/{{{1|}}} {{{2|{{PAGENAME}}}}} na Enciclopédia Itaú Cultural]</span></includeonly><noinclude>\nEquivalente à `{{Enciclopédia Itaú Cultural}}` amplamente utilizada na Wikipédia em português em artigos sobre arte, literatura e teatro brasileiros.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{Itaú_Cultural|pessoa1234/fernanda-montenegro|Fernanda Montenegro}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-abl",
    "name": "ABL",
    "description": "Link oficial para biografias de imortais no portal da Academia Brasileira de Letras",
    "content": "<includeonly><span class=\"text-xs\">🏛️ [https://www.academia.org.br/academicos/{{{1|}}} Perfil de {{{2|{{PAGENAME}}}}} na Academia Brasileira de Letras]</span></includeonly><noinclude>\nEquivalente à `{{ABL}}` da Wikipédia lusófona para membros da Academia Brasileira de Letras.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{ABL|machado-de-assis|Machado de Assis}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-barra-de-progresso",
    "name": "Barra de progresso",
    "description": "Exibe barra visual percentual de conclusão para projetos, traduções e metas editoriais",
    "content": "<includeonly><div class=\"my-1.5 inline-flex items-center gap-2 text-xs\"><div class=\"w-32 h-2.5 rounded-full bg-gray-200 dark:bg-gray-800 overflow-hidden border border-gray-300 dark:border-gray-700\"><div class=\"h-full bg-emerald-600\" style=\"width:{{{1|50}}}%\"></div></div><span class=\"font-mono text-[11px] font-semibold\">{{{1|50}}}%</span>{{#if:{{{rótulo|}}}|<span class=\"text-[11px] text-gray-600 dark:text-gray-400\">({{{rótulo}}})</span>|}}</div></includeonly><noinclude>\nEquivalente à `{{Barra de progresso}}` / `{{Progress bar}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Barra_de_progresso|75|rótulo=Tradução concluída}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "rótulo"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-caixa-colorida",
    "name": "Caixa colorida",
    "description": "Bloco de texto emoldurado com título opcional e paleta selecionável (azul, verde, âmbar, cinza)",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border text-xs {{#switch:{{lc:{{{cor|azul}}}}}|verde=border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30|âmbar|ambar|amarelo=border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30|cinza=border-gray-300 dark:border-gray-700 bg-[#f8f9fa] dark:bg-gray-900|#default=border-blue-300 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/30}}\">{{#if:{{{título|}}}|<div class=\"font-bold mb-1\">{{{título}}}</div>|}}<div>{{{1|Conteúdo da caixa.}}}</div></div></includeonly><noinclude>\nEquivalente à `{{Caixa}}` / `{{Box}}` da Wikipédia para destaques visuais em portais e guias.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Caixa_colorida|cor=verde|título=Resumo rápido|Conteúdo em destaque.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "cor",
      "título",
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-fracao",
    "name": "Fração",
    "description": "Exibe frações numéricas formatadas com barra inclinada tipográfica (equivalente à {{Fração}} / {{Frac}})",
    "content": "<includeonly><span class=\"inline-flex items-baseline whitespace-nowrap font-sans\">{{#if:{{{3|}}}|<span>{{{1}}}</span>&#8202;<sup>{{{2}}}</sup>&frasl;<sub>{{{3}}}</sub>|<sup>{{{1|1}}}</sup>&frasl;<sub>{{{2|2}}}</sub>}}</span></includeonly><noinclude>\nEquivalente à `{{Fração}}` / `{{Frac}}` da Wikipédia para medidas e frações matemáticas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Fração|3|4}} ou {{Fração|1|1|2}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "3",
      "1",
      "2"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-raiz",
    "name": "Raiz",
    "description": "Formata expressões de raiz quadrada ou enésima em artigos matemáticos e científicos",
    "content": "<includeonly><span class=\"font-mono whitespace-nowrap\">{{#if:{{{2|}}}|<sup>{{{2}}}</sup>|}}√<span class=\"border-t border-current px-0.5\">{{{1|x}}}</span></span></includeonly><noinclude>\nEquivalente à `{{Raiz}}` / `{{Sqrt}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Raiz|2}} ≈ 1,4142 e {{Raiz|27|3}} = 3\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "2",
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-angulo",
    "name": "Ângulo",
    "description": "Formata medidas angulares em graus, minutos e segundos (DMS) para astronomia e geografia",
    "content": "<includeonly><span class=\"whitespace-nowrap\">{{{1|0}}}°{{#if:{{{2|}}}| {{{2}}}′|}}{{#if:{{{3|}}}| {{{3}}}″|}}</span></includeonly><noinclude>\nEquivalente à `{{Ângulo}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Ângulo|23|26|11}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "2",
      "3"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-temperatura",
    "name": "Temperatura",
    "description": "Exibe valor de temperatura em graus Celsius com equivalência opcional em Fahrenheit ou Kelvin",
    "content": "<includeonly><span class=\"whitespace-nowrap\">{{{1|20}}} °C{{#if:{{{f|}}}| ({{{f}}} °F)|}}{{#if:{{{k|}}}| ({{{k}}} K)|}}</span></includeonly><noinclude>\nEquivalente à `{{Temperatura}}` da Wikipédia para artigos de física, química e climatologia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Temperatura|100|f=212|k=373,15}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "f",
      "k"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-selecao",
    "name": "Seleção",
    "description": "Exibe nome de seleção esportiva nacional acompanhado de bandeira e código opcional",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 text-xs font-medium\">{{Bandeira|{{{1|Brasil}}}}} {{#if:{{{sigla|}}}|<span class=\"font-mono text-[10px] text-gray-500\">({{{sigla}}})</span>|}}</span></includeonly><noinclude>\nEquivalente à `{{Seleção}}` / `{{BRAf}}` da Wikipédia em tabelas de torneios internacionais.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Seleção|Brasil|sigla=BRA}} × {{Seleção|Argentina|sigla=ARG}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "sigla"
    ],
    "category": "Navegação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-placar-de-tenis",
    "name": "Placar de tênis",
    "description": "Exibe parciais de sets em partidas de tênis, vôlei ou tênis de mesa",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#f8f9fa] dark:bg-gray-900 border border-gray-300 dark:border-gray-700 font-mono text-[11px]\"><span>{{{1|6–4}}}</span>{{#if:{{{2|}}}|<span class=\"opacity-40\">,</span><span>{{{2}}}</span>|}}{{#if:{{{3|}}}|<span class=\"opacity-40\">,</span><span>{{{3}}}</span>|}}{{#if:{{{4|}}}|<span class=\"opacity-40\">,</span><span>{{{4}}}</span>|}}{{#if:{{{5|}}}|<span class=\"opacity-40\">,</span><span>{{{5}}}</span>|}}</span></includeonly><noinclude>\nEquivalente às tabelas compactas de sets usadas na Wikipédia em artigos de tênis e vôlei.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Placar_de_tênis|6–4|3–6|7–5}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "2",
      "3",
      "4",
      "5"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-artilheiro",
    "name": "Artilheiro",
    "description": "Selo compacto destacando o artilheiro de um campeonato com quantidade de gols",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-[11px] font-semibold text-amber-900 dark:text-amber-200\" title=\"Artilheiro da competição\">⚽ {{{1|Jogador}}}{{#if:{{{gols|}}}| ({{{gols}}} gols)|}}</span></includeonly><noinclude>\nEquivalente à etiqueta de artilharia usada em competições esportivas na Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Artilheiro|Atleta Exemplo|gols=19}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "gols"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-capitao",
    "name": "Capitão",
    "description": "Indicador esportivo discreto (C) para capitães de equipe em escalações",
    "content": "<includeonly><span class=\"inline-flex items-center justify-center px-1 rounded bg-gray-200 dark:bg-gray-800 text-gray-800 dark:text-gray-200 font-bold text-[10px] border border-gray-300 dark:border-gray-700\" title=\"Capitão da equipe\">C</span></includeonly><noinclude>\nEquivalente à `{{Cap}}` da Wikipédia em escalações e fichas técnicas esportivas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nJogador Exemplo {{Capitão}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-linha-do-tempo-item",
    "name": "Linha do tempo item",
    "description": "Renderiza marco cronológico em formato de linha do tempo vertical com ano em destaque",
    "content": "<includeonly><div class=\"flex items-start gap-3 py-1.5 border-l-2 border-[#3366cc] dark:border-[#729fcf] pl-3 ml-1 text-xs\"><span class=\"px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 font-mono font-bold text-[#0645ad] dark:text-[#6ba4ff] shrink-0\">{{{1|Ano}}}</span><div class=\"pt-0.5 leading-relaxed\">{{{2|Descrição do acontecimento histórico.}}}</div></div></includeonly><noinclude>\nÚtil para apresentar cronologias históricas em artigos de empresas, ferrovias, cidades e biografias.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Linha_do_tempo_item|1992|Criação da Companhia Paulista de Trens Metropolitanos (CPTM).}}\n{{Linha_do_tempo_item|1994|Início da operação unificada dos ramais metropolitanos.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-opiniao",
    "name": "Opinião",
    "description": "Etiqueta neutra para registrar parecer ou observação fundamentada em discussões editoriais",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 font-semibold text-[11px]\">💭 Opinião / Parecer</span>{{#if:{{{1|}}}| — {{{1}}}|}}</includeonly><noinclude>\nEquivalente à `{{Opinião}}` usada em Páginas para Eliminar e debates editoriais.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{Opinião|Recomendo mover o conteúdo para um anexo dedicado.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-fechar-discussao",
    "name": "Fechar discussão",
    "description": "Aviso formal indicando o encerramento de uma consulta ou pedido comunitário por administrador",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border-l-4 border-slate-600 bg-slate-100 dark:bg-slate-800/80 text-xs text-slate-900 dark:text-slate-100\"><div class=\"font-bold\">🔒 Tópico encerrado pela moderação</div><div>Esta discussão foi formalmente concluída{{#if:{{{responsável|}}}| por '''{{{responsável}}}'''|}}.{{#if:{{{motivo|}}}| Síntese: {{{motivo}}}.|}}</div></div></includeonly><noinclude>\nEquivalente às predefinições de fechamento administrativo de discussões na Esplanada e PE.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Fechar_discussão|responsável=AdminExemplo|motivo=Consenso obtido após 7 dias de debate}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "responsável",
      "motivo"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-usuario-banido",
    "name": "Usuário banido",
    "description": "Aviso administrativo definitivo indicando que o usuário foi banido da comunidade pelo ArbCom ou UCoC",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border-l-4 border-red-700 bg-red-50 dark:bg-red-950/45 text-xs text-red-950 dark:text-red-200\"><div class=\"font-bold mb-1\">⛔ Conta banida definitivamente da comunidade</div><div>Este usuário encontra-se impedido de editar por decisão definitiva do [[Especial:Conselho_de_Arbitragem|Conselho de Arbitragem]] ou medida global do [[Wiki:Código_Universal_de_Conduta|Código Universal de Conduta]].{{#if:{{{caso|}}}| Referência: `{{{caso}}}`.|}}</div></div>[[Categoria:Usuários bloqueados]]</includeonly><noinclude>\nEquivalente à `{{Usuário banido}}` / `{{Banned user}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Usuário_banido|caso=ARB-2026-03}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "caso"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-renomeacao-concluida",
    "name": "Renomeação concluída",
    "description": "Notificação oficial emitida por burocrata confirmando conclusão da renomeação de conta",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border border-emerald-300 dark:border-emerald-800 bg-emerald-50/75 dark:bg-emerald-950/30 text-xs text-emerald-950 dark:text-emerald-200\">🏷️ '''Renomeação concluída:''' A conta foi renomeada de '''{{{antigo|NomeAntigo}}}''' para '''{{{novo|NomeNovo}}}'''{{#if:{{{burocrata|}}}| pelo burocrata '''{{{burocrata}}}'''|}}. Todo o histórico de contribuições foi preservado.</div></includeonly><noinclude>\nEquivalente às respostas padronizadas de burocratas na Wikipédia em pedidos de renomeação de usuário (CHU).\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Renomeação_concluída|antigo=UsuarioAntigo|novo=UsuarioNovo|burocrata=BurocrataSP}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "antigo",
      "novo",
      "burocrata"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-pedido-de-verificacao",
    "name": "Pedido de verificação",
    "description": "Caixa de abertura formal de pedido de investigação de fantoches ao setor CheckUser",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border border-indigo-300 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/30 text-xs text-indigo-950 dark:text-indigo-200 space-y-1\"><div class=\"font-bold\">🕵️ Solicitação de Verificação de Contas (CheckUser)</div><div>'''Conta suspeita principal:''' {{{mestre|Não informada}}} • '''Contas relacionadas:''' {{{fantoches|A verificar}}}</div>{{#if:{{{motivo|}}}|<div>'''Fundamentação:''' {{{motivo}}}</div>|}}</div></includeonly><noinclude>\nEquivalente ao formulário estruturado de pedidos de CheckUser da Wikipédia em português.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Pedido_de_verificação|mestre=ContaA|fantoches=ContaB, ContaC|motivo=Edições coordenadas idênticas em votação}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "mestre",
      "fantoches",
      "motivo"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-checkuser-positivo",
    "name": "CheckUser positivo",
    "description": "Selo oficial de verificação de contas confirmando vínculo técnico entre contas investigadas",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border-l-4 border-red-600 bg-red-50 dark:bg-red-950/35 text-xs text-red-950 dark:text-red-200\"><div class=\"font-bold\">🔎 Verificação CheckUser: Relação técnica confirmada</div><div>A auditoria técnica confirmou vínculo direto de uso compartilhado entre as contas investigadas{{#if:{{{caso|}}}| (caso `{{{caso}}}`)|}}. Aplicam-se as sanções previstas na política contra fantoches.</div></div></includeonly><noinclude>\nEquivalente à `{{Confirmado}}` / `{{Confirmed}}` usada por verificadores (CheckUsers) ao confirmar uso abusivo de múltiplas contas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{CheckUser_positivo|caso=CU-2026-15}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "caso"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-checkuser",
    "name": "CheckUser",
    "description": "Selo/userbox oficial identificando colaborador com estatuto de Verificador de Contas (CheckUser)",
    "content": "<includeonly><div class=\"my-1.5 inline-flex items-center gap-2 px-3 py-1.5 rounded border border-indigo-400 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-950/40 text-xs text-indigo-950 dark:text-indigo-200\"><span class=\"font-bold\">🕵️ Verificador de Contas (CheckUser)</span><span class=\"text-[11px] opacity-90\">· Este usuário possui acesso à [[Especial:CheckUser|ferramenta de verificação]] para apurar uso indevido de fantoches.</span></div></includeonly><noinclude>\nUserbox oficial exibida na página de usuário de verificadores de contas nomeados pelos burocratas e pela comunidade.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{CheckUser}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-supervisor",
    "name": "Supervisor",
    "description": "Selo/userbox oficial identificando colaborador com estatuto de Supervisor (Oversight)",
    "content": "<includeonly><div class=\"my-1.5 inline-flex items-center gap-2 px-3 py-1.5 rounded border border-slate-400 dark:border-slate-600 bg-slate-100 dark:bg-slate-800/80 text-xs text-slate-900 dark:text-slate-100\"><span class=\"font-bold\">🕶️ Supervisor (Oversight)</span><span class=\"text-[11px] opacity-90\">· Autorizado a ocultar revisões contendo dados pessoais sensíveis, difamação grave ou violações legais.</span></div></includeonly><noinclude>\nEquivalente à `{{Supervisor}}` / `{{User wikipedia/Oversighter}}` da Wikipédia Lusófona.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Supervisor}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-administrador-de-interface",
    "name": "Administrador de interface",
    "description": "Selo/userbox oficial identificando Administrador de Interface responsável por CSS, JavaScript e mensagens de sistema",
    "content": "<includeonly><div class=\"my-1.5 inline-flex items-center gap-2 px-3 py-1.5 rounded border border-cyan-400 dark:border-cyan-700 bg-cyan-50 dark:bg-cyan-950/40 text-xs text-cyan-950 dark:text-cyan-200\"><span class=\"font-bold\">⚙️ Administrador de interface</span><span class=\"text-[11px] opacity-90\">· Responsável técnico pela manutenção de scripts, estilos globais e páginas do espaço MediaWiki.</span></div></includeonly><noinclude>\nEquivalente à `{{Administrador de interface}}` concedida por burocratas após eleição comunitária.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Administrador_de_interface}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-isento-de-bloqueio-de-ip",
    "name": "Isento de bloqueio de IP",
    "description": "Notificação formal de concessão do estatuto de Isento de Bloqueio de IP (IPBE)",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border-l-4 border-sky-600 bg-sky-50 dark:bg-sky-950/35 text-xs text-sky-950 dark:text-sky-200\"><div class=\"font-bold\">🔓 Estatuto concedido: Isento de bloqueio de IP</div><div>A conta{{#if:{{{usuário|}}}| '''{{{usuário}}}'''|}} recebeu permissão para editar mesmo a partir de faixas de IP submetidas a bloqueios preventivos{{#if:{{{responsável|}}}|, atribuída por '''{{{responsável}}}'''|}}.</div></div></includeonly><noinclude>\nEquivalente à predefinição administrativa de concessão da flag `ipblock-exempt` na Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Isento_de_bloqueio_de_IP|usuário=EditorExemplo|responsável=BurocrataSP}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "usuário",
      "responsável"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-bot-aprovado",
    "name": "Bot aprovado",
    "description": "Despacho oficial de burocrata aprovando o pedido e concedendo a flag de robô (bot)",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border-l-4 border-emerald-600 bg-emerald-50 dark:bg-emerald-950/35 text-xs text-emerald-950 dark:text-emerald-200\"><div class=\"font-bold\">🤖 Pedido de robô aprovado (Flag concedida)</div><div>Após avaliação satisfatória da fase de testes, o estatuto de '''bot''' foi atribuído à conta {{#if:{{{robô|{{{bot|}}}}}}|'''{{{robô|{{{bot}}}}}}'''|solicitada}}{{#if:{{{burocrata|}}}| pelo burocrata '''{{{burocrata}}}'''|}}.{{#if:{{{tarefa|}}}| Tarefa autorizada: {{{tarefa}}}.|}}</div></div></includeonly><noinclude>\nEquivalente às predefinições de despacho de burocratas em [[WP:Robôs/Pedidos de aprovação]].\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Bot_aprovado|robô=WikiAutoBot|burocrata=BurocrataSP|tarefa=Correção ortográfica e arquivamento de discussões}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "robô",
      "bot",
      "burocrata",
      "tarefa"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-bot-em-testes",
    "name": "Bot em testes",
    "description": "Autorização de burocrata liberando período controlado de testes para um robô (bot)",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border-l-4 border-amber-500 bg-amber-50 dark:bg-amber-950/35 text-xs text-amber-950 dark:text-amber-200\"><div class=\"font-bold\">🧪 Robô autorizado para período de testes</div><div>A conta {{#if:{{{robô|{{{bot|}}}}}}|'''{{{robô|{{{bot}}}}}}'''|do robô}} está autorizada a realizar até '''{{{limite|50}}} edições de teste'''{{#if:{{{burocrata|}}}| (autorização de '''{{{burocrata}}}''')|}} em ritmo moderado para validação pelos burocratas antes da concessão definitiva da flag.</div></div></includeonly><noinclude>\nEquivalente à `{{Bot em testes}}` usada por burocratas em pedidos de aprovação de robôs.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Bot_em_testes|robô=WikiAutoBot|limite=50|burocrata=BurocrataSP}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "robô",
      "bot",
      "limite",
      "burocrata"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-bot-negado",
    "name": "Bot negado",
    "description": "Despacho oficial de burocrata indeferindo pedido de aprovação de robô",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border-l-4 border-rose-600 bg-rose-50 dark:bg-rose-950/35 text-xs text-rose-950 dark:text-rose-200\"><div class=\"font-bold\">🚫 Pedido de robô negado</div><div>A solicitação para o robô {{#if:{{{robô|{{{bot|}}}}}}|'''{{{robô|{{{bot}}}}}}'''|}} foi indeferida{{#if:{{{burocrata|}}}| pelo burocrata '''{{{burocrata}}}'''|}}.{{#if:{{{motivo|}}}| Motivo: {{{motivo}}}.|}}</div></div></includeonly><noinclude>\nEquivalente ao encerramento negativo de pedidos de bot por burocratas na Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Bot_negado|robô=TesteBot|burocrata=BurocrataSP|motivo=Edições em massa sem consenso comunitário prévio}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "robô",
      "bot",
      "burocrata",
      "motivo"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-pedido-de-estatuto",
    "name": "Pedido de estatuto",
    "description": "Caixa de apresentação formal de candidatura ou pedido de estatuto editorial/administrativo aos burocratas",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border border-indigo-300 dark:border-indigo-700 bg-indigo-50/75 dark:bg-indigo-950/30 text-xs text-indigo-950 dark:text-indigo-200 space-y-1\"><div class=\"font-bold\">🏛️ Pedido de Atribuição de Estatuto: {{{estatuto|Autorrevisor}}}</div><div>'''Candidato(a):''' {{{usuário|Não informado}}} • '''Estado:''' {{{status|Em avaliação pelos burocratas}}}</div>{{#if:{{{justificativa|}}}|<div>'''Histórico e justificativa:''' {{{justificativa}}}</div>|}}</div></includeonly><noinclude>\nEquivalente aos formulários de [[WP:Pedidos/Estatutos]] (Autorrevisor, Reversor, Eliminador, Administrador e Burocrata).\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Pedido_de_estatuto|estatuto=Eliminador|usuário=EditorExemplar|status=Em votação|justificativa=Mais de 1.500 edições válidas em manutenção}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "estatuto",
      "usuário",
      "status",
      "justificativa"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-desnomeacao",
    "name": "Desnomeação",
    "description": "Registro formal de pedido de remoção voluntária, por inatividade ou por abuso de ferramentas administrativas",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border-l-4 border-orange-600 bg-orange-50 dark:bg-orange-950/35 text-xs text-orange-950 dark:text-orange-200\"><div class=\"font-bold\">📉 Processo de Desnomeação de Estatuto</div><div>Foi registrado processo de remoção do estatuto de '''{{{estatuto|administrador}}}''' da conta '''{{{usuário|Usuário}}}''' ({{{tipo|por inatividade ou pedido voluntário}}}).{{#if:{{{burocrata|}}}| Burocrata responsável: '''{{{burocrata}}}'''.|}}</div></div></includeonly><noinclude>\nEquivalente às predefinições de [[WP:Pedidos de desnomeação]] executadas por burocratas ou stewards.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Desnomeação|usuário=AdminAntigo|estatuto=administrador|tipo=pedido voluntário|burocrata=BurocrataSP}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "estatuto",
      "usuário",
      "tipo",
      "burocrata"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-usurp",
    "name": "USURP",
    "description": "Notificação formal de pedido de usurpação de nome de conta inativa encaminhado aos burocratas",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border-l-4 border-violet-600 bg-violet-50 dark:bg-violet-950/35 text-xs text-violet-950 dark:text-violet-200\"><div class=\"font-bold\">🪪 Pedido de Usurpação de Nome de Usuário (USURP)</div><div>O usuário '''{{{solicitante|NovoUsuário}}}''' solicitou aos burocratas a transferência do nome de usuário desta conta inativa. Caso não haja oposição em até '''{{{prazo|7 dias}}}''', o burocrata poderá efetuar a renomeação preservando eventuais contribuições anteriores.</div></div></includeonly><noinclude>\nEquivalente à `{{USURP}}` colocada na página de discussão de contas sem edições quando um editor solicita o nome aos burocratas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{USURP|solicitante=EditorAtivoSP|prazo=7 dias}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "solicitante",
      "prazo"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-protecao-de-movimentacao",
    "name": "Proteção de movimentação",
    "description": "Aviso administrativo informando que a página está protegida contra renomeações/movimentações indevidas",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border-l-4 border-teal-600 bg-teal-50 dark:bg-teal-950/35 text-xs text-teal-950 dark:text-teal-200\"><div class=\"font-bold\">🔒 Página protegida contra movimentação</div><div>O título desta página foi protegido por administradores contra renomeações devido a {{#if:{{{motivo|}}}|{{{motivo}}}|guerra de movimentações recorrente}}.{{#if:{{{prazo|}}}| Validade: {{{prazo}}}.|}}</div></div></includeonly><noinclude>\nEquivalente à `{{Pp-move}}` da Wikipédia para proteção contra movimentações (`move=sysop`).\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Proteção_de_movimentação|motivo=disputa de título em artigo de destaque|prazo=indefinida}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "motivo",
      "prazo"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-protecao-de-criacao",
    "name": "Proteção de criação",
    "description": "Aviso administrativo de título protegido contra recriação (salted) após eliminações repetidas",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border-l-4 border-red-600 bg-red-50 dark:bg-red-950/35 text-xs text-red-950 dark:text-red-200\"><div class=\"font-bold\">🧱 Título protegido contra criação</div><div>A criação desta página foi bloqueada administrativamente após sucessivas eliminações por {{#if:{{{motivo|}}}|{{{motivo}}}|conteúdo impróprio, spam ou ausência de notoriedade enciclopédica}}. Para solicitar desproteção, utilize a discussão administrativa com fontes fiáveis.</div></div></includeonly><noinclude>\nEquivalente à `{{Protegida contra criação}}` / `{{Salted}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Proteção_de_criação|motivo=recriações repetidas de artigo publicitário eliminado em PE}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "motivo"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-protecao-em-cascata",
    "name": "Proteção em cascata",
    "description": "Aviso de proteção em cascata protegendo automaticamente todas as predefinições e ficheiros transcluídos",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border-l-4 border-blue-700 bg-blue-50 dark:bg-blue-950/35 text-xs text-blue-950 dark:text-blue-200\"><div class=\"font-bold\">🛡️ Proteção total em cascata ativa</div><div>Esta página e todos os elementos nela transcluídos (predefinições e ficheiros) possuem proteção em cascata devido a {{#if:{{{motivo|}}}|{{{motivo}}}|alta visibilidade na Página Principal ou interface crítica}}.</div></div></includeonly><noinclude>\nEquivalente à `{{Proteção em cascata}}` / `{{Pp-cascade}}` aplicada na Página Principal e em páginas críticas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Proteção_em_cascata|motivo=página de alta visibilidade na capa da wiki}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "motivo"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-bloqueio-de-ip",
    "name": "Bloqueio de IP",
    "description": "Notificação administrativa de bloqueio de faixa ou endereço IP por vandalismo recorrente ou proxy aberto",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border-l-4 border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-xs text-amber-950 dark:text-amber-200\"><div class=\"font-bold\">🌐 Endereço/Faixa de IP bloqueada</div><div>Este endereço ou faixa de IP foi impedido de editar pelo prazo de '''{{{prazo|30 dias}}}''' por {{#if:{{{motivo|}}}|{{{motivo}}}|vandalismo recorrente ou uso de proxy aberto}}. Usuários afetados podem autenticar-se com uma conta registrada ou solicitar [[Predefinição:Isento_de_bloqueio_de_IP|isenção de bloqueio]].</div></div></includeonly><noinclude>\nEquivalente às predefinições `{{Bloqueado-IP}}` e `{{Rangeblock}}` usadas por administradores.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Bloqueio_de_IP|prazo=6 meses|motivo=proxy aberto ou vandalismo persistente em faixa compartilhada}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "prazo",
      "motivo"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-bloqueio-de-conta-exclusiva",
    "name": "Bloqueio de conta exclusiva",
    "description": "Aviso administrativo de bloqueio imediato de conta criada exclusivamente para vandalismo ou spam (VOA)",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border-l-4 border-red-700 bg-red-50 dark:bg-red-950/45 text-xs text-red-950 dark:text-red-200\"><div class=\"font-bold\">⛔ Conta bloqueada: Uso exclusivo para vandalismo/spam</div><div>Esta conta foi bloqueada em definitivo por se caracterizar como conta criada exclusivamente para vandalismo, ataques pessoais ou divulgação de spam{{#if:{{{administrador|}}}| (aplicado por '''{{{administrador}}}''')|}}.</div></div>[[Categoria:Usuários bloqueados]]</includeonly><noinclude>\nEquivalente à `{{VOA}}` / `{{Conta criada para vandalismo}}` aplicada por administradores em casos inequívocos.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Bloqueio_de_conta_exclusiva|administrador=AdminExemplo}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "administrador"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-bloqueio-indefinido",
    "name": "Bloqueio indefinido",
    "description": "Notificação formal de bloqueio por tempo indeterminado aplicado por administrador",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border-l-4 border-red-800 bg-red-50 dark:bg-red-950/50 text-xs text-red-950 dark:text-red-200\"><div class=\"font-bold\">🔒 Conta bloqueada por tempo indeterminado</div><div>O acesso de edição desta conta foi suspenso indefinidamente{{#if:{{{administrador|}}}| pelo administrador '''{{{administrador}}}'''|}}.{{#if:{{{motivo|}}}| '''Motivo:''' {{{motivo}}}.|}} O usuário pode apresentar recurso em [[Especial:Discussão_de_desbloqueio]] usando `{{Pedido_de_desbloqueio}}`.</div></div>[[Categoria:Usuários bloqueados]]</includeonly><noinclude>\nEquivalente à `{{Bloqueio infinito}}` / `{{Indefblockeduser}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Bloqueio_indefinido|administrador=AdminExemplo|motivo=Violação reiterada das regras contra fantoches e assédio}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "administrador",
      "motivo"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-desbloqueio-negado",
    "name": "Desbloqueio negado",
    "description": "Decisão administrativa formal recusando um pedido de desbloqueio após análise",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border-l-4 border-rose-600 bg-rose-50 dark:bg-rose-950/35 text-xs text-rose-950 dark:text-rose-200\"><div class=\"font-bold\">❌ Pedido de desbloqueio recusado</div><div>Após análise administrativa{{#if:{{{administrador|}}}| por '''{{{administrador}}}'''|}}, o pedido de desbloqueio foi negado e o bloqueio permanece vigente.{{#if:{{{motivo|}}}| '''Justificativa:''' {{{motivo}}}.|}}</div></div></includeonly><noinclude>\nEquivalente à `{{Desbloqueio recusado}}` / `{{Unblock reviewed|decline=...}}` usada por administradores em pedidos de desbloqueio.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Desbloqueio_negado|administrador=AdminExemplo|motivo=Não houve reconhecimento da violação nem compromisso com as normas de conduta}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "administrador",
      "motivo"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-desbloqueio-aceito",
    "name": "Desbloqueio aceito",
    "description": "Decisão administrativa ou burocrata aprovando pedido de desbloqueio de conta",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border-l-4 border-emerald-600 bg-emerald-50 dark:bg-emerald-950/35 text-xs text-emerald-950 dark:text-emerald-200\"><div class=\"font-bold\">✅ Pedido de desbloqueio aceito</div><div>O pedido de revisão foi acolhido{{#if:{{{responsável|}}}| por '''{{{responsável}}}'''|}} e o bloqueio da conta foi revogado.{{#if:{{{condição|}}}| '''Condição / Observação:''' {{{condição}}}.|}}</div></div></includeonly><noinclude>\nEquivalente à `{{Unblock reviewed|accept=...}}` após consenso em discussão de bloqueio ou decisão de burocrata.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Desbloqueio_aceito|responsável=BurocrataSP|condição=Retorno sob compromisso de respeitar o consenso editorial}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "responsável",
      "condição"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-filtro-de-edicoes",
    "name": "Filtro de edições",
    "description": "Notificação técnica/administrativa sobre bloqueio preventivo ou etiqueta acionada pelo Filtro de Edições (AbuseFilter)",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border-l-4 border-amber-600 bg-amber-50 dark:bg-amber-950/35 text-xs text-amber-950 dark:text-amber-200\"><div class=\"font-bold\">🚧 Acionamento do Filtro de Edições{{#if:{{{filtro|}}}| (Filtro #{{{filtro}}})|}}</div><div>Uma tentativa de edição acionou regra automática do filtro de abusos{{#if:{{{ação|}}}| (ação: '''{{{ação}}}''')|}}.{{#if:{{{descrição|}}}| Detalhe: {{{descrição}}}.|}} Caso seja um falso positivo, reporte na área de discussão administrativa.</div></div></includeonly><noinclude>\nEquivalente às predefinições de documentação e reporte de falsos positivos do Filtro de Edições (`AbuseFilter`).\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Filtro_de_edições|filtro=42|ação=etiqueta + aviso|descrição=Inserção em massa de links externos não verificados}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "filtro",
      "ação",
      "descrição"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-conta-alternativa",
    "name": "Conta alternativa",
    "description": "Declaração pública de conta secundária legítima vinculada a uma conta principal em conformidade com a política de fantoches",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border border-sky-300 dark:border-sky-800 bg-sky-50/75 dark:bg-sky-950/30 text-xs text-sky-950 dark:text-sky-200\"><div class=\"font-bold\">👤 Conta Alternativa Declarada</div><div>Esta é uma conta secundária legítima mantida por '''[[Usuário:{{{principal|ContaPrincipal}}}|{{{principal|ContaPrincipal}}}]]'''{{#if:{{{finalidade|}}}| para fins de: {{{finalidade}}}| para testes técnicos ou acesso em dispositivo público}}, declarada conforme as regras de [[Wiki:Verificação_de_contas]].</div></div></includeonly><noinclude>\nEquivalente à `{{Conta alternativa}}` / `{{User alternative account}}` exigida pela política de múltiplas contas legítimas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Conta_alternativa|principal=EditorAlpha|finalidade=execução de testes de predefinições}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "principal",
      "finalidade"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-checkuser-inconclusivo",
    "name": "CheckUser inconclusivo",
    "description": "Selo de verificação CheckUser declarando resultado tecnicamente inconclusivo entre contas",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border-l-4 border-amber-500 bg-amber-50 dark:bg-amber-950/35 text-xs text-amber-950 dark:text-amber-200\"><div class=\"font-bold\">⚠️ Verificação CheckUser: Resultado inconclusivo</div><div>Os registros técnicos disponíveis não são suficientes para confirmar nem descartar o vínculo compartilhado entre as contas analisadas{{#if:{{{caso|}}}| (caso `{{{caso}}}`)|}}. Recomenda-se análise comportamental complementar.</div></div></includeonly><noinclude>\nEquivalente à `{{Inconclusivo}}` / `{{Inconclusive}}` emitida por verificadores de contas (CheckUsers).\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{CheckUser_inconclusivo|caso=CU-2026-18}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "caso"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-checkuser-sem-relacao",
    "name": "CheckUser sem relação",
    "description": "Selo de verificação CheckUser descartando vínculo técnico direto entre as contas investigadas",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border-l-4 border-slate-500 bg-slate-50 dark:bg-slate-900/70 text-xs text-slate-900 dark:text-slate-200\"><div class=\"font-bold\">➖ Verificação CheckUser: Sem relação técnica</div><div>Os dados técnicos indicam que as contas avaliadas operam de forma independente e não apresentam vínculo técnico direto{{#if:{{{caso|}}}| (caso `{{{caso}}}`)|}}.</div></div></includeonly><noinclude>\nEquivalente à `{{Sem relação}}` / `{{Unrelated}}` usada por CheckUsers ao descartar suspeita técnica.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{CheckUser_sem_relação|caso=CU-2026-19}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "caso"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-fantoche-suspeito",
    "name": "Fantoche suspeito",
    "description": "Marcação administrativa em conta sob suspeita formal de ser fantoche ilícito",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border-l-4 border-orange-500 bg-orange-50 dark:bg-orange-950/35 text-xs text-orange-950 dark:text-orange-200\"><div class=\"font-bold\">🎭 Suspeita de Conta Fantoche</div><div>Esta conta encontra-se sob análise por indícios comportamentais de ser fantoche de '''{{{mestre|Conta suspeita}}}'''{{#if:{{{caso|}}}| (ver caso `{{{caso}}}` em [[Especial:CheckUser]])|}}.</div></div></includeonly><noinclude>\nEquivalente à `{{Suspeito de fantoche}}` / `{{Sockpuppet|suspected}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Fantoche_suspeito|mestre=EditorAlpha|caso=CU-2026-20}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "mestre",
      "caso"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-aviso-de-spam",
    "name": "Aviso de spam",
    "description": "Aviso disciplinar a editor pela inserção de links externos promocionais ou propaganda comercial",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border-l-4 border-amber-600 bg-amber-50 dark:bg-amber-950/35 text-xs text-amber-950 dark:text-amber-200\"><div class=\"font-bold\">📢 Aviso sobre propaganda e ligações externas (Nível {{{nível|1}}})</div><div>Por favor, evite adicionar links promocionais, publicidade comercial ou referências de autopromoção{{#if:{{{página|}}}| na página [[{{{página}}}]]|}}. A reincidência poderá resultar em filtro ou bloqueio administrativo.</div></div></includeonly><noinclude>\nEquivalente às predefinições `{{Aviso-spam1}}` .. `{{Aviso-spam4}}` usadas por patrulheiros e administradores.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Aviso_de_spam|nível=2|página=Empresa_Exemplo}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "nível",
      "página"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-aviso-de-remocao",
    "name": "Aviso de remoção",
    "description": "Aviso disciplinar por remoção injustificada de texto referenciado ou marcas de manutenção em artigos",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border-l-4 border-amber-600 bg-amber-50 dark:bg-amber-950/35 text-xs text-amber-950 dark:text-amber-200\"><div class=\"font-bold\">✂️ Aviso sobre remoção injustificada de conteúdo (Nível {{{nível|1}}})</div><div>Por favor, não remova conteúdo referenciado ou avisos editoriais sem justificativa no sumário de edição{{#if:{{{página|}}}| em [[{{{página}}}]]|}}. Em caso de dúvida, utilize a página de discussão antes de apagar trechos.</div></div></includeonly><noinclude>\nEquivalente à `{{Aviso-remoção}}` / `{{Uw-delete1}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Aviso_de_remoção|nível=1|página=História_do_Brasil}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "nível",
      "página"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-aviso-de-biografia",
    "name": "Aviso de biografia",
    "description": "Notificação rígida sobre a política de Biografias de Pessoas Vivas (BPV) proibindo conteúdo difamatório sem fontes",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border-l-4 border-red-600 bg-red-50 dark:bg-red-950/35 text-xs text-red-950 dark:text-red-200\"><div class=\"font-bold\">⚖️ Alerta de Biografia de Pessoa Viva (BPV)</div><div>Informações controversas ou negativas sobre pessoas vivas devem estar respaldadas por fontes fiáveis e independentes{{#if:{{{página|}}}| no artigo [[{{{página}}}]]|}}. Conteúdo sem fonte ou potencialmente difamatório é removido imediatamente e pode gerar bloqueio sumário.</div></div></includeonly><noinclude>\nEquivalente à `{{Aviso-BPV}}` / `{{Uw-biog1}}` para proteção jurídica e editorial de biografias de pessoas vivas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Aviso_de_biografia|página=Pessoa_Exemplo}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "página"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-aviso-de-direitos-autorais",
    "name": "Aviso de direitos autorais",
    "description": "Notificação ao editor sobre proibição de copiar textos protegidos por direitos autorais sem licença compatível",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border-l-4 border-rose-600 bg-rose-50 dark:bg-rose-950/35 text-xs text-rose-950 dark:text-rose-200\"><div class=\"font-bold\">©️ Aviso sobre Direitos Autorais (VDA)</div><div>O texto inserido{{#if:{{{página|}}}| em [[{{{página}}}]]|}} aparentemente foi copiado de fonte externa protegida por direitos autorais{{#if:{{{fonte|}}}| ({{{fonte}}})|}}. Todo conteúdo da wiki deve ser redigido com palavras próprias sob licença livre CC BY-SA 4.0.</div></div></includeonly><noinclude>\nEquivalente à `{{Aviso-VDA}}` / `{{Uw-copyright}}` enviada na discussão do usuário.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Aviso_de_direitos_autorais|página=Artigo_Exemplo|fonte=https://siteexterno.com}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "página",
      "fonte"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-eliminacao-semiconsensual",
    "name": "Eliminação semiconsensual",
    "description": "Banner administrativo de Eliminação Semiconsensual (ESR) com prazo de 7 dias para contestação",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border-l-4 border-orange-600 bg-orange-50 dark:bg-orange-950/35 text-xs text-orange-950 dark:text-orange-200\"><div class=\"font-bold\">⏳ Proposta de Eliminação Semiconsensual (ESR)</div><div>Esta página foi proposta para eliminação em até '''7 dias'''{{#if:{{{data|}}}| (marcada em {{{data}}})|}}. '''Motivo:''' {{{motivo|Ausência de fontes fiáveis que comprovem relevância enciclopédica}}}. Qualquer editor pode contestar com fontes válidas ou abrir discussão em [[Predefinição:Páginas_para_eliminar|Páginas para eliminar]].</div></div></includeonly><noinclude>\nEquivalente à `{{ESR}}` (Eliminação Semiconsensual) da Wikipédia Lusófona, encerrada por eliminadores ou administradores após 7 dias sem contestação.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Eliminação_semiconsensual|motivo=Artigo sem fontes fiáveis e sem notoriedade demonstrada|data=01/12/2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "data",
      "motivo"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-manter-por-consenso",
    "name": "Manter por consenso",
    "description": "Fechamento oficial de discussão de eliminação por eliminador ou administrador declarando manutenção do artigo",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border-l-4 border-emerald-600 bg-emerald-50 dark:bg-emerald-950/35 text-xs text-emerald-950 dark:text-emerald-200\"><div class=\"font-bold\">📁 Decisão de PE: Página mantida por consenso</div><div>A consulta de eliminação foi encerrada por '''{{{responsável|Eliminador/Admin}}}''' com decisão de '''manutenção''' do artigo.{{#if:{{{síntese|}}}| Síntese: {{{síntese}}}.|}}</div></div></includeonly><noinclude>\nEquivalente ao encerramento oficial de [[WP:PE]] com resultado `Mantida`.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Manter_por_consenso|responsável=EliminadorRJ|síntese=Fontes secundárias independentes apresentadas durante o debate}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "responsável",
      "síntese"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-eliminar-por-consenso",
    "name": "Eliminar por consenso",
    "description": "Fechamento oficial de discussão de eliminação por eliminador ou administrador determinando a eliminação",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border-l-4 border-red-600 bg-red-50 dark:bg-red-950/35 text-xs text-red-950 dark:text-red-200\"><div class=\"font-bold\">🗑️ Decisão de PE: Página eliminada por consenso</div><div>A consulta de eliminação foi encerrada por '''{{{responsável|Eliminador/Admin}}}''' com decisão de '''eliminação''' da página.{{#if:{{{síntese|}}}| Síntese: {{{síntese}}}.|}}</div></div></includeonly><noinclude>\nEquivalente ao encerramento oficial de [[WP:PE]] com resultado `Eliminada`.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Eliminar_por_consenso|responsável=AdminSP|síntese=Ausência de notoriedade comprovada por fontes independentes}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "responsável",
      "síntese"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-pedido-em-espera",
    "name": "Pedido em espera",
    "description": "Marcação administrativa ou de burocrata indicando que o pedido aguarda resposta ou dados complementares",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 text-[11px] font-semibold text-amber-900 dark:text-amber-200\">⏸️ Em espera{{#if:{{{motivo|}}}|: {{{motivo}}}|}}</span></includeonly><noinclude>\nEquivalente à `{{Em espera}}` / `{{On hold}}` utilizada por burocratas e administradores enquanto aguardam manifestação do solicitante.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Pedido_em_espera|motivo=Aguardando confirmação da conta principal}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "motivo"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-restauro",
    "name": "Restauro",
    "description": "Registro formal de pedido ou decisão administrativa de restauração de página eliminada",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border-l-4 border-indigo-600 bg-indigo-50 dark:bg-indigo-950/35 text-xs text-indigo-950 dark:text-indigo-200\"><div class=\"font-bold\">♻️ Registro de Restauro de Página{{#if:{{{status|}}}| — {{{status}}}|}}</div><div>Pedido de restauração para '''[[{{{página|Página}}}]]'''{{#if:{{{responsável|}}}| analisado por '''{{{responsável}}}'''|}}.{{#if:{{{motivo|}}}| Fundamentação: {{{motivo}}}.|}}</div></div></includeonly><noinclude>\nEquivalente aos quadros de [[WP:Pedidos/Restauro]] analisados por administradores e eliminadores.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Restauro|página=Artigo_Exemplo|status=Restaurada|responsável=AdminSP|motivo=Apresentação de novas fontes fiáveis independentes}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "status",
      "página",
      "responsável",
      "motivo"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-ocultacao-de-revisao",
    "name": "Ocultação de revisão",
    "description": "Notificação formal de supressão (RevDel / Oversight) de dados pessoais ou conteúdo ilegal no histórico",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border-l-4 border-slate-700 bg-slate-100 dark:bg-slate-800/85 text-xs text-slate-900 dark:text-slate-100\"><div class=\"font-bold\">🕶️ Supressão de Revisão (Oversight / RevDel)</div><div>Uma ou mais revisões do histórico foram suprimidas por '''{{{supervisor|Supervisor/Admin}}}''' em razão de {{{motivo|exposição de dados pessoais, LGPD ou difamação grave}}}.{{#if:{{{protocolo|}}}| Protocolo: `{{{protocolo}}}`.|}}</div></div></includeonly><noinclude>\nEquivalente ao aviso de supressão definitiva de edições por Supervisores (Oversight) ou administradores via RevDel.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Ocultação_de_revisão|supervisor=SupervisorSP|motivo=exposição indevida de dados pessoais (LGPD)|protocolo=OV-2026-07}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "supervisor",
      "motivo",
      "protocolo"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-consenso-administrativo",
    "name": "Consenso administrativo",
    "description": "Síntese oficial de deliberação concluída no Café dos Administradores / Área Administrativa",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border border-indigo-400 dark:border-indigo-700 bg-indigo-50/80 dark:bg-indigo-950/35 text-xs text-indigo-950 dark:text-indigo-200\"><div class=\"font-bold mb-1\">⚖️ Deliberação Administrativa Concluída</div><div>'''Decisão:''' {{{decisão|Consenso obtido entre os administradores participantes.}}}</div>{{#if:{{{relator|}}}|<div class=\"text-[11px] opacity-85 mt-1\">Registrado por '''{{{relator}}}'''{{#if:{{{data|}}}| em {{{data}}}|}}.</div>|}}</div></includeonly><noinclude>\nEquivalente às caixas de síntese e fechamento de pautas no Café dos Administradores e Burocratas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Consenso_administrativo|decisão=Aprovada proteção semiautomática para páginas de políticas oficiais|relator=BurocrataSP|data=01/12/2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "decisão",
      "relator",
      "data"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-conta-global-bloqueada",
    "name": "Conta global bloqueada",
    "description": "Aviso de bloqueio global da conta por violação grave do Código Universal de Conduta (UCoC)",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border-l-4 border-red-800 bg-red-50 dark:bg-red-950/50 text-xs text-red-950 dark:text-red-200\"><div class=\"font-bold\">🌐 Conta bloqueada globalmente</div><div>Esta conta sofreu bloqueio global por violação grave do [[Wiki:Código_Universal_de_Conduta|Código Universal de Conduta]] ou abuso coordenado entre múltiplas áreas.{{#if:{{{caso|}}}| Referência: `{{{caso}}}`.|}}</div></div>[[Categoria:Usuários bloqueados]]</includeonly><noinclude>\nEquivalente à `{{Locked global account}}` aplicada em ações globais de segurança.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Conta_global_bloqueada|caso=UCOC-2026-11}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "caso"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-aviso-de-conflito-de-interesses",
    "name": "Aviso de conflito de interesses",
    "description": "Notificação formal ao editor sobre edições com conflito de interesses ou edição remunerada não declarada",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border-l-4 border-amber-600 bg-amber-50 dark:bg-amber-950/35 text-xs text-amber-950 dark:text-amber-200\"><div class=\"font-bold\">💼 Notificação de Conflito de Interesses (COI)</div><div>Foram identificados indícios de ligação pessoal, institucional ou profissional com o tema editado{{#if:{{{página|}}}| em [[{{{página}}}]]|}}. Caso atue em nome de terceiros ou receba remuneração, declare explicitamente o vínculo e utilize a página de discussão para sugerir alterações neutras.</div></div></includeonly><noinclude>\nEquivalente à `{{Aviso-COI}}` / `{{Uw-coi}}` utilizada pela moderação e administradores da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Aviso_de_conflito_de_interesses|página=Organização_Exemplo}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "página"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-artista",
    "name": "Info/Artista",
    "description": "Infobox para pintores, escultores, ilustradores e artistas visuais",
    "content": "<includeonly>{{Infobox_generico\n| tipo_infobox = Artista Visual\n| nome = {{{nome|{{PAGENAME}}}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| nascimento_data = {{{nascimento_data|}}}\n| nascimento_local = {{{nascimento_local|}}}\n| falecimento_data = {{{falecimento_data|}}}\n| nacionalidade = {{{nacionalidade|}}}\n| movimento = {{{movimento|}}}\n| obras_notáveis = {{{obras_principais|{{{obras_notáveis|}}}}}}\n| prêmios = {{{prêmios|{{{premios|}}}}}}\n}}</includeonly><noinclude>\nInfobox para biografias de artistas plásticos, pintores, fotógrafos e escultores.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Artista|nome=Tarsila do Amaral|nacionalidade=Brasileira|movimento=Modernismo|obras_principais=Abaporu, Operários}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "imagem",
      "legenda",
      "nascimento_data",
      "nascimento_local",
      "falecimento_data",
      "nacionalidade",
      "movimento",
      "obras_principais",
      "obras_notáveis",
      "prêmios",
      "premios"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-igreja",
    "name": "Info/Igreja",
    "description": "Infobox para catedrais, basílicas, igrejas, templos e edifícios religiosos",
    "content": "<includeonly>{{Infobox_generico\n| tipo_infobox = Templo / Edifício Religioso\n| nome = {{{nome|{{PAGENAME}}}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| denominação = {{{denominação|{{{denominacao|}}}}}}\n| diocese = {{{diocese|}}}\n| país = {{{país|{{{pais|}}}}}}\n| local = {{{local|}}}\n| estilo = {{{estilo|}}}\n| arquiteto = {{{arquiteto|}}}\n| inauguração = {{{inauguração|{{{inauguracao|}}}}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Igreja}}` da Wikipédia para arquitetura religiosa.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Igreja|nome=Catedral da Sé|denominação=Católica Romana|diocese=Arquidiocese de São Paulo|estilo=Neogótico|inauguração=1954}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "imagem",
      "legenda",
      "denominação",
      "denominacao",
      "diocese",
      "país",
      "pais",
      "local",
      "estilo",
      "arquiteto",
      "inauguração",
      "inauguracao"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-castelo",
    "name": "Info/Castelo",
    "description": "Infobox para castelos, fortalezas, palácios e cidadelas históricas",
    "content": "<includeonly>{{Infobox_generico\n| tipo_infobox = Castelo / Fortaleza\n| nome = {{{nome|{{PAGENAME}}}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| país = {{{país|{{{pais|}}}}}}\n| local = {{{local|}}}\n| estilo = {{{estilo|}}}\n| fundação = {{{construção|{{{fundação|}}}}}}\n| proprietário = {{{proprietário|{{{proprietario|}}}}}}\n| status = {{{estado|{{{status|}}}}}}\n| área = {{{área|{{{area|}}}}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Castelo}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Castelo|nome=Castelo de São Jorge|país=Portugal|local=Lisboa|fundação=Século XI|status=Monumento Nacional}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "imagem",
      "legenda",
      "país",
      "pais",
      "local",
      "estilo",
      "construção",
      "fundação",
      "proprietário",
      "proprietario",
      "estado",
      "status",
      "área",
      "area"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-ferrovia",
    "name": "Info/Ferrovia",
    "description": "Infobox para linhas férreas, ferrovias históricas e corredores ferroviários",
    "content": "<includeonly>{{Infobox_generico\n| tipo_infobox = Ferrovia\n| nome = {{{nome|{{PAGENAME}}}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| país = {{{país|{{{pais|}}}}}}\n| operador = {{{operador|}}}\n| extensão = {{{extensão|{{{extensao|}}}}}}\n| bitola = {{{bitola|}}}\n| eletrificação = {{{eletrificação|{{{eletrificacao|}}}}}}\n| estações = {{{estações|{{{estacoes|}}}}}}\n| inauguração = {{{inauguração|{{{inauguracao|}}}}}}\n| status = {{{status|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Ferrovia}}` da Wikipédia Lusófona.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Ferrovia|nome=Estrada de Ferro Santos-Jundiaí|país=Brasil|extensão=139 km|bitola=1.600 mm|eletrificação=3.000 V CC|inauguração=1867}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "imagem",
      "legenda",
      "país",
      "pais",
      "operador",
      "extensão",
      "extensao",
      "bitola",
      "eletrificação",
      "eletrificacao",
      "estações",
      "estacoes",
      "inauguração",
      "inauguracao",
      "status"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-porto",
    "name": "Info/Porto",
    "description": "Infobox para portos marítimos, fluviais e terminais portuários",
    "content": "<includeonly>{{Infobox_generico\n| tipo_infobox = Porto Marítimo / Fluvial\n| nome = {{{nome|{{PAGENAME}}}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| país = {{{país|{{{pais|}}}}}}\n| local = {{{cidade|{{{local|}}}}}}\n| tipo = {{{tipo|}}}\n| profundidade = {{{profundidade|}}}\n| movimentação = {{{movimentação|{{{movimentacao|}}}}}}\n| administrador = {{{administrador|}}}\n| inauguração = {{{inauguração|{{{inauguracao|}}}}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Porto}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Porto|nome=Porto de Santos|país=Brasil|cidade=Santos (SP)|tipo=Marítimo|movimentação=173 milhões de toneladas/ano|inauguração=1892}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "imagem",
      "legenda",
      "país",
      "pais",
      "cidade",
      "local",
      "tipo",
      "profundidade",
      "movimentação",
      "movimentacao",
      "administrador",
      "inauguração",
      "inauguracao"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-telescopio",
    "name": "Info/Telescópio",
    "description": "Infobox para observatórios astronômicos e telescópios terrestres ou espaciais",
    "content": "<includeonly>{{Infobox_generico\n| tipo_infobox = Telescópio / Observatório\n| nome = {{{nome|{{PAGENAME}}}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| localização = {{{localização|{{{local|}}}}}}\n| tipo = {{{tipo|}}}\n| diâmetro = {{{diâmetro|{{{diametro|}}}}}}\n| comprimento_focal = {{{comprimento_focal|}}}\n| altitude = {{{altitude|}}}\n| inauguração = {{{inauguração|{{{primeira_luz|}}}}}}\n| site = {{{site|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Telescópio}}` da Wikipédia para astronomia e observatórios.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Telescópio|nome=Telescópio Espacial James Webb|tipo=Infravermelho espacial|diâmetro=6,5 m|inauguração=2021}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "imagem",
      "legenda",
      "localização",
      "local",
      "tipo",
      "diâmetro",
      "diametro",
      "comprimento_focal",
      "altitude",
      "inauguração",
      "primeira_luz",
      "site"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-cratera",
    "name": "Info/Cratera",
    "description": "Infobox para crateras de impacto em planetas, luas ou na Terra",
    "content": "<includeonly>{{Infobox_generico\n| tipo_infobox = Cratera Astronômica / Geológica\n| nome = {{{nome|{{PAGENAME}}}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| planeta = {{{planeta|{{{corpo|}}}}}}\n| diâmetro = {{{diâmetro|{{{diametro|}}}}}}\n| profundidade = {{{profundidade|}}}\n| coordenadas = {{{coordenadas|}}}\n| epônimo = {{{epônimo|{{{eponimo|}}}}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Cratera}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Cratera|nome=Cratera Tycho|planeta=Lua|diâmetro=85 km|profundidade=4,8 km|epônimo=Tycho Brahe}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "imagem",
      "legenda",
      "planeta",
      "corpo",
      "diâmetro",
      "diametro",
      "profundidade",
      "coordenadas",
      "epônimo",
      "eponimo"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-terremoto",
    "name": "Info/Terremoto",
    "description": "Infobox para sismos e terremotos históricos com magnitude, epicentro e impacto",
    "content": "<includeonly>{{Infobox_generico\n| tipo_infobox = Terremoto / Sismo\n| nome = {{{nome|{{PAGENAME}}}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| data = {{{data|}}}\n| magnitude = {{{magnitude|}}}\n| profundidade = {{{profundidade|}}}\n| epicentro = {{{epicentro|}}}\n| país = {{{países|{{{país|}}}}}}\n| vítimas = {{{vítimas|{{{vitimas|}}}}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Terremoto}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Terremoto|nome=Sismo de Lisboa de 1755|data=1 de novembro de 1755|magnitude=8,5–9,0 Mw|epicentro=Oceano Atlântico|países=Portugal, Espanha, Marrocos}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "imagem",
      "legenda",
      "data",
      "magnitude",
      "profundidade",
      "epicentro",
      "países",
      "país",
      "vítimas",
      "vitimas"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-furacao",
    "name": "Info/Furacão",
    "description": "Infobox meteorológico para ciclones tropicais, furacões e tufões",
    "content": "<includeonly>{{Infobox_generico\n| tipo_infobox = Ciclone Tropical / Furacão\n| nome = {{{nome|{{PAGENAME}}}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| temporada = {{{temporada|}}}\n| categoria = {{{categoria|}}}\n| vento_máximo = {{{vento_máximo|{{{vento maximo|}}}}}}\n| pressão_mínima = {{{pressão_mínima|{{{pressao minima|}}}}}}\n| danos = {{{danos|}}}\n| vítimas = {{{vítimas|{{{vitimas|}}}}}}\n| local = {{{áreas|{{{local|}}}}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Furacão}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Furacão|nome=Furacão Katrina|temporada=2005|categoria=Categoria 5 (Saffir-Simpson)|vento_máximo=280 km/h|pressão_mínima=902 hPa}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "imagem",
      "legenda",
      "temporada",
      "categoria",
      "vento_máximo",
      "vento maximo",
      "pressão_mínima",
      "pressao minima",
      "danos",
      "vítimas",
      "vitimas",
      "áreas",
      "local"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-raca-de-cao",
    "name": "Info/Raça de cão",
    "description": "Infobox para raças caninas com origem, porte, pelagem e classificação FCI",
    "content": "<includeonly>{{Infobox_generico\n| tipo_infobox = Raça Canina\n| nome = {{{nome|{{PAGENAME}}}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| origem = {{{origem|{{{país|}}}}}}\n| altura = {{{altura|}}}\n| peso = {{{peso|}}}\n| pelagem = {{{pelagem|}}}\n| expectativa_vida = {{{expectativa_vida|}}}\n| fci = {{{fci|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Raça de cão}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Raça_de_cão|nome=Fila Brasileiro|origem=Brasil|altura=60–75 cm|pelagem=Curta e densa|fci=Grupo 2, Seção 2.1}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "imagem",
      "legenda",
      "origem",
      "país",
      "altura",
      "peso",
      "pelagem",
      "expectativa_vida",
      "fci"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-unidade",
    "name": "Info/Unidade",
    "description": "Infobox para unidades de medida físicas, métricas ou históricas e equivalência no SI",
    "content": "<includeonly>{{Infobox_generico\n| tipo_infobox = Unidade de Medida\n| nome = {{{nome|{{PAGENAME}}}}}\n| símbolo = {{{símbolo|{{{simbolo|}}}}}}\n| grandeza = {{{grandeza|}}}\n| sistema = {{{sistema|}}}\n| equivalente = {{{equivalente|}}}\n| epônimo = {{{epônimo|{{{eponimo|}}}}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Unidade}}` da Wikipédia para metrologia e física.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Unidade|nome=Newton|símbolo=N|grandeza=Força|sistema=Sistema Internacional (SI)|equivalente=1 kg·m/s²|epônimo=Isaac Newton}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "símbolo",
      "simbolo",
      "grandeza",
      "sistema",
      "equivalente",
      "epônimo",
      "eponimo"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-protocolo-de-rede",
    "name": "Info/Protocolo de rede",
    "description": "Infobox técnico para protocolos de comunicação e redes de computadores (TCP/IP, HTTP, DNS, etc.)",
    "content": "<includeonly>{{Infobox_generico\n| tipo_infobox = Protocolo de Rede\n| nome = {{{nome|{{PAGENAME}}}}}\n| sigla = {{{sigla|}}}\n| camada = {{{camada|}}}\n| porta = {{{porta|}}}\n| rfc = {{{rfc|}}}\n| desenvolvedor = {{{desenvolvedor|}}}\n| lançamento = {{{ano|{{{lançamento|}}}}}}\n| padrão = {{{padrão|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Protocolo de rede}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Protocolo_de_rede|nome=Hypertext Transfer Protocol|sigla=HTTP|camada=Aplicação|porta=80 (HTTP) / 443 (HTTPS)|rfc=RFC 9110|desenvolvedor=IETF / W3C}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "sigla",
      "camada",
      "porta",
      "rfc",
      "desenvolvedor",
      "ano",
      "lançamento",
      "padrão"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-extensao-de-arquivo",
    "name": "Info/Extensão de arquivo",
    "description": "Infobox técnico para formatos e extensões de arquivo digitais (PNG, JSON, PDF, etc.)",
    "content": "<includeonly>{{Infobox_generico\n| tipo_infobox = Formato de Arquivo\n| nome = {{{nome|{{PAGENAME}}}}}\n| logotipo = {{{logotipo|{{{imagem|}}}}}}\n| extensão = {{{extensão|{{{extensao|}}}}}}\n| mime = {{{mime|}}}\n| desenvolvedor = {{{desenvolvedor|}}}\n| lançamento = {{{lançamento|{{{ano|}}}}}}\n| tipo = {{{tipo|}}}\n| licença = {{{padrão|{{{licença|}}}}}}\n| site = {{{site|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Formato de ficheiro}}` / `{{Info/Extensão de arquivo}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Extensão_de_arquivo|nome=Portable Network Graphics|extensão=.png|mime=image/png|tipo=Imagem raster sem perdas|lançamento=1996|licença=ISO/IEC 15948}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "logotipo",
      "imagem",
      "extensão",
      "extensao",
      "mime",
      "desenvolvedor",
      "lançamento",
      "ano",
      "tipo",
      "padrão",
      "licença",
      "site"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-moeda",
    "name": "Info/Moeda",
    "description": "Infobox econômico para moedas nacionais e internacionais com código ISO 4217 e banco emissor",
    "content": "<includeonly>{{Infobox_generico\n| tipo_infobox = Moeda / Divisa\n| nome = {{{nome|{{PAGENAME}}}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| iso4217 = {{{iso4217|{{{código|}}}}}}\n| símbolo = {{{símbolo|{{{simbolo|}}}}}}\n| fração = {{{fração|{{{fracao|}}}}}}\n| país = {{{país|{{{usuários|}}}}}}\n| banco_central = {{{banco_central|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Moeda}}` da Wikipédia Lusófona.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Moeda|nome=Real brasileiro|iso4217=BRL|símbolo=R$|fração=1/100 (Centavo)|país=Brasil|banco_central=Banco Central do Brasil}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "imagem",
      "legenda",
      "iso4217",
      "código",
      "símbolo",
      "simbolo",
      "fração",
      "fracao",
      "país",
      "usuários",
      "banco_central"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-feriado",
    "name": "Info/Feriado",
    "description": "Infobox para feriados, datas comemorativas, festividades civis ou religiosas",
    "content": "<includeonly>{{Infobox_generico\n| tipo_infobox = Feriado / Data Comemorativa\n| nome = {{{nome|{{PAGENAME}}}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| tipo = {{{tipo|}}}\n| data = {{{data|}}}\n| país = {{{país|{{{observado_por|}}}}}}\n| significado = {{{significado|}}}\n| duração = {{{duração|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Feriado}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Feriado|nome=Dia da Independência do Brasil|tipo=Feriado nacional|data=7 de setembro|país=Brasil|significado=Proclamação da Independência (1822)}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "imagem",
      "legenda",
      "tipo",
      "data",
      "país",
      "observado_por",
      "significado",
      "duração"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citar-carta",
    "name": "Citar carta",
    "description": "Formata referências a correspondências, cartas manuscritas e arquivos epistolares históricos",
    "content": "<includeonly><span class=\"mw-citation text-xs\">{{#if:{{{autor|}}}|{{{autor}}}. |}}''Carta{{#if:{{{destinatário|}}}| a {{{destinatário}}}|}}''{{#if:{{{título|}}}| ({{{título}}})|}}{{#if:{{{data|}}}|, {{{data}}}|}}{{#if:{{{local|}}}|, {{{local}}}|}}{{#if:{{{acervo|}}}|. Acervo: {{{acervo}}}|}}.</span></includeonly><noinclude>\nEquivalente à `{{Citar carta}}` para referenciar acervos históricos e correspondências.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n<ref>{{Citar_carta|autor=Machado de Assis|destinatário=Joaquim Nabuco|data=19 de agosto de 1906|acervo=Arquivo ABL}}</ref>\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "autor",
      "destinatário",
      "título",
      "data",
      "local",
      "acervo"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citar-dissertacao",
    "name": "Citar dissertação",
    "description": "Formata referências acadêmicas de dissertações de mestrado e trabalhos de conclusão de curso",
    "content": "<includeonly><span class=\"mw-citation text-xs\">{{#if:{{{autor|}}}|{{{autor}}}. |}}{{#if:{{{url|}}}|''[{{{url}}} {{{título|Dissertação}}}]''|''{{{título|Dissertação}}}''}}{{#if:{{{grau|}}}| ({{{grau}}})| (Dissertação de Mestrado)}}{{#if:{{{instituição|}}}|. {{{instituição}}}|}}{{#if:{{{orientador|}}}|. Orientação: {{{orientador}}}|}}{{#if:{{{ano|}}}|, {{{ano}}}|}}.</span></includeonly><noinclude>\nComplemento à `{{Citar tese}}` para dissertações e monografias acadêmicas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n<ref>{{Citar_dissertação|autor=Silva, João|título=Mobilidade Urbana na Grande São Paulo|grau=Mestrado|instituição=USP|ano=2025}}</ref>\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "autor",
      "url",
      "título",
      "grau",
      "instituição",
      "orientador",
      "ano"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citar-anais",
    "name": "Citar anais",
    "description": "Formata citações de artigos publicados em anais de congressos, simpósios e eventos científicos",
    "content": "<includeonly><span class=\"mw-citation text-xs\">{{#if:{{{autor|}}}|{{{autor}}}. |}}\"{{{título|Artigo em Anais}}}\". In: ''{{{evento|Anais do Congresso}}}''{{#if:{{{local|}}}|, {{{local}}}|}}{{#if:{{{editora|}}}|, {{{editora}}}|}}{{#if:{{{ano|}}}|, {{{ano}}}|}}{{#if:{{{páginas|}}}|, pp. {{{páginas}}}|}}.</span></includeonly><noinclude>\nEquivalente às citações de *proceedings* / anais científicos na Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n<ref>{{Citar_anais|autor=Souza, M.|título=Parsers Wiki em TypeScript|evento=Anais do Simpósio Brasileiro de Engenharia de Software|ano=2026|páginas=45–54}}</ref>\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "autor",
      "título",
      "evento",
      "local",
      "editora",
      "ano",
      "páginas"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-genius",
    "name": "Genius",
    "description": "Ligação externa padronizada para letras e fichas musicais no portal Genius",
    "content": "<includeonly><span class=\"text-xs\">🎵 [https://genius.com/{{{1|}}} {{{2|{{PAGENAME}}}}}] no [[Genius (site)|Genius]]</span></includeonly><noinclude>\nEquivalente à `{{Genius}}` em seções de ligações externas musicais.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{Genius|artists/Legiao-urbana|Legião Urbana}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-steam",
    "name": "Steam",
    "description": "Ligação externa padronizada para catálogo oficial de jogos eletrônicos na plataforma Steam",
    "content": "<includeonly><span class=\"text-xs\">🎮 [https://store.steampowered.com/app/{{{1|}}} {{{2|{{PAGENAME}}}}}] na plataforma [[Steam]]</span></includeonly><noinclude>\nEquivalente à `{{Steam}}` da Wikipédia para artigos de jogos eletrônicos.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{Steam|620|Portal 2}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-tse",
    "name": "TSE",
    "description": "Referência e ligação oficial para dados eleitorais e candidaturas do Tribunal Superior Eleitoral (TSE)",
    "content": "<includeonly><span class=\"text-xs\">🗳️ [https://www.tse.jus.br/ {{{1|Dados Oficiais do Tribunal Superior Eleitoral (TSE)}}}]{{#if:{{{ano|}}}| — Eleições {{{ano}}}|}}</span></includeonly><noinclude>\nEquivalente às predefinições de fonte eleitoral oficial brasileira (`{{TSE}}` / DivulgaCand).\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{TSE|Estatísticas Eleitorais Oficiais|ano=2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1",
      "ano"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-camara-dos-deputados",
    "name": "Câmara dos Deputados",
    "description": "Ligação oficial para ficha parlamentar ou proposição legislativa na Câmara dos Deputados do Brasil",
    "content": "<includeonly><span class=\"text-xs\">🏛️ [https://www.camara.leg.br/deputados/{{{1|}}} {{{2|Perfil oficial na Câmara dos Deputados}}}]</span></includeonly><noinclude>\nEquivalente à `{{Câmara dos Deputados}}` para biografias de parlamentares e projetos de lei brasileiros.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{Câmara_dos_Deputados|204554|Perfil parlamentar oficial}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-senado-federal",
    "name": "Senado Federal",
    "description": "Ligação oficial para ficha senatorial ou tramitação legislativa no Senado Federal do Brasil",
    "content": "<includeonly><span class=\"text-xs\">🏛️ [https://www25.senado.leg.br/web/senadores/senador/-/perfil/{{{1|}}} {{{2|Perfil oficial no Senado Federal}}}]</span></includeonly><noinclude>\nEquivalente à `{{Senado Federal}}` em artigos biográficos e legislativos.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{Senado_Federal|5000|Ficha oficial no Senado Federal}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-bvs",
    "name": "BVS",
    "description": "Identificador e ligação para artigos médicos e científicos indexados na Biblioteca Virtual em Saúde (BVS / BIREME)",
    "content": "<includeonly><span class=\"text-xs font-mono\">BVS: [https://pesquisa.bvsalud.org/portal/resource/pt/lil-{{{1|0}}} {{{1|0}}}]</span></includeonly><noinclude>\nEquivalente à ligação externa para a Biblioteca Virtual em Saúde (BIREME/OPAS/OMS).\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{BVS|789456}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-europeana",
    "name": "Europeana",
    "description": "Ligação externa para acervos históricos e obras digitalizadas na biblioteca digital Europeana",
    "content": "<includeonly><span class=\"text-xs\">🖼️ [https://www.europeana.eu/pt/item/{{{1|}}} {{{2|Acervo digital na Europeana}}}]</span></includeonly><noinclude>\nEquivalente à `{{Europeana}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{Europeana|9200579/sample|Manuscrito digitalizado}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-artigo-em-desenvolvimento",
    "name": "Artigo em desenvolvimento",
    "description": "Aviso editorial informando que o artigo está em fase de desenvolvimento cooperativo ativo",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border-l-4 border-sky-600 bg-sky-50 dark:bg-sky-950/35 text-xs text-sky-950 dark:text-sky-200\"><div class=\"font-bold\">🛠️ Artigo em desenvolvimento ativo</div><div>Este artigo encontra-se em ampliação gradual{{#if:{{{editor|}}}| por '''{{{editor}}}'''|}}. Novas seções, tabelas e referências estão sendo incorporadas progressivamente.</div></div></includeonly><noinclude>\nEquivalente à `{{Em desenvolvimento}}` da Wikipédia Lusófona.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Artigo_em_desenvolvimento|editor=Equipe Editorial}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "editor"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-ma-formatacao",
    "name": "Má formatação",
    "description": "Banner sinalizando problemas de formatação visual, quebras de linha ou sintaxe wikitexto irregular",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border-l-4 border-amber-500 bg-amber-50 dark:bg-amber-950/35 text-xs text-amber-950 dark:text-amber-200\"><div class=\"font-bold\">📐 Esta página apresenta problemas de formatação</div><div>O texto ou as tabelas necessitam de ajustes de wikitexto, hierarquia de títulos ou alinhamento conforme o manual de estilo{{#if:{{{data|}}}| (desde {{{data}}})|}}.</div></div></includeonly><noinclude>\nEquivalente à `{{Má formatação}}` / `{{Formatação}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Má_formatação|data=Dezembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-traducao-incompleta",
    "name": "Tradução incompleta",
    "description": "Banner avisando que o artigo foi traduzido apenas parcialmente de outro idioma",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border-l-4 border-indigo-500 bg-indigo-50 dark:bg-indigo-950/35 text-xs text-indigo-950 dark:text-indigo-200\"><div class=\"font-bold\">🌐 Tradução incompleta</div><div>Este artigo contém trechos ainda não traduzidos{{#if:{{{idioma|}}}| do idioma '''{{{idioma}}}'''| de outra edição linguística}}. Você pode ajudar concluindo a tradução e verificando as referências.</div></div></includeonly><noinclude>\nEquivalente à `{{Tradução incompleta}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Tradução_incompleta|idioma=inglês}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "idioma"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-excesso-de-citacoes",
    "name": "Excesso de citações",
    "description": "Aviso editorial para artigos com número excessivo de transcrições literais no lugar de prosa enciclopédica",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border-l-4 border-amber-500 bg-amber-50 dark:bg-amber-950/35 text-xs text-amber-950 dark:text-amber-200\"><div class=\"font-bold\">❝ Excesso de citações diretas</div><div>Este artigo contém quantidade excessiva de citações literais. Considere sintetizá-las em prosa enciclopédica neutra ou transferir trechos extensos para o [[Wikiquote]].</div></div></includeonly><noinclude>\nEquivalente à `{{Excesso de citações}}` / `{{Too many quotes}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Excesso_de_citações}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-tom-publicitario",
    "name": "Tom publicitário",
    "description": "Banner sinalizando adjetivação promocional, ufanismo ou linguagem mercadológica que viola a imparcialidade",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border-l-4 border-orange-600 bg-orange-50 dark:bg-orange-950/35 text-xs text-orange-950 dark:text-orange-200\"><div class=\"font-bold\">📣 Tom promocional ou não enciclopédico</div><div>Este artigo apresenta redação com tom publicitário, elogioso ou subjetivo{{#if:{{{data|}}}| (marcado em {{{data}}})|}}. Reescreva o texto mantendo ponto de vista neutro e fontes independentes.</div></div></includeonly><noinclude>\nEquivalente à `{{Tom publicitário}}` / `{{Advert}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Tom_publicitário|data=Dezembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-notoriedade-duvidosa",
    "name": "Notoriedade duvidosa",
    "description": "Banner editorial questionando se o assunto atende aos critérios de relevância enciclopédica",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border-l-4 border-orange-600 bg-orange-50 dark:bg-orange-950/35 text-xs text-orange-950 dark:text-orange-200\"><div class=\"font-bold\">❓ Notoriedade enciclopédica questionada</div><div>O tema deste artigo pode não atender aos critérios gerais de notoriedade{{#if:{{{data|}}}| (desde {{{data}}})|}}. Adicione fontes secundárias independentes e fiáveis que demonstrem cobertura significativa.</div></div></includeonly><noinclude>\nEquivalente à `{{Notoriedade}}` / `{{Notability}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Notoriedade_duvidosa|data=Dezembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-falta-resumo",
    "name": "Falta resumo",
    "description": "Aviso de manutenção indicando ausência de introdução resumida antes do índice do artigo",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border-l-4 border-sky-500 bg-sky-50 dark:bg-sky-950/35 text-xs text-sky-950 dark:text-sky-200\"><div class=\"font-bold\">📝 Introdução ausente</div><div>Este artigo carece de uma seção introdutória que defina e resuma claramente os pontos principais do tema antes das seções detalhadas.</div></div></includeonly><noinclude>\nEquivalente à `{{Falta introdução}}` / `{{Lead missing}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Falta_resumo}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-desambiguacao-necessaria",
    "name": "Desambiguação necessária",
    "description": "Marcação inline indicando ligação interna que aponta para uma página de desambiguação e precisa de link específico",
    "content": "<includeonly><sup class=\"text-[10px] font-semibold text-amber-700 dark:text-amber-300\" title=\"Ligação ambígua: direciona para desambiguação\">[<i>desambiguação necessária</i>]</sup></includeonly><noinclude>\nEquivalente à `{{Dn}}` / `{{Disambiguation needed}}` usada inline após ligações internas ambíguas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nO termo refere-se à [[São Paulo]]{{Desambiguação_necessária}}.\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-afirmacao-duvidosa",
    "name": "Afirmação duvidosa",
    "description": "Marcação inline sinalizando afirmação factual controversa ou potencialmente incorreta que exige verificação",
    "content": "<includeonly><sup class=\"text-[10px] font-semibold text-rose-700 dark:text-rose-300\" title=\"Afirmação questionada quanto à exatidão\">[<i>duvidoso – discutir</i>]</sup></includeonly><noinclude>\nEquivalente à `{{Duvidoso}}` / `{{Dubious}}` da Wikipédia Lusófona.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nO recorde teria ocorrido em 1910{{Afirmação_duvidosa}}.\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-atualizar-dados",
    "name": "Atualizar dados",
    "description": "Marcação inline ou discreta indicando estatísticas, censos ou números que precisam de atualização recente",
    "content": "<includeonly><sup class=\"text-[10px] font-semibold text-amber-700 dark:text-amber-300\" title=\"Dados estatísticos potencialmente defasados\">[<i>atualizar dados{{#if:{{{ano|}}}| (ref. {{{ano}}})|}}</i>]</sup></includeonly><noinclude>\nEquivalente à `{{Atualizar dados}}` para tabelas econômicas, demográficas e rankings.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nA frota contava com 120 unidades{{Atualizar_dados|ano=2020}}.\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "ano"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-acorde",
    "name": "Acorde",
    "description": "Formata notação de acorde musical com notas componentes em tooltip",
    "content": "<includeonly><span class=\"inline-block px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 font-mono text-[11px] font-semibold text-indigo-800 dark:text-indigo-200\" title=\"{{{notas|Acorde musical}}}\">{{{1|C}}}</span></includeonly><noinclude>\nPredefinição de teoria musical para exibir cifras e acordes destacados.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Acorde|Cmaj7|notas=Dó–Mi–Sol–Si}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "notas",
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-compasso",
    "name": "Compasso",
    "description": "Formata fórmula de compasso musical em fração vertical estilizada (ex: 4/4, 3/4, 6/8)",
    "content": "<includeonly><span class=\"inline-flex flex-col items-center justify-center leading-none align-middle mx-0.5 px-1 font-serif font-bold text-[11px] text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-700 rounded bg-white dark:bg-gray-900\"><span>{{{1|4}}}</span><span class=\"border-t border-gray-400 dark:border-gray-600 w-full text-center\">{{{2|4}}}</span></span></includeonly><noinclude>\nEquivalente à `{{Compasso}}` / `{{Time signature}}` para artigos sobre música.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nA valsa utiliza fórmula de compasso {{Compasso|3|4}}.\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-escala",
    "name": "Escala",
    "description": "Exibe escala cartográfica ou de modelismo formatada (ex: 1:50.000)",
    "content": "<includeonly><span class=\"font-mono text-xs px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700\">{{{1|1:50.000}}}</span></includeonly><noinclude>\nPredefinição utilitária para exibir escalas geográficas, arquitetônicas e de mapas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nCarta topográfica na escala {{Escala|1:25.000}}.\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-densidade",
    "name": "Densidade",
    "description": "Formata ou calcula densidade demográfica em habitantes por quilômetro quadrado (hab./km²)",
    "content": "<includeonly><span class=\"text-xs font-medium\">{{#if:{{{2|}}}|{{#expr: ({{{1|0}}} / {{{2|1}}}) }}|{{{1|0}}}}} hab./km²</span></includeonly><noinclude>\nCalcula automaticamente ou exibe a densidade populacional a partir de população e área.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Densidade|12000000|1521}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "2",
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-cartao-azul",
    "name": "Cartão azul",
    "description": "Ícone esportivo de cartão azul aplicado em modalidades como hóquei em patins, futsal ou handebol",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 text-xs\" title=\"Cartão azul{{#if:{{{minuto|}}}| aos {{{minuto}}}'|}}\"><span class=\"inline-block w-2.5 h-3.5 rounded-[2px] bg-blue-600 border border-blue-800 align-middle\"></span>{{#if:{{{minuto|}}}|<span class=\"text-[11px] font-mono\">{{{minuto}}}'</span>|}}</span></includeonly><noinclude>\nComplementa `{{Cartão amarelo}}` e `{{Cartão vermelho}}` em tabelas esportivas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Cartão_azul|minuto=34}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "minuto"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-substituicao-esportiva",
    "name": "Substituição esportiva",
    "description": "Sinaliza entrada e saída de atletas em súmulas de partidas esportivas",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 text-xs font-mono\"><span class=\"text-emerald-600 dark:text-emerald-400\">▲ {{{entra|Jogador A}}}</span><span class=\"text-gray-400\">/</span><span class=\"text-rose-600 dark:text-rose-400\">▼ {{{sai|Jogador B}}}</span>{{#if:{{{minuto|}}}| <span class=\"text-gray-500\">({{{minuto}}}')</span>|}}</span></includeonly><noinclude>\nEquivalente às predefinições `{{Subon}}` / `{{Suboff}}` em artigos de partidas esportivas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Substituição_esportiva|entra=Lucas|sai=Rafael|minuto=72}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "entra",
      "sai",
      "minuto"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-posicao-futebol",
    "name": "Posição futebol",
    "description": "Etiqueta padronizada para posição tática de jogadores em elencos (GOL, ZAG, LAT, MEI, ATA)",
    "content": "<includeonly><span class=\"inline-block px-1.5 py-0.5 rounded font-mono text-[10px] font-bold uppercase bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200\">{{{1|MEI}}}</span></includeonly><noinclude>\nEquivalente às siglas padronizadas de posição em tabelas de elencos de clubes e seleções.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Posição_futebol|GOL}} · {{Posição_futebol|ATA}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-nomenclatura-binomial",
    "name": "Nomenclatura binomial",
    "description": "Formata nomes científicos de espécies biológicas em itálico seguidos por autoridade taxonômica e ano",
    "content": "<includeonly><span>''{{{1|Homo sapiens}}}''{{#if:{{{2|}}}| <span class=\"text-xs text-gray-700 dark:text-gray-300\">{{{2}}}{{#if:{{{3|}}}|, {{{3}}}|}}</span>|}}</span></includeonly><noinclude>\nPadroniza a grafia taxonômica científica em artigos de biologia, botânica e zoologia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Nomenclatura_binomial|Panthera onca|Linnaeus|1758}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "2",
      "3"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-convite-tutoria",
    "name": "Convite tutoria",
    "description": "Convite amigável enviado na página de discussão de novos colaboradores oferecendo acompanhamento de tutoria",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border border-emerald-300 dark:border-emerald-800 bg-emerald-50/75 dark:bg-emerald-950/30 text-xs text-emerald-950 dark:text-emerald-200\"><div class=\"font-bold mb-1\">🎓 Convite para o Programa de Tutoria</div><div>Olá! Caso tenha dúvidas sobre formatação wikitexto, citação de fontes ou criação de seus primeiros artigos, visite [[Ajuda:Wikitexto]] e [[Ajuda:Predefinições]] ou peça orientação direta a um tutor{{#if:{{{tutor|}}}| (como '''{{{tutor}}}''')|}}.</div></div></includeonly><noinclude>\nEquivalente ao convite comunitário do Programa de Tutoria da Wikipédia Lusófona.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Convite_tutoria|tutor=EditorVeterano}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "tutor"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-agradecimento",
    "name": "Agradecimento",
    "description": "Mensagem afetuosa de agradecimento comunitário (WikiLove) por edições construtivas",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border border-pink-300 dark:border-pink-800 bg-pink-50/75 dark:bg-pink-950/30 text-xs text-pink-950 dark:text-pink-200\"><div class=\"font-bold\">💐 Muito obrigado pela sua contribuição!</div><div>{{{1|Suas edições recentes ajudaram a melhorar a qualidade e a verificabilidade do WikiWazzimaGiygg. Continue colaborando!}}}{{#if:{{{autor|}}}| — '''{{{autor}}}'''|}}</div></div></includeonly><noinclude>\nEquivalente à `{{Obrigado}}` / `{{WikiLove}}` usada para reconhecer boas contribuições na comunidade.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Agradecimento|Excelente revisão das referências no artigo!|autor=EditorSP}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "1",
      "autor"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-mediacao-em-curso",
    "name": "Mediação em curso",
    "description": "Aviso em página de discussão informando que uma disputa editorial encontra-se em processo de mediação voluntária",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border-l-4 border-teal-600 bg-teal-50 dark:bg-teal-950/35 text-xs text-teal-950 dark:text-teal-200\"><div class=\"font-bold\">🕊️ Disputa em Mediação Editorial</div><div>As divergências sobre este artigo estão sob mediação construtiva{{#if:{{{mediador|}}}| conduzida por '''{{{mediador}}}'''|}}. Enquanto o diálogo estiver em curso, evite reversões unilaterais e apresente argumentos baseados em fontes.</div></div></includeonly><noinclude>\nEquivalente à `{{Mediação}}` usada na resolução pacífica de conflitos editoriais.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Mediação_em_curso|mediador=MediadorExemplo}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "mediador"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-votacao-prorrogada",
    "name": "Votação prorrogada",
    "description": "Aviso formal indicando prorrogação do prazo de uma consulta comunitária ou eliminação por consenso",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border-l-4 border-indigo-500 bg-indigo-50 dark:bg-indigo-950/35 text-xs text-indigo-950 dark:text-indigo-200\"><div class=\"font-bold\">⏱️ Prazo de deliberação prorrogado</div><div>Esta discussão foi prorrogada por mais '''{{{dias|7}}} dias'''{{#if:{{{motivo|}}}| devido a: {{{motivo}}}| para ampliar a participação da comunidade e alcançar consenso claro}}.</div></div></includeonly><noinclude>\nEquivalente à `{{Prorrogada}}` utilizada em PE e votações comunitárias.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Votação_prorrogada|dias=7|motivo=Baixo quórum de participantes na primeira semana}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "dias",
      "motivo"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-conta-verificada",
    "name": "Conta verificada",
    "description": "Selo formal atestando identidade confirmada de instituição ou personalidade oficial na wiki",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border border-emerald-400 dark:border-emerald-700 bg-emerald-50/80 dark:bg-emerald-950/35 text-xs text-emerald-950 dark:text-emerald-200\"><div class=\"font-bold\">☑️ Identidade de Conta Verificada</div><div>A equipe de governança confirmou a autenticidade desta conta oficial pertencente a '''{{{titular|Entidade/Pessoa}}}'''{{#if:{{{burocrata|}}}| (verificação validada por '''{{{burocrata}}}''')|}}.</div></div></includeonly><noinclude>\nEquivalente às notificações de contas oficiais verificadas (VRT / Burocratas).\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Conta_verificada|titular=Assessoria Cultural SP|burocrata=BurocrataSP}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "titular",
      "burocrata"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-pedido-arquivado",
    "name": "Pedido arquivado",
    "description": "Etiqueta formal de arquivamento de pedido administrativo ou burocrata concluído ou expirado",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-[11px] font-semibold text-slate-800 dark:text-slate-200\">📦 Pedido arquivado{{#if:{{{motivo|}}}| ({{{motivo}}})|}}</span></includeonly><noinclude>\nEquivalente à `{{Arquivado}}` em quadros de pedidos aos administradores e burocratas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Pedido_arquivado|motivo=Concluído sem pendências}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "motivo"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-programa-de-televisao",
    "name": "Info/Programa de televisão",
    "description": "Infobox para programas televisivos de auditório, jornalismo, entretenimento e variedades",
    "content": "<includeonly>{{Infobox_generico\n| tipo_infobox = Programa de Televisão\n| nome = {{{nome|{{PAGENAME}}}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| gênero = {{{gênero|{{{genero|}}}}}}\n| apresentador = {{{apresentador|}}}\n| emissora = {{{emissora|}}}\n| país = {{{país|{{{pais|}}}}}}\n| duração = {{{duração|{{{duracao|}}}}}}\n| episódios = {{{episódios|{{{episodios|}}}}}}\n| exibição = {{{início|{{{exibição|}}}}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Programa de televisão}}` da Wikipédia Lusófona.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Programa_de_televisão|nome=Jornal Nacional|gênero=Telejornal|emissora=TV Globo|país=Brasil|exibição=1969–presente}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "imagem",
      "legenda",
      "gênero",
      "genero",
      "apresentador",
      "emissora",
      "país",
      "pais",
      "duração",
      "duracao",
      "episódios",
      "episodios",
      "início",
      "exibição"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-radio",
    "name": "Info/Rádio",
    "description": "Infobox para emissoras e estações de rádio AM, FM e web rádios",
    "content": "<includeonly>{{Infobox_generico\n| tipo_infobox = Emissora de Rádio\n| nome = {{{nome|{{PAGENAME}}}}}\n| logotipo = {{{logotipo|{{{imagem|}}}}}}\n| legenda = {{{legenda|}}}\n| frequência = {{{frequência|{{{frequencia|}}}}}}\n| cidade = {{{cidade|{{{local|}}}}}}\n| país = {{{país|{{{pais|}}}}}}\n| fundação = {{{fundação|{{{fundacao|}}}}}}\n| slogan = {{{slogan|}}}\n| potência = {{{potência|{{{potencia|}}}}}}\n| proprietário = {{{proprietário|{{{proprietario|}}}}}}\n| site = {{{site|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Emissora de rádio}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Rádio|nome=Rádio Nacional|frequência=96,1 MHz FM|cidade=Rio de Janeiro|país=Brasil|fundação=1936}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "logotipo",
      "imagem",
      "legenda",
      "frequência",
      "frequencia",
      "cidade",
      "local",
      "país",
      "pais",
      "fundação",
      "fundacao",
      "slogan",
      "potência",
      "potencia",
      "proprietário",
      "proprietario",
      "site"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-festival",
    "name": "Info/Festival",
    "description": "Infobox para festivais musicais, cinematográficos, culturais e gastronômicos",
    "content": "<includeonly>{{Infobox_generico\n| tipo_infobox = Festival / Evento Cultural\n| nome = {{{nome|{{PAGENAME}}}}}\n| logotipo = {{{logotipo|{{{imagem|}}}}}}\n| legenda = {{{legenda|}}}\n| gênero = {{{gênero|{{{genero|}}}}}}\n| local = {{{local|}}}\n| país = {{{país|{{{pais|}}}}}}\n| fundação = {{{fundação|{{{fundacao|}}}}}}\n| edição = {{{edição|{{{edicao|}}}}}}\n| data = {{{data|}}}\n| público = {{{público|{{{publico|}}}}}}\n| site = {{{site|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Festival}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Festival|nome=Festival de Gramado|gênero=Cinema|local=Gramado (RS)|país=Brasil|fundação=1973}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "logotipo",
      "imagem",
      "legenda",
      "gênero",
      "genero",
      "local",
      "país",
      "pais",
      "fundação",
      "fundacao",
      "edição",
      "edicao",
      "data",
      "público",
      "publico",
      "site"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-turne",
    "name": "Info/Turnê",
    "description": "Infobox para turnês e digressões musicais nacionais ou mundiais",
    "content": "<includeonly>{{Infobox_generico\n| tipo_infobox = Turnê Musical\n| nome = {{{nome|{{PAGENAME}}}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| artista = {{{artista|}}}\n| álbum = {{{álbum|{{{album|}}}}}}\n| início = {{{início|{{{inicio|}}}}}}\n| fim = {{{fim|}}}\n| shows = {{{shows|}}}\n| arrecadação = {{{arrecadação|{{{arrecadacao|}}}}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Turnê}}` da Wikipédia Lusófona.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Turnê|nome=Turnê Acústica|artista=Banda Exemplo|álbum=Ao Vivo|início=2025|fim=2026|shows=48}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "imagem",
      "legenda",
      "artista",
      "álbum",
      "album",
      "início",
      "inicio",
      "fim",
      "shows",
      "arrecadação",
      "arrecadacao"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-pintura",
    "name": "Info/Pintura",
    "description": "Infobox para quadros, afrescos e pinturas famosas das artes plásticas",
    "content": "<includeonly>{{Infobox_generico\n| tipo_infobox = Pintura / Obra de Arte\n| nome = {{{nome|{{PAGENAME}}}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| artista = {{{artista|{{{autor|}}}}}}\n| ano = {{{ano|{{{data|}}}}}}\n| técnica = {{{técnica|{{{tecnica|}}}}}}\n| dimensões = {{{dimensões|{{{dimensoes|}}}}}}\n| movimento = {{{movimento|}}}\n| museu = {{{museu|{{{acervo|}}}}}}\n| local = {{{local|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Pintura}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Pintura|nome=Abaporu|artista=Tarsila do Amaral|ano=1928|técnica=Óleo sobre tela|dimensões=85 × 73 cm|museu=MALBA|local=Buenos Aires}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "imagem",
      "legenda",
      "artista",
      "autor",
      "ano",
      "data",
      "técnica",
      "tecnica",
      "dimensões",
      "dimensoes",
      "movimento",
      "museu",
      "acervo",
      "local"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-escultura",
    "name": "Info/Escultura",
    "description": "Infobox para esculturas, estátuas e monumentos escultóricos",
    "content": "<includeonly>{{Infobox_generico\n| tipo_infobox = Escultura / Monumento\n| nome = {{{nome|{{PAGENAME}}}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| artista = {{{artista|{{{escultor|}}}}}}\n| ano = {{{ano|{{{data|}}}}}}\n| materiais = {{{material|{{{materiais|}}}}}}\n| altura = {{{altura|}}}\n| museu = {{{museu|}}}\n| local = {{{local|}}}\n| país = {{{país|{{{pais|}}}}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Escultura}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Escultura|nome=Cristo Redentor|artista=Paul Landowski|ano=1931|materiais=Concreto armado e pedra-sabão|altura=38 m|local=Rio de Janeiro|país=Brasil}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "imagem",
      "legenda",
      "artista",
      "escultor",
      "ano",
      "data",
      "material",
      "materiais",
      "altura",
      "museu",
      "local",
      "país",
      "pais"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-opera",
    "name": "Info/Ópera",
    "description": "Infobox para óperas, operetas e obras líricas teatrais",
    "content": "<includeonly>{{Infobox_generico\n| tipo_infobox = Ópera\n| nome = {{{nome|{{PAGENAME}}}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| compositor = {{{compositor|}}}\n| libretista = {{{libretista|}}}\n| idioma = {{{idioma|}}}\n| atos = {{{atos|}}}\n| estreia = {{{estreia|}}}\n| local = {{{local|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Ópera}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Ópera|nome=O Guarani|compositor=Antônio Carlos Gomes|libretista=Antonio Scalvini|idioma=Italiano|atos=4 atos|estreia=19 de março de 1870|local=Teatro alla Scala, Milão}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "imagem",
      "legenda",
      "compositor",
      "libretista",
      "idioma",
      "atos",
      "estreia",
      "local"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-divindade",
    "name": "Info/Divindade",
    "description": "Infobox para divindades, deuses e entidades mitológicas de diversas culturas",
    "content": "<includeonly>{{Infobox_generico\n| tipo_infobox = Divindade Mitológica\n| nome = {{{nome|{{PAGENAME}}}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| panteão = {{{mitologia|{{{panteão|}}}}}}\n| domínio = {{{domínio|{{{dominio|}}}}}}\n| símbolos = {{{símbolos|{{{simbolos|}}}}}}\n| cônjuge = {{{cônjuge|{{{conjuge|}}}}}}\n| equivalentes = {{{equivalentes|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Divindade}}` da Wikipédia Lusófona.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Divindade|nome=Atena|mitologia=Grega|domínio=Sabedoria, estratégia e justiça|símbolos=Coruja, oliveira, égide|equivalentes=Minerva (romana)}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "imagem",
      "legenda",
      "mitologia",
      "panteão",
      "domínio",
      "dominio",
      "símbolos",
      "simbolos",
      "cônjuge",
      "conjuge",
      "equivalentes"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-sitio-arqueologico",
    "name": "Info/Sítio arqueológico",
    "description": "Infobox para sítios arqueológicos, ruínas antigas e achados pré-históricos",
    "content": "<includeonly>{{Infobox_generico\n| tipo_infobox = Sítio Arqueológico\n| nome = {{{nome|{{PAGENAME}}}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| país = {{{país|{{{pais|}}}}}}\n| local = {{{local|}}}\n| cultura = {{{cultura|}}}\n| época = {{{época|{{{epoca|}}}}}}\n| área = {{{área|{{{area|}}}}}}\n| escavações = {{{escavações|{{{escavacoes|}}}}}}\n| coordenadas = {{{coordenadas|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Sítio arqueológico}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Sítio_arqueológico|nome=Serra da Capivara|país=Brasil|local=Piauí|época=Pleistoceno / Holoceno|cultura=Pinturas rupestres pré-históricas}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "imagem",
      "legenda",
      "país",
      "pais",
      "local",
      "cultura",
      "época",
      "epoca",
      "área",
      "area",
      "escavações",
      "escavacoes",
      "coordenadas"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-patrimonio-mundial",
    "name": "Info/Patrimônio Mundial",
    "description": "Infobox específico para bens inscritos como Patrimônio Mundial da UNESCO",
    "content": "<includeonly>{{Infobox_generico\n| tipo_infobox = Patrimônio Mundial (UNESCO)\n| nome = {{{nome|{{PAGENAME}}}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| país = {{{país|{{{pais|}}}}}}\n| tipo = {{{tipo|Cultural / Natural}}}\n| critérios = {{{critérios|{{{criterios|}}}}}}\n| inscrição = {{{inscrição|{{{inscricao|}}}}}}\n| área = {{{área|{{{area|}}}}}}\n| região = {{{região|{{{regiao|}}}}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Património Mundial}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Patrimônio_Mundial|nome=Cidade Histórica de Ouro Preto|país=Brasil|tipo=Cultural|critérios=(i)(iii)|inscrição=1980}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "imagem",
      "legenda",
      "país",
      "pais",
      "tipo",
      "critérios",
      "criterios",
      "inscrição",
      "inscricao",
      "área",
      "area",
      "região",
      "regiao"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-unidade-de-conservacao",
    "name": "Info/Unidade de conservação",
    "description": "Infobox para parques nacionais, reservas ecológicas, APAs e áreas de proteção ambiental",
    "content": "<includeonly>{{Infobox_generico\n| tipo_infobox = Unidade de Conservação\n| nome = {{{nome|{{PAGENAME}}}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| iucn = {{{iucn|}}}\n| país = {{{país|{{{pais|}}}}}}\n| estado = {{{estado|}}}\n| bioma = {{{bioma|}}}\n| área = {{{área|{{{area|}}}}}}\n| fundação = {{{criação|{{{fundação|}}}}}}\n| órgão_gestor = {{{órgão_gestor|{{{orgao gestor|}}}}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Área protegida}}` / `{{Info/Unidade de conservação}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Unidade_de_conservação|nome=Parque Nacional do Iguaçu|iucn=Categoria II|país=Brasil|estado=Paraná|bioma=Mata Atlântica|órgão_gestor=ICMBio}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "imagem",
      "legenda",
      "iucn",
      "país",
      "pais",
      "estado",
      "bioma",
      "área",
      "area",
      "criação",
      "fundação",
      "órgão_gestor",
      "orgao gestor"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-geleira",
    "name": "Info/Geleira",
    "description": "Infobox geográfico para glaciares, geleiras e calotas polares",
    "content": "<includeonly>{{Infobox_generico\n| tipo_infobox = Geleira / Glaciar\n| nome = {{{nome|{{PAGENAME}}}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| país = {{{país|{{{pais|}}}}}}\n| cordilheira = {{{cordilheira|{{{local|}}}}}}\n| extensão = {{{extensão|{{{comprimento|}}}}}}\n| área = {{{área|{{{area|}}}}}}\n| espessura = {{{espessura|}}}\n| altitude = {{{altitude|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Glaciar}}` / `{{Info/Geleira}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Geleira|nome=Geleira Perito Moreno|país=Argentina|cordilheira=Andes Patagônicos|extensão=30 km|área=250 km²}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "imagem",
      "legenda",
      "país",
      "pais",
      "cordilheira",
      "local",
      "extensão",
      "comprimento",
      "área",
      "area",
      "espessura",
      "altitude"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-canion",
    "name": "Info/Cânion",
    "description": "Infobox geográfico para desfiladeiros, gargantas e cânions naturais",
    "content": "<includeonly>{{Infobox_generico\n| tipo_infobox = Cânion / Desfiladeiro\n| nome = {{{nome|{{PAGENAME}}}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| país = {{{país|{{{pais|}}}}}}\n| local = {{{local|}}}\n| rio = {{{rio|}}}\n| comprimento = {{{comprimento|}}}\n| profundidade = {{{profundidade|}}}\n| largura = {{{largura|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Cânion}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Cânion|nome=Cânion do Itaimbezinho|país=Brasil|local=Rio Grande do Sul / Santa Catarina|comprimento=5,8 km|profundidade=720 m}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "imagem",
      "legenda",
      "país",
      "pais",
      "local",
      "rio",
      "comprimento",
      "profundidade",
      "largura"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-metro",
    "name": "Info/Metrô",
    "description": "Infobox para sistemas metroviários e redes de metrô urbanas",
    "content": "<includeonly>{{Infobox_generico\n| tipo_infobox = Sistema de Metrô\n| nome = {{{nome|{{PAGENAME}}}}}\n| logotipo = {{{logotipo|{{{imagem|}}}}}}\n| legenda = {{{legenda|}}}\n| local = {{{cidade|{{{local|}}}}}}\n| país = {{{país|{{{pais|}}}}}}\n| linhas = {{{linhas|}}}\n| estações = {{{estações|{{{estacoes|}}}}}}\n| extensão = {{{extensão|{{{extensao|}}}}}}\n| passageiros = {{{passageiros|}}}\n| operador = {{{operador|}}}\n| inauguração = {{{inauguração|{{{inauguracao|}}}}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Metrô}}` da Wikipédia Lusófona.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Metrô|nome=Metrô de São Paulo|cidade=São Paulo|país=Brasil|linhas=6|estações=91|extensão=104,4 km|inauguração=1974}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "logotipo",
      "imagem",
      "legenda",
      "cidade",
      "local",
      "país",
      "pais",
      "linhas",
      "estações",
      "estacoes",
      "extensão",
      "extensao",
      "passageiros",
      "operador",
      "inauguração",
      "inauguracao"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-arma",
    "name": "Info/Arma",
    "description": "Infobox histórico/técnico para armamentos, espadas históricas, fuzis ou peças de artilharia",
    "content": "<includeonly>{{Infobox_generico\n| tipo_infobox = Armamento Histórico / Militar\n| nome = {{{nome|{{PAGENAME}}}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| tipo = {{{tipo|}}}\n| origem = {{{origem|{{{país|}}}}}}\n| serviço = {{{serviço|{{{servico|}}}}}}\n| fabricante = {{{fabricante|}}}\n| calibre = {{{calibre|}}}\n| comprimento = {{{comprimento|}}}\n| massa = {{{peso|{{{massa|}}}}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Arma}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Arma|nome=Mosquetão M1908|tipo=Fuzil de ferrolho|origem=Alemanha / Brasil|calibre=7×57mm Mauser}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "imagem",
      "legenda",
      "tipo",
      "origem",
      "país",
      "serviço",
      "servico",
      "fabricante",
      "calibre",
      "comprimento",
      "peso",
      "massa"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-info-satelite-artificial",
    "name": "Info/Satélite artificial",
    "description": "Infobox aeroespacial para satélites artificiais de observação, comunicação ou navegação",
    "content": "<includeonly>{{Infobox_generico\n| tipo_infobox = Satélite Artificial\n| nome = {{{nome|{{PAGENAME}}}}}\n| imagem = {{{imagem|}}}\n| legenda = {{{legenda|}}}\n| operador = {{{operador|{{{agência|}}}}}}\n| tipo = {{{tipo|}}}\n| lançamento = {{{lançamento|{{{lancamento|}}}}}}\n| veículo = {{{veículo|{{{veiculo|}}}}}}\n| órbita = {{{órbita|{{{orbita|}}}}}}\n| massa = {{{massa|}}}\n| status = {{{status|}}}\n}}</includeonly><noinclude>\nEquivalente à `{{Info/Satélite artificial}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Info/Satélite_artificial|nome=Amazônia-1|operador=INPE|tipo=Observação da Terra|lançamento=28 de fevereiro de 2021|órbita=Heliossíncrona|status=Operacional}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de infobox]]\n</noinclude>",
    "parameters": [
      "nome",
      "imagem",
      "legenda",
      "operador",
      "agência",
      "tipo",
      "lançamento",
      "lancamento",
      "veículo",
      "veiculo",
      "órbita",
      "orbita",
      "massa",
      "status"
    ],
    "category": "Infobox",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citar-boletim",
    "name": "Citar boletim",
    "description": "Formata referências a boletins técnicos, epidemiológicos, econômicos ou informativos oficiais",
    "content": "<includeonly><span class=\"mw-citation text-xs\">{{#if:{{{órgão|}}}|{{{órgão}}}. |}}{{#if:{{{url|}}}|''[{{{url}}} {{{título|Boletim Técnico}}}]''|''{{{título|Boletim Técnico}}}''}}{{#if:{{{número|}}}|, nº {{{número}}}|}}{{#if:{{{data|}}}| ({{{data}}})|}}.</span></includeonly><noinclude>\nPredefinição de citação para boletins oficiais e séries informativas institucionais.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n<ref>{{Citar_boletim|órgão=Ministério da Saúde|título=Boletim Epidemiológico|número=14|data=2026}}</ref>\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "órgão",
      "url",
      "título",
      "número",
      "data"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citar-resolucao",
    "name": "Citar resolução",
    "description": "Formata citações de resoluções administrativas, normativas ou da ONU (ex: Resoluções ANPD, CONAMA, ONU)",
    "content": "<includeonly><span class=\"mw-citation text-xs\">{{#if:{{{órgão|}}}|{{{órgão}}}. |}}{{#if:{{{url|}}}|''[{{{url}}} Resolução nº {{{número|0}}}]''|''Resolução nº {{{número|0}}}''}}{{#if:{{{data|}}}|, de {{{data}}}|}}{{#if:{{{ementa|}}}| — {{{ementa}}}|}}.</span></includeonly><noinclude>\nPredefinição jurídica para citar resoluções normativas e internacionais.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n<ref>{{Citar_resolução|órgão=ANPD|número=19/2024|data=23 de agosto de 2024|ementa=Regulamento de Transferência Internacional de Dados}}</ref>\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "órgão",
      "url",
      "número",
      "data",
      "ementa"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citar-documentario",
    "name": "Citar documentário",
    "description": "Formata referências bibliográficas de documentários cinematográficos, televisivos ou digitais",
    "content": "<includeonly><span class=\"mw-citation text-xs\">{{#if:{{{diretor|}}}|{{{diretor}}} (dir.). |}}''{{{título|Documentário}}}'' (Documentário){{#if:{{{distribuidora|}}}|. {{{distribuidora}}}|}}{{#if:{{{ano|}}}|, {{{ano}}}|}}{{#if:{{{duração|}}}| ({{{duração}}})|}}.</span></includeonly><noinclude>\nPredefinição de citação audiovisual específica para documentários.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n<ref>{{Citar_documentário|diretor=Coutinho, Eduardo|título=Edifício Master|ano=2002|duração=110 min}}</ref>\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "diretor",
      "título",
      "distribuidora",
      "ano",
      "duração"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-citar-musica",
    "name": "Citar música",
    "description": "Formata referências a faixas musicais, singles e gravações fonográficas específicas",
    "content": "<includeonly><span class=\"mw-citation text-xs\">{{#if:{{{artista|}}}|{{{artista}}}. |}}\"{{{título|Faixa}}}\". {{#if:{{{álbum|}}}|In: ''{{{álbum}}}''|Single}}{{#if:{{{gravadora|}}}|. {{{gravadora}}}|}}{{#if:{{{ano|}}}|, {{{ano}}}|}}{{#if:{{{faixa|}}}| (faixa {{{faixa}}})|}}.</span></includeonly><noinclude>\nPredefinição para citar faixas musicais e encartes de gravações.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n<ref>{{Citar_música|artista=Tom Jobim|título=Águas de Março|álbum=Matita Perê|ano=1973}}</ref>\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "artista",
      "título",
      "álbum",
      "gravadora",
      "ano",
      "faixa"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-scielo",
    "name": "SciELO",
    "description": "Identificador e ligação direta para artigos científicos de acesso aberto na plataforma SciELO",
    "content": "<includeonly><span class=\"text-xs font-mono\">SciELO: [https://www.scielo.br/scielo.php?script=sci_arttext&pid={{{1|}}} {{{2|{{{1|Artigo}}}}}}]</span></includeonly><noinclude>\nEquivalente à ligação externa científica para a Scientific Electronic Library Online (SciELO).\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{SciELO|S0102-311X2020000100001|Texto completo no SciELO}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-capes",
    "name": "CAPES",
    "description": "Referência e ligação para o Catálogo de Teses e Dissertações ou Portal de Periódicos da CAPES",
    "content": "<includeonly><span class=\"text-xs\">🎓 [https://catalogodeteses.capes.gov.br/ {{{1|Catálogo de Teses e Dissertações (CAPES)}}}]</span></includeonly><noinclude>\nLigação acadêmica para registros científicos brasileiros indexados pela CAPES.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{CAPES|Registro no Catálogo de Teses da CAPES}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-doaj",
    "name": "DOAJ",
    "description": "Identificador para periódicos científicos indexados no Directory of Open Access Journals (DOAJ)",
    "content": "<includeonly><span class=\"text-xs font-mono\">DOAJ: [https://doaj.org/toc/{{{1|}}} {{{1|Periódico}}}]</span></includeonly><noinclude>\nEquivalente à ligação de periódicos de acesso aberto no DOAJ.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{DOAJ|1234-5678}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-discogs",
    "name": "Discogs",
    "description": "Ligação externa padronizada para artistas, álbuns e lançamentos no banco de dados Discogs",
    "content": "<includeonly><span class=\"text-xs\">💿 [https://www.discogs.com/{{{1|artist/0}}} {{{2|{{PAGENAME}}}}}] no [[Discogs]]</span></includeonly><noinclude>\nEquivalente à `{{Discogs}}` usada em artigos musicais e discografias.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{Discogs|artist/12345|Discografia no Discogs}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-allmusic",
    "name": "AllMusic",
    "description": "Ligação externa padronizada para fichas de artistas e críticas musicais no portal AllMusic",
    "content": "<includeonly><span class=\"text-xs\">🎼 [https://www.allmusic.com/{{{1|artist/mn0000000000}}} {{{2|{{PAGENAME}}}}}] no [[AllMusic]]</span></includeonly><noinclude>\nEquivalente à `{{AllMusic}}` em ligações externas de álbuns e músicos.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{AllMusic|artist/mn0000789|Ficha no AllMusic}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-box-office-mojo",
    "name": "Box Office Mojo",
    "description": "Ligação externa para estatísticas oficiais de bilheteria cinematográfica no Box Office Mojo",
    "content": "<includeonly><span class=\"text-xs\">🎬 [https://www.boxofficemojo.com/title/{{{1|tt0000000}}}/ {{{2|{{PAGENAME}}}}}] no [[Box Office Mojo]]</span></includeonly><noinclude>\nEquivalente à `{{Mojo title}}` / `{{Box Office Mojo}}` em artigos de cinema.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n* {{Box_Office_Mojo|tt0133093|The Matrix}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de citação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Citações",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-artigo-recente",
    "name": "Artigo recente",
    "description": "Aviso editorial para temas recentes cujos fatos ou repercussões ainda estão se consolidando",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border-l-4 border-sky-500 bg-sky-50 dark:bg-sky-950/35 text-xs text-sky-950 dark:text-sky-200\"><div class=\"font-bold\">🗞️ Tema recente em evolução</div><div>Este artigo aborda um assunto recente{{#if:{{{assunto|}}}| ({{{assunto}}})|}}. As informações podem mudar rapidamente conforme novas fontes fiáveis forem publicadas.</div></div></includeonly><noinclude>\nEquivalente à `{{Recente}}` da Wikipédia Lusófona.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Artigo_recente|assunto=Descoberta científica de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "assunto"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-sem-referencias-biograficas",
    "name": "Sem referências biográficas",
    "description": "Banner rígido para biografias de pessoas vivas sem quaisquer fontes citadas (política BPV)",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border-l-4 border-red-600 bg-red-50 dark:bg-red-950/35 text-xs text-red-950 dark:text-red-200\"><div class=\"font-bold\">⚖️ Biografia de pessoa viva sem fontes citadas</div><div>Esta biografia de pessoa viva não cita nenhuma fonte verificável{{#if:{{{data|}}}| (desde {{{data}}})|}}. Afirmações controversas ou sem respaldo em fontes fiáveis podem ser removidas imediatamente.</div></div>[[Categoria:Artigos que carecem de fontes]]</includeonly><noinclude>\nEquivalente à `{{Sem fontes-bpv}}` / `{{BLP unsourced}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Sem_referências_biográficas|data=Dezembro de 2026}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "data"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-texto-obscuro",
    "name": "Texto obscuro",
    "description": "Banner editorial sinalizando trechos confusos, ambíguos ou incompreensíveis ao leitor leigo",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border-l-4 border-amber-500 bg-amber-50 dark:bg-amber-950/35 text-xs text-amber-950 dark:text-amber-200\"><div class=\"font-bold\">🔍 Texto pouco claro ou confuso</div><div>Partes deste artigo ou seção{{#if:{{{seção|}}}| (seção '''{{{seção}}}''')|}} apresentam redação obscura ou técnica demais sem explicação contextual. Ajude a reescrevê-lo com maior clareza.</div></div></includeonly><noinclude>\nEquivalente à `{{Obscuro}}` / `{{Confuse}}` de estilo editorial na Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Texto_obscuro|seção=Metodologia}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "seção"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-falta-transcricao",
    "name": "Falta transcrição",
    "description": "Aviso solicitando transcrição textual acessível para áudios, documentos digitalizados ou imagens com texto",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border-l-4 border-sky-500 bg-sky-50 dark:bg-sky-950/35 text-xs text-sky-950 dark:text-sky-200\"><div class=\"font-bold\">♿ Acessibilidade: Transcrição recomendada</div><div>Esta seção ou ficheiro beneficiar-se-ia de uma transcrição textual completa ou descrição alternativa detalhada para leitores de tela.</div></div></includeonly><noinclude>\nPredefinição de acessibilidade e manutenção editorial.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Falta_transcrição}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-ligacao-spam",
    "name": "Ligação spam",
    "description": "Banner sinalizando presença excessiva de links externos promocionais ou de afiliados na seção de ligações externas",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border-l-4 border-orange-600 bg-orange-50 dark:bg-orange-950/35 text-xs text-orange-950 dark:text-orange-200\"><div class=\"font-bold\">🔗 Ligações externas promocionais ou excessivas</div><div>A seção de ligações externas contém links que podem violar as diretrizes de conteúdo por caráter comercial, promocional ou redundante. Remova links que não agreguem informação enciclopédica.</div></div></includeonly><noinclude>\nEquivalente à `{{Links externos}}` / `{{External links}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Ligação_spam}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-atualizar-secao-esportiva",
    "name": "Atualizar seção esportiva",
    "description": "Aviso para tabelas de títulos, estatísticas de carreira ou elencos esportivos que precisam de atualização",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border-l-4 border-amber-500 bg-amber-50 dark:bg-amber-950/35 text-xs text-amber-950 dark:text-amber-200\"><div class=\"font-bold\">⚽ Estatísticas esportivas desatualizadas</div><div>Os números de jogos, gols, títulos ou elenco desta seção podem não refletir a temporada atual{{#if:{{{temporada|}}}| (última atualização conhecida: {{{temporada}}})|}}.</div></div></includeonly><noinclude>\nEquivalente à `{{Atualizar esporte}}` usada em artigos de clubes e atletas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Atualizar_seção_esportiva|temporada=2025}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "temporada"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-esboco-geografico",
    "name": "Esboço geográfico",
    "description": "Banner temático de esboço indicando artigo curto sobre geografia, relevo, cidades ou regiões",
    "content": "<includeonly><div class=\"my-2.5 p-2.5 rounded border border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/25 text-xs text-emerald-950 dark:text-emerald-200\">🗺️ ''Este artigo sobre '''{{{1|geografia}}}''' é um esboço. Você pode ajudar a enciclopédia expandindo-o com dados demográficos, relevo, clima e referências.''</div>[[Categoria:Esboços]]</includeonly><noinclude>\nEquivalente à `{{Esboço-geo}}` da Wikipédia Lusófona.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Esboço_geográfico|geografia do Brasil}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-esboco-biografico",
    "name": "Esboço biográfico",
    "description": "Banner temático de esboço para biografias curtas que necessitam de ampliação com fontes",
    "content": "<includeonly><div class=\"my-2.5 p-2.5 rounded border border-sky-300 dark:border-sky-800 bg-sky-50/60 dark:bg-sky-950/25 text-xs text-sky-950 dark:text-sky-200\">👤 ''Esta biografia sobre '''{{{1|uma personalidade}}}''' é um esboço. Você pode ajudar expandindo-a com trajetória profissional, obras e fontes fiáveis.''</div>[[Categoria:Esboços]]</includeonly><noinclude>\nEquivalente à `{{Esboço-biografia}}` da Wikipédia Lusófona.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Esboço_biográfico|cientista brasileiro}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-verificar-traducao",
    "name": "Verificar tradução",
    "description": "Marcação inline indicando termo ou expressão traduzida que necessita conferência terminológica",
    "content": "<includeonly><sup class=\"text-[10px] font-semibold text-indigo-700 dark:text-indigo-300\" title=\"Termo traduzido sob revisão\">[<i>verificar tradução</i>]</sup></includeonly><noinclude>\nMarcação inline utilizada em artigos traduzidos para revisão terminológica.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nO componente atua como interface de acoplamento{{Verificar_tradução}}.\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-ano-necessario",
    "name": "Ano necessário",
    "description": "Marcação inline indicando ausência de ano preciso para fato histórico ou publicação mencionada",
    "content": "<includeonly><sup class=\"text-[10px] font-semibold text-amber-700 dark:text-amber-300\" title=\"Ano exato não informado\">[<i>ano necessário</i>]</sup></includeonly><noinclude>\nEquivalente à `{{Ano?}}` / `{{Year needed}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nA primeira edição da obra circulou em abril{{Ano_necessário}}.\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de manutenção]]\n</noinclude>",
    "parameters": [],
    "category": "Manutenção",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-graus",
    "name": "Graus",
    "description": "Formata coordenadas geográficas em graus, minutos, segundos e hemisfério (ex: 23° 33′ 00″ S)",
    "content": "<includeonly><span class=\"font-mono text-xs whitespace-nowrap\">{{{1|0}}}°{{#if:{{{2|}}}| {{{2}}}′|}}{{#if:{{{3|}}}| {{{3}}}″|}}{{#if:{{{4|}}}| {{{4}}}|}}</span></includeonly><noinclude>\nFormata medidas angulares e coordenadas geográficas no padrão DMS.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Graus|23|33|01|S}} {{Graus|46|38|02|O}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "2",
      "3",
      "4"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-seculo",
    "name": "Século",
    "description": "Padroniza a grafia de séculos em algarismos romanos em versalete (ex: Século XXI)",
    "content": "<includeonly><span class=\"text-xs\">[[Século {{{1|XXI}}}|século <span class=\"uppercase font-serif\">{{{1|XXI}}}</span>]]</span></includeonly><noinclude>\nEquivalente à `{{Século}}` / `{{Séc}}` da Wikipédia Lusófona.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nConstruído no {{Século|XIX}}.\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-decada",
    "name": "Década",
    "description": "Padroniza referência e ligação interna a uma década histórica (ex: década de 1990)",
    "content": "<includeonly><span class=\"text-xs\">[[Década de {{{1|1990}}}|década de {{{1|1990}}}]]</span></includeonly><noinclude>\nPadroniza ligações cronológicas de décadas históricas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nPopularizou-se na {{Década|1980}}.\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-populacao",
    "name": "População",
    "description": "Formata número populacional com ano censitário e fonte institucional opcional",
    "content": "<includeonly><span class=\"text-xs\">{{{1|0}}} habitantes{{#if:{{{2|}}}| <span class=\"text-gray-500\">({{#if:{{{3|}}}|{{{3}}}/|}}{{{2}}})</span>|}}</span></includeonly><noinclude>\nFormata populações em artigos e infoboxes geográficos.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{População|11 451 245|2022|IBGE}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "2",
      "3"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-area-km2",
    "name": "Área km2",
    "description": "Formata valores de área territorial em quilômetros quadrados (km²) com separação limpa",
    "content": "<includeonly><span class=\"text-xs whitespace-nowrap\">{{{1|0}}} km²</span></includeonly><noinclude>\nFormata superfícies territoriais no padrão métrico lusófono.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nÁrea total: {{Área_km2|1 521,11}}.\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-velocidade",
    "name": "Velocidade",
    "description": "Formata medidas de velocidade sem quebra de linha (km/h, m/s, nós)",
    "content": "<includeonly><span class=\"text-xs whitespace-nowrap font-medium\">{{{1|0}}} {{{2|km/h}}}</span></includeonly><noinclude>\nPredefinição utilitária para velocidades máximas e operacionais em artigos técnicos.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nVelocidade máxima operacional: {{Velocidade|320|km/h}}.\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-podio",
    "name": "Pódio",
    "description": "Exibe medalha/posição de pódio (1º Ouro, 2º Prata, 3º Bronze) para rankings e competições",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-semibold {{#ifeq:{{{1|1}}}|1|bg-amber-100 text-amber-900 dark:bg-amber-950/50 dark:text-amber-200|{{#ifeq:{{{1|1}}}|2|bg-slate-200 text-slate-900 dark:bg-slate-800 dark:text-slate-200|bg-orange-100 text-orange-900 dark:bg-orange-950/50 dark:text-orange-200}}}}\">{{#ifeq:{{{1|1}}}|1|🥇 1º lugar|{{#ifeq:{{{1|1}}}|2|🥈 2º lugar|{{#ifeq:{{{1|1}}}|3|🥉 3º lugar|🏅 {{{1}}}º lugar}}}}}</span></includeonly><noinclude>\nFormata posições de pódio em tabelas esportivas e premiações.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Pódio|1}} · {{Pódio|2}} · {{Pódio|3}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-golo-contra",
    "name": "Golo contra",
    "description": "Ícone esportivo indicando gol contra em súmulas e estatísticas de partidas de futebol",
    "content": "<includeonly><span class=\"inline-flex items-center gap-1 text-xs font-mono text-rose-700 dark:text-rose-400\" title=\"Gol contra\">⚽ (g.c.){{#if:{{{1|}}}| {{{1}}}'|}}</span></includeonly><noinclude>\nComplementa `{{Gol}}` e `{{Pênalti}}` em artigos de partidas esportivas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\nJogador X {{Golo_contra|58}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-treinador-futebol",
    "name": "Treinador futebol",
    "description": "Linha padronizada exibindo o técnico/treinador principal abaixo de escalações esportivas",
    "content": "<includeonly><div class=\"my-1 text-xs text-gray-800 dark:text-gray-200\"><span class=\"font-semibold\">📋 Técnico(a):</span> {{{1|Nome do Treinador}}}{{#if:{{{2|}}}| <span class=\"text-gray-500\">({{{2}}})</span>|}}</div></includeonly><noinclude>\nPredefinição complementar para escalações táticas e fichas de partidas.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Treinador_futebol|Nome Exemplo|Brasil}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de formatação]]\n</noinclude>",
    "parameters": [
      "1",
      "2"
    ],
    "category": "Formatação",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-resumo-de-edicao",
    "name": "Resumo de edição",
    "description": "Lembrete amigável na página de discussão incentivando o colaborador a preencher o sumário de edição",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border-l-4 border-sky-500 bg-sky-50 dark:bg-sky-950/35 text-xs text-sky-950 dark:text-sky-200\"><div class=\"font-bold\">✍️ Dica: Utilize sempre o Sumário de Edição</div><div>Ao publicar alterações em artigos, preencha brevemente o campo '''Resumo da edição''' explicando o que foi alterado ou corrigido. Isso ajuda os demais editores e revisores a acompanhar o histórico com facilidade!</div></div></includeonly><noinclude>\nEquivalente à `{{Sumário}}` / `{{Uw-editsummary}}` da Wikipédia.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Resumo_de_edição}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-guerra-de-edicoes-aviso",
    "name": "Guerra de edições aviso",
    "description": "Aviso formal sobre a regra das três reversões (R3R) em disputas editoriais em páginas de discussão",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border-l-4 border-orange-600 bg-orange-50 dark:bg-orange-950/35 text-xs text-orange-950 dark:text-orange-200\"><div class=\"font-bold\">⚔️ Aviso: Regra das Três Reversões (R3R)</div><div>Evite reverter edições repetidamente{{#if:{{{página|}}}| em [[{{{página}}}]]| nesta página}}. Guerras de edições são proibidas e podem levar à proteção do artigo e ao bloqueio das contas envolvidas. Busque consenso na página de discussão.</div></div></includeonly><noinclude>\nEquivalente à `{{R3R}}` / `{{Aviso-GE}}` usada na prevenção de guerras de edições.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Guerra_de_edições_aviso|página=Artigo_Exemplo}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "página"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-consenso-obtido",
    "name": "Consenso obtido",
    "description": "Selo formal destacando que um debate editorial alcançou consenso comunitário claro",
    "content": "<includeonly><div class=\"my-2 p-2.5 rounded border-l-4 border-emerald-600 bg-emerald-50 dark:bg-emerald-950/35 text-xs text-emerald-950 dark:text-emerald-200\"><div class=\"font-bold\">🤝 Consenso Comunitário Alcançado</div><div>{{{1|Os participantes da discussão chegaram a um acordo editorial sobre a proposta apresentada.}}}</div></div></includeonly><noinclude>\nEquivalente ao selo de fechamento consensual de propostas editoriais.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Consenso_obtido|Aprovada a fusão das duas seções introdutórias.}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de comunidade]]\n</noinclude>",
    "parameters": [
      "1"
    ],
    "category": "Comunidade",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-aviso-de-vandalismo-4im",
    "name": "Aviso de vandalismo 4im",
    "description": "Aviso final imediato sem gradação prévia por vandalismo severo ou ataque grave (nível 4im)",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border-l-4 border-red-700 bg-red-50 dark:bg-red-950/45 text-xs text-red-950 dark:text-red-200\"><div class=\"font-bold\">🚨 Única advertência: Vandalismo grave</div><div>Este é o '''único aviso''' antes de bloqueio imediato devido à gravidade da alteração realizada{{#if:{{{página|}}}| em [[{{{página}}}]]|}}. Qualquer nova edição destrutiva resultará em bloqueio direto pela administração.</div></div></includeonly><noinclude>\nEquivalente à `{{Uw-vandalism4im}}` da Wikipédia para vandalismo severo.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Aviso_de_vandalismo_4im|página=Página_principal}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "página"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-bloqueio-parcial",
    "name": "Bloqueio parcial",
    "description": "Notificação administrativa de bloqueio parcial restringindo edição apenas em páginas ou espaços específicos",
    "content": "<includeonly><div class=\"my-2.5 p-3 rounded border-l-4 border-amber-700 bg-amber-50 dark:bg-amber-950/35 text-xs text-amber-950 dark:text-amber-200\"><div class=\"font-bold\">🚧 Bloqueio parcial aplicado</div><div>Esta conta foi impedida de editar especificamente {{{escopo|determinadas páginas ou espaços nominais}}} pelo prazo de '''{{{prazo|14 dias}}}'''{{#if:{{{administrador|}}}| (por '''{{{administrador}}}''')|}}.{{#if:{{{motivo|}}}| Motivo: {{{motivo}}}.|}} O restante da enciclopédia permanece acessível para edições construtivas.</div></div></includeonly><noinclude>\nEquivalente à `{{Bloqueio parcial}}` / `{{Partial block}}` do MediaWiki.\n\n== Uso ==\n<syntaxhighlight lang=\"text\">\n{{Bloqueio_parcial|escopo=artigos sobre transportes|prazo=30 dias|administrador=AdminSP|motivo=Guerra de edições recorrente no tema}}\n</syntaxhighlight>\n\n[[Categoria:Predefinições do WikiWazzimaGiygg]]\n[[Categoria:Predefinições de administração e burocratas]]\n</noinclude>",
    "parameters": [
      "escopo",
      "prazo",
      "administrador",
      "motivo"
    ],
    "category": "Administração",
    "authorName": "Wiki-WazzimaGiygg-World",
    "createdAt": "2026-11-27T00:00:00.000Z",
    "updatedAt": "2026-11-27T00:00:00.000Z"
  },
  {
    "id": "seed-repo-cartaomodulo",
    "name": "CartaoModulo",
    "description": "Pré-definição reutilizável de exemplo para exibir cartões de módulos técnicos com versão, estado e descrição dinâmica.",
    "content": "<includeonly>{{Infocaixa\n| título = {{{título|Módulo do Sistema}}}\n| rótulo1 = Versão\n| dados1 = v{{{versao|1.0.0}}}\n| rótulo2 = Estado\n| dados2 = {{{estado|Ativo}}}\n| rótulo3 = Responsável\n| dados3 = {{{autor|Comunidade {{SITENAME}}}}}\n| rótulo4 = Descrição\n| dados4 = {{{1|Nenhuma descrição informada.}}}\n}}</includeonly><noinclude>\n== Documentação da Predefinição ==\nEsta pré-definição exibe um cartão informativo padronizado para documentar módulos e componentes técnicos usando parâmetros dinâmicos.\n\n=== Sintaxe de Uso ===\n<syntaxhighlight lang=\"wikitext\">\n{{CartaoModulo\n| título = Nome do Módulo\n| versao = 2.4\n| estado = Estável\n| autor = Equipe Núcleo\n| Descrição resumida passada como primeiro parâmetro posicional.\n}}\n</syntaxhighlight>\n\n=== Veja na prática ===\n* [[Exemplo_de_Predefinicoes|Exemplo de Predefinições]]\n\n[[Categoria:Predefinições]]\n</noinclude>",
    "parameters": [
      "título",
      "versao",
      "estado",
      "autor",
      "1"
    ],
    "category": "Geral",
    "authorName": "NotMediaWiki-Beta-",
    "createdAt": "2026-11-22T08:00:00Z",
    "updatedAt": "2026-11-22T08:00:00Z"
  }
];
