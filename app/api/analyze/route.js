import { connectDB } from '@/lib/db';
import { Analysis } from '@/lib/models';
import { requireAuth } from '@/lib/auth';
import { NextResponse } from 'next/server';
import { Groq } from 'groq-sdk';

const getGroq = () => new Groq({ apiKey: process.env.GROQ_API_KEY || '' });

const normalizeStats = (stats = {}) => ({
  subscribers: Number(stats.subscribers) || 0,
  views: Number(stats.views) || 0,
  watchTimeHours: Number(stats.watchTimeHours) || 0,
  videos: Number(stats.videos) || 0,
});

export async function POST(request) {
  try {
    await connectDB();
    const user = requireAuth(request);

    const formData = await request.formData();
    const files = formData.getAll('screenshots');

    if (!files || files.length === 0) {
      return NextResponse.json({ error: 'No screenshots.' }, { status: 400 });
    }

    const imageContents = await Promise.all(
      files.map(async (file) => {
        const buffer = Buffer.from(await file.arrayBuffer());
        const base64 = buffer.toString('base64');
        return {
          type: 'image_url',
          image_url: { url: `data:${file.type};base64,${base64}` },
        };
      })
    );

    const systemPrompt = `
      You are an elite YouTube strategist. Analyze the provided YouTube screenshots (could be YouTube Studio or a regular YouTube Channel page).
      Look for:
      - Subscriber count (e.g., "35 subscribers")
      - View counts (e.g., "1.4K views")
      - Video count (e.g., "21 videos")
      - Any other visible performance metrics.

      Return ONLY a valid JSON object:
      1. "verdict": Brutal reality check (1 paragraph). Use the actual numbers you see in the screenshot. If you see 35 subscribers, do NOT say "zero subscribers".
      2. "shorts": Array of 4 new ideas { "title": "string", "reasoning": "string" }.
      3. "longForm": Array of 4 new ideas { "title": "string", "reasoning": "string" }.
      4. "extractedStats": { "subscribers": number, "views": number, "watchTimeHours": number, "videos": number }.

      Note: If a metric is not visible, estimate it or put 0, but prioritize accuracy for visible numbers.
    `;

    const groq = getGroq();
    const chatCompletion = await groq.chat.completions.create({
      messages: [{ role: 'user', content: [{ type: 'text', text: systemPrompt }, ...imageContents] }],
      model: 'meta-llama/llama-4-scout-17b-16e-instruct',
      temperature: 0.7,
      response_format: { type: 'json_object' },
    });

    let resultData;
    try {
      resultData = JSON.parse(chatCompletion.choices[0].message.content);
    } catch (parseErr) {
      console.error('JSON parse error in /analyze:', parseErr.message);
      return NextResponse.json({ error: 'AI returned malformed response. Try again.' }, { status: 500 });
    }
    resultData.extractedStats = normalizeStats(resultData.extractedStats);

    const newAnalysis = new Analysis({ userId: user.id, ...resultData });
    await newAnalysis.save();

    return NextResponse.json(resultData);
  } catch (err) {
    if (err.status === 401) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    console.error('/analyze error:', err);
    return NextResponse.json({ error: 'Failed to analyze.' }, { status: 500 });
  }
}
