import { connectDB } from '@/lib/db';
import { Analysis } from '@/lib/models';
import { requireAuth } from '@/lib/auth';
import { NextResponse } from 'next/server';
import { Groq } from 'groq-sdk';

export async function POST(request) {
  try {
    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY || '' });
    await connectDB();
    const user = requireAuth(request);

    const { accessToken } = await request.json();
    if (!accessToken) return NextResponse.json({ error: 'No access token.' }, { status: 400 });

    const channelRes = await fetch(
      `https://youtube.googleapis.com/youtube/v3/channels?part=snippet,statistics,contentDetails&mine=true`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    const channelData = await channelRes.json();
    if (!channelData.items || channelData.items.length === 0) {
      return NextResponse.json({ error: 'No channel found.' }, { status: 404 });
    }

    const channel = channelData.items[0];
    const stats = channel.statistics || {};
    const uploadsPlaylistId = channel.contentDetails.relatedPlaylists.uploads;

    // Convert strings from YouTube API to actual numbers
    const subCount = Number(stats.subscriberCount) || 0;
    const viewCount = Number(stats.viewCount) || 0;
    const videoCount = Number(stats.videoCount) || 0;

    const videosRes = await fetch(
      `https://youtube.googleapis.com/youtube/v3/playlistItems?part=snippet&playlistId=${uploadsPlaylistId}&maxResults=50`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    const videosData = await videosRes.json();
    const videoItems = videosData.items || [];
    const videoTitles = videoItems.map(v => v.snippet.title).filter(Boolean);
    const recentVideoTitles = videoTitles.join(', ') || 'None';
    const channelDescription = (channel.snippet.description || '').slice(0, 1000);

    // Fetch per-video view counts because channel-level viewCount can be 0 or stale
    let totalViewCount = viewCount;
    const videoIds = videoItems.map(v => v.snippet.resourceId?.videoId).filter(Boolean).join(',');
    if (videoIds) {
      const videoStatsRes = await fetch(
        `https://youtube.googleapis.com/youtube/v3/videos?part=statistics&id=${videoIds}`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      const videoStatsData = await videoStatsRes.json();
      if (videoStatsData.items?.length > 0) {
        const videoViewSum = videoStatsData.items.reduce(
          (sum, v) => sum + Number(v.statistics?.viewCount || 0), 0
        );
        totalViewCount = Math.max(viewCount, videoViewSum);
      }
    }

    // Fetch total watch time from YouTube Analytics API (requires yt-analytics.readonly scope)
    let watchTimeHours = 0;
    try {
      const today = new Date().toISOString().slice(0, 10);
      const analyticsRes = await fetch(
        `https://youtubeanalytics.googleapis.com/v2/reports?ids=channel%3D%3DMINE&startDate=2000-01-01&endDate=${today}&metrics=estimatedMinutesWatched`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      if (analyticsRes.ok) {
        const analyticsData = await analyticsRes.json();
        if (analyticsData.rows?.[0]?.[0]) {
          watchTimeHours = Math.round(Number(analyticsData.rows[0][0]) / 60);
        }
      }
    } catch (err) {
      console.warn('Analytics fetch skipped:', err.message);
    }

    const systemPrompt = `
      You are an elite YouTube strategist. Analyze this YouTube channel with brutal honesty and specific actionable insight.
      CHANNEL TITLE: ${channel.snippet.title}
      HANDLE: ${channel.snippet.customUrl || 'Unknown'}
      CHANNEL DESCRIPTION: ${channelDescription || 'None provided'}
      SUBSCRIBERS: ${subCount}
      TOTAL VIEWS: ~${totalViewCount}
      WATCH TIME HOURS (lifetime): ~${watchTimeHours}
      TOTAL VIDEOS: ${videoCount}
      RECENT VIDEO TITLES: [${recentVideoTitles}]

      Return ONLY valid JSON:
      1. "verdict": A detailed, 3-4 paragraph analysis (250-450 words total).
         PARAGRAPH 1: Open with the exact numbers (${subCount} subscribers, ~${totalViewCount} views, ${videoCount} videos). State honestly what stage this channel is at and the single most critical problem holding it back.
         PARAGRAPH 2: What IS working — look at the recent video titles [${recentVideoTitles}] and identify which formats, topics, or title structures are stronger. Name specific titles. Be specific.
         PARAGRAPH 3: What is NOT working — identify specific patterns in titles, hooks, or format that underperform. Be direct about what to stop doing. Name specific examples from the recent titles.
         PARAGRAPH 4: Three concrete next steps for the next 30 days, numbered. Close with one motivating but honest line about the real growth ceiling here if the creator executes well.
         Tone: firm, honest, energizing — like a coach who believes in the creator but won't sugarcoat problems. Never be vague. Every sentence should be specific.
      2. "shorts": Array of 4 new ideas { "title": "string", "reasoning": "string" }.
      3. "longForm": Array of 4 new ideas { "title": "string", "reasoning": "string" }.
      4. "extractedStats": { "subscribers": ${subCount}, "views": ${totalViewCount}, "watchTimeHours": ${watchTimeHours}, "videos": ${videoCount} }
    `;

    const chatCompletion = await groq.chat.completions.create({
      messages: [{ role: 'user', content: systemPrompt }],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.7,
      response_format: { type: 'json_object' },
    });

    let resultData;
    try {
      resultData = JSON.parse(chatCompletion.choices[0].message.content);
    } catch (parseErr) {
      console.error('JSON parse error in /analyze-oauth:', parseErr.message);
      return NextResponse.json({ error: 'AI returned malformed response. Try again.' }, { status: 500 });
    }
    resultData.extractedStats = {
      subscribers: subCount,
      views: totalViewCount,
      watchTimeHours: watchTimeHours || Number(resultData.extractedStats?.watchTimeHours) || 0,
      videos: videoCount,
    };
    resultData.channelMeta = {
      title: channel.snippet.title || '',
      description: channelDescription,
      videoTitles,
    };

    const newAnalysis = new Analysis({ userId: user.id, ...resultData });
    await newAnalysis.save();

    return NextResponse.json(resultData);
  } catch (err) {
    if (err.status === 401) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    console.error('/analyze-oauth error:', err);
    return NextResponse.json({ error: 'Failed to analyze channel data.' }, { status: 500 });
  }
}
