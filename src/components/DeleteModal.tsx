import { AlertTriangle, X } from 'lucide-react';
import type { CapeProfile } from '../lib/supabase';

interface Props {
  profile: CapeProfile;
  onConfirm: () => Promise<void>;
  onClose: () => void;
}

export function DeleteModal({ profile, onConfirm, onClose }: Props) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div className="relative w-full max-w-sm bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl p-6">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-700 transition"
        >
          <X size={18} />
        </button>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-red-900/40 border border-red-800 flex items-center justify-center">
            <AlertTriangle size={20} className="text-red-400" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">Delete Profile</h3>
            <p className="text-sm text-slate-400">This action cannot be undone.</p>
          </div>
        </div>
        <p className="text-sm text-slate-300 mb-6">
          Are you sure you want to delete the cape profile for{' '}
          <span className="font-semibold text-white">{profile.username}</span>?
        </p>
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-lg border border-slate-600 text-slate-300 text-sm font-medium hover:bg-slate-800 transition"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-2.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-sm font-medium transition"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
