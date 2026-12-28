import { describe, it, expect } from 'vitest';
import {
  checkAdminElectionEligibility,
  hasTwoFactorEnabled,
  isFoundingBureaucrat,
  getAdminTwoFactorPolicySummary,
} from '../src/utils/adminEligibility';

describe('Admin election Google Authenticator (2FA) eligibility rule', () => {
  it('blocks a regular user without Google Authenticator enabled', () => {
    const result = checkAdminElectionEligibility({
      uid: 'user-regular-1',
      email: 'editor@example.com',
      username: 'editor_comum',
      displayName: 'Editor Comum',
      role: 'editor',
      twoFactorEnabled: false,
    });

    expect(result.eligible).toBe(false);
    expect(result.isExemptFoundingBureaucrat).toBe(false);
    expect(result.hasTwoFactor).toBe(false);
    expect(result.reason).toContain('Google Authenticator');
  });

  it('allows a regular user when twoFactorEnabled is true', () => {
    const result = checkAdminElectionEligibility({
      uid: 'user-regular-2',
      email: 'mod@example.com',
      username: 'moderador_2fa',
      displayName: 'Moderador Seguro',
      role: 'moderador',
      twoFactorEnabled: true,
    });

    expect(result.eligible).toBe(true);
    expect(result.isExemptFoundingBureaucrat).toBe(false);
    expect(result.hasTwoFactor).toBe(true);
    expect(result.reason).toBeUndefined();
  });

  it('allows a regular user when liveTwoFactorEnrolled is true even before profile refresh', () => {
    const result = checkAdminElectionEligibility(
      {
        uid: 'user-regular-3',
        email: 'novo@example.com',
        username: 'novo_editor',
        role: 'editor',
        twoFactorEnabled: false,
      },
      { liveTwoFactorEnrolled: true }
    );

    expect(result.eligible).toBe(true);
    expect(result.hasTwoFactor).toBe(true);
    expect(hasTwoFactorEnabled({ twoFactorEnabled: false }, true)).toBe(true);
  });

  it('exempts the founding bureaucrat email even without 2FA', () => {
    const founder = {
      uid: 'founder-uid',
      email: 'pedrohenriquecardonaperes@gmail.com',
      username: 'qualquer_nome',
      role: 'editor' as const,
      twoFactorEnabled: false,
    };

    expect(isFoundingBureaucrat(founder)).toBe(true);
    const result = checkAdminElectionEligibility(founder);
    expect(result.eligible).toBe(true);
    expect(result.isExemptFoundingBureaucrat).toBe(true);
    expect(result.hasTwoFactor).toBe(false);
  });

  it('exempts initial founding bureaucrat usernames and explicit isFoundingBureaucrat flag', () => {
    expect(
      isFoundingBureaucrat({
        uid: 'b1',
        email: 'other@example.com',
        username: 'PedroHenriquePeres',
        role: 'editor',
      })
    ).toBe(true);

    expect(
      isFoundingBureaucrat({
        uid: 'b2',
        email: 'other@example.com',
        username: 'WazzimaGiygg',
        role: 'editor',
      })
    ).toBe(true);

    const flagged = checkAdminElectionEligibility({
      uid: 'b3',
      email: 'co-founder@example.com',
      username: 'co_burocrata',
      role: 'moderador',
      isFoundingBureaucrat: true,
      twoFactorEnabled: false,
    });
    expect(flagged.eligible).toBe(true);
    expect(flagged.isExemptFoundingBureaucrat).toBe(true);
  });

  it('exempts users whose group identifies them as a founding bureaucrat', () => {
    const result = checkAdminElectionEligibility({
      uid: 'b4',
      email: 'initial@example.com',
      username: 'pioneiro',
      group: 'Burocrata Fundador',
      role: 'moderador',
      twoFactorEnabled: false,
    });

    expect(result.eligible).toBe(true);
    expect(result.isExemptFoundingBureaucrat).toBe(true);
  });

  it('provides a clear institutional policy summary mentioning the exemption', () => {
    const summary = getAdminTwoFactorPolicySummary();
    expect(summary).toContain('Google Authenticator');
    expect(summary).toContain('primeiros burocratas');
  });
});
