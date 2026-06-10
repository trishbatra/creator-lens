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
      shortsCount = 6,
      longCount = 6,
      vibes = [],
    } = await request.json();

    const vibeList = vibes.length > 0 ? vibes.join(', ') : 'mind-blowing facts, science';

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
Every idea must pass this test: a ${audienceList} person in ${country} would stop scrolling for it.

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

CHANNEL NICHE RULE: If the AI analysis identifies a specific content niche (science facts, tech, finance, cooking, fitness, vlog, comedy, software, etc.), every idea MUST be directly relevant to that niche. A science-facts channel gets science/psychology/history fact ideas. A finance channel gets money/wealth ideas. A tech channel gets tech/software ideas. Do NOT generate generic unrelated viral topics that ignore what the channel actually makes. If no channel data is available, generate broadly relevant ideas.

CONTENT VIBE MIX: The creator wants ideas in these styles: ${vibeList}.
Distribute ideas across these vibes — don't cluster all of one type together. Alternate.

VIBE DEFINITIONS — follow these exactly when assigning vibe to each idea:
- mind-blowing: shocking facts, "wait what?" reveals, counterintuitive truths that make jaws drop
- comedy: the TITLE itself must be funny, absurd, witty, or pun-based — if you read it and don't smirk, it's wrong. Comedy ideas should feel like a joke setup or something ridiculous. Examples: "Why your sleep paralysis demon has better posture than you", "The scientific reason you talk to yourself like an idiot when alone"
- science: discoveries, biology, physics, space, human body — framed as surprising revelations
- mystery: unsolved mysteries, "nobody knows why", eerie events, true crime angles
- psychology: cognitive biases, social dynamics, human behavior experiments, how the mind works
- history: forgotten historical events, surprising backstories, "the real story behind X"
- money: wealth psychology, surprising economic facts, personal finance reveals

VIBE ENFORCEMENT: Each idea's title must authentically match its vibe. A "comedy" idea with a generic informational title is a failure. Rewrite it until it's actually funny.

Return ONLY valid JSON with exactly ${shortsCount} shorts and ${longCount} longForm:
{
  "shorts": [{"title": "string", "reasoning": "string", "vibe": "string"}, ...${shortsCount} total],
  "longForm": [{"title": "string", "reasoning": "string", "vibe": "string"}, ...${longCount} total]
}

reasoning: one sentence on WHY this hooks ${audienceList} — what emotion or curiosity it triggers.
vibe: one word — which of the requested vibes this idea belongs to.`;

    const chatCompletion = await groq.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'openai/gpt-oss-120b',
      temperature: 0.92,
      max_tokens: 4096,
      response_format: { type: 'json_object' },
    });

    const data = JSON.parse(chatCompletion.choices[0].message.content);
    const shorts = (data.shorts || []).slice(0, shortsCount);
    const longForm = (data.longForm || []).slice(0, longCount);
    const truncated = shorts.length < shortsCount || longForm.length < longCount;
    return NextResponse.json({ shorts, longForm, truncated });
  } catch (err) {
    if (err.status === 401) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    console.error('Generate ideas error:', err);
    return NextResponse.json({ error: 'Failed to generate ideas.' }, { status: 500 });
  }
}
