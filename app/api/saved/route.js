import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { SavedItem } from '@/lib/models';

export async function GET(request) {
  try {
    const user = requireAuth(request);
    await connectDB();
    const items = await SavedItem.find({ userId: user.id }).sort({ createdAt: -1 }).lean();
    return NextResponse.json(items);
  } catch (err) {
    if (err.status === 401) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    console.error('Saved GET error:', err);
    return NextResponse.json({ error: 'Failed to load saved items.' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = requireAuth(request);
    const { kind, title, content = '', vibe = '', ideaType = '', language = '' } = await request.json();
    if (!['idea', 'script'].includes(kind) || !title?.trim()) {
      return NextResponse.json({ error: 'Invalid item.' }, { status: 400 });
    }
    await connectDB();
    // Saving the same idea twice should be a no-op, not a duplicate
    const existing = await SavedItem.findOne({ userId: user.id, kind, title });
    if (existing) return NextResponse.json(existing);
    const item = await SavedItem.create({ userId: user.id, kind, title, content, vibe, ideaType, language });
    return NextResponse.json(item);
  } catch (err) {
    if (err.status === 401) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    console.error('Saved POST error:', err);
    return NextResponse.json({ error: 'Failed to save.' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const user = requireAuth(request);
    const id = new URL(request.url).searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Missing id.' }, { status: 400 });
    await connectDB();
    await SavedItem.deleteOne({ _id: id, userId: user.id });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err.status === 401) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    console.error('Saved DELETE error:', err);
    return NextResponse.json({ error: 'Failed to delete.' }, { status: 500 });
  }
}
