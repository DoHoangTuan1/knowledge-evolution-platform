'use client';

export default function DiffPanel({ selectedVersion, currentContent }) {
  if (!selectedVersion) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-2">
          🔍 Version Comparison
        </h2>
        <p className="text-gray-400 text-sm">
          Click a version on the timeline to compare it with the current version.
        </p>
      </div>
    );
  }

  const getVerdict = (score) => {
    if (score === null || score === undefined) return null;
    if (score >= 0.8) return { label: 'Minor Change', color: 'text-green-600 bg-green-50' };
    if (score >= 0.5) return { label: 'Medium Change', color: 'text-yellow-600 bg-yellow-50' };
    return { label: 'Major Change', color: 'text-red-600 bg-red-50' };
  };

  const verdict = getVerdict(selectedVersion.semanticScore);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-4">
        🔍 Version Comparison
      </h2>

      {/* AI Summary */}
      {selectedVersion.summary && (
        <div className="mb-6 p-4 bg-indigo-50 rounded-lg border border-indigo-100">
          <p className="text-sm font-semibold text-indigo-700 mb-1">
            🤖 AI Change Summary
          </p>
          <p className="text-sm text-indigo-800">
            {selectedVersion.summary}
          </p>
          {verdict && (
            <span className={`inline-block mt-2 text-xs font-semibold px-2 py-1 rounded-full ${verdict.color}`}>
              {verdict.label} — {(selectedVersion.semanticScore * 100).toFixed(1)}% similar
            </span>
          )}
        </div>
      )}

      {/* Side by side */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-sm font-semibold text-gray-500 mb-2">
            Version {selectedVersion.versionNumber}
          </p>
          <div className="p-4 bg-red-50 rounded-lg border border-red-100 text-sm text-gray-700 whitespace-pre-wrap max-h-64 overflow-y-auto">
            {selectedVersion.content}
          </div>
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-500 mb-2">
            Current Version
          </p>
          <div className="p-4 bg-green-50 rounded-lg border border-green-100 text-sm text-gray-700 whitespace-pre-wrap max-h-64 overflow-y-auto">
            {currentContent}
          </div>
        </div>
      </div>
    </div>
  );
}