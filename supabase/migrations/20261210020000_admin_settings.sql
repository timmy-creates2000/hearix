-- Hearix: admin settings for API keys and voice model configuration.
-- Only owners and admins can read/write. Editors and public cannot access.

create table if not exists public.admin_settings (
  id text primary key, -- e.g., 'elevenlabs', 'fish_audio', 'render', 'gemini', 'kokoro', 'voice_models'
  value jsonb not null default '{}',
  description text,
  updated_by uuid references auth.users (id),
  updated_at timestamptz not null default now()
);

alter table public.admin_settings enable row level security;

drop policy if exists "admins read settings" on public.admin_settings;
drop policy if exists "admins write settings" on public.admin_settings;

create policy "admins read settings"
  on public.admin_settings for select using (public.is_admin());

create policy "admins write settings"
  on public.admin_settings for all using (public.is_admin()) with check (public.is_admin());

-- Keep updated_at honest
create trigger admin_settings_touch
  before update on public.admin_settings
  for each row execute function public.touch_updated_at();

-- Seed default rows (empty values, to be filled via admin UI)
insert into public.admin_settings (id, value, description) values
  ('elevenlabs', '{"api_key": "", "default_voice_id": "", "model_id": "eleven_multilingual_v2"}', 'ElevenLabs TTS API configuration'),
  ('fish_audio', '{"api_key": "", "reference_id": ""}', 'Fish Audio TTS API configuration'),
  ('render', '{"api_key": "", "service_id": ""}', 'Render deployment API for background workers'),
  ('gemini', '{"api_key": "", "model": "gemini-1.5-pro"}', 'Google Gemini API for AI admin agent'),
  ('kokoro', '{"endpoint": "", "api_key": ""}', 'Kokoro TTS (self-hosted or API) configuration'),
  ('voice_models', '{"enabled": ["elevenlabs"], "default": "elevenlabs"}', 'Enabled voice models and default selection')
on conflict (id) do nothing;