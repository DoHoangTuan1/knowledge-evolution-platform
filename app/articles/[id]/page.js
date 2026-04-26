import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import connectDB from '@/lib/mongodb';
import Article from '@/models/Article';
import Version from '@/models/Version';
import ArticleClient from './ArticleClient';

async function getArticleData(id) {
  try {
    await connectDB();
    const article = await Article.findById(id).lean();
    if (!article) return null;

    const versions = await Version.find({ articleId: id })
      .sort({ versionNumber: 1 })
      .lean();

    return {
      article: JSON.parse(JSON.stringify(article)),
      versions: JSON.parse(JSON.stringify(versions)),
    };
  } catch (error) {
    console.error('getArticleData error:', error);
    return null;
  }
}

export default async function ArticlePage({ params }) {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');

  const { id } = await params;  

  const data = await getArticleData(id);
  if (!data) redirect('/dashboard');

  return (
    <ArticleClient
      article={data.article}
      versions={data.versions}
      currentUserId={userId}
    />
  );
}