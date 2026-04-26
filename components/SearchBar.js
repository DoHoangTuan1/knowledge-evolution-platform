'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function SearchBar({ initialSearch = '' }) {
  const router = useRouter();
  const [search, setSearch] = useState(initialSearch);

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearch(value);

    // Update URL with search query
    const params = new URLSearchParams();
    if (value) params.set('search', value);
    router.push(`/dashboard?${params.toString()}`);
  };

  return (
    <div className="relative">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
        🔍
      </span>
      <input
        type="text"
        value={search}
        onChange={handleSearch}
        placeholder="Search articles..."
        className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
      />
    </div>
  );
}
