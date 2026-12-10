import crypto from 'node:crypto';
import { createSupabaseServerClient } from '@/lib/supabase';
import {
  buildBranchCacheKey,
  buildRootCacheKey,
  generateNewspaperEdition,
  slugify,
} from '@/lib/generator';
import type {
  Edition,
  LetterToEditor,
  RippleMilestone,
  StoryItem,
  WorldIn2026,
} from '@/types/newspaper';

function normalizeEdition(raw: unknown): Edition {
  const row = raw as Edition & {
    ripple_timeline?: unknown;
    world_in_2026?: unknown;
  };
  const rippleTimeline = Array.isArray(row.ripple_timeline)
    ? (row.ripple_timeline as RippleMilestone[])
    : [];
  const raw2026 = row.world_in_2026 as Partial<WorldIn2026> | null | undefined;
  const worldIn2026: WorldIn2026 | null =
    raw2026 &&
    typeof raw2026 === 'object' &&
    typeof raw2026.headline === 'string' &&
    raw2026.headline.trim().length > 0
      ? {
          headline: raw2026.headline.trim(),
          summary: typeof raw2026.summary === 'string' ? raw2026.summary.trim() : '',
          everyday_life:
            typeof raw2026.everyday_life === 'string' ? raw2026.everyday_life.trim() : '',
          geopolitics:
            typeof raw2026.geopolitics === 'string' ? raw2026.geopolitics.trim() : '',
          tech_and_culture:
            typeof raw2026.tech_and_culture === 'string'
              ? raw2026.tech_and_culture.trim()
              : '',
        }
      : null;

  return {
    ...row,
    ripple_timeline: rippleTimeline,
    world_in_2026: worldIn2026,
  };
}

export async function getFeaturedRootEditions(): Promise<Edition[]> {
  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from('editions')
    .select('*')
    .is('parent_edition_id', null)
    .order('is_featured', { ascending: false })
    .order('upvotes_count', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(12);

  if (error) {
    console.error('getFeaturedRootEditions error:', error);
    return [];
  }
  return (data ?? []).map(normalizeEdition);
}

export async function getRecentEditions(limit = 20): Promise<Edition[]> {
  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from('editions')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('getRecentEditions error:', error);
    return [];
  }
  return (data ?? []).map(normalizeEdition);
}

export async function getEditionBySlug(slug: string): Promise<Edition | null> {
  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from('editions')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  if (error) {
    console.error('getEditionBySlug error:', error);
    return null;
  }
  return data ? normalizeEdition(data) : null;
}

export async function getEditionById(id: string): Promise<Edition | null> {
  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from('editions')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('getEditionById error:', error);
    return null;
  }
  return data ? normalizeEdition(data) : null;
}

export async function getTimelineTree(rootId: string): Promise<Edition[]> {
  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from('editions')
    .select('*')
    .or(`id.eq.${rootId},root_edition_id.eq.${rootId}`)
    .order('depth', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) {
    console.error('getTimelineTree error:', error);
    return [];
  }
  return (data ?? []).map(normalizeEdition);
}

export async function getLettersForEdition(editionId: string): Promise<LetterToEditor[]> {
  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from('letters_to_editor')
    .select('*')
    .eq('edition_id', editionId)
    .order('created_at', { ascending: false })
    .limit(20);

  if (error) {
    console.error('getLettersForEdition error:', error);
    return [];
  }
  return (data ?? []) as LetterToEditor[];
}

export async function getArchiveStats(): Promise<{
  totalEditions: number;
  totalRoots: number;
  totalBranches: number;
}> {
  const supabase = createSupabaseServerClient();
  const [{ count: totalEditions }, { count: totalRoots }] = await Promise.all([
    supabase.from('editions').select('*', { count: 'exact', head: true }),
    supabase
      .from('editions')
      .select('*', { count: 'exact', head: true })
      .is('parent_edition_id', null),
  ]);
  const total = totalEditions ?? 0;
  const roots = totalRoots ?? 0;
  return {
    totalEditions: total,
    totalRoots: roots,
    totalBranches: Math.max(0, total - roots),
  };
}

const DEFAULT_FEATURED_SLUG = '1969-two-flags-one-tea-kettle-moon';

export interface EditionContext {
  activeEdition: Edition | null;
  featuredRoots: Edition[];
  recentEditions: Edition[];
  timelineTree: Edition[];
  letters: LetterToEditor[];
  stats: {
    totalEditions: number;
    totalRoots: number;
    totalBranches: number;
  };
}

export async function getEditionContext(slug?: string): Promise<EditionContext> {
  const targetSlug = slug?.trim();

  const [requestedEdition, featuredRoots, recentEditions, stats] = await Promise.all([
    targetSlug ? getEditionBySlug(targetSlug) : getEditionBySlug(DEFAULT_FEATURED_SLUG),
    getFeaturedRootEditions(),
    getRecentEditions(20),
    getArchiveStats(),
  ]);

  const activeEdition = targetSlug
    ? requestedEdition
    : requestedEdition ?? featuredRoots[0] ?? recentEditions[0] ?? null;

  if (!activeEdition) {
    return {
      activeEdition: null,
      featuredRoots,
      recentEditions,
      timelineTree: [],
      letters: [],
      stats,
    };
  }

  const rootId = activeEdition.root_edition_id ?? activeEdition.id;
  const [tree, letters] = await Promise.all([
    getTimelineTree(rootId),
    getLettersForEdition(activeEdition.id),
  ]);

  return {
    activeEdition,
    featuredRoots,
    recentEditions,
    timelineTree: tree.length > 0 ? tree : [activeEdition],
    letters,
    stats,
  };
}

export async function createOrFetchRootEdition(params: {
  divergenceDate: string;
  divergenceEvent: string;
}): Promise<{ edition: Edition; cached: boolean }> {
  const supabase = createSupabaseServerClient();
  const divergenceDate = params.divergenceDate.trim();
  const divergenceEvent = params.divergenceEvent.trim();
  const cacheKey = buildRootCacheKey(divergenceDate, divergenceEvent);

  // 1. Check Postgres cache first — instant 0-cost hit!
  const { data: existing } = await supabase
    .from('editions')
    .select('*')
    .eq('cache_key', cacheKey)
    .maybeSingle();

  if (existing) {
    return { edition: normalizeEdition(existing), cached: true };
  }

  // 2. Generate fresh alternate-history front page + 6-step ripple timeline to 2026
  const { payload, source } = await generateNewspaperEdition({
    divergenceDate,
    divergenceEvent,
  });

  const shortHash = crypto.randomBytes(3).toString('hex');
  const slug = `${payload.edition_year}-${slugify(payload.lead_headline, 36)}-${shortHash}`;

  const { data: inserted, error } = await supabase
    .from('editions')
    .insert({
      slug,
      root_edition_id: null,
      parent_edition_id: null,
      parent_headline_slug: null,
      cache_key: cacheKey,
      depth: 0,
      divergence_date: divergenceDate,
      divergence_event: divergenceEvent,
      ...payload,
      ripple_timeline: payload.ripple_timeline ?? [],
      world_in_2026: payload.world_in_2026 ?? {},
      is_featured: false,
      generation_source: source,
    })
    .select('*')
    .single();

  if (error) {
    // Handle race condition where another visitor generated the same timeline simultaneously
    const { data: raced } = await supabase
      .from('editions')
      .select('*')
      .eq('cache_key', cacheKey)
      .maybeSingle();
    if (raced) {
      return { edition: normalizeEdition(raced), cached: true };
    }
    throw new Error(`Failed to persist root edition: ${error.message}`);
  }

  return { edition: normalizeEdition(inserted), cached: false };
}

export async function createOrFetchBranchEdition(params: {
  parentEditionId: string;
  headlineSlug: string;
}): Promise<{ edition: Edition; cached: boolean }> {
  const supabase = createSupabaseServerClient();
  const parent = await getEditionById(params.parentEditionId);
  if (!parent) {
    throw new Error('Parent edition not found in archive.');
  }

  const stories = Array.isArray(parent.stories) ? (parent.stories as StoryItem[]) : [];
  const targetStory = stories.find((s) => s.slug === params.headlineSlug);
  if (!targetStory) {
    throw new Error('Headline not found on parent front page.');
  }

  const cacheKey = buildBranchCacheKey(parent.id, targetStory.slug);

  // 1. Check Postgres cache first (prevents duplicate AI calls across all visitors!)
  const { data: existing } = await supabase
    .from('editions')
    .select('*')
    .eq('cache_key', cacheKey)
    .maybeSingle();

  if (existing) {
    return { edition: normalizeEdition(existing), cached: true };
  }

  // 2. Gather ancestor chain for deep narrative continuity
  const rootId = parent.root_edition_id ?? parent.id;
  const tree = await getTimelineTree(rootId);
  const byId = new Map(tree.map((e) => [e.id, e]));
  const rootEdition = byId.get(rootId) ?? parent;
  const chain: Edition[] = [];
  let cursor: Edition | undefined = parent;
  while (cursor && chain.length < 10) {
    chain.unshift(cursor);
    cursor = cursor.parent_edition_id ? byId.get(cursor.parent_edition_id) : undefined;
  }

  const ancestorSummaries = chain.map(
    (e) => `[${e.edition_date}] ${e.lead_headline} — ${e.timeline_summary}`
  );

  const inheritedTimeline =
    parent.ripple_timeline.length > 0
      ? parent.ripple_timeline
      : rootEdition.ripple_timeline;
  const inheritedWorld2026 = parent.world_in_2026 ?? rootEdition.world_in_2026;

  // 3. Generate child future edition
  const { payload, source } = await generateNewspaperEdition({
    divergenceDate: parent.divergence_date,
    divergenceEvent: parent.divergence_event,
    targetYear: targetStory.target_year,
    targetDateLabel: targetStory.target_date_label,
    parentEdition: parent,
    branchHeadline: targetStory.headline,
    branchPremise: targetStory.branch_premise,
    ancestorSummaries,
  });

  const shortHash = crypto.randomBytes(3).toString('hex');
  const slug = `${payload.edition_year}-${slugify(payload.lead_headline, 36)}-${shortHash}`;

  const { data: inserted, error } = await supabase
    .from('editions')
    .insert({
      slug,
      root_edition_id: rootId,
      parent_edition_id: parent.id,
      parent_headline_slug: targetStory.slug,
      cache_key: cacheKey,
      depth: Math.min(12, parent.depth + 1),
      divergence_date: parent.divergence_date,
      divergence_event: parent.divergence_event,
      ...payload,
      ripple_timeline: inheritedTimeline,
      world_in_2026: inheritedWorld2026 ?? {},
      is_featured: false,
      generation_source: source,
    })
    .select('*')
    .single();

  if (error) {
    const { data: raced } = await supabase
      .from('editions')
      .select('*')
      .eq('cache_key', cacheKey)
      .maybeSingle();
    if (raced) {
      return { edition: normalizeEdition(raced), cached: true };
    }
    throw new Error(`Failed to persist branch edition: ${error.message}`);
  }

  return { edition: normalizeEdition(inserted), cached: false };
}

export async function createOrFetchMilestoneEdition(params: {
  rootEditionId: string;
  milestoneSlug: string;
}): Promise<{ edition: Edition; cached: boolean }> {
  const supabase = createSupabaseServerClient();
  const rootOrNode = await getEditionById(params.rootEditionId);
  if (!rootOrNode) {
    throw new Error('Root edition not found in archive.');
  }

  const rootId = rootOrNode.root_edition_id ?? rootOrNode.id;
  const tree = await getTimelineTree(rootId);
  const rootEdition = tree.find((e) => e.id === rootId) ?? rootOrNode;

  const milestones = rootEdition.ripple_timeline;
  const targetSlug = params.milestoneSlug.trim();
  const milestoneIndex = milestones.findIndex((m) => m.slug === targetSlug);
  if (milestoneIndex === -1) {
    throw new Error('Milestone not found on this timeline.');
  }

  const milestone = milestones[milestoneIndex];

  // If the selected milestone is the root divergence year itself, return root instantly
  if (milestone.year === rootEdition.edition_year) {
    return { edition: rootEdition, cached: true };
  }

  const cacheKey = buildBranchCacheKey(rootEdition.id, milestone.slug);

  // 1. Check loaded timelineTree for an already-printed edition matching this milestone
  const existingInTree = tree.find(
    (e) => e.parent_headline_slug === milestone.slug || e.cache_key === cacheKey
  );
  if (existingInTree) {
    return { edition: existingInTree, cached: true };
  }

  // 2. Check Postgres cache directly (guards against concurrent inserts or non-root parents)
  const { data: existingByCache } = await supabase
    .from('editions')
    .select('*')
    .eq('cache_key', cacheKey)
    .maybeSingle();

  if (existingByCache) {
    return { edition: normalizeEdition(existingByCache), cached: true };
  }

  // 3. Generate milestone front page carrying the full prior ripple chain + 2026 world dossier
  const priorMilestones = milestones.slice(0, milestoneIndex);
  const ancestorSummaries = priorMilestones.map(
    (m) => `[${m.date_label}] ${m.short_label} — ${m.alternate_outcome}`
  );

  const { payload, source } = await generateNewspaperEdition({
    divergenceDate: rootEdition.divergence_date,
    divergenceEvent: rootEdition.divergence_event,
    targetYear: milestone.year,
    targetDateLabel: milestone.date_label,
    parentEdition: rootEdition,
    branchHeadline: milestone.short_label,
    branchPremise: milestone.alternate_outcome,
    ancestorSummaries,
    milestoneContext: {
      milestone,
      priorMilestones,
      worldIn2026: rootEdition.world_in_2026,
    },
  });

  const shortHash = crypto.randomBytes(3).toString('hex');
  const slug = `${payload.edition_year}-${slugify(payload.lead_headline, 36)}-${shortHash}`;

  const { data: inserted, error } = await supabase
    .from('editions')
    .insert({
      slug,
      root_edition_id: rootEdition.id,
      parent_edition_id: rootEdition.id,
      parent_headline_slug: milestone.slug,
      cache_key: cacheKey,
      depth: 1,
      divergence_date: rootEdition.divergence_date,
      divergence_event: rootEdition.divergence_event,
      ...payload,
      ripple_timeline: rootEdition.ripple_timeline,
      world_in_2026: rootEdition.world_in_2026 ?? {},
      is_featured: false,
      generation_source: source,
    })
    .select('*')
    .single();

  if (error) {
    // Handle concurrent insert race on cache_key or (parent_edition_id, parent_headline_slug)
    const { data: raced } = await supabase
      .from('editions')
      .select('*')
      .or(
        `cache_key.eq.${cacheKey},and(parent_edition_id.eq.${rootEdition.id},parent_headline_slug.eq.${milestone.slug})`
      )
      .limit(1)
      .maybeSingle();
    if (raced) {
      return { edition: normalizeEdition(raced), cached: true };
    }
    throw new Error(`Failed to persist milestone edition: ${error.message}`);
  }

  return { edition: normalizeEdition(inserted), cached: false };
}
