import { NextRequest } from 'next/server';

const hits = new Map<string, number[]>();

/** Per-instance limiter so a public demo link cannot drain the API quota. */
export function rateLimited(req: NextRequest, limit = 20) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0] ?? 'local';
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > limit;
}

export const clean = (v: unknown, fallback: string, max = 160) =>
  typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : fallback;

/** Returns parsed JSON from Gemini, or null when no key / error / timeout. */
export async function askGemini<T>(prompt: string, properties: Record<string, { type: string }>): Promise<T | null> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const model = process.env.GEMINI_MODEL || 'gemini-flash-latest';
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.3,
          responseMimeType: 'application/json',
          responseSchema: { type: 'OBJECT', properties, required: Object.keys(properties) },
        },
      }),
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) {
      console.error('Gemini request failed', res.status, (await res.text()).slice(0, 300));
      return null;
    }
    const data = await res.json();
    return JSON.parse(data.candidates[0].content.parts[0].text) as T;
  } catch (e) {
    console.error('Gemini request error', e);
    return null;
  }
}
