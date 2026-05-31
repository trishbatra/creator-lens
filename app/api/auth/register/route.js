import { connectDB } from '@/lib/db';
import { User } from '@/lib/models';
import { signToken } from '@/lib/auth';
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';

export async function POST(request) {
  try {
    await connectDB();
    const { name, email, password } = await request.json();

    let user = await User.findOne({ email });
    if (user) return NextResponse.json({ error: 'User already exists' }, { status: 400 });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    user = new User({ name, email, password: hashedPassword });
    await user.save();

    const token = signToken({ id: user._id });
    return NextResponse.json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    console.error('Register error:', err);
    return NextResponse.json({ error: 'Server error during registration' }, { status: 500 });
  }
}
