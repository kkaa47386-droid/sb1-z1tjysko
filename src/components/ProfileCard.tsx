import { Pencil, Trash2, Copy, CheckCircle } from 'lucide-react';
import { useState } from 'react';
import type { CapeProfile } from '../lib/supabase';
import { CapePreview } from './CapePreview';
import { ProviderBadge } from './ProviderBadge';

interface Props {
  profile: CapeProfile;
  onEdit: (p: CapeProfile) => void;
  onDelete: (p: CapeProfile) => void;
}

export function ProfileCard({ profile, onEdit, onDelete }: Props) {
  const [copied, setCopied] = useState(false);

  function copyUrl() {
    const url =
      profile.active_provider === 'custom_url'
        ? profile.custom_cape_url
        : profile.active_provider === 'optifine'
        ? `https://s.optifine.net/capes/${profile.username}.png`
        : '';
    if (!url) return;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const hasUrl =
    profile.active_provider === 'custom_url' || profile.active_provider === 'optifine';

  return (
    <div className="group bg-slate-800/60 border border-slate-700 hover:border-slate-500 rounded-xl p-4 flex gap-4 transition-all hover:shadow-lg hover:shadow-black/20">
      <CapePreview profile={profile} />

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="min-w-0">
            <h3 className="font-semibold text-white truncate text-base leading-tight">
              {profile.username}
            </h3>
            {profile.custom_cape_name && profile.active_provider === 'custom_url' && (
              <p className="text-xs text-slate-400 truncate mt-0.5">{profile.custom_cape_name}</p>
            )}
          </div>
          <ProviderBadge provider={profile.active_provider} />
        </div>

        {profile.active_provider === 'custom_url' && profile.custom_cape_url && (
          <p className="text-xs text-slate-500 truncate mb-2 font-mono">{profile.custom_cape_url}</p>
        )}

        {profile.notes && (
          <p className="text-xs text-slate-400 line-clamp-2 mb-2">{profile.notes}</p>
        )}

        <p className="text-xs text-slate-600 mt-auto">
          Updated {new Date(profile.updated_at).toLocaleDateString()}
        </p>
      </div>

      <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {hasUrl && (
          <button
            onClick={copyUrl}
            title="Copy URL"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition"
          >
            {copied ? <CheckCircle size={15} className="text-emerald-400" /> : <Copy size={15} />}
          </button>
        )}
        <button
          onClick={() => onEdit(profile)}
          title="Edit"
          className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition"
        >
          <Pencil size={15} />
        </button>
        <button
          onClick={() => onDelete(profile)}
          title="Delete"
          className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-900/20 transition"
        >
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
}
