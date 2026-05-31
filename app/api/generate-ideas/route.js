import { requireAuth } from '@/lib/auth';
import { NextResponse } from 'next/server';
import { Groq } from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY || '' });

export async function POST(request) {
  try {
    const user = requireAuth(request);

    const {
      country = 'India',
      audience = [],
      language = 'Hinglish',
      preferredLength = 'shorts',
      verdict = '',
      stats = {},
    } = await request.json();

    const audienceList = Array.isArray(audience) ? audience.join(', ') : audience;

    const lengthGuide =
      preferredLength === 'shorts'
        ? 'YouTube Shorts (15-60 seconds). Each idea = ONE specific fact, moment, or story beat that is fully deliverable in 60s. No "top 5" lists. No broad overviews.'
        : preferredLength === 'medium'
          ? 'Medium videos (2-5 minutes). Each idea needs a clear 3-act structure with one central revelation.'
          : 'Long-form videos (8-15 minutes). Ideas with real depth, narrative arc, and rewatchability.';

    const statsBlock = `Subscribers: ${stats.subscribers || '?'}, Views: ${stats.views || '?'}, Videos: ${stats.videos || '?'}`;

    const prompt = `You are a YouTube content strategist generating ideas for a ${language}-speaking creator.

CHANNEL DATA:
${statsBlock}
${verdict ? `AI CHANNEL ANALYSIS: "${verdict.slice(0, 600)}"` : ''}

CREATOR SETUP:
- Audience: ${audienceList} in ${country}
- Language: ${language}
- Format: ${lengthGuide}

━━━ WHAT "COUNTRY" MEANS HERE ━━━
Country = a RELEVANCE FILTER, not a topic source.
Before suggesting any idea, ask ONE question: "Would this topic get a ${audienceList} person in ${country} to stop scrolling?"

That filter eliminates things like:
- NFL, NHL, cricket stats → low relevance outside specific markets
- Very niche local politics → too polarising, low shelf life
- Brand commentary specific to one country → too narrow

It does NOT mean:
- Every idea must be ABOUT ${country}
- You must reference ${country} in every title
- Topics must involve local news, local food, local history

Topics that pass the relevance filter for almost any audience (use these freely):
psychology, money & finance, science facts, weird history from anywhere, relationships, health, tech reveals, counterintuitive facts about everyday things, career & skills, social dynamics, surprising world records or events

━━━ GOOD vs BAD IDEA EXAMPLES ━━━
✓ GOOD: "The reason your phone slows down exactly 2 years after you buy it" — universal, specific, curiosity hook
✓ GOOD: "Scientists found the exact age your brain stops learning new things easily" — universal fear/curiosity
✓ GOOD: "Why the first 4 seconds of a video decide if anyone watches" — meta but fascinating
✗ BAD: "Why Maggi is banned in some countries" — country-specific, commentary, weak hook
✗ BAD: "The rise of Indian gaming" — trend commentary, not a single punchy story
✗ BAD: "Psychology of arranged marriages in India" — country-specific commentary, not universally gripping

━━━ SHORTS RULES ━━━
Each Shorts idea = ONE specific fact, moment, or counterintuitive reveal completable in 60 seconds. No lists. No "top X". One sharp point with a shocking or curiosity-triggering hook.

━━━ CHANNEL CONTEXT ━━━
Use the AI analysis above to understand what this channel is struggling with and what's working. Ideas should address the channel's actual growth needs.

Return ONLY valid JSON with exactly 6 shorts and 6 longForm:
{
  "shorts": [{"title": "string", "reasoning": "string"}, ...6 total],
  "longForm": [{"title": "string", "reasoning": "string"}, ...6 total]
}

Reasoning: one sentence on WHY this specific idea would hook ${audienceList} — what emotion or curiosity it triggers.`;

    const chatCompletion = await groq.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.92,
      max_tokens: 3000,
      response_format: { type: 'json_object' },
    });

    const data = JSON.parse(chatCompletion.choices[0].message.content);
    return NextResponse.json({
      shorts: (data.shorts || []).slice(0, 6),
      longForm: (data.longForm || []).slice(0, 6),
    });
  } catch (err) {
    if (err.status === 401) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    console.error('Generate ideas error:', err);
    return NextResponse.json({ error: 'Failed to generate ideas.' }, { status: 500 });
  }
}
