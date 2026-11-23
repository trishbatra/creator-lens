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
      channelMeta = {},
    } = await request.json();

    const requestedVibes = vibes.length > 0 ? vibes : ['mind-blowing', 'science'];
    const vibeList = requestedVibes.join(', ');

    const VIBE_DEFINITIONS = {
      'mind-blowing':
        'mind-blowing: shocking REAL facts, "wait what?" reveals, counterintuitive truths that make jaws drop',
      comedy:
        "comedy: the TITLE itself must be funny, absurd, witty, or pun-based — if you read it and don't smirk, it's wrong. Comedy ideas should feel like a joke setup or something ridiculous.",
      science:
        'science: real discoveries, biology, physics, space, human body — framed as surprising revelations',
      mystery:
        'mystery: REAL documented unsolved mysteries, disappearances, eerie historical events, true crime cases — things people can Google and find articles about (like Dyatlov Pass, MH370, the Somerton Man)',
      psychology:
        'psychology: real cognitive biases, named experiments, social dynamics, how the mind actually works',
      history:
        'history: real forgotten historical events, surprising backstories, "the real story behind X"',
      money:
        'money: wealth psychology, real economic facts, personal finance reveals',
    };
    const vibeDefinitions = requestedVibes
      .map(v => `- ${VIBE_DEFINITIONS[v] || v}`)
      .join('\n');

    const audienceList = Array.isArray(audience) ? audience.join(', ') : audience;

    const lengthGuide =
      preferredLength === 'shorts'
        ? 'YouTube Shorts (15-60 seconds). Each idea = ONE specific fact, moment, or story beat that is fully deliverable in 60s. No "top 5" lists. No broad overviews.'
        : preferredLength === 'medium'
          ? 'Medium videos (2-5 minutes). Each idea needs a clear 3-act structure with one central revelation.'
          : 'Long-form videos (8-15 minutes). Ideas with real depth, narrative arc, and rewatchability.';

    const statsBlock = `Subscribers: ${stats.subscribers || '?'}, Views: ${stats.views || '?'}, Videos: ${stats.videos || '?'}`;

    const titleList = Array.isArray(channelMeta.videoTitles)
      ? channelMeta.videoTitles.filter(Boolean).slice(0, 40)
      : [];
    const channelBlock = [
      channelMeta.title ? `CHANNEL NAME: ${channelMeta.title}` : '',
      channelMeta.description ? `CHANNEL DESCRIPTION: "${String(channelMeta.description).slice(0, 600)}"` : '',
      titleList.length > 0
        ? `THE CHANNEL'S ACTUAL UPLOADED VIDEOS (${titleList.length} titles — this IS what the channel makes):\n${titleList.map(t => `  • ${t}`).join('\n')}`
        : '',
    ]
      .filter(Boolean)
      .join('\n');

    const prompt = `You are a YouTube content strategist generating ideas for a ${language}-speaking creator.

CHANNEL DATA:
${statsBlock}
${channelBlock}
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

CHANNEL NICHE RULE: ${titleList.length > 0
  ? `Read the channel's actual uploaded video titles above — THAT list defines the niche, tone, and title style this creator works in. Every idea MUST feel like it belongs on that same channel: same niche, same energy, a natural next upload. Do NOT generate ideas the channel's existing audience wouldn't expect. You may sharpen the format or hook style, but never abandon the niche.`
  : `If the AI analysis identifies a specific content niche (science facts, tech, finance, cooking, fitness, vlog, comedy, software, etc.), every idea MUST be directly relevant to that niche. A science-facts channel gets science/psychology/history fact ideas. A finance channel gets money/wealth ideas. A tech channel gets tech/software ideas. Do NOT generate generic unrelated viral topics that ignore what the channel actually makes. If no channel data is available, generate broadly relevant ideas.`}

━━━ CONTENT VIBES (STRICT) ━━━
The creator selected ONLY these vibes: ${vibeList}.
EVERY single idea must belong to one of those selected vibes — no exceptions. Do NOT generate ideas in other styles (no comedy if comedy wasn't selected, no psychology if psychology wasn't selected, etc.). If only one vibe is selected, ALL ideas are that vibe. If several, distribute roughly evenly and alternate.

Definitions for the selected vibes:
${vibeDefinitions}

VIBE ENFORCEMENT: Each idea's title must authentically match its assigned vibe, and the "vibe" field must be exactly one of: ${vibeList}. An idea tagged with a vibe the creator didn't select is a hard failure.

━━━ TRUTH RULE (NON-NEGOTIABLE) ━━━
Every idea must be grounded in something REAL and verifiable — a documented fact, a named real event, a published study, a real phenomenon a creator could research and script in an afternoon.
- NO invented statistics ("plants grow 30% faster", "your battery ages exactly at 18 months") — if you can't name where the fact comes from, don't use it
- NO pseudo-science or made-up "hidden mechanisms"
- NO fake mysteries — mystery ideas must reference real documented cases or genuinely unexplained phenomena
- Specific beats vague: "The 1959 Dyatlov Pass incident" is good; "The mysterious thing scientists can't explain" is lazy
If an idea sounds amazing but is not actually true, it's a failure — the creator will get destroyed in comments for spreading misinformation.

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
      temperature: 0.8,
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
