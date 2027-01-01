import React, { useEffect, useState } from 'react';
import {
  FileText,
  Table2,
  Presentation,
  PenTool,
  Sigma,
  Database,
  Home,
  Plus,
  Copy,
  Trash2,
  ExternalLink,
  Download,
} from 'lucide-react';
import {
  BaseDatabase,
  CalcWorkbook,
  DrawDocument,
  ImpressPresentation,
  LibreOfficeAppId,
  LibreOfficeDocData,
  LibreOfficeDocumentRecord,
  LibreOfficeStoredAppId,
  MathDocument,
} from '../../types/libreoffice';
import {
  LIBREOFFICE_MODULES,
  createId,
  createNewDocForApp,
  loadLibreOfficeDocs,
  saveLibreOfficeDocs,
} from '../../services/libreOfficeService';
import { sanitizeFilename, triggerTextDownload } from '../../utils/writerHelpers';
import { ModuleLoadingFallback } from '../ModuleLoadingFallback';

const LibreOfficeCalcApp = React.lazy(() =>
  import('./LibreOfficeCalcApp').then((m) => ({ default: m.LibreOfficeCalcApp }))
);
const LibreOfficeImpressApp = React.lazy(() =>
  import('./LibreOfficeImpressApp').then((m) => ({ default: m.LibreOfficeImpressApp }))
);
const LibreOfficeDrawApp = React.lazy(() =>
  import('./LibreOfficeDrawApp').then((m) => ({ default: m.LibreOfficeDrawApp }))
);
const LibreOfficeMathApp = React.lazy(() =>
  import('./LibreOfficeMathApp').then((m) => ({ default: m.LibreOfficeMathApp }))
);
const LibreOfficeBaseApp = React.lazy(() =>
  import('./LibreOfficeBaseApp').then((m) => ({ default: m.LibreOfficeBaseApp }))
);

interface LibreOfficeSuiteViewProps {
  initialApp?: LibreOfficeAppId;
  onOpenEditor?: (content?: string) => void;
  onNotify?: (message: string) => void;
}

const APP_ICONS: Record<LibreOfficeAppId, React.ComponentType<{ className?: string }>> = {
  home: Home,
  writer: FileText,
  calc: Table2,
  impress: Presentation,
  draw: PenTool,
  math: Sigma,
  base: Database,
};

export const LibreOfficeSuiteView: React.FC<LibreOfficeSuiteViewProps> = ({
  initialApp = 'home',
  onOpenEditor,
  onNotify,
}) => {
  const [docs, setDocs] = useState<LibreOfficeDocumentRecord[]>(() => loadLibreOfficeDocs());
  const [activeApp, setActiveApp] = useState<LibreOfficeAppId>(
    initialApp === 'writer' ? 'home' : initialApp
  );
  const [activeDocId, setActiveDocId] = useState<string | null>(null);

  useEffect(() => {
    if (initialApp === 'writer') {
      onOpenEditor?.();
      return;
    }
    setActiveApp(initialApp);
    if (initialApp !== 'home') {
      const match = docs.find((d) => d.app === initialApp);
      setActiveDocId(match?.id ?? null);
    }
  }, [initialApp]);

  useEffect(() => {
    saveLibreOfficeDocs(docs);
  }, [docs]);

  const currentDoc =
    activeApp !== 'home' && activeApp !== 'writer'
      ? docs.find((d) => d.id === activeDocId && d.app === activeApp) ||
        docs.find((d) => d.app === activeApp) ||
        null
      : null;

  const openModule = (appId: LibreOfficeAppId) => {
    if (appId === 'writer') {
      onOpenEditor?.();
      return;
    }
    setActiveApp(appId);
    if (appId === 'home') {
      setActiveDocId(null);
      return;
    }
    const existing = docs.find((d) => d.app === appId);
    if (existing) {
      setActiveDocId(existing.id);
    } else {
      const created = createNewDocForApp(appId);
      setDocs((prev) => [created, ...prev]);
      setActiveDocId(created.id);
    }
  };

  const handleCreateDoc = (app: LibreOfficeStoredAppId) => {
    const created = createNewDocForApp(app);
    setDocs((prev) => [created, ...prev]);
    setActiveApp(app);
    setActiveDocId(created.id);
    onNotify?.(`Novo documento "${created.title}" criado.`);
  };

  const handleDuplicateDoc = (doc: LibreOfficeDocumentRecord) => {
    const copy: LibreOfficeDocumentRecord = {
      ...doc,
      id: createId(doc.app),
      title: `${doc.title} (Cópia)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      data: JSON.parse(JSON.stringify(doc.data)),
    };
    setDocs((prev) => [copy, ...prev]);
    onNotify?.('Documento duplicado.');
  };

  const handleDeleteDoc = (docId: string) => {
    setDocs((prev) => prev.filter((d) => d.id !== docId));
    if (activeDocId === docId) setActiveDocId(null);
  };

  const handleUpdateDocData = (nextData: LibreOfficeDocData) => {
    if (!currentDoc) return;
    const updatedAt = new Date().toISOString();
    setDocs((prev) =>
      prev.map((d) => (d.id === currentDoc.id ? { ...d, data: nextData, updatedAt } : d))
    );
  };

  const handleRenameDoc = (nextTitle: string) => {
    if (!currentDoc) return;
    setDocs((prev) =>
      prev.map((d) =>
        d.id === currentDoc.id ? { ...d, title: nextTitle, updatedAt: new Date().toISOString() } : d
      )
    );
  };

  const handleInsertWikitext = (wikitext: string, label: string) => {
    if (onOpenEditor) {
      onOpenEditor(wikitext);
      onNotify?.(`${label} enviado para o editor de artigos.`);
    } else {
      navigator.clipboard?.writeText(wikitext).catch(() => {});
      onNotify?.(`Código Wikitext de ${label} copiado.`);
    }
  };

  const handleDownloadJson = () => {
    if (!currentDoc) return;
    triggerTextDownload(
      `${sanitizeFilename(currentDoc.title)}.json`,
      JSON.stringify(currentDoc, null, 2),
      'application/json;charset=utf-8'
    );
    onNotify?.('Documento exportado em JSON.');
  };

  const sortedRecent = [...docs].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  return (
    <div className="space-y-4">
      {/* Top app switcher bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {(['home', 'writer', 'calc', 'impress', 'draw', 'math', 'base'] as LibreOfficeAppId[]).map(
            (appId) => {
              const Icon = APP_ICONS[appId];
              const label =
                appId === 'home'
                  ? 'Central'
                  : LIBREOFFICE_MODULES.find((m) => m.id === appId)?.name || appId;
              const isActive = activeApp === appId;
              return (
                <button
                  key={appId}
                  type="button"
                  onClick={() => openModule(appId)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              );
            }
          )}
        </div>

        <a
          href="https://github.com/libreoffice"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 whitespace-nowrap shrink-0"
        >
          <span>github.com/libreoffice</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {/* Start Center */}
      {activeApp === 'home' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Suíte de Produtividade LibreOffice
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Aplicativos inspirados nos módulos oficiais do repositório LibreOffice (<span className="font-mono">sw/</span>, <span className="font-mono">sc/</span>, <span className="font-mono">sd/</span>, <span className="font-mono">starmath/</span> e <span className="font-mono">dbaccess/</span>), salvos localmente no navegador e integrados ao editor de artigos.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {LIBREOFFICE_MODULES.map((mod) => {
              const Icon = APP_ICONS[mod.id];
              const count =
                mod.id === 'writer' ? null : docs.filter((d) => d.app === mod.id).length;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => openModule(mod.id)}
                  className="text-left p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-400 dark:hover:border-slate-600 transition-colors flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`p-1.5 rounded border ${mod.badgeBgClass}`}>
                        <Icon className={`w-4 h-4 ${mod.accentClass}`} />
                      </span>
                      <div>
                        <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-tight">
                          {mod.name}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {mod.subtitle}
                        </div>
                      </div>
                    </div>
                    <span className="font-mono text-[10px] text-slate-400">{mod.repoModule}</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed flex-1">
                    {mod.description}
                  </p>
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>
                      {count === null
                        ? 'Abre o editor de artigos'
                        : `${count} arquivo(s) salvo(s)`}
                    </span>
                    <span className={`font-medium ${mod.accentClass}`}>Abrir →</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Recent files */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Documentos recentes
              </h3>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                {sortedRecent.length} item(ns) · salvo localmente
              </span>
            </div>
            <div className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-x-auto bg-white dark:bg-slate-900">
              <table className="w-full text-xs min-w-[540px]">
                <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-3 py-2 text-left font-semibold text-slate-600 dark:text-slate-300">
                      Título
                    </th>
                    <th className="px-3 py-2 text-left font-semibold text-slate-600 dark:text-slate-300">
                      Aplicativo
                    </th>
                    <th className="px-3 py-2 text-left font-semibold text-slate-600 dark:text-slate-300">
                      Atualizado
                    </th>
                    <th className="px-3 py-2 text-right font-semibold text-slate-600 dark:text-slate-300">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {sortedRecent.map((doc) => {
                    const mod = LIBREOFFICE_MODULES.find((m) => m.id === doc.app);
                    const Icon = APP_ICONS[doc.app];
                    return (
                      <tr key={doc.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="px-3 py-2">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveApp(doc.app);
                              setActiveDocId(doc.id);
                            }}
                            className="font-medium text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 text-left"
                          >
                            {doc.title}
                          </button>
                        </td>
                        <td className="px-3 py-2 text-slate-600 dark:text-slate-300">
                          <span className="inline-flex items-center gap-1.5">
                            <Icon className={`w-3.5 h-3.5 ${mod?.accentClass || ''}`} />
                            {mod?.name || doc.app}
                          </span>
                        </td>
                        <td className="px-3 py-2 font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          {new Date(doc.updatedAt).toLocaleString('pt-BR', {
                            day: '2-digit',
                            month: '2-digit',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                        <td className="px-3 py-2">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => handleDuplicateDoc(doc)}
                              title="Duplicar"
                              className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteDoc(doc.id)}
                              title="Excluir"
                              className="p-1 rounded hover:bg-rose-100 dark:hover:bg-rose-950/60 text-slate-500 hover:text-rose-600"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Active app workspace */}
      {activeApp !== 'home' && activeApp !== 'writer' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-1 min-w-[220px]">
              <input
                type="text"
                value={currentDoc?.title || ''}
                onChange={(e) => handleRenameDoc(e.target.value)}
                placeholder="Título do documento..."
                aria-label="Título do documento"
                className="flex-1 max-w-sm px-2.5 py-1.5 text-sm font-semibold rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
              <select
                value={currentDoc?.id || ''}
                onChange={(e) => setActiveDocId(e.target.value)}
                aria-label="Trocar documento"
                className="text-xs px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200"
              >
                {docs
                  .filter((d) => d.app === activeApp)
                  .map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.title}
                    </option>
                  ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleCreateDoc(activeApp)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Novo</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadJson}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>JSON</span>
              </button>
            </div>
          </div>

          <React.Suspense fallback={<ModuleLoadingFallback label="Carregando módulo LibreOffice..." />}>
          {currentDoc && activeApp === 'calc' && (
            <LibreOfficeCalcApp
              title={currentDoc.title}
              data={currentDoc.data as CalcWorkbook}
              onChange={handleUpdateDocData}
              onInsertWikitext={handleInsertWikitext}
              onNotify={onNotify}
            />
          )}
          {currentDoc && activeApp === 'impress' && (
            <LibreOfficeImpressApp
              title={currentDoc.title}
              data={currentDoc.data as ImpressPresentation}
              onChange={handleUpdateDocData}
              onInsertWikitext={handleInsertWikitext}
              onNotify={onNotify}
            />
          )}
          {currentDoc && activeApp === 'draw' && (
            <LibreOfficeDrawApp
              title={currentDoc.title}
              data={currentDoc.data as DrawDocument}
              onChange={handleUpdateDocData}
              onInsertWikitext={handleInsertWikitext}
              onNotify={onNotify}
            />
          )}
          {currentDoc && activeApp === 'math' && (
            <LibreOfficeMathApp
              title={currentDoc.title}
              data={currentDoc.data as MathDocument}
              onChange={handleUpdateDocData}
              onInsertWikitext={handleInsertWikitext}
              onNotify={onNotify}
            />
          )}
          {currentDoc && activeApp === 'base' && (
            <LibreOfficeBaseApp
              title={currentDoc.title}
              data={currentDoc.data as BaseDatabase}
              onChange={handleUpdateDocData}
              onInsertWikitext={handleInsertWikitext}
              onNotify={onNotify}
            />
          )}
          </React.Suspense>
        </div>
      )}
    </div>
  );
};

export default LibreOfficeSuiteView;
