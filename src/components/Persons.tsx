'use client';

import { useState } from 'react';
import Link from 'next/link';
import { PERSONS } from '@/lib/persons';

const CATEGORIES = ['All', ...new Set(PERSONS.map(p => p.category))];

export default function Persons() {
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');

  const filtered = PERSONS.filter(p => {
    if (filter !== 'All' && p.category !== filter) return false;
    if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <>
      <main className="flex-1 p-4 lg:p-8 max-w-5xl">

        <h1 className="text-3xl font-semibold font-serif text-parchment-50 mb-2">Key Persons of the Bible</h1>
        <p className="text-parchment-400 mb-6">
          Major figures whose stories shape the biblical narrative, with name etymology and key references.
        </p>

        <div className="flex flex-wrap gap-2 mb-4">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name…"
            className="bg-parchment-800 border border-parchment-700 rounded-lg px-3 py-2 text-sm text-parchment-100 placeholder-parchment-500 focus:outline-hidden focus:border-gold-500/50"
          />
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`text-xs px-3 py-2 rounded-lg border transition-colors ${
                filter === cat
                  ? 'bg-gold-600 text-parchment-950 border-gold-500'
                  : 'bg-parchment-900 text-parchment-400 border-parchment-700 hover:bg-parchment-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {filtered.map(p => (
            <div key={p.name} className="bg-parchment-900/70 rounded-xl p-5 hover:bg-parchment-900 transition-colors">
              <div className="flex items-start justify-between flex-wrap gap-2 mb-2">
                <div>
                  <h2 className="text-lg font-bold text-parchment-100 font-serif">{p.name}</h2>
                  <div className="flex gap-2 mt-0.5">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-gold-600/20 text-gold-400">{p.category}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-parchment-800 text-parchment-400">{p.testament}</span>
                  </div>
                </div>
                <div className="text-right">
                  {p.hebrew && <span className="text-xl font-serif text-gold-500/70 block" lang="he" dir="rtl">{p.hebrew}</span>}
                  {p.greek && <span className="text-lg font-serif text-gold-500/70 block" lang="grc">{p.greek}</span>}
                  <p className="text-xs text-parchment-500 italic">&ldquo;{p.meaning}&rdquo;</p>
                </div>
              </div>
              <p className="text-sm text-parchment-300 leading-relaxed mb-3">{p.description}</p>
              <div className="flex flex-wrap gap-2">
                {p.keyVerses.map(kv => (
                  <Link
                    key={kv.ref}
                    href={`/reader/${kv.slug}/${kv.chapter}#v${kv.verse}`}
                    className="text-xs px-2 py-1 rounded-sm bg-parchment-800 text-gold-400 hover:text-gold-300 hover:bg-parchment-700 transition-colors"
                  >
                    {kv.ref}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}
