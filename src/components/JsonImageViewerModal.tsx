import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileJson,
  Maximize2,
  Pencil,
  User,
  X,
  ZoomIn,
  ZoomOut,
  Calendar,
  Database,
  Scale,
  Tag,
  Plus,
} from 'lucide-react';
import { JsonImageDocument, UserProfile } from '../types';
import {
  JsonImageService,
  JSON_IMAGE_CATEGORIES,
  JSON_IMAGE_CATEGORIES_UPDATE_ID,
  JSON_IMAGE_UPDATE_ID,
  normalizeJsonImageCategories,
} from '../services/jsonImageService';
import { LICENSE_DEFINITIONS } from '../services/fileStorageService';

export interface JsonImageViewerData {
  doc?: JsonImageDocument | null;
  name: string;
  imageUrl?: string;
  description?: string;
  width?: number;
  height?: number;
  sizeBytes?: number;
  author?: string;
  uploadedAt?: string;
  license?: string;
  categories?: string[];
  storageLabel?: string;
}

interface JsonImageViewerModalProps {
  image: JsonImageViewerData | null;
  user?: UserProfile | null;
  onClose: () => void;
  onOpenFilePage?: (fileName: string) => void;
  onEditImage?: (doc: JsonImageDocument) => void;
  onCategoriesUpdated?: (doc: JsonImageDocument) => void;
}

const formatKb = (bytes?: number) => {
  if (!bytes || !Number.isFinite(bytes)) return '—';
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
};

export const JsonImageViewerModal: React.FC<JsonImageViewerModalProps> = ({
  image,
  user,
  onClose,
  onOpenFilePage,
  onEditImage,
  onCategoriesUpdated,
}) => {
  const [zoom, setZoom] = useState(1);
  const [copiedWikitext, setCopiedWikitext] = useState(false);
  const [isEditingCategories, setIsEditingCategories] = useState(false);
  const [draftCategories, setDraftCategories] = useState<string[]>([]);
  const [customCategoryInput, setCustomCategoryInput] = useState('');
  const [isSavingCategories, setIsSavingCategories] = useState(false);
  const [categoryFeedback, setCategoryFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    setZoom(1);
    setCopiedWikitext(false);
    setIsEditingCategories(false);
    setDraftCategories(normalizeJsonImageCategories(image?.doc?.categories || image?.categories || []));
    setCustomCategoryInput('');
    setCategoryFeedback(null);
  }, [image?.name, image?.doc?.id, image?.doc?.categories, image?.categories]);

  useEffect(() => {
    if (!image) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === '+' || e.key === '=') {
        setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))));
      } else if (e.key === '-') {
        setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))));
      } else if (e.key === '0') {
        setZoom(1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [image, onClose]);

  if (!image) return null;

  const doc = image.doc || null;
  const displayName = doc?.name || image.name;
  const displayUrl = doc?.dataUrl || image.imageUrl || doc?.thumbnailSm || '';
  const displayDescription = (doc?.description ?? image.description ?? '').trim();
  const displayWidth = doc?.width ?? image.width;
  const displayHeight = doc?.height ?? image.height;
  const displaySize = doc?.sizeBytes ?? image.sizeBytes;
  const displayAuthor = doc?.author || doc?.uploadedBy || image.author || 'Colaborador';
  const displayDate = doc?.updatedAt || doc?.createdAt || image.uploadedAt;
  const displayLicenseKey = (doc?.license || image.license || 'cc-by-sa-4.0') as keyof typeof LICENSE_DEFINITIONS;
  const licenseInfo = LICENSE_DEFINITIONS[displayLicenseKey] || LICENSE_DEFINITIONS['cc-by-sa-4.0'];
  const displayCategories = doc?.categories || image.categories || [];
  const displayStorage =
    image.storageLabel ||
    (doc?.storageTarget === 'firestore'
      ? 'Firestore'
      : doc?.storageTarget === 'local_fallback'
      ? 'Cache Local'
      : 'Banco JSON');
  const displayFormat = doc?.outputFormat
    ? doc.outputFormat.replace('image/', '').toUpperCase()
    : 'JSON';

  const wikitextSnippet = `[[Arquivo:${displayName}|thumb|320px|${displayDescription || displayName}]]`;

  const handleCopyWikitext = async () => {
    try {
      await navigator.clipboard.writeText(wikitextSnippet);
      setCopiedWikitext(true);
      setTimeout(() => setCopiedWikitext(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  return (
    <div
      className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-label={`Visualizar imagem JSON ${displayName}`}
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl w-full max-w-5xl max-h-[92vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/70">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="p-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 shrink-0">
              <FileJson className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm font-bold font-mono text-slate-900 dark:text-white truncate">
                {displayName}
              </h2>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5">
                <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                  Imagem JSON (&lt; 1 MB)
                </span>
                <span>·</span>
                <span className="font-mono">{displayFormat}</span>
                {displayWidth && displayHeight ? (
                  <>
                    <span>·</span>
                    <span className="font-mono tabular-nums">
                      {displayWidth}×{displayHeight}px
                    </span>
                  </>
                ) : null}
                <span>·</span>
                <span className="font-mono text-[10px]">{JSON_IMAGE_UPDATE_ID}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
              className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition cursor-pointer"
              title="Diminuir zoom (-)"
              aria-label="Diminuir zoom"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              className="px-2 py-1 rounded-lg text-[11px] font-mono font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 transition cursor-pointer tabular-nums"
              title="Restaurar zoom 100% (0)"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))}
              className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition cursor-pointer"
              title="Aumentar zoom (+)"
              aria-label="Aumentar zoom"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="ml-1 p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition cursor-pointer"
              title="Fechar janela (Esc)"
              aria-label="Fechar janela"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body: Image Canvas + Description Sidebar */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden">
          {/* Image Preview Stage */}
          <div
            className="flex-1 min-h-[260px] sm:min-h-[360px] lg:min-h-0 overflow-auto flex p-4 sm:p-6 bg-slate-100 dark:bg-slate-950"
            style={{
              backgroundImage:
                'radial-gradient(circle, rgba(148, 163, 184, 0.25) 1px, transparent 1px)',
              backgroundSize: '16px 16px',
            }}
          >
            {displayUrl ? (
              <img
                src={displayUrl}
                alt={displayDescription || displayName}
                style={{
                  transform: `scale(${zoom})`,
                  transformOrigin: 'center center',
                  transition: 'transform 0.15s ease',
                }}
                className="m-auto max-h-[68vh] max-w-full w-auto object-contain rounded-lg shadow-lg border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-900"
              />
            ) : (
              <div className="m-auto text-xs text-slate-500 dark:text-slate-400 italic">
                Não foi possível carregar a imagem recompilada.
              </div>
            )}
          </div>

          {/* Description & Metadata Column */}
          <aside className="w-full lg:w-[320px] xl:w-[350px] shrink-0 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 overflow-y-auto space-y-4">
            {/* Description */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Descrição da Imagem
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/70 text-xs sm:text-[13px] leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-words">
                {displayDescription || (
                  <span className="italic text-slate-400 dark:text-slate-500">
                    Nenhuma descrição informada para esta imagem JSON.
                  </span>
                )}
              </div>
            </div>

            {/* Metadata Grid */}
            <div className="space-y-2">
              <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Detalhes Técnicos
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800">
                  <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                    <Maximize2 className="w-3 h-3" /> Dimensões
                  </div>
                  <div className="font-mono font-semibold text-slate-800 dark:text-slate-200 mt-0.5 tabular-nums">
                    {displayWidth && displayHeight ? `${displayWidth}×${displayHeight}px` : '—'}
                  </div>
                  {doc?.resizeApplied && doc.originalWidth && doc.originalHeight && (
                    <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                      Orig.: {doc.originalWidth}×{doc.originalHeight}px
                    </div>
                  )}
                </div>

                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800">
                  <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                    <FileJson className="w-3 h-3" /> Tamanho JSON
                  </div>
                  <div className="font-mono font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5 tabular-nums">
                    {formatKb(displaySize)}
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800">
                  <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                    <User className="w-3 h-3" /> Autor
                  </div>
                  <div className="font-medium text-slate-800 dark:text-slate-200 mt-0.5 truncate" title={displayAuthor}>
                    {displayAuthor}
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800">
                  <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                    <Database className="w-3 h-3" /> Armazenamento
                  </div>
                  <div className="font-medium text-slate-800 dark:text-slate-200 mt-0.5">
                    {displayStorage}
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 col-span-2 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                      <Scale className="w-3 h-3" /> Licença
                    </div>
                    <div className="font-medium text-slate-800 dark:text-slate-200 mt-0.5 truncate">
                      {licenseInfo.label} ({licenseInfo.badge})
                    </div>
                  </div>
                  {displayDate && (
                    <div className="text-right shrink-0">
                      <div className="text-[10px] font-mono text-slate-400 flex items-center justify-end gap-1">
                        <Calendar className="w-3 h-3" /> Data
                      </div>
                      <div className="font-mono text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                        {new Date(displayDate).toLocaleDateString('pt-BR')}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Categories (WAL.18.C.123429.7EA) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <Tag className="w-3 h-3" /> Categorias
                </div>
                {doc && !isEditingCategories && (
                  <button
                    type="button"
                    onClick={() => {
                      setDraftCategories(normalizeJsonImageCategories(displayCategories));
                      setCategoryFeedback(null);
                      setIsEditingCategories(true);
                    }}
                    className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
                    title={`Gerenciar categorias (${JSON_IMAGE_CATEGORIES_UPDATE_ID})`}
                  >
                    <Pencil className="w-3 h-3" />
                    <span>Editar</span>
                  </button>
                )}
              </div>

              {!isEditingCategories ? (
                displayCategories.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {displayCategories.map((cat) => (
                      <span
                        key={cat}
                        className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-[11px] font-medium text-emerald-800 dark:text-emerald-300"
                      >
                        {cat}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] italic text-slate-400 dark:text-slate-500">
                    Nenhuma categoria atribuída a esta imagem JSON.
                  </p>
                )
              ) : (
                <div className="space-y-2.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <div className="flex flex-wrap gap-1">
                    {draftCategories.length === 0 ? (
                      <span className="text-[11px] text-slate-400 italic">Selecione categorias abaixo</span>
                    ) : (
                      draftCategories.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() =>
                            setDraftCategories((prev) => prev.filter((c) => c !== cat))
                          }
                          className="px-2 py-0.5 rounded bg-emerald-600 text-white text-[11px] font-medium flex items-center gap-1 hover:bg-emerald-700 cursor-pointer"
                          title="Clique para remover"
                        >
                          <span>{cat}</span>
                          <X className="w-3 h-3" />
                        </button>
                      ))
                    )}
                  </div>

                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={customCategoryInput}
                      onChange={(e) => setCustomCategoryInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          const next = normalizeJsonImageCategories([...draftCategories, customCategoryInput]);
                          setDraftCategories(next);
                          setCustomCategoryInput('');
                        }
                      }}
                      placeholder="Nova categoria..."
                      className="flex-1 min-w-0 px-2 py-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-[11px] text-slate-800 dark:text-slate-100 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!customCategoryInput.trim()) return;
                        setDraftCategories((prev) =>
                          normalizeJsonImageCategories([...prev, customCategoryInput])
                        );
                        setCustomCategoryInput('');
                      }}
                      className="px-2 py-1 rounded bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 text-[11px] font-semibold flex items-center gap-0.5 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" /> Add
                    </button>
                  </div>

                  <div className="space-y-1">
                    <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                      Sugestões rápidas (máx. 12):
                    </div>
                    <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                      {JSON_IMAGE_CATEGORIES.map((preset) => {
                        const active = draftCategories.some(
                          (c) => c.toLowerCase() === preset.toLowerCase()
                        );
                        return (
                          <button
                            key={preset}
                            type="button"
                            onClick={() =>
                              setDraftCategories((prev) =>
                                active
                                  ? prev.filter((c) => c.toLowerCase() !== preset.toLowerCase())
                                  : normalizeJsonImageCategories([...prev, preset])
                              )
                            }
                            className={`px-1.5 py-0.5 rounded text-[10px] border transition cursor-pointer ${
                              active
                                ? 'bg-emerald-100 dark:bg-emerald-950/70 border-emerald-400 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300 font-semibold'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-emerald-400'
                            }`}
                          >
                            {active ? '✓ ' : '+ '}
                            {preset}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-1.5 pt-1">
                    <button
                      type="button"
                      disabled={isSavingCategories}
                      onClick={() => {
                        setIsEditingCategories(false);
                        setCategoryFeedback(null);
                      }}
                      className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-600 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700 cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      disabled={isSavingCategories}
                      onClick={async () => {
                        if (!doc) return;
                        setIsSavingCategories(true);
                        setCategoryFeedback(null);
                        const res = await JsonImageService.updateJsonImageCategories(
                          doc.id,
                          draftCategories,
                          user || null
                        );
                        setIsSavingCategories(false);
                        if (!res.success || !res.document) {
                          setCategoryFeedback({
                            type: 'err',
                            text: res.error || 'Erro ao salvar categorias.',
                          });
                          return;
                        }
                        onCategoriesUpdated?.(res.document);
                        setIsEditingCategories(false);
                        setCategoryFeedback({
                          type: 'ok',
                          text: res.savedToFirestore
                            ? 'Categorias salvas no Firestore.'
                            : 'Categorias salvas localmente.',
                        });
                      }}
                      className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <Check className="w-3 h-3" />
                      <span>{isSavingCategories ? 'Salvando...' : 'Salvar Categorias'}</span>
                    </button>
                  </div>
                </div>
              )}

              {categoryFeedback && (
                <div
                  className={`text-[11px] px-2 py-1 rounded border ${
                    categoryFeedback.type === 'ok'
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                      : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
                  }`}
                >
                  {categoryFeedback.text}
                </div>
              )}
            </div>

            {/* Quick Wikitext */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Wikitext
              </div>
              <code className="block p-2 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[11px] font-mono text-slate-700 dark:text-slate-300 break-all">
                {wikitextSnippet}
              </code>
            </div>
          </aside>
        </div>

        {/* Footer Actions */}
        <div className="px-4 sm:px-5 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/70 flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={handleCopyWikitext}
            className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
              copiedWikitext
                ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}
          >
            {copiedWikitext ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedWikitext ? 'Wikitext copiado!' : 'Copiar Wikitext'}</span>
          </button>

          {doc && (
            <button
              type="button"
              onClick={() => JsonImageService.downloadJsonImage(doc)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Baixar .json</span>
            </button>
          )}

          {doc && onEditImage && (
            <button
              type="button"
              onClick={() => {
                onEditImage(doc);
                onClose();
              }}
              className="px-3 py-1.5 rounded-lg border border-blue-300 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Editar</span>
            </button>
          )}

          {onOpenFilePage && (
            <button
              type="button"
              onClick={() => {
                onOpenFilePage(displayName);
                onClose();
              }}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Ver Página do Arquivo</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold transition cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
