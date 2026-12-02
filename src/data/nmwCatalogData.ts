export interface NmwTemplateCatalogItem {
  id: string;
  name: string;
  aliases: string[];
  category: 'avisos' | 'navegacao' | 'infocaixa' | 'editorial' | 'dados' | 'administracao' | 'wikidot';
  kind: 'block' | 'inline';
  syntaxStyle: 'mediawiki' | 'wikidot';
  snippetPattern?: string;
  description: string;
  params: Array<{ name: string; description: string; required?: boolean; example?: string }>;
}

export const NMW_BUILTIN_CATALOG: NmwTemplateCatalogItem[] = [
  {
    "id": "tpl-aviso",
    "name": "Aviso",
    "aliases": [
      "Ambox",
      "Caixa de aviso",
      "Alerta"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Caixa de mensagem padrão do MediaWiki (Ambox) para alertas editoriais, avisos de manutenção, notas ou avisos críticos.",
    "params": [
      {
        "name": "tipo",
        "description": "Define o estilo visual: info, aviso, erro, sucesso ou manutencao.",
        "example": "info"
      },
      {
        "name": "título",
        "description": "Cabeçalho resumido da caixa de aviso.",
        "required": true,
        "example": "Aviso editorial"
      },
      {
        "name": "texto",
        "description": "Texto explicativo (aceita links internos [[Artigo]] e negrito).",
        "required": true,
        "example": "Este artigo encontra-se em processo de revisão pela comunidade."
      }
    ]
  },
  {
    "id": "tpl-esboco",
    "name": "Esboço",
    "aliases": [
      "Stub",
      "Mínimo"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Indica que o verbete ainda é um esboço introdutório e convida editores a expandi-lo.",
    "params": [
      {
        "name": "1",
        "description": "Assunto principal do esboço (parâmetro posicional 1).",
        "example": "Conhecimento livre"
      }
    ]
  },
  {
    "id": "tpl-sem-fontes",
    "name": "Sem fontes",
    "aliases": [
      "Sem referências",
      "Falta de fontes",
      "Unreferenced"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Aviso de topo indicando que o artigo não cita fontes confiáveis ou verificáveis.",
    "params": [
      {
        "name": "data",
        "description": "Mês e ano em que a falta de fontes foi sinalizada.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-em-construcao",
    "name": "Em construção",
    "aliases": [
      "Em edição",
      "WIP",
      "Under construction"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Sinaliza que uma página está em desenvolvimento ativo para evitar conflitos de edição.",
    "params": [
      {
        "name": "usuário",
        "description": "Nome do usuário que está conduzindo a expansão.",
        "example": ""
      },
      {
        "name": "nota",
        "description": "Detalhes sobre o trabalho em andamento.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-desambiguacao",
    "name": "Desambiguação",
    "aliases": [
      "Disambig",
      "Desambig"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Banner oficial para páginas de desambiguação que listam múltiplos significados de um termo.",
    "params": [
      {
        "name": "termo",
        "description": "Nome do termo listado nesta página.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-spoiler",
    "name": "Spoiler",
    "aliases": [
      "Revelação"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Avisa o leitor que a seção seguinte contém revelações sobre o enredo de uma obra.",
    "params": [
      {
        "name": "obra",
        "description": "Nome do livro, filme ou projeto citado.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-em-traducao",
    "name": "Em tradução",
    "aliases": [
      "Tradução",
      "Translating"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Indica que o verbete está sendo traduzido a partir de outro idioma ou projeto irmão.",
    "params": [
      {
        "name": "idioma",
        "description": "Idioma do artigo original.",
        "example": "inglês"
      },
      {
        "name": "artigo",
        "description": "Título do verbete de origem.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-evento-atual",
    "name": "Evento atual",
    "aliases": [
      "Current",
      "Notícia recente"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Alerta que o artigo documenta um acontecimento em andamento e suas informações podem mudar rapidamente.",
    "params": [
      {
        "name": "assunto",
        "description": "Evento ou processo atualmente em curso.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Mês/ano de referência do evento.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-parcial",
    "name": "Parcial",
    "aliases": [
      "NPOV",
      "Parcialidade",
      "POV"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Sinaliza disputa sobre neutralidade editorial e convida editores a equilibrar pontos de vista com fontes.",
    "params": [
      {
        "name": "motivo",
        "description": "Aspecto que necessita de maior imparcialidade.",
        "example": "A redação atual pode beneficiar-se de fontes adicionais para assegurar ponto de vista neutro."
      },
      {
        "name": "data",
        "description": "Data da marcação editorial.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-revisao",
    "name": "Revisão",
    "aliases": [
      "Reciclagem",
      "Cleanup"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Indica que o texto requer revisão ortográfica, formatação wiki ou organização de seções.",
    "params": [
      {
        "name": "motivo",
        "description": "O que precisa ser ajustado no verbete.",
        "example": "Formatar ligações internas, ortografia e estrutura das seções."
      },
      {
        "name": "data",
        "description": "Mês/ano da marcação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-artigo-principal",
    "name": "Artigo principal",
    "aliases": [
      "AP",
      "Main"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Nota remissiva (hatnote) no início de seções apontando para o artigo completo sobre o subtema.",
    "params": [
      {
        "name": "1",
        "description": "Nome exato da página de destino.",
        "required": true,
        "example": "MediaWiki"
      },
      {
        "name": "2",
        "description": "Segundo verbete relacionado.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-veja-tambem",
    "name": "Veja também",
    "aliases": [
      "Ver também",
      "See also"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Nota remissiva (hatnote) indicando artigos complementares recomendados para leitura.",
    "params": [
      {
        "name": "1",
        "description": "Primeiro artigo sugerido.",
        "required": true,
        "example": "MediaWiki"
      },
      {
        "name": "2",
        "description": "Segundo artigo sugerido.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-navbox",
    "name": "Navbox",
    "aliases": [
      "Navegação",
      "Caixa de navegação"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Caixa de navegação horizontal colocada no rodapé de artigos para conectar páginas da mesma série.",
    "params": [
      {
        "name": "título",
        "description": "Cabeçalho exibido no topo da caixa de navegação.",
        "required": true,
        "example": "Navegação Temática"
      },
      {
        "name": "grupo1",
        "description": "Rótulo da primeira linha de links.",
        "example": "Conceitos Principais"
      },
      {
        "name": "lista1",
        "description": "Links separados por ponto médio (·).",
        "example": "[[MediaWiki]] · [[Talk:MediaWiki]]"
      },
      {
        "name": "grupo2",
        "description": "Rótulo da segunda linha.",
        "example": ""
      },
      {
        "name": "lista2",
        "description": "Links da segunda linha.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-sem-saida",
    "name": "Sem saída",
    "aliases": [
      "Deadend"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Alerta que o artigo possui poucas ou nenhuma ligação interna ([[wikilink]]) para outros verbetes.",
    "params": [
      {
        "name": "data",
        "description": "Mês ou ano da sinalização.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-tl",
    "name": "Predefinição",
    "aliases": [
      "Tl",
      "Predef",
      "Template link"
    ],
    "category": "navegacao",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Exibe uma chamada de pré-definição clicável em fonte monoespaçada, ideal para documentação técnica.",
    "params": [
      {
        "name": "1",
        "description": "Nome da página em Predefinição: a ser vinculada.",
        "required": true,
        "example": "Aviso"
      },
      {
        "name": "2",
        "description": "Exemplo de parâmetro exibido junto ao link.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa",
    "name": "Infocaixa",
    "aliases": [
      "Infobox genérica",
      "Ficha técnica"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Infocaixa lateral genérica do MediaWiki com título, imagem, legenda e até 12 pares dinâmicos de rótulo/dados.",
    "params": [
      {
        "name": "título",
        "description": "Nome principal no topo do painel lateral.",
        "required": true,
        "example": "Ficha Técnica"
      },
      {
        "name": "subtítulo",
        "description": "Classificação breve abaixo do título.",
        "example": ""
      },
      {
        "name": "imagem",
        "description": "Endereço HTTPS ou /assets/... para ilustração.",
        "example": ""
      },
      {
        "name": "legenda",
        "description": "Texto descritivo abaixo da imagem.",
        "example": ""
      },
      {
        "name": "rótulo1",
        "description": "Nome do primeiro campo.",
        "example": "Autor"
      },
      {
        "name": "dados1",
        "description": "Valor do primeiro campo.",
        "example": "Equipe Editorial"
      },
      {
        "name": "rótulo2",
        "description": "Nome do segundo campo.",
        "example": "Ano"
      },
      {
        "name": "dados2",
        "description": "Valor do segundo campo.",
        "example": "2026"
      },
      {
        "name": "rótulo3",
        "description": "Nome do terceiro campo.",
        "example": ""
      },
      {
        "name": "dados3",
        "description": "Valor do terceiro campo.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-pessoa",
    "name": "Infocaixa pessoa",
    "aliases": [
      "Infobox pessoa",
      "Infobox biografia"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Infocaixa biográfica para pesquisadores, engenheiros, autores e personalidades históricas.",
    "params": [
      {
        "name": "nome",
        "description": "Nome exibido no cabeçalho da biografia.",
        "required": true,
        "example": "Personalidade"
      },
      {
        "name": "subtítulo",
        "description": "Título ou função curta.",
        "example": ""
      },
      {
        "name": "nascimento",
        "description": "Data de nascimento.",
        "example": ""
      },
      {
        "name": "local",
        "description": "Cidade e país.",
        "example": ""
      },
      {
        "name": "ocupação",
        "description": "Área de atuação principal.",
        "example": "Pesquisador(a)"
      },
      {
        "name": "nacionalidade",
        "description": "País de nacionalidade.",
        "example": ""
      },
      {
        "name": "obras",
        "description": "Obras, projetos ou criações notáveis.",
        "example": ""
      },
      {
        "name": "website",
        "description": "URL institucional ou página pessoal.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-organizacao",
    "name": "Infocaixa organização",
    "aliases": [
      "Infobox organização",
      "Infobox empresa"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Infocaixa lateral para instituições, projetos coletivos, fundações e empresas de tecnologia.",
    "params": [
      {
        "name": "nome",
        "description": "Título oficial da instituição ou projeto.",
        "required": true,
        "example": "Organização"
      },
      {
        "name": "tipo",
        "description": "Natureza jurídica ou coletiva.",
        "example": "Projeto colaborativo"
      },
      {
        "name": "fundação",
        "description": "Data ou ano de fundação.",
        "example": "2026"
      },
      {
        "name": "sede",
        "description": "Localidade principal.",
        "example": ""
      },
      {
        "name": "fundadores",
        "description": "Criadores ou mantenedores iniciais.",
        "example": ""
      },
      {
        "name": "área",
        "description": "Domínio de atividade.",
        "example": ""
      },
      {
        "name": "website",
        "description": "URL do portal oficial.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-carece-de-fontes",
    "name": "Carece de fontes",
    "aliases": [
      "Citation needed",
      "CN",
      "Sem fonte"
    ],
    "category": "editorial",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Marcação em linha sobrescrita [carece de fontes] usada após afirmações sem referência bibliográfica.",
    "params": [
      {
        "name": "data",
        "description": "Mês/ano em que a citação foi solicitada.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-ligacao-inativa",
    "name": "Ligação inativa",
    "aliases": [
      "Link quebrado",
      "Dead link"
    ],
    "category": "editorial",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Marcação em linha [ligação inativa] para links externos que ficaram indisponíveis.",
    "params": [
      {
        "name": "data",
        "description": "Quando o link foi testado pela última vez.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-citacao",
    "name": "Citação",
    "aliases": [
      "Quote",
      "Cquote"
    ],
    "category": "editorial",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Bloco tipográfico de citação destacada com atribuição opcional de autor e fonte.",
    "params": [
      {
        "name": "texto",
        "description": "Trecho literal da citação.",
        "required": true,
        "example": "O conhecimento compartilhado fortalece toda a comunidade técnica."
      },
      {
        "name": "autor",
        "description": "Nome do autor da frase ou obra.",
        "example": ""
      },
      {
        "name": "fonte",
        "description": "Publicação, documento ou ano de origem.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-nota",
    "name": "Nota",
    "aliases": [
      "Note",
      "Callout",
      "Observação"
    ],
    "category": "editorial",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Quadro editorial destacado para observações técnicas, dicas de uso ou ressalvas importantes.",
    "params": [
      {
        "name": "tipo",
        "description": "info, dica ou alerta.",
        "example": "info"
      },
      {
        "name": "título",
        "description": "Rótulo curto no topo do quadro.",
        "example": "Nota"
      },
      {
        "name": "texto",
        "description": "Texto da observação.",
        "required": true,
        "example": "Consulte a documentação oficial para detalhes de compatibilidade."
      }
    ]
  },
  {
    "id": "tpl-destaque",
    "name": "Destaque",
    "aliases": [
      "Artigo destacado",
      "Featured article"
    ],
    "category": "editorial",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Selo de reconhecimento editorial para artigos revisados e considerados exemplares na enciclopédia.",
    "params": [
      {
        "name": "data",
        "description": "Data ou ano do reconhecimento.",
        "example": "2026"
      },
      {
        "name": "texto",
        "description": "Observação sobre a qualidade editorial.",
        "example": "Este verbete atingiu o padrão de excelência editorial da comunidade."
      }
    ]
  },
  {
    "id": "tpl-esclarecer",
    "name": "Esclarecimento necessário",
    "aliases": [
      "Clarify",
      "Esclarecer"
    ],
    "category": "editorial",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Marcação inline [esclarecimento necessário] para trechos ambíguos ou termos técnicos sem definição.",
    "params": [
      {
        "name": "razão",
        "description": "O que precisa ficar mais claro no texto.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da observação.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-tecla",
    "name": "Tecla",
    "aliases": [
      "Kbd",
      "Teclado"
    ],
    "category": "editorial",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Formata combinações de teclas e atalhos de teclado (ex.: Ctrl + S) com aparência de tecla física.",
    "params": [
      {
        "name": "1",
        "description": "Nome da tecla principal.",
        "required": true,
        "example": "Ctrl"
      },
      {
        "name": "2",
        "description": "Segunda tecla do atalho.",
        "example": "S"
      },
      {
        "name": "3",
        "description": "Terceira tecla do atalho.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-citar-web",
    "name": "Citar web",
    "aliases": [
      "Cite web",
      "Referência web"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Formata uma referência bibliográfica web estruturada com título, link externo, autor, editora e data.",
    "params": [
      {
        "name": "título",
        "description": "Título do documento ou matéria citada.",
        "required": true,
        "example": "Documentação Oficial"
      },
      {
        "name": "url",
        "description": "Endereço web completo (https://...).",
        "required": true,
        "example": "https://www.mediawiki.org/wiki/Help:Templates"
      },
      {
        "name": "autor",
        "description": "Autor ou organização responsável.",
        "example": ""
      },
      {
        "name": "publicado",
        "description": "Site, periódico ou instituição.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Ano ou data completa.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-colunas",
    "name": "Colunas",
    "aliases": [
      "Lista de colunas",
      "Div col"
    ],
    "category": "dados",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Organiza listas longas de tópicos, conceitos ou referências em múltiplas colunas responsivas.",
    "params": [
      {
        "name": "colunas",
        "description": "Quantidade de colunas (2 ou 3).",
        "example": "2"
      },
      {
        "name": "1",
        "description": "Texto ou lista de itens separados por ponto médio ou quebra de linha.",
        "required": true,
        "example": "[[MediaWiki]] · [[Parsoid]] · [[Predefinições]] · [[Wikitext]]"
      }
    ]
  },
  {
    "id": "tpl-reflist",
    "name": "Reflist",
    "aliases": [
      "Referências",
      "Listaref"
    ],
    "category": "dados",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Marca a seção de notas de rodapé; o motor Parsoid sincroniza automaticamente todas as tags <ref> do artigo.",
    "params": []
  },
  {
    "id": "tpl-mais-fontes",
    "name": "Mais fontes",
    "aliases": [
      "Sem notas",
      "Faltam fontes",
      "More citations needed",
      "Refimprove"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Indica que o verbete já possui algumas referências, mas necessita de mais fontes fiáveis e independentes.",
    "params": [
      {
        "name": "data",
        "description": "Mês e ano da solicitação de fontes.",
        "example": "2026"
      },
      {
        "name": "assunto",
        "description": "Parte específica que carece de referências.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-wikificacao",
    "name": "Wikificação",
    "aliases": [
      "Wikificar",
      "Formatar",
      "Wikify"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Sinaliza que o texto precisa de formatação padrão wiki (seções, ligações internas, infocaixa e referências).",
    "params": [
      {
        "name": "data",
        "description": "Mês/ano da sinalização.",
        "example": "2026"
      },
      {
        "name": "motivo",
        "description": "Sugestões de formatação wiki.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-fusao",
    "name": "Fusão",
    "aliases": [
      "Fundir",
      "Fundir com",
      "Merge"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Propõe a fusão do conteúdo desta página com outro artigo correlato para evitar duplicidade.",
    "params": [
      {
        "name": "1",
        "description": "Título do verbete com o qual este conteúdo deve ser fundido.",
        "required": true,
        "example": "Artigo Correlato"
      },
      {
        "name": "data",
        "description": "Mês/ano da sugestão.",
        "example": "2026"
      },
      {
        "name": "motivo",
        "description": "Motivo editorial para a unificação.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-atualizar",
    "name": "Atualizar",
    "aliases": [
      "Desatualizado",
      "Update",
      "Out of date"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Alerta que o artigo contém informações defasadas e precisa ser atualizado com acontecimentos recentes.",
    "params": [
      {
        "name": "data",
        "description": "Mês/ano em que a necessidade foi apontada.",
        "example": "2026"
      },
      {
        "name": "parte",
        "description": "Seção ou dado que exige atualização.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-publicidade",
    "name": "Publicidade",
    "aliases": [
      "Propaganda",
      "Advert",
      "Tom promocional"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Sinaliza que o verbete foi redigido com tom promocional ou panfletário e deve ser reescrito de forma enciclopédica.",
    "params": [
      {
        "name": "data",
        "description": "Mês/ano da revisão.",
        "example": "2026"
      },
      {
        "name": "motivo",
        "description": "Trechos ou motivos da marcação.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-controverso",
    "name": "Controverso",
    "aliases": [
      "Polêmico",
      "Disputado",
      "Disputed"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Alerta que a exatidão factual ou consenso editorial do artigo está em disputa na página de discussão.",
    "params": [
      {
        "name": "motivo",
        "description": "Ponto controverso a ser debatido.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Mês/ano da marcação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-protegido",
    "name": "Protegido",
    "aliases": [
      "Pp",
      "Semiprotegido",
      "Protected"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Exibe um aviso de proteção administrativa contra edições não autorizadas ou vandalismo recorrente.",
    "params": [
      {
        "name": "nível",
        "description": "semiproteção, proteção total ou movimentação.",
        "example": "semiproteção"
      },
      {
        "name": "motivo",
        "description": "Razão administrativa da proteção.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-redireciona",
    "name": "Redireciona",
    "aliases": [
      "Redirect",
      "Redir"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Nota remissiva no topo indicando que outro termo redireciona para este verbete e apontando para a desambiguação.",
    "params": [
      {
        "name": "1",
        "description": "Nome da página que redireciona para cá.",
        "required": true,
        "example": "Termo"
      },
      {
        "name": "2",
        "description": "Página alternativa sugerida ao leitor.",
        "example": "Página de desambiguação"
      }
    ]
  },
  {
    "id": "tpl-sobre",
    "name": "Sobre",
    "aliases": [
      "Ver desambiguação",
      "About",
      "Outros usos"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Nota remissiva clássica da Wikipédia: \"Este artigo é sobre X. Para outros significados, veja Y.\"",
    "params": [
      {
        "name": "1",
        "description": "O que este verbete aborda.",
        "required": true,
        "example": "este tema principal"
      },
      {
        "name": "2",
        "description": "Descrição breve do outro significado.",
        "example": "outros significados"
      },
      {
        "name": "3",
        "description": "Título da página de destino.",
        "example": "Desambiguação"
      }
    ]
  },
  {
    "id": "tpl-distinguir",
    "name": "Distinguir",
    "aliases": [
      "Não confundir",
      "Distinguish"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Nota remissiva para evitar confusão com termos parecidos ou homônimos.",
    "params": [
      {
        "name": "1",
        "description": "Título da página com nome semelhante.",
        "required": true,
        "example": "Artigo Semelhante"
      },
      {
        "name": "2",
        "description": "Segundo verbete para diferenciação.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-portal",
    "name": "Portal",
    "aliases": [
      "Portais",
      "Portal3"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Caixa temática no rodapé ligando o artigo aos Portais enciclopédicos correspondentes.",
    "params": [
      {
        "name": "1",
        "description": "Nome do portal principal.",
        "required": true,
        "example": "Tecnologia"
      },
      {
        "name": "2",
        "description": "Segundo portal relacionado.",
        "example": ""
      },
      {
        "name": "3",
        "description": "Terceiro portal relacionado.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-correlatos",
    "name": "Correlatos",
    "aliases": [
      "Projetos irmãos",
      "Wikimedia",
      "Sister project links"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Quadro de ligações externas para projetos irmãos (Commons, Wikcionário, Wikiquote, Wikisource).",
    "params": [
      {
        "name": "commons",
        "description": "Categoria ou página no Commons.",
        "example": ""
      },
      {
        "name": "wikiquote",
        "description": "Página de citações no Wikiquote.",
        "example": ""
      },
      {
        "name": "wikcionario",
        "description": "Verbete lexical no Wikcionário.",
        "example": ""
      },
      {
        "name": "wikisource",
        "description": "Obra ou documento no Wikisource.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-controle-autoridade",
    "name": "Controle de autoridade",
    "aliases": [
      "Authority control",
      "Autoridade"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Barra de rodapé padrão da Wikipédia para identificadores bibliográficos e catálogos globais (VIAF, ISNI, ORCiD, LCCN, GND, Wikidata).",
    "params": [
      {
        "name": "VIAF",
        "description": "Virtual International Authority File.",
        "example": ""
      },
      {
        "name": "ISNI",
        "description": "International Standard Name Identifier.",
        "example": ""
      },
      {
        "name": "ORCID",
        "description": "Open Researcher and Contributor ID.",
        "example": ""
      },
      {
        "name": "LCCN",
        "description": "Library of Congress Control Number.",
        "example": ""
      },
      {
        "name": "GND",
        "description": "Gemeinsame Normdatei (DNB).",
        "example": ""
      },
      {
        "name": "Wikidata",
        "description": "Identificador de item no Wikidata.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-pais",
    "name": "Infocaixa país",
    "aliases": [
      "Info/País",
      "Info/Pais",
      "Infocaixa pais"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Infocaixa geográfica e política para países e territórios soberanos.",
    "params": [
      {
        "name": "nome",
        "description": "Nome oficial ou comum.",
        "required": true,
        "example": "País"
      },
      {
        "name": "imagem",
        "description": "URL da imagem.",
        "example": ""
      },
      {
        "name": "capital",
        "description": "Cidade capital.",
        "example": ""
      },
      {
        "name": "idioma",
        "description": "Línguas oficiais.",
        "example": ""
      },
      {
        "name": "governo",
        "description": "Sistema político.",
        "example": ""
      },
      {
        "name": "população",
        "description": "Estimativa populacional.",
        "example": ""
      },
      {
        "name": "área",
        "description": "Superfície territorial.",
        "example": ""
      },
      {
        "name": "moeda",
        "description": "Moeda corrente.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-municipio",
    "name": "Infocaixa município",
    "aliases": [
      "Info/Município",
      "Info/Municipio",
      "Infocaixa cidade",
      "Info/Cidade"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Infocaixa para municípios, cidades e subdivisões administrativas.",
    "params": [
      {
        "name": "nome",
        "description": "Nome oficial.",
        "required": true,
        "example": "Município"
      },
      {
        "name": "estado",
        "description": "Unidade federativa.",
        "example": ""
      },
      {
        "name": "país",
        "description": "País onde se localiza.",
        "example": "Brasil"
      },
      {
        "name": "fundação",
        "description": "Data de fundação ou emancipação.",
        "example": ""
      },
      {
        "name": "população",
        "description": "Habitantes segundo censo.",
        "example": ""
      },
      {
        "name": "área",
        "description": "Área total em km².",
        "example": ""
      },
      {
        "name": "fuso",
        "description": "UTC correspondente.",
        "example": ""
      },
      {
        "name": "website",
        "description": "URL oficial.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-filme",
    "name": "Infocaixa filme",
    "aliases": [
      "Info/Filme",
      "Infocaixa cinema"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Ficha técnica de filmes, documentários e longas-metragens.",
    "params": [
      {
        "name": "título",
        "description": "Título em português.",
        "required": true,
        "example": "Título do Filme"
      },
      {
        "name": "imagem",
        "description": "Imagem opcional.",
        "example": ""
      },
      {
        "name": "direção",
        "description": "Diretor(a) da obra.",
        "example": ""
      },
      {
        "name": "roteiro",
        "description": "Roteiristas.",
        "example": ""
      },
      {
        "name": "elenco",
        "description": "Atores e atrizes.",
        "example": ""
      },
      {
        "name": "gênero",
        "description": "Classificação cinematográfica.",
        "example": ""
      },
      {
        "name": "duração",
        "description": "Tempo de execução.",
        "example": ""
      },
      {
        "name": "ano",
        "description": "Ano de estreia.",
        "example": ""
      },
      {
        "name": "país",
        "description": "Países produtores.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-livro",
    "name": "Infocaixa livro",
    "aliases": [
      "Info/Livro",
      "Infocaixa obra"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Infocaixa bibliográfica para romances, ensaios, manuais técnicos e obras literárias.",
    "params": [
      {
        "name": "título",
        "description": "Nome da obra.",
        "required": true,
        "example": "Título do Livro"
      },
      {
        "name": "autor",
        "description": "Escritor responsável.",
        "example": ""
      },
      {
        "name": "gênero",
        "description": "Romance, ensaio, ficção científica etc.",
        "example": ""
      },
      {
        "name": "editora",
        "description": "Casa publicadora.",
        "example": ""
      },
      {
        "name": "ano",
        "description": "Ano da primeira edição.",
        "example": ""
      },
      {
        "name": "páginas",
        "description": "Número de páginas.",
        "example": ""
      },
      {
        "name": "isbn",
        "description": "Código ISBN.",
        "example": ""
      },
      {
        "name": "idioma",
        "description": "Língua em que foi escrito.",
        "example": "Português"
      }
    ]
  },
  {
    "id": "tpl-infocaixa-jogo",
    "name": "Infocaixa jogo",
    "aliases": [
      "Info/Jogo",
      "Infocaixa videojogo",
      "Info/Videojogo"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Infocaixa para jogos eletrônicos com desenvolvedora, publicadora, plataformas e gênero.",
    "params": [
      {
        "name": "título",
        "description": "Nome comercial do jogo.",
        "required": true,
        "example": "Título do Jogo"
      },
      {
        "name": "desenvolvedora",
        "description": "Estúdio criador.",
        "example": ""
      },
      {
        "name": "publicadora",
        "description": "Distribuidora.",
        "example": ""
      },
      {
        "name": "gênero",
        "description": "RPG, plataforma, estratégia, ação etc.",
        "example": ""
      },
      {
        "name": "plataformas",
        "description": "Consoles e sistemas suportados.",
        "example": ""
      },
      {
        "name": "lançamento",
        "description": "Data ou ano de lançamento.",
        "example": ""
      },
      {
        "name": "modos",
        "description": "Single-player, cooperativo, online.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-album",
    "name": "Infocaixa álbum",
    "aliases": [
      "Info/Álbum",
      "Info/Album",
      "Infocaixa disco"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Infocaixa discográfica para álbuns musicais, EPs e gravações ao vivo.",
    "params": [
      {
        "name": "nome",
        "description": "Título do disco.",
        "required": true,
        "example": "Nome do Álbum"
      },
      {
        "name": "artista",
        "description": "Intérprete principal.",
        "example": ""
      },
      {
        "name": "tipo",
        "description": "Álbum de estúdio, ao vivo, EP, coletânea.",
        "example": "Álbum de estúdio"
      },
      {
        "name": "lançamento",
        "description": "Data ou ano.",
        "example": ""
      },
      {
        "name": "gênero",
        "description": "Estilo predominante.",
        "example": ""
      },
      {
        "name": "duração",
        "description": "Minutos e segundos.",
        "example": ""
      },
      {
        "name": "gravadora",
        "description": "Selo fonográfico.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-taxonomia",
    "name": "Infocaixa taxonomia",
    "aliases": [
      "Info/Taxonomia",
      "Taxocaixa",
      "Taxobox"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Taxocaixa biológica padrão para classificação científica de espécies e táxons.",
    "params": [
      {
        "name": "nome",
        "description": "Nome exibido no topo da taxocaixa.",
        "required": true,
        "example": "Espécie"
      },
      {
        "name": "estado",
        "description": "LC, NT, VU, EN, CR etc.",
        "example": ""
      },
      {
        "name": "reino",
        "description": "Animalia, Plantae, Fungi etc.",
        "example": ""
      },
      {
        "name": "filo",
        "description": "Filo taxonômico.",
        "example": ""
      },
      {
        "name": "classe",
        "description": "Classe taxonômica.",
        "example": ""
      },
      {
        "name": "ordem",
        "description": "Ordem taxonômica.",
        "example": ""
      },
      {
        "name": "família",
        "description": "Família taxonômica.",
        "example": ""
      },
      {
        "name": "gênero",
        "description": "Gênero científico.",
        "example": ""
      },
      {
        "name": "espécie",
        "description": "Nome científico em itálico.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-quem",
    "name": "Quem?",
    "aliases": [
      "Quem",
      "Who"
    ],
    "category": "editorial",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Marcação inline [quem?] após termos vagos como \"alguns críticos afirmam\" para exigir atribuição específica.",
    "params": [
      {
        "name": "data",
        "description": "Mês/ano da marcação.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-quando",
    "name": "Quando?",
    "aliases": [
      "Quando",
      "When"
    ],
    "category": "editorial",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Marcação inline [quando?] para expressões temporais imprecisas como \"atualmente\" ou \"recentemente\".",
    "params": [
      {
        "name": "data",
        "description": "Mês/ano da solicitação.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-porque",
    "name": "Por quê?",
    "aliases": [
      "Por que",
      "Why"
    ],
    "category": "editorial",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Marcação inline [por quê?] solicitando explicação causal para uma decisão ou fenômeno descrito.",
    "params": [
      {
        "name": "razão",
        "description": "O que precisa de justificativa.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da marcação.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-caixa-dialogo",
    "name": "Caixa de diálogo",
    "aliases": [
      "Ocultar",
      "Collapse",
      "Cot"
    ],
    "category": "editorial",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Bloco retrátil (expansível ao clicar) muito usado para listas longas, transcrições ou anexos técnicos.",
    "params": [
      {
        "name": "título",
        "description": "Texto clicável exibido quando a caixa está recolhida.",
        "required": true,
        "example": "Conteúdo recolhido (clique para expandir)"
      },
      {
        "name": "1",
        "description": "Texto ou wikitexto exibido ao expandir.",
        "required": true,
        "example": "Conteúdo detalhado disponível ao expandir esta caixa."
      }
    ]
  },
  {
    "id": "tpl-sem-quebra",
    "name": "Sem quebra",
    "aliases": [
      "Nowrap",
      "Nobr"
    ],
    "category": "editorial",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Impede quebra de linha automática (white-space: nowrap) em datas, unidades ou nomes compostos curtos.",
    "params": [
      {
        "name": "1",
        "description": "Expressão curta que deve permanecer na mesma linha.",
        "required": true,
        "example": "100 km/h"
      }
    ]
  },
  {
    "id": "tpl-simbolo",
    "name": "Símbolo",
    "aliases": [
      "Done",
      "Feito",
      "Não feito",
      "Check",
      "Cross"
    ],
    "category": "editorial",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Selo inline de status para discussões e listas de verificação (feito, não feito, pendente, atenção).",
    "params": [
      {
        "name": "1",
        "description": "feito, nao, pendente ou atencao.",
        "required": true,
        "example": "feito"
      },
      {
        "name": "2",
        "description": "Texto curto exibido ao lado do ícone.",
        "example": "Feito"
      }
    ]
  },
  {
    "id": "tpl-citar-livro",
    "name": "Citar livro",
    "aliases": [
      "Cite book",
      "Referência livro"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Formata referência bibliográfica completa de livros e obras impressas com autor, título, editora, local, ano e ISBN.",
    "params": [
      {
        "name": "título",
        "description": "Título completo da obra.",
        "required": true,
        "example": "Obra de Referência"
      },
      {
        "name": "autor",
        "description": "Sobrenome, Nome.",
        "example": ""
      },
      {
        "name": "editora",
        "description": "Nome da editora.",
        "example": ""
      },
      {
        "name": "local",
        "description": "Cidade da edição.",
        "example": ""
      },
      {
        "name": "ano",
        "description": "Ano de publicação.",
        "example": "2026"
      },
      {
        "name": "páginas",
        "description": "Intervalo citado.",
        "example": ""
      },
      {
        "name": "isbn",
        "description": "Código ISBN-10 ou ISBN-13.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-citar-periodico",
    "name": "Citar periódico",
    "aliases": [
      "Citar jornal",
      "Cite journal",
      "Cite paper"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Formata referência de artigo publicado em revista científica ou periódico acadêmico com volume, número e DOI.",
    "params": [
      {
        "name": "título",
        "description": "Título do trabalho científico.",
        "required": true,
        "example": "Artigo Científico"
      },
      {
        "name": "jornal",
        "description": "Nome da revista acadêmica.",
        "required": true,
        "example": "Revista Científica"
      },
      {
        "name": "autor",
        "description": "Pesquisadores autores.",
        "example": ""
      },
      {
        "name": "volume",
        "description": "Número do volume.",
        "example": ""
      },
      {
        "name": "número",
        "description": "Edição do volume.",
        "example": ""
      },
      {
        "name": "páginas",
        "description": "Intervalo de páginas.",
        "example": ""
      },
      {
        "name": "ano",
        "description": "Ano de publicação.",
        "example": "2026"
      },
      {
        "name": "doi",
        "description": "Identificador Digital Object Identifier.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-citar-noticia",
    "name": "Citar notícia",
    "aliases": [
      "Cite news",
      "Referência notícia"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Formata referência jornalística com título da matéria, veículo de imprensa, data, autor e URL.",
    "params": [
      {
        "name": "título",
        "description": "Manchete da reportagem.",
        "required": true,
        "example": "Reportagem Jornalística"
      },
      {
        "name": "jornal",
        "description": "Nome do jornal ou portal de notícias.",
        "example": ""
      },
      {
        "name": "url",
        "description": "Link para a matéria.",
        "example": ""
      },
      {
        "name": "autor",
        "description": "Repórter ou agência.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da matéria.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-coord",
    "name": "Coord",
    "aliases": [
      "Coordenadas",
      "Geocoord"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Formata coordenadas geográficas (latitude e longitude) com link direto de visualização cartográfica.",
    "params": [
      {
        "name": "1",
        "description": "Valor decimal (ex.: -23.5505).",
        "required": true,
        "example": "-15.793889"
      },
      {
        "name": "2",
        "description": "Valor decimal (ex.: -46.6333).",
        "required": true,
        "example": "-47.882778"
      },
      {
        "name": "nome",
        "description": "Nome exibido na dica do link.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-converter",
    "name": "Converter",
    "aliases": [
      "Convert",
      "Conversão"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Converte automaticamente valores entre unidades métricas e imperiais (km/mi, m/ft, kg/lb, °C/°F, km²/mi², L/gal).",
    "params": [
      {
        "name": "1",
        "description": "Número a ser convertido.",
        "required": true,
        "example": "100"
      },
      {
        "name": "2",
        "description": "km, mi, m, ft, kg, lb, C, F, km2, mi2, L, gal.",
        "required": true,
        "example": "km"
      },
      {
        "name": "3",
        "description": "Unidade alvo (detectada automaticamente se omitida).",
        "example": "mi"
      }
    ]
  },
  {
    "id": "tpl-dni",
    "name": "Dni",
    "aliases": [
      "Data",
      "Idade",
      "Birth date and age"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Formata datas no padrão da Wikipédia em português e calcula automaticamente a idade ou tempo decorrido.",
    "params": [
      {
        "name": "1",
        "description": "Dia do mês (1–31).",
        "required": true,
        "example": "15"
      },
      {
        "name": "2",
        "description": "Número do mês (1–12).",
        "required": true,
        "example": "1"
      },
      {
        "name": "3",
        "description": "Ano com 4 dígitos.",
        "required": true,
        "example": "2001"
      }
    ]
  },
  {
    "id": "tpl-lang",
    "name": "Lang",
    "aliases": [
      "Língua",
      "Lingua",
      "Idioma",
      "Langx"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Marca semanticamente trechos em outro idioma com atributo HTML lang e tooltip identificador.",
    "params": [
      {
        "name": "1",
        "description": "en, es, fr, de, la, ja, pt etc.",
        "required": true,
        "example": "en"
      },
      {
        "name": "2",
        "description": "Termo ou expressão estrangeira.",
        "required": true,
        "example": "open knowledge"
      }
    ]
  },
  {
    "id": "tpl-site-oficial",
    "name": "Site oficial",
    "aliases": [
      "Oficial",
      "Official website",
      "Página oficial"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Exibe um link padronizado e seguro para o endereço eletrônico oficial do tema do artigo.",
    "params": [
      {
        "name": "1",
        "description": "Endereço web completo (https://...).",
        "required": true,
        "example": "https://www.mediawiki.org"
      },
      {
        "name": "nome",
        "description": "Rótulo amigável exibido.",
        "example": "Site oficial"
      }
    ]
  },
  {
    "id": "tpl-infocaixa-software",
    "name": "Infocaixa software",
    "aliases": [
      "Info/Software",
      "Ficha de software"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Infocaixa completa para programas, frameworks e sistemas digitais com desenvolvedor, versão, linguagem e licença.",
    "params": [
      {
        "name": "nome",
        "description": "Nome oficial do projeto.",
        "required": true,
        "example": "MediaWiki"
      },
      {
        "name": "desenvolvedor",
        "description": "Autor ou organização mantenedora.",
        "example": "Comunidade Open Source"
      },
      {
        "name": "versão",
        "description": "Último lançamento estável.",
        "example": "1.0"
      },
      {
        "name": "lançamento",
        "description": "Ano ou data da primeira versão.",
        "example": "2024"
      },
      {
        "name": "linguagem",
        "description": "Linguagens de programação principais.",
        "example": "TypeScript"
      },
      {
        "name": "sistema",
        "description": "Plataformas suportadas.",
        "example": "Multiplataforma"
      },
      {
        "name": "licença",
        "description": "Licença de distribuição.",
        "example": "MIT"
      },
      {
        "name": "website",
        "description": "URL oficial do software.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-artista-musical",
    "name": "Infocaixa artista musical",
    "aliases": [
      "Info/Artista musical",
      "Info/Música/artista",
      "Infocaixa banda"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Ficha enciclopédica para cantores, compositores e bandas com origem, gêneros, atividade e gravadoras.",
    "params": [
      {
        "name": "nome",
        "description": "Nome principal do artista ou grupo.",
        "required": true,
        "example": "Artista Musical"
      },
      {
        "name": "origem",
        "description": "Cidade/país de origem ou formação.",
        "example": "Brasil"
      },
      {
        "name": "gênero",
        "description": "Estilos predominantes.",
        "example": "MPB"
      },
      {
        "name": "período",
        "description": "Anos de carreira.",
        "example": "2000–presente"
      },
      {
        "name": "gravadora",
        "description": "Selos e gravadoras.",
        "example": ""
      },
      {
        "name": "integrantes",
        "description": "Membros atuais ou históricos.",
        "example": ""
      },
      {
        "name": "website",
        "description": "Página oficial.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-evento",
    "name": "Infocaixa evento",
    "aliases": [
      "Info/Evento",
      "Infocaixa conferência"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Quadro informativo para eventos históricos, congressos, feiras, campeonatos e simpósios.",
    "params": [
      {
        "name": "título",
        "description": "Título do acontecimento.",
        "required": true,
        "example": "Evento Enciclopédico"
      },
      {
        "name": "tipo",
        "description": "Conferência, festival, evento histórico.",
        "example": "Conferência"
      },
      {
        "name": "data",
        "description": "Quando ocorreu.",
        "example": "2026"
      },
      {
        "name": "local",
        "description": "Cidade, país ou plataforma.",
        "example": "Brasil"
      },
      {
        "name": "participantes",
        "description": "Entidades envolvidas.",
        "example": ""
      },
      {
        "name": "website",
        "description": "Endereço web.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-universidade",
    "name": "Infocaixa universidade",
    "aliases": [
      "Info/Universidade",
      "Info/Instituição de ensino"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Infocaixa institucional para universidades, faculdades e centros de pesquisa acadêmica.",
    "params": [
      {
        "name": "nome",
        "description": "Razão social ou nome completo.",
        "required": true,
        "example": "Universidade Federal"
      },
      {
        "name": "sigla",
        "description": "Acrônimo oficial.",
        "example": ""
      },
      {
        "name": "fundação",
        "description": "Ano de criação.",
        "example": "1934"
      },
      {
        "name": "tipo",
        "description": "Pública, Privada, Comunitária.",
        "example": "Pública"
      },
      {
        "name": "localização",
        "description": "Cidade e país do campus sede.",
        "example": "Brasil"
      },
      {
        "name": "reitor",
        "description": "Dirigente atual.",
        "example": ""
      },
      {
        "name": "estudantes",
        "description": "Total aproximado de matriculados.",
        "example": ""
      },
      {
        "name": "website",
        "description": "Portal acadêmico.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-empresa",
    "name": "Infocaixa empresa",
    "aliases": [
      "Info/Empresa"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Ficha corporativa padronizada para companhias, startups e grupos empresariais.",
    "params": [
      {
        "name": "nome",
        "description": "Nome comercial.",
        "required": true,
        "example": "Empresa S.A."
      },
      {
        "name": "tipo",
        "description": "Capital aberto, privada, estatal.",
        "example": "Privada"
      },
      {
        "name": "setor",
        "description": "Segmento econômico.",
        "example": "Tecnologia"
      },
      {
        "name": "fundação",
        "description": "Ano de fundação.",
        "example": "2020"
      },
      {
        "name": "sede",
        "description": "Cidade e país da matriz.",
        "example": "Brasil"
      },
      {
        "name": "fundadores",
        "description": "Nomes dos fundadores.",
        "example": ""
      },
      {
        "name": "website",
        "description": "Site corporativo.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-artigo-bom",
    "name": "Artigo bom",
    "aliases": [
      "Bom artigo",
      "Good article"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Selo editorial reconhecendo artigos bem referenciados, imparciais e bem escritos pela comunidade.",
    "params": [
      {
        "name": "data",
        "description": "Data em que recebeu o selo.",
        "example": "2026"
      },
      {
        "name": "texto",
        "description": "Nota editorial complementar.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-escopo-global",
    "name": "Escopo global",
    "aliases": [
      "Globalizar",
      "Globalize",
      "Visão mundial"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Alerta que o texto reflete apenas uma região ou país e precisa de perspectiva internacional.",
    "params": [
      {
        "name": "região",
        "description": "Recorte geográfico atual.",
        "example": "específica"
      },
      {
        "name": "data",
        "description": "Ano ou mês da marcação.",
        "example": "2026"
      },
      {
        "name": "motivo",
        "description": "O que deve ser globalizado.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-fonte-primaria",
    "name": "Fonte primária",
    "aliases": [
      "Fontes primárias",
      "Primary sources"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Indica dependência excessiva de fontes primárias e solicita fontes secundárias independentes.",
    "params": [
      {
        "name": "data",
        "description": "Mês/ano da marcação.",
        "example": "2026"
      },
      {
        "name": "assunto",
        "description": "Parte do artigo afetada.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-traduzido-de",
    "name": "Traduzido de",
    "aliases": [
      "Tradução de",
      "Translated page"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Atribui formalmente a origem de conteúdo traduzido de outra edição da Wikipédia ou projeto irmão.",
    "params": [
      {
        "name": "1",
        "description": "Código ISO do projeto de origem (en, es, fr...).",
        "required": true,
        "example": "en"
      },
      {
        "name": "2",
        "description": "Título exato na wiki de origem.",
        "required": true,
        "example": "Article"
      },
      {
        "name": "versao",
        "description": "Identificador ou ano da revisão.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-anexo",
    "name": "Anexo",
    "aliases": [
      "Ver anexo",
      "Appendix"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Nota remissiva indicando listas detalhadas, tabelas longas ou anexos complementares.",
    "params": [
      {
        "name": "1",
        "description": "Título do anexo relacionado.",
        "required": true,
        "example": "Anexo:Dados complementares"
      },
      {
        "name": "2",
        "description": "Outro anexo relacionado.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-cronologia",
    "name": "Cronologia",
    "aliases": [
      "Timeline",
      "Linha do tempo"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Exibe uma linha do tempo estruturada com marcos históricos e descrições breves.",
    "params": [
      {
        "name": "título",
        "description": "Cabeçalho da linha do tempo.",
        "required": true,
        "example": "Linha do Tempo"
      },
      {
        "name": "item1",
        "description": "Data e descrição.",
        "required": true,
        "example": "2001 — Início do projeto"
      },
      {
        "name": "item2",
        "description": "Data e descrição.",
        "example": "2010 — Consolidação"
      },
      {
        "name": "item3",
        "description": "Data e descrição.",
        "example": "2026 — Edição moderna"
      },
      {
        "name": "item4",
        "description": "Data e descrição.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-galeria",
    "name": "Galeria",
    "aliases": [
      "Gallery",
      "Galeria de imagens"
    ],
    "category": "editorial",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Organiza múltiplas imagens em grade responsiva com legendas descritivas.",
    "params": [
      {
        "name": "título",
        "description": "Legenda superior opcional.",
        "example": "Galeria de Imagens"
      },
      {
        "name": "img1",
        "description": "Endereço https:// da primeira imagem.",
        "required": true,
        "example": ""
      },
      {
        "name": "leg1",
        "description": "Descrição da primeira imagem.",
        "example": "Ilustração 1"
      },
      {
        "name": "img2",
        "description": "Endereço https:// da segunda imagem.",
        "example": ""
      },
      {
        "name": "leg2",
        "description": "Descrição da segunda imagem.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-imagem-dupla",
    "name": "Imagem dupla",
    "aliases": [
      "Multiple image",
      "Double image"
    ],
    "category": "editorial",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Compara duas imagens lado a lado dentro de uma moldura única com legendas.",
    "params": [
      {
        "name": "título",
        "description": "Cabeçalho da moldura.",
        "example": "Comparativo"
      },
      {
        "name": "img1",
        "description": "Link https:// da imagem esquerda.",
        "required": true,
        "example": ""
      },
      {
        "name": "leg1",
        "description": "Texto abaixo da imagem A.",
        "example": "Imagem A"
      },
      {
        "name": "img2",
        "description": "Link https:// da imagem direita.",
        "required": true,
        "example": ""
      },
      {
        "name": "leg2",
        "description": "Texto abaixo da imagem B.",
        "example": "Imagem B"
      }
    ]
  },
  {
    "id": "tpl-voto",
    "name": "Voto",
    "aliases": [
      "Apoio",
      "Contra",
      "Neutro"
    ],
    "category": "editorial",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Marcador padrão de consenso em páginas de discussão e votações comunitárias (Apoio, Contra, Neutro).",
    "params": [
      {
        "name": "1",
        "description": "apoio, contra, neutro ou comentario.",
        "required": true,
        "example": "apoio"
      },
      {
        "name": "2",
        "description": "Resumo curto da opinião.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-etiqueta",
    "name": "Etiqueta",
    "aliases": [
      "Badge",
      "Tag",
      "Marcador"
    ],
    "category": "editorial",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Rótulo tipográfico compacto para destacar versões, status de protocolo ou categorias no corpo do texto.",
    "params": [
      {
        "name": "1",
        "description": "Rótulo exibido.",
        "required": true,
        "example": "Estável"
      },
      {
        "name": "tipo",
        "description": "info, ok, aviso, erro ou neutro.",
        "example": "info"
      }
    ]
  },
  {
    "id": "tpl-audio",
    "name": "Áudio",
    "aliases": [
      "Audio",
      "Som",
      "Pronúncia"
    ],
    "category": "editorial",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Insere referência ou player compacto de áudio/pronúncia para termos enciclopédicos.",
    "params": [
      {
        "name": "1",
        "description": "Endereço de áudio (https://...) ou nome descritivo.",
        "required": true,
        "example": "Pronúncia padrão"
      },
      {
        "name": "2",
        "description": "Texto exibido no botão/link.",
        "example": "Ouvir áudio"
      }
    ]
  },
  {
    "id": "tpl-ipa",
    "name": "IPA",
    "aliases": [
      "AFI",
      "Pronúncia IPA"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Exibe transcrição fonética no Alfabeto Fonético Internacional (AFI/IPA) com indicação opcional de idioma.",
    "params": [
      {
        "name": "1",
        "description": "Símbolos fonéticos entre colchetes ou barras.",
        "required": true,
        "example": "ˈwiki"
      },
      {
        "name": "lang",
        "description": "Código ou nome do idioma.",
        "example": "pt"
      }
    ]
  },
  {
    "id": "tpl-moeda",
    "name": "Moeda",
    "aliases": [
      "Preço",
      "Currency"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Formata valores monetários com símbolo oficial da divisa (BRL, USD, EUR, GBP, JPY).",
    "params": [
      {
        "name": "1",
        "description": "Quantia sem símbolo.",
        "required": true,
        "example": "1000"
      },
      {
        "name": "2",
        "description": "BRL, USD, EUR, GBP, JPY.",
        "required": true,
        "example": "BRL"
      }
    ]
  },
  {
    "id": "tpl-barra-progresso",
    "name": "Barra de progresso",
    "aliases": [
      "Progresso",
      "Progress bar"
    ],
    "category": "dados",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Exibe indicador percentual de andamento para projetos, traduções ou metas comunitárias.",
    "params": [
      {
        "name": "1",
        "description": "Número inteiro representando conclusão.",
        "required": true,
        "example": "65"
      },
      {
        "name": "título",
        "description": "Rótulo acima da barra.",
        "example": "Andamento da meta"
      },
      {
        "name": "cor",
        "description": "blue, emerald, amber ou rose.",
        "example": "emerald"
      }
    ]
  },
  {
    "id": "tpl-matematica",
    "name": "Matemática",
    "aliases": [
      "Math",
      "Fórmula"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Renderiza expressões e equações matemáticas com tipografia serifa científica preservada.",
    "params": [
      {
        "name": "1",
        "description": "Equação ou notação científica.",
        "required": true,
        "example": "E = mc²"
      }
    ]
  },
  {
    "id": "tpl-codigo",
    "name": "Código",
    "aliases": [
      "Code",
      "Inline code"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Destaca identificadores, comandos ou trechos técnicos em fonte monoespaçada inline.",
    "params": [
      {
        "name": "1",
        "description": "Comando, função ou variável.",
        "required": true,
        "example": "parseWikitext()"
      },
      {
        "name": "lang",
        "description": "Nome da linguagem para título.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-isbn",
    "name": "ISBN",
    "aliases": [
      "Isbn"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Formata código ISBN de livros com ligação direta de consulta bibliográfica.",
    "params": [
      {
        "name": "1",
        "description": "ISBN-10 ou ISBN-13 com ou sem hífens.",
        "required": true,
        "example": "978-85-359-0277-8"
      }
    ]
  },
  {
    "id": "tpl-doi",
    "name": "DOI",
    "aliases": [
      "Doi"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Formata identificador digital DOI para publicações científicas com ligação oficial.",
    "params": [
      {
        "name": "1",
        "description": "Prefixo e sufixo DOI (ex: 10.1000/182).",
        "required": true,
        "example": "10.1000/182"
      },
      {
        "name": "título",
        "description": "Título abreviado do artigo.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-multiplos-problemas",
    "name": "Múltiplos problemas",
    "aliases": [
      "Multiple issues",
      "Vários problemas",
      "Problemas múltiplos"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Agrupa múltiplos avisos de manutenção (fontes, wikificação, parcialidade, atualização, esboço) em uma caixa compacta no topo do artigo.",
    "params": [
      {
        "name": "data",
        "description": "Mês/ano da avaliação editorial.",
        "example": "2026"
      },
      {
        "name": "fontes",
        "description": "Sinaliza ausência ou insuficiência de fontes.",
        "example": "sim"
      },
      {
        "name": "wikificar",
        "description": "Indica necessidade de formatação wiki.",
        "example": ""
      },
      {
        "name": "atualizar",
        "description": "Indica dados potencialmente desatualizados.",
        "example": ""
      },
      {
        "name": "parcial",
        "description": "Questiona a neutralidade do texto.",
        "example": ""
      },
      {
        "name": "problema1",
        "description": "Descrição personalizada adicional.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-sem-contexto",
    "name": "Sem contexto",
    "aliases": [
      "Ctx",
      "Context",
      "Contextualizar"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Indica que a introdução do verbete não apresenta o tema claramente para leitores leigos no assunto.",
    "params": [
      {
        "name": "área",
        "description": "Tema geral para ajudar na contextualização.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Mês/ano da marcação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-autobiografia",
    "name": "Autobiografia",
    "aliases": [
      "Conflito de interesses",
      "COI",
      "Autopromoção"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Sinaliza possível conflito de interesses (COI) quando o artigo foi redigido por pessoa, empresa ou entidade diretamente ligada ao tema.",
    "params": [
      {
        "name": "motivo",
        "description": "Detalhe do possível conflito de interesses.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Mês/ano da marcação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-sem-imagem",
    "name": "Sem imagem",
    "aliases": [
      "Pedido de imagem",
      "Image requested",
      "Ilustrar"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Solicita fotografias, diagramas ou ilustrações livres para enriquecer visualmente o verbete.",
    "params": [
      {
        "name": "tema",
        "description": "Descrição do elemento visual desejado.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Mês/ano da solicitação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-vda",
    "name": "Violação de direitos autorais",
    "aliases": [
      "VDA",
      "Copyvio",
      "Direitos autorais"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Alerta que o texto ou parte dele pode infringir direitos autorais de fonte externa e aguarda verificação ou reescrita.",
    "params": [
      {
        "name": "url",
        "description": "Endereço da publicação original (opcional).",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da notificação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-outro-significado",
    "name": "Outro significado",
    "aliases": [
      "For",
      "Outros significados",
      "Outras pessoas",
      "Hatnote"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Nota de cabeçalho concisa (For/Hatnote) direcionando o leitor de um termo específico para outro significado ou artigo homônimo.",
    "params": [
      {
        "name": "1",
        "description": "O que o leitor pode estar procurando.",
        "required": true,
        "example": "outros significados"
      },
      {
        "name": "2",
        "description": "Título exato do artigo relacionado.",
        "required": true,
        "example": "Página Principal"
      }
    ]
  },
  {
    "id": "tpl-sucessao",
    "name": "Sucessão",
    "aliases": [
      "Caixa de sucessão",
      "Succession box",
      "Start box"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Caixa clássica da Wikipédia mostrando quem precedeu e sucedeu uma pessoa em um cargo, mandato ou premiação.",
    "params": [
      {
        "name": "título",
        "description": "Função exercida ou honraria.",
        "required": true,
        "example": "Cargo ou Título"
      },
      {
        "name": "anos",
        "description": "Intervalo do mandato.",
        "example": "2022–2026"
      },
      {
        "name": "antes",
        "description": "Antecessor(a) no cargo.",
        "example": "—"
      },
      {
        "name": "depois",
        "description": "Sucessor(a) no cargo.",
        "example": "—"
      }
    ]
  },
  {
    "id": "tpl-ill",
    "name": "Ligação interlinguística",
    "aliases": [
      "Ill",
      "Interwiki",
      "Link-en",
      "Interlinguística"
    ],
    "category": "navegacao",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Cria uma ligação interna acompanhada de atalho discreto para o artigo correspondente em outra edição linguística da Wikipédia.",
    "params": [
      {
        "name": "1",
        "description": "Título em português.",
        "required": true,
        "example": "Artigo"
      },
      {
        "name": "2",
        "description": "Código ISO (en, es, fr, de...).",
        "required": true,
        "example": "en"
      },
      {
        "name": "3",
        "description": "Título na outra Wikipédia (usa o parâmetro 1 se omitido).",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-menu-lateral",
    "name": "Menu lateral",
    "aliases": [
      "Sidebar",
      "Caixa lateral",
      "Série"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Caixa de navegação vertical alinhada à direita para séries temáticas de artigos (História, Filosofia, Arquitetura de Software).",
    "params": [
      {
        "name": "título",
        "description": "Cabeçalho principal do menu lateral.",
        "required": true,
        "example": "Série Temática"
      },
      {
        "name": "subtítulo",
        "description": "Descrição curta abaixo do título.",
        "example": ""
      },
      {
        "name": "tópico1",
        "description": "Título da primeira seção.",
        "example": "Conceitos"
      },
      {
        "name": "lista1",
        "description": "Artigos da seção 1.",
        "example": "[[Página Inicial]] · [[MediaWiki]]"
      },
      {
        "name": "tópico2",
        "description": "Título da segunda seção.",
        "example": ""
      },
      {
        "name": "lista2",
        "description": "Artigos da seção 2.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-politico",
    "name": "Infocaixa político",
    "aliases": [
      "Info/Político",
      "Infocaixa presidente",
      "Info/Governante"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Infocaixa biográfica especializada para chefes de Estado, parlamentares, governadores e autoridades públicas.",
    "params": [
      {
        "name": "nome",
        "description": "Nome exibido no topo da infocaixa.",
        "required": true,
        "example": "Autoridade Pública"
      },
      {
        "name": "imagem",
        "description": "URL opcional da imagem.",
        "example": ""
      },
      {
        "name": "cargo",
        "description": "Função pública exercida.",
        "example": ""
      },
      {
        "name": "mandato",
        "description": "Datas de início e fim.",
        "example": ""
      },
      {
        "name": "antecessor",
        "description": "Quem ocupava o cargo antes.",
        "example": ""
      },
      {
        "name": "sucessor",
        "description": "Quem assumiu em seguida.",
        "example": ""
      },
      {
        "name": "partido",
        "description": "Filiação partidária.",
        "example": ""
      },
      {
        "name": "nascimento",
        "description": "Data e local de nascimento.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-cientista",
    "name": "Infocaixa cientista",
    "aliases": [
      "Info/Cientista",
      "Info/Acadêmico",
      "Cientista"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Ficha enciclopédica para pesquisadores, matemáticos, inventores e acadêmicos com área de pesquisa, instituição e prêmios.",
    "params": [
      {
        "name": "nome",
        "description": "Nome completo ou conhecido.",
        "required": true,
        "example": "Pesquisador(a)"
      },
      {
        "name": "imagem",
        "description": "URL opcional da imagem.",
        "example": ""
      },
      {
        "name": "campo",
        "description": "Área científica principal.",
        "example": ""
      },
      {
        "name": "instituição",
        "description": "Universidades e institutos de pesquisa.",
        "example": ""
      },
      {
        "name": "tese",
        "description": "Título ou tema da tese doutoral.",
        "example": ""
      },
      {
        "name": "prêmios",
        "description": "Medalhas e reconhecimentos.",
        "example": ""
      },
      {
        "name": "nascimento",
        "description": "Data de nascimento.",
        "example": ""
      },
      {
        "name": "nacionalidade",
        "description": "País de origem.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-clube-futebol",
    "name": "Infocaixa clube de futebol",
    "aliases": [
      "Info/Clube de futebol",
      "Infocaixa futebol",
      "Info/Time"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Infocaixa esportiva para clubes de futebol com alcunha, fundação, estádio, capacidade, liga atual e comando técnico.",
    "params": [
      {
        "name": "nome",
        "description": "Denominação oficial ou popular.",
        "required": true,
        "example": "Clube Esportivo"
      },
      {
        "name": "imagem",
        "description": "URL opcional do escudo.",
        "example": ""
      },
      {
        "name": "alcunha",
        "description": "Apelidos tradicionais da torcida.",
        "example": ""
      },
      {
        "name": "fundação",
        "description": "Data de criação do clube.",
        "example": ""
      },
      {
        "name": "estádio",
        "description": "Mando de campo principal.",
        "example": ""
      },
      {
        "name": "capacidade",
        "description": "Lotação do estádio.",
        "example": ""
      },
      {
        "name": "liga",
        "description": "Divisão atual.",
        "example": ""
      },
      {
        "name": "técnico",
        "description": "Técnico principal.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-serie-tv",
    "name": "Infocaixa série de televisão",
    "aliases": [
      "Info/Série de televisão",
      "Info/Série",
      "Infocaixa série"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Ficha técnica para séries de televisão, produções de streaming, minisséries e animações.",
    "params": [
      {
        "name": "título",
        "description": "Nome em português.",
        "required": true,
        "example": "Título da Série"
      },
      {
        "name": "imagem",
        "description": "URL opcional da imagem.",
        "example": ""
      },
      {
        "name": "criador",
        "description": "Showrunner ou autor da série.",
        "example": ""
      },
      {
        "name": "gênero",
        "description": "Drama, comédia, suspense, documentário.",
        "example": ""
      },
      {
        "name": "elenco",
        "description": "Atores protagonistas.",
        "example": ""
      },
      {
        "name": "temporadas",
        "description": "Total de temporadas.",
        "example": ""
      },
      {
        "name": "episódios",
        "description": "Número de episódios exibidos.",
        "example": ""
      },
      {
        "name": "emissora",
        "description": "Canal ou plataforma exibidora.",
        "example": ""
      },
      {
        "name": "transmissão",
        "description": "Anos de exibição.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-elemento-quimico",
    "name": "Infocaixa elemento químico",
    "aliases": [
      "Info/Elemento químico",
      "Info/Elemento",
      "Elemento químico"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Ficha química da tabela periódica com símbolo, número atômico, massa atômica, grupo, período e estado físico.",
    "params": [
      {
        "name": "nome",
        "description": "Nome em português.",
        "required": true,
        "example": "Carbono"
      },
      {
        "name": "símbolo",
        "description": "1 ou 2 letras (ex.: C, Fe, Au).",
        "required": true,
        "example": "C"
      },
      {
        "name": "número",
        "description": "Quantidade de prótons.",
        "required": true,
        "example": "6"
      },
      {
        "name": "massa",
        "description": "Valor padrão em unidades u.",
        "example": ""
      },
      {
        "name": "grupo",
        "description": "Coluna da tabela periódica.",
        "example": ""
      },
      {
        "name": "período",
        "description": "Linha da tabela periódica.",
        "example": ""
      },
      {
        "name": "categoria",
        "description": "Metal alcalino, gás nobre, não metal etc.",
        "example": ""
      },
      {
        "name": "estado",
        "description": "Sólido, líquido ou gasoso.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-cancao",
    "name": "Infocaixa canção",
    "aliases": [
      "Info/Canção",
      "Infocaixa música",
      "Info/Single"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Infocaixa musical para faixas, singles e composições individuais com intérprete, álbum, compositor e duração.",
    "params": [
      {
        "name": "nome",
        "description": "Nome da música ou single.",
        "required": true,
        "example": "Título da Canção"
      },
      {
        "name": "artista",
        "description": "Cantor(a) ou grupo.",
        "example": ""
      },
      {
        "name": "álbum",
        "description": "Disco onde foi lançada.",
        "example": ""
      },
      {
        "name": "lançamento",
        "description": "Ano ou data de lançamento.",
        "example": ""
      },
      {
        "name": "gênero",
        "description": "Estilo musical.",
        "example": ""
      },
      {
        "name": "duração",
        "description": "Minutos e segundos.",
        "example": ""
      },
      {
        "name": "compositor",
        "description": "Autoria da letra e melodia.",
        "example": ""
      },
      {
        "name": "gravadora",
        "description": "Selo fonográfico.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-sic",
    "name": "Sic",
    "aliases": [
      "Sic!"
    ],
    "category": "editorial",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Indica que uma grafia incomum ou erro aparente em citação direta foi mantido fielmente ao documento original ([sic]).",
    "params": [
      {
        "name": "1",
        "description": "Exibe a palavra seguida de [sic] quando informado.",
        "example": ""
      },
      {
        "name": "nota",
        "description": "Explicação exibida ao passar o cursor.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-carece-de-pagina",
    "name": "Carece de página",
    "aliases": [
      "Página necessária",
      "Page needed",
      "Pn"
    ],
    "category": "editorial",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Marcação editorial discreta [página necessária] para referências bibliográficas sem indicação da página exata consultada.",
    "params": [
      {
        "name": "data",
        "description": "Mês/ano da marcação.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-fonte-nao-confiavel",
    "name": "Fonte não confiável?",
    "aliases": [
      "Unreliable source?",
      "Fonte duvidosa"
    ],
    "category": "editorial",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Sinaliza inline [fonte não confiável?] junto a citações cuja credibilidade editorial ou independência precisa ser revisada.",
    "params": [
      {
        "name": "razão",
        "description": "Justificativa exibida na dica de ferramenta.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da marcação.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-poema",
    "name": "Poema",
    "aliases": [
      "Poem",
      "Verso",
      "Estrofe"
    ],
    "category": "editorial",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Bloco literário (análogo a <poem>) que preserva quebras de linha individuais e estrofes para poesias, letras e epígrafes.",
    "params": [
      {
        "name": "texto",
        "description": "Linhas do poema preservadas exatamente como digitadas.",
        "required": true,
        "example": "No meio do caminho tinha uma pedra\ntinha uma pedra no meio do caminho."
      },
      {
        "name": "autor",
        "description": "Nome do poeta ou autor.",
        "example": ""
      },
      {
        "name": "obra",
        "description": "Título do poema ou livro.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-legenda",
    "name": "Legenda",
    "aliases": [
      "Legend",
      "Cor legenda"
    ],
    "category": "editorial",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Exibe um quadrado de cor seguido de rótulo descritivo para legendas de mapas, diagramas e gráficos enciclopédicos.",
    "params": [
      {
        "name": "1",
        "description": "Código hexadecimal (#2563eb) ou cor segura.",
        "required": true,
        "example": "#2563eb"
      },
      {
        "name": "2",
        "description": "Significado da cor no gráfico ou mapa.",
        "required": true,
        "example": "Categoria no mapa"
      }
    ]
  },
  {
    "id": "tpl-lista-horizontal",
    "name": "Lista horizontal",
    "aliases": [
      "Flatlist",
      "Hlist",
      "Lista em linha"
    ],
    "category": "editorial",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Renderiza itens separados por pontos médios tipográficos (·) em fluxo horizontal compacto, ideal para navboxes e infocaixas.",
    "params": [
      {
        "name": "1",
        "description": "Separados por quebra de linha, vírgula ou ponto médio (·).",
        "required": true,
        "example": "Item A · Item B · Item C"
      }
    ]
  },
  {
    "id": "tpl-falecimento-idade",
    "name": "Falecimento e idade",
    "aliases": [
      "Morte",
      "Death date and age",
      "Dda"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Formata a data de falecimento acompanhada da idade calculada automaticamente na data do óbito.",
    "params": [
      {
        "name": "1",
        "description": "Dia (1–31).",
        "required": true,
        "example": "18"
      },
      {
        "name": "2",
        "description": "Mês (1–12).",
        "required": true,
        "example": "4"
      },
      {
        "name": "3",
        "description": "Ano com 4 dígitos.",
        "required": true,
        "example": "1955"
      },
      {
        "name": "4",
        "description": "Dia (1–31).",
        "required": true,
        "example": "14"
      },
      {
        "name": "5",
        "description": "Mês (1–12).",
        "required": true,
        "example": "3"
      },
      {
        "name": "6",
        "description": "Ano com 4 dígitos.",
        "required": true,
        "example": "1879"
      }
    ]
  },
  {
    "id": "tpl-calcular-idade",
    "name": "Calcular idade",
    "aliases": [
      "Age",
      "Anos decorridos",
      "Idade exata"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Calcula e exibe apenas o número de anos completos decorridos desde uma data inicial (ano|mês|dia), útil em biografias e marcos históricos.",
    "params": [
      {
        "name": "1",
        "description": "Ano de referência (YYYY).",
        "required": true,
        "example": "2001"
      },
      {
        "name": "2",
        "description": "Número do mês (1–12).",
        "required": true,
        "example": "1"
      },
      {
        "name": "3",
        "description": "Dia do mês (1–31).",
        "required": true,
        "example": "15"
      },
      {
        "name": "unidade",
        "description": "Define se exibe apenas o número ou acompanha a palavra anos.",
        "example": "nao"
      }
    ]
  },
  {
    "id": "tpl-citar-video",
    "name": "Citar vídeo",
    "aliases": [
      "Cite AV media",
      "Citar audiovisual",
      "Cite video"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Formata referências audiovisuais para documentários, palestras gravadas, vídeos educativos e transmissões.",
    "params": [
      {
        "name": "título",
        "description": "Nome da gravação ou documentário.",
        "required": true,
        "example": "Documentário"
      },
      {
        "name": "autor",
        "description": "Responsável pela obra.",
        "example": ""
      },
      {
        "name": "publicado",
        "description": "Onde foi publicado.",
        "example": ""
      },
      {
        "name": "formato",
        "description": "Vídeo, Documentário, Podcast.",
        "example": "Vídeo"
      },
      {
        "name": "data",
        "description": "Ano ou data completa.",
        "example": "2026"
      },
      {
        "name": "url",
        "description": "Endereço web.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-citar-tese",
    "name": "Citar tese",
    "aliases": [
      "Cite thesis",
      "Citar dissertação"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Formata referências acadêmicas para teses de doutorado, dissertações de mestrado e monografias universitárias.",
    "params": [
      {
        "name": "título",
        "description": "Título integral do trabalho.",
        "required": true,
        "example": "Tese Acadêmica"
      },
      {
        "name": "autor",
        "description": "Sobrenome, Nome.",
        "example": ""
      },
      {
        "name": "tipo",
        "description": "Tese de Doutorado, Dissertação de Mestrado.",
        "example": "Tese de Doutorado"
      },
      {
        "name": "instituição",
        "description": "Universidade depositária.",
        "example": ""
      },
      {
        "name": "ano",
        "description": "Ano de defesa.",
        "example": "2026"
      },
      {
        "name": "url",
        "description": "Link para o PDF institucional.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-arxiv",
    "name": "ArXiv",
    "aliases": [
      "Preprint"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Formata identificador científico arXiv com link direto para o repositório de preprints de física, matemática e computação.",
    "params": [
      {
        "name": "1",
        "description": "Identificador arXiv (ex.: 2301.00001 ou hep-th/9901001).",
        "required": true,
        "example": "2301.00001"
      }
    ]
  },
  {
    "id": "tpl-issn",
    "name": "ISSN",
    "aliases": [
      "Issn"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Formata código ISSN de revistas e publicações seriadas com ligação direta ao portal oficial do ISSN.",
    "params": [
      {
        "name": "1",
        "description": "Identificador no formato XXXX-XXXX.",
        "required": true,
        "example": "0028-0836"
      }
    ]
  },
  {
    "id": "tpl-fracao",
    "name": "Fração",
    "aliases": [
      "Frac",
      "Sfrac"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Renderiza frações numéricas simples ou mistas com tipografia enciclopédica limpa (ex.: 3/4 ou 1 1/2).",
    "params": [
      {
        "name": "1",
        "description": "Com 2 parâmetros é o numerador; com 3 parâmetros é a parte inteira.",
        "required": true,
        "example": "3"
      },
      {
        "name": "2",
        "description": "Com 2 parâmetros é o denominador; com 3 é o numerador.",
        "required": true,
        "example": "4"
      },
      {
        "name": "3",
        "description": "Informar apenas em frações mistas.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-porcentagem",
    "name": "Porcentagem",
    "aliases": [
      "Percentage",
      "Pct"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Calcula automaticamente a razão percentual entre dois valores com precisão decimal configurável.",
    "params": [
      {
        "name": "1",
        "description": "Quantidade parcial.",
        "required": true,
        "example": "45"
      },
      {
        "name": "2",
        "description": "Valor total de referência (maior que 0).",
        "required": true,
        "example": "200"
      },
      {
        "name": "3",
        "description": "Precisão (padrão 1).",
        "example": "1"
      }
    ]
  },
  {
    "id": "tpl-eliminar",
    "name": "Eliminar",
    "aliases": [
      "ESR",
      "Eliminação semirrápida",
      "Prod"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Propõe a eliminação semirrápida do artigo quando não cumpre critérios de notoriedade ou verificabilidade.",
    "params": [
      {
        "name": "motivo",
        "description": "Justificativa editorial para a eliminação.",
        "example": "O tema carece de fontes independentes que comprovem relevância enciclopédica."
      },
      {
        "name": "data",
        "description": "Mês/ano da marcação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-falta-notabilidade",
    "name": "Falta de notabilidade",
    "aliases": [
      "Notabilidade",
      "Notability",
      "Relevância"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Questiona a notoriedade enciclopédica do tema e solicita fontes secundárias independentes que atestem relevância.",
    "params": [
      {
        "name": "assunto",
        "description": "Tema relacionado aos critérios de notoriedade.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Mês/ano da marcação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-artigo-orfao",
    "name": "Artigo órfão",
    "aliases": [
      "Órfão",
      "Orphan",
      "Sem ligações internas"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Indica que poucos ou nenhum outro verbete aponta para esta página por meio de ligações internas.",
    "params": [
      {
        "name": "data",
        "description": "Mês/ano da verificação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-pesquisa-inedita",
    "name": "Pesquisa inédita",
    "aliases": [
      "Inédito",
      "Original research",
      "NOR"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Alerta que o texto contém análises, conclusões ou sínteses originais não publicadas previamente por fontes confiáveis.",
    "params": [
      {
        "name": "motivo",
        "description": "Trecho ou argumento que requer respaldo externo.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Mês/ano da marcação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-secao-vazia",
    "name": "Seção vazia",
    "aliases": [
      "Em branco",
      "Empty section",
      "Expandir seção"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Marca uma seção ainda incompleta ou vazia dentro de um artigo, convidando editores a desenvolvê-la.",
    "params": [
      {
        "name": "tema",
        "description": "O que deve ser redigido nesta seção.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Mês/ano da marcação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-expandir-idioma",
    "name": "Expandir por idioma",
    "aliases": [
      "Páginas a traduzir",
      "Expand language",
      "Expandir idioma"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Indica que o verbete pode ser ampliado com conteúdo e referências já disponíveis na Wikipédia em outro idioma.",
    "params": [
      {
        "name": "1",
        "description": "Código ISO da Wikipédia de referência (en, es, fr, de).",
        "required": true,
        "example": "en"
      },
      {
        "name": "2",
        "description": "Nome do artigo na outra Wikipédia.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Mês/ano da marcação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-indice-alfabetico",
    "name": "Índice alfabético",
    "aliases": [
      "Compact ToC",
      "Alphanumeric TOC",
      "Índice A-Z"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Barra horizontal compacta de navegação alfanumérica (0–9, A–Z) para glossários, anexos e listas extensas.",
    "params": [
      {
        "name": "título",
        "description": "Rótulo exibido antes das letras.",
        "example": "Índice Alfabético"
      },
      {
        "name": "numeros",
        "description": "Exibe atalho numérico antes da letra A.",
        "example": "sim"
      }
    ]
  },
  {
    "id": "tpl-arquivo-discussao",
    "name": "Arquivo de discussão",
    "aliases": [
      "Archive box",
      "Caixas de arquivo",
      "Arquivo de página"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Quadro lateral para páginas de discussão listando ligações diretas para arquivos históricos de debates.",
    "params": [
      {
        "name": "título",
        "description": "Cabeçalho da caixa de arquivos.",
        "example": "Arquivos de discussão"
      },
      {
        "name": "arquivo1",
        "description": "Nome da primeira página de arquivo.",
        "required": true,
        "example": "Arquivo 1"
      },
      {
        "name": "arquivo2",
        "description": "Nome da segunda página de arquivo.",
        "example": ""
      },
      {
        "name": "arquivo3",
        "description": "Nome da terceira página de arquivo.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-caixa-usuario",
    "name": "Caixa de usuário",
    "aliases": [
      "Userbox",
      "Babel",
      "Página de usuário"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Caixa modular clássica (Userbox / Babel) para páginas de usuário indicando idiomas, áreas de interesse e ferramentas.",
    "params": [
      {
        "name": "1",
        "description": "Sigla curta exibida à esquerda (ex.: pt-N, en-3, TS).",
        "required": true,
        "example": "pt-N"
      },
      {
        "name": "2",
        "description": "Texto exibido à direita do código.",
        "required": true,
        "example": "Este usuário colabora nesta enciclopédia."
      },
      {
        "name": "cor",
        "description": "Código hexadecimal ou nome CSS seguro.",
        "example": "#2563eb"
      }
    ]
  },
  {
    "id": "tpl-artigo-relacionado",
    "name": "Artigo relacionado",
    "aliases": [
      "Further",
      "Mais informações",
      "Leitura adicional"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Nota remissiva (Further) no início ou fim de seções apontando para leituras de aprofundamento.",
    "params": [
      {
        "name": "1",
        "description": "Título do verbete recomendado.",
        "required": true,
        "example": "MediaWiki"
      },
      {
        "name": "2",
        "description": "Segundo verbete relacionado.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-voltar-ao-topo",
    "name": "Voltar ao topo",
    "aliases": [
      "Topo",
      "Back to top"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Atalho de navegação discreto para retornar ao início da página em verbetes e tabelas extensas.",
    "params": [
      {
        "name": "1",
        "description": "Texto exibido no botão de retorno.",
        "example": "↑ Voltar ao topo"
      }
    ]
  },
  {
    "id": "tpl-infocaixa-planeta",
    "name": "Infocaixa planeta",
    "aliases": [
      "Info/Planeta",
      "Info/Astro",
      "Info/Corpo celeste"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Infocaixa astronômica para planetas, exoplanetas, luas e planetas anões com massa, raio, órbita e satélites.",
    "params": [
      {
        "name": "nome",
        "description": "Denominação oficial.",
        "required": true,
        "example": "Corpo Celeste"
      },
      {
        "name": "imagem",
        "description": "URL opcional da ilustração.",
        "example": ""
      },
      {
        "name": "tipo",
        "description": "Planeta telúrico, gigante gasoso, exoplaneta.",
        "example": ""
      },
      {
        "name": "sistema",
        "description": "Sistema planetário ou estrela hospedeira.",
        "example": ""
      },
      {
        "name": "massa",
        "description": "Massa estimada.",
        "example": ""
      },
      {
        "name": "raio",
        "description": "Raio equatorial ou médio.",
        "example": ""
      },
      {
        "name": "período",
        "description": "Duração da translação.",
        "example": ""
      },
      {
        "name": "satélites",
        "description": "Número ou nomes das luas.",
        "example": ""
      },
      {
        "name": "descoberta",
        "description": "Data e descobridor.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-doenca",
    "name": "Infocaixa doença",
    "aliases": [
      "Info/Doença",
      "Info/Doenca",
      "Info/Patologia",
      "Info/Medicina"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Infocaixa médica para condições clínicas e patologias com especialidade, sintomas, diagnóstico, tratamento e código CID.",
    "params": [
      {
        "name": "nome",
        "description": "Denominação clínica.",
        "required": true,
        "example": "Condição Clínica"
      },
      {
        "name": "imagem",
        "description": "URL opcional.",
        "example": ""
      },
      {
        "name": "especialidade",
        "description": "Área médica responsável.",
        "example": ""
      },
      {
        "name": "sintomas",
        "description": "Manifestações clínicas comuns.",
        "example": ""
      },
      {
        "name": "causas",
        "description": "Etiologia conhecida.",
        "example": ""
      },
      {
        "name": "diagnóstico",
        "description": "Exames e critérios clínicos.",
        "example": ""
      },
      {
        "name": "tratamento",
        "description": "Abordagens terapêuticas.",
        "example": ""
      },
      {
        "name": "cid10",
        "description": "Classificação Internacional de Doenças.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-linguagem",
    "name": "Infocaixa linguagem de programação",
    "aliases": [
      "Info/Linguagem de programação",
      "Info/Linguagem",
      "Infocaixa linguagem"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Infocaixa para linguagens de programação com paradigma, criador, ano de criação, sistema de tipos e licença.",
    "params": [
      {
        "name": "nome",
        "description": "Nome oficial.",
        "required": true,
        "example": "Linguagem"
      },
      {
        "name": "paradigma",
        "description": "Funcional, orientado a objetos, imperativo.",
        "example": ""
      },
      {
        "name": "criador",
        "description": "Autor ou organização.",
        "example": ""
      },
      {
        "name": "lançamento",
        "description": "Ano da primeira versão.",
        "example": ""
      },
      {
        "name": "tipagem",
        "description": "Estática/dinâmica, forte/fraca.",
        "example": ""
      },
      {
        "name": "extensão",
        "description": "Sufixos comuns (.py, .ts, .rs).",
        "example": ""
      },
      {
        "name": "licença",
        "description": "Licença da implementação de referência.",
        "example": ""
      },
      {
        "name": "website",
        "description": "URL oficial.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-aeronave",
    "name": "Infocaixa aeronave",
    "aliases": [
      "Info/Aeronave",
      "Info/Avião",
      "Info/Aviao"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Ficha técnica de aeronaves civis e militares com fabricante, primeiro voo, introdução, velocidade e unidades produzidas.",
    "params": [
      {
        "name": "nome",
        "description": "Nome completo da aeronave.",
        "required": true,
        "example": "Aeronave"
      },
      {
        "name": "imagem",
        "description": "URL opcional da foto.",
        "example": ""
      },
      {
        "name": "tipo",
        "description": "Comercial, carga, helicóptero, caça.",
        "example": ""
      },
      {
        "name": "fabricante",
        "description": "Indústria aeroespacial.",
        "example": ""
      },
      {
        "name": "primeiro_voo",
        "description": "Data do voo inaugural.",
        "example": ""
      },
      {
        "name": "introdução",
        "description": "Ano de introdução operacional.",
        "example": ""
      },
      {
        "name": "status",
        "description": "Em produção, em serviço, aposentado.",
        "example": ""
      },
      {
        "name": "produzidos",
        "description": "Quantidade fabricada.",
        "example": ""
      },
      {
        "name": "velocidade",
        "description": "Desempenho típico.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-edificio",
    "name": "Infocaixa edifício",
    "aliases": [
      "Info/Edifício",
      "Info/Edificio",
      "Info/Construção",
      "Info/Monumento"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Infocaixa arquitetônica para prédios históricos, museus, arranha-céus e monumentos.",
    "params": [
      {
        "name": "nome",
        "description": "Nome oficial.",
        "required": true,
        "example": "Edifício"
      },
      {
        "name": "imagem",
        "description": "URL opcional.",
        "example": ""
      },
      {
        "name": "localização",
        "description": "Endereço, cidade e país.",
        "example": ""
      },
      {
        "name": "arquiteto",
        "description": "Responsável pelo projeto.",
        "example": ""
      },
      {
        "name": "altura",
        "description": "Altura estrutural total.",
        "example": ""
      },
      {
        "name": "andares",
        "description": "Número de pisos.",
        "example": ""
      },
      {
        "name": "inauguração",
        "description": "Data ou ano de abertura.",
        "example": ""
      },
      {
        "name": "estilo",
        "description": "Modernista, neoclássico, brutalista.",
        "example": ""
      },
      {
        "name": "uso",
        "description": "Museu, biblioteca, sede administrativa.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-conflito",
    "name": "Infocaixa conflito militar",
    "aliases": [
      "Info/Batalha",
      "Info/Conflito",
      "Info/Guerra"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Infocaixa histórica para batalhas, campanhas e conflitos militares com data, local, resultado e forças envolvidas.",
    "params": [
      {
        "name": "nome",
        "description": "Título do evento histórico.",
        "required": true,
        "example": "Conflito Histórico"
      },
      {
        "name": "conflito",
        "description": "Contexto histórico.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Datas de início e término.",
        "example": ""
      },
      {
        "name": "local",
        "description": "Região geográfica.",
        "example": ""
      },
      {
        "name": "resultado",
        "description": "Conclusão histórica ou tratado.",
        "example": ""
      },
      {
        "name": "beligerantes",
        "description": "Partes envolvidas.",
        "example": ""
      },
      {
        "name": "comandantes",
        "description": "Principais figuras.",
        "example": ""
      },
      {
        "name": "baixas",
        "description": "Estimativas documentadas.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-rio",
    "name": "Infocaixa rio",
    "aliases": [
      "Info/Rio",
      "Info/Curso de água",
      "Info/Curso de agua"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Infocaixa hidrográfica para rios, afluentes e cursos de água com nascente, foz, extensão, bacia e vazão.",
    "params": [
      {
        "name": "nome",
        "description": "Denominação oficial.",
        "required": true,
        "example": "Rio"
      },
      {
        "name": "países",
        "description": "Territórios atravessados.",
        "example": ""
      },
      {
        "name": "nascente",
        "description": "Local de origem.",
        "example": ""
      },
      {
        "name": "foz",
        "description": "Onde deságua.",
        "example": ""
      },
      {
        "name": "comprimento",
        "description": "Extensão total em km.",
        "example": ""
      },
      {
        "name": "bacia",
        "description": "Bacia hidrográfica em km².",
        "example": ""
      },
      {
        "name": "caudal",
        "description": "Volume em m³/s.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-texto-pequeno",
    "name": "Texto pequeno",
    "aliases": [
      "Small",
      "Pequeno"
    ],
    "category": "editorial",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Formata observações secundárias ou notas parentéticas em tamanho tipográfico reduzido (<small>).",
    "params": [
      {
        "name": "1",
        "description": "Conteúdo exibido em fonte menor.",
        "required": true,
        "example": "(nota)"
      }
    ]
  },
  {
    "id": "tpl-abreviatura",
    "name": "Abreviatura",
    "aliases": [
      "Abbr",
      "Sigla",
      "Tooltip"
    ],
    "category": "editorial",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Define siglas e abreviações (<abbr>) com explicação completa exibida ao passar o ponteiro do mouse.",
    "params": [
      {
        "name": "1",
        "description": "Forma abreviada visível no texto.",
        "required": true,
        "example": "HTML"
      },
      {
        "name": "2",
        "description": "Definição exibida no tooltip.",
        "required": true,
        "example": "HyperText Markup Language"
      }
    ]
  },
  {
    "id": "tpl-lista-marcadores",
    "name": "Lista com marcadores",
    "aliases": [
      "Plainlist",
      "Bulleted list",
      "Lista simples"
    ],
    "category": "editorial",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Renderiza itens verticais limpos (análogo a {{Plainlist}} / {{Bulleted list}}) para listas em infocaixas e seções.",
    "params": [
      {
        "name": "1",
        "description": "Itens separados por ponto e vírgula (;), ponto médio (·) ou quebra de linha.",
        "required": true,
        "example": "Item 1; Item 2; Item 3"
      },
      {
        "name": "marcador",
        "description": "sim para lista com pontos, nao para lista limpa (Plainlist).",
        "example": "sim"
      }
    ]
  },
  {
    "id": "tpl-centralizar",
    "name": "Centralizar",
    "aliases": [
      "Center",
      "Alinhar"
    ],
    "category": "editorial",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Alinha blocos de texto, equações ou legendas ao centro, esquerda ou direita da coluna de leitura.",
    "params": [
      {
        "name": "1",
        "description": "Conteúdo a alinhar.",
        "required": true,
        "example": "Conteúdo centralizado"
      },
      {
        "name": "alinhamento",
        "description": "center, left ou right.",
        "example": "center"
      }
    ]
  },
  {
    "id": "tpl-texto-grande",
    "name": "Texto grande",
    "aliases": [
      "Large",
      "Resize"
    ],
    "category": "editorial",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Amplia sutilmente um trecho de texto ou fórmula em linha para maior legibilidade visual.",
    "params": [
      {
        "name": "1",
        "description": "Expressão a destacar em escala maior.",
        "required": true,
        "example": "Texto em destaque"
      }
    ]
  },
  {
    "id": "tpl-lista-tarefas",
    "name": "Lista de tarefas",
    "aliases": [
      "To do",
      "Todo",
      "Afazeres"
    ],
    "category": "editorial",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Quadro editorial para páginas de discussão listando pendências e melhorias planejadas para o verbete.",
    "params": [
      {
        "name": "título",
        "description": "Cabeçalho da lista de pendências.",
        "example": "Lista de tarefas editoriais"
      },
      {
        "name": "item1",
        "description": "Primeira ação pendente.",
        "required": true,
        "example": "Verificar e expandir referências"
      },
      {
        "name": "item2",
        "description": "Segunda ação pendente.",
        "example": ""
      },
      {
        "name": "item3",
        "description": "Terceira ação pendente.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-citar-enciclopedia",
    "name": "Citar enciclopédia",
    "aliases": [
      "Cite encyclopedia",
      "Citar dicionário",
      "Citar dicionario"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Formata referências a verbetes de enciclopédias, dicionários e obras coletivas de referência.",
    "params": [
      {
        "name": "verbete",
        "description": "Nome da entrada consultada.",
        "required": true,
        "example": "Verbete de Referência"
      },
      {
        "name": "enciclopédia",
        "description": "Nome da obra de referência.",
        "required": true,
        "example": "Enciclopédia Temática"
      },
      {
        "name": "autor",
        "description": "Autor do verbete.",
        "example": ""
      },
      {
        "name": "editora",
        "description": "Casa publicadora.",
        "example": ""
      },
      {
        "name": "ano",
        "description": "Ano da edição.",
        "example": "2026"
      },
      {
        "name": "url",
        "description": "Link para a versão online.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-citar-conferencia",
    "name": "Citar conferência",
    "aliases": [
      "Cite conference",
      "Cite proceedings",
      "Citar anais"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Formata citações de artigos apresentados em congressos, simpósios e anais de conferências científicas.",
    "params": [
      {
        "name": "título",
        "description": "Nome do artigo apresentado.",
        "required": true,
        "example": "Artigo em Anais"
      },
      {
        "name": "evento",
        "description": "Nome do simpósio ou congresso.",
        "required": true,
        "example": "Conferência Científica"
      },
      {
        "name": "autor",
        "description": "Pesquisadores autores.",
        "example": ""
      },
      {
        "name": "local",
        "description": "Cidade/país.",
        "example": ""
      },
      {
        "name": "ano",
        "description": "Ano de realização.",
        "example": "2026"
      },
      {
        "name": "páginas",
        "description": "Intervalo nos anais.",
        "example": ""
      },
      {
        "name": "doi",
        "description": "Identificador DOI.",
        "example": ""
      },
      {
        "name": "url",
        "description": "Link do artigo.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-citar-episodio",
    "name": "Citar episódio",
    "aliases": [
      "Cite episode",
      "Cite podcast",
      "Citar podcast"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Formata referências para episódios específicos de séries televisivas, documentários seriados ou podcasts.",
    "params": [
      {
        "name": "título",
        "description": "Nome do capítulo ou episódio.",
        "required": true,
        "example": "Episódio"
      },
      {
        "name": "série",
        "description": "Nome da série ou podcast.",
        "required": true,
        "example": "Série Documental"
      },
      {
        "name": "temporada",
        "description": "Número da temporada.",
        "example": ""
      },
      {
        "name": "episódio",
        "description": "Número do episódio.",
        "example": ""
      },
      {
        "name": "emissora",
        "description": "Canal ou plataforma.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data ou ano.",
        "example": "2026"
      },
      {
        "name": "url",
        "description": "Link oficial.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-pubmed",
    "name": "PubMed",
    "aliases": [
      "PMID",
      "PMC"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Formata identificadores biomédicos PMID e PMC com ligação direta à biblioteca PubMed/NCBI.",
    "params": [
      {
        "name": "1",
        "description": "Identificador numérico do artigo no PubMed.",
        "required": true,
        "example": "12345678"
      },
      {
        "name": "pmc",
        "description": "Identificador PubMed Central (ex.: PMC7654321).",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-formatar-numero",
    "name": "Formatar número",
    "aliases": [
      "Formatnum",
      "Formatar numero"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Formata valores numéricos extensos segundo o padrão lusófono de separação de milhares e decimais.",
    "params": [
      {
        "name": "1",
        "description": "Número bruto com ponto ou vírgula decimal.",
        "required": true,
        "example": "1234567"
      }
    ]
  },
  {
    "id": "tpl-tempo-decorrido",
    "name": "Há quanto tempo",
    "aliases": [
      "Ha quanto tempo",
      "Time ago",
      "Tempo decorrido"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Calcula automaticamente quanto tempo se passou (ou falta) em relação a uma data informada (ex.: há 5 anos).",
    "params": [
      {
        "name": "1",
        "description": "Data no formato YYYY-MM-DD ou YYYY.",
        "required": true,
        "example": "2021-01-15"
      }
    ]
  },
  {
    "id": "tpl-wikidata",
    "name": "Wikidata",
    "aliases": [
      "QID",
      "Item Wikidata"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Cria referência direta para um item estruturado (QID) na base de conhecimento aberta Wikidata.",
    "params": [
      {
        "name": "1",
        "description": "Código do item no Wikidata (ex.: Q52).",
        "required": true,
        "example": "Q52"
      },
      {
        "name": "2",
        "description": "Texto descritivo opcional antes do código.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-orcid",
    "name": "ORCID",
    "aliases": [
      "Orcid"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Formata identificador acadêmico ORCID com ligação direta ao perfil oficial do pesquisador.",
    "params": [
      {
        "name": "1",
        "description": "Identificador no formato 0000-0000-0000-0000.",
        "required": true,
        "example": "0000-0002-1825-0097"
      },
      {
        "name": "2",
        "description": "Nome do autor associado.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-dividir",
    "name": "Dividir",
    "aliases": [
      "Split",
      "Divisão",
      "Desmembrar"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Propõe dividir um artigo muito extenso em subartigos independentes para melhorar a organização enciclopédica.",
    "params": [
      {
        "name": "artigo1",
        "description": "Título proposto para o desmembramento.",
        "required": true,
        "example": "Subtema Principal"
      },
      {
        "name": "artigo2",
        "description": "Segundo título proposto.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Mês/ano da proposta.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-traducao-automatica",
    "name": "Tradução automática",
    "aliases": [
      "Machine translation",
      "Rough translation",
      "Má tradução"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Alerta que o artigo apresenta sinais de tradução automática ou literal e necessita revisão gramatical e idiomática.",
    "params": [
      {
        "name": "idioma",
        "description": "Língua de origem do texto.",
        "example": "inglês"
      },
      {
        "name": "data",
        "description": "Mês/ano da marcação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-mais-tecnico",
    "name": "Mais técnico",
    "aliases": [
      "Technical",
      "Jargão",
      "Técnico demais"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Indica que o verbete está excessivamente técnico ou repleto de jargões sem explicação acessível ao público geral.",
    "params": [
      {
        "name": "assunto",
        "description": "Onde tornar o texto mais didático.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Mês/ano da marcação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-lista-incompleta",
    "name": "Lista incompleta",
    "aliases": [
      "Incomplete list",
      "Dynamic list",
      "Incompleto"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Informa ao leitor que a lista ou tabela a seguir é dinâmica e pode estar incompleta, convidando expansões referenciadas.",
    "params": [
      {
        "name": "tema",
        "description": "Itens que ainda faltam cobrir.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Mês/ano da marcação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-revisao-pares",
    "name": "Revisão por pares",
    "aliases": [
      "Peer review",
      "Em revisão",
      "Avaliação editorial"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Sinaliza que o artigo está em processo de revisão comunitária por pares para aprimoramento de qualidade.",
    "params": [
      {
        "name": "data",
        "description": "Mês/ano de abertura da revisão.",
        "example": "2026"
      },
      {
        "name": "nota",
        "description": "Aspectos em análise.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-aviso-medico",
    "name": "Aviso médico",
    "aliases": [
      "Medical disclaimer",
      "Conteúdo médico"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Aviso enciclopédico padrão informando que o conteúdo sobre saúde tem caráter exclusivamente informativo e não substitui orientação clínica.",
    "params": [
      {
        "name": "nota",
        "description": "Nota adicional se necessário.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-cabecalho-discussao",
    "name": "Cabeçalho de discussão",
    "aliases": [
      "Talk header",
      "Caixa de discussão"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Banner informativo no topo de páginas Discussão: resumindo normas de civilidade, assinatura (~~~~) e foco no artigo.",
    "params": [
      {
        "name": "artigo",
        "description": "Título do verbete discutido.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-navegacao-sequencial",
    "name": "Navegação sequencial",
    "aliases": [
      "Sequência",
      "Previous-next",
      "Barra sequencial"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Barra horizontal de navegação entre capítulos ou verbetes em sequência (← Anterior · Atual · Próximo →).",
    "params": [
      {
        "name": "anterior",
        "description": "Título da página anterior.",
        "example": ""
      },
      {
        "name": "atual",
        "description": "Rótulo da etapa atual.",
        "required": true,
        "example": "Etapa Atual"
      },
      {
        "name": "proximo",
        "description": "Título da próxima página.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-mapa-localizacao",
    "name": "Mapa de localização",
    "aliases": [
      "Location map",
      "Localização geográfica",
      "Mapa"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Quadro cartográfico com região, coordenadas geográficas e atalho direto de inspeção no OpenStreetMap.",
    "params": [
      {
        "name": "país",
        "description": "Território de referência do mapa.",
        "required": true,
        "example": "Brasil"
      },
      {
        "name": "rótulo",
        "description": "Nome do ponto destacado.",
        "required": true,
        "example": "Localização"
      },
      {
        "name": "lat",
        "description": "Latitude decimal.",
        "required": true,
        "example": "-15.7939"
      },
      {
        "name": "lon",
        "description": "Longitude decimal.",
        "required": true,
        "example": "-47.8828"
      }
    ]
  },
  {
    "id": "tpl-wikiprojeto",
    "name": "Wikiprojeto",
    "aliases": [
      "WikiProject",
      "Projeto temático",
      "Avaliação projeto"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Quadro de vinculação e avaliação de qualidade/importância usado em páginas de discussão por grupos temáticos.",
    "params": [
      {
        "name": "nome",
        "description": "Projeto temático responsável.",
        "required": true,
        "example": "Enciclopédia Livre"
      },
      {
        "name": "qualidade",
        "description": "AD, AB, B, C, Início ou Esboço.",
        "example": "B"
      },
      {
        "name": "importância",
        "description": "Máxima, Alta, Média ou Baixa.",
        "example": "Média"
      }
    ]
  },
  {
    "id": "tpl-arvore-categorias",
    "name": "Árvore de categorias",
    "aliases": [
      "Category tree",
      "Subcategorias"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Exibe um índice navegável de categorias e subcategorias relacionadas integradas ao Explorador de Categorias.",
    "params": [
      {
        "name": "raiz",
        "description": "Nome da categoria de topo.",
        "required": true,
        "example": "Conhecimento"
      },
      {
        "name": "subcategorias",
        "description": "Separadas por ponto e vírgula (;).",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-atleta",
    "name": "Infocaixa atleta",
    "aliases": [
      "Info/Atleta",
      "Info/Desportista",
      "Info/Futebolista"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Infocaixa esportiva para atletas profissionais com modalidade, nacionalidade, clube/equipe, posição e medalhas.",
    "params": [
      {
        "name": "nome",
        "description": "Nome desportivo.",
        "required": true,
        "example": "Atleta"
      },
      {
        "name": "imagem",
        "description": "URL opcional.",
        "example": ""
      },
      {
        "name": "modalidade",
        "description": "Futebol, atletismo, natação, tênis etc.",
        "example": ""
      },
      {
        "name": "nacionalidade",
        "description": "País representado.",
        "example": ""
      },
      {
        "name": "nascimento",
        "description": "Data e local.",
        "example": ""
      },
      {
        "name": "posição",
        "description": "Função ou especialidade.",
        "example": ""
      },
      {
        "name": "clube",
        "description": "Time atual.",
        "example": ""
      },
      {
        "name": "medalhas",
        "description": "Conquistas notáveis.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-montanha",
    "name": "Infocaixa montanha",
    "aliases": [
      "Info/Montanha",
      "Info/Pico",
      "Info/Cordilheira"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Infocaixa geográfica para picos, vulcões e cadeias montanhosas com altitude, cordilheira, localização e primeira ascensão.",
    "params": [
      {
        "name": "nome",
        "description": "Denominação oficial.",
        "required": true,
        "example": "Montanha"
      },
      {
        "name": "imagem",
        "description": "URL opcional.",
        "example": ""
      },
      {
        "name": "altitude",
        "description": "Elevação acima do nível do mar.",
        "example": ""
      },
      {
        "name": "cordilheira",
        "description": "Sistema montanhoso.",
        "example": ""
      },
      {
        "name": "localização",
        "description": "País e região.",
        "example": ""
      },
      {
        "name": "primeira_ascensão",
        "description": "Ano e montanhistas.",
        "example": ""
      },
      {
        "name": "coordenadas",
        "description": "Latitude e longitude.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-automovel",
    "name": "Infocaixa automóvel",
    "aliases": [
      "Info/Automóvel",
      "Info/Automovel",
      "Info/Carro",
      "Info/Veículo"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Ficha técnica automotiva para modelos de veículos com fabricante, período de produção, classe, motorização e transmissão.",
    "params": [
      {
        "name": "nome",
        "description": "Nome comercial.",
        "required": true,
        "example": "Automóvel"
      },
      {
        "name": "imagem",
        "description": "URL opcional.",
        "example": ""
      },
      {
        "name": "fabricante",
        "description": "Montadora.",
        "example": ""
      },
      {
        "name": "produção",
        "description": "Anos de fabricação.",
        "example": ""
      },
      {
        "name": "classe",
        "description": "Compacto, sedã, SUV, elétrico.",
        "example": ""
      },
      {
        "name": "motor",
        "description": "Combustão, híbrido ou elétrico.",
        "example": ""
      },
      {
        "name": "transmissão",
        "description": "Câmbio manual ou automático.",
        "example": ""
      },
      {
        "name": "antecessor",
        "description": "Modelos relacionados.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-estacao",
    "name": "Infocaixa estação",
    "aliases": [
      "Info/Estação",
      "Info/Estacao",
      "Info/Metrô",
      "Info/Aeroporto"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Infocaixa de transportes para estações ferroviárias, metroviárias e aeroportos com código, cidade, linhas e inauguração.",
    "params": [
      {
        "name": "nome",
        "description": "Denominação oficial.",
        "required": true,
        "example": "Estação"
      },
      {
        "name": "tipo",
        "description": "Metrô, trem, aeroporto internacional.",
        "example": ""
      },
      {
        "name": "cidade",
        "description": "Cidade e país.",
        "example": ""
      },
      {
        "name": "inauguração",
        "description": "Data de abertura.",
        "example": ""
      },
      {
        "name": "linhas",
        "description": "Rotas atendidas.",
        "example": ""
      },
      {
        "name": "plataformas",
        "description": "Quantidade estrutural.",
        "example": ""
      },
      {
        "name": "código",
        "description": "Sigla operacional.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-premio",
    "name": "Infocaixa prêmio",
    "aliases": [
      "Info/Prêmio",
      "Info/Premio",
      "Info/Prémio",
      "Info/Honraria"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Infocaixa para prêmios científicos, literários, culturais e medalhas com instituição outorgante, país e primeira edição.",
    "params": [
      {
        "name": "nome",
        "description": "Título da honraria.",
        "required": true,
        "example": "Prêmio"
      },
      {
        "name": "outorgado_por",
        "description": "Instituição concedente.",
        "example": ""
      },
      {
        "name": "país",
        "description": "Origem ou alcance.",
        "example": ""
      },
      {
        "name": "primeira_edição",
        "description": "Ano de criação.",
        "example": ""
      },
      {
        "name": "categoria",
        "description": "Ciência, literatura, cinema, paz.",
        "example": ""
      },
      {
        "name": "website",
        "description": "URL oficial.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-idioma",
    "name": "Infocaixa idioma",
    "aliases": [
      "Info/Idioma",
      "Info/Língua",
      "Info/Lingua"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Infocaixa linguística padrão com família linguística, número de falantes, países oficiais, sistema de escrita e código ISO 639.",
    "params": [
      {
        "name": "nome",
        "description": "Nome completo da língua.",
        "required": true,
        "example": "Idioma"
      },
      {
        "name": "família",
        "description": "Classificação genealógica.",
        "example": ""
      },
      {
        "name": "falantes",
        "description": "Estimativa de falantes nativos/totais.",
        "example": ""
      },
      {
        "name": "países",
        "description": "Países e territórios.",
        "example": ""
      },
      {
        "name": "escrita",
        "description": "Alfabeto ou silabário.",
        "example": ""
      },
      {
        "name": "iso639",
        "description": "ISO 639-1 / ISO 639-3.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-moeda",
    "name": "Infocaixa moeda",
    "aliases": [
      "Info/Moeda",
      "Info/Divisa"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Infocaixa econômica para moedas nacionais e internacionais com código ISO 4217, símbolo, países usuários e banco emissor.",
    "params": [
      {
        "name": "nome",
        "description": "Denominação oficial.",
        "required": true,
        "example": "Moeda"
      },
      {
        "name": "código",
        "description": "Sigla de 3 letras (BRL, EUR, USD).",
        "example": ""
      },
      {
        "name": "símbolo",
        "description": "Símbolo monetário.",
        "example": ""
      },
      {
        "name": "países",
        "description": "Territórios onde tem curso legal.",
        "example": ""
      },
      {
        "name": "banco_central",
        "description": "Autoridade monetária.",
        "example": ""
      },
      {
        "name": "subunidade",
        "description": "Fração monetária.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-texto-riscado",
    "name": "Texto riscado",
    "aliases": [
      "Strike",
      "Riscado",
      "Tachado"
    ],
    "category": "editorial",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Marca texto suprimido ou retificado (<del>) com risco horizontal para discussões editoriais e erratas.",
    "params": [
      {
        "name": "1",
        "description": "Trecho a exibir tachado.",
        "required": true,
        "example": "trecho riscado"
      }
    ]
  },
  {
    "id": "tpl-texto-sublinhado",
    "name": "Texto sublinhado",
    "aliases": [
      "Underline",
      "Sublinhado"
    ],
    "category": "editorial",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Aplica sublinhado semântico limpo a termos linguísticos, ênfases gramaticais ou citações.",
    "params": [
      {
        "name": "1",
        "description": "Trecho destacado com sublinhado.",
        "required": true,
        "example": "sublinhado"
      }
    ]
  },
  {
    "id": "tpl-texto-marcado",
    "name": "Texto marcado",
    "aliases": [
      "Highlight",
      "Mark",
      "Realçar"
    ],
    "category": "editorial",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Aplica realce visual suave (<mark>) para destacar passagens-chave em exemplos técnicos e análises textuais.",
    "params": [
      {
        "name": "1",
        "description": "Trecho a marcar.",
        "required": true,
        "example": "trecho destacado"
      }
    ]
  },
  {
    "id": "tpl-caixa-rolagem",
    "name": "Caixa de rolagem",
    "aliases": [
      "Scroll box",
      "Área de rolagem"
    ],
    "category": "editorial",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Contêiner vertical com rolagem interna limitada (overflow-y: auto) para listas longas de referências, registros ou anexos.",
    "params": [
      {
        "name": "título",
        "description": "Rótulo no topo da caixa.",
        "example": "Conteúdo com rolagem"
      },
      {
        "name": "1",
        "description": "Texto ou itens separados por quebra de linha.",
        "required": true,
        "example": "Item 1\nItem 2\nItem 3"
      }
    ]
  },
  {
    "id": "tpl-limpar-fluxo",
    "name": "Limpar fluxo",
    "aliases": [
      "Clear",
      "Quebra de flutuação"
    ],
    "category": "editorial",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Insere quebra de flutuação CSS (clear: both) para impedir que textos ou tabelas colidam com infocaixas flutuantes acima.",
    "params": []
  },
  {
    "id": "tpl-nota-explicativa",
    "name": "Nota explicativa",
    "aliases": [
      "Efn",
      "Nota curta"
    ],
    "category": "editorial",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Insere chamada sobrescrita discreta [nota] com explicação detalhada exibida na dica interativa sem poluir o parágrafo.",
    "params": [
      {
        "name": "1",
        "description": "Esclarecimento exibido no tooltip e atributo semântico.",
        "required": true,
        "example": "Esclarecimento editorial."
      },
      {
        "name": "rótulo",
        "description": "Marcador exibido nos colchetes (padrão: nota).",
        "example": "nota"
      }
    ]
  },
  {
    "id": "tpl-citar-lei",
    "name": "Citar lei",
    "aliases": [
      "Cite act",
      "Citar decreto",
      "Legislação"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Formata referências jurídicas para leis, decretos, constituições e normas oficiais com número, jurisdição e data.",
    "params": [
      {
        "name": "título",
        "description": "Ementa ou título oficial.",
        "required": true,
        "example": "Diploma Legal"
      },
      {
        "name": "número",
        "description": "Identificação oficial da lei ou decreto.",
        "example": ""
      },
      {
        "name": "jurisdição",
        "description": "País, estado ou organismo.",
        "example": "Brasil"
      },
      {
        "name": "data",
        "description": "Data oficial.",
        "example": "2026"
      },
      {
        "name": "url",
        "description": "Link para o diário oficial.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-citar-mapa",
    "name": "Citar mapa",
    "aliases": [
      "Cite map",
      "Citar cartografia"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Formata citações cartográficas para mapas, atlas e cartas topográficas com autor, escala, editora e ano.",
    "params": [
      {
        "name": "título",
        "description": "Nome da carta ou atlas.",
        "required": true,
        "example": "Mapa Cartográfico"
      },
      {
        "name": "autor",
        "description": "Instituição ou autor.",
        "example": ""
      },
      {
        "name": "escala",
        "description": "Escala numérica (ex.: 1:50 000).",
        "example": ""
      },
      {
        "name": "editora",
        "description": "Órgão publicador.",
        "example": ""
      },
      {
        "name": "ano",
        "description": "Ano de publicação.",
        "example": "2026"
      },
      {
        "name": "url",
        "description": "Link para visualização.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-citar-comunicado",
    "name": "Citar comunicado",
    "aliases": [
      "Cite press release",
      "Comunicado de imprensa"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Formata referências a notas oficiais e comunicados de imprensa institucionais.",
    "params": [
      {
        "name": "título",
        "description": "Título da nota oficial.",
        "required": true,
        "example": "Comunicado de Imprensa"
      },
      {
        "name": "organização",
        "description": "Instituição que emitiu a nota.",
        "required": true,
        "example": "Instituição"
      },
      {
        "name": "data",
        "description": "Data da publicação.",
        "example": "2026"
      },
      {
        "name": "url",
        "description": "Link oficial.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-fuso-horario",
    "name": "Fuso horário",
    "aliases": [
      "Timezone",
      "UTC"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Padroniza a exibição de fusos horários em relação ao Tempo Universal Coordenado (UTC) com indicação regional opcional.",
    "params": [
      {
        "name": "1",
        "description": "Ex.: -3, +0, +5:30, -4.",
        "required": true,
        "example": "-3"
      },
      {
        "name": "2",
        "description": "Descrição regional.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-duracao",
    "name": "Duração",
    "aliases": [
      "Duration",
      "Tempo de execução"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Formata durações de músicas, filmes e eventos esportivos em fonte tabular alinhada (<time>).",
    "params": [
      {
        "name": "h",
        "description": "Quantidade de horas.",
        "example": ""
      },
      {
        "name": "m",
        "description": "Quantidade de minutos.",
        "required": true,
        "example": "3"
      },
      {
        "name": "s",
        "description": "Quantidade de segundos.",
        "example": "30"
      }
    ]
  },
  {
    "id": "tpl-variacao-percentual",
    "name": "Variação percentual",
    "aliases": [
      "Change",
      "Delta",
      "Variação"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Calcula e exibe a variação percentual entre um valor anterior e um valor atual com sinal explícito (+ ou −).",
    "params": [
      {
        "name": "1",
        "description": "Medição final.",
        "required": true,
        "example": "120"
      },
      {
        "name": "2",
        "description": "Medição inicial (diferente de zero).",
        "required": true,
        "example": "100"
      },
      {
        "name": "3",
        "description": "Precisão numérica (padrão 1).",
        "example": "1"
      }
    ]
  },
  {
    "id": "tpl-em-uso",
    "name": "Em uso",
    "aliases": [
      "In use",
      "G-inuse",
      "Em edição ativa"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Alerta editores para evitar conflitos de edição enquanto o artigo passa por atualização intensiva e imediata.",
    "params": [
      {
        "name": "usuário",
        "description": "Nome de usuário conduzindo a revisão.",
        "required": true,
        "example": ""
      },
      {
        "name": "prazo",
        "description": "Tempo previsto de manutenção.",
        "example": "algumas horas"
      },
      {
        "name": "tema",
        "description": "Trecho ou seção em reformulação.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-prosa",
    "name": "Prosa",
    "aliases": [
      "Em formato de lista",
      "Prose",
      "Converter em prosa"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Indica que a seção está escrita apenas em tópicos e deve ser convertida para texto enciclopédico em prosa corrida.",
    "params": [
      {
        "name": "seção",
        "description": "Nome da seção com excesso de listas.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Mês/ano da sinalização.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-copidesque",
    "name": "Copidesque",
    "aliases": [
      "Copy edit",
      "Revisão ortográfica"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Solicita revisão ortográfica, gramatical e de clareza estilística sem alterar o conteúdo factual verificado.",
    "params": [
      {
        "name": "foco",
        "description": "Observação sobre estilo, pontuação ou coesão.",
        "required": true,
        "example": ""
      },
      {
        "name": "data",
        "description": "Mês/ano da marcação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-aviso-legal",
    "name": "Aviso legal",
    "aliases": [
      "Legal disclaimer",
      "Aviso jurídico"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Esclarece que informações jurídicas no verbete têm caráter estritamente enciclopédico e não substituem aconselhamento profissional.",
    "params": [
      {
        "name": "jurisdição",
        "description": "Ordenamento jurídico mencionado.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-navegacao-por-ano",
    "name": "Navegação por ano",
    "aliases": [
      "Year nav",
      "Anos",
      "Cronologia anual"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Barra de navegação sequencial exibindo links para os anos anteriores e posteriores ao ano central.",
    "params": [
      {
        "name": "ano",
        "description": "Ano numérico da página atual.",
        "required": true,
        "example": "2026"
      },
      {
        "name": "prefixo",
        "description": "Texto inserido antes de cada ano nos links.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-glossario",
    "name": "Glossário",
    "aliases": [
      "Glossary link",
      "Ver glossário"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Remissiva apontando para a definição técnica de um termo dentro de um glossário enciclopédico.",
    "params": [
      {
        "name": "artigo",
        "description": "Artigo de destino contendo o vocabulário.",
        "required": true,
        "example": "Glossário"
      },
      {
        "name": "termo",
        "description": "Verbete ou conceito específico dentro do glossário.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-arvore-genealogica",
    "name": "Árvore genealógica",
    "aliases": [
      "Family tree",
      "Genealogia",
      "Linhagem"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Diagrama limpo em três níveis mostrando antecessores, pessoa ou entidade central e descendentes/derivados.",
    "params": [
      {
        "name": "título",
        "description": "Cabeçalho da árvore genealógica.",
        "example": "Árvore genealógica"
      },
      {
        "name": "ancestrais",
        "description": "Nomes ou links separados por ·.",
        "example": ""
      },
      {
        "name": "sujeito",
        "description": "Figura ou versão principal destacada.",
        "required": true,
        "example": ""
      },
      {
        "name": "descendentes",
        "description": "Filhos, sucessores ou variantes separados por ·.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-rodovia",
    "name": "Infocaixa rodovia",
    "aliases": [
      "Info/Rodovia",
      "Infobox road"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Infocaixa viária para rodovias, autoestradas e vias expressas com extensão, início, término e jurisdição.",
    "params": [
      {
        "name": "nome",
        "description": "Código ou nome oficial da via.",
        "required": true,
        "example": "Rodovia"
      },
      {
        "name": "extensão",
        "description": "Comprimento em quilômetros ou milhas.",
        "example": ""
      },
      {
        "name": "início",
        "description": "Cidade ou entroncamento de origem.",
        "example": ""
      },
      {
        "name": "término",
        "description": "Cidade ou entroncamento de destino.",
        "example": ""
      },
      {
        "name": "jurisdição",
        "description": "Órgão responsável pela administração.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-museu",
    "name": "Infocaixa museu",
    "aliases": [
      "Info/Museu",
      "Infobox museum"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Ficha institucional para museus, galerias, pinacotecas e centros culturais com acervo, fundação e website.",
    "params": [
      {
        "name": "nome",
        "description": "Nome oficial da instituição cultural.",
        "required": true,
        "example": "Museu"
      },
      {
        "name": "localização",
        "description": "Cidade e país.",
        "example": ""
      },
      {
        "name": "fundação",
        "description": "Ano de inauguração.",
        "example": ""
      },
      {
        "name": "acervo",
        "description": "Volume ou natureza da coleção.",
        "example": ""
      },
      {
        "name": "website",
        "description": "URL institucional.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-escritor",
    "name": "Infocaixa escritor",
    "aliases": [
      "Info/Escritor",
      "Infobox writer"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Ficha biográfica especializada para escritores, romancistas, poetas e ensaístas.",
    "params": [
      {
        "name": "nome",
        "description": "Nome pelo qual o escritor é conhecido.",
        "required": true,
        "example": "Escritor(a)"
      },
      {
        "name": "nascimento",
        "description": "Data de nascimento.",
        "example": ""
      },
      {
        "name": "nacionalidade",
        "description": "País de origem.",
        "example": ""
      },
      {
        "name": "gênero",
        "description": "Romance, poesia, dramaturgia, ensaio.",
        "example": ""
      },
      {
        "name": "movimento",
        "description": "Escola ou estética associada.",
        "example": ""
      },
      {
        "name": "obras",
        "description": "Títulos mais influentes.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-navio",
    "name": "Infocaixa navio",
    "aliases": [
      "Info/Navio",
      "Infobox ship",
      "Infocaixa embarcação"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Ficha técnica naval para navios, embarcações históricas, fragatas e navios de pesquisa.",
    "params": [
      {
        "name": "nome",
        "description": "Nome oficial ou prefixo naval.",
        "required": true,
        "example": "Embarcação"
      },
      {
        "name": "tipo",
        "description": "Navio de pesquisa, fragata, transatlântico.",
        "example": ""
      },
      {
        "name": "operador",
        "description": "Marinha ou empresa operadora.",
        "example": ""
      },
      {
        "name": "comprimento",
        "description": "Eslora total em metros.",
        "example": ""
      },
      {
        "name": "lançamento",
        "description": "Ano de lançamento ao mar.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-hospital",
    "name": "Infocaixa hospital",
    "aliases": [
      "Info/Hospital",
      "Infobox hospital"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Ficha técnica para hospitais, clínicas universitárias e complexos de saúde.",
    "params": [
      {
        "name": "nome",
        "description": "Nome institucional.",
        "required": true,
        "example": "Hospital"
      },
      {
        "name": "localização",
        "description": "Cidade e estado.",
        "example": ""
      },
      {
        "name": "leitos",
        "description": "Capacidade de internação.",
        "example": ""
      },
      {
        "name": "especialidades",
        "description": "Atendimento geral, trauma, ensino.",
        "example": ""
      },
      {
        "name": "fundação",
        "description": "Ano de inauguração.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-caixa-de-citacao",
    "name": "Caixa de citação",
    "aliases": [
      "Quote box",
      "Citação destacada"
    ],
    "category": "editorial",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Caixa de destaque editorial para trechos históricos ou declarações literais com alinhamento configurável.",
    "params": [
      {
        "name": "texto",
        "description": "Trecho literal da citação.",
        "required": true,
        "example": "Citação editorial destacada."
      },
      {
        "name": "autor",
        "description": "Autor da frase ou declaração.",
        "example": ""
      },
      {
        "name": "fonte",
        "description": "Obra, entrevista ou documento.",
        "example": ""
      },
      {
        "name": "alinhamento",
        "description": "esquerda, centro ou direita.",
        "example": "centro"
      }
    ]
  },
  {
    "id": "tpl-etimologia",
    "name": "Etimologia",
    "aliases": [
      "Origem do termo",
      "Etymology"
    ],
    "category": "editorial",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Formata inline a raiz etimológica de um termo indicando idioma de origem e étimo.",
    "params": [
      {
        "name": "1",
        "description": "Língua original (grego, latim, árabe).",
        "required": true,
        "example": "latim"
      },
      {
        "name": "2",
        "description": "Grafia histórica ou raiz original.",
        "required": true,
        "example": "termo"
      },
      {
        "name": "3",
        "description": "Sentido original resumido.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-etiqueta-de-versao",
    "name": "Etiqueta de versão",
    "aliases": [
      "Release badge",
      "Desde a versão",
      "Since version"
    ],
    "category": "editorial",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Selo inline indicando em qual versão de software, norma ou protocolo um recurso foi introduzido.",
    "params": [
      {
        "name": "1",
        "description": "Identificador semântico ou release.",
        "required": true,
        "example": "v1.0"
      },
      {
        "name": "status",
        "description": "estável, beta ou obsoleto.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-nota-de-traducao",
    "name": "Nota de tradução",
    "aliases": [
      "Tradução literal",
      "Lit",
      "Literalmente"
    ],
    "category": "editorial",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Indica a tradução literal (\"lit.\") de termos estrangeiros, expressões idiomáticas ou topônimos.",
    "params": [
      {
        "name": "1",
        "description": "Tradução palavra por palavra do termo.",
        "required": true,
        "example": "tradução literal"
      },
      {
        "name": "idioma",
        "description": "Idioma de partida.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-citar-relatorio",
    "name": "Citar relatório",
    "aliases": [
      "Cite report",
      "Citar informe"
    ],
    "category": "dados",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Formata referência padronizada para relatórios técnicos, documentos institucionais e pareceres anuais.",
    "params": [
      {
        "name": "autor",
        "description": "Órgão ou autores responsáveis.",
        "example": ""
      },
      {
        "name": "título",
        "description": "Título completo da publicação.",
        "required": true,
        "example": "Relatório Técnico"
      },
      {
        "name": "número",
        "description": "Código de série técnica.",
        "example": ""
      },
      {
        "name": "ano",
        "description": "Ano de publicação.",
        "example": ""
      },
      {
        "name": "url",
        "description": "Link direto para o PDF ou portal.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-citar-software",
    "name": "Citar software",
    "aliases": [
      "Cite software"
    ],
    "category": "dados",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Referência bibliográfica estruturada para sistemas, bibliotecas, pacotes ou códigos-fonte publicados.",
    "params": [
      {
        "name": "título",
        "description": "Título oficial da aplicação ou biblioteca.",
        "required": true,
        "example": "Software"
      },
      {
        "name": "desenvolvedor",
        "description": "Mantenedor ou desenvolvedor.",
        "example": ""
      },
      {
        "name": "versão",
        "description": "Número de lançamento ou tag.",
        "example": ""
      },
      {
        "name": "ano",
        "description": "Ano da versão.",
        "example": ""
      },
      {
        "name": "url",
        "description": "Endereço canônico do software.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-citar-patente",
    "name": "Citar patente",
    "aliases": [
      "Cite patent",
      "Patente"
    ],
    "category": "dados",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Citação padronizada de registro de patente industrial ou de invenção com número oficial e titular.",
    "params": [
      {
        "name": "número",
        "description": "Código oficial no INPI, USPTO ou EPO.",
        "required": true,
        "example": "BR 10 2025 000001"
      },
      {
        "name": "título",
        "description": "Nome registrado no depósito.",
        "required": true,
        "example": "Patente registrada"
      },
      {
        "name": "titular",
        "description": "Autor ou organização detentora.",
        "example": ""
      },
      {
        "name": "ano",
        "description": "Ano do registro ou depósito.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-oclc",
    "name": "OCLC",
    "aliases": [
      "WorldCat",
      "Oclc"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Gera identificador bibliográfico inline vinculado ao catálogo mundial WorldCat (OCLC).",
    "params": [
      {
        "name": "1",
        "description": "Identificador numérico do catálogo WorldCat.",
        "required": true,
        "example": "1023456789"
      },
      {
        "name": "título",
        "description": "Descrição curta adicional.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-sem-categoria",
    "name": "Falta de categorização",
    "aliases": [
      "Sem categoria",
      "Uncategorized",
      "Categorizar"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Sinaliza que a página ainda não foi associada a nenhuma categoria temática da enciclopédia.",
    "params": [
      {
        "name": "tema",
        "description": "Sugestão de árvore de categorias.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Mês/ano da marcação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-tom-ensaistico",
    "name": "Tom ensaístico",
    "aliases": [
      "Essay-like",
      "Ensaio",
      "Tom opinativo"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Indica que o texto adota tom dissertativo, reflexivo ou opinativo incompatível com o estilo enciclopédico neutro.",
    "params": [
      {
        "name": "seção",
        "description": "Seção onde o tom opinativo ocorre.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Mês/ano da marcação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-muito-longo",
    "name": "Muito longo",
    "aliases": [
      "Very long",
      "Longo demais",
      "Extenso demais"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Alerta que o artigo ficou extenso demais para leitura fluida e recomenda desmembrar subseções em verbetes próprios.",
    "params": [
      {
        "name": "tamanho",
        "description": "Tamanho estimado ou número de palavras.",
        "example": ""
      },
      {
        "name": "sugestão",
        "description": "Indicação de seções a condensar.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Mês/ano da marcação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-enredo",
    "name": "Enredo longo",
    "aliases": [
      "Plot",
      "Sinopse longa",
      "Resumo de enredo"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Indica que o resumo do enredo ou sinopse da obra está excessivamente detalhado em relação às demais seções.",
    "params": [
      {
        "name": "seção",
        "description": "Nome da seção de enredo.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Mês/ano da marcação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-aviso-ficcao",
    "name": "Aviso de ficção",
    "aliases": [
      "In-universe",
      "Universo ficcional",
      "Ficção"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Solicita reescrever o verbete a partir de uma perspectiva externa do mundo real, evitando tratar elementos ficcionais como reais.",
    "params": [
      {
        "name": "obra",
        "description": "Título da franquia ou obra ficcional.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Mês/ano da marcação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-navegacao-por-seculo",
    "name": "Navegação por século",
    "aliases": [
      "Century nav",
      "Séculos",
      "Cronologia secular"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Barra de navegação cronológica ligando séculos adjacentes em algarismos romanos.",
    "params": [
      {
        "name": "século",
        "description": "Número inteiro do século (ex.: 19, 20, 21).",
        "required": true,
        "example": "21"
      },
      {
        "name": "prefixo",
        "description": "Texto prefixado aos links.",
        "example": "Século "
      }
    ]
  },
  {
    "id": "tpl-mapa-de-rota",
    "name": "Mapa de rota",
    "aliases": [
      "Routemap",
      "BS-map",
      "Trajeto"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Diagrama esquemático de estações, paradas ou entroncamentos ao longo de uma linha ferroviária, rodovia ou hidrovia.",
    "params": [
      {
        "name": "título",
        "description": "Título do traçado.",
        "required": true,
        "example": "Traçado principal"
      },
      {
        "name": "origem",
        "description": "Ponto inicial da rota.",
        "example": ""
      },
      {
        "name": "paradas",
        "description": "Lista separada por ponto e vírgula (;).",
        "required": true,
        "example": "Estação A; Estação B"
      },
      {
        "name": "destino",
        "description": "Ponto final da rota.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-barra-topo",
    "name": "Barra de predefinição",
    "aliases": [
      "Navbar",
      "Tnavbar",
      "Links de predefinição"
    ],
    "category": "navegacao",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Exibe os mini-atalhos V · D · E (Ver, Discussão, Editar) para manutenção rápida de uma predefinição.",
    "params": [
      {
        "name": "1",
        "description": "Nome alvo no namespace Predefinição:.",
        "required": true,
        "example": "Navbox"
      },
      {
        "name": "rótulo",
        "description": "Texto introdutório exibido antes dos atalhos.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-redirecionamento",
    "name": "Redirecionamento suave",
    "aliases": [
      "Soft redirect",
      "Redir suave",
      "Categoria redirecionada"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Caixa de redirecionamento suave indicando a página ou categoria recomendada para o leitor seguir manualmente.",
    "params": [
      {
        "name": "destino",
        "description": "Artigo ou categoria para onde encaminhar o leitor.",
        "required": true,
        "example": "Página Principal"
      },
      {
        "name": "motivo",
        "description": "Explicação breve do redirecionamento.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-ilha",
    "name": "Infocaixa ilha",
    "aliases": [
      "Info/Ilha",
      "Infobox island"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Ficha geográfica para ilhas, atóis e arquipélagos com área, população e país.",
    "params": [
      {
        "name": "nome",
        "description": "Designação geográfica oficial.",
        "required": true,
        "example": "Ilha"
      },
      {
        "name": "arquipélago",
        "description": "Grupo insular ou mar adjacente.",
        "example": ""
      },
      {
        "name": "área",
        "description": "Superfície em km².",
        "example": ""
      },
      {
        "name": "população",
        "description": "Total de habitantes.",
        "example": ""
      },
      {
        "name": "país",
        "description": "Soberania nacional.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-ponte",
    "name": "Infocaixa ponte",
    "aliases": [
      "Info/Ponte",
      "Infobox bridge"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Ficha de engenharia civil para pontes, viadutos e passarelas com vão, curso transposto e inauguração.",
    "params": [
      {
        "name": "nome",
        "description": "Nome oficial da estrutura.",
        "required": true,
        "example": "Ponte"
      },
      {
        "name": "atravessa",
        "description": "Rio, baía, vale ou via transposta.",
        "example": ""
      },
      {
        "name": "localização",
        "description": "Cidade/estado.",
        "example": ""
      },
      {
        "name": "comprimento",
        "description": "Extensão da estrutura.",
        "example": ""
      },
      {
        "name": "inauguração",
        "description": "Ano de abertura ao tráfego.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-usina",
    "name": "Infocaixa usina",
    "aliases": [
      "Info/Usina",
      "Infobox power station",
      "Infocaixa central elétrica"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Ficha energética para usinas hidrelétricas, solares, eólicas e termelétricas com potência instalada.",
    "params": [
      {
        "name": "nome",
        "description": "Nome oficial da central geradora.",
        "required": true,
        "example": "Usina"
      },
      {
        "name": "tipo",
        "description": "Hidrelétrica, solar, eólica, nuclear.",
        "example": ""
      },
      {
        "name": "potência",
        "description": "Capacidade em MW ou GW.",
        "example": ""
      },
      {
        "name": "país",
        "description": "Localização nacional.",
        "example": ""
      },
      {
        "name": "inauguração",
        "description": "Ano de início da geração.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-telescopio",
    "name": "Infocaixa telescópio",
    "aliases": [
      "Info/Telescópio",
      "Info/Telescopio",
      "Infobox telescope"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Ficha astronômica para observatórios e telescópios ópticos, de rádio ou espaciais.",
    "params": [
      {
        "name": "nome",
        "description": "Designação oficial do instrumento.",
        "required": true,
        "example": "Telescópio"
      },
      {
        "name": "tipo",
        "description": "Óptico, radiotelescópio, infravermelho.",
        "example": ""
      },
      {
        "name": "abertura",
        "description": "Espelho principal ou antena.",
        "example": ""
      },
      {
        "name": "localização",
        "description": "Observatório terrestre ou órbita.",
        "example": ""
      },
      {
        "name": "operação",
        "description": "Ano de entrada em serviço.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-revista",
    "name": "Infocaixa revista",
    "aliases": [
      "Info/Revista",
      "Infobox journal",
      "Infocaixa periódico científico"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Ficha bibliográfica para revistas científicas, periódicos acadêmicos e jornais especializados.",
    "params": [
      {
        "name": "título",
        "description": "Nome oficial da publicação.",
        "required": true,
        "example": "Periódico"
      },
      {
        "name": "área",
        "description": "Campo científico coberto.",
        "example": ""
      },
      {
        "name": "editora",
        "description": "Instituição publicadora.",
        "example": ""
      },
      {
        "name": "frequência",
        "description": "Semanal, mensal, trimestral.",
        "example": ""
      },
      {
        "name": "issn",
        "description": "Código internacional de publicação seriada.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-teatro",
    "name": "Infocaixa teatro",
    "aliases": [
      "Info/Teatro",
      "Infobox theatre",
      "Infobox venue"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Ficha arquitetônica e cultural para teatros, casas de ópera, auditórios e salas de concerto.",
    "params": [
      {
        "name": "nome",
        "description": "Nome oficial da casa de espetáculos.",
        "required": true,
        "example": "Teatro"
      },
      {
        "name": "localização",
        "description": "Cidade e país.",
        "example": ""
      },
      {
        "name": "capacidade",
        "description": "Lotação máxima de espectadores.",
        "example": ""
      },
      {
        "name": "inauguração",
        "description": "Ano de abertura.",
        "example": ""
      },
      {
        "name": "arquiteto",
        "description": "Responsável pelo projeto.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-ruby",
    "name": "Ruby",
    "aliases": [
      "Furigana",
      "Anotação fonética",
      "Rubi"
    ],
    "category": "editorial",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Renderiza anotação ruby/furigana acima de caracteres ou termos estrangeiros para guia de leitura.",
    "params": [
      {
        "name": "1",
        "description": "Caracteres ou palavra principal.",
        "required": true,
        "example": "漢字"
      },
      {
        "name": "2",
        "description": "Guia fonético exibido acima do termo.",
        "required": true,
        "example": "かんじ"
      }
    ]
  },
  {
    "id": "tpl-amostra-cor",
    "name": "Amostra de cor",
    "aliases": [
      "Color box",
      "Color swatch",
      "Cor"
    ],
    "category": "editorial",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Exibe um quadrado de amostra visual com cor hexadecimal validada e código ou rótulo opcional.",
    "params": [
      {
        "name": "1",
        "description": "Hexadecimal (#RRGGBB) ou nome CSS básico.",
        "required": true,
        "example": "#2563eb"
      },
      {
        "name": "rótulo",
        "description": "Nome descritivo da cor.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-formula-quimica",
    "name": "Fórmula química",
    "aliases": [
      "Chem",
      "Chem2",
      "Química"
    ],
    "category": "editorial",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Formata fórmulas químicas inline convertendo índices numéricos em subscrito e cargas iônicas em sobrescrito.",
    "params": [
      {
        "name": "1",
        "description": "Composto químico (ex.: H2O, H2SO4, Ca^2+).",
        "required": true,
        "example": "H2O"
      }
    ]
  },
  {
    "id": "tpl-botao",
    "name": "Botão",
    "aliases": [
      "Button",
      "UI button",
      "Botão UI"
    ],
    "category": "editorial",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Representa graficamente um botão de interface em guias, tutoriais e páginas de ajuda.",
    "params": [
      {
        "name": "1",
        "description": "Rótulo exibido no botão simulado.",
        "required": true,
        "example": "Confirmar"
      },
      {
        "name": "cor",
        "description": "neutral, blue, emerald ou rose.",
        "example": "neutral"
      }
    ]
  },
  {
    "id": "tpl-verificar-fonte",
    "name": "Verificar fonte",
    "aliases": [
      "Verify source",
      "Checar fonte",
      "Verificação necessária"
    ],
    "category": "editorial",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Marcador sobrescrito solicitando conferência se a fonte citada confirma integralmente a afirmação do trecho.",
    "params": [
      {
        "name": "motivo",
        "description": "Observação sobre a divergência a conferir.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Mês/ano da marcação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-arquivo-web",
    "name": "Arquivo web",
    "aliases": [
      "Wayback",
      "Webarchive",
      "Arquivo da web"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Exibe selo de preservação digital com link seguro para cópia arquivada (Wayback Machine / arquivo web).",
    "params": [
      {
        "name": "url",
        "description": "Endereço HTTP(S) completo no arquivo digital.",
        "required": true,
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da captura preservada.",
        "example": ""
      },
      {
        "name": "título",
        "description": "Título descritivo do arquivo.",
        "example": "Arquivado"
      }
    ]
  },
  {
    "id": "tpl-citar-discurso",
    "name": "Citar discurso",
    "aliases": [
      "Cite speech",
      "Citar palestra"
    ],
    "category": "dados",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Formata referência bibliográfica para discursos, palestras, aulas magnas e pronunciamentos públicos.",
    "params": [
      {
        "name": "título",
        "description": "Nome da palestra ou pronunciamento.",
        "required": true,
        "example": "Discurso"
      },
      {
        "name": "orador",
        "description": "Nome de quem proferiu a fala.",
        "required": true,
        "example": "Orador"
      },
      {
        "name": "evento",
        "description": "Conferência, congresso ou sessão.",
        "example": ""
      },
      {
        "name": "local",
        "description": "Cidade ou instituição.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Ano ou data completa.",
        "example": ""
      },
      {
        "name": "url",
        "description": "Link de transcrição ou vídeo.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-citar-entrevista",
    "name": "Citar entrevista",
    "aliases": [
      "Cite interview",
      "Entrevista"
    ],
    "category": "dados",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Referência bibliográfica estruturada para entrevistas publicadas em jornais, revistas, rádio ou vídeo.",
    "params": [
      {
        "name": "entrevistado",
        "description": "Pessoa entrevistada.",
        "required": true,
        "example": "Entrevistado"
      },
      {
        "name": "título",
        "description": "Título publicado.",
        "required": true,
        "example": "Entrevista"
      },
      {
        "name": "entrevistador",
        "description": "Jornalista ou pesquisador.",
        "example": ""
      },
      {
        "name": "veículo",
        "description": "Jornal, emissora ou revista.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Ano ou data completa.",
        "example": ""
      },
      {
        "name": "url",
        "description": "Link para a entrevista.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-bibcode",
    "name": "Bibcode",
    "aliases": [
      "ADS",
      "Astrophysics Data System"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Gera identificador acadêmico Bibcode com link direto ao sistema NASA Astrophysics Data System (ADS).",
    "params": [
      {
        "name": "1",
        "description": "Identificador alfanumérico de 19 caracteres.",
        "required": true,
        "example": "2024ApJ...960...12A"
      },
      {
        "name": "título",
        "description": "Texto curto complementar.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-lccn",
    "name": "LCCN",
    "aliases": [
      "Library of Congress",
      "Lccn"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Gera identificador catalográfico vinculado ao registro oficial da Biblioteca do Congresso (Library of Congress).",
    "params": [
      {
        "name": "1",
        "description": "Código alfanumérico da Library of Congress.",
        "required": true,
        "example": "n79021164"
      },
      {
        "name": "título",
        "description": "Descrição complementar.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-revisao-especialista",
    "name": "Revisão por especialista",
    "aliases": [
      "Expert needed",
      "Especialista",
      "Revisão técnica"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Solicita revisão de conteúdo técnico por um editor com domínio especializado na área temática.",
    "params": [
      {
        "name": "área",
        "description": "Disciplina técnica necessária.",
        "example": ""
      },
      {
        "name": "motivo",
        "description": "Trecho ou conceito a revisar.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Mês/ano da marcação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-anacronismo",
    "name": "Contexto temporal",
    "aliases": [
      "Time-context",
      "Anacronismo",
      "Cronologia confusa"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Alerta que o texto usa expressões relativas como \"atualmente\" ou \"recentemente\" sem datas absolutas ou marcos temporais claros.",
    "params": [
      {
        "name": "trecho",
        "description": "Local onde faltam datas absolutas.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Mês/ano da marcação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-excesso-citacoes",
    "name": "Excesso de citações",
    "aliases": [
      "Over-quotation",
      "Muitas citações",
      "Citação excessiva"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Indica que o verbete depende excessivamente de transcrições literais e deve parafrasear as fontes em prosa própria.",
    "params": [
      {
        "name": "seção",
        "description": "Seção com acúmulo de citações diretas.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Mês/ano da marcação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-traducao-incompleta",
    "name": "Tradução incompleta",
    "aliases": [
      "Incomplete translation",
      "Falta traduzir",
      "Trecho não traduzido"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Sinaliza que ainda restam parágrafos, legendas ou termos sem tradução para o português.",
    "params": [
      {
        "name": "idioma",
        "description": "Língua do texto ainda não vertido.",
        "example": ""
      },
      {
        "name": "seção",
        "description": "Trecho onde há texto estrangeiro.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Mês/ano da marcação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-sem-notas-rodape",
    "name": "Sem notas de rodapé",
    "aliases": [
      "No footnotes",
      "Referências sem notas",
      "Notas no texto"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Indica que há bibliografia listada no final do artigo, porém sem chamadas em linha conectando cada afirmação à fonte.",
    "params": [
      {
        "name": "artigo",
        "description": "Artigo ou seção afetada.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Mês/ano da marcação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-navegacao-por-decada",
    "name": "Navegação por década",
    "aliases": [
      "Decade nav",
      "Décadas",
      "Cronologia decenal"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Barra de navegação sequencial exibindo links para as décadas imediatamente anteriores e posteriores.",
    "params": [
      {
        "name": "década",
        "description": "Ano inicial da década (ex.: 1980, 1990, 2000).",
        "required": true,
        "example": "2020"
      },
      {
        "name": "prefixo",
        "description": "Texto inserido antes da década nos links.",
        "example": "Década de "
      }
    ]
  },
  {
    "id": "tpl-categoria-principal",
    "name": "Artigo principal da categoria",
    "aliases": [
      "Cat main",
      "Category main",
      "Categoria principal"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Nota de topo utilizada em páginas de categoria para destacar o verbete enciclopédico central sobre o tema.",
    "params": [
      {
        "name": "artigo",
        "description": "Título exato do verbete de referência.",
        "required": true,
        "example": "Artigo Principal"
      },
      {
        "name": "título",
        "description": "Texto alternativo para o link.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-subpaginas",
    "name": "Ver subpáginas",
    "aliases": [
      "Subpages",
      "Lista de subpáginas",
      "PrefixIndex"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Exibe um painel estruturado com links diretos para subpáginas vinculadas a uma página raiz.",
    "params": [
      {
        "name": "raiz",
        "description": "Título base das subpáginas.",
        "required": true,
        "example": "Página"
      },
      {
        "name": "itens",
        "description": "Lista de sufixos separados por ponto e vírgula (;).",
        "example": "Arquivo; Discussão"
      }
    ]
  },
  {
    "id": "tpl-serie-artigos",
    "name": "Série de artigos",
    "aliases": [
      "Part of a series",
      "Parte da série",
      "Série temática"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Caixa lateral de navegação temática ligando todos os verbetes pertencentes a uma mesma série enciclopédica.",
    "params": [
      {
        "name": "título",
        "description": "Nome geral da coleção de artigos.",
        "required": true,
        "example": "Série Temática"
      },
      {
        "name": "itens",
        "description": "Lista de verbetes separados por ponto e vírgula (;).",
        "required": true,
        "example": "Introdução; Desenvolvimento"
      },
      {
        "name": "atual",
        "description": "Item destacado como página corrente.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-aeroporto",
    "name": "Infocaixa aeroporto",
    "aliases": [
      "Infobox airport",
      "Info/Aeródromo",
      "Ficha de aeroporto"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Ficha técnica aeroportuária com códigos IATA/ICAO, cidade servida, pistas e ano de inauguração.",
    "params": [
      {
        "name": "nome",
        "description": "Designação oficial do aeródromo.",
        "required": true,
        "example": "Aeroporto"
      },
      {
        "name": "iata",
        "description": "Sigla de 3 letras.",
        "example": ""
      },
      {
        "name": "icao",
        "description": "Sigla de 4 letras.",
        "example": ""
      },
      {
        "name": "cidade",
        "description": "Município ou região metropolitana.",
        "example": ""
      },
      {
        "name": "pistas",
        "description": "Quantidade e comprimento.",
        "example": ""
      },
      {
        "name": "inauguração",
        "description": "Ano de abertura.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-ferrovia",
    "name": "Infocaixa ferrovia",
    "aliases": [
      "Info/Ferrovia",
      "Infobox rail line",
      "Infobox railway"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Ficha técnica ferroviária para linhas de trem, ferrovias regionais e corredores sobre trilhos.",
    "params": [
      {
        "name": "nome",
        "description": "Designação oficial da linha.",
        "required": true,
        "example": "Ferrovia"
      },
      {
        "name": "extensão",
        "description": "Comprimento total da via.",
        "example": ""
      },
      {
        "name": "bitola",
        "description": "Largura entre trilhos.",
        "example": ""
      },
      {
        "name": "estações",
        "description": "Número de paradas.",
        "example": ""
      },
      {
        "name": "inauguração",
        "description": "Ano de abertura.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-vulcao",
    "name": "Infocaixa vulcão",
    "aliases": [
      "Info/Vulcão",
      "Info/Vulcao",
      "Infobox volcano"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Ficha geológica para vulcões, caldeiras e estratovulcões com altitude, tipo e última erupção.",
    "params": [
      {
        "name": "nome",
        "description": "Nome geográfico oficial.",
        "required": true,
        "example": "Vulcão"
      },
      {
        "name": "altitude",
        "description": "Elevação em metros.",
        "example": ""
      },
      {
        "name": "país",
        "description": "Localização nacional.",
        "example": ""
      },
      {
        "name": "tipo",
        "description": "Estratovulcão, vulcão-escudo, caldeira.",
        "example": ""
      },
      {
        "name": "última_erupção",
        "description": "Data ou ano da erupção mais recente.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-lago",
    "name": "Infocaixa lago",
    "aliases": [
      "Info/Lago",
      "Infobox lake"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Ficha hidrográfica para lagos, lagoas e reservatórios naturais com área, profundidade e afluentes.",
    "params": [
      {
        "name": "nome",
        "description": "Topônimo oficial.",
        "required": true,
        "example": "Lago"
      },
      {
        "name": "área",
        "description": "Superfície em km².",
        "example": ""
      },
      {
        "name": "profundidade",
        "description": "Profundidade média ou máxima.",
        "example": ""
      },
      {
        "name": "país",
        "description": "Territórios banhados.",
        "example": ""
      },
      {
        "name": "afluentes",
        "description": "Rios tributários.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-satelite",
    "name": "Infocaixa satélite",
    "aliases": [
      "Info/Satélite",
      "Info/Satelite",
      "Infobox satellite"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Ficha aeroespacial para satélites artificiais, sondas e missões espaciais com agência, lançamento e órbita.",
    "params": [
      {
        "name": "nome",
        "description": "Designação oficial.",
        "required": true,
        "example": "Satélite"
      },
      {
        "name": "agência",
        "description": "Organização responsável.",
        "example": ""
      },
      {
        "name": "lançamento",
        "description": "Data do lançamento orbital.",
        "example": ""
      },
      {
        "name": "órbita",
        "description": "LEO, GEO, heliocêntrica.",
        "example": ""
      },
      {
        "name": "duração",
        "description": "Tempo de operação.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-partido",
    "name": "Infocaixa partido político",
    "aliases": [
      "Info/Partido político",
      "Info/Partido politico",
      "Infobox political party"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Ficha institucional para partidos e movimentos políticos com sigla, espectro/ideologia, fundação e país.",
    "params": [
      {
        "name": "nome",
        "description": "Denominação oficial.",
        "required": true,
        "example": "Partido Político"
      },
      {
        "name": "sigla",
        "description": "Abreviatura partidária.",
        "example": ""
      },
      {
        "name": "ideologia",
        "description": "Linhas programáticas principais.",
        "example": ""
      },
      {
        "name": "fundação",
        "description": "Data ou ano de registro.",
        "example": ""
      },
      {
        "name": "país",
        "description": "Jurisdição eleitoral.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-spoiler-inline",
    "name": "Revelação oculta",
    "aliases": [
      "Inline spoiler",
      "Texto velado",
      "Spoiler inline"
    ],
    "category": "editorial",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Oculta um trecho curto de revelação de enredo dentro de um componente expansível interativo (<details>).",
    "params": [
      {
        "name": "1",
        "description": "Informação sensível revelada apenas ao clicar.",
        "required": true,
        "example": "Texto oculto"
      },
      {
        "name": "aviso",
        "description": "Texto visível antes de abrir.",
        "example": "Spoiler"
      }
    ]
  },
  {
    "id": "tpl-lista-ordenada",
    "name": "Lista ordenada",
    "aliases": [
      "Ordered list",
      "Olist",
      "Lista numerada"
    ],
    "category": "editorial",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Renderiza lista numerada limpa dentro de tabelas, infocaixas ou blocos sem quebrar o alinhamento Wikitext.",
    "params": [
      {
        "name": "1",
        "description": "Elementos separados por ponto e vírgula (;).",
        "required": true,
        "example": "Primeiro item; Segundo item"
      },
      {
        "name": "início",
        "description": "Valor inicial da numeração.",
        "example": "1"
      }
    ]
  },
  {
    "id": "tpl-caixa-formula",
    "name": "Caixa de fórmula",
    "aliases": [
      "Mathbox",
      "Equation box",
      "Equação destacada"
    ],
    "category": "editorial",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Destaca equações matemáticas ou físicas centralizadas com número de referência lateral e legenda explicativa.",
    "params": [
      {
        "name": "equação",
        "description": "Fórmula destacada.",
        "required": true,
        "example": "E = mc²"
      },
      {
        "name": "rótulo",
        "description": "Identificador à direita (ex.: (1), Eq. 2).",
        "example": ""
      },
      {
        "name": "descrição",
        "description": "Explicação das variáveis.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-citacao-bloco",
    "name": "Citação em bloco",
    "aliases": [
      "Blockquote",
      "Citação recuada"
    ],
    "category": "editorial",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Bloco tipográfico recuado com fonte serifada para trechos longos de documentos históricos ou obras literárias.",
    "params": [
      {
        "name": "texto",
        "description": "Parágrafo integral da citação.",
        "required": true,
        "example": "Texto citado em bloco."
      },
      {
        "name": "autor",
        "description": "Autoria do trecho.",
        "example": ""
      },
      {
        "name": "obra",
        "description": "Título ou página de origem.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-codigo-bloco",
    "name": "Bloco de código",
    "aliases": [
      "Code block",
      "Source",
      "Código fonte"
    ],
    "category": "editorial",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Exibe snippet de código formatado em bloco monoespaçado com etiqueta opcional de linguagem.",
    "params": [
      {
        "name": "código",
        "description": "Trecho de código a exibir.",
        "required": true,
        "example": "console.log(\"Wiki\");"
      },
      {
        "name": "linguagem",
        "description": "Rótulo da linguagem exibido no cabeçalho.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-citar-audio",
    "name": "Citar áudio",
    "aliases": [
      "Cite audio",
      "Citar gravação",
      "Citar album"
    ],
    "category": "dados",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Formata referência bibliográfica para álbuns musicais, discos, faixas gravadas e registros sonoros.",
    "params": [
      {
        "name": "título",
        "description": "Nome do álbum ou faixa.",
        "required": true,
        "example": "Gravação Sonora"
      },
      {
        "name": "autor",
        "description": "Artista principal.",
        "required": true,
        "example": "Artista"
      },
      {
        "name": "gravadora",
        "description": "Selo fonográfico.",
        "example": ""
      },
      {
        "name": "ano",
        "description": "Ano de lançamento.",
        "example": ""
      },
      {
        "name": "url",
        "description": "Link oficial de catálogo ou acervo.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-citar-documento",
    "name": "Citar documento oficial",
    "aliases": [
      "Cite document",
      "Citar ata",
      "Documento oficial"
    ],
    "category": "dados",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Citação estruturada para atas, ofícios, pareceres técnicos e resoluções administrativas arquivadas.",
    "params": [
      {
        "name": "título",
        "description": "Descrição oficial do registro.",
        "required": true,
        "example": "Documento Oficial"
      },
      {
        "name": "órgão",
        "description": "Instituição ou conselho responsável.",
        "required": true,
        "example": "Instituição"
      },
      {
        "name": "protocolo",
        "description": "Código arquivístico.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Ano ou data completa.",
        "example": ""
      },
      {
        "name": "url",
        "description": "Link para o documento digitalizado.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-handle",
    "name": "Handle",
    "aliases": [
      "HDL",
      "Hdl"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Gera identificador persistente Handle System vinculado diretamente ao resolvedor hdl.handle.net.",
    "params": [
      {
        "name": "1",
        "description": "Prefixo/sufixo do identificador (ex.: 10183/12345).",
        "required": true,
        "example": "10183/12345"
      },
      {
        "name": "título",
        "description": "Descrição complementar.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-s2cid",
    "name": "S2CID",
    "aliases": [
      "Semantic Scholar",
      "S2cid"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Gera identificador acadêmico inline vinculado ao corpus científico Semantic Scholar (S2CID).",
    "params": [
      {
        "name": "1",
        "description": "Número identificador do artigo no Semantic Scholar.",
        "required": true,
        "example": "215416146"
      },
      {
        "name": "título",
        "description": "Descrição curta adicional.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-ssrn",
    "name": "SSRN",
    "aliases": [
      "Ssrn",
      "Social Science Research Network"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Gera identificador acadêmico vinculado ao repositório de ciências sociais e economia SSRN.",
    "params": [
      {
        "name": "1",
        "description": "Identificador numérico do abstract no SSRN.",
        "required": true,
        "example": "4123456"
      },
      {
        "name": "título",
        "description": "Descrição curta adicional.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-equilibrio-fontes",
    "name": "Peso indevido",
    "aliases": [
      "Undue weight",
      "Equilíbrio de fontes",
      "Desequilíbrio"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Alerta que o verbete ou seção concede destaque desproporcional a pontos de vista minoritários em relação às fontes fiáveis.",
    "params": [
      {
        "name": "seção",
        "description": "Seção afetada pelo desequilíbrio de cobertura.",
        "example": ""
      },
      {
        "name": "motivo",
        "description": "Explicação sucinta do peso indevido.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Mês/ano da marcação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-falta-introducao",
    "name": "Falta de introdução",
    "aliases": [
      "Lead missing",
      "Sem introdução",
      "Introdução ausente"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Sinaliza artigo que carece de seção introdutória clara definindo o assunto antes dos subtópicos.",
    "params": [
      {
        "name": "tema",
        "description": "Assunto que deve ser definido no parágrafo inicial.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Mês/ano da marcação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-texto-em-topicos",
    "name": "Texto em tópicos",
    "aliases": [
      "Prose timeline",
      "Formato de tópicos",
      "Lista para prosa"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Indica que uma seção apresentada apenas como lista em tópicos deve ser convertida em prosa enciclopédica fluida.",
    "params": [
      {
        "name": "seção",
        "description": "Seção estruturada excessivamente como lista.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Mês/ano da marcação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-evento-futuro",
    "name": "Evento futuro",
    "aliases": [
      "Future",
      "Obra futura",
      "Projeto futuro"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Informa ao leitor que o artigo trata de evento, obra ou projeto previsto para ocorrer futuramente e sujeito a alterações.",
    "params": [
      {
        "name": "tipo",
        "description": "Ex.: competição, lançamento, missão espacial.",
        "example": "evento programado"
      },
      {
        "name": "previsão",
        "description": "Ano ou data estimada de realização.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Ano da verificação editorial.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-revisao-gramatical",
    "name": "Revisão gramatical",
    "aliases": [
      "Spelling",
      "Grammar check",
      "Ortografia e gramática"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Marca páginas com erros recorrentes de ortografia, concordância ou pontuação que necessitam de revisão linguística.",
    "params": [
      {
        "name": "seção",
        "description": "Trecho com maior necessidade de revisão.",
        "example": ""
      },
      {
        "name": "observação",
        "description": "Detalhes sobre os ajustes necessários.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Mês/ano da marcação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-barra-portais",
    "name": "Navegação de portais",
    "aliases": [
      "Portal bar",
      "Barra de portais",
      "Portais relacionados"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Exibe barra horizontal compacta com atalhos para múltiplos portais temáticos relacionados ao verbete.",
    "params": [
      {
        "name": "portais",
        "description": "Nomes de portais separados por ponto e vírgula (;).",
        "required": true,
        "example": "Ciência; Tecnologia"
      }
    ]
  },
  {
    "id": "tpl-ver-categoria",
    "name": "Ver categoria",
    "aliases": [
      "Cat see also",
      "Categoria relacionada",
      "See cat"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Hatnote discreto direcionando o leitor para uma categoria temática complementar da enciclopédia.",
    "params": [
      {
        "name": "categoria",
        "description": "Título da categoria sem o prefixo Categoria:.",
        "required": true,
        "example": "Enciclopédia"
      },
      {
        "name": "descrição",
        "description": "Nota complementar opcional.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-toc-compacto",
    "name": "Sumário compacto",
    "aliases": [
      "Compact contents",
      "Navegação por seções",
      "Subsections nav"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Gera índice horizontal compacto para páginas longas com múltiplas seções ou glossários.",
    "params": [
      {
        "name": "seções",
        "description": "Nomes das seções separados por ponto e vírgula (;).",
        "required": true,
        "example": "Introdução; Desenvolvimento; Referências"
      },
      {
        "name": "título",
        "description": "Rótulo exibido à esquerda.",
        "example": "Sumário"
      }
    ]
  },
  {
    "id": "tpl-ancora",
    "name": "Âncora",
    "aliases": [
      "Anchor",
      "Âncora de seção",
      "Marcador interno"
    ],
    "category": "navegacao",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Insere marcador de âncora HTML nomeado no ponto desejado do texto para ligações internas por fragmento (#id).",
    "params": [
      {
        "name": "1",
        "description": "ID curto sem espaços para uso após # no link.",
        "required": true,
        "example": "secao-ancora"
      },
      {
        "name": "título",
        "description": "Badge opcional indicando a âncora.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-genero-musical",
    "name": "Infocaixa gênero musical",
    "aliases": [
      "Info/Gênero musical",
      "Infobox music genre"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Ficha enciclopédica para gêneros musicais, registrando origens estilísticas, período, instrumentação e subgêneros.",
    "params": [
      {
        "name": "nome",
        "description": "Nome principal do gênero musical.",
        "required": true,
        "example": "Gênero Musical"
      },
      {
        "name": "origens",
        "description": "Estilos predecessores.",
        "example": ""
      },
      {
        "name": "período",
        "description": "Década e região de surgimento.",
        "example": ""
      },
      {
        "name": "instrumentos",
        "description": "Instrumentos característicos.",
        "example": ""
      },
      {
        "name": "subgêneros",
        "description": "Vertentes derivadas.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-prato",
    "name": "Infocaixa prato culinário",
    "aliases": [
      "Info/Prato",
      "Infobox food",
      "Infocaixa gastronomia"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Ficha estruturada para pratos gastronômicos, alimentos tradicionais e bebidas regionais.",
    "params": [
      {
        "name": "nome",
        "description": "Denominação principal da iguaria.",
        "required": true,
        "example": "Prato Culinário"
      },
      {
        "name": "origem",
        "description": "Região ou país tradicional.",
        "example": ""
      },
      {
        "name": "tipo",
        "description": "Ex.: Entrada, prato principal, sobremesa.",
        "example": ""
      },
      {
        "name": "ingredientes",
        "description": "Base culinária do preparo.",
        "example": ""
      },
      {
        "name": "temperatura",
        "description": "Ex.: Quente, frio, ambiente.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-constelacao",
    "name": "Infocaixa constelação",
    "aliases": [
      "Info/Constelação",
      "Info/Constelacao",
      "Infobox constellation"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Ficha astronômica para constelações da esfera celeste, com abreviação IAU, área e estrela principal.",
    "params": [
      {
        "name": "nome",
        "description": "Nome oficial IAU ou em português.",
        "required": true,
        "example": "Constelação"
      },
      {
        "name": "abreviação",
        "description": "Código de 3 letras da União Astronômica Internacional.",
        "example": ""
      },
      {
        "name": "área",
        "description": "Área em graus quadrados.",
        "example": ""
      },
      {
        "name": "estrela_principal",
        "description": "Designação da estrela alfa/principal.",
        "example": ""
      },
      {
        "name": "hemisfério",
        "description": "Região predominante de observação.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-mineral",
    "name": "Infocaixa mineral",
    "aliases": [
      "Info/Mineral",
      "Infobox mineral"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Ficha mineralógica para minerais, cristais e rochas com fórmula química, classe e dureza na escala de Mohs.",
    "params": [
      {
        "name": "nome",
        "description": "Nome oficial IMA.",
        "required": true,
        "example": "Mineral"
      },
      {
        "name": "fórmula",
        "description": "Composição química.",
        "example": ""
      },
      {
        "name": "classe",
        "description": "Grupo ou classificação Dana/Strunz.",
        "example": ""
      },
      {
        "name": "dureza",
        "description": "Índice na escala de Mohs.",
        "example": ""
      },
      {
        "name": "cor",
        "description": "Tonalidades observadas.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-unidade",
    "name": "Infocaixa unidade de medida",
    "aliases": [
      "Info/Unidade",
      "Infobox unit"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Ficha metrológica para unidades de medida físicas, indicando símbolo oficial, grandeza, sistema e equivalência SI.",
    "params": [
      {
        "name": "nome",
        "description": "Denominação oficial.",
        "required": true,
        "example": "Unidade de Medida"
      },
      {
        "name": "símbolo",
        "description": "Notação padrão.",
        "example": ""
      },
      {
        "name": "grandeza",
        "description": "Propriedade mensurada.",
        "example": ""
      },
      {
        "name": "sistema",
        "description": "SI, CGS, Imperial etc.",
        "example": ""
      },
      {
        "name": "equivalência",
        "description": "Conversão em unidades de base.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-tipografia",
    "name": "Infocaixa fonte tipográfica",
    "aliases": [
      "Info/Fonte tipográfica",
      "Infobox typeface",
      "Infocaixa tipografia"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Ficha descritiva para famílias tipográficas, indicando classificação, designer, ano de criação e fundidora.",
    "params": [
      {
        "name": "nome",
        "description": "Denominação da fonte tipográfica.",
        "required": true,
        "example": "Família Tipográfica"
      },
      {
        "name": "classificação",
        "description": "Ex.: Serifada, Sem serifa, Monoespaçada.",
        "example": ""
      },
      {
        "name": "designer",
        "description": "Autor do desenho original.",
        "example": ""
      },
      {
        "name": "ano",
        "description": "Ano de publicação.",
        "example": ""
      },
      {
        "name": "fundidora",
        "description": "Casa publicadora.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-arvore-arquivos",
    "name": "Árvore de diretórios",
    "aliases": [
      "Dir tree",
      "Dirtree",
      "Estrutura de pastas"
    ],
    "category": "editorial",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Renderiza hierarquia limpa de diretórios e arquivos técnicos para documentação de projetos e software.",
    "params": [
      {
        "name": "raiz",
        "description": "Pasta ou repositório inicial.",
        "required": true,
        "example": "raiz/"
      },
      {
        "name": "itens",
        "description": "Arquivos e pastas separados por ponto e vírgula (;).",
        "required": true,
        "example": "src/; README.md"
      }
    ]
  },
  {
    "id": "tpl-lista-definicoes",
    "name": "Lista de definições",
    "aliases": [
      "Glossary list",
      "Termos e definições",
      "Lista terminológica"
    ],
    "category": "editorial",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Apresenta pares de termo e definição em layout semântico <dl> estruturado para glossários enciclopédicos.",
    "params": [
      {
        "name": "itens",
        "description": "Pares no formato «Termo: Definição» separados por ponto e vírgula (;).",
        "required": true,
        "example": "Termo: Definição resumida"
      },
      {
        "name": "título",
        "description": "Cabeçalho opcional do glossário.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-dialogo",
    "name": "Cartão de diálogo",
    "aliases": [
      "Dialogue",
      "Transcrição de diálogo",
      "Interlocução"
    ],
    "category": "editorial",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Formata trecho de entrevista, peça teatral ou registro histórico atribuindo fala diretamente ao interlocutor.",
    "params": [
      {
        "name": "falante",
        "description": "Nome da pessoa ou personagem.",
        "required": true,
        "example": "Interlocutor"
      },
      {
        "name": "fala",
        "description": "Texto falado ou citado.",
        "required": true,
        "example": "Declaração registrada."
      },
      {
        "name": "contexto",
        "description": "Cena, ato ou data da fala.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-dot-sep",
    "name": "Separador ponto",
    "aliases": [
      "Middot",
      "Bullet",
      "Ponto separador"
    ],
    "category": "editorial",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Insere separador tipográfico discreto (•) com espaçamento balanceado para listas inline e barras horizontais.",
    "params": [
      {
        "name": "estilo",
        "description": "dot (padrão •), pipe (|) ou dash (—).",
        "example": "dot"
      }
    ]
  },
  {
    "id": "tpl-badge-status",
    "name": "Badge de status",
    "aliases": [
      "Status badge",
      "Selo de estado",
      "Etiqueta de estado"
    ],
    "category": "editorial",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Exibe etiqueta inline compacta de estado técnico ou editorial (ex.: Ativo, Arquivado, Estável, Experimental).",
    "params": [
      {
        "name": "1",
        "description": "Rótulo curto do estado.",
        "required": true,
        "example": "Ativo"
      },
      {
        "name": "tom",
        "description": "neutral, info, success, warning ou danger.",
        "example": "neutral"
      }
    ]
  },
  {
    "id": "tpl-citar-boletim",
    "name": "Citar boletim",
    "aliases": [
      "Cite mailing list",
      "Citar lista de discussão",
      "Boletim técnico"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Formata referência bibliográfica para mensagens arquivadas em listas de discussão técnicas ou boletins oficiais.",
    "params": [
      {
        "name": "título",
        "description": "Assunto da mensagem ou boletim.",
        "required": true,
        "example": "Comunicado Técnico"
      },
      {
        "name": "autor",
        "description": "Pessoa ou grupo emissor.",
        "required": true,
        "example": "Autor"
      },
      {
        "name": "lista",
        "description": "Nome da lista de discussão.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data de envio.",
        "example": ""
      },
      {
        "name": "url",
        "description": "Link para o arquivo público.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-citar-dataset",
    "name": "Citar conjunto de dados",
    "aliases": [
      "Cite dataset",
      "Citar dataset",
      "Base de dados"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Formata citação padronizada para conjuntos de dados abertos, repositórios estatísticos e datasets científicos.",
    "params": [
      {
        "name": "título",
        "description": "Nome oficial da base de dados.",
        "required": true,
        "example": "Conjunto de Dados"
      },
      {
        "name": "publicador",
        "description": "Entidade mantenedora dos dados.",
        "required": true,
        "example": "Instituição"
      },
      {
        "name": "versão",
        "description": "Versão ou edição do dataset.",
        "example": ""
      },
      {
        "name": "ano",
        "description": "Ano de publicação.",
        "example": ""
      },
      {
        "name": "url",
        "description": "Link de acesso ao repositório.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-jstor",
    "name": "JSTOR",
    "aliases": [
      "Jstor",
      "Identificador JSTOR"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Gera link identificador persistente para artigos acadêmicos indexados na biblioteca digital JSTOR.",
    "params": [
      {
        "name": "1",
        "description": "Identificador numérico ou DOI-JSTOR do artigo.",
        "required": true,
        "example": "10.2307/409142"
      },
      {
        "name": "título",
        "description": "Descrição curta adicional.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-zbl",
    "name": "Zbl",
    "aliases": [
      "zbMATH",
      "Zentralblatt MATH"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Gera identificador matemático inline vinculado à base bibliográfica internacional zbMATH Open.",
    "params": [
      {
        "name": "1",
        "description": "Código numérico zbMATH/Zbl do registro.",
        "required": true,
        "example": "1485.68001"
      },
      {
        "name": "título",
        "description": "Descrição complementar.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-viaf",
    "name": "VIAF",
    "aliases": [
      "Viaf",
      "Autoridade VIAF"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Gera identificador de controle de autoridade vinculado ao Virtual International Authority File (VIAF).",
    "params": [
      {
        "name": "1",
        "description": "Identificador numérico do registro de autoridade.",
        "required": true,
        "example": "76318082"
      },
      {
        "name": "título",
        "description": "Descrição curta opcional.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-falta-relevancia",
    "name": "Falta de relevância",
    "aliases": [
      "Undue prominence",
      "Sem relevância",
      "Relevância duvidosa"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Sinaliza trechos ou detalhes triviais que podem não possuir relevância enciclopédica suficiente.",
    "params": [
      {
        "name": "seção",
        "description": "Nome da seção específica (opcional).",
        "example": ""
      },
      {
        "name": "motivo",
        "description": "Razão pela qual o trecho parece trivial.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Ano ou mês/ano da marcação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-estilo-jornalistico",
    "name": "Estilo jornalístico",
    "aliases": [
      "News release",
      "Tom noticioso",
      "Reportagem"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Alerta que o texto está redigido em tom noticioso, opinativo ou de comunicado à imprensa, fora do padrão enciclopédico.",
    "params": [
      {
        "name": "seção",
        "description": "Trecho com linguagem jornalística (opcional).",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da sinalização.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-fusao-reversa",
    "name": "Fusão reversa",
    "aliases": [
      "Merge from",
      "Fundir de",
      "Incorporar"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Propõe que o conteúdo de outra página especificada seja fundido para dentro do artigo atual.",
    "params": [
      {
        "name": "origem",
        "description": "Título do artigo cujo conteúdo será incorporado.",
        "required": true,
        "example": "Artigo de Origem"
      },
      {
        "name": "motivo",
        "description": "Explicação sucinta para a fusão.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da proposta.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-links-externos-excessivos",
    "name": "Links externos excessivos",
    "aliases": [
      "External links",
      "Excesso de links externos",
      "Spam links"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Sinaliza excesso de ligações externas promocionais, redundantes ou fora das diretrizes de referenciamento.",
    "params": [
      {
        "name": "seção",
        "description": "Seção com links excessivos.",
        "example": "Ligações externas"
      },
      {
        "name": "data",
        "description": "Data da verificação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-reciclagem-texto",
    "name": "Reciclagem de texto",
    "aliases": [
      "Cleanup rewrite",
      "Reescrever",
      "Reestruturação"
    ],
    "category": "avisos",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Indica que o verbete ou seção precisa de reescrita completa para atender aos padrões de clareza e estrutura.",
    "params": [
      {
        "name": "seção",
        "description": "Seção que requer reescrita.",
        "example": ""
      },
      {
        "name": "motivo",
        "description": "Principais ajustes necessários.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da marcação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-navegacao-capitulo",
    "name": "Navegação de capítulo",
    "aliases": [
      "Chapter nav",
      "Anterior e próximo",
      "Prev-next"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Barra de navegação sequencial com links diretos para o capítulo ou artigo anterior, atual e próximo.",
    "params": [
      {
        "name": "anterior",
        "description": "Título do artigo precedente (opcional).",
        "example": ""
      },
      {
        "name": "atual",
        "description": "Título da página corrente.",
        "required": true,
        "example": "Capítulo Atual"
      },
      {
        "name": "próximo",
        "description": "Título do próximo artigo (opcional).",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-pagina-discussao",
    "name": "Página de discussão",
    "aliases": [
      "Talk header link",
      "Discussão relacionada",
      "Ver discussão"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Nota de cabeçalho direcionando leitores para uma página ou tópico de discussão onde há consenso documentado.",
    "params": [
      {
        "name": "página",
        "description": "Título completo da discussão alvo.",
        "required": true,
        "example": "Discussão:Artigo"
      },
      {
        "name": "assunto",
        "description": "Resumo do consenso ou debate (opcional).",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-ver-secao",
    "name": "Ver seção",
    "aliases": [
      "See section",
      "Seção principal",
      "Detalhes na seção"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Nota remissiva (hatnote) que aponta diretamente para uma seção específica dentro de outro artigo.",
    "params": [
      {
        "name": "artigo",
        "description": "Nome da página de destino.",
        "required": true,
        "example": "Artigo Relacionado"
      },
      {
        "name": "seção",
        "description": "Nome exato do cabeçalho na página.",
        "required": true,
        "example": "Detalhes"
      }
    ]
  },
  {
    "id": "tpl-indice-alfabetico-numerico",
    "name": "Índice alfabético numérico",
    "aliases": [
      "Numeric ToC",
      "Índice 0-9",
      "Navegação alfanumérica"
    ],
    "category": "navegacao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Faixa compacta de navegação alfanumérica (0–9 e A–Z) com âncoras para listas extensas e glossários.",
    "params": [
      {
        "name": "título",
        "description": "Cabeçalho exibido à esquerda.",
        "example": "Índice 0–9 · A–Z"
      },
      {
        "name": "prefixo",
        "description": "Prefixo para compor o ID das âncoras.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-composto-quimico",
    "name": "Infocaixa composto químico",
    "aliases": [
      "Info/Composto químico",
      "Chembox",
      "Infobox chemical"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Infocaixa técnica para compostos químicos com fórmula molecular, massa molar, número CAS e aparência.",
    "params": [
      {
        "name": "nome",
        "description": "Denominação oficial ou usual.",
        "required": true,
        "example": "Composto Químico"
      },
      {
        "name": "fórmula",
        "description": "Fórmula molecular.",
        "example": ""
      },
      {
        "name": "massa_molar",
        "description": "Valor em g/mol.",
        "example": ""
      },
      {
        "name": "cas",
        "description": "Registro no Chemical Abstracts Service.",
        "example": ""
      },
      {
        "name": "aparência",
        "description": "Estado físico e cor.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-festival",
    "name": "Infocaixa festival",
    "aliases": [
      "Info/Festival",
      "Infobox music festival",
      "Infobox festival"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Ficha enciclopédica para festivais culturais, musicais, literários ou cinematográficos.",
    "params": [
      {
        "name": "nome",
        "description": "Título oficial do evento.",
        "required": true,
        "example": "Festival"
      },
      {
        "name": "local",
        "description": "Cidade e país onde ocorre.",
        "example": ""
      },
      {
        "name": "datas",
        "description": "Mês ou época tradicional.",
        "example": ""
      },
      {
        "name": "gênero",
        "description": "Cinema, Música, Literatura, etc.",
        "example": ""
      },
      {
        "name": "fundação",
        "description": "Primeira edição.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-reserva-natural",
    "name": "Infocaixa reserva natural",
    "aliases": [
      "Info/Parque nacional",
      "Info/Reserva natural",
      "Infobox protected area"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Infocaixa geográfica e ambiental para parques nacionais, reservas ecológicas e áreas de proteção.",
    "params": [
      {
        "name": "nome",
        "description": "Designação oficial da unidade de conservação.",
        "required": true,
        "example": "Reserva Natural"
      },
      {
        "name": "país",
        "description": "Nação onde está situada.",
        "example": ""
      },
      {
        "name": "área",
        "description": "Extensão em km² ou hectares.",
        "example": ""
      },
      {
        "name": "bioma",
        "description": "Ecossistema predominante.",
        "example": ""
      },
      {
        "name": "criação",
        "description": "Data ou ano do decreto de proteção.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-satelite-artificial",
    "name": "Infocaixa satélite artificial",
    "aliases": [
      "Info/Satélite artificial",
      "Info/Sonda espacial",
      "Infobox spaceflight"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Infocaixa aeroespacial para satélites artificiais, sondas e missões orbitais.",
    "params": [
      {
        "name": "nome",
        "description": "Designação oficial do artefato.",
        "required": true,
        "example": "Satélite Artificial"
      },
      {
        "name": "operador",
        "description": "Organização responsável.",
        "example": ""
      },
      {
        "name": "lançamento",
        "description": "Data do lançamento orbital.",
        "example": ""
      },
      {
        "name": "órbita",
        "description": "LEO, GEO, heliocêntrica, etc.",
        "example": ""
      },
      {
        "name": "missão",
        "description": "Finalidade científica ou operacional.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-emissora",
    "name": "Infocaixa emissora",
    "aliases": [
      "Info/Emissora",
      "Info/Canal de TV",
      "Infobox television station"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Infocaixa institucional para emissoras de rádio, canais de televisão ou redes de radiodifusão.",
    "params": [
      {
        "name": "nome",
        "description": "Marca ou razão social.",
        "required": true,
        "example": "Emissora"
      },
      {
        "name": "país",
        "description": "País de origem.",
        "example": ""
      },
      {
        "name": "fundação",
        "description": "Data de início das transmissões.",
        "example": ""
      },
      {
        "name": "sede",
        "description": "Cidade-sede dos estúdios.",
        "example": ""
      },
      {
        "name": "slogan",
        "description": "Lema institucional (opcional).",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-infocaixa-ordem-religiosa",
    "name": "Infocaixa ordem religiosa",
    "aliases": [
      "Info/Ordem religiosa",
      "Infobox religious order",
      "Info/Congregação"
    ],
    "category": "infocaixa",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Infocaixa histórica para ordens religiosas, congregações ou institutos seculares.",
    "params": [
      {
        "name": "nome",
        "description": "Denominação histórica ou oficial.",
        "required": true,
        "example": "Ordem Religiosa"
      },
      {
        "name": "fundador",
        "description": "Figura fundadora.",
        "example": ""
      },
      {
        "name": "fundação",
        "description": "Século ou ano de origem.",
        "example": ""
      },
      {
        "name": "sede",
        "description": "Localização histórica ou atual.",
        "example": ""
      },
      {
        "name": "carisma",
        "description": "Princípio orientador.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-nota-lateral",
    "name": "Nota lateral",
    "aliases": [
      "Sidenote",
      "Margem",
      "Observação lateral"
    ],
    "category": "editorial",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Bloco discreto de observação editorial complementar destacado em relação ao corpo principal.",
    "params": [
      {
        "name": "1",
        "description": "Observação complementar concisa.",
        "required": true,
        "example": "Nota complementar editorial."
      },
      {
        "name": "título",
        "description": "Cabeçalho curto da observação.",
        "example": "Nota lateral"
      }
    ]
  },
  {
    "id": "tpl-pros-contras",
    "name": "Lista de prós e contras",
    "aliases": [
      "Pros and cons",
      "Prós e contras",
      "Vantagens e desvantagens"
    ],
    "category": "editorial",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Tabela comparativa equilibrada em duas colunas exibindo vantagens (prós) e limitações (contras) separadas por ponto e vírgula.",
    "params": [
      {
        "name": "prós",
        "description": "Lista de vantagens ou pontos positivos.",
        "required": true,
        "example": "Vantagem A; Vantagem B"
      },
      {
        "name": "contras",
        "description": "Lista de desvantagens ou limitações.",
        "required": true,
        "example": "Limitação A; Limitação B"
      },
      {
        "name": "título",
        "description": "Cabeçalho opcional.",
        "example": "Prós e Contras"
      }
    ]
  },
  {
    "id": "tpl-fala-traducao",
    "name": "Fala com tradução",
    "aliases": [
      "Interlinear",
      "Glosa",
      "Texto bilíngue"
    ],
    "category": "editorial",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Exibe um trecho ou frase no idioma original acompanhado de sua tradução literal ou comentada logo abaixo.",
    "params": [
      {
        "name": "original",
        "description": "Frase ou expressão na língua de origem.",
        "required": true,
        "example": "Texto original"
      },
      {
        "name": "tradução",
        "description": "Equivalente em português.",
        "required": true,
        "example": "Tradução"
      },
      {
        "name": "idioma",
        "description": "Nome do idioma (opcional).",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-atalho-teclado",
    "name": "Atalho de teclado",
    "aliases": [
      "Key combo",
      "Combinação de teclas",
      "Shortcut"
    ],
    "category": "editorial",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Renderiza combinações de teclas inline separadas pelo sinal + (ex.: Ctrl + Shift + S).",
    "params": [
      {
        "name": "1",
        "description": "Primeira tecla da combinação.",
        "required": true,
        "example": "Ctrl"
      },
      {
        "name": "2",
        "description": "Segunda tecla.",
        "example": ""
      },
      {
        "name": "3",
        "description": "Terceira tecla.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-comparacao-lado-a-lado",
    "name": "Comparação lado a lado",
    "aliases": [
      "Side by side",
      "Comparativo",
      "Antes e depois"
    ],
    "category": "editorial",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Quadro comparativo de duas colunas para contrapor versões, períodos históricos ou métodos distintos.",
    "params": [
      {
        "name": "esquerda_título",
        "description": "Cabeçalho da coluna esquerda.",
        "example": "Coluna A"
      },
      {
        "name": "esquerda",
        "description": "Texto do primeiro lado.",
        "required": true,
        "example": "Conteúdo da primeira coluna."
      },
      {
        "name": "direita_título",
        "description": "Cabeçalho da coluna direita.",
        "example": "Coluna B"
      },
      {
        "name": "direita",
        "description": "Texto do segundo lado.",
        "required": true,
        "example": "Conteúdo da segunda coluna."
      }
    ]
  },
  {
    "id": "tpl-mr",
    "name": "MR",
    "aliases": [
      "MathSciNet",
      "Mathematical Reviews",
      "Identificador MR"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Gera identificador matemático inline ligado ao registro correspondente no MathSciNet / Mathematical Reviews.",
    "params": [
      {
        "name": "1",
        "description": "Código numérico da resenha no MathSciNet.",
        "required": true,
        "example": "1485001"
      },
      {
        "name": "título",
        "description": "Texto auxiliar.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-open-library",
    "name": "OL",
    "aliases": [
      "Open Library",
      "Identificador Open Library"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Gera referência inline com link direto para edições ou obras catalogadas no Open Library.",
    "params": [
      {
        "name": "1",
        "description": "Código da edição/obra (ex.: OL7353617M).",
        "required": true,
        "example": "OL7353617M"
      },
      {
        "name": "título",
        "description": "Descrição curta opcional.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-hal",
    "name": "HAL",
    "aliases": [
      "HAL-SHS",
      "Arquivo HAL",
      "Identificador HAL"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Gera identificador acadêmico inline vinculado ao repositório aberto HAL (Hyper Articles en Ligne).",
    "params": [
      {
        "name": "1",
        "description": "Código do depósito (ex.: hal-01234567).",
        "required": true,
        "example": "hal-01234567"
      },
      {
        "name": "título",
        "description": "Descrição complementar.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-citar-norma-tecnica",
    "name": "Citar norma técnica",
    "aliases": [
      "Cite standard",
      "Citar ABNT",
      "Citar ISO"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Formata citação padronizada de normas técnicas internacionais ou nacionais (ISO, ABNT NBR, IEEE, RFC).",
    "params": [
      {
        "name": "código",
        "description": "Identificador técnico (ex.: ISO 8601, NBR 6023).",
        "required": true,
        "example": "ISO 8601"
      },
      {
        "name": "título",
        "description": "Título oficial do padrão técnico.",
        "required": true,
        "example": "Norma Técnica"
      },
      {
        "name": "órgão",
        "description": "ABNT, ISO, IEEE, W3C, etc.",
        "example": ""
      },
      {
        "name": "ano",
        "description": "Ano da edição vigente.",
        "example": ""
      },
      {
        "name": "url",
        "description": "Link para ficha ou texto da norma.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-citar-tratado",
    "name": "Citar tratado",
    "aliases": [
      "Cite treaty",
      "Citar acordo",
      "Tratado internacional"
    ],
    "category": "dados",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Formata referência histórica ou jurídica para tratados internacionais, convenções e acordos diplomáticos.",
    "params": [
      {
        "name": "título",
        "description": "Título histórico ou oficial do acordo.",
        "required": true,
        "example": "Tratado Internacional"
      },
      {
        "name": "signatários",
        "description": "Partes ou Estados signatários.",
        "example": ""
      },
      {
        "name": "local",
        "description": "Cidade ou país.",
        "example": ""
      },
      {
        "name": "ano",
        "description": "Ano da assinatura ou ratificação.",
        "example": ""
      },
      {
        "name": "url",
        "description": "Link oficial em arquivo diplomático.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-eliminacao-rapida",
    "name": "Eliminação rápida",
    "aliases": [
      "ER",
      "Speedy deletion",
      "Db",
      "Eliminação imediata"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Marca páginas para eliminação rápida imediata por administradores conforme regras objetivas (ER).",
    "params": [
      {
        "name": "regra",
        "description": "Código ou critério objetivo de eliminação rápida.",
        "required": true,
        "example": "ER 20 · Conteúdo impróprio"
      },
      {
        "name": "motivo",
        "description": "Explicação administrativa.",
        "example": ""
      },
      {
        "name": "autor",
        "description": "Editor que inseriu a marcação.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da marcação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-eliminacao-consenso",
    "name": "Eliminação por consenso",
    "aliases": [
      "EC",
      "Afd",
      "Páginas para eliminar",
      "PE"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Indica que a página está em discussão comunitária para eliminação por consenso (EC) sob encerramento administrativo.",
    "params": [
      {
        "name": "página",
        "description": "Título do verbete submetido a consenso.",
        "required": true,
        "example": "Artigo em Debate"
      },
      {
        "name": "motivo",
        "description": "Síntese da abertura da PE.",
        "example": ""
      },
      {
        "name": "prazo",
        "description": "Duração regulamentar.",
        "example": "7 dias"
      },
      {
        "name": "status",
        "description": "Em discussão, Mantida, Eliminada ou Redirecionada.",
        "example": "Em discussão"
      }
    ]
  },
  {
    "id": "tpl-bloqueado",
    "name": "Bloqueado",
    "aliases": [
      "Bloqueio",
      "Blocked",
      "Indefblocked",
      "Bloqueio de usuário"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Notificação formal aplicada por administrador na página de usuário/discussão informando bloqueio ativo.",
    "params": [
      {
        "name": "duração",
        "description": "Prazo aplicado (ex: 24 horas, 7 dias, infinito).",
        "required": true,
        "example": "7 dias"
      },
      {
        "name": "motivo",
        "description": "Infração das políticas da comunidade.",
        "required": true,
        "example": "Violação reiterada das normas editoriais."
      },
      {
        "name": "tipo",
        "description": "total, parcial ou infinito.",
        "example": "total"
      },
      {
        "name": "administrador",
        "description": "Conta sysop que executou o bloqueio.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data e hora do registro.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-aviso-bloqueio",
    "name": "Aviso de bloqueio",
    "aliases": [
      "Uw-block",
      "Block warning",
      "Último aviso administrativo"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Advertência formal de administrador alertando sobre bloqueio iminente caso a conduta irregular continue.",
    "params": [
      {
        "name": "motivo",
        "description": "Descrição objetiva da violação.",
        "required": true,
        "example": "Edições disruptivas ou guerra de edições."
      },
      {
        "name": "nível",
        "description": "Advertência, Aviso formal ou Último aviso.",
        "example": "Último aviso"
      },
      {
        "name": "página",
        "description": "Verbete onde ocorreu o incidente.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da advertência.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-bloqueio-ip",
    "name": "Bloqueio de IP",
    "aliases": [
      "IP bloqueado",
      "Rangeblock",
      "Anonblock",
      "Proxy aberto"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Aviso administrativo para endereços IP compartilhados, faixas CIDR ou proxies abertos bloqueados temporariamente.",
    "params": [
      {
        "name": "faixa",
        "description": "IP ou bloco afetado.",
        "required": true,
        "example": "192.0.2.0/24"
      },
      {
        "name": "duração",
        "description": "Validade do bloqueio.",
        "required": true,
        "example": "30 dias"
      },
      {
        "name": "motivo",
        "description": "Justificativa do bloqueio.",
        "required": true,
        "example": "Prevenção de vandalismo anônimo em IP compartilhado."
      },
      {
        "name": "data",
        "description": "Data de aplicação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-bloqueio-desfeito",
    "name": "Bloqueio desfeito",
    "aliases": [
      "Desbloqueado",
      "Unblock",
      "Desbloqueio"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Registra a revisão positiva e levantamento antecipado de bloqueio administrativo por um administrador.",
    "params": [
      {
        "name": "motivo",
        "description": "Fundamentação da revisão administrativa.",
        "required": true,
        "example": "Pedido de revisão aceito pela administração."
      },
      {
        "name": "administrador",
        "description": "Responsável pela revisão.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da decisão.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-protecao-cascata",
    "name": "Proteção em cascata",
    "aliases": [
      "Cascade protection",
      "Cascata",
      "Pp-cascade"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Informa que a página ou predefinição possui proteção em cascata por estar transcluída em página crítica protegida.",
    "params": [
      {
        "name": "origem",
        "description": "Página que herda a proteção em cascata.",
        "required": true,
        "example": "Página Principal"
      },
      {
        "name": "data",
        "description": "Mês/ano.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-pedido-protecao",
    "name": "Pedido de proteção",
    "aliases": [
      "RFPP",
      "Solicitação de proteção",
      "Proteção solicitada"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Quadro de acompanhamento e resolução de pedidos de proteção ou desproteção feitos a administradores.",
    "params": [
      {
        "name": "página",
        "description": "Artigo ou predefinição solicitada.",
        "required": true,
        "example": "Artigo Alvo"
      },
      {
        "name": "nível",
        "description": "semiproteção, proteção total ou desproteção.",
        "required": true,
        "example": "semiproteção"
      },
      {
        "name": "status",
        "description": "Em análise, Atendido ou Negado.",
        "example": "Em análise"
      },
      {
        "name": "justificativa",
        "description": "Razão técnica.",
        "example": ""
      },
      {
        "name": "administrador",
        "description": "Sysop avaliador.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-historico-fundido",
    "name": "Histórico fundido",
    "aliases": [
      "História fundida",
      "Merged history",
      "Fusão de histórico"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Certifica na página de discussão que um administrador fundiu os históricos de revisões para preservar autoria (CC BY-SA).",
    "params": [
      {
        "name": "origem",
        "description": "Título cujo histórico foi integrado.",
        "required": true,
        "example": "Página de Origem"
      },
      {
        "name": "destino",
        "description": "Título principal que recebeu as revisões.",
        "required": true,
        "example": "Artigo Principal"
      },
      {
        "name": "administrador",
        "description": "Sysop responsável.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da execução.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-ocultacao-revisao",
    "name": "Ocultação de revisão",
    "aliases": [
      "Supressão",
      "Oversight",
      "RevDel"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Registra ocultação seletiva de revisão, sumário de edição ou nome de usuário por violação de privacidade ou difamação (RevDel / Oversight).",
    "params": [
      {
        "name": "revisão",
        "description": "Identificador da revisão ocultada.",
        "required": true,
        "example": "rev-1"
      },
      {
        "name": "motivo",
        "description": "Privacidade (LGPD), difamação grave ou VDA.",
        "required": true,
        "example": "Supressão por proteção de dados pessoais."
      },
      {
        "name": "responsável",
        "description": "Conta autorizada.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da supressão.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-decisao-administrativa",
    "name": "Decisão administrativa",
    "aliases": [
      "Despacho administrativo",
      "Admin decision",
      "Pedido a administradores"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Bloco formal de despacho usado no Painel de Administradores para registrar decisões fundamentadas.",
    "params": [
      {
        "name": "assunto",
        "description": "Título resumido da solicitação.",
        "required": true,
        "example": "Pedido administrativo"
      },
      {
        "name": "decisão",
        "description": "Aprovado, Negado, Arquivado ou Em análise.",
        "required": true,
        "example": "Em análise"
      },
      {
        "name": "justificativa",
        "description": "Síntese das razões do despacho.",
        "example": ""
      },
      {
        "name": "responsável",
        "description": "Responsável pelo despacho.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data do despacho.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-verificacao-contas",
    "name": "Verificação de contas",
    "aliases": [
      "CheckUser",
      "CU",
      "Inquérito CheckUser"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Quadro técnico oficial para registrar parecer conclusivo de investigação CheckUser (uso abusivo de múltiplas contas).",
    "params": [
      {
        "name": "caso",
        "description": "Número ou página do pedido de verificação.",
        "required": true,
        "example": "Pedido de Verificação"
      },
      {
        "name": "resultado",
        "description": "Confirmado, Provável, Inconclusivo ou Descartado.",
        "required": true,
        "example": "Em análise"
      },
      {
        "name": "verificador",
        "description": "Responsável pelo exame técnico.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da conclusão.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-estatuto-concedido",
    "name": "Estatuto concedido",
    "aliases": [
      "Atribuição de estatuto",
      "Userright",
      "Adminship",
      "Promoção de estatuto"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Certificado oficial de burocrata registrando concessão de estatuto ou flag comunitária (Administrador, Burocrata, Revisor, Eliminador).",
    "params": [
      {
        "name": "usuário",
        "description": "Nome da conta promovida.",
        "required": true,
        "example": "Usuário"
      },
      {
        "name": "estatuto",
        "description": "Administrador, Burocrata, Revisor, Eliminador ou CheckUser.",
        "required": true,
        "example": "Administrador"
      },
      {
        "name": "burocrata",
        "description": "Burocrata que atribuiu os direitos.",
        "example": ""
      },
      {
        "name": "consenso",
        "description": "Quórum ou percentual de apoio.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data oficial da mudança de grupo.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-remocao-estatuto",
    "name": "Remoção de estatuto",
    "aliases": [
      "Desatribuição",
      "Desysop",
      "Remoção de flag"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Registro oficial de burocrata formalizando remoção de permissões por renúncia, inatividade prolongada ou desnomeação.",
    "params": [
      {
        "name": "usuário",
        "description": "Conta cujo estatuto foi removido.",
        "required": true,
        "example": "Usuário"
      },
      {
        "name": "estatuto",
        "description": "Flag retirada (ex.: Administrador, Revisor, Robô).",
        "required": true,
        "example": "Administrador"
      },
      {
        "name": "motivo",
        "description": "Renúncia voluntária, inatividade ou decisão comunitária.",
        "required": true,
        "example": "Renúncia voluntária."
      },
      {
        "name": "burocrata",
        "description": "Responsável pelo registro.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da alteração.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-conta-renomeada",
    "name": "Conta renomeada",
    "aliases": [
      "Renomeação de conta",
      "User renamed",
      "SUL rename"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Aviso oficial de burocrata certificando mudança de nome de usuário com preservação do histórico de contribuições.",
    "params": [
      {
        "name": "antigo",
        "description": "Identificador anterior da conta.",
        "required": true,
        "example": "ContaAnterior"
      },
      {
        "name": "novo",
        "description": "Identificador atual atribuído pelo burocrata.",
        "required": true,
        "example": "ContaAtualizada"
      },
      {
        "name": "burocrata",
        "description": "Executor da renomeação.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da renomeação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-conta-bot",
    "name": "Conta de bot",
    "aliases": [
      "Bot",
      "Robô",
      "Flag de bot"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Quadro oficial exibido em páginas de contas automatizadas (bots) com flag concedida por burocrata e operador responsável.",
    "params": [
      {
        "name": "operador",
        "description": "Conta humana mantenedora do robô.",
        "required": true,
        "example": "Operador"
      },
      {
        "name": "tarefa",
        "description": "Descrição das tarefas aprovadas.",
        "required": true,
        "example": "Manutenção editorial automatizada."
      },
      {
        "name": "status",
        "description": "Ativo, Em testes ou Suspenso.",
        "example": "Ativo"
      },
      {
        "name": "burocrata",
        "description": "Quem concedeu a flag de bot.",
        "example": ""
      },
      {
        "name": "aprovação",
        "description": "Número ou link do pedido.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-pedido-burocrata",
    "name": "Pedido a burocrata",
    "aliases": [
      "Solicitação a burocratas",
      "Bureaucrat notice",
      "Pedido de estatuto"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Formulário/despacho padronizado para solicitações encaminhadas ao corpo de burocratas (flags, bots, renomeações e desnomeações).",
    "params": [
      {
        "name": "solicitante",
        "description": "Usuário que realizou o pedido.",
        "required": true,
        "example": "Solicitante"
      },
      {
        "name": "tipo",
        "description": "Flag de Revisor, Administrador, Bot ou Renomeação.",
        "required": true,
        "example": "Atribuição de estatuto"
      },
      {
        "name": "status",
        "description": "Em análise, Aprovado ou Indeferido.",
        "example": "Em análise"
      },
      {
        "name": "despacho",
        "description": "Observações do julgamento.",
        "example": ""
      },
      {
        "name": "burocrata",
        "description": "Responsável pelo despacho.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-conta-alternativa",
    "name": "Conta alternativa",
    "aliases": [
      "Sockpuppet",
      "Fantoche",
      "Conta legítima",
      "Alt account"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Declaração pública de conta alternativa legítima (ex.: conta de testes/bot) ou marcação administrativa de bloqueio por abuso (sockpuppet).",
    "params": [
      {
        "name": "conta_principal",
        "description": "Nome do usuário titular.",
        "required": true,
        "example": "ContaPrincipal"
      },
      {
        "name": "situação",
        "description": "Autorizada, Arquivada ou Bloqueada por abuso.",
        "required": true,
        "example": "Autorizada"
      },
      {
        "name": "verificação",
        "description": "Esclarecimento ou referência de verificação.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Ano/data do registro.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-protecao-criacao",
    "name": "Proteção por criação",
    "aliases": [
      "Salted",
      "Protegida contra recriação",
      "Pp-create"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Indica que um título eliminado foi protegido contra recriação (salting) por um administrador.",
    "params": [
      {
        "name": "motivo",
        "description": "Critério administrativo para impedir recriação.",
        "required": true,
        "example": "Título protegido contra recriação indevida."
      },
      {
        "name": "nível",
        "description": "proteção total ou autoconfirmados.",
        "example": "proteção total"
      },
      {
        "name": "administrador",
        "description": "Sysop que aplicou a trava.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da proteção.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-protecao-movimentacao",
    "name": "Proteção de movimentação",
    "aliases": [
      "Move protected",
      "Pp-move",
      "Movimentação protegida"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Informa que a página está protegida contra renomeações ou movimentações de título por administradores.",
    "params": [
      {
        "name": "motivo",
        "description": "Justificativa da trava de movimentação.",
        "required": true,
        "example": "Prevenção contra renomeações indevidas."
      },
      {
        "name": "nível",
        "description": "administradores ou autoconfirmados.",
        "example": "administradores"
      },
      {
        "name": "prazo",
        "description": "Duração da proteção.",
        "example": "indefinido"
      },
      {
        "name": "data",
        "description": "Data do registro.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-filtro-edicoes",
    "name": "Filtro de edições",
    "aliases": [
      "AbuseFilter",
      "Filtro de abuso",
      "Disparo de filtro"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Registra disparo de filtro automático de abuso (AbuseFilter) para auditoria de administradores e revisores.",
    "params": [
      {
        "name": "filtro",
        "description": "Número e nome da regra do filtro.",
        "required": true,
        "example": "#1 · Filtro de proteção editorial"
      },
      {
        "name": "ação",
        "description": "Etiquetado, Avisado ou Impedido.",
        "example": "Etiquetado"
      },
      {
        "name": "página",
        "description": "Artigo onde o filtro disparou.",
        "example": ""
      },
      {
        "name": "usuário",
        "description": "Autor da tentativa de edição.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data do registro.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-bloqueio-parcial",
    "name": "Bloqueio parcial",
    "aliases": [
      "Partial block",
      "Bloqueio de página",
      "Bloqueio de tópico"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Registra sanção administrativa parcial limitando edições apenas em artigos ou domínios específicos.",
    "params": [
      {
        "name": "escopo",
        "description": "Escopo exato da restrição parcial.",
        "required": true,
        "example": "Páginas especificadas"
      },
      {
        "name": "duração",
        "description": "Prazo do bloqueio parcial.",
        "required": true,
        "example": "15 dias"
      },
      {
        "name": "motivo",
        "description": "Justificativa da medida proporcional.",
        "example": "Prevenção de conflito editorial localizado."
      },
      {
        "name": "administrador",
        "description": "Sysop responsável.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data do bloqueio.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-isencao-bloqueio-ip",
    "name": "Isenção de bloqueio de IP",
    "aliases": [
      "IPBE",
      "IP block exempt",
      "Isento de bloqueio"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Certifica concessão administrativa do estatuto de Isenção de Bloqueio de IP (IPBE) para evitar bloqueios colaterais.",
    "params": [
      {
        "name": "usuário",
        "description": "Conta autorizada a contornar bloqueio de IP.",
        "required": true,
        "example": "Usuário"
      },
      {
        "name": "motivo",
        "description": "Razão da concessão do privilégio IPBE.",
        "example": "Evitar bloqueio colateral de faixa de IP."
      },
      {
        "name": "administrador",
        "description": "Sysop ou CheckUser autorizador.",
        "example": ""
      },
      {
        "name": "validade",
        "description": "Prazo da isenção.",
        "example": "6 meses"
      },
      {
        "name": "data",
        "description": "Data da concessão.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-revisao-editorial",
    "name": "Revisão editorial",
    "aliases": [
      "Páginas vigiadas",
      "Sighted",
      "Edição patrulhada",
      "Patrolled"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Atesta que uma revisão específica foi patrulhada/verificada por revisor ou administrador contra vandalismo.",
    "params": [
      {
        "name": "revisão",
        "description": "Identificador da revisão revisada.",
        "required": true,
        "example": "rev-1"
      },
      {
        "name": "página",
        "description": "Título para gerar link direto de diff.",
        "example": ""
      },
      {
        "name": "status",
        "description": "Verificada, Patrulhada ou Pendente.",
        "example": "Verificada"
      },
      {
        "name": "revisor",
        "description": "Usuário que validou a edição.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da verificação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-restauro-pagina",
    "name": "Restauro de página",
    "aliases": [
      "Página restaurada",
      "Undeleted",
      "Restauração administrativa"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Registro formal de administrador restaurando página e histórico anteriormente eliminados após pedido de revisão.",
    "params": [
      {
        "name": "página",
        "description": "Título restaurado ao domínio ativo.",
        "required": true,
        "example": "Página Restaurada"
      },
      {
        "name": "motivo",
        "description": "Motivo da reversão da eliminação.",
        "required": true,
        "example": "Restauração deferida após revisão administrativa."
      },
      {
        "name": "administrador",
        "description": "Sysop que executou o restauro.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da restauração.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-movimentacao-administrativa",
    "name": "Movimentação administrativa",
    "aliases": [
      "Renomeação administrativa",
      "Histórico movido",
      "Página movida"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Registra movimentação técnica realizada por administrador com sobreposição de redirecionamento ou página protegida.",
    "params": [
      {
        "name": "origem",
        "description": "Título de origem antes da movimentação.",
        "required": true,
        "example": "Título Anterior"
      },
      {
        "name": "destino",
        "description": "Título de destino após movimentação.",
        "required": true,
        "example": "Título Canônico"
      },
      {
        "name": "motivo",
        "description": "Justificativa da movimentação administrativa.",
        "example": ""
      },
      {
        "name": "administrador",
        "description": "Sysop executor.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da movimentação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-importacao-transwiki",
    "name": "Importação transwiki",
    "aliases": [
      "Importado",
      "Transwiki",
      "Importação de histórico"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Certifica importação administrativa (XML ou transwiki) preservando integralmente o histórico de autores originais.",
    "params": [
      {
        "name": "origem",
        "description": "Título na wiki de origem.",
        "required": true,
        "example": "Página Original"
      },
      {
        "name": "projeto",
        "description": "Domínio ou nome da wiki fonte.",
        "required": true,
        "example": "MediaWiki XML"
      },
      {
        "name": "importador",
        "description": "Responsável pela importação.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da importação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-encerramento-discussao",
    "name": "Encerramento de discussão",
    "aliases": [
      "Discussão encerrada",
      "Closed discussion",
      "Arquivo de consenso"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Quadro oficial de encerramento administrativo ou burocrata sintetizando o resultado de votação ou consulta comunitária.",
    "params": [
      {
        "name": "resultado",
        "description": "Aprovado, Rejeitado, Sem consenso ou Arquivado.",
        "required": true,
        "example": "Consenso aprovado"
      },
      {
        "name": "justificativa",
        "description": "Resumo objetivo dos argumentos válidos.",
        "required": true,
        "example": "Discussão encerrada conforme leitura do consenso."
      },
      {
        "name": "encerrador",
        "description": "Quem encerrou o debate.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data de encerramento.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-sancionamento-comunitario",
    "name": "Sancionamento comunitário",
    "aliases": [
      "Sanção editorial",
      "Tópico banido",
      "Restrição temática",
      "Topic ban"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Registro formal de restrição temática ou proibição de interação aplicada por administradores ou Conselho de Arbitragem.",
    "params": [
      {
        "name": "usuário",
        "description": "Conta sujeita à restrição.",
        "required": true,
        "example": "Usuário"
      },
      {
        "name": "restrição",
        "description": "Descrição exata do banimento temático ou de interação.",
        "required": true,
        "example": "Restrição temática ativa."
      },
      {
        "name": "duração",
        "description": "Prazo ou revisão.",
        "example": "6 meses"
      },
      {
        "name": "decisão",
        "description": "Arbitragem ou consenso administrativo.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data de aplicação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-aprovacao-steward",
    "name": "Aprovação de steward",
    "aliases": [
      "Steward action",
      "Ação global",
      "Meta-wiki",
      "Burocrata global"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Registro oficial de intervenção global por Steward ou Burocrata Global (bloqueio global, renomeação global ou direitos interwiki).",
    "params": [
      {
        "name": "usuário",
        "description": "Nome de usuário objeto da ação global.",
        "required": true,
        "example": "Usuário"
      },
      {
        "name": "ação",
        "description": "Bloqueio global, Alteração de direitos ou Desbloqueio global.",
        "required": true,
        "example": "Ação administrativa global"
      },
      {
        "name": "justificativa",
        "description": "Número de tíquete ou justificativa no Meta-Wiki.",
        "example": ""
      },
      {
        "name": "steward",
        "description": "Responsável pela execução.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data do registro.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-diff-link",
    "name": "Diff",
    "aliases": [
      "Dif",
      "Especial:Diff",
      "Comparar revisão"
    ],
    "category": "administracao",
    "kind": "inline",
    "syntaxStyle": "mediawiki",
    "description": "Gera link direto clicável para comparar uma revisão específica de artigo com a versão anterior ou base informada.",
    "params": [
      {
        "name": "página",
        "description": "Título do artigo alvo do diff.",
        "required": true,
        "example": "MediaWiki"
      },
      {
        "name": "revisão",
        "description": "Revisão comparada (mais recente).",
        "required": true,
        "example": "rev-2"
      },
      {
        "name": "anterior",
        "description": "Revisão antiga base; se omitida usa a versão imediatamente anterior.",
        "example": ""
      },
      {
        "name": "rótulo",
        "description": "Texto amigável para o link de diff.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-protecao-predefinicao",
    "name": "Proteção de predefinição",
    "aliases": [
      "Pp-template",
      "Template protected",
      "Editor de predefinições"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Indica proteção de predefinição ou módulo de alta visibilidade, restringindo edições a administradores e editores de predefinições.",
    "params": [
      {
        "name": "motivo",
        "description": "Razão técnica da proteção de predefinição.",
        "required": true,
        "example": "Predefinição de alto uso protegida contra alterações indevidas."
      },
      {
        "name": "nível",
        "description": "editores de predefinições ou administradores.",
        "example": "editores de predefinições"
      },
      {
        "name": "transclusões",
        "description": "Estimativa de páginas que incluem este modelo.",
        "example": ""
      },
      {
        "name": "administrador",
        "description": "Sysop que aplicou a proteção.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data do registro.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-protecao-estendida",
    "name": "Proteção estendida",
    "aliases": [
      "Pp-extended",
      "Extended protected",
      "Autoconfirmados estendidos"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Sinaliza proteção estendida (30 dias de conta e 500 edições) aplicada por administradores em temas sensíveis ou disputados.",
    "params": [
      {
        "name": "motivo",
        "description": "Justificativa da proteção estendida.",
        "required": true,
        "example": "Edição restrita a usuários autoconfirmados estendidos."
      },
      {
        "name": "prazo",
        "description": "Duração da proteção estendida.",
        "example": "30 dias"
      },
      {
        "name": "administrador",
        "description": "Sysop responsável.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data do registro.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-protecao-pendente",
    "name": "Proteção pendente",
    "aliases": [
      "Pp-pc",
      "Pending changes",
      "Alterações pendentes",
      "Revisão pendente"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Informa que edições de usuários não confirmados ficam pendentes de aprovação por revisores antes de aparecerem na versão estável.",
    "params": [
      {
        "name": "motivo",
        "description": "Critério para exigir revisão prévia de edições.",
        "required": true,
        "example": "Alterações não revisadas aguardam aprovação de revisor."
      },
      {
        "name": "nível",
        "description": "nível 1 (revisores) ou nível 2 (administradores).",
        "example": "nível 1 (revisores)"
      },
      {
        "name": "prazo",
        "description": "Duração da configuração.",
        "example": "indefinido"
      },
      {
        "name": "administrador",
        "description": "Sysop configurador.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data de ativação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-pedido-edicao",
    "name": "Pedido de edição",
    "aliases": [
      "Edit protected",
      "EP",
      "FPER",
      "Pedido em página protegida"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Solicitação formal na página de discussão para que um administrador aplique uma alteração consensual em página protegida.",
    "params": [
      {
        "name": "página",
        "description": "Título da página onde a edição deve ser aplicada.",
        "required": true,
        "example": "Artigo Protegido"
      },
      {
        "name": "alteração",
        "description": "Descrição objetiva do trecho a inserir ou corrigir.",
        "required": true,
        "example": "Solicitação de atualização consensual."
      },
      {
        "name": "nível",
        "description": "proteção total, predefinição ou semiproteção.",
        "example": "proteção total"
      },
      {
        "name": "status",
        "description": "Aberto, Atendido ou Recusado.",
        "example": "Aberto"
      },
      {
        "name": "administrador",
        "description": "Sysop que avaliou o pedido.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data do pedido.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-pedido-desbloqueio",
    "name": "Pedido de desbloqueio",
    "aliases": [
      "Desbloquear",
      "Unblock request",
      "Revisão de bloqueio",
      "Appeal block"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Solicitação de revisão de bloqueio apresentada pelo usuário sancionado para análise por outro administrador.",
    "params": [
      {
        "name": "usuário",
        "description": "Conta que solicita o desbloqueio.",
        "required": true,
        "example": "Usuário"
      },
      {
        "name": "motivo",
        "description": "Razões apresentadas para revisão do bloqueio.",
        "required": true,
        "example": "Solicitação de revisão administrativa."
      },
      {
        "name": "status",
        "description": "Pendente, Aceito ou Recusado.",
        "example": "Pendente"
      },
      {
        "name": "parecer",
        "description": "Resposta do administrador avaliador.",
        "example": ""
      },
      {
        "name": "administrador",
        "description": "Sysop imparcial que revisou o pedido.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da solicitação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-aviso-guerra-edicoes",
    "name": "Aviso de guerra de edições",
    "aliases": [
      "Uw-3rr",
      "3RR",
      "Guerra de edições",
      "Regra das três reversões"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Advertência formal sobre a regra das três reversões (3RR) e conflito de edições, antecedendo possível bloqueio administrativo.",
    "params": [
      {
        "name": "página",
        "description": "Artigo onde ocorrem as reversões mútuas.",
        "required": true,
        "example": "Artigo em Disputa"
      },
      {
        "name": "reversões",
        "description": "Resumo do volume de reversões observado.",
        "example": ""
      },
      {
        "name": "administrador",
        "description": "Quem emitiu o aviso.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data do aviso.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-reversao-administrativa",
    "name": "Reversão administrativa",
    "aliases": [
      "Rollback",
      "Reversão em massa",
      "Reversor"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Registra reversão rápida (rollback) de edições impróprias ou vandalismo em massa com vínculo opcional ao diff correspondente.",
    "params": [
      {
        "name": "página",
        "description": "Artigo restaurado à versão estável.",
        "required": true,
        "example": "Artigo"
      },
      {
        "name": "motivo",
        "description": "Vandalismo, spam ou reversão em massa autorizada.",
        "required": true,
        "example": "Reversão administrativa para versão íntegra."
      },
      {
        "name": "revisão",
        "description": "Se informado, cria link direto para o diff.",
        "example": ""
      },
      {
        "name": "responsável",
        "description": "Executor da reversão.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da ação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-lista-negra-spam",
    "name": "Lista negra de spam",
    "aliases": [
      "Spam blacklist",
      "SBL",
      "Bloqueio de domínio"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Registro administrativo de inclusão de domínio externo na MediaWiki:Spam-blacklist por abuso repetido de ligações promocionais.",
    "params": [
      {
        "name": "domínio",
        "description": "Padrão ou domínio incluído na lista negra.",
        "required": true,
        "example": "dominio-bloqueado.invalid"
      },
      {
        "name": "motivo",
        "description": "Evidência de abuso de links externos.",
        "required": true,
        "example": "Inclusão preventiva por envio repetido de spam."
      },
      {
        "name": "administrador",
        "description": "Sysop que atualizou a lista.",
        "example": ""
      },
      {
        "name": "referência",
        "description": "Identificador do pedido na SBL.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data do registro.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-supressao-conta",
    "name": "Supressão de conta",
    "aliases": [
      "HideUser",
      "Ocultação de usuário",
      "Oversight de conta"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Registra ocultação completa de nome de usuário impróprio ou com exposição de dados pessoais via ferramenta HideUser / Oversight.",
    "params": [
      {
        "name": "identificador",
        "description": "Referência segura sem expor o nome proibido.",
        "required": true,
        "example": "Conta suprimida"
      },
      {
        "name": "motivo",
        "description": "Critério legal/editorial para supressão total.",
        "required": true,
        "example": "Supressão administrativa via HideUser."
      },
      {
        "name": "supervisor",
        "description": "Responsável autorizado.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da supressão.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-conta-trancada-globalmente",
    "name": "Conta trancada globalmente",
    "aliases": [
      "Locked",
      "Global lock",
      "Bloqueio global",
      "Conta bloqueada globalmente"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Indica na página de usuário que a conta unificada (SUL) encontra-se trancada globalmente por stewards em todos os projetos.",
    "params": [
      {
        "name": "usuário",
        "description": "Nome da conta global bloqueada.",
        "required": true,
        "example": "Usuário"
      },
      {
        "name": "motivo",
        "description": "Vandalismo transwiki, spam global ou comprometimento.",
        "required": true,
        "example": "Conta trancada globalmente em toda a rede wiki."
      },
      {
        "name": "steward",
        "description": "Steward que executou o trancamento.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data do trancamento.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-admin-interface",
    "name": "Administrador de interface",
    "aliases": [
      "IntAdmin",
      "Interface admin",
      "Admin de interface",
      "Editor de interface"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Certificado de burocrata registrando concessão ou remoção de privilégio de Administrador de Interface (edição de CSS/JS global).",
    "params": [
      {
        "name": "usuário",
        "description": "Conta com acesso a CSS/JS do site.",
        "required": true,
        "example": "Usuário"
      },
      {
        "name": "ação",
        "description": "Concedido, Renovado ou Removido.",
        "example": "Concedido"
      },
      {
        "name": "escopo",
        "description": "Folhas de estilo, scripts ou gadgets mantidos.",
        "example": "CSS/JS global do site"
      },
      {
        "name": "burocrata",
        "description": "Burocrata que aplicou o grupo interface-admin.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data do registro.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-usurpacao-conta",
    "name": "Usurpação de conta",
    "aliases": [
      "User usurpation",
      "CHU usurp",
      "Usurpação de nome"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Registra processo burocrático de usurpação/reatribuição de nome de usuário inativo e sem edições para outro editor requerente.",
    "params": [
      {
        "name": "conta",
        "description": "Nome de usuário inativo solicitado.",
        "required": true,
        "example": "ContaAlvo"
      },
      {
        "name": "solicitante",
        "description": "Editor que assumirá o identificador.",
        "required": true,
        "example": "Solicitante"
      },
      {
        "name": "status",
        "description": "Em análise, Aprovada ou Negada.",
        "example": "Em análise"
      },
      {
        "name": "burocrata",
        "description": "Responsável pela execução.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data do registro.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-teste-bot",
    "name": "Teste de bot",
    "aliases": [
      "Bot trial",
      "Auditoria de bot",
      "BAG trial"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Autorização temporária concedida por burocratas para testes controlados de edições automatizadas antes da flag definitiva de bot.",
    "params": [
      {
        "name": "robô",
        "description": "Nome da conta automatizada em avaliação.",
        "required": true,
        "example": "MeuBot"
      },
      {
        "name": "operador",
        "description": "Conta humana supervisora.",
        "required": true,
        "example": "Operador"
      },
      {
        "name": "edições",
        "description": "Quantidade máxima de edições permitidas na bateria.",
        "example": "50 edições"
      },
      {
        "name": "status",
        "description": "Em testes, Concluído ou Suspenso.",
        "example": "Em testes"
      },
      {
        "name": "burocrata",
        "description": "Burocrata / Grupo de aprovação.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da autorização.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-inatividade-administrativa",
    "name": "Inatividade administrativa",
    "aliases": [
      "Inactive admin",
      "Revisão por inatividade",
      "Desnomeação por inatividade"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Notificação oficial de burocrata sobre ausência prolongada de ações administrativas ou edições, com prazo para manutenção do estatuto.",
    "params": [
      {
        "name": "usuário",
        "description": "Administrador ou burocrata em revisão de atividade.",
        "required": true,
        "example": "Usuário"
      },
      {
        "name": "estatuto",
        "description": "Administrador, Burocrata ou CheckUser.",
        "required": true,
        "example": "Administrador"
      },
      {
        "name": "prazo",
        "description": "Tempo limite antes da remoção da flag.",
        "example": "30 dias"
      },
      {
        "name": "burocrata",
        "description": "Responsável pela auditoria periódica.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da notificação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-lista-negra-titulos",
    "name": "Lista negra de títulos",
    "aliases": [
      "Title blacklist",
      "Filtro de títulos",
      "Blacklist de títulos"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Registra expressão regular incluída na MediaWiki:Titleblacklist por administrador para impedir criação ou movimentação de títulos abusivos.",
    "params": [
      {
        "name": "padrão",
        "description": "Padrão bloqueado na Titleblacklist.",
        "required": true,
        "example": "^TítuloProibido.*"
      },
      {
        "name": "motivo",
        "description": "Justificativa da inclusão na blacklist.",
        "required": true,
        "example": "Prevenção de criação de títulos abusivos."
      },
      {
        "name": "administrador",
        "description": "Sysop que atualizou a regra.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data do registro.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-bloqueio-automatico",
    "name": "Bloqueio automático",
    "aliases": [
      "Autoblock",
      "Autobloqueio",
      "Bloqueio colateral"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Esclarece bloqueio automático de endereço IP disparado pelo software MediaWiki após tentativa de edição a partir de rede usada por conta bloqueada.",
    "params": [
      {
        "name": "id_bloqueio",
        "description": "Número identificador do registro automático.",
        "required": true,
        "example": "#1000"
      },
      {
        "name": "motivo",
        "description": "Explicação ou despacho administrativo sobre o autobloqueio.",
        "required": true,
        "example": "Bloqueio automático temporário herdado de sessão anterior."
      },
      {
        "name": "usuário",
        "description": "Editor impactado pelo bloqueio colateral.",
        "example": ""
      },
      {
        "name": "administrador",
        "description": "Sysop que analisou ou removeu o autobloqueio.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data do registro.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-filtro-global",
    "name": "Alteração de filtro global",
    "aliases": [
      "Global abuse filter",
      "Filtro global",
      "GlobalFilter"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Registra implementação ou ajuste em filtro global de edições aplicado transversalmente por Stewards ou administradores globais.",
    "params": [
      {
        "name": "filtro",
        "description": "Número e nome da regra global.",
        "required": true,
        "example": "Filtro Global #1"
      },
      {
        "name": "ação",
        "description": "Etiquetar, Avisar ou Impedir.",
        "example": "Ativado (etiquetar)"
      },
      {
        "name": "escopo",
        "description": "Wikis afetadas pela regra.",
        "example": "Todas as wikis"
      },
      {
        "name": "steward",
        "description": "Responsável pela configuração.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da alteração.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-edicao-massa-autorizada",
    "name": "Edição em massa autorizada",
    "aliases": [
      "Mass edit",
      "AWB",
      "AutoWikiBrowser",
      "Edição semiautomática"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Certifica autorização administrativa para uso de AutoWikiBrowser (AWB) ou ferramentas de edição semiautomática em lote.",
    "params": [
      {
        "name": "usuário",
        "description": "Conta incluída na lista de acesso AWB.",
        "required": true,
        "example": "Usuário"
      },
      {
        "name": "escopo",
        "description": "Tipos de tarefas permitidas em lote.",
        "required": true,
        "example": "Manutenção editorial assistida."
      },
      {
        "name": "ferramenta",
        "description": "AWB, JWB ou script assistido.",
        "example": "AutoWikiBrowser (AWB)"
      },
      {
        "name": "administrador",
        "description": "Sysop que concedeu acesso.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da autorização.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-verificador-nomeado",
    "name": "Verificador de contas nomeado",
    "aliases": [
      "CheckUser appointed",
      "Acesso CheckUser",
      "Flag CheckUser"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Registro formal de burocrata/steward sobre concessão, renovação ou encerramento de acesso à ferramenta privada de verificação de contas (CheckUser).",
    "params": [
      {
        "name": "usuário",
        "description": "Conta contemplada com acesso CheckUser.",
        "required": true,
        "example": "Usuário"
      },
      {
        "name": "ação",
        "description": "Concedido, Renovado ou Encerrado.",
        "example": "Concedido"
      },
      {
        "name": "quórum",
        "description": "Percentual e votos favoráveis.",
        "example": ""
      },
      {
        "name": "burocrata",
        "description": "Responsável pela nomeação.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da nomeação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-supervisor-nomeado",
    "name": "Supervisor nomeado",
    "aliases": [
      "Oversight appointed",
      "Supressor",
      "Suppressor"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Registro oficial de burocrata/steward formalizando atribuição ou retirada do estatuto de Supervisor (Oversight / Supressão).",
    "params": [
      {
        "name": "usuário",
        "description": "Conta com acesso de supressão.",
        "required": true,
        "example": "Usuário"
      },
      {
        "name": "ação",
        "description": "Concedido, Renovado ou Encerrado.",
        "example": "Concedido"
      },
      {
        "name": "mandato",
        "description": "Período regulamentar do cargo.",
        "example": ""
      },
      {
        "name": "burocrata",
        "description": "Executor do estatuto.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da posse.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-pedido-verificacao",
    "name": "Pedido de verificação",
    "aliases": [
      "SPI",
      "Sockpuppet investigation",
      "Investigação de fantoches",
      "Suspeita de sockpuppet"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Ficha de abertura de investigação de contas múltiplas (SPI) encaminhada para análise técnica de CheckUsers e administradores.",
    "params": [
      {
        "name": "conta_suspeita",
        "description": "Nome da conta principal ou suspeita investigada.",
        "required": true,
        "example": "ContaSuspeita"
      },
      {
        "name": "indícios",
        "description": "Síntese objetiva dos padrões observados.",
        "required": true,
        "example": "Indícios comportamentais anexados para verificação."
      },
      {
        "name": "status",
        "description": "Aberto, Em análise ou Arquivado.",
        "example": "Aberto"
      },
      {
        "name": "relator",
        "description": "Editor que abriu o pedido.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da abertura.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-arquivamento-administrativo",
    "name": "Arquivamento administrativo",
    "aliases": [
      "Speedy close",
      "Encerramento rápido",
      "NAC",
      "Close as snow"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Indica encerramento imediato de discussão ou pedido por administrador ou burocrata sob regra de bola de neve (WP:SNOW) ou pedido fora de escopo.",
    "params": [
      {
        "name": "discussão",
        "description": "Título da discussão encerrada rapidamente.",
        "required": true,
        "example": "Discussão comunitária"
      },
      {
        "name": "motivo",
        "description": "WP:SNOW, duplicado, fora de escopo ou inválido.",
        "required": true,
        "example": "Arquivado administrativamente por consenso inequívoco."
      },
      {
        "name": "encerrador",
        "description": "Responsável pelo arquivamento.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data do fechamento.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-isencao-filtro-taxa",
    "name": "Isenção de filtro de taxa",
    "aliases": [
      "Confirmed",
      "Confirmado",
      "Autoconfirmado manual",
      "Flood flag"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Registra concessão manual por burocrata ou administrador do estatuto Confirmado (autoconfirmed manual) ou Flood flag para tarefas em massa temporárias.",
    "params": [
      {
        "name": "usuário",
        "description": "Conta que recebeu flag temporária ou confirmada.",
        "required": true,
        "example": "Usuário"
      },
      {
        "name": "tipo",
        "description": "Confirmado ou Flood flag.",
        "example": "Flood flag (edição silenciosa)"
      },
      {
        "name": "duração",
        "description": "Prazo da permissão temporária.",
        "example": "24 horas"
      },
      {
        "name": "motivo",
        "description": "Finalidade da concessão.",
        "example": ""
      },
      {
        "name": "administrador",
        "description": "Autorizador.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da concessão.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-mediacao-administrativa",
    "name": "Mediação administrativa",
    "aliases": [
      "Admin mediation",
      "Aviso de mediação",
      "Disputa mediada"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Aviso de administrador ou mediador estabelecendo trégua de edições e regras de diálogo estruturado em verbetes com conflito ativo.",
    "params": [
      {
        "name": "página",
        "description": "Verbete objeto da mediação formal.",
        "required": true,
        "example": "Página em Mediação"
      },
      {
        "name": "mediador",
        "description": "Responsável pela condução imparcial.",
        "required": true,
        "example": "Mediador"
      },
      {
        "name": "termos",
        "description": "Condições combinadas entre as partes.",
        "example": ""
      },
      {
        "name": "status",
        "description": "Em mediação, Acordo firmado ou Encerrada.",
        "example": "Em mediação"
      },
      {
        "name": "data",
        "description": "Data de abertura.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-revisao-eliminacao",
    "name": "Revisão de eliminação",
    "aliases": [
      "DRV",
      "Deletion review",
      "Pedido de revisão de eliminação"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Registra contestação formal ou pedido de reavaliação administrativa sobre uma eliminação anterior (DRV / Deletion Review).",
    "params": [
      {
        "name": "página",
        "description": "Título cuja eliminação ou manutenção é revista.",
        "required": true,
        "example": "Artigo"
      },
      {
        "name": "decisão_original",
        "description": "Resumo do processo anterior (ER ou EC).",
        "required": true,
        "example": "Eliminação administrativa anterior"
      },
      {
        "name": "status",
        "description": "Em revisão, Endossada, Revertida ou Relistada.",
        "example": "Em revisão"
      },
      {
        "name": "administrador",
        "description": "Sysop que encerrou a DRV.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da revisão.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-fusao-contas",
    "name": "Fusão de contas",
    "aliases": [
      "User merge",
      "Unificação de conta",
      "SUL merge"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Certificado de burocrata atestando consolidação/unificação de conta local legada na conta global unificada (SUL).",
    "params": [
      {
        "name": "conta_local",
        "description": "Conta secundária ou local unificada.",
        "required": true,
        "example": "ContaOrigem"
      },
      {
        "name": "conta_destino",
        "description": "Conta global receptora das atribuições.",
        "required": true,
        "example": "ContaDestino"
      },
      {
        "name": "burocrata",
        "description": "Executor da unificação.",
        "example": ""
      },
      {
        "name": "status",
        "description": "Concluída ou Em processamento.",
        "example": "Concluída"
      },
      {
        "name": "data",
        "description": "Data do registro.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-importacao-massa",
    "name": "Registro de importação em massa",
    "aliases": [
      "Bulk import",
      "Importação XML",
      "Importador"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Documenta lote de importação XML executada por burocrata ou importador autorizado com contagem de páginas e atribuição preservada.",
    "params": [
      {
        "name": "origem",
        "description": "Identificação do dump ou pacote importado.",
        "required": true,
        "example": "Pacote XML"
      },
      {
        "name": "responsável",
        "description": "Conta com permissão import/importupload.",
        "required": true,
        "example": "Importador"
      },
      {
        "name": "quantidade",
        "description": "Número de páginas e revisões processadas.",
        "example": "Lote XML completo"
      },
      {
        "name": "data",
        "description": "Data da importação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-renuncia-estatuto",
    "name": "Renúncia de estatuto",
    "aliases": [
      "Admin resignation",
      "Self desysop",
      "Retorno voluntário",
      "Desnomeação voluntária"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Declaração formal processada por burocrata registrando saída voluntária e regular (\"in good standing\") de administrador ou burocrata.",
    "params": [
      {
        "name": "usuário",
        "description": "Conta que solicitou a remoção voluntária das ferramentas.",
        "required": true,
        "example": "Usuário"
      },
      {
        "name": "estatuto",
        "description": "Administrador, Burocrata ou CheckUser.",
        "required": true,
        "example": "Administrador"
      },
      {
        "name": "condição",
        "description": "Em boas condições (good standing) ou durante revisão.",
        "example": "Em boas condições (good standing)"
      },
      {
        "name": "burocrata",
        "description": "Burocrata que formalizou o pedido.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da renúncia.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-semiprotecao",
    "name": "Semiproteção",
    "aliases": [
      "Pp-semi",
      "Pp-semi-indef",
      "Semi-protected"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Marca artigo em nível administrativo de semiproteção, restringindo edições de contas novas ou não registradas por vandalismo recorrente.",
    "params": [
      {
        "name": "motivo",
        "description": "Razão administrativa aplicada no registro de proteção.",
        "required": true,
        "example": "Prevenção de vandalismo por contas não autoconfirmadas."
      },
      {
        "name": "prazo",
        "description": "Duração da proteção (ex.: 14 dias, indefinido).",
        "example": "14 dias"
      },
      {
        "name": "administrador",
        "description": "Sysop que aplicou a restrição.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data do registro.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-protecao-total",
    "name": "Proteção total",
    "aliases": [
      "Pp-protected",
      "Proteção completa",
      "Full protection"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Indica proteção total aplicada por administrador, limitando alterações diretas na página exclusivamente ao grupo de administradores.",
    "params": [
      {
        "name": "motivo",
        "description": "Fundamentação para restringir a administradores.",
        "required": true,
        "example": "Guerra de edições ou proteção institucional de conteúdo."
      },
      {
        "name": "prazo",
        "description": "Tempo de vigência da proteção total.",
        "example": "7 dias"
      },
      {
        "name": "administrador",
        "description": "Sysop responsável pelo bloqueio de edição.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da proteção.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-desprotecao",
    "name": "Desproteção de página",
    "aliases": [
      "Unprotect",
      "Página desprotegida",
      "Unprotected"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Registra redução ou remoção total de proteção administrativa após retorno da estabilidade editorial ou conclusão do prazo.",
    "params": [
      {
        "name": "página",
        "description": "Título que voltou ao regime normal de edição.",
        "required": true,
        "example": "Página"
      },
      {
        "name": "motivo",
        "description": "Justificativa da liberação.",
        "required": true,
        "example": "Restrição removida após estabilização editorial."
      },
      {
        "name": "administrador",
        "description": "Sysop que efetuou o desbloqueio da página.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data do registro.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-bloqueio-proxy",
    "name": "Bloqueio de proxy aberto",
    "aliases": [
      "Open proxy",
      "Proxy bloqueado",
      "Blocked proxy",
      "VPN block"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Notificação técnica de bloqueio administrativo sobre nó de saída Tor, VPN comercial ou proxy aberto conforme política anti-anonimizadores.",
    "params": [
      {
        "name": "faixa",
        "description": "Endereço IPv4/IPv6 ou bloco bloqueado.",
        "required": true,
        "example": "198.51.100.1"
      },
      {
        "name": "duração",
        "description": "Validade da restrição técnica.",
        "required": true,
        "example": "2 anos"
      },
      {
        "name": "serviço",
        "description": "Proxy aberto, VPN comercial ou nó Tor.",
        "example": "Proxy aberto / VPN pública"
      },
      {
        "name": "administrador",
        "description": "Sysop ou CheckUser executor.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da ação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-bloqueio-vandalismo",
    "name": "Bloqueio por vandalismo",
    "aliases": [
      "Uw-vaublock",
      "Vandalismo exclusivo",
      "Vandal-only block"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Comunica bloqueio indefinido aplicado por administrador a conta utilizada exclusivamente para vandalismo deliberado ou spam.",
    "params": [
      {
        "name": "usuário",
        "description": "Nome da conta sancionada.",
        "required": true,
        "example": "Usuário"
      },
      {
        "name": "motivo",
        "description": "Constatação de uso exclusivo para vandalismo.",
        "required": true,
        "example": "Conta utilizada exclusivamente para vandalismo."
      },
      {
        "name": "administrador",
        "description": "Sysop que aplicou o bloqueio.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data do bloqueio.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-conta-impropria",
    "name": "Aviso de conta imprópria",
    "aliases": [
      "Uw-ublock",
      "Nome impróprio",
      "Username block"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Informa bloqueio preventivo por nome de usuário promocional, ofensivo ou institucional, orientando pedido de renomeação junto a burocratas.",
    "params": [
      {
        "name": "usuário",
        "description": "Conta cujo nome infringe a política.",
        "required": true,
        "example": "ContaImpropria"
      },
      {
        "name": "critério",
        "description": "Promocional, confuso, ofensivo ou compartilhado.",
        "required": true,
        "example": "Violação da política de nomes de usuário."
      },
      {
        "name": "administrador",
        "description": "Sysop responsável pelo bloqueio.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da notificação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-omissao-redirecionamento",
    "name": "Omissão de redirecionamento",
    "aliases": [
      "Suppress redirect",
      "Supressão de redirecionamento",
      "Move without redirect"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Registra movimentação de página realizada por administrador ou eliminador sem criação automática de redirecionamento residual.",
    "params": [
      {
        "name": "origem",
        "description": "Nome suprimido sem deixar redirecionamento.",
        "required": true,
        "example": "Título Anterior"
      },
      {
        "name": "destino",
        "description": "Página final após movimentação.",
        "required": true,
        "example": "Título Correto"
      },
      {
        "name": "motivo",
        "description": "Razão para suprimir o redirecionamento.",
        "example": "Suprimido redirecionamento desnecessário."
      },
      {
        "name": "administrador",
        "description": "Sysop que usou suppressredirect.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data do registro.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-eliminacao-em-massa",
    "name": "Eliminação em massa",
    "aliases": [
      "Nuke",
      "Eliminação em lote",
      "Mass delete"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Documenta execução da ferramenta Special:Nuke por administrador para remover em lote páginas de spam ou vandalismo criadas por uma conta.",
    "params": [
      {
        "name": "alvo",
        "description": "Conta ou IP cujas páginas recém-criadas foram eliminadas.",
        "required": true,
        "example": "ContaSpam"
      },
      {
        "name": "quantidade",
        "description": "Total de páginas excluídas na operação Nuke.",
        "required": true,
        "example": "Lote de páginas"
      },
      {
        "name": "motivo",
        "description": "Spam, ataques ou vandalismo em série.",
        "example": "Remoção em lote via Special:Nuke."
      },
      {
        "name": "administrador",
        "description": "Sysop executor.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da operação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-alteracao-etiqueta",
    "name": "Alteração de etiqueta de edição",
    "aliases": [
      "Change tags",
      "Etiqueta administrativa",
      "Tag log"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Registra criação, desativação ou aplicação manual de etiquetas de revisão (ChangeTags) por administradores no histórico de edições.",
    "params": [
      {
        "name": "etiqueta",
        "description": "Slug da etiqueta no registro ChangeTags.",
        "required": true,
        "example": "etiqueta-administrativa"
      },
      {
        "name": "ação",
        "description": "Criada, Ativada, Aplicada ou Removida.",
        "example": "Aplicada à revisão"
      },
      {
        "name": "revisão",
        "description": "Revisão marcada pela etiqueta.",
        "example": ""
      },
      {
        "name": "administrador",
        "description": "Sysop responsável.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da alteração.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-burocrata-nomeado",
    "name": "Burocrata nomeado",
    "aliases": [
      "Bureaucrat appointed",
      "Eleição de burocrata",
      "RFB"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Certifica nomeação formal de novo burocrata após encerramento de Pedido de Burocrata (RfB) com quórum e aprovação comunitária.",
    "params": [
      {
        "name": "usuário",
        "description": "Conta que recebeu o estatuto de burocrata.",
        "required": true,
        "example": "Usuário"
      },
      {
        "name": "quórum",
        "description": "Percentual de aprovação e votos válidos.",
        "example": "Consenso comunitário aprovado"
      },
      {
        "name": "executor",
        "description": "Responsável pela atribuição da flag.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da nomeação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-administrador-nomeado",
    "name": "Administrador nomeado",
    "aliases": [
      "Admin appointed",
      "RFA",
      "Eleição de administrador"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Atestado oficial de burocrata formalizando aprovação de Pedido de Administração (RfA) e atribuição do estatuto de sysop.",
    "params": [
      {
        "name": "usuário",
        "description": "Conta eleita para o estatuto de administrador.",
        "required": true,
        "example": "Usuário"
      },
      {
        "name": "votos",
        "description": "Placar ou percentual de apoio no RfA.",
        "example": "Aprovado em consulta comunitária"
      },
      {
        "name": "burocrata",
        "description": "Burocrata que encerrou o RfA e concedeu a flag.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da posse.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-ocultacao-registro",
    "name": "Ocultação de registro administrativo",
    "aliases": [
      "Log suppression",
      "Ocultação de log",
      "LogRevDel"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Registro formal de ocultação/supressão de entrada específica nos registros públicos (LogRevDel) por administrador ou supervisor.",
    "params": [
      {
        "name": "registro",
        "description": "Identificador ou tipo de registro suprimido.",
        "required": true,
        "example": "Registro #1"
      },
      {
        "name": "motivo",
        "description": "Critério legal ou de privacidade aplicado.",
        "required": true,
        "example": "Supressão administrativa de campos sensíveis do log."
      },
      {
        "name": "campos",
        "description": "Ação/alvo, comentário ou usuário executor.",
        "example": "Comentário e detalhes privados"
      },
      {
        "name": "responsável",
        "description": "Autoridade que executou LogRevDel.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da ocultação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-sancao-discricionaria",
    "name": "Sanção discricionária",
    "aliases": [
      "Discretionary sanctions",
      "Sanções arbitrárias",
      "Ds/alert"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Aviso formal indicando que determinado tema ou usuário encontra-se sob regime de sanções discricionárias autorizadas pelo Conselho de Arbitragem.",
    "params": [
      {
        "name": "tema",
        "description": "Tema designado sob sanções discricionárias.",
        "required": true,
        "example": "Área Temática Designada"
      },
      {
        "name": "regra",
        "description": "Condição específica aplicável ao tema ou usuário.",
        "required": true,
        "example": "Regime de tolerância zero para guerras de edição e ataques pessoais."
      },
      {
        "name": "usuário",
        "description": "Editor formalmente cientificado da norma.",
        "example": ""
      },
      {
        "name": "administrador",
        "description": "Sysop que emitiu o aviso DS.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da notificação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-decisao-arbitragem",
    "name": "Decisão de arbitragem",
    "aliases": [
      "ArbCom",
      "Arbitration case",
      "Deliberação de arbitragem"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Publica deliberação vinculante do Conselho de Arbitragem (ArbCom) contendo número do caso, princípios aprovados e determinações a administradores/burocratas.",
    "params": [
      {
        "name": "caso",
        "description": "Identificação oficial do processo arbitral.",
        "required": true,
        "example": "Caso Arbitral"
      },
      {
        "name": "deliberação",
        "description": "Medidas determinadas aos editores, administradores ou burocratas.",
        "required": true,
        "example": "Deliberação arbitral aprovada pelo colegiado."
      },
      {
        "name": "relator",
        "description": "Membro responsável pela publicação oficial.",
        "example": ""
      },
      {
        "name": "status",
        "description": "Em instrução, Votação ou Finalizada.",
        "example": "Finalizada"
      },
      {
        "name": "data",
        "description": "Data da decisão.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-contribuicao-paga",
    "name": "Contribuição paga não declarada",
    "aliases": [
      "Undisclosed paid",
      "COI block",
      "Paid",
      "Edição paga"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Bloqueio ou exigência administrativa de transparência para edições remuneradas sem declaração obrigatória de conflito de interesses (Termos de Uso).",
    "params": [
      {
        "name": "usuário",
        "description": "Editor que realizou edições possivelmente remuneradas.",
        "required": true,
        "example": "Usuário"
      },
      {
        "name": "alvo",
        "description": "Entidade ou artigo relacionado ao conflito de interesses.",
        "required": true,
        "example": "Entidade não declarada"
      },
      {
        "name": "administrador",
        "description": "Sysop que registrou a exigência ou bloqueio.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data do registro.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-bloqueio-criacao-conta",
    "name": "Bloqueio de criação de conta",
    "aliases": [
      "Nocreate",
      "Account creation blocked",
      "Criação bloqueada"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Indica restrição técnica (nocreate) que impede registro de novas contas a partir de um IP ou faixa por abuso automatizado.",
    "params": [
      {
        "name": "faixa",
        "description": "Endereço ou rede bloqueada para novos cadastros.",
        "required": true,
        "example": "203.0.113.0/24"
      },
      {
        "name": "duração",
        "description": "Prazo da restrição nocreate.",
        "required": true,
        "example": "90 dias"
      },
      {
        "name": "motivo",
        "description": "Justificativa técnica do bloqueio de criação.",
        "example": "Prevenção de criação automatizada de contas."
      },
      {
        "name": "administrador",
        "description": "Sysop ou CheckUser executor.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da restrição.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-restricao-comunicacao",
    "name": "Restrição de comunicação",
    "aliases": [
      "Notalk",
      "Noemail",
      "Talk revoked",
      "Discussão revogada"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Agravamento de bloqueio aplicado por administrador revogando edição na própria página de discussão e/ou envio de e-mail por abuso contínuo.",
    "params": [
      {
        "name": "usuário",
        "description": "Usuário que teve o acesso de discussão/e-mail revogado.",
        "required": true,
        "example": "Usuário"
      },
      {
        "name": "motivo",
        "description": "Razão para revogar a página de discussão ou EmailUser.",
        "required": true,
        "example": "Uso abusivo dos canais de contestação durante o bloqueio."
      },
      {
        "name": "escopo",
        "description": "notalk, noemail ou ambos.",
        "example": "Página de discussão e e-mail"
      },
      {
        "name": "administrador",
        "description": "Sysop que aplicou a restrição.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da medida.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-eliminacao-arquivo",
    "name": "Eliminação de arquivo",
    "aliases": [
      "File deletion",
      "Arquivo eliminado",
      "Eliminação de mídia"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Registra remoção administrativa de arquivo de mídia (domínio Ficheiro/File) por ausência de licença livre, duplicidade ou violação autoral.",
    "params": [
      {
        "name": "arquivo",
        "description": "Título completo no domínio Ficheiro/File.",
        "required": true,
        "example": "Ficheiro:Exemplo.png"
      },
      {
        "name": "critério",
        "description": "Regra de eliminação de mídia aplicada.",
        "required": true,
        "example": "Licença incompatível ou ausente."
      },
      {
        "name": "administrador",
        "description": "Sysop responsável pela exclusão.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da eliminação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-reversao-arquivo",
    "name": "Reversão de arquivo",
    "aliases": [
      "File revert",
      "Versão restaurada de mídia",
      "Media revert"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Documenta restauração de versão anterior legítima de arquivo de mídia após carregamento indevido ou sobrescrita vandalizada.",
    "params": [
      {
        "name": "arquivo",
        "description": "Nome do arquivo revertido.",
        "required": true,
        "example": "Ficheiro:Exemplo.svg"
      },
      {
        "name": "motivo",
        "description": "Justificativa da restauração de versão.",
        "required": true,
        "example": "Versão anterior restaurada administrativamente."
      },
      {
        "name": "versão",
        "description": "Data/hora da revisão preservada.",
        "example": ""
      },
      {
        "name": "administrador",
        "description": "Sysop executor.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da ação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-bloqueio-midia",
    "name": "Bloqueio de mídia externa",
    "aliases": [
      "Bad image list",
      "Lista de imagens bloqueadas",
      "Media blacklist"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Registra inclusão de arquivo na MediaWiki:Bad_image_list por administrador para impedir transclusão abusiva fora de artigos autorizados.",
    "params": [
      {
        "name": "arquivo",
        "description": "Nome da mídia listada em Bad_image_list.",
        "required": true,
        "example": "Ficheiro:Restrito.jpg"
      },
      {
        "name": "motivo",
        "description": "Justificativa para bloquear transclusão geral.",
        "required": true,
        "example": "Prevenção de transclusão abusiva."
      },
      {
        "name": "administrador",
        "description": "Sysop que editou a lista.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da inclusão.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-excecao-filtro",
    "name": "Exceção de filtro de edições",
    "aliases": [
      "AbuseFilter exemption",
      "Exceção de filtro",
      "Filter bypass"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Registra ajuste de regra ou exceção pontual aplicada por administrador de filtros para corrigir falso positivo sobre ferramenta ou editor.",
    "params": [
      {
        "name": "filtro",
        "description": "Número e nome da regra no AbuseFilter.",
        "required": true,
        "example": "Filtro #1"
      },
      {
        "name": "motivo",
        "description": "Descrição do falso positivo corrigido.",
        "required": true,
        "example": "Ajuste administrativo de regra para eliminar falso positivo."
      },
      {
        "name": "beneficiário",
        "description": "Conta ou script beneficiado pela correção.",
        "example": ""
      },
      {
        "name": "administrador",
        "description": "Sysop / AbuseFilter helper.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data do ajuste.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-desbloqueio-condicionado",
    "name": "Desbloqueio condicionado",
    "aliases": [
      "Standard offer",
      "Segunda chance",
      "Conditional unblock",
      "One-strike unblock"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Desbloqueio administrativo excepcional concedido sob regime probatório (\"Standard Offer\" / tolerância zero) após período de afastamento.",
    "params": [
      {
        "name": "usuário",
        "description": "Editor que recebeu desbloqueio condicionado.",
        "required": true,
        "example": "Usuário"
      },
      {
        "name": "condição",
        "description": "Termos obrigatórios para manutenção do acesso.",
        "required": true,
        "example": "Compromisso estrito com as normas de convivência e edição."
      },
      {
        "name": "prazo",
        "description": "Duração da condicional.",
        "example": "12 meses"
      },
      {
        "name": "administrador",
        "description": "Sysop que autorizou a condicional.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da reabilitação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-sancao-direitos-autorais",
    "name": "Sanção por violação autoral",
    "aliases": [
      "Copyvio block",
      "Violação autoral reiterada",
      "Copyright enforcement"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Aplicação administrativa de bloqueio ou restrição preventiva após múltiplas inserções de texto protegido por direitos autorais.",
    "params": [
      {
        "name": "usuário",
        "description": "Usuário com reincidência em cópia não licenciada.",
        "required": true,
        "example": "Usuário"
      },
      {
        "name": "ocorrências",
        "description": "Quantidade ou páginas envolvidas.",
        "required": true,
        "example": "Reincidência em cópia literal sem licença compatível."
      },
      {
        "name": "administrador",
        "description": "Sysop executor.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da sanção.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-renomeacao-global",
    "name": "Renomeação global",
    "aliases": [
      "Global rename",
      "Special:GlobalRenameUser",
      "Steward rename"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Certifica renomeação unificada (SUL) executada por Steward ou Renomeador Global em todas as wikis vinculadas à conta.",
    "params": [
      {
        "name": "antigo",
        "description": "Identificador antigo da conta global.",
        "required": true,
        "example": "ContaAntiga"
      },
      {
        "name": "novo",
        "description": "Identificador atual em todos os projetos.",
        "required": true,
        "example": "ContaNova"
      },
      {
        "name": "executor",
        "description": "Responsável pelo processamento no Meta.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da conclusão.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-redefinicao-2fa",
    "name": "Redefinição de autenticação 2FA",
    "aliases": [
      "2FA reset",
      "Redefinição de 2FA",
      "Reset two-factor"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Registro de segurança de Steward ou Burocrata atestando remoção emergencial de autenticação em dois fatores após verificação de identidade.",
    "params": [
      {
        "name": "usuário",
        "description": "Conta que teve o 2FA redefinido.",
        "required": true,
        "example": "Usuário"
      },
      {
        "name": "motivo",
        "description": "Motivo validado antes da remoção do 2FA.",
        "required": true,
        "example": "Verificação formal de identidade concluída."
      },
      {
        "name": "executor",
        "description": "Responsável pela operação.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data do registro.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-bot-global",
    "name": "Autorização de bot global",
    "aliases": [
      "Global bot",
      "Bot global",
      "Interwiki bot flag"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Formaliza concessão do estatuto global de robô (Global Bot) por Steward para tarefas de manutenção automatizada interwiki.",
    "params": [
      {
        "name": "robô",
        "description": "Nome da conta automatizada.",
        "required": true,
        "example": "GlobalWikiBot"
      },
      {
        "name": "operador",
        "description": "Mantenedor principal do robô.",
        "required": true,
        "example": "Operador"
      },
      {
        "name": "tarefa",
        "description": "Atividades permitidas pela Política Padrão de Bots.",
        "example": "Manutenção automatizada conforme política global."
      },
      {
        "name": "steward",
        "description": "Steward que ativou a flag global.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da aprovação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-banimento-comunitario",
    "name": "Banimento comunitário",
    "aliases": [
      "Community ban",
      "Banimento comunitário",
      "Site ban"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Registra banimento integral em toda a wiki decidido por consenso comunitário ou Conselho de Arbitragem, vedando participação sob qualquer conta.",
    "params": [
      {
        "name": "usuário",
        "description": "Conta submetida ao banimento global do projeto.",
        "required": true,
        "example": "Usuário"
      },
      {
        "name": "origem",
        "description": "Referência à discussão ou processo arbitral.",
        "required": true,
        "example": "Consenso comunitário formal."
      },
      {
        "name": "administrador",
        "description": "Responsável pelo registro oficial.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data do banimento.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-remocao-emergencial",
    "name": "Remoção emergencial de estatuto",
    "aliases": [
      "Emergency desysop",
      "Remoção emergencial",
      "Account compromised"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Comunica revogação imediata e cautelar de ferramentas administrativas ou burocráticas por suspeita de comprometimento de conta.",
    "params": [
      {
        "name": "usuário",
        "description": "Usuário cujas flags foram suspensas por precaução.",
        "required": true,
        "example": "Usuário"
      },
      {
        "name": "estatuto",
        "description": "Flags removidas preventivamente.",
        "required": true,
        "example": "Administrador"
      },
      {
        "name": "motivo",
        "description": "Indício de comprometimento ou solicitação emergencial.",
        "example": "Suspensão cautelar por indício de comprometimento."
      },
      {
        "name": "executor",
        "description": "Autoridade que efetuou o desysop emergencial.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da ação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-desvio-bloqueio",
    "name": "Desvio de bloqueio",
    "aliases": [
      "Block evasion",
      "Evasão de bloqueio",
      "Sock block"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Marcação administrativa aplicada a conta secundária criada para contornar bloqueio vigente na conta principal.",
    "params": [
      {
        "name": "usuário",
        "description": "Conta nova identificada em desvio de bloqueio.",
        "required": true,
        "example": "Usuário"
      },
      {
        "name": "conta_original",
        "description": "Conta de origem cujo bloqueio foi evadido.",
        "required": true,
        "example": "ContaPrincipal"
      },
      {
        "name": "administrador",
        "description": "Sysop que confirmou o bloqueio.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da ação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-revisao-texto-oculto",
    "name": "Revisão de texto oculto",
    "aliases": [
      "Content removal",
      "Remoção por difamação",
      "BLP suppression"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Registro de remoção imediata por administrador/supervisor de material difamatório ou violação grave em biografia de pessoa viva.",
    "params": [
      {
        "name": "página",
        "description": "Artigo afetado pela supressão de trecho.",
        "required": true,
        "example": "Artigo"
      },
      {
        "name": "motivo",
        "description": "Motivo objetivo da ocultação.",
        "required": true,
        "example": "Violação grave de biografia de pessoa viva."
      },
      {
        "name": "responsável",
        "description": "Responsável pela remoção.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da ação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-protecao-vandalismo-massa",
    "name": "Proteção por vandalismo em massa",
    "aliases": [
      "Mass vandalism protection",
      "Emergency protect"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Registra proteção emergencial temporária contra onda coordenada de vandalismo em página visada.",
    "params": [
      {
        "name": "página",
        "description": "Verbete sob proteção emergencial.",
        "required": true,
        "example": "Artigo"
      },
      {
        "name": "nível",
        "description": "autoconfirmados, estendida ou administradores.",
        "example": "autoconfirmados"
      },
      {
        "name": "prazo",
        "description": "Prazo até a expiração automática.",
        "required": true,
        "example": "72 horas"
      },
      {
        "name": "administrador",
        "description": "Sysop que aplicou a medida.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da ação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-estatuto-importador",
    "name": "Estatuto de importador",
    "aliases": [
      "Importer flag",
      "Importador nomeado",
      "Transwiki importer"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Formaliza concessão ou remoção por burocrata da permissão de importação XML/transwiki mantendo histórico original.",
    "params": [
      {
        "name": "usuário",
        "description": "Conta que recebeu ou perdeu o estatuto.",
        "required": true,
        "example": "Usuário"
      },
      {
        "name": "ação",
        "description": "Concedido ou Removido.",
        "required": true,
        "example": "Concedido"
      },
      {
        "name": "escopo",
        "description": "Tipo de importação autorizada.",
        "example": "Importação transwiki"
      },
      {
        "name": "burocrata",
        "description": "Responsável pela atribuição.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data do despacho.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-estatuto-isento-captcha",
    "name": "Estatuto de isento de captcha",
    "aliases": [
      "Confirmed flag",
      "Auto-confirmed override",
      "Captcha exempt"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Atribuição manual de conta confirmada (confirmed) por administrador para liberar links externos e dispensar captchas.",
    "params": [
      {
        "name": "usuário",
        "description": "Conta incluída no grupo confirmed.",
        "required": true,
        "example": "Usuário"
      },
      {
        "name": "motivo",
        "description": "Razão para antecipar o estatuto confirmado.",
        "required": true,
        "example": "Conta verificada manualmente."
      },
      {
        "name": "administrador",
        "description": "Sysop que concedeu a permissão.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da ação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-estatuto-criador-contas",
    "name": "Estatuto de criador de contas",
    "aliases": [
      "Account creator",
      "Criador de contas nomeado"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Registra permissão concedida para criação em lote de contas acima do limite diário de IP durante eventos e oficinas.",
    "params": [
      {
        "name": "usuário",
        "description": "Usuário autorizado a criar múltiplas contas.",
        "required": true,
        "example": "Usuário"
      },
      {
        "name": "evento",
        "description": "Oficina, curso ou ação educacional vinculada.",
        "required": true,
        "example": "Evento editorial autorizado"
      },
      {
        "name": "prazo",
        "description": "Duração da flag accountcreator.",
        "example": "7 dias"
      },
      {
        "name": "burocrata",
        "description": "Responsável pela concessão.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data do registro.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-estatuto-patrulheiro",
    "name": "Estatuto de patrulheiro",
    "aliases": [
      "Patroller flag",
      "Reversor nomeado",
      "Rollback flag"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Documenta concessão ou remoção dos estatutos de Reversor / Patrulheiro para combate rápido a vandalismo.",
    "params": [
      {
        "name": "usuário",
        "description": "Editor avaliado.",
        "required": true,
        "example": "Usuário"
      },
      {
        "name": "estatuto",
        "description": "Permissão atribuída.",
        "required": true,
        "example": "Reversor"
      },
      {
        "name": "ação",
        "description": "Concedido ou Removido.",
        "example": "Concedido"
      },
      {
        "name": "administrador",
        "description": "Responsável pela decisão.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da ação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-estatuto-eliminador",
    "name": "Estatuto de eliminador",
    "aliases": [
      "Eliminator flag",
      "Eliminador nomeado"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Homologação por burocrata do estatuto de Eliminador após votação comunitária para encerrar eliminações.",
    "params": [
      {
        "name": "usuário",
        "description": "Candidato eleito ou ex-eliminador.",
        "required": true,
        "example": "Usuário"
      },
      {
        "name": "ação",
        "description": "Concedido ou Removido.",
        "required": true,
        "example": "Concedido"
      },
      {
        "name": "consenso",
        "description": "Percentual ou referência da votação.",
        "example": "Consenso comunitário."
      },
      {
        "name": "burocrata",
        "description": "Burocrata executor.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da alteração.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-alteracao-configuracao-local",
    "name": "Alteração de configuração local",
    "aliases": [
      "Site notice",
      "MediaWiki config",
      "Interface edit"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Registro de atualização no namespace MediaWiki: (Sitenotice, Gadgets, Common.js ou regras de interface).",
    "params": [
      {
        "name": "recurso",
        "description": "Página protegida de sistema ou script alterado.",
        "required": true,
        "example": "MediaWiki:Sitenotice"
      },
      {
        "name": "alteração",
        "description": "Resumo técnico da alteração de interface.",
        "required": true,
        "example": "Atualização de configuração local."
      },
      {
        "name": "responsável",
        "description": "Responsável pela publicação.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da mudança.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-lista-branca-spam",
    "name": "Lista branca de spam",
    "aliases": [
      "Spam whitelist",
      "Exceção de spam",
      "Whitelist request"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Aprova exceção na MediaWiki:Spam-whitelist para permitir citação específica de domínio bloqueado globalmente.",
    "params": [
      {
        "name": "domínio",
        "description": "Prefixo de URL incluído na whitelist.",
        "required": true,
        "example": "exemplo.org"
      },
      {
        "name": "motivo",
        "description": "Por que a exceção é segura e útil.",
        "required": true,
        "example": "Uso legítimo como fonte verificável."
      },
      {
        "name": "administrador",
        "description": "Sysop que registrou a exceção.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da aprovação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-lista-branca-titulos",
    "name": "Lista branca de títulos",
    "aliases": [
      "Title whitelist",
      "Exceção de título"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Autoriza exceção na TitleWhitelist para criar artigo legítimo bloqueado por filtro de títulos.",
    "params": [
      {
        "name": "padrão",
        "description": "Nome exato ou regra de exceção.",
        "required": true,
        "example": "Título autorizado"
      },
      {
        "name": "motivo",
        "description": "Razão editorial para liberar a criação.",
        "required": true,
        "example": "Falso positivo na lista negra de títulos."
      },
      {
        "name": "administrador",
        "description": "Sysop que efetuou a liberação.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data do registro.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-desbloqueio-global",
    "name": "Desbloqueio global",
    "aliases": [
      "Global unblock",
      "Steward unblock"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Comunica revogação de bloqueio global ou destrancamento de conta efetuado por Steward após revisão.",
    "params": [
      {
        "name": "usuário",
        "description": "Usuário ou IP reabilitado globalmente.",
        "required": true,
        "example": "Usuário"
      },
      {
        "name": "motivo",
        "description": "Motivo do desbloqueio ou destrancamento.",
        "required": true,
        "example": "Revisão concluída favoravelmente."
      },
      {
        "name": "steward",
        "description": "Steward responsável.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da ação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-auditoria-checkuser-concluida",
    "name": "Auditoria de CheckUser concluída",
    "aliases": [
      "CU audit",
      "Verificação negativa",
      "CheckUser cleared"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Declara formalmente que verificação técnica de CheckUser não encontrou vínculo técnico irregular (resultado negativo).",
    "params": [
      {
        "name": "usuário",
        "description": "Conta verificada sem vínculo irregular.",
        "required": true,
        "example": "Usuário"
      },
      {
        "name": "caso",
        "description": "Referência do pedido de verificação.",
        "required": true,
        "example": "Pedido de verificação"
      },
      {
        "name": "verificador",
        "description": "Verificador de contas que assinou o parecer.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da conclusão.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-concessao-temporaria-estatuto",
    "name": "Concessão temporária de estatuto",
    "aliases": [
      "Temp userright",
      "Adminship temporário",
      "Temporary flag"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Registra atribuição por prazo determinado de ferramentas administrativas ou burocráticas para força-tarefa específica.",
    "params": [
      {
        "name": "usuário",
        "description": "Usuário que recebeu a flag temporária.",
        "required": true,
        "example": "Usuário"
      },
      {
        "name": "estatuto",
        "description": "Permissão com data de expiração.",
        "required": true,
        "example": "Administrador"
      },
      {
        "name": "validade",
        "description": "Duração da concessão temporária.",
        "required": true,
        "example": "30 dias"
      },
      {
        "name": "burocrata",
        "description": "Responsável pela atribuição.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da concessão.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-desbloqueio-email",
    "name": "Desbloqueio de e-mail",
    "aliases": [
      "Email unblock",
      "Restauro de e-mail"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Comunica restabelecimento da ferramenta de envio de e-mail da conta após suspensão preventiva.",
    "params": [
      {
        "name": "usuário",
        "description": "Conta com recurso de e-mail reativado.",
        "required": true,
        "example": "Usuário"
      },
      {
        "name": "motivo",
        "description": "Justificativa do restabelecimento.",
        "required": true,
        "example": "Recurso reativado após revisão administrativa."
      },
      {
        "name": "administrador",
        "description": "Sysop que executou a reativação.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da ação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-transferencia-historico",
    "name": "Transferência de histórico administrativa",
    "aliases": [
      "History split",
      "Cisão de histórico"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Documenta separação (split) seletiva de revisões entre dois artigos preservando autoria e atribuição CC BY-SA.",
    "params": [
      {
        "name": "origem",
        "description": "Página de onde as revisões foram separadas.",
        "required": true,
        "example": "Página origem"
      },
      {
        "name": "destino",
        "description": "Página que recebeu as revisões cindidas.",
        "required": true,
        "example": "Página destino"
      },
      {
        "name": "administrador",
        "description": "Sysop executor da cisão de histórico.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da operação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-bloqueio-ipv6",
    "name": "Bloqueio de faixa IPv6",
    "aliases": [
      "IPv6 rangeblock",
      "Bloqueio /64"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Aviso técnico de bloqueio aplicado a prefixo IPv6 (/64 ou /48) por abuso rotativo de endereços.",
    "params": [
      {
        "name": "faixa",
        "description": "Bloco /64 ou /48 bloqueado.",
        "required": true,
        "example": "2001:db8::/64"
      },
      {
        "name": "duração",
        "description": "Tempo de vigência.",
        "required": true,
        "example": "14 dias"
      },
      {
        "name": "motivo",
        "description": "Justificativa técnica do rangeblock IPv6.",
        "example": "Abuso contínuo na faixa IPv6."
      },
      {
        "name": "administrador",
        "description": "Sysop que aplicou o bloqueio.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da ação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-homologacao-candidatura-burocrata",
    "name": "Homologação de candidatura burocrata",
    "aliases": [
      "Bureaucrat certification",
      "Encerramento de burocrata"
    ],
    "category": "administracao",
    "kind": "block",
    "syntaxStyle": "mediawiki",
    "description": "Despacho formal de burocrata homologando apuração de votos, verificação de quórum e conclusão de pedido de estatuto.",
    "params": [
      {
        "name": "candidatura",
        "description": "Nome da solicitação comunitária analisada.",
        "required": true,
        "example": "Candidatura"
      },
      {
        "name": "resultado",
        "description": "Aprovada, Rejeitada ou Sem consenso.",
        "required": true,
        "example": "Aprovada"
      },
      {
        "name": "quórum",
        "description": "Contagem final dos votos válidos.",
        "example": "Quórum atingido."
      },
      {
        "name": "burocrata",
        "description": "Responsável pela homologação.",
        "example": ""
      },
      {
        "name": "data",
        "description": "Data da homologação.",
        "example": "2026"
      }
    ]
  },
  {
    "id": "tpl-wikidot-infobox",
    "name": "Wikidot Infobox",
    "aliases": [
      "[[div class=\"infobox\"]]"
    ],
    "category": "wikidot",
    "kind": "block",
    "syntaxStyle": "wikidot",
    "snippetPattern": "[[div class=\"infobox\"]]\n**{{{título}}}**\n\n* **Categoria:** {{{categoria}}}\n* **Status:** {{{status}}}\n* **Autor:** {{{autor}}}\n* **Referência:** {{{referencia}}}\n[[/div]]",
    "description": "Caixa lateral flutuante no padrão Wikidot ([[div class=\"infobox\"]]) com suporte nativo a Markdown e links internos.",
    "params": [
      {
        "name": "título",
        "description": "Cabeçalho exibido no topo do card Wikidot.",
        "required": true,
        "example": "Ficha Técnica"
      },
      {
        "name": "categoria",
        "description": "Classificação principal.",
        "example": "Documentação"
      },
      {
        "name": "status",
        "description": "Situação atual.",
        "example": "Ativo"
      },
      {
        "name": "autor",
        "description": "Mantenedor ou autor.",
        "example": "Comunidade"
      },
      {
        "name": "referencia",
        "description": "Link [[Artigo]] ou URL.",
        "example": "[[Página Principal]]"
      }
    ]
  },
  {
    "id": "tpl-wikidot-callout",
    "name": "Wikidot Callout (Alerta)",
    "aliases": [
      "[[callout]]"
    ],
    "category": "wikidot",
    "kind": "block",
    "syntaxStyle": "wikidot",
    "snippetPattern": "[[callout type=\"{{{tipo}}}\" title=\"{{{título}}}\"]]\n{{{texto}}}\n[[/callout]]",
    "description": "Bloco de alerta estilizado do Wikidot ([[callout type=\"...\" title=\"...\"]]) para avisos, dicas, sucesso ou erros críticos.",
    "params": [
      {
        "name": "tipo",
        "description": "info, warning, danger, success ou note.",
        "required": true,
        "example": "warning"
      },
      {
        "name": "título",
        "description": "Cabeçalho do alerta.",
        "required": true,
        "example": "Alerta Editorial"
      },
      {
        "name": "texto",
        "description": "Corpo da mensagem (aceita Markdown/Wikitext).",
        "required": true,
        "example": "Revise as informações e cite fontes verificáveis."
      }
    ]
  },
  {
    "id": "tpl-wikidot-note",
    "name": "Wikidot Note",
    "aliases": [
      "[[note]]"
    ],
    "category": "wikidot",
    "kind": "block",
    "syntaxStyle": "wikidot",
    "snippetPattern": "[[note]]\n**{{{título}}}:** {{{texto}}}\n[[/note]]",
    "description": "Caixa de anotação rápida Wikidot ([[note]]...[[/note]]) ideal para observações editoriais no meio do texto.",
    "params": [
      {
        "name": "título",
        "description": "Prefixo em negrito da nota.",
        "example": "Nota editorial"
      },
      {
        "name": "texto",
        "description": "Texto explicativo da nota.",
        "required": true,
        "example": "Este trecho detalha parâmetros compatíveis com a arquitetura da wiki."
      }
    ]
  },
  {
    "id": "tpl-wikidot-navbox",
    "name": "Wikidot Navbox",
    "aliases": [
      "[[div class=\"navbox\"]]"
    ],
    "category": "wikidot",
    "kind": "block",
    "syntaxStyle": "wikidot",
    "snippetPattern": "[[div class=\"navbox\"]]\n**{{{título}}}**\n\n{{{links}}}\n[[/div]]",
    "description": "Caixa de navegação horizontal no padrão Wikidot ([[div class=\"navbox\"]]) para agrupar artigos relacionados no rodapé.",
    "params": [
      {
        "name": "título",
        "description": "Cabeçalho da Navbox.",
        "required": true,
        "example": "Navegação Temática"
      },
      {
        "name": "links",
        "description": "Artigos separados por · ou listas.",
        "required": true,
        "example": "[[Página Inicial]] · [[MediaWiki]] · [[Parsoid]]"
      }
    ]
  },
  {
    "id": "tpl-wikidot-collapsible",
    "name": "Wikidot Retrátil (Collapsible)",
    "aliases": [
      "[[collapsible]]"
    ],
    "category": "wikidot",
    "kind": "block",
    "syntaxStyle": "wikidot",
    "snippetPattern": "[[collapsible show=\"{{{mostrar}}}\" hide=\"{{{ocultar}}}\"]]\n{{{conteudo}}}\n[[/collapsible]]",
    "description": "Bloco expansível/retrátil interativo do Wikidot ([[collapsible show=\"...\" hide=\"...\"]]) usando disclosure nativo.",
    "params": [
      {
        "name": "mostrar",
        "description": "Rótulo do botão recolhido.",
        "required": true,
        "example": "+ Mostrar conteúdo oculto"
      },
      {
        "name": "ocultar",
        "description": "Rótulo alternativo.",
        "example": "- Ocultar conteúdo"
      },
      {
        "name": "conteudo",
        "description": "Texto, listas ou links internos.",
        "required": true,
        "example": "Conteúdo complementar organizado em bloco retrátil Wikidot."
      }
    ]
  },
  {
    "id": "tpl-wikidot-tabview",
    "name": "Wikidot Abas (Tabview)",
    "aliases": [
      "[[tabview]]",
      "[[tab]]"
    ],
    "category": "wikidot",
    "kind": "block",
    "syntaxStyle": "wikidot",
    "snippetPattern": "[[tabview]]\n[[tab {{{aba1}}}]]\n{{{conteudo1}}}\n[[/tab]]\n[[tab {{{aba2}}}]]\n{{{conteudo2}}}\n[[/tab]]\n[[/tabview]]",
    "description": "Container de abas organizadas do Wikidot ([[tabview]] + [[tab Nome]]) para comparar versões, etapas ou idiomas.",
    "params": [
      {
        "name": "aba1",
        "description": "Nome da primeira aba.",
        "required": true,
        "example": "Visão Geral"
      },
      {
        "name": "conteudo1",
        "description": "Texto da primeira aba.",
        "required": true,
        "example": "Descrição introdutória e contexto histórico."
      },
      {
        "name": "aba2",
        "description": "Nome da segunda aba.",
        "required": true,
        "example": "Detalhes Técnicos"
      },
      {
        "name": "conteudo2",
        "description": "Texto da segunda aba.",
        "required": true,
        "example": "Especificações, parâmetros e referências."
      }
    ]
  },
  {
    "id": "tpl-wikidot-quote",
    "name": "Wikidot Citação (Quote)",
    "aliases": [
      "[[quote]]"
    ],
    "category": "wikidot",
    "kind": "block",
    "syntaxStyle": "wikidot",
    "snippetPattern": "[[quote author=\"{{{autor}}}\" source=\"{{{fonte}}}\"]]\n{{{texto}}}\n[[/quote]]",
    "description": "Citação destacada do Wikidot ([[quote author=\"...\" source=\"...\"]]) com autoria e referência opcional.",
    "params": [
      {
        "name": "texto",
        "description": "Texto literal da citação.",
        "required": true,
        "example": "O conhecimento livre floresce quando ferramentas simples permitem colaboração aberta."
      },
      {
        "name": "autor",
        "description": "Nome do autor citado.",
        "example": "Autor"
      },
      {
        "name": "fonte",
        "description": "Livro, discurso ou artigo.",
        "example": ""
      }
    ]
  },
  {
    "id": "tpl-wikidot-code",
    "name": "Wikidot Bloco de Código",
    "aliases": [
      "[[code]]"
    ],
    "category": "wikidot",
    "kind": "block",
    "syntaxStyle": "wikidot",
    "snippetPattern": "[[code type=\"{{{tipo}}}\"]]\n{{{codigo}}}\n[[/code]]",
    "description": "Bloco de código monoespaçado do Wikidot ([[code type=\"...\"]]) com destaque de linguagem.",
    "params": [
      {
        "name": "tipo",
        "description": "typescript, javascript, python, css, html, wikitext.",
        "required": true,
        "example": "typescript"
      },
      {
        "name": "codigo",
        "description": "Trecho de código a exibir.",
        "required": true,
        "example": "function saudacao(nome: string) {\n  return `Olá, ${nome}!`;\n}"
      }
    ]
  },
  {
    "id": "tpl-wikidot-toc",
    "name": "Wikidot Sumário (TOC)",
    "aliases": [
      "[[toc]]"
    ],
    "category": "wikidot",
    "kind": "block",
    "syntaxStyle": "wikidot",
    "snippetPattern": "[[toc title=\"{{{título}}}\"]]",
    "description": "Marcador Wikidot [[toc]] que exibe o indicador de índice de seções do artigo.",
    "params": [
      {
        "name": "título",
        "description": "Rótulo exibido no marcador.",
        "example": "Índice (Sumário)"
      }
    ]
  },
  {
    "id": "tpl-wikidot-footnote",
    "name": "Wikidot Nota de Rodapé",
    "aliases": [
      "[[footnote]]"
    ],
    "category": "wikidot",
    "kind": "inline",
    "syntaxStyle": "wikidot",
    "snippetPattern": "[[footnote]]{{{texto}}}[[/footnote]]",
    "description": "Insere uma nota de rodapé no estilo Wikidot ([[footnote]]...[[/footnote]]), integrada automaticamente às referências do artigo.",
    "params": [
      {
        "name": "texto",
        "description": "Referência ou explicação exibida no rodapé.",
        "required": true,
        "example": "Nota bibliográfica verificada em fonte primária."
      }
    ]
  },
  {
    "id": "tpl-wikidot-module-rate",
    "name": "Wikidot Module Rate",
    "aliases": [
      "[[module Rate]]"
    ],
    "category": "wikidot",
    "kind": "block",
    "syntaxStyle": "wikidot",
    "snippetPattern": "[[module Rate label=\"{{{rotulo}}}\"]]",
    "description": "Módulo de avaliação comunitária do Wikidot ([[module Rate]]) exibindo widget de classificação editorial.",
    "params": [
      {
        "name": "rotulo",
        "description": "Texto do widget de avaliação.",
        "example": "Avaliação da página"
      }
    ]
  },
  {
    "id": "tpl-wikidot-module-listpages",
    "name": "Wikidot Module ListPages",
    "aliases": [
      "[[module ListPages]]"
    ],
    "category": "wikidot",
    "kind": "block",
    "syntaxStyle": "wikidot",
    "snippetPattern": "[[module ListPages category=\"{{{categoria}}}\" order=\"{{{ordem}}}\" limit=\"{{{limite}}}\"]]",
    "description": "Módulo Wikidot ListPages ([[module ListPages ...]]) para listar páginas por categoria, ordenação e limite.",
    "params": [
      {
        "name": "categoria",
        "description": "Filtro de categoria ou * para todas.",
        "example": "*"
      },
      {
        "name": "ordem",
        "description": "updated_at desc | created_at desc | title asc.",
        "example": "updated_at desc"
      },
      {
        "name": "limite",
        "description": "Quantidade máxima de itens.",
        "example": "5"
      }
    ]
  }
];
