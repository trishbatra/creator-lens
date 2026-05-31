import { connectDB } from '@/lib/db';
import { Analysis } from '@/lib/models';
import { requireAuth } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function GET(request) {
  try {
    await connectDB();
    const user = requireAuth(request);
    const history = await Analysis.find({ userId: user.id }).sort({ date: -1 });
    return NextResponse.json(history.map(item => item.toObject ? item.toObject() : item));
  } catch (err) {
    if (err.status === 401) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    console.error('History error:', err);
    return NextResponse.json({ error: 'Failed to fetch history' }, { status: 500 });
  }
}
