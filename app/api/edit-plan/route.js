import { requireAuth } from '@/lib/auth';
import { NextResponse } from 'next/server';
import { Groq } from 'groq-sdk';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY || '' });

const cleanJsonContent = (content = '') => {
  const trimmed = content.trim();
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) return trimmed;
  const match = trimmed.match(/\{[\s\S]*\}/);
  return match ? match[0] : trimmed;
};

const parseModelJson = (content) => JSON.parse(cleanJsonContent(content));

const assetSearchUrl = (source, query) => {
  const encoded = encodeURIComponent(query);
  const urls = {
    youtubeAudio: `https://studio.youtube.com/channel/UC/music?search=${encoded}`,
    pexels: `https://www.pexels.com/search/videos/${encoded}/`,
    pixabay: `https://pixabay.com/videos/search/${encoded}/`,
    pixabayAudio: `https://pixabay.com/sound-effects/search/${encoded}/`,
    giphy: `https://giphy.com/search/${encoded}`,
    youtubeGreenScreen: `https://www.youtube.com/results?search_query=${encoded}+green+screen`,
  };
  return urls[source];
};

const createFallbackEditPlan = ({ script, footageNotes, videoType, style, language }) => {
  const lines = script
    .split(/\n+/)
    .map(line => line.trim())
    .filter(Boolean)
    .slice(0, 8);
  const beats = lines.length ? lines : [script.slice(0, 180)];

  return {
    summary: `A practical ${style} edit plan for a ${videoType} video. Use the user's available footage first, then fill gaps with free-source searches.`,
    timeline: beats.map((beat, index) => {
      const start = index * 4;
      const end = start + 4;
      return {
        scriptBeat: beat,
        timestampHint: `0:${String(start).padStart(2, '0')}-0:${String(end).padStart(2, '0')}`,
        visualSuggestion: footageNotes
          ? `Use your raw footage here, then cut to a supporting B-roll shot related to: ${beat}`
          : `Show B-roll or a fast visual metaphor for: ${beat}`,
        sfxSuggestion:
          index % 2 === 0
            ? 'Short whoosh or pop transition'
            : 'Light impact hit on the key word',
        memeSuggestion:
          style.toLowerCase().includes('meme') || style.toLowerCase().includes('funny')
            ? 'Use a quick reaction GIF/meme beat after the punchline.'
            : 'Skip meme unless the line needs comic relief.',
        assetSearchQueries: {
          sfx: [`${beat} whoosh sound effect`, `${beat} pop sound effect`],
          stockVideo: [`${beat} stock video`, `${beat} b roll`],
          greenScreen: [`${beat} green screen meme`],
          gif: [`${beat} reaction gif`, `${beat} meme gif`],
        },
        editInstruction:
          'Keep this beat under 4 seconds, punch in on the important word, and add a large caption for retention.',
        captionText: beat.length > 70 ? `${beat.slice(0, 67)}...` : beat,
      };
    }),
    assetSources: [
      {
        type: 'sfx',
        name: 'YouTube Audio Library sound effects',
        url: assetSearchUrl('youtubeAudio', 'whoosh pop transition'),
        licenseNote:
          'Free inside YouTube Studio, but verify attribution/licensing in the library before publishing.',
      },
      {
        type: 'stock_video',
        name: 'Pexels stock video search',
        url: assetSearchUrl('pexels', `${style} ${videoType} b roll`),
        licenseNote:
          'Pexels assets are generally free to use, but verify the asset page before publishing.',
      },
      {
        type: 'stock_video',
        name: 'Pixabay video search',
        url: assetSearchUrl('pixabay', `${style} ${videoType} b roll`),
        licenseNote:
          'Pixabay assets are generally free to use, but verify the asset page before publishing.',
      },
      {
        type: 'gif',
        name: 'GIPHY reaction search',
        url: assetSearchUrl('giphy', `${style} reaction`),
        licenseNote:
          'Use as a discovery/search source. Check rights and platform policy before commercial use.',
      },
      {
        type: 'green_screen',
        name: 'Green-screen meme search',
        url: assetSearchUrl('youtubeGreenScreen', `${style} reaction`),
        licenseNote:
          'Green-screen meme clips are not automatically copyright-safe. Verify source and usage rights.',
      },
    ],
    checklist: [
      'Mark the strongest hook line and add a punch-in zoom.',
      'Add one SFX per visual change, not on every word.',
      'Use captions with 3-6 words per line.',
      'Prefer your raw footage first, then free stock only where it adds clarity.',
      `Keep the edit language/tone natural for ${language}.`,
    ],
  };
};

const normalizeEditPlan = (plan, input) => {
  const fallback = createFallbackEditPlan(input);
  const normalizedTimeline =
    Array.isArray(plan.timeline) && plan.timeline.length ? plan.timeline : fallback.timeline;
  const normalizedSources =
    Array.isArray(plan.assetSources) && plan.assetSources.length
      ? plan.assetSources
      : fallback.assetSources;
  const normalizeAssetType = (type = 'stock_video') =>
    ({
      stockVideo: 'stock_video',
      stock: 'stock_video',
      stock_video: 'stock_video',
      sfx: 'sfx',
      gif: 'gif',
      greenScreen: 'green_screen',
      green_screen: 'green_screen',
      music: 'music',
    }[type] || 'stock_video');

  return {
    summary: plan.summary || fallback.summary,
    timeline: normalizedTimeline.slice(0, 10).map((item, index) => ({
      scriptBeat:
        item.scriptBeat || fallback.timeline[index % fallback.timeline.length].scriptBeat,
      timestampHint:
        item.timestampHint || fallback.timeline[index % fallback.timeline.length].timestampHint,
      visualSuggestion:
        item.visualSuggestion ||
        'Use raw footage first, then add related B-roll for clarity.',
      sfxSuggestion:
        item.sfxSuggestion ||
        'Use a subtle whoosh, pop, or impact hit only when the edit changes.',
      memeSuggestion:
        item.memeSuggestion ||
        'Add a meme only if it supports the joke or emotion of this beat.',
      assetSearchQueries: {
        sfx: Array.isArray(item.assetSearchQueries?.sfx)
          ? item.assetSearchQueries.sfx
          : fallback.timeline[index % fallback.timeline.length].assetSearchQueries.sfx,
        stockVideo: Array.isArray(item.assetSearchQueries?.stockVideo)
          ? item.assetSearchQueries.stockVideo
          : fallback.timeline[index % fallback.timeline.length].assetSearchQueries.stockVideo,
        greenScreen: Array.isArray(item.assetSearchQueries?.greenScreen)
          ? item.assetSearchQueries.greenScreen
          : fallback.timeline[index % fallback.timeline.length].assetSearchQueries.greenScreen,
        gif: Array.isArray(item.assetSearchQueries?.gif)
          ? item.assetSearchQueries.gif
          : fallback.timeline[index % fallback.timeline.length].assetSearchQueries.gif,
      },
      editInstruction:
        item.editInstruction ||
        'Cut fast, caption clearly, and keep the visual change tied to the spoken line.',
      captionText:
        item.captionText ||
        item.scriptBeat ||
        fallback.timeline[index % fallback.timeline.length].captionText,
    })),
    assetSources: normalizedSources.map(source => ({
      type: normalizeAssetType(source.type),
      name: source.name || 'Free asset search',
      url: source.url || assetSearchUrl('pexels', input.style),
      licenseNote:
        source.licenseNote ||
        'Verify licensing and attribution on the source page before publishing.',
    })),
    checklist:
      Array.isArray(plan.checklist) && plan.checklist.length
        ? plan.checklist
        : fallback.checklist,
  };
};

const extractScriptFromFile = async (file) => {
  if (!file) return '';
  const buffer = Buffer.from(await file.arrayBuffer());
  const isPdf =
    file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
  if (!isPdf) return buffer.toString('utf8');
  try {
    const result = await pdfParse(buffer);
    return result.text || '';
  } catch (err) {
    console.error('PDF parse error:', err.message);
    return '';
  }
};

const generateEditPlanWithXai = async (messages) => {
  if (!process.env.XAI_API_KEY) return null;

  const response = await fetch('https://api.x.ai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.XAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: process.env.XAI_MODEL || 'grok-3-mini',
      messages,
      temperature: 0.65,
      response_format: { type: 'json_object' },
    }),
  });

  if (!response.ok) {
    throw new Error(`xAI edit plan failed: ${response.status}`);
  }

  const data = await response.json();
  return parseModelJson(data.choices?.[0]?.message?.content || '{}');
};

const generateEditPlanWithGroq = async (messages) => {
  const chatCompletion = await groq.chat.completions.create({
    messages,
    model: 'llama-3.3-70b-versatile',
    temperature: 0.65,
    response_format: { type: 'json_object' },
  });
  return parseModelJson(chatCompletion.choices[0].message.content);
};

export async function POST(request) {
  try {
    const user = requireAuth(request);

    const formData = await request.formData();
    const scriptFileEntry = formData.get('scriptFile');
    const fileScript = await extractScriptFromFile(
      scriptFileEntry instanceof File ? scriptFileEntry : null
    );
    const script = `${formData.get('script') || ''}\n${fileScript || ''}`.trim();
    const footageNotes = (formData.get('footageNotes') || '').trim();
    const videoType = formData.get('videoType') || 'Shorts';
    const style = formData.get('style') || 'Fast meme edit';
    const language = formData.get('language') || 'Hinglish';

    if (script.length < 20) {
      return NextResponse.json(
        { error: 'Paste a script or upload a .txt/.pdf script with at least 20 characters.' },
        { status: 400 }
      );
    }

    const safeScript = script.slice(0, 12000);
    const input = { script: safeScript, footageNotes, videoType, style, language };

    const systemPrompt = `
      You are an expert short-form video editor and creator resource researcher.
      Build a practical edit plan for a creator who already has a script and may have raw footage.

      Return ONLY valid JSON with:
      {
        "summary": "string",
        "timeline": [
          {
            "scriptBeat": "string",
            "timestampHint": "0:03-0:06",
            "visualSuggestion": "string",
            "sfxSuggestion": "string",
            "memeSuggestion": "string",
            "assetSearchQueries": {
              "sfx": ["string"],
              "stockVideo": ["string"],
              "greenScreen": ["string"],
              "gif": ["string"]
            },
            "editInstruction": "string",
            "captionText": "string"
          }
        ],
        "assetSources": [
          {
            "type": "sfx|stock_video|gif|green_screen|music",
            "name": "string",
            "url": "string",
            "licenseNote": "string"
          }
        ],
        "checklist": ["string"]
      }

      Rules:
      - Split the script into 5-10 useful editing beats.
      - Be specific: tell what to show while each line is spoken.
      - Prefer using raw footage first when footage notes mention it.
      - Recommend free-source searches from YouTube Audio Library, Pexels, Pixabay, GIPHY, and green-screen search links.
      - Do NOT claim an asset is copyright-safe unless it comes from a known free/royalty-free source and still tell the user to verify the source page.
      - For green-screen memes, always warn that rights must be verified.
      - Keep advice practical for ${videoType}, style ${style}, language/tone ${language}.
    `;

    const userPrompt = `
      SCRIPT:
      ${safeScript}

      RAW FOOTAGE NOTES:
      ${footageNotes || 'No footage notes provided.'}

      VIDEO TYPE: ${videoType}
      STYLE: ${style}
      LANGUAGE/TONE: ${language}

      Make the plan editor-friendly and resource-focused.
    `;

    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ];

    let rawPlan;
    try {
      rawPlan = await generateEditPlanWithXai(messages);
    } catch (error) {
      console.warn('XAI edit plan failed, falling back to Groq:', error.message);
    }

    if (!rawPlan) {
      try {
        rawPlan = await generateEditPlanWithGroq(messages);
      } catch (groqErr) {
        console.error('Groq edit plan also failed:', groqErr.message);
        throw groqErr;
      }
    }

    const plan = normalizeEditPlan(rawPlan, input);
    return NextResponse.json(plan);
  } catch (err) {
    if (err.status === 401) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    console.error('Edit plan error:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to generate edit plan.' },
      { status: 500 }
    );
  }
}
