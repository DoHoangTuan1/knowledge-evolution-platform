import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Article from '@/models/Article';
import Version from '@/models/Version';
import { generateEmbedding } from '@/lib/gemini';

export async function GET() {
  try {
    await connectDB();
    const articles = await Article.find({}).sort({ updatedAt: -1 }).lean();
    return NextResponse.json({ articles });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch articles' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { title, content } = await request.json();
    await connectDB();

    const embedding = await generateEmbedding(content);

    const article = await Article.create({
      title,
      content,
      createdBy: userId,
      currentVersion: 1,
      embedding,
    });

    await Version.create({
      articleId: article._id,
      versionNumber: 1,
      content,
      editedBy: userId,
      summary: 'Initial version',
      embedding,
    });

    return NextResponse.json({ article }, { status: 201 });

  } catch (error) {
    console.error('Create article error:', error);
    return NextResponse.json(
      { error: 'Failed to create article' },
      { status: 500 }
    );
  }
}