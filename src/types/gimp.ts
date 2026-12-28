export type GimpToolId =
  | 'move'
  | 'rect-select'
  | 'ellipse-select'
  | 'fuzzy-select'
  | 'crop'
  | 'picker'
  | 'pencil'
  | 'brush'
  | 'airbrush'
  | 'eraser'
  | 'bucket'
  | 'gradient'
  | 'smudge'
  | 'blur-tool'
  | 'clone'
  | 'text'
  | 'shapes'
  | 'zoom';

export type GimpBlendMode =
  | 'source-over'
  | 'multiply'
  | 'screen'
  | 'overlay'
  | 'darken'
  | 'lighten'
  | 'color-dodge'
  | 'color-burn'
  | 'hard-light'
  | 'soft-light'
  | 'difference'
  | 'exclusion'
  | 'hue'
  | 'saturation'
  | 'color'
  | 'luminosity';

export const GIMP_BLEND_MODES: Array<{ value: GimpBlendMode; label: string }> = [
  { value: 'source-over', label: 'Normal' },
  { value: 'multiply', label: 'Multiplicar' },
  { value: 'screen', label: 'Divisão (Screen)' },
  { value: 'overlay', label: 'Sobrepor (Overlay)' },
  { value: 'darken', label: 'Escurecer' },
  { value: 'lighten', label: 'Clarear' },
  { value: 'color-dodge', label: 'Subexposição (Dodge)' },
  { value: 'color-burn', label: 'Superexposição (Burn)' },
  { value: 'hard-light', label: 'Luz forte' },
  { value: 'soft-light', label: 'Luz suave' },
  { value: 'difference', label: 'Diferença' },
  { value: 'exclusion', label: 'Exclusão' },
  { value: 'hue', label: 'Matiz (HSV)' },
  { value: 'saturation', label: 'Saturação (HSV)' },
  { value: 'color', label: 'Cor (HSL)' },
  { value: 'luminosity', label: 'Luminosidade' },
];

export type GimpShapeKind = 'rect' | 'ellipse' | 'line';
export type GimpGradientKind = 'linear' | 'radial';

export interface GimpSelectionRect {
  x: number;
  y: number;
  width: number;
  height: number;
  kind: 'rect' | 'ellipse';
}

export interface GimpLayer {
  id: string;
  name: string;
  visible: boolean;
  opacity: number; // 0..100
  blendMode: GimpBlendMode;
  alphaLock: boolean;
  offsetX: number;
  offsetY: number;
  dataUrl: string; // PNG data URL sized to canvasWidth x canvasHeight
}

export interface GimpHistoryEntry {
  id: string;
  label: string;
  timestamp: string;
  width: number;
  height: number;
  layers: GimpLayer[];
  activeLayerId: string;
}

export interface GimpChannelState {
  red: boolean;
  green: boolean;
  blue: boolean;
  alpha: boolean;
}

export interface GimpSavedProject {
  id: string;
  name: string;
  width: number;
  height: number;
  updatedAt: string;
  thumbnailDataUrl: string;
  layers: GimpLayer[];
  activeLayerId: string;
}

export interface GimpColorAdjustments {
  brightness: number; // -100..100
  contrast: number; // -100..100
  hue: number; // -180..180
  saturation: number; // -100..100
  exposure: number; // -100..100
}

export interface GimpHistogramData {
  red: number[];
  green: number[];
  blue: number[];
  luma: number[];
  maxCount: number;
}
