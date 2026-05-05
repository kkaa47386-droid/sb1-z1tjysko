import { Plus, Shirt } from 'lucide-react';

interface Props {
  onAdd: () => void;
}

export function EmptyState({ onAdd }: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
      <div className="w-16 h-16 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center mb-4">
        <Shirt size={28} className="text-slate-500" />
      </div>
      <h3 className="text-lg font-semibold text-white mb-2">No cape profiles yet</h3>
      <p className="text-sm text-slate-400 max-w-xs mb-6">
        Add your Minecraft username and choose a cape provider to get started.
        Supports Mojang official capes, OptiFine, and custom URL textures.
      </p>
      <button
        onClick={onAdd}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium transition"
      >
        <Plus size={16} />
        Add Cape Profile
      </button>
    </div>
  );
}
