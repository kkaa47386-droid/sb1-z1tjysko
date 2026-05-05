import type { CapeProvider } from '../lib/supabase';

const config: Record<CapeProvider, { label: string; color: string }> = {
  mojang: { label: 'Mojang', color: 'bg-emerald-900/50 text-emerald-300 border-emerald-700' },
  optifine: { label: 'OptiFine', color: 'bg-amber-900/50 text-amber-300 border-amber-700' },
  custom_url: { label: 'Custom', color: 'bg-sky-900/50 text-sky-300 border-sky-700' },
  none: { label: 'None', color: 'bg-slate-800 text-slate-400 border-slate-700' },
};

export function ProviderBadge({ provider }: { provider: CapeProvider }) {
  const { label, color } = config[provider];
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${color}`}>
      {label}
    </span>
  );
}
