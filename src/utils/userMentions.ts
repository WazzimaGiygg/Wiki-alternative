/**
 * @file userMentions.ts
 * @description Utilitários para extração, resolução, comparação e formatação
 * de referências/menções a usuários dentro de artigos ([[Usuário:...]], [[User:...]], @usuario).
 */

import type { UserProfile } from '../types';

function normalizeKey(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[_]+/g, ' ')
    .replace(/\s+/g, ' ');
}

function stripNonMentionBlocks(wikitext: string): string {
  if (!wikitext) return '';
  return wikitext
    .replace(/<nowiki>[\s\S]*?<\/nowiki>/gi, ' ')
    .replace(/<pre>[\s\S]*?<\/pre>/gi, ' ')
    .replace(/<code>[\s\S]*?<\/code>/gi, ' ')
    .replace(/<syntaxhighlight[^>]*>[\s\S]*?<\/syntaxhighlight>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/`[^`]+`/g, ' ');
}

/**
 * Extrai identificadores brutos de usuários mencionados em um wikitexto.
 * Suporta:
 * - [[Usuário:Nome|Texto]], [[Usuario:Nome]], [[User:uid|Texto]], [[:Usuário:Nome]]
 * - @usuario (ignorando e-mails como nome@dominio.com e URLs)
 */
export function extractUserMentionTokens(wikitext: string): string[] {
  const cleaned = stripNonMentionBlocks(wikitext);
  if (!cleaned.trim()) return [];

  const seen = new Set<string>();
  const tokens: string[] = [];

  const pushToken = (raw: string) => {
    const clean = raw.trim().replace(/^@+/, '').replace(/^:\s*/, '');
    if (!clean) return;
    const key = normalizeKey(clean);
    if (!key || seen.has(key)) return;
    seen.add(key);
    tokens.push(clean);
  };

  // 1. Links no namespace de usuário: [[Usuário:alvo|rótulo]], [[User:alvo]], [[Usuario:alvo]]
  const wikiLinkRegex = /\[\[\s*:?\s*(?:usu[aá]rio|user)\s*:\s*([^\]|/#]+?)(?:\s*(?:\/[^\]|]*)?)?(?:\|[^\]]*)?\]\]/gi;
  let match: RegExpExecArray | null;
  while ((match = wikiLinkRegex.exec(cleaned)) !== null) {
    if (match[1]) pushToken(match[1]);
  }

  // Remove wiki links já processados e URLs para evitar falsos positivos no regex de @
  const withoutLinksAndUrls = cleaned
    .replace(/\[\[[^\]]*\]\]/g, ' ')
    .replace(/https?:\/\/[^\s\]]+/gi, ' ')
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, ' ');

  // 2. Menções diretas com @ (ex.: @joao, @celso_wiki, @pedro-silva)
  const atMentionRegex = /(^|[\s([{"'.,;:!?\-–—])@([A-Za-zÀ-ÖØ-öø-ÿ0-9][A-Za-zÀ-ÖØ-öø-ÿ0-9._-]{1,48})/g;
  while ((match = atMentionRegex.exec(withoutLinksAndUrls)) !== null) {
    if (match[2]) {
      // Remove pontuação final comum capturada junto (ex.: "@maria.")
      const trimmed = match[2].replace(/[.,;:!?]+$/, '');
      if (trimmed.length >= 2) pushToken(trimmed);
    }
  }

  return tokens;
}

/**
 * Resolve tokens extraídos contra a lista de usuários cadastrados da comunidade.
 */
export function resolveMentionedUsers(
  tokens: string[],
  communityUsers: UserProfile[]
): UserProfile[] {
  if (!tokens.length || !communityUsers.length) return [];

  const matched = new Map<string, UserProfile>();

  for (const token of tokens) {
    const tokenKey = normalizeKey(token);
    const tokenCompact = tokenKey.replace(/\s+/g, '');

    const found = communityUsers.find((u) => {
      if (!u || !u.uid) return false;
      const uidKey = normalizeKey(u.uid);
      const usernameKey = u.username ? normalizeKey(u.username) : '';
      const displayKey = u.displayName ? normalizeKey(u.displayName) : '';
      const usernameCompact = usernameKey.replace(/\s+/g, '');
      const displayCompact = displayKey.replace(/\s+/g, '');

      return (
        uidKey === tokenKey ||
        (usernameKey && (usernameKey === tokenKey || usernameCompact === tokenCompact)) ||
        (displayKey && (displayKey === tokenKey || displayCompact === tokenCompact))
      );
    });

    if (found && !matched.has(found.uid)) {
      matched.set(found.uid, found);
    }
  }

  return Array.from(matched.values());
}

/**
 * Retorna apenas os usuários que passaram a ser referenciados na nova versão do artigo
 * (evita reenviar notificações para quem já estava mencionado antes de uma edição simples).
 */
export function diffNewMentionedUsers(
  previousWikitext: string,
  nextWikitext: string,
  communityUsers: UserProfile[],
  authorUid?: string
): UserProfile[] {
  const prevTokens = extractUserMentionTokens(previousWikitext || '');
  const nextTokens = extractUserMentionTokens(nextWikitext || '');

  const prevUsers = resolveMentionedUsers(prevTokens, communityUsers);
  const nextUsers = resolveMentionedUsers(nextTokens, communityUsers);

  const prevUidSet = new Set(prevUsers.map((u) => u.uid));
  return nextUsers.filter((u) => !prevUidSet.has(u.uid) && (!authorUid || u.uid !== authorUid));
}

/**
 * Gera sintaxe wikitexto canônica de referência ao usuário com UID permanente e nome legível.
 */
export function formatUserMentionWikitext(user: UserProfile): string {
  const label = (user.displayName || user.username || user.uid).trim();
  const targetId = (user.uid || user.username || label).trim();
  return `[[Usuário:${targetId}|@${label}]]`;
}

/**
 * Verifica se um destino de link interno (`data-wiki-target`) pertence ao namespace de usuário.
 */
export function parseUserTargetFromWikiLink(rawTarget: string): string | null {
  const clean = (rawTarget || '').trim().replace(/^:\s*/, '');
  const match = clean.match(/^(?:usu[aá]rio|user)\s*:\s*(.+)$/i);
  if (match && match[1]) {
    return match[1].trim();
  }
  return null;
}

/**
 * Cria um pequeno trecho contextual ao redor da menção dentro do artigo para a notificação.
 */
export function buildMentionExcerpt(wikitext: string, user: UserProfile, maxLength = 150): string {
  const plain = (wikitext || '')
    .replace(/\[\[\s*:?\s*(?:usu[aá]rio|user)\s*:\s*[^\]|]+\|([^\]]+)\]\]/gi, '$1')
    .replace(/\[\[\s*:?\s*(?:usu[aá]rio|user)\s*:\s*([^\]]+)\]\]/gi, '@$1')
    .replace(/\[\[[^\]|]+\|([^\]]+)\]\]/g, '$1')
    .replace(/\[\[([^\]]+)\]\]/g, '$1')
    .replace(/={2,}\s*([^=]+?)\s*={2,}/g, '$1')
    .replace(/'''+|''/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!plain) return '';
  if (plain.length <= maxLength) return plain;

  const candidates = [user.displayName, user.username, user.uid]
    .filter((v): v is string => Boolean(v && v.trim()))
    .map((v) => v.toLowerCase());

  const lowerPlain = plain.toLowerCase();
  let hitIdx = -1;
  for (const cand of candidates) {
    const idx = lowerPlain.indexOf(cand);
    if (idx !== -1) {
      hitIdx = idx;
      break;
    }
  }

  if (hitIdx === -1) {
    return `${plain.slice(0, maxLength).trim()}...`;
  }

  const start = Math.max(0, hitIdx - 45);
  const end = Math.min(plain.length, hitIdx + maxLength - 45);
  const prefix = start > 0 ? '...' : '';
  const suffix = end < plain.length ? '...' : '';
  return `${prefix}${plain.slice(start, end).trim()}${suffix}`;
}
