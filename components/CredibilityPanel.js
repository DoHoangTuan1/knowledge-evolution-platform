'use client';

import { useState } from 'react';
import axios from 'axios';

export default function CredibilityPanel({ articleId, versions }) {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');
  const [selectedVersionId, setSelectedVersionId] = useState(
    versions[versions.length - 1]?._id || ''
  );

  const handleCheck = async () => {
    setLoading(true);
    setError('');
    setResults(null);

    try {
      const response = await axios.post(
        `/api/articles/${articleId}/credibility`,
        { versionId: selectedVersionId }
      );
      setResults(response.data.results);
    } catch (err) {
      setError('Failed to run credibility check. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getVerdictStyle = (verdict) => {
    switch (verdict) {
      case 'supported':
        return { icon: '✅', color: 'bg-green-50 border-green-200 text-green-800' };
      case 'unsupported':
        return { icon: '❌', color: 'bg-red-50 border-red-200 text-red-800' };
      default:
        return { icon: '⚠️', color: 'bg-yellow-50 border-yellow-200 text-yellow-800' };
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-4">
        🔎 Credibility Check
      </h2>

      <div className="flex gap-3 mb-6">
        <select
          value={selectedVersionId}
          onChange={(e) => setSelectedVersionId(e.target.value)}
          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {versions.map((v) => (
            <option key={v._id} value={v._id}>
              Version {v.versionNumber} —{' '}
              {new Date(v.createdAt).toLocaleDateString()}
            </option>
          ))}
        </select>
        <button
          onClick={handleCheck}
          disabled={loading}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition disabled:opacity-50"
        >
          {loading ? 'Checking...' : 'Run Check'}
        </button>
      </div>

      {error && (
        <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm mb-4">
          {error}
        </div>
      )}

      {loading && (
       <div className="text-center py-8 text-gray-400">
       <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
       <p className="text-sm">Analyzing claims with Wikipedia + Gemini...</p>
       <p className="text-xs mt-1 text-yellow-600">
        ⚠️ This may take up to 60 seconds due to API rate limits
       </p>
  </div>
      )}

      {results && (
        <div className="space-y-3">
          {results.map((result, index) => {
            const style = getVerdictStyle(result.verdict);
            return (
              <div
                key={index}
                className={`p-4 rounded-lg border ${style.color}`}
              >
                <div className="flex items-start gap-2">
                  <span className="text-lg">{style.icon}</span>
                  <div className="flex-1">
                    <p className="text-sm font-semibold mb-1">
                      "{result.claim}"
                    </p>
                    <p className="text-xs">{result.explanation}</p>
                    {result.source && (
                      <a
                        href={result.source}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs underline mt-1 inline-block opacity-70 hover:opacity-100"
                      >
                        Wikipedia source →
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}