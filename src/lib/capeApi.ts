import { supabase, type CapeProfile, type CapeProvider } from './supabase';
import { getSessionId } from './session';

const sessionId = getSessionId();

function headers() {
  return { 'x-session-id': sessionId };
}

export async function fetchProfiles(): Promise<CapeProfile[]> {
  const { data, error } = await supabase
    .from('cape_profiles')
    .select('*')
    .eq('session_id', sessionId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as CapeProfile[];
}

export async function createProfile(
  username: string,
  provider: CapeProvider,
  customUrl = '',
  customName = '',
  notes = ''
): Promise<CapeProfile> {
  const { data, error } = await supabase
    .from('cape_profiles')
    .insert({
      session_id: sessionId,
      username,
      active_provider: provider,
      custom_cape_url: customUrl,
      custom_cape_name: customName,
      notes,
    })
    .select()
    .single();
  if (error) throw error;
  return data as CapeProfile;
}

export async function updateProfile(
  id: string,
  changes: Partial<Pick<CapeProfile, 'username' | 'active_provider' | 'custom_cape_url' | 'custom_cape_name' | 'notes'>>
): Promise<CapeProfile> {
  const { data, error } = await supabase
    .from('cape_profiles')
    .update(changes)
    .eq('id', id)
    .eq('session_id', sessionId)
    .select()
    .single();
  if (error) throw error;
  return data as CapeProfile;
}

export async function deleteProfile(id: string): Promise<void> {
  const { error } = await supabase
    .from('cape_profiles')
    .delete()
    .eq('id', id)
    .eq('session_id', sessionId);
  if (error) throw error;
}

export function getOptiFineUrl(username: string): string {
  return `https://s.optifine.net/capes/${encodeURIComponent(username)}.png`;
}

export function getMojangSkinUrl(username: string): string {
  return `https://minotar.net/armor/bust/${encodeURIComponent(username)}/100.png`;
}

export { headers };
