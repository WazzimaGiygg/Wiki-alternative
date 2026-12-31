import helmet from 'helmet';
import type { Request, Response, NextFunction, RequestHandler } from 'express';

/**
 * Origens autorizadas a incorporar a WikiWorldWeb em iframe (própria origem e Google AI Studio).
 * Mantemos `xFrameOptions: false` para não bloquear o iframe do preview no AI Studio.
 */
export const ALLOWED_FRAME_ANCESTORS = [
  "'self'",
  'https://aistudio.google.com',
  'https://*.aistudio.google.com',
  'https://*.googleusercontent.com',
  'https://*.usercontent.goog',
] as const;

export const PERMISSIONS_POLICY_VALUE = [
  'accelerometer=()',
  'autoplay=(self)',
  'camera=()',
  'clipboard-read=(self)',
  'clipboard-write=(self)',
  'display-capture=()',
  'fullscreen=(self)',
  'geolocation=(self)',
  'gyroscope=()',
  'magnetometer=()',
  'microphone=(self)',
  'payment=()',
  'usb=()',
].join(', ');

export interface SecurityHeadersOptions {
  isProduction?: boolean;
}

/**
 * Cria o middleware Helmet adaptado para o WikiWorldWeb:
 * - Preserva iframe no Google AI Studio (`frame-ancestors`, sem `X-Frame-Options`).
 * - Preserva popups de autenticação Firebase (`Cross-Origin-Opener-Policy: same-origin-allow-popups`).
 * - Preserva recursos externos/mídia (`Cross-Origin-Resource-Policy: cross-origin` e COEP desativado).
 * - Ativa HSTS apenas em produção (`NODE_ENV=production`).
 * - Restringe `object-src`, `base-uri`, `form-action` e aplica `Permissions-Policy`.
 */
export function createSecurityHeadersMiddlewares(
  options: SecurityHeadersOptions = {}
): RequestHandler[] {
  const isProduction = options.isProduction ?? process.env.NODE_ENV === 'production';

  const helmetMiddleware = helmet({
    xPoweredBy: true,
    xFrameOptions: false,
    xContentTypeOptions: true,
    xDnsPrefetchControl: { allow: false },
    xDownloadOptions: true,
    xPermittedCrossDomainPolicies: { permittedPolicies: 'none' },
    xXssProtection: true,
    originAgentCluster: true,
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    crossOriginEmbedderPolicy: false,
    strictTransportSecurity: isProduction
      ? {
          maxAge: 31536000,
          includeSubDomains: true,
          preload: false,
        }
      : false,
    contentSecurityPolicy: {
      useDefaults: false,
      directives: {
        defaultSrc: helmet.contentSecurityPolicy.dangerouslyDisableDefaultSrc,
        baseUri: ["'self'"],
        objectSrc: ["'none'"],
        formAction: ["'self'"],
        frameAncestors: [...ALLOWED_FRAME_ANCESTORS],
        frameSrc: [
          "'self'",
          'blob:',
          'data:',
          'https://accounts.google.com',
          'https://*.firebaseapp.com',
          'https://*.google.com',
        ],
      },
    },
  });

  const permissionsPolicyMiddleware: RequestHandler = (
    _req: Request,
    res: Response,
    next: NextFunction
  ) => {
    res.setHeader('Permissions-Policy', PERMISSIONS_POLICY_VALUE);
    next();
  };

  return [helmetMiddleware, permissionsPolicyMiddleware];
}
