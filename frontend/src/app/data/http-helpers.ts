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

// Envoie une requête avec un corps JSON (ou sans corps si body est undefined).
export function requestJson(
  url: string,
  method: string,
  body?: unknown,
  headers: Record<string, string> = {},
): Promise<FetchOutcome> {
  return safeFetch(url, {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

export function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}
