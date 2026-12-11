-- Hearix: settings rows for NVIDIA AI (image + text) and Telegram.
-- Values are empty here. Fill them in the admin app under Settings.

insert into public.admin_settings (id, value, description) values
  ('nvidia',
   '{"api_key": "", "image_model": "black-forest-labs/flux.1-dev", "chat_model": "meta/llama-3.1-8b-instruct", "image_endpoint": "https://ai.api.nvidia.com/v1/genai/black-forest-labs/flux.1-dev"}',
   'NVIDIA NIM: cover images and text drafts'),
  ('telegram',
   '{"bot_token": "", "chat_id": ""}',
   'Telegram bot: post published items to a channel')
on conflict (id) do nothing;
