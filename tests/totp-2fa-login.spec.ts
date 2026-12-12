import { describe, it, expect, beforeEach } from 'vitest';
import {
  buildOtpAuthUri,
  confirmEnrollmentAndEnable,
  disableTwoFactorAuth,
  formatBase32SecretForDisplay,
  generateCurrentTotpCode,
  generateQrCodeDataUrl,
  generateTotpSecret,
  getTwoFactorStatus,
  isSessionTwoFactorVerified,
  clearSessionTwoFactorVerification,
  prepareEnrollment,
  verifyExistingUserCode,
  verifyTotpToken,
} from '../src/services/totpAuthService';

function setupBrowserStoragePolyfill() {
  const localMap = new Map<string, string>();
  const sessionMap = new Map<string, string>();

  (globalThis as any).window = (globalThis as any).window || {};
  (globalThis as any).localStorage = {
    getItem: (k: string) => (localMap.has(k) ? localMap.get(k)! : null),
    setItem: (k: string, v: string) => {
      localMap.set(k, String(v));
    },
    removeItem: (k: string) => {
      localMap.delete(k);
    },
    clear: () => localMap.clear(),
  };
  (globalThis as any).sessionStorage = {
    getItem: (k: string) => (sessionMap.has(k) ? sessionMap.get(k)! : null),
    setItem: (k: string, v: string) => {
      sessionMap.set(k, String(v));
    },
    removeItem: (k: string) => {
      sessionMap.delete(k);
    },
    clear: () => sessionMap.clear(),
  };
}

describe('Google Authenticator Optional 2FA (TOTP RFC 6238)', () => {
  beforeEach(() => {
    setupBrowserStoragePolyfill();
  });

  it('generates valid Base32 secret, otpauth URI, and QR Code DataURL for enrollment', async () => {
    const setup = await prepareEnrollment('editor@wikiworldweb.org');
    expect(setup.secret).toMatch(/^[A-Z2-7]{32,}$/);
    expect(setup.formattedSecret.replace(/\s+/g, '')).toBe(setup.secret.replace(/=+$/g, ''));
    expect(setup.otpauthUri).toContain('otpauth://totp/');
    expect(setup.otpauthUri).toContain('issuer=WikiWorldWeb');
    expect(setup.otpauthUri).toContain(`secret=${setup.secret}`);
    expect(setup.qrCodeDataUrl).toMatch(/^data:image\/png;base64,/);

    const directUri = buildOtpAuthUri(setup.secret, 'editor@wikiworldweb.org');
    const directQr = await generateQrCodeDataUrl(directUri);
    expect(directQr).toMatch(/^data:image\/png;base64,/);
  });

  it('validates 6-digit TOTP codes and rejects invalid formats, wrong codes, and replay attempts', () => {
    const secret = generateTotpSecret(20);
    const fixedNow = 1_765_000_020_000;
    const validCode = generateCurrentTotpCode(secret, fixedNow);

    expect(validCode).toMatch(/^\d{6}$/);
    expect(formatBase32SecretForDisplay(secret).includes(' ')).toBe(true);

    const formatErr = verifyTotpToken(secret, '12abc', { timestampMs: fixedNow });
    expect(formatErr.valid).toBe(false);
    expect(formatErr.reason).toBe('invalid_format');

    const wrongCode = validCode === '000000' ? '111111' : '000000';
    const wrongErr = verifyTotpToken(secret, wrongCode, { timestampMs: fixedNow });
    expect(wrongErr.valid).toBe(false);
    expect(wrongErr.reason).toBe('invalid_code');

    const firstPass = verifyTotpToken(secret, validCode, { timestampMs: fixedNow });
    expect(firstPass.valid).toBe(true);
    expect(typeof firstPass.matchedStep).toBe('number');

    const replayAttempt = verifyTotpToken(secret, validCode, {
      timestampMs: fixedNow + 2000,
      lastVerifiedStep: firstPass.matchedStep!,
    });
    expect(replayAttempt.valid).toBe(false);
    expect(replayAttempt.reason).toBe('replayed_code');
  });

  it('supports optional enrollment, returning verification, and clean opt-out via disableTwoFactorAuth', async () => {
    const legacyUid = 'legacy_user_no_2fa';

    // Conta sem Google Autenticador ativado -> enrolled: false (usuário pode pular na fase experimental)
    const beforeStatus = await getTwoFactorStatus(legacyUid);
    expect(beforeStatus.enrolled).toBe(false);
    expect(beforeStatus.record).toBeNull();
    expect(isSessionTwoFactorVerified(legacyUid)).toBe(false);

    // Usuário opta por ativar o Google Autenticador
    const setup = await prepareEnrollment('legacy@wikiworldweb.org');

    // Rejeita ativação com código incorreto
    const currentCode = generateCurrentTotpCode(setup.secret);
    const deterministicWrongCode = currentCode === '999999' ? '111111' : '999999';
    const badEnroll = await confirmEnrollmentAndEnable({
      uid: legacyUid,
      accountLabel: 'legacy@wikiworldweb.org',
      secret: setup.secret,
      code: deterministicWrongCode,
    });
    expect(badEnroll.success).toBe(false);
    expect((await getTwoFactorStatus(legacyUid)).enrolled).toBe(false);

    // Ativa com código TOTP válido atual
    const enrollOk = await confirmEnrollmentAndEnable({
      uid: legacyUid,
      accountLabel: 'legacy@wikiworldweb.org',
      secret: setup.secret,
      code: currentCode,
    });
    expect(enrollOk.success).toBe(true);
    expect(enrollOk.record?.enabled).toBe(true);
    expect(isSessionTwoFactorVerified(legacyUid, enrollOk.record?.enrolledAt)).toBe(true);

    // Após logout, usuário que ativou 2FA precisa informar o código na próxima sessão
    clearSessionTwoFactorVerification();
    expect(isSessionTwoFactorVerified(legacyUid, enrollOk.record?.enrolledAt)).toBe(false);

    const afterStatus = await getTwoFactorStatus(legacyUid);
    expect(afterStatus.enrolled).toBe(true);

    // Replay imediato no mesmo step de 30s é bloqueado
    const replayLogin = await verifyExistingUserCode({
      uid: legacyUid,
      code: currentCode,
    });
    expect(replayLogin.success).toBe(false);

    // Usuário opta por desativar o Google Autenticador experimental
    const disableRes = await disableTwoFactorAuth(legacyUid);
    expect(disableRes.success).toBe(true);
    expect((await getTwoFactorStatus(legacyUid)).enrolled).toBe(false);
    expect(isSessionTwoFactorVerified(legacyUid)).toBe(false);
  });
});
