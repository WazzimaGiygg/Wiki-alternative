import type { InstalledExtensionMeta, UserProfile } from '../types';
import type { WikiExtension } from './Extension';

/**
 * Interface mínima usada por serviços auxiliares e extensões auditoras
 * sem criar dependência circular com `src/core/ExtensionManager.ts`.
 */
export interface ExtensionManagerBridge {
  getAllInstalledExtensions(): InstalledExtensionMeta[];
  getLoadedExtensions(): WikiExtension[];
  activateExtension(name: string, operator?: UserProfile | null): unknown;
  deactivateExtension(name: string, operator?: UserProfile | null): unknown;
  removeExtension(name: string, operator?: UserProfile | null): unknown;
}

/**
 * Função utilitária central para validar se um usuário possui o status de Burocrata.
 */
export function isUserBureaucrat(user: UserProfile | null): boolean {
  if (!user) return false;
  if (user.email === 'pedrohenriquecardonaperes@gmail.com') return true;
  if (user.group && user.group.toLowerCase().includes('burocrata')) return true;
  if (user.role === 'admin') return true;
  return false;
}

let accessor: (() => ExtensionManagerBridge) | null = null;

export function registerExtensionManagerAccessor(fn: () => ExtensionManagerBridge): void {
  accessor = fn;
}

export function getRegisteredExtensionManager(): ExtensionManagerBridge {
  if (!accessor) {
    throw new Error('ExtensionManager ainda não foi inicializado no registro.');
  }
  return accessor();
}
