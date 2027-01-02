import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  PRESET_VPNS,
  KNOWN_VPN_ASNS,
  KNOWN_VPN_CIDRS,
  VPN_AUDIT_STORAGE_KEY,
  isVpnSimulationActive,
  getVpnSimulationConfig,
  setVpnSimulation,
  evaluateIpLocally,
  checkClientVpnConnection,
  checkCustomIpForVpn,
  logVpnBlockAttempt,
  getVpnAuditLogs,
  clearVpnAuditLogs,
} from '../src/utils/vpnChecker';

function createMemoryStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => (store.has(key) ? store.get(key)! : null),
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => store.clear(),
  };
}

describe('src/utils/vpnChecker', () => {
  const origWindow = (globalThis as any).window;
  const origLocalStorage = (globalThis as any).localStorage;
  let storage: ReturnType<typeof createMemoryStorage>;

  beforeEach(() => {
    storage = createMemoryStorage();
    (globalThis as any).window = {};
    (globalThis as any).localStorage = storage;
    vi.restoreAllMocks();
  });

  afterEach(() => {
    (globalThis as any).window = origWindow;
    (globalThis as any).localStorage = origLocalStorage;
    vi.restoreAllMocks();
  });

  it('expõe presets e listas conhecidas de ASNs e CIDRs', () => {
    expect(PRESET_VPNS.length).toBeGreaterThanOrEqual(5);
    expect(KNOWN_VPN_ASNS).toContain('AS9009');
    expect(KNOWN_VPN_CIDRS.length).toBeGreaterThanOrEqual(5);
  });

  it('gerencia configuração de simulação de VPN no localStorage', () => {
    expect(isVpnSimulationActive()).toBe(false);
    expect(getVpnSimulationConfig()).toEqual({
      active: false,
      presetId: 'nordvpn',
      customIp: undefined,
    });

    setVpnSimulation(true, 'mullvad', '193.138.218.71');
    expect(isVpnSimulationActive()).toBe(true);
    expect(getVpnSimulationConfig()).toEqual({
      active: true,
      presetId: 'mullvad',
      customIp: '193.138.218.71',
    });

    setVpnSimulation(true, 'protonvpn');
    expect(getVpnSimulationConfig().customIp).toBeUndefined();

    setVpnSimulation(false);
    expect(isVpnSimulationActive()).toBe(false);
  });

  it('evaluateIpLocally detecta faixas Tor/VPN, PTR reverso, ASN e IP residencial', () => {
    const tor = evaluateIpLocally('185.220.101.5');
    expect(tor.blocked).toBe(true);
    expect(tor.isTor).toBe(true);
    expect(tor.riskScore).toBeGreaterThanOrEqual(95);

    const vpnCidr = evaluateIpLocally('193.138.218.71');
    expect(vpnCidr.blocked).toBe(true);
    expect(vpnCidr.isVpn).toBe(true);

    const rdnsVpn = evaluateIpLocally('203.0.113.55', 'exit-node.nordvpn.example');
    expect(rdnsVpn.blocked).toBe(true);
    expect(rdnsVpn.isVpn).toBe(true);

    const rdnsHosting = evaluateIpLocally('203.0.113.56', 'server.digitalocean.example');
    expect(rdnsHosting.blocked).toBe(true);
    expect(rdnsHosting.isHosting).toBe(true);

    const asnOrg = evaluateIpLocally('203.0.113.57', undefined, 'AS9009 M247 Ltd');
    expect(asnOrg.blocked).toBe(true);
    expect(asnOrg.confidence).toBe('high');

    const residential = evaluateIpLocally('177.18.92.12', 'dyn.vivo.com.br', 'Telefônica Brasil');
    expect(residential.blocked).toBe(false);
    expect(residential.isVpn).toBe(false);
    expect(residential.riskScore).toBeLessThan(20);
  });

  it('checkClientVpnConnection respeita modo simulado e usa resposta da API quando ativa', async () => {
    setVpnSimulation(true, 'tor');
    const simTor = await checkClientVpnConnection();
    expect(simTor.isSimulated).toBe(true);
    expect(simTor.isTor).toBe(true);
    expect(simTor.blocked).toBe(true);

    setVpnSimulation(true, 'nordvpn', '177.18.92.12');
    const simCustom = await checkClientVpnConnection();
    expect(simCustom.isSimulated).toBe(true);
    expect(simCustom.blocked).toBe(false);

    setVpnSimulation(false);
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        ip: '177.18.92.12',
        isVpn: false,
        blocked: false,
        riskScore: 5,
        org: 'Vivo',
      }),
    } as Response);

    const apiRes = await checkClientVpnConnection(true);
    expect(apiRes.ip).toBe('177.18.92.12');
    expect(apiRes.blocked).toBe(false);
    expect(apiRes.riskScore).toBe(5);
  });

  it('checkClientVpnConnection cai para ip-api e depois heurística local se APIs falharem', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockRejectedValueOnce(new Error('backend down'))
      .mockResolvedValueOnce({ ok: true, json: async () => ({ ip: '203.0.113.20' }) } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          status: 'success',
          query: '203.0.113.20',
          proxy: true,
          hosting: false,
          as: 'AS9009',
          org: 'M247',
        }),
      } as Response);

    const fallbackApi = await checkClientVpnConnection();
    expect(fallbackApi.blocked).toBe(true);
    expect(fallbackApi.isProxy).toBe(true);
    expect(fetchSpy).toHaveBeenCalled();
  });

  it('checkCustomIpForVpn trata IP vazio, preset, resposta do backend e fallback local', async () => {
    const empty = await checkCustomIpForVpn('   ');
    expect(empty.blocked).toBe(false);
    expect(empty.confidence).toBe('low');

    const preset = await checkCustomIpForVpn('185.156.172.4');
    expect(preset.isSimulated).toBe(true);
    expect(preset.blocked).toBe(true);

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        ip: '198.51.100.9',
        isVpn: true,
        blocked: true,
        riskScore: 91,
        org: 'Proxy Corp',
      }),
    } as Response);
    const backendRes = await checkCustomIpForVpn('198.51.100.9');
    expect(backendRes.blocked).toBe(true);
    expect(backendRes.riskScore).toBe(91);

    vi.spyOn(globalThis, 'fetch')
      .mockRejectedValueOnce(new Error('backend offline'))
      .mockRejectedValueOnce(new Error('ip-api offline'));
    const localFallback = await checkCustomIpForVpn('185.220.101.99');
    expect(localFallback.blocked).toBe(true);
    expect(localFallback.isTor).toBe(true);
  });

  it('registra, limita em 100, recupera e limpa logs de auditoria VPN', () => {
    expect(getVpnAuditLogs()).toEqual([]);

    for (let i = 0; i < 105; i++) {
      logVpnBlockAttempt({ ip: `198.51.100.${i}`, attemptType: 'google_login', riskScore: 90 });
    }
    const logs = getVpnAuditLogs();
    expect(logs).toHaveLength(100);
    expect(logs[0].ip).toBe('198.51.100.104');

    storage.setItem(VPN_AUDIT_STORAGE_KEY, '{corrupted-json');
    expect(getVpnAuditLogs()).toEqual([]);

    clearVpnAuditLogs();
    expect(getVpnAuditLogs()).toEqual([]);
  });
});
