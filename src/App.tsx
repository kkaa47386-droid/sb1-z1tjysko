import { useState, useEffect, useCallback } from 'react';
import { Plus, RefreshCw, Shield, Shirt, Search, ChevronDown } from 'lucide-react';
import type { CapeProfile, CapeProvider } from './lib/supabase';
import {
  fetchProfiles,
  createProfile,
  updateProfile,
  deleteProfile,
} from './lib/capeApi';
import { ProfileCard } from './components/ProfileCard';
import { ProfileModal } from './components/ProfileModal';
import { DeleteModal } from './components/DeleteModal';
import { EmptyState } from './components/EmptyState';

type FilterProvider = CapeProvider | 'all';

const PROVIDER_FILTERS: { value: FilterProvider; label: string }[] = [
  { value: 'all', label: 'All Providers' },
  { value: 'mojang', label: 'Mojang' },
  { value: 'optifine', label: 'OptiFine' },
  { value: 'custom_url', label: 'Custom URL' },
  { value: 'none', label: 'None' },
];

export default function App() {
  const [profiles, setProfiles] = useState<CapeProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterProvider>('all');
  const [showAdd, setShowAdd] = useState(false);
  const [editTarget, setEditTarget] = useState<CapeProfile | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CapeProfile | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchProfiles();
      setProfiles(data);
    } catch {
      setError('Failed to load cape profiles. Check your connection.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = profiles.filter((p) => {
    const matchSearch =
      !search ||
      p.username.toLowerCase().includes(search.toLowerCase()) ||
      p.custom_cape_name.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || p.active_provider === filter;
    return matchSearch && matchFilter;
  });

  async function handleSave(data: {
    username: string;
    active_provider: CapeProvider;
    custom_cape_url: string;
    custom_cape_name: string;
    notes: string;
  }) {
    if (editTarget) {
      const updated = await updateProfile(editTarget.id, data);
      setProfiles((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    } else {
      const created = await createProfile(
        data.username,
        data.active_provider,
        data.custom_cape_url,
        data.custom_cape_name,
        data.notes
      );
      setProfiles((prev) => [created, ...prev]);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    await deleteProfile(deleteTarget.id);
    setProfiles((prev) => prev.filter((p) => p.id !== deleteTarget.id));
    setDeleteTarget(null);
  }

  const counts: Record<string, number> = { all: profiles.length };
  for (const p of profiles) {
    counts[p.active_provider] = (counts[p.active_provider] ?? 0) + 1;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-sky-600 flex items-center justify-center shadow-lg shadow-sky-900/50">
              <Shirt size={18} />
            </div>
            <div>
              <h1 className="text-base font-bold text-white leading-tight">Cape Manager</h1>
              <p className="text-xs text-slate-400 leading-tight">Zalith Launcher 2</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={load}
              disabled={loading}
              title="Refresh"
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            </button>
            <button
              onClick={() => {
                setEditTarget(null);
                setShowAdd(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium transition shadow-lg shadow-sky-900/30"
            >
              <Plus size={15} />
              Add Profile
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        {/* Stats bar */}
        {profiles.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            {[
              { label: 'Total', value: profiles.length, color: 'text-white' },
              { label: 'Mojang', value: counts.mojang ?? 0, color: 'text-emerald-400' },
              { label: 'OptiFine', value: counts.optifine ?? 0, color: 'text-amber-400' },
              { label: 'Custom', value: counts.custom_url ?? 0, color: 'text-sky-400' },
            ].map((s) => (
              <div
                key={s.label}
                className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3"
              >
                <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Search and filter */}
        {profiles.length > 0 && (
          <div className="flex flex-col sm:flex-row gap-3 mb-5">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by username or cape name…"
                className="w-full bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
              />
            </div>
            <div className="relative">
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as FilterProvider)}
                className="appearance-none bg-slate-800 border border-slate-700 text-white rounded-xl pl-4 pr-9 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition cursor-pointer"
              >
                {PROVIDER_FILTERS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                    {counts[f.value] !== undefined ? ` (${counts[f.value]})` : ''}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={14}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="flex items-center gap-2 bg-red-900/20 border border-red-800 text-red-300 rounded-xl px-4 py-3 mb-5 text-sm">
            <Shield size={15} />
            {error}
          </div>
        )}

        {/* Content */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-28 bg-slate-800/40 border border-slate-700 rounded-xl animate-pulse"
              />
            ))}
          </div>
        ) : filtered.length === 0 && profiles.length === 0 ? (
          <EmptyState onAdd={() => setShowAdd(true)} />
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-sm">
            No profiles match your search.
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((p) => (
              <ProfileCard
                key={p.id}
                profile={p}
                onEdit={(profile) => {
                  setEditTarget(profile);
                  setShowAdd(true);
                }}
                onDelete={setDeleteTarget}
              />
            ))}
          </div>
        )}
      </main>

      <footer className="border-t border-slate-800 mt-12 py-6">
        <div className="max-w-4xl mx-auto px-4 text-center text-xs text-slate-600">
          Zalith Launcher 2 &mdash; Cape Manager &middot; Supports Mojang, OptiFine, and Custom capes
        </div>
      </footer>

      {(showAdd || editTarget) && (
        <ProfileModal
          profile={editTarget}
          onSave={handleSave}
          onClose={() => {
            setShowAdd(false);
            setEditTarget(null);
          }}
        />
      )}

      {deleteTarget && (
        <DeleteModal
          profile={deleteTarget}
          onConfirm={handleDelete}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
