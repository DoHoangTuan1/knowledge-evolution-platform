import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Version from '@/models/Version';
import { checkCredibility } from '@/lib/gemini';

export async function POST(request, { params }) {
  try {
    const { id } = await params;

    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { versionId } = await request.json();
    await connectDB();

    const version = await Version.findById(versionId);
    if (!version) {
      return NextResponse.json(
        { error: 'Version not found' },
        { status: 404 }
      );
    }

    const results = await checkCredibility(version.content);

    version.credibilityResult = results;
    await version.save();

    return NextResponse.json({ results });
  } catch (error) {
    console.error('Credibility check error:', error);
    return NextResponse.json(
      { error: 'Failed to run credibility check' },
      { status: 500 }
    );
  }
}