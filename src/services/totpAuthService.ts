import * as OTPAuth from 'otpauth';
import QRCode from 'qrcode';
import { doc, getDoc, setDoc, updateDoc, deleteDoc, deleteField } from 'firebase/firestore';
import { getAuthSafe, getDbSafe, handleFirestoreError, OperationType } from './firebase';

export const TOTP_ISSUER = 'WikiWorldWeb';
export const TOTP_ALGORITHM = 'SHA1' as const;
export const TOTP_DIGITS = 6 as const;
export const TOTP_PERIOD = 30 as const;
export const TOTP_WINDOW = 1 as const;

const LOCAL_2FA_PREFIX = 'wikizero_2fa_record_v1_';
const SESSION_2FA_VERIFIED_KEY = 'wikizero_2fa_session_verified_v1';

export interface TwoFactorRecord {
  uid: string;
  secret: string;
  enabled: boolean;
  algorithm: 'SHA1' | 'SHA256' | 'SHA512';
  digits: 6;
  period: 30;
  issuer: string;
  accountLabel: string;
  lastVerifiedStep?: number;
  lastVerifiedAt?: string;
  enrolledAt: string;
  updatedAt: string;
}

export interface TwoFactorEnrollmentSetup {
  secret: string;
  formattedSecret: string;
  otpauthUri: string;
  qrCodeDataUrl: string;
}

export interface TotpVerifyResult {
  valid: boolean;
  matchedStep: number | null;
  reason?: 'invalid_format' | 'invalid_code' | 'replayed_code';
}

interface SessionTwoFactorMarker {
  uid: string;
  verifiedAt: string;
  enrolledAt?: string;
}

export function normalizeBase32Secret(secret: string): string {
  return String(secret || '')
    .toUpperCase()
    .replace(/[^A-Z2-7=]/g, '');
}

export function generateTotpSecret(bytesLength = 20): string {
  const secret = new OTPAuth.Secret({ size: bytesLength });
  return normalizeBase32Secret(secret.base32);
}

export function formatBase32SecretForDisplay(secret: string): string {
  const clean = normalizeBase32Secret(secret).replace(/=+$/g, '');
  return clean.replace(/(.{4})/g, '$1 ').trim();
}

export function buildTotpInstance(secretBase32: string, accountLabel: string): OTPAuth.TOTP {
  const normalizedSecret = normalizeBase32Secret(secretBase32);
  const cleanLabel = (accountLabel || 'Usuario WikiWorldWeb').trim().slice(0, 120);
  return new OTPAuth.TOTP({
    issuer: TOTP_ISSUER,
    label: cleanLabel,
    algorithm: TOTP_ALGORITHM,
    digits: TOTP_DIGITS,
    period: TOTP_PERIOD,
    secret: OTPAuth.Secret.fromBase32(normalizedSecret),
  });
}

export function buildOtpAuthUri(secretBase32: string, accountLabel: string): string {
  return buildTotpInstance(secretBase32, accountLabel).toString();
}

export async function generateQrCodeDataUrl(otpauthUri: string): Promise<string> {
  return QRCode.toDataURL(otpauthUri, {
    width: 240,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#0f172a',
      light: '#ffffff',
    },
  });
}

export function getRemainingSecondsInStep(timestampMs = Date.now()): number {
  const elapsedInStep = Math.floor(timestampMs / 1000) % TOTP_PERIOD;
  return TOTP_PERIOD - elapsedInStep;
}

export function generateCurrentTotpCode(secretBase32: string, timestampMs = Date.now()): string {
  const totp = buildTotpInstance(secretBase32, 'WikiWorldWeb');
  return totp.generate({ timestamp: timestampMs });
}

export function verifyTotpToken(
  secretBase32: string,
  tokenInput: string,
  options?: {
    lastVerifiedStep?: number;
    timestampMs?: number;
    window?: number;
  }
): TotpVerifyResult {
  const cleanToken = String(tokenInput || '').replace(/[\s-]+/g, '');
  if (!/^\d{6}$/.test(cleanToken)) {
    return { valid: false, matchedStep: null, reason: 'invalid_format' };
  }

  const normalizedSecret = normalizeBase32Secret(secretBase32);
  if (normalizedSecret.length < 16) {
    return { valid: false, matchedStep: null, reason: 'invalid_code' };
  }

  const timestampMs = options?.timestampMs ?? Date.now();
  const window = options?.window ?? TOTP_WINDOW;
  const totp = buildTotpInstance(normalizedSecret, 'WikiWorldWeb');
  const delta = totp.validate({
    token: cleanToken,
    window,
    timestamp: timestampMs,
  });

  if (delta === null) {
    return { valid: false, matchedStep: null, reason: 'invalid_code' };
  }

  const currentStep = Math.floor(timestampMs / 1000 / TOTP_PERIOD);
  const matchedStep = currentStep + delta;

  if (typeof options?.lastVerifiedStep === 'number' && matchedStep <= options.lastVerifiedStep) {
    return { valid: false, matchedStep: null, reason: 'replayed_code' };
  }

  return { valid: true, matchedStep };
}

function readLocalRecord(uid: string): TwoFactorRecord | null {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined' || !uid) return null;
  try {
    const raw = localStorage.getItem(`${LOCAL_2FA_PREFIX}${uid}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as TwoFactorRecord;
    if (!parsed || !parsed.secret || !parsed.enabled) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeLocalRecord(record: TwoFactorRecord): void {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined' || !record?.uid) return;
  try {
    localStorage.setItem(`${LOCAL_2FA_PREFIX}${record.uid}`, JSON.stringify(record));
  } catch {
    // Ignora falha de cota local
  }
}

function clearLocalRecord(uid: string): void {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined' || !uid) return;
  try {
    localStorage.removeItem(`${LOCAL_2FA_PREFIX}${uid}`);
  } catch {
    // Ignora falha local
  }
}

export function markSessionTwoFactorVerified(uid: string, enrolledAt?: string): void {
  if (typeof window === 'undefined' || typeof sessionStorage === 'undefined' || !uid) return;
  try {
    const marker: SessionTwoFactorMarker = {
      uid,
      verifiedAt: new Date().toISOString(),
      enrolledAt,
    };
    sessionStorage.setItem(SESSION_2FA_VERIFIED_KEY, JSON.stringify(marker));
  } catch {
    // Ignora falha de sessionStorage
  }
}

export function isSessionTwoFactorVerified(uid: string, enrolledAt?: string): boolean {
  if (typeof window === 'undefined' || typeof sessionStorage === 'undefined' || !uid) return false;
  try {
    const raw = sessionStorage.getItem(SESSION_2FA_VERIFIED_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as SessionTwoFactorMarker;
    if (!parsed || parsed.uid !== uid || !parsed.verifiedAt) return false;
    if (enrolledAt && parsed.enrolledAt && parsed.enrolledAt !== enrolledAt) return false;
    return true;
  } catch {
    return false;
  }
}

export function clearSessionTwoFactorVerification(): void {
  if (typeof window === 'undefined' || typeof sessionStorage === 'undefined') return;
  try {
    sessionStorage.removeItem(SESSION_2FA_VERIFIED_KEY);
  } catch {
    // Ignora erro silencioso
  }
}

export async function getTwoFactorStatus(
  uid: string
): Promise<{ enrolled: boolean; record: TwoFactorRecord | null }> {
  if (!uid) return { enrolled: false, record: null };

  const db = getDbSafe();
  const auth = getAuthSafe();
  const isAuthenticatedOwner = Boolean(auth?.currentUser && auth.currentUser.uid === uid && !auth.currentUser.isAnonymous);

  if (db && isAuthenticatedOwner) {
    const path = `user_2fa/${uid}`;
    try {
      const snap = await getDoc(doc(db, 'user_2fa', uid));
      if (snap.exists()) {
        const data = snap.data() as TwoFactorRecord;
        if (data && data.enabled === true && typeof data.secret === 'string' && data.secret.length >= 16) {
          writeLocalRecord(data);
          return { enrolled: true, record: data };
        }
      }
      return { enrolled: false, record: null };
    } catch (error: any) {
      const msg = error?.message || '';
      if (msg.includes('Missing or insufficient permissions') || error?.code === 'permission-denied') {
        handleFirestoreError(error, OperationType.GET, path);
      }
      console.warn('[TotpAuthService] Falha ao consultar status 2FA no Firestore, verificando fallback local:', error);
    }
  }

  const local = readLocalRecord(uid);
  if (local && local.enabled && local.secret) {
    return { enrolled: true, record: local };
  }
  return { enrolled: false, record: null };
}

export async function prepareEnrollment(accountLabel: string): Promise<TwoFactorEnrollmentSetup> {
  const secret = generateTotpSecret(20);
  const formattedSecret = formatBase32SecretForDisplay(secret);
  const otpauthUri = buildOtpAuthUri(secret, accountLabel);
  const qrCodeDataUrl = await generateQrCodeDataUrl(otpauthUri);
  return {
    secret,
    formattedSecret,
    otpauthUri,
    qrCodeDataUrl,
  };
}

export async function confirmEnrollmentAndEnable(params: {
  uid: string;
  accountLabel: string;
  secret: string;
  code: string;
}): Promise<{ success: boolean; error?: string; record?: TwoFactorRecord }> {
  const { uid, accountLabel, secret, code } = params;
  if (!uid) {
    return { success: false, error: 'Sessão de usuário inválida para ativar o Google Autenticador.' };
  }

  const check = verifyTotpToken(secret, code);
  if (!check.valid || check.matchedStep === null) {
    if (check.reason === 'invalid_format') {
      return {
        success: false,
        error: 'Digite exatamente os 6 dígitos numéricos exibidos no aplicativo Google Autenticador.',
      };
    }
    return {
      success: false,
      error: 'Código incorreto ou expirado. Confira o relógio do dispositivo e insira o código atual de 6 dígitos.',
    };
  }

  const nowIso = new Date().toISOString();
  const normalizedSecret = normalizeBase32Secret(secret);
  const cleanLabel = (accountLabel || uid).trim().slice(0, 128);

  const record: TwoFactorRecord = {
    uid,
    secret: normalizedSecret,
    enabled: true,
    algorithm: TOTP_ALGORITHM,
    digits: TOTP_DIGITS,
    period: TOTP_PERIOD,
    issuer: TOTP_ISSUER,
    accountLabel: cleanLabel,
    lastVerifiedStep: check.matchedStep,
    lastVerifiedAt: nowIso,
    enrolledAt: nowIso,
    updatedAt: nowIso,
  };

  const db = getDbSafe();
  const auth = getAuthSafe();
  const isAuthenticatedOwner = Boolean(auth?.currentUser && auth.currentUser.uid === uid && !auth.currentUser.isAnonymous);

  if (db && isAuthenticatedOwner) {
    const path = `user_2fa/${uid}`;
    try {
      await setDoc(doc(db, 'user_2fa', uid), record);
    } catch (error: any) {
      const msg = error?.message || '';
      if (msg.includes('Missing or insufficient permissions') || error?.code === 'permission-denied') {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
      throw error;
    }

    // Espelha apenas flags não secretas de status 2FA no perfil público
    try {
      await setDoc(
        doc(db, 'users', uid),
        { twoFactorEnabled: true, twoFactorEnrolledAt: nowIso },
        { merge: true }
      );
      await setDoc(
        doc(db, 'userpage', uid),
        { twoFactorEnabled: true, twoFactorEnrolledAt: nowIso },
        { merge: true }
      );
    } catch (metaErr) {
      console.warn('[TotpAuthService] Aviso ao sincronizar status público 2FA:', metaErr);
    }
  }

  writeLocalRecord(record);
  markSessionTwoFactorVerified(uid, nowIso);

  return { success: true, record };
}

export async function verifyExistingUserCode(params: {
  uid: string;
  code: string;
}): Promise<{ success: boolean; error?: string; record?: TwoFactorRecord }> {
  const { uid, code } = params;
  if (!uid) {
    return { success: false, error: 'Sessão de usuário não identificada para validar o Google Autenticador.' };
  }

  const status = await getTwoFactorStatus(uid);
  if (!status.enrolled || !status.record) {
    return {
      success: false,
      error: 'Esta conta ainda não possui Google Autenticador ativado. Conclua a configuração obrigatória.',
    };
  }

  const record = status.record;
  const check = verifyTotpToken(record.secret, code, {
    lastVerifiedStep: record.lastVerifiedStep,
  });

  if (!check.valid || check.matchedStep === null) {
    if (check.reason === 'invalid_format') {
      return {
        success: false,
        error: 'Informe um código válido com 6 dígitos do aplicativo Google Autenticador.',
      };
    }
    if (check.reason === 'replayed_code') {
      return {
        success: false,
        error: 'Este código já foi utilizado nesta janela de tempo. Aguarde a próxima atualização no Google Autenticador.',
      };
    }
    return {
      success: false,
      error: 'Código incorreto ou expirado. Verifique o aplicativo Google Autenticador e tente novamente.',
    };
  }

  const nowIso = new Date().toISOString();
  const updatedRecord: TwoFactorRecord = {
    ...record,
    lastVerifiedStep: check.matchedStep,
    lastVerifiedAt: nowIso,
    updatedAt: nowIso,
  };

  const db = getDbSafe();
  const auth = getAuthSafe();
  const isAuthenticatedOwner = Boolean(auth?.currentUser && auth.currentUser.uid === uid && !auth.currentUser.isAnonymous);

  if (db && isAuthenticatedOwner) {
    const path = `user_2fa/${uid}`;
    try {
      await updateDoc(doc(db, 'user_2fa', uid), {
        lastVerifiedStep: check.matchedStep,
        lastVerifiedAt: nowIso,
        updatedAt: nowIso,
      });
    } catch (error: any) {
      const msg = error?.message || '';
      if (msg.includes('Missing or insufficient permissions') || error?.code === 'permission-denied') {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
      console.warn('[TotpAuthService] Não foi possível atualizar lastVerifiedStep no Firestore:', error);
    }
  }

  writeLocalRecord(updatedRecord);
  markSessionTwoFactorVerified(uid, updatedRecord.enrolledAt);

  return { success: true, record: updatedRecord };
}

export async function disableTwoFactorAuth(
  uid: string
): Promise<{ success: boolean; error?: string }> {
  if (!uid) {
    return { success: false, error: 'Usuário não identificado para desativar o Google Autenticador.' };
  }

  const db = getDbSafe();
  const auth = getAuthSafe();
  const isAuthenticatedOwner = Boolean(
    auth?.currentUser && auth.currentUser.uid === uid && !auth.currentUser.isAnonymous
  );

  if (db && isAuthenticatedOwner) {
    const path = `user_2fa/${uid}`;
    try {
      await deleteDoc(doc(db, 'user_2fa', uid));
    } catch (error: any) {
      const msg = error?.message || '';
      if (msg.includes('Missing or insufficient permissions') || error?.code === 'permission-denied') {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
      throw error;
    }

    try {
      await setDoc(
        doc(db, 'users', uid),
        { twoFactorEnabled: false, twoFactorEnrolledAt: deleteField() },
        { merge: true }
      );
      await setDoc(
        doc(db, 'userpage', uid),
        { twoFactorEnabled: false, twoFactorEnrolledAt: deleteField() },
        { merge: true }
      );
    } catch (metaErr) {
      console.warn('[TotpAuthService] Aviso ao limpar status público 2FA:', metaErr);
    }
  }

  clearLocalRecord(uid);
  clearSessionTwoFactorVerification();

  return { success: true };
}

