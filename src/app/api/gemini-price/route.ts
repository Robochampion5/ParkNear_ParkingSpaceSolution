import { NextRequest, NextResponse } from 'next/server';
import { facilities } from '@/data/facilities';
import { askGemini, clean, rateLimited } from '@/lib/gemini';
import { todaysPeak } from '@/lib/demand';

export async function POST(req: NextRequest) {
  if (rateLimited(req)) return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  const body = await req.json().catch(() => ({}));
  const location = clean(body.location, 'central Bengaluru');
  const type = clean(body.type, 'underground lot', 40);
  const capacity = Math.min(Math.max(Number(body.capacity) || 20, 1), 5000);
  const ev = Boolean(body.ev);

  const comparables = facilities.filter((f) => f.type === type);
  const base = comparables.length ? comparables : facilities;
  const average = base.reduce((sum, f) => sum + f.pricePerHour, 0) / base.length;
  const peak = todaysPeak();

  const ai = await askGemini<{ price: number; reason: string }>(
    `Suggest an hourly parking price in INR for a ${type} at ${location}, Bengaluru, with ${capacity} spots${ev ? ' including EV charging' : ''}. ` +
      `Competing listings: ${base.map((f) => `${f.name} ₹${f.pricePerHour}`).join(', ')}. ` +
      `Today's peak demand index is ${peak.intensity}/100 during ${peak.timeRange}. Reason: one sentence tied to demand.`,
    { price: { type: 'INTEGER' }, reason: { type: 'STRING' } },
  );

  if (ai && ai.price > 0 && ai.price < 1000) {
    return NextResponse.json({ suggestedPrice: Math.round(ai.price), reason: ai.reason, source: 'gemini' });
  }

  const price = Math.round((average * (peak.intensity >= 75 ? 1.1 : 1) + (ev ? 5 : 0)) / 5) * 5;
  return NextResponse.json({
    suggestedPrice: price,
    reason: `Based on ${base.length} comparable listings (avg ₹${Math.round(average)}/hr) and today's peak demand of ${peak.intensity}/100${ev ? ', plus an EV premium' : ''}.`,
    source: 'estimate',
  });
}
