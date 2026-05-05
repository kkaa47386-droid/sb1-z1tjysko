import { useState, useEffect } from 'react';
import { X, User, Link, Tag, FileText, ChevronDown } from 'lucide-react';
import type { CapeProfile, CapeProvider } from '../lib/supabase';

interface Props {
  profile?: CapeProfile | null;
  onSave: (data: {
    username: string;
    active_provider: CapeProvider;
    custom_cape_url: string;
    custom_cape_name: string;
    notes: string;
  }) => Promise<void>;
  onClose: () => void;
}

const PROVIDERS: { value: CapeProvider; label: string; description: string }[] = [
  {
    value: 'mojang',
    label: 'Mojang / Microsoft',
    description: 'Official capes awarded by Mojang (MineCon, account migration, etc.)',
  },
  {
    value: 'optifine',
    label: 'OptiFine',
    description: 'Community capes for OptiFine donors, fetched from s.optifine.net',
  },
  {
    value: 'custom_url',
    label: 'Custom URL',
    description: 'Provide any direct URL to a PNG cape texture (64x32 or 64x64)',
  },
  {
    value: 'none',
    label: 'No Cape',
    description: 'Disable cape rendering for this profile',
  },
];

export function ProfileModal({ profile, onSave, onClose }: Props) {
  const [username, setUsername] = useState(profile?.username ?? '');
  const [provider, setProvider] = useState<CapeProvider>(profile?.active_provider ?? 'mojang');
  const [customUrl, setCustomUrl] = useState(profile?.custom_cape_url ?? '');
  const [customName, setCustomName] = useState(profile?.custom_cape_name ?? '');
  const [notes, setNotes] = useState(profile?.notes ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!username.trim()) {
      setError('Username is required.');
      return;
    }
    if (provider === 'custom_url' && !customUrl.trim()) {
      setError('A cape URL is required for the Custom URL provider.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave({
        username: username.trim(),
        active_provider: provider,
        custom_cape_url: customUrl.trim(),
        custom_cape_name: customName.trim(),
        notes: notes.trim(),
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700">
          <h2 className="text-lg font-semibold text-white">
            {profile ? 'Edit Cape Profile' : 'Add Cape Profile'}
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors p-1 rounded-lg hover:bg-slate-700"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Username */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Minecraft Username
            </label>
            <div className="relative">
              <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. Notch"
                className="w-full bg-slate-800 border border-slate-600 text-white placeholder-slate-500 rounded-lg pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
              />
            </div>
          </div>

          {/* Provider */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Cape Provider</label>
            <div className="grid grid-cols-1 gap-2">
              {PROVIDERS.map((p) => (
                <label
                  key={p.value}
                  className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                    provider === p.value
                      ? 'border-sky-500 bg-sky-500/10'
                      : 'border-slate-700 bg-slate-800 hover:border-slate-500'
                  }`}
                >
                  <input
                    type="radio"
                    name="provider"
                    value={p.value}
                    checked={provider === p.value}
                    onChange={() => setProvider(p.value)}
                    className="mt-0.5 accent-sky-500"
                  />
                  <div>
                    <div className="text-sm font-medium text-white">{p.label}</div>
                    <div className="text-xs text-slate-400 mt-0.5">{p.description}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Custom URL fields */}
          {provider === 'custom_url' && (
            <div className="space-y-3 animate-fade-in">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Cape Image URL</label>
                <div className="relative">
                  <Link size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="url"
                    value={customUrl}
                    onChange={(e) => setCustomUrl(e.target.value)}
                    placeholder="https://example.com/my-cape.png"
                    className="w-full bg-slate-800 border border-slate-600 text-white placeholder-slate-500 rounded-lg pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
                  />
                </div>
                <p className="text-xs text-slate-500 mt-1">Direct link to a 64x32 or 64x64 PNG texture.</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Cape Name (optional)</label>
                <div className="relative">
                  <Tag size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="e.g. My Custom Cape"
                    className="w-full bg-slate-800 border border-slate-600 text-white placeholder-slate-500 rounded-lg pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Notes (optional)</label>
            <div className="relative">
              <FileText size={16} className="absolute left-3 top-3 text-slate-400" />
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any notes about this cape configuration..."
                rows={2}
                className="w-full bg-slate-800 border border-slate-600 text-white placeholder-slate-500 rounded-lg pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition resize-none"
              />
            </div>
          </div>

          {error && (
            <div className="text-sm text-red-400 bg-red-900/20 border border-red-800 rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-lg border border-slate-600 text-slate-300 text-sm font-medium hover:bg-slate-800 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium transition"
            >
              {saving ? 'Saving…' : profile ? 'Save Changes' : 'Add Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
