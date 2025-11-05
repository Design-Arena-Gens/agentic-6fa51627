"use client";

import React from 'react';

type SearchResult = {
  title: string;
  url: string;
  snippet: string;
};

type CourtGroup = {
  courtId: string;
  courtName: string;
  category: string;
  site: string;
  results: SearchResult[];
};

export default function ResultList({ groups, loading }: { groups: CourtGroup[]; loading: boolean }) {
  if (loading) {
    return (
      <div className="mt-6 animate-pulse text-slate-300">Buscando resultados?</div>
    );
  }
  if (!groups || groups.length === 0) {
    return (
      <div className="mt-6 text-slate-300">Nenhum resultado ainda. Fa?a uma busca.</div>
    );
  }
  return (
    <div className="mt-8 space-y-6">
      {groups.map(group => (
        <div key={group.courtId} className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="text-sm uppercase tracking-wide text-slate-300">{group.category}</div>
              <h3 className="text-lg font-semibold">{group.courtName} <span className="text-slate-400 text-sm">({group.site})</span></h3>
            </div>
            <a href={`https://duckduckgo.com/?q=site%3A${encodeURIComponent(group.site)}`} target="_blank" rel="noreferrer" className="text-sm text-cyan-300 hover:underline">Ver mais</a>
          </div>
          {group.results.length === 0 ? (
            <div className="text-slate-400">Sem resultados</div>
          ) : (
            <ul className="space-y-3">
              {group.results.map((r, idx) => (
                <li key={idx} className="">
                  <a className="text-indigo-300 hover:text-indigo-200 hover:underline" href={r.url} target="_blank" rel="noreferrer">{r.title}</a>
                  <div className="text-slate-400 text-sm break-all">{r.url}</div>
                  {r.snippet && <p className="text-slate-300 mt-1">{r.snippet}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}
