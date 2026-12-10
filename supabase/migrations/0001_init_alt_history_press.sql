-- Editions table: stores every generated alternate-history newspaper front page
-- and forms a persistent parent-child branching multiverse tree.
create table if not exists public.editions (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  root_edition_id uuid references public.editions(id) on delete cascade,
  parent_edition_id uuid references public.editions(id) on delete set null,
  parent_headline_slug text,
  cache_key text not null unique,
  depth integer not null default 0 check (depth >= 0 and depth <= 12),
  divergence_date text not null,
  divergence_event text not null,
  edition_date text not null,
  edition_year integer not null,
  era_style text not null default 'midcentury' check (era_style in ('parchment', 'victorian', 'midcentury', 'latecentury', 'modern')),
  masthead text not null,
  masthead_motto text not null,
  city text not null,
  price_stamp text not null,
  volume_issue text not null,
  lead_headline text not null,
  lead_subheadline text not null,
  lead_byline text not null,
  lead_dateline text not null,
  lead_body text[] not null,
  lead_illustration_motif text not null default 'globe',
  lead_illustration_caption text not null,
  stories jsonb not null default '[]'::jsonb,
  wire_briefs jsonb not null default '[]'::jsonb,
  classified_ad jsonb not null default '{}'::jsonb,
  market_ticker jsonb not null default '[]'::jsonb,
  weather_box text not null default '',
  timeline_summary text not null default '',
  is_featured boolean not null default false,
  generation_source text not null default 'seed' check (generation_source in ('seed', 'openai', 'procedural')),
  views_count integer not null default 1,
  upvotes_count integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_editions_root on public.editions(root_edition_id);
create index if not exists idx_editions_parent on public.editions(parent_edition_id);
create index if not exists idx_editions_created_at on public.editions(created_at desc);
create index if not exists idx_editions_featured on public.editions(is_featured) where is_featured = true;
create unique index if not exists idx_editions_parent_headline
  on public.editions(parent_edition_id, parent_headline_slug)
  where parent_edition_id is not null and parent_headline_slug is not null;

-- Letters to the Editor: visitor-submitted in-character telegrams per edition, synced via Realtime
create table if not exists public.letters_to_editor (
  id uuid primary key default gen_random_uuid(),
  edition_id uuid not null references public.editions(id) on delete cascade,
  author_name text not null check (char_length(author_name) between 2 and 60),
  author_city text not null default 'Telegraph Wire' check (char_length(author_city) between 1 and 50),
  message text not null check (char_length(message) between 4 and 280),
  created_at timestamptz not null default now()
);

create index if not exists idx_letters_edition on public.letters_to_editor(edition_id, created_at desc);

alter table public.editions enable row level security;
alter table public.letters_to_editor enable row level security;

create policy "Public read editions"
  on public.editions for select
  using (true);

create policy "Public publish editions"
  on public.editions for insert
  with check (
    char_length(slug) between 3 and 160
    and char_length(lead_headline) between 3 and 240
    and char_length(divergence_event) between 3 and 400
  );

create policy "Public read letters"
  on public.letters_to_editor for select
  using (true);

create policy "Public submit letters"
  on public.letters_to_editor for insert
  with check (
    char_length(trim(author_name)) >= 2
    and char_length(trim(message)) >= 4
  );

create or replace function public.increment_edition_views(target_edition_id uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  new_views integer;
begin
  update public.editions
  set views_count = views_count + 1
  where id = target_edition_id
  returning views_count into new_views;
  return coalesce(new_views, 0);
end;
$$;

create or replace function public.upvote_edition(target_edition_id uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  new_upvotes integer;
begin
  update public.editions
  set upvotes_count = upvotes_count + 1
  where id = target_edition_id
  returning upvotes_count into new_upvotes;
  return coalesce(new_upvotes, 0);
end;
$$;

grant execute on function public.increment_edition_views(uuid) to anon, authenticated;
grant execute on function public.upvote_edition(uuid) to anon, authenticated;

alter publication supabase_realtime add table public.editions;
alter publication supabase_realtime add table public.letters_to_editor;
