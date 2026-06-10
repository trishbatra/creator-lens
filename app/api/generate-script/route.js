import { requireAuth } from '@/lib/auth';
import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(request) {
  try {
    const user = requireAuth(request);

    const {
      title,
      type,
      approach = 'straight-up',
      cta,
      language,
      extraNotes,
      targetSeconds = 60,
      reasoning = '',
      selectedHook = '',
    } = await request.json();

    const isLongForm = type === 'long' || targetSeconds > 120;
    const durationLabel =
      targetSeconds < 60
        ? `${targetSeconds}s`
        : `${Math.floor(targetSeconds / 60)}:${String(targetSeconds % 60).padStart(2, '0')}`;
    const targetWords = Math.round((targetSeconds / 60) * 150);

    const langStyle =
      language === 'Hinglish'
        ? `Casual Hinglish — the way actual Gen Z Indians talk. Mix Hindi+English naturally mid-sentence. Real examples: "yaar sun", "matlab kya scene hai", "bhai seriously dekh", "ekdum insane hai ye". BANNED: aapko, aabhar, dhanyavad, anything that sounds like a textbook or government notice.`
        : language === 'Hindi'
        ? `Simple street Hindi — Delhi not Doordarshan. Real words: yaar, bhai, dekho, arre, matlab, bas. BANNED: formal/Sanskrit words, school textbook language.`
        : `Conversational English — like a smart friend explaining something insane. Short punchy sentences. No Wikipedia narration.`;

    const approachNote =
      {
        'straight-up': 'Get to the main point immediately. No warm-up.',
        'build-curiosity': 'Start with the effect, not the cause. Make them need to watch to understand.',
        educate: 'Explain the real mechanism — not just what happens but WHY. Viewer should feel genuinely smarter.',
        'humor-first': 'Open with the absurd or ironic angle. Earn the laugh first, then land the insight.',
      }[approach] || 'Get to the point immediately.';

    const ctaLine =
      cta === 'None'
        ? 'No call to action — end on the payoff line naturally.'
        : `End with a casual CTA: "${cta}" — one line, like a text to a friend, not a YouTube outro.`;

    const systemPrompt = `You are a 22-year-old Indian creator writing a full video script. You talk like a real person — connected sentences, natural flow, like a voice note to a friend who said "yaar explain kar na."

LANGUAGE: ${langStyle}

SCRIPT RULES:
- Write in natural flowing paragraphs, NOT one-liners, NOT bullet points
- Use sentence connectors: "matlab", "aur yeh wala part insane hai", "basically", "kyunki", "soch", "aur best part kya hai"
- Vary sentence length — some punchy and short, some longer and explanatory
- Explain WHY things happen, not just WHAT — give the actual mechanism
- Include the real science/fact/name/year — be specific, never vague
- Build to a "wait, that's what this MEANS for me" moment — the twist that reframes everything

FACTUAL ACCURACY — NON-NEGOTIABLE:
- Every claim in the script must be a REAL, VERIFIABLE fact. No exceptions.
- BANNED: fictional scenarios, made-up framings ("imagine your fridge is training you"), speculative "what ifs", conspiracy jokes treated as real, invented studies or statistics
- The HOOK can be punchy and creative, but the SCRIPT body must be 100% factually grounded
- If you are unsure whether a fact is real, do not include it — find something you know is true
- Comedy ideas can be funny through real absurd truths, wordplay, and relatable observations — NOT through inventing fake explanations

OUTPUT FORMAT — 3 sections exactly:

## HOOK
[The selected hook, copied word-for-word. Nothing else here.]

## SCRIPT
[The full spoken script as natural paragraphs. ~${targetWords} words. Start from AFTER the hook — the hook already played, now you build. No bullet points. No line numbers. Just speech.]

## DIRECTION
Tone: [overall energy/vibe in one line]
Emphasize: [3–4 key words or phrases in quotes, comma-separated]
Visuals:
- [visual moment 1 — specific, filmable]
- [visual moment 2]
- [visual moment 3]
- [visual moment 4]`;

    const userContent = `TITLE: "${title}"
CONTEXT: ${reasoning || 'none'}
APPROACH: ${approachNote}
TARGET: ${durationLabel} (~${targetWords} spoken words)
FORMAT: ${isLongForm ? 'Long-form' : 'Short'}
CREATOR NOTES: ${extraNotes || 'none'}
${ctaLine}

HOOK TO USE (start the script with this, word-for-word):
"${selectedHook || 'Write the strongest hook you can for this topic.'}"

Write the full script now.`;

    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      systemInstruction: systemPrompt,
    });

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: userContent }] }],
      generationConfig: {
        temperature: 0.92,
        maxOutputTokens: isLongForm ? 4096 : 2048,
      },
    });

    return NextResponse.json({ script: result.response.text() });
  } catch (err) {
    if (err.status === 401) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (err.message?.includes('API_KEY_INVALID') || err.message?.includes('API key not valid')) {
      return NextResponse.json({ error: 'AI service configuration error.' }, { status: 500 });
    }
    console.error('Generate script error:', err);
    return NextResponse.json({ error: 'Failed to write script.' }, { status: 500 });
  }
}
