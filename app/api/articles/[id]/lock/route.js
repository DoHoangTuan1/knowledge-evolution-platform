import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Article from '@/models/Article';

export async function PATCH(request, { params }) {
  try {
    const { id } = await params;

    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { action } = await request.json();
    await connectDB();

    const article = await Article.findById(id);
    if (!article) {
      return NextResponse.json({ error: 'Article not found' }, { status: 404 });
    }

    if (action === 'lock') {
      // Auto-release expired locks
      if (article.lockedBy && article.isLockExpired()) {
        article.lockedBy = null;
        article.lockedAt = null;
      }

      // Check if still locked by someone else
      if (article.lockedBy && article.lockedBy !== userId) {
        return NextResponse.json(
          { error: 'Article is locked by another user' },
          { status: 423 }
        );
      }

      article.lockedBy = userId;
      article.lockedAt = new Date();

    } else if (action === 'unlock') {
      if (article.lockedBy === userId) {
        article.lockedBy = null;
        article.lockedAt = null;
      }
    }

    await article.save();
    return NextResponse.json({ article });

  } catch (error) {
    console.error('Lock error:', error);
    return NextResponse.json(
      { error: 'Failed to update lock' },
      { status: 500 }
    );
  }
}