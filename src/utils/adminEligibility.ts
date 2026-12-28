import { UserProfile } from '../types';

/**
 * E-mails dos primeiros burocratas / fundadores da Wiki-site,
 * isentos da obrigatoriedade de Google Authenticator para eleição ou promoção a Administrador.
 */
export const FOUNDING_BUREAUCRAT_EMAILS: readonly string[] = [
  'pedrohenriquecardonaperes@gmail.com',
];

/**
 * Nomes de usuário dos primeiros burocratas / fundadores da Wiki-site (normalizados em minúsculas).
 */
export const FOUNDING_BUREAUCRAT_USERNAMES: readonly string[] = [
  'pedrohenriqueperes',
  'wazzimagiygg',
];

export type AdminEligibilityCandidate = Pick<
  UserProfile,
  'uid' | 'email' | 'username' | 'group' | 'role' | 'twoFactorEnabled' | 'isFoundingBureaucrat'
> & {
  displayName?: string;
};

export interface AdminElectionEligibilityResult {
  eligible: boolean;
  isExemptFoundingBureaucrat: boolean;
  hasTwoFactor: boolean;
  reason?: string;
}

/**
 * Verifica se um usuário pertence ao grupo de primeiros burocratas/fundadores do Wiki-site,
 * sendo isento da exigência de Google Authenticator para assumir o cargo de Administrador.
 */
export function isFoundingBureaucrat(
  user?: Partial<AdminEligibilityCandidate> | null
): boolean {
  if (!user) return false;

  if (user.isFoundingBureaucrat === true) {
    return true;
  }

  const email = (user.email || '').trim().toLowerCase();
  if (email && FOUNDING_BUREAUCRAT_EMAILS.includes(email)) {
    return true;
  }

  const username = (user.username || '').trim().toLowerCase();
  if (username && FOUNDING_BUREAUCRAT_USERNAMES.includes(username)) {
    return true;
  }

  const group = (user.group || '').trim().toLowerCase();
  if (
    group &&
    (group.includes('burocrata fundador') ||
      group.includes('burocrata chefe') ||
      group === 'founding_bureaucrat' ||
      group === 'superadmin')
  ) {
    return true;
  }

  return false;
}

/**
 * Verifica se o candidato possui o Google Authenticator (TOTP 2FA) ativo.
 */
export function hasTwoFactorEnabled(
  user?: Partial<AdminEligibilityCandidate> | null,
  liveTwoFactorEnrolled?: boolean
): boolean {
  if (liveTwoFactorEnrolled === true) {
    return true;
  }
  return user?.twoFactorEnabled === true;
}

/**
 * Avalia se um usuário pode ser indicado, eleito ou promovido ao cargo de Administrador (`admin`).
 * Regra: obrigatório Google Authenticator (2FA TOTP) ativado, exceto para os primeiros burocratas do Wiki-site.
 */
export function checkAdminElectionEligibility(
  user?: Partial<AdminEligibilityCandidate> | null,
  options?: { liveTwoFactorEnrolled?: boolean }
): AdminElectionEligibilityResult {
  const exempt = isFoundingBureaucrat(user);
  const twoFactor = hasTwoFactorEnabled(user, options?.liveTwoFactorEnrolled);

  if (exempt) {
    return {
      eligible: true,
      isExemptFoundingBureaucrat: true,
      hasTwoFactor: twoFactor,
    };
  }

  if (twoFactor) {
    return {
      eligible: true,
      isExemptFoundingBureaucrat: false,
      hasTwoFactor: true,
    };
  }

  const label =
    user?.displayName ||
    user?.username ||
    user?.email ||
    'Este usuário';

  return {
    eligible: false,
    isExemptFoundingBureaucrat: false,
    hasTwoFactor: false,
    reason: `${label} não pode ser eleito ou promovido a Administrador sem o Google Authenticator (2FA) ativado. Apenas os primeiros burocratas do Wiki-site são isentos desta exigência.`,
  };
}

/**
 * Resumo institucional curto da regra de elegibilidade para exibição nas telas de governança.
 */
export function getAdminTwoFactorPolicySummary(): string {
  return 'Para ser indicado, eleito ou promovido a Administrador, é obrigatório estar com o Google Authenticator (2FA) ativado, exceto para os primeiros burocratas do Wiki-site.';
}
