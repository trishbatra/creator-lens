import { requireAuth } from '@/lib/auth';
import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(request) {
  try {
    const user = requireAuth(request);
    const { title, language = 'Hinglish', approach = 'straight-up', reasoning = '' } = await request.json();

    const langNote =
      language === 'Hinglish'
        ? 'Casual Hinglish — mix Hindi+English naturally like Gen Z Indians talk. No textbook Hindi.'
        : language === 'Hindi'
        ? 'Simple street Hindi — Delhi, not Doordarshan.'
        : 'Conversational English — smart friend explaining something, not a narrator.';

    const prompt = `You are writing hook options for an Indian YouTube creator.

TOPIC: "${title}"
CONTEXT: ${reasoning || 'see title'}
LANGUAGE: ${langNote}

Write exactly 5 hooks. Each = 1–2 sentences that could open the video cold. Make each feel completely different:

1. SHOCK — the most counterintuitive or betrayal-inducing fact about this topic
2. CURIOSITY GAP — start with the strange effect, don't reveal the cause yet
3. RELATABLE — personal, starts with something the viewer has felt/experienced
4. STAT — lead with a specific number, year, or name — cold and fast
5. ABSURD/FUNNY — the embarrassing or ironic angle, earns a smirk first

Rules:
- Max 2 sentences per hook
- No banned openers: "Did you know", "Have you ever", "Today", "Welcome", "What if I told you", "In this video"
- No question a viewer can answer "no" to and scroll away
- Must work as the literal first thing said on camera

Return JSON: { "hooks": ["hook1", "hook2", "hook3", "hook4", "hook5"] }`;

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.92,
        maxOutputTokens: 4096,
        responseMimeType: 'application/json',
      },
    });

    const data = JSON.parse(result.response.text());
    return NextResponse.json({ hooks: (data.hooks || []).slice(0, 5) });
  } catch (err) {
    if (err.status === 401) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    console.error('Generate hooks error:', err);
    return NextResponse.json({ error: 'Failed to generate hooks.' }, { status: 500 });
  }
}
