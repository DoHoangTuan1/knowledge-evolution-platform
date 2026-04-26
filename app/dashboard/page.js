import { auth, currentUser } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { UserButton } from '@clerk/nextjs';
import Link from 'next/link';
import connectDB from '@/lib/mongodb';
import Article from '@/models/Article';
import User from '@/models/User';
import SearchBar from '@/components/SearchBar';

async function syncUser(userId) {
  try {
    const clerkUser = await currentUser();
    await connectDB();
    await User.findOneAndUpdate(
      { clerkId: userId },
      {
        clerkId: userId,
        email: clerkUser.emailAddresses[0].emailAddress,
        username: clerkUser.firstName
          ? `${clerkUser.firstName} ${clerkUser.lastName || ''}`.trim()
          : clerkUser.emailAddresses[0].emailAddress,
        imageUrl: clerkUser.imageUrl,
      },
      { upsert: true, new: true }
    );
  } catch (error) {
    console.error('User sync error:', error);
  }
}

async function getArticles(search = '') {
  await connectDB();
  const query = search
    ? { title: { $regex: search, $options: 'i' } }
    : {};
  const articles = await Article.find(query)
    .sort({ updatedAt: -1 })
    .lean();
  return JSON.parse(JSON.stringify(articles));
}

export default async function DashboardPage({ searchParams }) {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');

  const { search } = await searchParams;

  await syncUser(userId);

  const articles = await getArticles(search || '');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🧠</span>
            <h1 className="text-xl font-bold text-indigo-600">
              Knowledge Evolution Platform
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/articles/new"
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition"
            >
              + New Article
            </Link>
            <UserButton afterSignOutUrl="/" />
          </div>
        </div>
      </nav>

      {/* Hero Stats */}
      <div className="bg-indigo-600 text-white px-6 py-8">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold mb-1">Your Knowledge Base</h2>
          <p className="text-indigo-200 text-sm mb-6">
            Track how your articles evolve with AI-powered analysis
          </p>
          <div className="grid grid-cols-3 gap-4 max-w-sm">
            <div className="bg-indigo-500 rounded-lg p-3 text-center">
              <p className="text-2xl font-bold">{articles.length}</p>
              <p className="text-xs text-indigo-200">Articles</p>
            </div>
            <div className="bg-indigo-500 rounded-lg p-3 text-center">
              <p className="text-2xl font-bold">
                {articles.reduce((sum, a) => sum + a.currentVersion, 0)}
              </p>
              <p className="text-xs text-indigo-200">Versions</p>
            </div>
            <div className="bg-indigo-500 rounded-lg p-3 text-center">
              <p className="text-2xl font-bold">
                {articles.filter((a) => a.lockedBy).length}
              </p>
              <p className="text-xs text-indigo-200">Active</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* Search Bar */}
        <div className="mb-6 max-w-md">
          <SearchBar initialSearch={search || ''} />
        </div>

        {articles.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
            <p className="text-4xl mb-4">
              {search ? '🔍' : '📝'}
            </p>
            <p className="text-gray-500 text-lg mb-2">
              {search ? `No articles found for "${search}"` : 'No articles yet'}
            </p>
            <p className="text-gray-400 text-sm mb-6">
              {search
                ? 'Try a different search term'
                : 'Create your first article to start tracking knowledge evolution'}
            </p>
            {!search && (
              <Link
                href="/articles/new"
                className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-indigo-700 transition"
              >
                Create First Article
              </Link>
            )}
          </div>
        ) : (
          <>
            <p className="text-sm text-gray-400 mb-4">
              {articles.length} article{articles.length !== 1 ? 's' : ''}
              {search ? ` matching "${search}"` : ''}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {articles.map((article) => (
                <Link
                  key={article._id.toString()}
                  href={`/articles/${article._id.toString()}`}
                  className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition group"
                >
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="font-semibold text-gray-900 text-lg group-hover:text-indigo-600 transition line-clamp-1 flex-1">
                      {article.title}
                    </h3>
                  </div>

                  <p className="text-gray-500 text-sm line-clamp-2 mb-4">
                    {article.content.replace(/<[^>]*>/g, '').slice(0, 120)}...
                  </p>

                  <div className="flex justify-between items-center text-xs text-gray-400 pt-3 border-t border-gray-100">
                    <span className="bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full font-semibold">
                      v{article.currentVersion}
                    </span>
                    <span>
                      {new Date(article.updatedAt).toLocaleDateString()}
                    </span>
                  </div>

                  {article.lockedBy && (
                    <div className="mt-3 text-xs bg-yellow-50 text-yellow-600 px-2 py-1 rounded-md text-center">
                      🔒 Currently being edited
                    </div>
                  )}
                </Link>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}