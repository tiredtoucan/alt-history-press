-- Add 6-step historical ripple timeline (divergence -> 2026) and a present-day
-- 2026 world dossier to every edition in public.editions.
-- Applied live via Supabase MCP migration `add_ripple_timeline_and_2026_world`,
-- which also enriched the 3 seeded root chronicles (1969 Moon Tea, 48 BC Library
-- of Alexandria, 1912 Titanic Tesla Radar) with 6-step arcs to 2026 and seeded
-- the December 10, 2026 edition (`2026-orbital-commonwealth-mars-statehood-vote`).

alter table public.editions
  add column if not exists ripple_timeline jsonb not null default '[]'::jsonb,
  add column if not exists world_in_2026 jsonb not null default '{}'::jsonb;
