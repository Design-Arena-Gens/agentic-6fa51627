"use client";

import React from 'react';

export type SearchType = 'jurisprudencia' | 'temas' | 'decisoes_vinculantes';

export default function SearchForm({ onSearch }: { onSearch: (params: { query: string; categories: string[]; type: SearchType; }) => void }) {
  const [query, setQuery] = React.useState('');
  const [type, setType] = React.useState<SearchType>('jurisprudencia');
  const [categories, setCategories] = React.useState<string[]>(['STF','STJ','TST','TRFs','TRTs','TJs']);

  function toggle(cat: string) {
    setCategories(prev => prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    onSearch({ query, categories, type });
  }

  return (
    <form onSubmit={submit} className="card p-5 mt-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end">
        <div className="flex-1">
          <label className="block text-sm text-slate-300 mb-1">Consulta</label>
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="ex.: adicional de periculosidade motorista?" className="input w-full px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm text-slate-300 mb-1">Tipo</label>
          <select value={type} onChange={e => setType(e.target.value as SearchType)} className="select px-3 py-2">
            <option value="jurisprudencia">Jurisprud?ncia</option>
            <option value="temas">Temas</option>
            <option value="decisoes_vinculantes">Decis?es vinculantes</option>
          </select>
        </div>
        <button type="submit" className="button px-5 py-2 font-semibold">Buscar</button>
      </div>

      <div className="mt-4 grid grid-cols-2 md:grid-cols-6 gap-2 text-sm">
        {['STF','STJ','TST','TRFs','TRTs','TJs'].map(cat => (
          <label key={cat} className="flex items-center gap-2">
            <input type="checkbox" checked={categories.includes(cat)} onChange={() => toggle(cat)} />
            <span>{cat}</span>
          </label>
        ))}
      </div>
    </form>
  );
}
