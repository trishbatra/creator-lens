import { requireAuth } from '@/lib/auth';
import { NextResponse } from 'next/server';
import { Groq } from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY || '' });

export async function POST(request) {
  try {
    const user = requireAuth(request);

    const { existingShorts = [], existingLongForm = [], verdict = '', stats = {}, channelMeta = {} } = await request.json();

    const titleList = Array.isArray(channelMeta.videoTitles)
      ? channelMeta.videoTitles.filter(Boolean).slice(0, 40)
      : [];

    const avoidBlock = [
      ...existingShorts.map((t, i) => `  Short ${i + 1}: "${t}"`),
      ...existingLongForm.map((t, i) => `  Long ${i + 1}: "${t}"`),
    ].join('\n');

    const statsBlock = `Subscribers: ${stats.subscribers || '?'}, Views: ${stats.views || '?'}, Videos: ${stats.videos || '?'}, Watch hours: ${stats.watchTimeHours || '?'}`;

    const systemPrompt = `You are a YouTube content strategist. Generate fresh content ideas for a creator based on their channel context.

CHANNEL CONTEXT:
${statsBlock}
${channelMeta.title ? `CHANNEL NAME: ${channelMeta.title}` : ''}
${channelMeta.description ? `CHANNEL DESCRIPTION: "${String(channelMeta.description).slice(0, 600)}"` : ''}
${titleList.length > 0 ? `THE CHANNEL'S ACTUAL UPLOADED VIDEOS (this IS what the channel makes — new ideas must fit this niche):\n${titleList.map(t => `  • ${t}`).join('\n')}` : ''}
${verdict ? `CHANNEL VERDICT: ${verdict.slice(0, 400)}` : ''}

IDEAS ALREADY ON SCREEN (do NOT repeat or closely resemble these):
${avoidBlock || '  none yet'}

Generate 4 new Shorts ideas and 4 new Long-form ideas that are genuinely different from the ones above — different angles, formats, hooks, and topics.

Return ONLY valid JSON:
{
  "shorts": [{"title": "string", "reasoning": "string"}, ...],
  "longForm": [{"title": "string", "reasoning": "string"}, ...]
}

Each title should be punchy and scroll-stopping. Each reasoning should explain why this specific idea fits the channel's current stage and audience.`;

    const chatCompletion = await groq.chat.completions.create({
      messages: [{ role: 'user', content: systemPrompt }],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.9,
      response_format: { type: 'json_object' },
    });

    const data = JSON.parse(chatCompletion.choices[0].message.content);
    return NextResponse.json({ shorts: data.shorts || [], longForm: data.longForm || [] });
  } catch (err) {
    if (err.status === 401) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    console.error('Refresh ideas error:', err);
    return NextResponse.json({ error: 'Failed to refresh ideas.' }, { status: 500 });
  }
}
