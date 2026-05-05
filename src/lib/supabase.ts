import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type CapeProvider = 'mojang' | 'optifine' | 'custom_url' | 'none';

export interface CapeProfile {
  id: string;
  session_id: string;
  username: string;
  active_provider: CapeProvider;
  custom_cape_url: string;
  custom_cape_name: string;
  notes: string;
  created_at: string;
  updated_at: string;
}
