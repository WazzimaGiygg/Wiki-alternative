import { describe, it, expect } from 'vitest';
import {
  AUTHORIZED_PAGE_CATALOG,
  buildDedicatedAuthorizedLink,
  evaluatePageAuthorization,
  getUserAccessContext,
  hasRequiredAccessLevel,
} from '../src/utils/authorizedAccess';
import { resolveNavigationUid } from '../src/utils/urlRouter';
import { UserProfile } from '../src/types';

function makeUser(overrides: Partial<UserProfile>): UserProfile {
  return {
    uid: 'u-base',
    email: 'user@wikiworldweb.org',
    displayName: 'Usuário Base',
    isGuest: false,
    isBanned: false,
    role: 'leitor',
    createdAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('Link Dedicado de Acesso Autorizado', () => {
  it('resolve Special:AuthorizedAccess e aliases para a view authorized-access', () => {
    for (const uid of [
      'Special:AuthorizedAccess',
      'Special:LinkAutorizado',
      'acesso-autorizado',
      'link-autorizado',
    ]) {
      const resolved = resolveNavigationUid(uid, [], []);
      expect(resolved).toEqual({ type: 'view', view: 'authorized-access', initialTab: undefined });
    }
  });

  it('gera links dedicados com parâmetro uid e access=direct', () => {
    expect(buildDedicatedAuthorizedLink('Special:Notifications')).toContain(
      '/?uid=Special%3ANotifications&access=direct'
    );
    expect(buildDedicatedAuthorizedLink('hub')).toContain('/?uid=hub&access=direct');
  });

  it('permite páginas públicas para visitantes e exige login em páginas autenticadas', () => {
    const publicEval = evaluatePageAuthorization('Special:Library', null, [], []);
    expect(publicEval.allowed).toBe(true);
    expect(publicEval.status).toBe('authorized');

    const privateEval = evaluatePageAuthorization('Special:Notifications', null, [], []);
    expect(privateEval.allowed).toBe(false);
    expect(privateEval.status).toBe('login_required');
  });

  it('restringe CheckUser, Admin e SuperAdmin conforme o perfil do usuário', () => {
    const reader = makeUser({ uid: 'u-reader', role: 'leitor' });
    const checkuser = makeUser({ uid: 'u-cu', role: 'editor', group: 'checkuser' });
    const admin = makeUser({ uid: 'u-admin', role: 'admin', group: 'admin' });
    const unverifiedFounder = makeUser({
      uid: 'u-fake',
      email: 'pedrohenriquecardonaperes@gmail.com',
      role: 'leitor',
    });
    const verifiedFounder = makeUser({
      uid: 'u-founder',
      email: 'pedrohenriquecardonaperes@gmail.com',
      role: 'leitor',
    });

    expect(evaluatePageAuthorization('Special:CheckUser', reader, [], []).status).toBe('restricted');
    expect(evaluatePageAuthorization('Special:CheckUser', checkuser, [], []).allowed).toBe(true);
    expect(evaluatePageAuthorization('Special:AdminDashboard', checkuser, [], []).status).toBe('restricted');
    expect(evaluatePageAuthorization('Special:AdminDashboard', admin, [], []).allowed).toBe(true);
    expect(evaluatePageAuthorization('Special:AdminFirebase', admin, [], []).status).toBe('restricted');

    // Fundador sem emailVerified não recebe superadmin
    expect(
      evaluatePageAuthorization('Special:AdminFirebase', unverifiedFounder, [], [], {
        emailVerified: false,
      }).status
    ).toBe('restricted');

    // Fundador com emailVerified === true recebe superadmin
    expect(
      evaluatePageAuthorization('Special:AdminFirebase', verifiedFounder, [], [], {
        emailVerified: true,
      }).allowed
    ).toBe(true);
  });

  it('bloqueia conta banida em páginas autenticadas e mantém acesso apenas às públicas', () => {
    const banned = makeUser({ uid: 'u-banned', isBanned: true, role: 'leitor' });
    expect(evaluatePageAuthorization('Special:Editor', banned, [], []).status).toBe('banned');
    expect(evaluatePageAuthorization('Special:Library', banned, [], []).allowed).toBe(true);
  });

  it('filtra catálogo exibindo apenas páginas permitidas para cada perfil', () => {
    const guestCtx = getUserAccessContext(null);
    const guestAllowed = AUTHORIZED_PAGE_CATALOG.filter((e) =>
      hasRequiredAccessLevel(e.requiredLevel, guestCtx)
    );
    expect(guestAllowed.every((e) => e.requiredLevel === 'public')).toBe(true);
  });
});
