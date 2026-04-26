'use client';

import { useState } from 'react';

export default function SemanticTimeline({ versions, onSelectVersion }) {
  const [selectedId, setSelectedId] = useState(null);

  const getColor = (score) => {
    if (score === null || score === undefined) return 'bg-gray-400';
    if (score >= 0.8) return 'bg-green-500';
    if (score >= 0.5) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getLabel = (score) => {
    if (score === null || score === undefined) return 'Initial';
    if (score >= 0.8) return 'Minor change';
    if (score >= 0.5) return 'Medium change';
    return 'Major change';
  };

  const handleSelect = (version) => {
    setSelectedId(version._id);
    onSelectVersion(version);
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-6">
        📈 Knowledge Evolution Timeline
      </h2>

      {/* Timeline */}
      <div className="relative">
        {/* Horizontal line */}
        <div className="absolute top-5 left-0 right-0 h-0.5 bg-gray-200" />

        {/* Version nodes */}
        <div className="relative flex justify-between items-start">
          {versions.map((version, index) => (
            <div
              key={version._id}
              className="flex flex-col items-center cursor-pointer group"
              style={{ width: `${100 / versions.length}%` }}
              onClick={() => handleSelect(version)}
            >
              {/* Node */}
              <div
                className={`w-10 h-10 rounded-full border-4 border-white shadow-md z-10 flex items-center justify-center text-white text-xs font-bold transition-transform group-hover:scale-110 ${getColor(version.semanticScore)} ${
                  selectedId === version._id ? 'ring-4 ring-indigo-400' : ''
                }`}
              >
                {version.versionNumber}
              </div>

              {/* Label */}
              <div className="mt-3 text-center">
                <p className="text-xs font-semibold text-gray-700">
                  v{version.versionNumber}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {getLabel(version.semanticScore)}
                </p>
                {version.semanticScore !== null && 
                 version.semanticScore !== undefined && (
                  <p className="text-xs font-mono text-gray-500">
                    {(version.semanticScore * 100).toFixed(0)}%
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex gap-4 mt-8 justify-center text-xs text-gray-500">
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-full bg-green-500" />
          <span>Minor (&gt;80%)</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-full bg-yellow-500" />
          <span>Medium (50-80%)</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-full bg-red-500" />
          <span>Major (&lt;50%)</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-full bg-gray-400" />
          <span>Initial</span>
        </div>
      </div>
    </div>
  );
}