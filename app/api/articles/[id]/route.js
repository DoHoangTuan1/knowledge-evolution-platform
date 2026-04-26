import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Article from '@/models/Article';
import Version from '@/models/Version';
import {
  generateEmbedding,
  cosineSimilarity,
  generateChangeSummary
} from '@/lib/gemini';

export async function PATCH(request, { params }) {
  try {
    const { id } = await params;

    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { content } = await request.json();
    if (!content) {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 });
    }

    await connectDB();

    const article = await Article.findById(id);
    if (!article) {
      return NextResponse.json({ error: 'Article not found' }, { status: 404 });
    }

    const newEmbedding = await generateEmbedding(content);

    let semanticScore = null;
    let summary = `Version ${article.currentVersion + 1}`;

    if (Array.isArray(article.embedding) && article.embedding.length > 0) {
      semanticScore = cosineSimilarity(article.embedding, newEmbedding);
      summary = await generateChangeSummary(article.content, content);
    }

    const newVersionNumber = article.currentVersion + 1;

    await Version.create({
      articleId: article._id,
      versionNumber: newVersionNumber,
      content,
      editedBy: userId,
      summary,
      embedding: newEmbedding,
      semanticScore,
    });

    article.content = content;
    article.currentVersion = newVersionNumber;
    article.embedding = newEmbedding;
    article.lockedBy = null;
    article.lockedAt = null;
    article.updatedAt = new Date();

    await article.save();

    return NextResponse.json({ article, semanticScore, summary });

  } catch (error) {
    console.error('Update article error:', error);
    return NextResponse.json(
      { error: 'Failed to update article' },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;

    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const article = await Article.findById(id);
    if (!article) {
      return NextResponse.json({ error: 'Article not found' }, { status: 404 });
    }

    // Only creator can delete
    if (article.createdBy !== userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Delete article and all its versions
    await Article.findByIdAndDelete(id);
    await Version.deleteMany({ articleId: id });

    return NextResponse.json({ message: 'Article deleted' });

  } catch (error) {
    console.error('Delete article error:', error);
    return NextResponse.json(
      { error: 'Failed to delete article' },
      { status: 500 }
    );
  }
}