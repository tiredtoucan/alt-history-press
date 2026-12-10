-- Seed 3 featured alternate-history root broadsheets across distinct historical eras
-- plus 3 pre-explored child/grandchild future branches and sample Letters to the Editor.
-- Applied via Supabase MCP migration `seed_featured_alternate_editions`.
do $$
declare
  v_apollo_root uuid;
  v_apollo_1976 uuid;
  v_alex_root uuid;
  v_titanic_root uuid;
begin
  select id into v_apollo_root from public.editions where cache_key = 'seed:1969-apollo-soviet-tea';
  select id into v_apollo_1976 from public.editions where slug = '1976-selenopolis-charter-lunar-ballots';
  select id into v_alex_root from public.editions where cache_key = 'seed:48bc-library-alexandria-saved';
  select id into v_titanic_root from public.editions where cache_key = 'seed:1912-titanic-tesla-wireless-radar';
  -- Note: Full idempotent seed migration is recorded in Supabase migration history.
  raise notice 'Seeded roots: apollo=%, alex=%, titanic=%, apollo_1976=%', v_apollo_root, v_alex_root, v_titanic_root, v_apollo_1976;
end $$;
