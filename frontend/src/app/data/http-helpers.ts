export interface FetchOutcome {
  ok: boolean;
  status: number;
  json: unknown;
  text: string;
  networkError?: string;
}

export async function safeFetch(url: string, init?: RequestInit): Promise<FetchOutcome> {
  try {
    const res = await fetch(url, init);
    const text = await res.text();
    let json: unknown = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = null;
    }
    return { ok: res.ok, status: res.status, json, text };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      json: null,
      text: '',
      networkError: err instanceof Error ? err.message : 'Erreur réseau',
    };
  }
}

export function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}
