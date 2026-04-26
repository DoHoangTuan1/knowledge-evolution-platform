import { auth, currentUser } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';

export async function POST() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const clerkUser = await currentUser();
    await connectDB();

    const existingUser = await User.findOne({ clerkId: userId });

    if (existingUser) {
      return NextResponse.json({ user: existingUser });
    }

    const newUser = await User.create({
      clerkId: userId,
      email: clerkUser.emailAddresses[0].emailAddress,
      username: clerkUser.username || 
                clerkUser.firstName + ' ' + clerkUser.lastName,
      imageUrl: clerkUser.imageUrl,
    });

    return NextResponse.json({ user: newUser }, { status: 201 });

  } catch (error) {
    console.error('User sync error:', error);
    return NextResponse.json(
      { error: 'Internal server error' }, 
      { status: 500 }
    );
  }
}