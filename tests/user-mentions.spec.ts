import { describe, it, expect } from 'vitest';
import {
  buildMentionExcerpt,
  diffNewMentionedUsers,
  extractUserMentionTokens,
  formatUserMentionWikitext,
  parseUserTargetFromWikiLink,
  resolveMentionedUsers,
} from '../src/utils/userMentions';
import type { UserProfile } from '../src/types';

const mockUsers: UserProfile[] = [
  {
    uid: 'uid-alice',
    username: 'alice_wiki',
    displayName: 'Alice Costa',
    email: 'alice@example.com',
    role: 'editor',
    editsCount: 12,
    createdAt: '2026-01-01T00:00:00.000Z',
    isBanned: false,
    isGuest: false,
  },
  {
    uid: 'uid-bruno',
    username: 'bruno_dev',
    displayName: 'Bruno Silva',
    email: 'bruno@example.com',
    role: 'editor',
    editsCount: 8,
    createdAt: '2026-01-01T00:00:00.000Z',
    isBanned: false,
    isGuest: false,
  },
  {
    uid: 'uid-carla',
    username: 'carla_pesquisa',
    displayName: 'Carla Mendes',
    email: 'carla@example.com',
    role: 'moderador',
    editsCount: 40,
    createdAt: '2026-01-01T00:00:00.000Z',
    isBanned: false,
    isGuest: false,
  },
];

describe('userMentions', () => {
  it('extrai menções de [[Usuário:...]], [[User:...]] e @usuario ignorando e-mails e código', () => {
    const wikitext = `
      Artigo revisado por [[Usuário:uid-alice|@Alice Costa]] e [[User:bruno_dev]].
      Agradecimentos especiais para @carla_pesquisa.
      Contato público: contato@exemplo.com.br
      Exemplo em código: \`@ignorar_codigo\`
      <nowiki>@ignorar_nowiki</nowiki>
    `;

    const tokens = extractUserMentionTokens(wikitext);
    expect(tokens).toContain('uid-alice');
    expect(tokens).toContain('bruno_dev');
    expect(tokens).toContain('carla_pesquisa');
    expect(tokens).not.toContain('exemplo.com.br');
    expect(tokens).not.toContain('ignorar_codigo');
    expect(tokens).not.toContain('ignorar_nowiki');
  });

  it('resolve tokens por uid, username ou displayName sem duplicar', () => {
    const resolved = resolveMentionedUsers(
      ['uid-alice', 'Alice Costa', 'bruno_dev', 'inexistente'],
      mockUsers
    );
    expect(resolved.map((u) => u.uid)).toEqual(['uid-alice', 'uid-bruno']);
  });

  it('notifica apenas usuários recém-adicionados e ignora auto-menção', () => {
    const prev = 'Texto inicial com [[Usuário:uid-alice|@Alice Costa]].';
    const next =
      'Texto atualizado com [[Usuário:uid-alice|@Alice Costa]], @bruno_dev e @carla_pesquisa.';

    const newlyMentioned = diffNewMentionedUsers(prev, next, mockUsers, 'uid-bruno');
    expect(newlyMentioned.map((u) => u.uid)).toEqual(['uid-carla']);
  });

  it('formata sintaxe canônica e extrai destino de links User:/Usuário:', () => {
    expect(formatUserMentionWikitext(mockUsers[0])).toBe('[[Usuário:uid-alice|@Alice Costa]]');
    expect(parseUserTargetFromWikiLink('Usuário:uid-alice')).toBe('uid-alice');
    expect(parseUserTargetFromWikiLink('User:bruno_dev')).toBe('bruno_dev');
    expect(parseUserTargetFromWikiLink('Categoria:Ciência')).toBeNull();
  });

  it('gera trecho contextual ao redor da menção', () => {
    const text =
      'Este verbete foi elaborado com base nos levantamentos de @carla_pesquisa sobre sistemas ferroviários modernos no Brasil.';
    const excerpt = buildMentionExcerpt(text, mockUsers[2], 90);
    expect(excerpt.length).toBeLessThanOrEqual(96);
    expect(excerpt.toLowerCase()).toContain('carla');
  });
});
