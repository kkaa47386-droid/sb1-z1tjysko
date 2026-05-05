import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import type { CapeProfile } from '../lib/supabase';
import { getOptiFineUrl } from '../lib/capeApi';

interface Props {
  profile: CapeProfile;
}

export function CapePreview({ profile }: Props) {
  const [imgError, setImgError] = useState(false);

  const capeUrl =
    profile.active_provider === 'optifine'
      ? getOptiFineUrl(profile.username)
      : profile.active_provider === 'custom_url'
      ? profile.custom_cape_url
      : null;

  const label =
    profile.active_provider === 'mojang'
      ? 'Mojang / Microsoft'
      : profile.active_provider === 'optifine'
      ? 'OptiFine'
      : profile.active_provider === 'custom_url'
      ? profile.custom_cape_name || 'Custom URL'
      : 'No Cape';

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="w-20 h-28 rounded-lg border border-slate-700 bg-slate-800 flex items-center justify-center overflow-hidden relative">
        {capeUrl && !imgError ? (
          <img
            src={capeUrl}
            alt="Cape preview"
            className="w-full h-full object-contain pixelated"
            style={{ imageRendering: 'pixelated' }}
            onError={() => setImgError(true)}
            crossOrigin="anonymous"
          />
        ) : (
          <div className="flex flex-col items-center gap-1 text-slate-500">
            <ImageOff size={24} />
            <span className="text-xs text-center leading-tight px-1">
              {profile.active_provider === 'mojang'
                ? 'Official'
                : profile.active_provider === 'none'
                ? 'None'
                : 'No preview'}
            </span>
          </div>
        )}
      </div>
      <span className="text-xs text-slate-400 text-center max-w-[80px] truncate">{label}</span>
    </div>
  );
}
