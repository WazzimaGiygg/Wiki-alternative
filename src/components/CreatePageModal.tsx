import React, { useEffect, useMemo, useState } from 'react';
import { PlusCircle, X, FolderTree, FolderPlus, Sparkles, Bot, AlertCircle } from 'lucide-react';
import { WikiPage, UserProfile } from '../types';
import { GeminiChatbotDrawer } from './GeminiChatbotDrawer';
import { buildCollectionTree } from '../data/collectionsTaxonomy';

interface CreatePageModalProps {
  isOpen: boolean;
  user: UserProfile | null;
  existingPages?: WikiPage[];
  initialParentUid?: string | null;
  onClose: () => void;
  onCreate: (pageData: Omit<WikiPage, 'criadoEm' | 'articleCount'>) => Promise<void>;
}

const DEFAULT_CATEGORIES = [
  'Ciência',
  'Tecnologia',
  'Engenharia',
  'História',
  'Geografia',
  'Transporte & Infraestrutura',
  'Meio Ambiente',
  'Saúde',
  'Direito & Legislação',
  'Economia',
  'Educação',
  'Cultura & Tecnologia',
  'Esportes',
  'Comunicação',
  'Gastronomia',
  'Biografias',
  'Astronáutica',
  'Turismo & Lazer',
  'Segurança',
  'Referências & Dados',
  'Geral',
];

export const CreatePageModal: React.FC<CreatePageModalProps> = ({
  isOpen,
  user,
  existingPages = [],
  initialParentUid = null,
  onClose,
  onCreate,
}) => {
  const [uid, setUid] = useState('');
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [categoria, setCategoria] = useState('Geral');
  const [icon, setIcon] = useState('📄');
  const [tagsInput, setTagsInput] = useState('');
  const [collectionType, setCollectionType] = useState<'root' | 'sub'>(
    initialParentUid ? 'sub' : 'root'
  );
  const [parentUid, setParentUid] = useState<string>(initialParentUid || '');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showGeminiChat, setShowGeminiChat] = useState(false);

  const rootOptions = useMemo(() => {
    const tree = buildCollectionTree(existingPages, [], true);
    return tree.roots.map((n) => n.entry);
  }, [existingPages]);

  useEffect(() => {
    if (!isOpen) return;
    setFormError(null);
    if (initialParentUid) {
      setCollectionType('sub');
      setParentUid(initialParentUid);
      const parent = rootOptions.find(
        (r) => r.uid.toLowerCase() === initialParentUid.toLowerCase()
      );
      if (parent?.categoria) {
        setCategoria(parent.categoria);
      }
      setIcon('📂');
    } else {
      setCollectionType('root');
      setParentUid('');
      setIcon('📚');
    }
  }, [isOpen, initialParentUid, rootOptions]);

  if (!isOpen) return null;

  const slugify = (text: string) =>
    text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/(^_|_$)+/g, '');

  const handleApplyFromGemini = (colData: {
    titulo: string;
    uid: string;
    descricao: string;
    categoria: string;
    icon: string;
    tags: string[];
  }) => {
    if (colData.titulo) setTitulo(colData.titulo);
    if (colData.uid) setUid(slugify(colData.uid));
    if (colData.descricao) setDescricao(colData.descricao);
    if (colData.categoria) setCategoria(colData.categoria);
    if (colData.icon) setIcon(colData.icon);
    if (colData.tags && colData.tags.length > 0) {
      setTagsInput(colData.tags.join(', '));
    }
  };

  const handleTituloChange = (val: string) => {
    setTitulo(val);
    if (!uid || uid === slugify(titulo)) {
      setUid(slugify(val));
    }
  };

  const handleParentChange = (nextParentUid: string) => {
    setParentUid(nextParentUid);
    const parent = rootOptions.find((r) => r.uid === nextParentUid);
    if (parent?.categoria) {
      setCategoria(parent.categoria);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!uid.trim() || !titulo.trim() || !descricao.trim()) {
      setFormError('Por favor, preencha todos os campos obrigatórios.');
      return;
    }
    if (collectionType === 'sub' && !parentUid.trim()) {
      setFormError('Selecione uma Coleção Principal para vincular esta subcoleção.');
      return;
    }

    setIsSubmitting(true);
    try {
      const tags = tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const isSub = collectionType === 'sub' && Boolean(parentUid.trim());

      await onCreate({
        uid: uid.trim(),
        titulo: titulo.trim(),
        descricao: descricao.trim(),
        categoria: categoria.trim(),
        autor: user?.displayName || 'Colaborador WikiWorldWeb',
        icon: icon.trim() || (isSub ? '📂' : '📚'),
        tags,
        status: 'ativo',
        isSubcollection: isSub,
        ...(isSub ? { parentUid: parentUid.trim() } : {}),
      });
      setUid('');
      setTitulo('');
      setDescricao('');
      setTagsInput('');
      setParentUid('');
      setCollectionType('root');
      onClose();
    } catch (err) {
      console.error(err);
      setFormError('Erro ao criar coleção. Verifique sua conexão e permissões.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const categoryChoices = DEFAULT_CATEGORIES.includes(categoria)
    ? DEFAULT_CATEGORIES
    : [categoria, ...DEFAULT_CATEGORIES];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 select-none">
      <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded shadow-xl overflow-hidden animate-in zoom-in-95 text-xs">
        <div className="bg-[#1e293b] p-3 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2">
            {collectionType === 'sub' ? (
              <FolderPlus size={16} className="text-emerald-400" />
            ) : (
              <PlusCircle size={16} className="text-blue-400" />
            )}
            <h3 className="font-bold text-xs uppercase tracking-wider font-mono">
              {collectionType === 'sub' ? 'Criar Nova Subcoleção' : 'Criar Nova Coleção'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-white/70 hover:text-white p-0.5 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Banner de Auxílio do Chatbot Gemini AI Studio */}
        <div className="bg-gradient-to-r from-blue-900/40 via-indigo-900/30 to-purple-900/20 px-4 py-2 border-b border-blue-200/40 dark:border-blue-800/40 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[11px] text-blue-700 dark:text-blue-300">
            <Sparkles size={14} className="text-amber-400 animate-pulse shrink-0" />
            <span>Precisa de sugestões ou estruturação temática?</span>
          </div>
          <button
            type="button"
            onClick={() => setShowGeminiChat(true)}
            className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-medium flex items-center gap-1 transition shadow-xs cursor-pointer"
          >
            <Bot size={12} />
            <span>Chatbot Gemini</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-3">
          {/* Tipo: Coleção Principal vs Subcoleção */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1 font-mono">
              Hierarquia *
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setCollectionType('root');
                  setParentUid('');
                }}
                className={`flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded border text-[11px] font-semibold transition cursor-pointer ${
                  collectionType === 'root'
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                }`}
              >
                <FolderTree size={12} />
                <span>Coleção Principal</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setCollectionType('sub');
                  if (!parentUid && rootOptions[0]) {
                    handleParentChange(rootOptions[0].uid);
                  }
                }}
                className={`flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded border text-[11px] font-semibold transition cursor-pointer ${
                  collectionType === 'sub'
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                }`}
              >
                <FolderPlus size={12} />
                <span>Subcoleção</span>
              </button>
            </div>
          </div>

          {collectionType === 'sub' && (
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-0.5 font-mono">
                Coleção Pai *
              </label>
              <select
                value={parentUid}
                onChange={(e) => handleParentChange(e.target.value)}
                required
                className="w-full px-2.5 py-1 rounded bg-slate-50 dark:bg-slate-800/80 border border-emerald-400 dark:border-emerald-700 text-slate-900 dark:text-slate-100 focus:ring-1 focus:ring-emerald-500"
              >
                <option value="">Selecione a coleção principal...</option>
                {rootOptions.map((root) => (
                  <option key={root.uid} value={root.uid}>
                    {root.icon || '📚'} {root.titulo} ({root.uid})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-0.5 font-mono">
              {collectionType === 'sub' ? 'Título da Subcoleção *' : 'Título da Coleção *'}
            </label>
            <input
              type="text"
              value={titulo}
              onChange={(e) => handleTituloChange(e.target.value)}
              placeholder={
                collectionType === 'sub'
                  ? 'Ex: Linhas de Metrô de São Paulo'
                  : 'Ex: Metropolitano de São Paulo'
              }
              required
              className="w-full px-2.5 py-1 rounded bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:ring-1 focus:ring-blue-500 font-bold"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-0.5 font-mono">
                UID (Slug Firestore) *
              </label>
              <input
                type="text"
                value={uid}
                onChange={(e) => setUid(slugify(e.target.value))}
                placeholder="ex: metro_sp"
                required
                className="w-full px-2.5 py-1 font-mono text-xs rounded bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 text-blue-600 dark:text-blue-400 focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-0.5 font-mono">
                Ícone / Emoji
              </label>
              <input
                type="text"
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                placeholder="Ex: 🚇, 📚, ⚡"
                className="w-full px-2.5 py-1 rounded bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-center focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-0.5 font-mono">
              Categoria *
            </label>
            <select
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              className="w-full px-2.5 py-1 rounded bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:ring-1 focus:ring-blue-500"
            >
              {categoryChoices.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-0.5 font-mono">
              Descrição / Resumo *
            </label>
            <textarea
              rows={2}
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Descreva o escopo desta coleção..."
              required
              className="w-full px-2.5 py-1 rounded bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:ring-1 focus:ring-blue-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-0.5 font-mono">
              Tags (vírgula)
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="Ex: São Paulo, Trens, Linhas"
              className="w-full px-2.5 py-1 text-xs rounded bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {formError && (
            <div className="flex items-start gap-1.5 px-2.5 py-1.5 rounded bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-[11px]">
              <AlertCircle size={13} className="flex-shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-1.5">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1 rounded text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`px-3.5 py-1 rounded text-xs font-semibold text-white shadow-xs transition disabled:opacity-50 cursor-pointer ${
                collectionType === 'sub'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {isSubmitting
                ? 'Criando...'
                : collectionType === 'sub'
                ? 'Criar Subcoleção'
                : 'Criar Coleção'}
            </button>
          </div>
        </form>
      </div>

      {/* Assistente Chatbot Gemini em Modo Coleção */}
      <GeminiChatbotDrawer
        isOpen={showGeminiChat}
        onClose={() => setShowGeminiChat(false)}
        currentUser={user}
        contextMode="collection"
        currentCollection={{
          titulo,
          uid,
          descricao,
          categoria,
        }}
        onApplyToCollection={handleApplyFromGemini}
      />
    </div>
  );
};

