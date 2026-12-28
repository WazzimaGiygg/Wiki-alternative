import React, { useMemo } from 'react';
import {
  FileEdit,
  FileJson,
  FileSpreadsheet,
  Film,
  FolderOpen,
  Music,
  Paintbrush,
  Presentation,
  PenTool,
  Sigma,
  Database,
} from 'lucide-react';
import { OsExplorerNode, OsFileExplorer } from '../OsFileExplorer';
import { LibreOfficeAppId } from '../../types/libreoffice';

export interface ApplicationsFolderViewProps {
  onOpenTextEditor: () => void;
  onOpenGimpEditor: () => void;
  onOpenJsonImageEditor: () => void;
  onOpenMidiEditor: () => void;
  onOpenVideoEditor: () => void;
  onOpenLibreOffice: (app: LibreOfficeAppId) => void;
}

export const ApplicationsFolderView: React.FC<ApplicationsFolderViewProps> = ({
  onOpenTextEditor,
  onOpenGimpEditor,
  onOpenJsonImageEditor,
  onOpenMidiEditor,
  onOpenVideoEditor,
  onOpenLibreOffice,
}) => {
  const nodes = useMemo<OsExplorerNode[]>(() => {
    const officeChildren: OsExplorerNode[] = [
      {
        id: 'app-lo-calc',
        name: 'Calc (Planilhas).app',
        kind: 'shortcut',
        typeLabel: 'Planilha eletrônica',
        description: 'Planilhas com fórmulas, formatação e exportação inspiradas no LibreOffice Calc.',
        categoryLabel: 'Suíte Office',
        sizeLabel: 'LibreOffice',
        icon: <FileSpreadsheet className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />,
        onOpen: () => onOpenLibreOffice('calc'),
      },
      {
        id: 'app-lo-impress',
        name: 'Impress (Apresentações).app',
        kind: 'shortcut',
        typeLabel: 'Apresentações',
        description: 'Editor de slides e apresentações visuais inspirado no LibreOffice Impress.',
        categoryLabel: 'Suíte Office',
        sizeLabel: 'LibreOffice',
        icon: <Presentation className="w-4 h-4 text-orange-600 dark:text-orange-400" />,
        onOpen: () => onOpenLibreOffice('impress'),
      },
      {
        id: 'app-lo-draw',
        name: 'Draw (Vetorial).app',
        kind: 'shortcut',
        typeLabel: 'Desenho vetorial',
        description: 'Fluxogramas, diagramas e formas vetoriais inspirados no LibreOffice Draw.',
        categoryLabel: 'Suíte Office',
        sizeLabel: 'LibreOffice',
        icon: <PenTool className="w-4 h-4 text-amber-600 dark:text-amber-400" />,
        onOpen: () => onOpenLibreOffice('draw'),
      },
      {
        id: 'app-lo-math',
        name: 'Math (Fórmulas).app',
        kind: 'shortcut',
        typeLabel: 'Editor de equações',
        description: 'Editor visual de fórmulas matemáticas e científicas inspirado no LibreOffice Math.',
        categoryLabel: 'Suíte Office',
        sizeLabel: 'LibreOffice',
        icon: <Sigma className="w-4 h-4 text-sky-600 dark:text-sky-400" />,
        onOpen: () => onOpenLibreOffice('math'),
      },
      {
        id: 'app-lo-base',
        name: 'Base (Banco de Dados).app',
        kind: 'shortcut',
        typeLabel: 'Banco de dados',
        description: 'Gerenciador local de tabelas e consultas inspirado no LibreOffice Base.',
        categoryLabel: 'Suíte Office',
        sizeLabel: 'LibreOffice',
        icon: <Database className="w-4 h-4 text-purple-600 dark:text-purple-400" />,
        onOpen: () => onOpenLibreOffice('base'),
      },
    ];

    return [
      {
        id: 'app-text-editor',
        name: 'Editor de Texto.app',
        kind: 'editable-app',
        typeLabel: 'Aplicativo · Texto',
        description:
          'Editor de texto e documentos com formatação rica, revisão e recursos inspirados no LibreOffice Writer.',
        categoryLabel: 'Editores',
        statusLabel: 'Disponível',
        statusTone: 'success',
        sizeLabel: 'Writer',
        icon: <FileEdit className="w-4 h-4 text-blue-600 dark:text-blue-400" />,
        metadata: [
          { label: 'Pasta', value: 'aplicativos/' },
          { label: 'Categoria', value: 'Editor de Texto' },
          { label: 'Referência', value: 'LibreOffice Writer' },
        ],
        actions: [
          {
            id: 'open-text-editor',
            label: 'Abrir editor',
            variant: 'primary',
            onClick: onOpenTextEditor,
          },
        ],
        onOpen: onOpenTextEditor,
      },
      {
        id: 'app-gimp-editor',
        name: 'Editor de Imagem (GIMP Studio).app',
        kind: 'editable-app',
        typeLabel: 'Aplicativo · Imagem',
        description:
          'Editor de imagem raster com camadas, modos de mesclagem, 18 ferramentas, seleções, histórico, histograma RGB, canais e filtros.',
        categoryLabel: 'Editores',
        statusLabel: 'Novo',
        statusTone: 'accent',
        sizeLabel: 'GIMP Studio',
        icon: <Paintbrush className="w-4 h-4 text-rose-600 dark:text-rose-400" />,
        metadata: [
          { label: 'Pasta', value: 'aplicativos/' },
          { label: 'Categoria', value: 'Editor de Imagem' },
          { label: 'Referência', value: 'GNOME GIMP' },
          { label: 'Exportação', value: 'PNG, JPEG, WebP' },
        ],
        actions: [
          {
            id: 'open-gimp-editor',
            label: 'Abrir GIMP Studio',
            variant: 'primary',
            onClick: onOpenGimpEditor,
          },
        ],
        onOpen: onOpenGimpEditor,
      },
      {
        id: 'app-json-image-editor',
        name: 'Editor de Imagens JSON.app',
        kind: 'editable-app',
        typeLabel: 'Aplicativo · Imagem JSON',
        description:
          'Editor dedicado para imagens estruturadas e categorias anexadas em JSON na enciclopédia.',
        categoryLabel: 'Editores',
        statusLabel: 'Disponível',
        statusTone: 'success',
        sizeLabel: 'WAL.15.C',
        icon: <FileJson className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />,
        metadata: [
          { label: 'Pasta', value: 'aplicativos/' },
          { label: 'Categoria', value: 'Editor de Imagem JSON' },
          { label: 'Código', value: 'WAL.15.C.1607.7EA' },
        ],
        actions: [
          {
            id: 'open-json-image-editor',
            label: 'Abrir editor JSON',
            variant: 'primary',
            onClick: onOpenJsonImageEditor,
          },
        ],
        onOpen: onOpenJsonImageEditor,
      },
      {
        id: 'app-midi-editor',
        name: 'Editor MIDI.app',
        kind: 'editable-app',
        typeLabel: 'Aplicativo · Áudio & MIDI',
        description:
          'Estúdio MIDI com Piano Roll multifaixa, bateria, sintetizador Web Audio em tempo real, salvamento local e exportação binária .mid.',
        categoryLabel: 'Editores',
        statusLabel: 'Novo',
        statusTone: 'accent',
        sizeLabel: 'SMF .mid',
        icon: <Music className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />,
        metadata: [
          { label: 'Pasta', value: 'aplicativos/' },
          { label: 'Categoria', value: 'Editor MIDI' },
          { label: 'Saída', value: 'Standard MIDI File (.mid)' },
        ],
        actions: [
          {
            id: 'open-midi-editor',
            label: 'Abrir Editor MIDI',
            variant: 'primary',
            onClick: onOpenMidiEditor,
          },
        ],
        onOpen: onOpenMidiEditor,
      },
      {
        id: 'app-video-editor',
        name: 'Editor de Vídeo (Alpha Player V1).app',
        kind: 'editable-app',
        typeLabel: 'Aplicativo · Vídeo',
        description:
          'Editor de vídeo multifaixa (Alpha Player V1) com timeline, transições, keyframes, efeitos VFX, VU meter, trilhas MP3 locais e exportação MP4/WebM.',
        categoryLabel: 'Editores',
        statusLabel: 'Novo',
        statusTone: 'accent',
        sizeLabel: 'Alpha V1',
        icon: <Film className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />,
        metadata: [
          { label: 'Pasta', value: 'aplicativos/' },
          { label: 'Categoria', value: 'Editor de Vídeo' },
          { label: 'Origem', value: 'WikiDesktop · Alpha Player V1' },
          { label: 'Saída', value: 'MP4 / WebM' },
        ],
        actions: [
          {
            id: 'open-video-editor',
            label: 'Abrir Editor de Vídeo',
            variant: 'primary',
            onClick: onOpenVideoEditor,
          },
        ],
        onOpen: onOpenVideoEditor,
      },
      {
        id: 'folder-suite-office',
        name: 'suíte-office',
        kind: 'folder',
        typeLabel: 'Pasta',
        description: 'Atalhos para os demais módulos inspirados no LibreOffice (Calc, Impress, Draw, Math e Base).',
        categoryLabel: 'Suíte Office',
        sizeLabel: `${officeChildren.length} apps`,
        icon: <FolderOpen className="w-4 h-4 text-amber-600 dark:text-amber-400" />,
        children: officeChildren,
      },
    ];
  }, [onOpenGimpEditor, onOpenJsonImageEditor, onOpenLibreOffice, onOpenMidiEditor, onOpenTextEditor, onOpenVideoEditor]);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Pasta de aplicativos
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Clique duas vezes ou pressione Abrir para iniciar os editores de texto, imagem, MIDI e vídeo.
          </p>
        </div>
        <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
          5 editores · 1 pasta office
        </span>
      </div>

      <OsFileExplorer
        rootLabel="aplicativos"
        nodes={nodes}
        defaultViewMode="grid"
        defaultShowTree={true}
        defaultShowPreview={true}
        minHeightClass="min-h-[420px]"
        searchPlaceholder="Buscar em aplicativos..."
        emptyMessage="Nenhum aplicativo encontrado para esta busca."
      />
    </div>
  );
};

export default ApplicationsFolderView;
