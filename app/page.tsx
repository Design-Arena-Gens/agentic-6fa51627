"use client";

import React from 'react';
import SearchForm, { type SearchType } from '@/components/SearchForm';
import ResultList from '@/components/ResultList';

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

export default function Page() {
  const [groups, setGroups] = React.useState<CourtGroup[]>([]);
  const [loading, setLoading] = React.useState(false);

  async function onSearch(params: { query: string; categories: string[]; type: SearchType; }) {
    setLoading(true);
    try {
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...params, maxPerCourt: 3 }),
      });
      const data = await res.json();
      setGroups(data.groups ?? []);
    } catch (e) {
      console.error(e);
      setGroups([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container py-10">
      <div className="text-center">
        <h1 className="text-3xl font-bold">JurisAgent BR</h1>
        <p className="text-slate-300 mt-2">Agente de pesquisa de jurisprud?ncia, temas e decis?es vinculantes (STF, STJ, TST, TRFs, TRTs e TJs)</p>
      </div>

      <SearchForm onSearch={onSearch} />

      <ResultList groups={groups} loading={loading} />

      <footer className="mt-12 text-center text-slate-400 text-sm">Fonte: buscas p?blicas nos portais dos tribunais via metabusca.</footer>
    </main>
  );
}
