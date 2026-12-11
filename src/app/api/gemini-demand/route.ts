import { NextRequest, NextResponse } from 'next/server';
import { askGemini, clean, rateLimited } from '@/lib/gemini';
import { todaysPeak } from '@/lib/demand';

export async function POST(req: NextRequest) {
  if (rateLimited(req)) return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  const body = await req.json().catch(() => ({}));
  const location = clean(body.location, 'UB City');
  const nearbyEvent = clean(body.nearbyEvent, 'concert near MG Road this evening');
  const idle = Math.min(Math.max(Number(body.idleSpaces) || 14, 0), 5000);
  const peak = todaysPeak();
  const high = peak.intensity >= 70;

  const ai = await askGemini<{ headline: string; timeRange: string; action: string }>(
    `You forecast parking demand for ${location}, Bengaluru. Today is ${peak.day}. Historical peak index ${peak.intensity}/100 during ${peak.timeRange}. ` +
      `Nearby event: ${nearbyEvent}. Idle spaces that hosts could activate: ${idle}. ` +
      `Return a short alert headline, the time range, and a one-sentence action for hosts.`,
    { headline: { type: 'STRING' }, timeRange: { type: 'STRING' }, action: { type: 'STRING' } },
  );

  return NextResponse.json({
    headline: ai?.headline ?? `${high ? 'High' : 'Moderate'} demand expected near ${location}`,
    timeRange: ai?.timeRange ?? peak.timeRange,
    suggestedAction: ai?.action ?? `${idle} nearby spaces could be activated ahead of the ${peak.day} peak.`,
    spacesCount: idle,
    high,
    source: ai ? 'gemini' : 'estimate',
  });
}
