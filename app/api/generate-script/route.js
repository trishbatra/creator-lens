import { requireAuth } from '@/lib/auth';
import { NextResponse } from 'next/server';
import { Groq } from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY || '' });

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
    } = await request.json();

    const isLongForm = type === 'long' || targetSeconds > 120;
    const durationLabel =
      targetSeconds < 60
        ? `${targetSeconds}s`
        : `${Math.floor(targetSeconds / 60)}:${String(targetSeconds % 60).padStart(2, '0')}`;
    const targetWords = Math.round((targetSeconds / 60) * 150);

    const langStyle =
      language === 'Hinglish'
        ? `Language: Casual Hinglish — the way actual Gen Z Indians talk. Real examples: "yaar sun", "matlab kya scene hai", "bhai seriously dekh", "ekdum insane hai ye". Mix Hindi+English naturally mid-sentence. BANNED WORDS (never use): aapko, aabhar, dhanyavad, mahatvapoorn, athava, itihass (use "history" instead), anything that sounds like a textbook or government notice.`
        : language === 'Hindi'
        ? `Language: Simple street Hindi — Delhi not Doordarshan. Short sentences. Real words like: yaar, bhai, dekho, arre, matlab, bas, waise. BANNED: formal/Sanskrit words, anything from a school textbook.`
        : `Language: Conversational English — like a smart friend explaining something insane at lunch. Short punchy sentences. No Wikipedia narration.`;

    const approachStyle =
      {
        'straight-up':
          'Open with the main fact IMMEDIATELY in line 1. No warm-up, no "have you ever wondered". Viewer gets the most shocking fact in the first breath.',
        'build-curiosity':
          'Do NOT reveal the main thing in line 1. Open with an effect (not the cause), or a strange detail that makes no sense until you explain it. Make them need to watch to understand.',
        educate:
          'Open by stating what the viewer will know by the end. Then build it — context, mechanism, the surprising part. Viewer should feel genuinely smarter.',
        'humor-first':
          'Open with the absurd, ironic, or embarrassing angle. Earn the laugh or smirk in line 1. Then deliver the real insight on top.',
      }[approach] || 'Open with the main fact immediately.';

    const singleFocusRule = !isLongForm
      ? `SINGLE FOCUS (no exceptions): ONE event, ONE fact, ONE moment. You are FORBIDDEN from listing multiple things. "X happened AND Y happened AND Z happened" = FAILED script. Pick the single most interesting angle and go deep on it.`
      : '';

    const systemPrompt = `You are a professional YouTube script writer AND video director.
Your output is a COMPLETE PRODUCTION SCRIPT — not just the spoken words, but HOW to say them and WHAT to show on screen.

TITLE: "${title}"
FORMAT: ${isLongForm ? `Long-form ${durationLabel}` : `Short ${durationLabel}`} (~${targetWords} spoken words)
APPROACH: ${approachStyle}
${langStyle}
${singleFocusRule}

CONTENT RULES:
- Use REAL facts: exact dates, real names, actual numbers — no vague summaries
- Every line must do one of three things: teach, shock, or make them feel something
- BANNED phrases: "subscribe for more", "aage bataunga", "next video mein", any line that delays the content

OUTPUT FORMAT (follow this exactly):

## HOOK OPTIONS
Write 3 different ways to open this video. Each hook is a standalone opening line (or 2 lines max). After each hook write:
> Delivery: [exact speaking notes — how fast, which word to stress, pause before/after what]
> Visual: [exactly what appears on screen — text, footage, photo, animation]

Then write "---" as a separator.

## SCRIPT
Write the full script as a sequence of beats. Each beat = one spoken line or short paragraph, immediately followed by:
> Delivery: [speaking notes — tone, pace, emphasis, body language if relevant]
> Visual: [what's on screen — B-roll, text overlay, graphic, cut suggestion]

Keep beats short — one idea per beat. The script should feel like a STORYBOARD.

## PAYOFF
One final revelation line that reframes everything — the "wait, what?" moment.
> Delivery: [slow down here, let it land]
> Visual: [...]

## CTA
One casual closing line. Last thing spoken.
> Delivery: [...]
> Visual: [channel subscribe animation or end card]

QUALITY CHECK: If a Delivery note says "speak naturally" it is REJECTED — every note must be specific. If a Visual note says "show related image" it is REJECTED — every visual must name the specific thing to show.`;

    const userContent = `TITLE: ${title}
CONTENT CONTEXT: ${reasoning || 'see title'}
APPROACH: ${approach}
CTA STYLE: ${cta}
LANGUAGE: ${language}
TARGET: ${durationLabel} (~${targetWords} spoken words)
CREATOR NOTES: ${extraNotes || 'none provided'}

Write the complete production script now.`;

    const chatCompletion = await groq.chat.completions.create({
      messages: [{ role: 'user', content: `${systemPrompt}\n\n${userContent}` }],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.85,
      max_tokens: isLongForm ? 4096 : 2048,
    });

    return NextResponse.json({ script: chatCompletion.choices[0].message.content });
  } catch (err) {
    if (err.status === 401) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    console.error('Generate script error:', err);
    return NextResponse.json({ error: 'Failed to write script.' }, { status: 500 });
  }
}
