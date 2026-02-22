"use client";
import { useState, useEffect } from "react";

interface Snippet { id: string; title: string; code: string; language: string; tags: string[]; createdAt: string; favorite: boolean; }

const uid = () => Math.random().toString(36).slice(2, 9);
const KEY = "snippet-data";
const LANGUAGES = ["typescript", "javascript", "python", "bash", "css", "html", "json", "sql", "go", "rust", "other"];

export default function Home() {
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filterLang, setFilterLang] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", code: "", language: "typescript", tags: "" });

  useEffect(() => { const s = localStorage.getItem(KEY); if (s) setSnippets(JSON.parse(s)); }, []);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(snippets)); }, [snippets]);

  const add = () => {
    if (!form.title || !form.code) return;
    setSnippets([{ id: uid(), title: form.title, code: form.code, language: form.language, tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean), createdAt: new Date().toISOString(), favorite: false }, ...snippets]);
    setForm({ title: "", code: "", language: "typescript", tags: "" });
    setShowForm(false);
  };

  const remove = (id: string) => { setSnippets(snippets.filter((s) => s.id !== id)); setSelected(null); };
  const toggleFav = (id: string) => setSnippets(snippets.map((s) => s.id === id ? { ...s, favorite: !s.favorite } : s));
  const copy = (code: string) => { navigator.clipboard.writeText(code); };

  const filtered = snippets.filter((s) => {
    if (filterLang !== "all" && s.language !== filterLang) return false;
    if (search && !s.title.toLowerCase().includes(search.toLowerCase()) && !s.code.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }).sort((a, b) => (b.favorite ? 1 : 0) - (a.favorite ? 1 : 0));

  const sel = snippets.find((s) => s.id === selected);

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">📝 Snippet Manager</h1>
          <p className="text-gray-400">{snippets.length} snippets</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-lg text-sm">+ New Snippet</button>
      </div>

      {showForm && (
        <div className="bg-gray-900 rounded-xl p-6 border border-gray-800 mb-6 space-y-3">
          <div className="grid grid-cols-3 gap-3">
            <input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="col-span-2 bg-gray-800 rounded-lg px-3 py-2 text-sm" />
            <select value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })} className="bg-gray-800 rounded-lg px-3 py-2 text-sm">{LANGUAGES.map((l) => <option key={l}>{l}</option>)}</select>
          </div>
          <textarea placeholder="Code..." value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="w-full bg-gray-800 rounded-lg px-3 py-2 text-sm font-mono min-h-[120px] resize-none" />
          <input placeholder="Tags (comma-separated)" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} className="w-full bg-gray-800 rounded-lg px-3 py-2 text-sm" />
          <button onClick={add} className="bg-blue-600 px-4 py-2 rounded-lg text-sm">Save</button>
        </div>
      )}

      <div className="flex gap-2 mb-4 flex-wrap">
        <input placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm flex-1 min-w-[200px]" />
        <select value={filterLang} onChange={(e) => setFilterLang(e.target.value)} className="bg-gray-800 rounded-lg px-3 py-2 text-sm">
          <option value="all">All Languages</option>
          {LANGUAGES.map((l) => <option key={l}>{l}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2 max-h-[600px] overflow-y-auto">
          {filtered.map((s) => (
            <div key={s.id} onClick={() => setSelected(s.id)} className={`bg-gray-900 rounded-lg p-3 border cursor-pointer ${selected === s.id ? "border-blue-500" : "border-gray-800"}`}>
              <div className="flex items-center gap-2">
                <button onClick={(e) => { e.stopPropagation(); toggleFav(s.id); }} className="text-sm">{s.favorite ? "⭐" : "☆"}</button>
                <span className="font-medium text-sm flex-1">{s.title}</span>
                <span className="text-xs bg-gray-800 px-2 py-0.5 rounded">{s.language}</span>
              </div>
              <pre className="text-xs text-gray-400 mt-1 truncate font-mono">{s.code.slice(0, 80)}</pre>
            </div>
          ))}
        </div>

        {sel && (
          <div className="bg-gray-900 rounded-xl p-5 border border-gray-800 sticky top-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold">{sel.title}</h3>
              <div className="flex gap-2">
                <button onClick={() => copy(sel.code)} className="bg-gray-800 px-3 py-1 rounded text-sm">📋 Copy</button>
                <button onClick={() => remove(sel.id)} className="text-red-400 text-sm">Delete</button>
              </div>
            </div>
            <div className="flex gap-2 mb-3">
              <span className="text-xs bg-gray-800 px-2 py-0.5 rounded">{sel.language}</span>
              {sel.tags.map((t) => <span key={t} className="text-xs bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded">{t}</span>)}
            </div>
            <pre className="bg-gray-800 rounded-lg p-4 text-sm font-mono overflow-auto max-h-[400px] whitespace-pre-wrap">{sel.code}</pre>
          </div>
        )}
      </div>
    </main>
  );
}
