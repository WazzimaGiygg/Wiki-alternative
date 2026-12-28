import React, { useState } from 'react';
import { ArrowLeft, Film, Maximize2, Minimize2 } from 'lucide-react';
import { AlphaPlayerV1Window } from '../AlphaPlayerV1Window';

export interface VideoEditorAppProps {
  onBackToApps?: () => void;
  onNotify?: (message: string, type: 'success' | 'warning' | 'info') => void;
}

export const VideoEditorApp: React.FC<VideoEditorAppProps> = ({
  onBackToApps,
  onNotify,
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  const toggleFullscreen = () => {
    setIsFullscreen((prev) => {
      const next = !prev;
      onNotify?.(
        next ? 'Editor de Vídeo em tela cheia.' : 'Saiu da tela cheia.',
        'info'
      );
      return next;
    });
  };

  return (
    <div
      id="video-editor-app"
      className={
        isFullscreen
          ? 'fixed inset-0 z-[120] flex flex-col bg-[#0c0e14] text-slate-100'
          : 'flex flex-col rounded-2xl border border-slate-700/80 bg-[#0c0e14] text-slate-100 overflow-hidden shadow-xl h-[calc(100vh-140px)] min-h-[740px]'
      }
    >
      <div className="flex items-center justify-between gap-3 px-3 py-2 bg-[#141824] border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          {onBackToApps && !isFullscreen && (
            <button
              type="button"
              onClick={onBackToApps}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer shrink-0"
            >
              <ArrowLeft size={14} />
              <span>Aplicativos</span>
            </button>
          )}
          <div className="flex items-center gap-2 min-w-0">
            <div className="p-1.5 rounded-lg bg-cyan-600/20 text-cyan-400 border border-cyan-500/30 shrink-0">
              <Film size={15} />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate flex items-center gap-2">
                <span>Alpha Player V1 · Editor de Vídeo</span>
                {isDirty && (
                  <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    Não salvo
                  </span>
                )}
              </div>
              <div className="text-[10px] text-slate-400 truncate">
                Timeline multifaixa · Keyframes · Efeitos · Trilhas locais · Exportação MP4 / WebM
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleFullscreen}
          title={isFullscreen ? 'Sair da tela cheia' : 'Expandir em tela cheia'}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer shrink-0"
        >
          {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          <span className="hidden sm:inline">
            {isFullscreen ? 'Restaurar' : 'Tela cheia'}
          </span>
        </button>
      </div>

      <div className="flex-1 min-h-0 overflow-hidden relative">
        <AlphaPlayerV1Window onDirtyChange={setIsDirty} />
      </div>
    </div>
  );
};

export default VideoEditorApp;
