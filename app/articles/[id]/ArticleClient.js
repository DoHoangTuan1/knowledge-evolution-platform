'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import Link from 'next/link';
import { UserButton } from '@clerk/nextjs';
import SemanticTimeline from '@/components/SemanticTimeline';
import SemanticChart from '@/components/SemanticChart';
import DiffPanel from '@/components/DiffPanel';
import CredibilityPanel from '@/components/CredibilityPanel';
import Editor from '@/components/Editor';

export default function ArticleClient({ article, versions, currentUserId }) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [content, setContent] = useState(article.content);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [selectedVersion, setSelectedVersion] = useState(null);
  const [activeTab, setActiveTab] = useState('timeline');
  const [lockTimeLeft, setLockTimeLeft] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const isLocked = article.lockedBy && article.lockedBy !== currentUserId;

  // Lock countdown timer
  useEffect(() => {
    if (!isEditing) {
      setLockTimeLeft(null);
      return;
    }

    const totalSeconds = 15 * 60;
    setLockTimeLeft(totalSeconds);

    const interval = setInterval(() => {
      setLockTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleCancel();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isEditing]);

  const handleDelete = async () => {
  if (!confirm('Are you sure you want to delete this article? This cannot be undone.')) {
    return;
  }

  setDeleting(true);
  try {
    await axios.delete(`/api/articles/${article._id}`);
    router.push('/dashboard');
  } catch (err) {
    setError('Failed to delete article. Please try again.');
    setDeleting(false);
  }
};

  // Format seconds as MM:SS
  const formatTime = (seconds) => {
    if (!seconds) return '';
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleStartEditing = async () => {
    try {
      await axios.patch(`/api/articles/${article._id}/lock`, {
        userId: currentUserId,
        action: 'lock',
      });
      setIsEditing(true);
    } catch (err) {
      setError('Could not lock article for editing. Try again.');
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      await axios.patch(`/api/articles/${article._id}`, {
        content,
        userId: currentUserId,
      });
      setIsEditing(false);
      router.refresh();
    } catch (err) {
      setError('Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = async () => {
    try {
      await axios.patch(`/api/articles/${article._id}/lock`, {
        userId: currentUserId,
        action: 'unlock',
      });
    } catch (err) {}
    setContent(article.content);
    setIsEditing(false);
  };

  const tabs = [
    { id: 'timeline', label: '📈 Timeline' },
    { id: 'chart', label: '📊 Chart' },
    { id: 'diff', label: '🔍 Compare' },
    { id: 'credibility', label: '🔎 Credibility' },
  ];

  // Update tab buttons to show count
{tabs.map((tab) => (
  <button
    key={tab.id}
    onClick={() => setActiveTab(tab.id)}
    className={`flex-1 px-4 py-3 text-sm font-semibold transition flex items-center justify-center gap-2 ${
      activeTab === tab.id
        ? 'bg-indigo-50 text-indigo-600 border-b-2 border-indigo-600'
        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
    }`}
  >
    {tab.label}
    {tab.count !== null && (
      <span className={`text-xs px-1.5 py-0.5 rounded-full ${
        activeTab === tab.id
          ? 'bg-indigo-200 text-indigo-700'
          : 'bg-gray-100 text-gray-500'
      }`}>
        {tab.count}
      </span>
    )}
  </button>
))}

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <Link href="/dashboard" className="flex items-center gap-2">
            <span className="text-2xl">🧠</span>
            <span className="text-indigo-600 font-bold text-xl">
              Knowledge Evolution Platform
            </span>
          </Link>
          <UserButton afterSignOutUrl="/" />
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-6">
        {/* Article Header */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Link
                  href="/dashboard"
                  className="text-sm text-gray-400 hover:text-gray-600"
                >
                  Dashboard
                </Link>
                <span className="text-gray-300">›</span>
                <span className="text-sm text-gray-600">{article.title}</span>
              </div>
              <h1 className="text-3xl font-bold text-gray-900">
                {article.title}
              </h1>
              <div className="flex items-center gap-3 mt-2">
                <span className="bg-indigo-100 text-indigo-600 text-xs font-semibold px-2 py-1 rounded-full">
                  v{article.currentVersion}
                </span>
                <span className="text-gray-400 text-sm">
                  Last updated {new Date(article.updatedAt).toLocaleDateString()}
                </span>
                <span className="text-gray-400 text-sm">
                  {versions.length} version{versions.length !== 1 ? 's' : ''}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              {!isEditing && !isLocked && (
                <button
                  onClick={handleStartEditing}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition"
                >
                  ✏️ Edit Article
                </button>
              )}
              {isLocked && (
                <span className="bg-yellow-100 text-yellow-700 px-4 py-2 rounded-lg text-sm font-semibold">
                  🔒 Locked by another user
                </span>
              )}
              {isEditing && (
                <div className="flex items-center gap-2">
                  {lockTimeLeft !== null && (
                    <span className={`text-xs font-mono px-2 py-1 rounded ${
                      lockTimeLeft < 120
                        ? 'bg-red-100 text-red-600'
                        : 'bg-gray-100 text-gray-500'
                    }`}>
                      🔒 {formatTime(lockTimeLeft)}
                    </span>
                  )}
                  <button
                    onClick={handleCancel}
                    className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-gray-300 transition"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-green-700 transition disabled:opacity-50"
                  >
                    {saving ? 'Saving...' : '💾 Save Version'}
                  </button>
                </div>        
              )}
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="bg-red-100 text-red-600 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-red-200 transition disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : '🗑️ Delete'}
              </button>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* Content Area */}
          {isEditing ? (
            <Editor
              content={content}
              onChange={setContent}
              editable={true}
            />
          ) : (
            <div
              className="prose max-w-none text-gray-700"
              dangerouslySetInnerHTML={{ __html: article.content }}
            />
          )}
        </div>

        {/* AI Analysis Tabs */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {/* Tab Headers */}
          <div className="flex border-b border-gray-200">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 px-4 py-3 text-sm font-semibold transition ${
                  activeTab === tab.id
                    ? 'bg-indigo-50 text-indigo-600 border-b-2 border-indigo-600'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === 'timeline' && (
              <SemanticTimeline
                versions={versions}
                onSelectVersion={(v) => {
                  setSelectedVersion(v);
                  setActiveTab('diff');
                }}
              />
            )}
            {activeTab === 'chart' && (
              <SemanticChart versions={versions} />
            )}
            {activeTab === 'diff' && (
              <DiffPanel
                selectedVersion={selectedVersion}
                currentContent={article.content}
              />
            )}
            {activeTab === 'credibility' && (
              <CredibilityPanel
                articleId={article._id}
                versions={versions}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}