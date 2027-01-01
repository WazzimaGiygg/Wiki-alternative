/**
 * Mapa de domínios funcionais do frontend do WikiWorldWeb.
 *
 * Para preservar o code-splitting (lazy loading), importe sempre pelo domínio específico
 * (ex.: `import { ArticleViewer } from './features/encyclopedia'`) ou diretamente do arquivo
 * via `React.lazy(() => import('./components/...'))`. Evite reexportar tudo por um único ponto.
 */
export const FRONTEND_DOMAINS = [
  'encyclopedia',
  'editor',
  'search',
  'gemini',
  'academic',
  'documents',
  'graphics',
  'multimedia',
  'admin',
  'settings',
] as const;

export type FrontendDomain = (typeof FRONTEND_DOMAINS)[number];
