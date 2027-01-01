import { GoogleGenAI } from '@google/genai';

// Lazy initialization of GoogleGenAI client to avoid crashes if GEMINI_API_KEY is not yet set
let geminiClient: GoogleGenAI | null = null;
export function getGemini(): GoogleGenAI {
  if (!geminiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('A chave GEMINI_API_KEY não foi encontrada nas variáveis de ambiente.');
    }
    geminiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return geminiClient;
}

// Controle de cooldown temporário para evitar cascata de chamadas quando a cota (429) está esgotada
let geminiQuotaCooldownUntil = 0;

export function resolveValidGeminiModel(model?: string): string {
  const raw = (model || '').trim();
  if (!raw) return 'gemini-4-hydrogen';
  const validModels = new Set([
    'gemini-4-hydrogen',
    'gemini-3.1-flash-lite',
    'gemini-4-neon',
    'gemini-4-argon',
    'gemini-4-carbon',
  ]);
  if (validModels.has(raw)) return raw;
  // Mapeia modelos antigos, aliases inválidos ou descontinuados (ex: gemini-flash-latest, gemini-2.5-flash, gemini-3.8-flash)
  return 'gemini-4-hydrogen';
}

export function sanitizeGeminiConfig(modelName: string, config?: Record<string, any>): Record<string, any> | undefined {
  if (!config) return undefined;
  const cleaned: Record<string, any> = { ...config };
  // Modelos Gemini 4 não utilizam parâmetros de amostragem legados (temperature, topP, topK, candidateCount)
  if (modelName.startsWith('gemini-4-')) {
    delete cleaned.temperature;
    delete cleaned.topP;
    delete cleaned.topK;
    delete cleaned.candidateCount;
  }
  return cleaned;
}

export function getHttpStatusFromGeminiError(err: any): number {
  if (typeof err?.status === 'number' && err.status >= 400 && err.status < 600) {
    return err.status;
  }
  const msg = String(err?.message || err || '');
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) return 429;
  if (msg.includes('PERMISSION_DENIED') || msg.includes('403')) return 403;
  if (msg.includes('API_KEY_INVALID') || msg.includes('INVALID_ARGUMENT') || msg.includes('400')) return 400;
  if (msg.includes('NOT_FOUND') || msg.includes('404')) return 404;
  return 500;
}

export function formatGeminiErrorMessage(err: any): { status: number; message: string } {
  const status = getHttpStatusFromGeminiError(err);
  if (status === 429) {
    return {
      status: 429,
      message:
        'Cota temporária da API do Google Gemini atingida (429 RESOURCE_EXHAUSTED). Aguarde alguns instantes e tente novamente ou selecione uma chave de API com faturamento ativo em Configurações > Secrets.',
    };
  }
  if (status === 403 || status === 400) {
    return {
      status,
      message:
        'A chave GEMINI_API_KEY configurada está inválida ou sem permissão. Verifique a chave configurada em Configurações > Secrets.',
    };
  }
  if (status === 404) {
    return {
      status: 404,
      message: 'Modelo Gemini indisponível ou não encontrado para esta operação.',
    };
  }
  return {
    status,
    message: err?.message || 'Falha ao comunicar com a API do Google Gemini.',
  };
}

// Fallback resiliente alinhado aos modelos oficiais (@google/genai) sem chamadas 404 nem spam de console.warn
export async function generateWithFallback(
  ai: GoogleGenAI,
  primaryModel: string,
  params: {
    contents: any;
    config?: any;
  },
  timeoutMs = 25000,
  options?: { respectQuotaCooldown?: boolean }
) {
  if (options?.respectQuotaCooldown && Date.now() < geminiQuotaCooldownUntil) {
    const cooldownErr: any = new Error('Cota da API Gemini em janela de recuperação temporária (429 RESOURCE_EXHAUSTED).');
    cooldownErr.status = 429;
    throw cooldownErr;
  }

  const safePrimary = resolveValidGeminiModel(primaryModel);
  const hasSearchTools = Array.isArray(params.config?.tools) && params.config.tools.some((t: any) => Boolean(t?.googleSearch));

  const modelsToTry = hasSearchTools
    ? ['gemini-4-hydrogen']
    : [safePrimary, 'gemini-4-hydrogen', 'gemini-3.1-flash-lite'].filter(
        (m, i, arr) => Boolean(m) && arr.indexOf(m) === i
      );

  let lastErr: any = null;
  for (const modelName of modelsToTry) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const sanitizedConfig = sanitizeGeminiConfig(modelName, params.config);
        const response = await Promise.race([
          ai.models.generateContent({
            contents: params.contents,
            ...(sanitizedConfig ? { config: sanitizedConfig } : {}),
            model: modelName,
          }),
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error(`Tempo limite excedido ao comunicar com ${modelName}`)), timeoutMs)
          ),
        ]);
        geminiQuotaCooldownUntil = 0;
        return { response: response as any, usedModel: modelName };
      } catch (err: any) {
        lastErr = err;
        const errStatus = getHttpStatusFromGeminiError(err);

        // Erros de chave/permissão não devem tentar outros modelos nem repetir
        if (errStatus === 400 || errStatus === 403) {
          throw err;
        }

        // Erro 404 (modelo inválido): pula imediatamente para o próximo modelo válido
        if (errStatus === 404) {
          break;
        }

        // Erro 429 (RESOURCE_EXHAUSTED): registra cooldown breve e avança uma única vez para alternativa válida se aplicável
        if (errStatus === 429) {
          geminiQuotaCooldownUntil = Date.now() + 25_000;
          break;
        }

        // Erros transitórios (5xx/timeout): backoff exponencial curto (500ms) antes de tentar novamente
        if (attempt === 0) {
          await new Promise((resolve) => setTimeout(resolve, 500));
        }
      }
    }
  }
  throw lastErr;
}

// Autenticação Firebase, rate limits, segurança WMF/VPN, health/diagnóstico e regras Firestore foram extraídos para src/server/
