import { describe, it, expect, beforeEach } from 'vitest';
import {
  normalizeJsonImageCategories,
  collectJsonImageCategories,
  JSON_IMAGE_CATEGORIES,
  JSON_IMAGE_CATEGORIES_UPDATE_ID,
} from '../src/services/jsonImageService';
import { BotAgentService } from '../src/services/botAgentService';
import { IMPLEMENTED_UPDATE_SPECS } from '../src/data/implementedUpdateSpecs';

describe('Updates 24/12/2026 (WAL.18.C.123429.7EA, WAL.18.C.123412.7EA, WAL.18.C.1234.7EA)', () => {
  beforeEach(() => {
    if (typeof localStorage !== 'undefined') {
      localStorage.clear();
    }
  });

  it('registers all three update IDs from the report', () => {
    const ids = IMPLEMENTED_UPDATE_SPECS.map((s) => s.updateId);
    expect(ids).toContain('WAL.18.C.123429.7EA');
    expect(ids).toContain('WAL.18.C.123412.7EA');
    expect(ids).toContain('WAL.18.C.1234.7EA');
  });

  it('normalizes and aggregates JSON image categories (WAL.18.C.123429.7EA)', () => {
    expect(JSON_IMAGE_CATEGORIES_UPDATE_ID).toBe('WAL.18.C.123429.7EA');
    expect(JSON_IMAGE_CATEGORIES.length).toBeGreaterThanOrEqual(5);

    const normalized = normalizeJsonImageCategories('  Mapas , mapas,  História , , Educação ');
    expect(normalized).toEqual(['Mapas', 'História', 'Educação']);

    const capped = normalizeJsonImageCategories(
      Array.from({ length: 20 }, (_, i) => `Cat ${i + 1}`)
    );
    expect(capped).toHaveLength(12);

    const counts = collectJsonImageCategories([
      { categories: ['Mapas', 'História'] },
      { categories: ['mapas', 'Imagens JSON'] },
      { categories: ['Mapas'] },
    ]);
    expect(counts[0]).toEqual({ name: 'Mapas', count: 3 });
    expect(counts.find((c) => c.name === 'História')?.count).toBe(1);
    expect(counts.find((c) => c.name === 'Imagens JSON')?.count).toBe(1);
  });

  it('detects spam links, promotional text, and repetitive content (WAL.18.C.1234.7EA)', () => {
    const linkFindings = BotAgentService.inspectSpamLinks({
      id: 'art-1',
      titulo: 'Teste Links',
      descricao: 'Veja https://bit.ly/abc123 e https://promo.xyz/oferta?ref=999 agora.',
    });
    expect(linkFindings.some((f) => f.issueType === 'spam_link_encurtador')).toBe(true);
    expect(linkFindings.some((f) => f.issueType === 'spam_dominio_suspeito')).toBe(true);
    expect(linkFindings.some((f) => f.issueType === 'spam_link_afiliado')).toBe(true);

    const promoFindings = BotAgentService.inspectSpamPromo({
      id: 'art-2',
      titulo: 'Oferta Imperdível',
      descricao: 'Compre agora com desconto exclusivo!!! Fale no WhatsApp https://wa.me/5511999999999',
    });
    expect(promoFindings.some((f) => f.issueType === 'spam_linguagem_promocional')).toBe(true);
    expect(promoFindings.some((f) => f.issueType === 'spam_contato_comercial')).toBe(true);
    expect(promoFindings.some((f) => f.issueType === 'spam_pontuacao_exagerada')).toBe(true);

    const duplicated =
      'Este bloco de texto repetido descreve exatamente a mesma propaganda comercial.';
    const contentFindings = BotAgentService.inspectSpamContent({
      id: 'art-3',
      titulo: 'Duplicado',
      descricao: `${duplicated}\n\n${duplicated}`,
    });
    expect(contentFindings.some((f) => f.issueType === 'spam_conteudo_duplicado')).toBe(true);

    const combined = BotAgentService.inspectSpam({
      id: 'art-4',
      titulo: 'Spam Geral',
      descricao: 'Ganhe dinheiro agora! Clique aqui: https://bit.ly/gratis',
    });
    expect(combined.length).toBeGreaterThanOrEqual(2);

    const template = BotAgentService.buildSpamSuspectTemplate(combined);
    expect(template.startsWith('{{Suspeita de spam|')).toBe(true);
    expect(template).toContain('bots=');
    expect(template).toContain('motivo=');

    // Clean encyclopedic text should not trigger spam bots
    const clean = BotAgentService.inspectSpam({
      id: 'art-clean',
      titulo: 'Fotossíntese',
      descricao:
        'A fotossíntese é um processo físico-químico realizado por plantas, algas e algumas bactérias para converter energia luminosa em energia química.',
    });
    expect(clean).toEqual([]);
  });

  it('deep-merges persisted bot config so new spam bots remain enabled', () => {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(
        'wikizero_bot_config_v1',
        JSON.stringify({
          globalEnabled: true,
          bots: {
            'anti-vandalism': {
              enabled: true,
              autoFix: true,
              notifyAdmins: true,
              thresholdMassiveDeletionPercent: 40,
              geminiVerificationEnabled: false,
            },
          },
        })
      );
    }
    const cfg = BotAgentService.getConfig();
    expect(cfg.bots['spam-links']?.enabled).toBe(true);
    expect(cfg.bots['spam-promo']?.enabled).toBe(true);
    expect(cfg.bots['spam-content']?.enabled).toBe(true);
  });
});
