'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { AlertCircle, Feather, Sparkles, X } from 'lucide-react';
import { BroadsheetFrontPage } from '@/components/BroadsheetFrontPage';
import { RippleTimelineBar } from '@/components/RippleTimelineBar';
import {
  BreakingDispatchToast,
  LiveWireBadge,
  useLiveWire,
} from '@/components/LiveWireTicker';
import { TimelineTreeDrawer } from '@/components/TimelineTreeDrawer';
import { DivergenceComposer } from '@/components/DivergenceComposer';
import { LettersDispatch } from '@/components/LettersDispatch';
import type {
  Edition,
  LetterToEditor,
  RippleMilestone,
  StoryItem,
} from '@/types/newspaper';

export interface PressWorkspaceProps {
  initialEdition: Edition;
  initialFeaturedRoots: Edition[];
  initialRecentEditions: Edition[];
  initialTimelineTree: Edition[];
  initialLetters: LetterToEditor[];
  initialStats: {
    totalEditions: number;
    totalRoots: number;
    totalBranches: number;
  };
}

function formatPillYear(year: number): string {
  if (year < 0) return `${Math.abs(year)} BC`;
  if (year > 0 && year < 1000) return `${year} AD`;
  return String(year);
}

function getChroniclePillLabel(root: Edition): string {
  const slug = root.slug.toLowerCase();
  if (slug.includes('moon') || slug.includes('tea-kettle')) return 'Moon';
  if (slug.includes('titanic') || slug.includes('tesla')) return 'Titanic';
  if (slug.includes('alexandria') || slug.includes('library')) return 'Alexandria';

  const words = root.lead_headline
    .replace(/[^a-zA-Z0-9\s'-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  return words.slice(0, 2).join(' ') || root.masthead;
}

function getSeededSortRank(root: Edition): number {
  const slug = root.slug.toLowerCase();
  if (slug.includes('moon') || slug.includes('tea-kettle')) return 0;
  if (slug.includes('titanic') || slug.includes('tesla')) return 1;
  if (slug.includes('alexandria') || slug.includes('library')) return 2;
  return 10;
}

function upsertEditionList(list: Edition[], incoming: Edition, prepend = false): Edition[] {
  const index = list.findIndex((item) => item.id === incoming.id);
  if (index >= 0) {
    const next = [...list];
    next[index] = { ...next[index], ...incoming };
    return next;
  }
  return prepend ? [incoming, ...list] : [...list, incoming];
}

const UPVOTED_STORAGE_KEY = 'alt-press-upvoted-editions';

function subscribeToUpvoteStorage(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener('alt-press-upvotes-changed', callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener('alt-press-upvotes-changed', callback);
  };
}

function getUpvoteStorageSnapshot(): string {
  try {
    return window.localStorage.getItem(UPVOTED_STORAGE_KEY) ?? '[]';
  } catch {
    return '[]';
  }
}

function getUpvoteStorageServerSnapshot(): string {
  return '[]';
}

export function PressWorkspace({
  initialEdition,
  initialFeaturedRoots,
  initialRecentEditions,
  initialTimelineTree,
  initialLetters,
  initialStats,
}: PressWorkspaceProps) {
  const [activeEdition, setActiveEdition] = useState<Edition>(initialEdition);
  const [timelineTree, setTimelineTree] = useState<Edition[]>(
    initialTimelineTree.length > 0 ? initialTimelineTree : [initialEdition]
  );
  const [featuredRoots, setFeaturedRoots] = useState<Edition[]>(initialFeaturedRoots);
  const [recentEditions, setRecentEditions] = useState<Edition[]>(initialRecentEditions);
  const [letters, setLetters] = useState<LetterToEditor[]>(initialLetters);
  const [stats, setStats] = useState(initialStats);

  const [branchingSlug, setBranchingSlug] = useState<string | null>(null);
  const [loadingMilestoneSlug, setLoadingMilestoneSlug] = useState<string | null>(null);
  const [lettersOpen, setLettersOpen] = useState<boolean>(false);
  const [sessionUpvotedIds, setSessionUpvotedIds] = useState<Set<string>>(() => new Set());
  const storedUpvotedRaw = useSyncExternalStore(
    subscribeToUpvoteStorage,
    getUpvoteStorageSnapshot,
    getUpvoteStorageServerSnapshot
  );
  const upvotedIds = useMemo(() => {
    const next = new Set(sessionUpvotedIds);
    try {
      const parsed = JSON.parse(storedUpvotedRaw) as unknown;
      if (Array.isArray(parsed)) {
        for (const x of parsed) {
          if (typeof x === 'string') next.add(x);
        }
      }
    } catch {
      // Ignore malformed storage data
    }
    return next;
  }, [sessionUpvotedIds, storedUpvotedRaw]);

  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [drawerTab, setDrawerTab] = useState<'tree' | 'archive'>('tree');
  const [composerOpen, setComposerOpen] = useState<boolean>(false);
  const [isSwitchingRoot, setIsSwitchingRoot] = useState<boolean>(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const knownEditionIdsRef = useRef<Set<string>>(
    new Set([
      initialEdition.id,
      ...initialTimelineTree.map((e) => e.id),
      ...initialFeaturedRoots.map((e) => e.id),
      ...initialRecentEditions.map((e) => e.id),
    ])
  );
  const activeEditionRef = useRef<Edition>(activeEdition);
  const timelineTreeRef = useRef<Edition[]>(timelineTree);
  const viewedOnMountRef = useRef<string | null>(null);
  const broadsheetTopRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    activeEditionRef.current = activeEdition;
  }, [activeEdition]);

  useEffect(() => {
    timelineTreeRef.current = timelineTree;
  }, [timelineTree]);

  const openDrawer = useCallback((tab: 'tree' | 'archive') => {
    setDrawerTab(tab);
    setDrawerOpen(true);
  }, []);

  const recordEditionView = useCallback((editionId: string) => {
    fetch(`/api/editions/${encodeURIComponent(editionId)}/view`, {
      method: 'POST',
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { views_count?: number } | null) => {
        if (!data || typeof data.views_count !== 'number') return;
        const viewsCount = data.views_count;
        setActiveEdition((curr) =>
          curr.id === editionId ? { ...curr, views_count: viewsCount } : curr
        );
        setTimelineTree((prev) =>
          prev.map((item) =>
            item.id === editionId ? { ...item, views_count: viewsCount } : item
          )
        );
        setRecentEditions((prev) =>
          prev.map((item) =>
            item.id === editionId ? { ...item, views_count: viewsCount } : item
          )
        );
        setFeaturedRoots((prev) =>
          prev.map((item) =>
            item.id === editionId ? { ...item, views_count: viewsCount } : item
          )
        );
      })
      .catch(() => {
        // Non-blocking telemetry
      });
  }, []);

  // Increment initial edition view once on client mount
  useEffect(() => {
    if (viewedOnMountRef.current === initialEdition.id) return;
    viewedOnMountRef.current = initialEdition.id;
    recordEditionView(initialEdition.id);
  }, [initialEdition.id, recordEditionView]);

  const hydrateEditionTreeAndLetters = useCallback(
    async (identifier: string, showLoader: boolean) => {
      if (showLoader) setIsSwitchingRoot(true);
      try {
        const res = await fetch(`/api/editions/${encodeURIComponent(identifier)}/tree`, {
          cache: 'no-store',
        });
        if (!res.ok) return;
        const data = (await res.json()) as {
          edition?: Edition;
          tree?: Edition[];
          letters?: LetterToEditor[];
        };

        if (data.edition) {
          knownEditionIdsRef.current.add(data.edition.id);
          if (
            activeEditionRef.current.id === data.edition.id ||
            activeEditionRef.current.slug === identifier
          ) {
            setActiveEdition(data.edition);
            if (Array.isArray(data.tree) && data.tree.length > 0) {
              for (const node of data.tree) knownEditionIdsRef.current.add(node.id);
              setTimelineTree(data.tree);
            }
            if (Array.isArray(data.letters)) {
              setLetters(data.letters);
            }
          }
        }
      } catch {
        // Keep optimistic UI if refresh fails
      } finally {
        if (showLoader) setIsSwitchingRoot(false);
      }
    },
    []
  );

  const scrollToMasthead = useCallback(() => {
    if (typeof window === 'undefined') return;
    if (broadsheetTopRef.current) {
      const top = broadsheetTopRef.current.getBoundingClientRect().top + window.scrollY - 64;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleNavigateEdition = useCallback(
    (
      target: Edition,
      options?: {
        skipPushState?: boolean;
        scrollTarget?: 'top' | 'masthead' | 'none';
      }
    ) => {
      setErrorBanner(null);
      setLettersOpen(false);
      knownEditionIdsRef.current.add(target.id);

      const currentTree = timelineTreeRef.current;
      const inLocalTree = currentTree.some((item) => item.id === target.id);
      const targetRootId = target.root_edition_id ?? target.id;
      const currentRootId =
        activeEditionRef.current.root_edition_id ?? activeEditionRef.current.id;
      const sameRoot = inLocalTree || targetRootId === currentRootId;

      setActiveEdition(target);

      if (!sameRoot) {
        setTimelineTree([target]);
        setLetters([]);
      } else if (!inLocalTree) {
        setTimelineTree((prev) => upsertEditionList(prev, target));
      }

      if (!options?.skipPushState && typeof window !== 'undefined') {
        const nextUrl = `/edition/${encodeURIComponent(target.slug)}`;
        if (window.location.pathname !== nextUrl) {
          window.history.pushState({ slug: target.slug }, '', nextUrl);
        }
        document.title = `${target.lead_headline} (${target.edition_date}) — The Alternate Press`;
      }

      const scrollMode = options?.scrollTarget ?? 'top';
      if (scrollMode === 'masthead') {
        scrollToMasthead();
      } else if (scrollMode === 'top' && typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }

      recordEditionView(target.id);
      void hydrateEditionTreeAndLetters(target.id, !sameRoot);
    },
    [hydrateEditionTreeAndLetters, recordEditionView, scrollToMasthead]
  );

  // Browser back/forward navigation across pushState edition URLs
  useEffect(() => {
    const handlePopState = () => {
      const pathname = window.location.pathname;
      const match = pathname.match(/^\/edition\/([^/]+)$/);
      const slug = match ? decodeURIComponent(match[1]) : initialEdition.slug;

      const known =
        timelineTreeRef.current.find((e) => e.slug === slug) ??
        recentEditions.find((e) => e.slug === slug) ??
        featuredRoots.find((e) => e.slug === slug);

      if (known) {
        handleNavigateEdition(known, { skipPushState: true });
      } else {
        void (async () => {
          setIsSwitchingRoot(true);
          try {
            const res = await fetch(`/api/editions/${encodeURIComponent(slug)}/tree`, {
              cache: 'no-store',
            });
            if (!res.ok) return;
            const data = (await res.json()) as {
              edition?: Edition;
              tree?: Edition[];
              letters?: LetterToEditor[];
            };
            if (data.edition) {
              setActiveEdition(data.edition);
              setTimelineTree(
                Array.isArray(data.tree) && data.tree.length > 0 ? data.tree : [data.edition]
              );
              setLetters(Array.isArray(data.letters) ? data.letters : []);
              setLettersOpen(false);
              document.title = `${data.edition.lead_headline} (${data.edition.edition_date}) — The Alternate Press`;
            }
          } finally {
            setIsSwitchingRoot(false);
          }
        })();
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [featuredRoots, handleNavigateEdition, initialEdition.slug, recentEditions]);

  // Realtime handler for Supabase editions broadcasts
  const handleEditionBroadcast = useCallback(
    (incoming: Edition, eventType: 'INSERT' | 'UPDATE') => {
      const isNewToClient = !knownEditionIdsRef.current.has(incoming.id);
      knownEditionIdsRef.current.add(incoming.id);

      setRecentEditions((prev) =>
        upsertEditionList(prev, incoming, eventType === 'INSERT').slice(0, 30)
      );

      if (incoming.parent_edition_id === null) {
        setFeaturedRoots((prev) => upsertEditionList(prev, incoming));
      }

      if (eventType === 'INSERT' && isNewToClient) {
        setStats((prev) => ({
          totalEditions: prev.totalEditions + 1,
          totalRoots:
            incoming.parent_edition_id === null ? prev.totalRoots + 1 : prev.totalRoots,
          totalBranches:
            incoming.parent_edition_id !== null ? prev.totalBranches + 1 : prev.totalBranches,
        }));
      }

      const currentRootId =
        activeEditionRef.current.root_edition_id ?? activeEditionRef.current.id;
      const incomingRootId = incoming.root_edition_id ?? incoming.id;

      if (incomingRootId === currentRootId) {
        setTimelineTree((prev) => upsertEditionList(prev, incoming));
      }

      if (incoming.id === activeEditionRef.current.id) {
        setActiveEdition((curr) => ({ ...curr, ...incoming }));
      }
    },
    []
  );

  const liveWire = useLiveWire({
    initialEditions: recentEditions,
    activeEditionId: activeEdition.id,
    onEditionBroadcast: handleEditionBroadcast,
  });

  // Root edition & ripple-to-2026 metadata
  const activeRootId = activeEdition.root_edition_id ?? activeEdition.id;

  const rootEdition = useMemo(() => {
    return (
      timelineTree.find((e) => e.id === activeRootId) ??
      timelineTree.find((e) => e.parent_edition_id === null) ??
      featuredRoots.find((e) => e.id === activeRootId) ??
      activeEdition
    );
  }, [activeEdition, activeRootId, featuredRoots, timelineTree]);

  const milestones = useMemo<RippleMilestone[]>(() => {
    if (Array.isArray(rootEdition.ripple_timeline) && rootEdition.ripple_timeline.length > 0) {
      return rootEdition.ripple_timeline;
    }
    if (
      Array.isArray(activeEdition.ripple_timeline) &&
      activeEdition.ripple_timeline.length > 0
    ) {
      return activeEdition.ripple_timeline;
    }
    return [];
  }, [activeEdition.ripple_timeline, rootEdition.ripple_timeline]);

  const worldIn2026 = useMemo(() => {
    const candidate = rootEdition.world_in_2026 ?? activeEdition.world_in_2026 ?? null;
    if (
      candidate &&
      typeof candidate.headline === 'string' &&
      candidate.headline.trim().length > 0
    ) {
      return candidate;
    }
    return null;
  }, [activeEdition.world_in_2026, rootEdition.world_in_2026]);

  const milestone2026 = useMemo(
    () => milestones.find((m) => m.year === 2026) ?? null,
    [milestones]
  );

  const printedMilestoneSlugs = useMemo(() => {
    const slugs = new Set<string>();
    const printedYears = new Set(timelineTree.map((e) => e.edition_year));

    if (milestones[0]) {
      slugs.add(milestones[0].slug);
    }

    for (const ed of timelineTree) {
      if (ed.parent_headline_slug) {
        slugs.add(ed.parent_headline_slug);
      }
    }

    for (const m of milestones) {
      if (m.year === rootEdition.edition_year || printedYears.has(m.year)) {
        slugs.add(m.slug);
      }
    }

    return Array.from(slugs);
  }, [milestones, rootEdition.edition_year, timelineTree]);

  // Derived ancestor breadcrumb chain (root -> ... -> parent, excluding active)
  const ancestors = useMemo(() => {
    const byId = new Map(timelineTree.map((item) => [item.id, item]));
    const chain: Edition[] = [];
    const visited = new Set<string>([activeEdition.id]);
    let cursorId = activeEdition.parent_edition_id;

    while (cursorId && !visited.has(cursorId) && chain.length < 12) {
      const parent = byId.get(cursorId);
      if (!parent) break;
      visited.add(parent.id);
      chain.unshift(parent);
      cursorId = parent.parent_edition_id;
    }

    return chain;
  }, [activeEdition, timelineTree]);

  // Derived map of already-printed child editions keyed by parent_headline_slug
  const childrenByHeadline = useMemo(() => {
    const map: Record<string, Edition> = {};
    for (const node of timelineTree) {
      if (node.parent_edition_id === activeEdition.id && node.parent_headline_slug) {
        map[node.parent_headline_slug] = node;
      }
    }
    return map;
  }, [activeEdition.id, timelineTree]);

  // Select any milestone along the Ripple Timeline (0ms if already loaded in timelineTree!)
  const handleSelectMilestone = useCallback(
    async (milestone: RippleMilestone) => {
      if (loadingMilestoneSlug || branchingSlug) return;
      setErrorBanner(null);

      // 0ms local lookup in timelineTree
      if (milestone.year === rootEdition.edition_year) {
        if (activeEdition.id !== rootEdition.id) {
          handleNavigateEdition(rootEdition, { scrollTarget: 'masthead' });
        } else {
          scrollToMasthead();
        }
        return;
      }

      const localMatch =
        timelineTreeRef.current.find((e) => e.parent_headline_slug === milestone.slug) ??
        timelineTreeRef.current.find((e) => e.edition_year === milestone.year);

      if (localMatch) {
        if (activeEdition.id !== localMatch.id) {
          handleNavigateEdition(localMatch, { scrollTarget: 'masthead' });
        } else {
          scrollToMasthead();
        }
        return;
      }

      setLoadingMilestoneSlug(milestone.slug);
      try {
        const res = await fetch('/api/editions/milestone', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            rootEditionId: rootEdition.id,
            milestoneSlug: milestone.slug,
          }),
        });

        const data = (await res.json()) as {
          edition?: Edition;
          cached?: boolean;
          error?: string;
        };

        if (!res.ok || !data.edition) {
          throw new Error(
            data.error ?? `Unable to print the ${milestone.year} edition right now.`
          );
        }

        const edition = data.edition;
        const wasKnown = knownEditionIdsRef.current.has(edition.id);
        knownEditionIdsRef.current.add(edition.id);
        liveWire.markLocalEditionId(edition.id);

        setTimelineTree((prev) => upsertEditionList(prev, edition));
        setRecentEditions((prev) => upsertEditionList(prev, edition, true).slice(0, 30));

        if (!data.cached && !wasKnown) {
          setStats((prev) => ({
            ...prev,
            totalEditions: prev.totalEditions + 1,
            totalBranches: prev.totalBranches + 1,
          }));
        }

        setActiveEdition(edition);
        setLetters([]);
        setLettersOpen(false);

        if (typeof window !== 'undefined') {
          window.history.pushState(
            { slug: edition.slug },
            '',
            `/edition/${encodeURIComponent(edition.slug)}`
          );
          document.title = `${edition.lead_headline} (${edition.edition_date}) — The Alternate Press`;
        }

        scrollToMasthead();
        recordEditionView(edition.id);
        if (data.cached) {
          void hydrateEditionTreeAndLetters(edition.id, false);
        }
      } catch (err) {
        setErrorBanner(
          err instanceof Error
            ? err.message
            : 'Unable to print this milestone edition right now.'
        );
      } finally {
        setLoadingMilestoneSlug(null);
      }
    },
    [
      activeEdition.id,
      branchingSlug,
      handleNavigateEdition,
      hydrateEditionTreeAndLetters,
      liveWire,
      loadingMilestoneSlug,
      recordEditionView,
      rootEdition,
      scrollToMasthead,
    ]
  );

  const handleJumpTo2026 = useCallback(() => {
    if (!milestone2026) return;
    void handleSelectMilestone(milestone2026);
  }, [handleSelectMilestone, milestone2026]);

  const handleBranchStory = useCallback(
    async (story: StoryItem) => {
      if (branchingSlug || loadingMilestoneSlug) return;
      setErrorBanner(null);

      // 0ms jump if already printed in local timeline tree
      const existingChild = childrenByHeadline[story.slug];
      if (existingChild) {
        handleNavigateEdition(existingChild, { scrollTarget: 'masthead' });
        return;
      }

      setBranchingSlug(story.slug);
      try {
        const res = await fetch('/api/editions/branch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            parentEditionId: activeEdition.id,
            headlineSlug: story.slug,
          }),
        });

        const data = (await res.json()) as {
          edition?: Edition;
          cached?: boolean;
          error?: string;
        };

        if (!res.ok || !data.edition) {
          throw new Error(data.error ?? 'Failed to print branched future edition.');
        }

        const child = data.edition;
        const wasAlreadyKnown = knownEditionIdsRef.current.has(child.id);
        knownEditionIdsRef.current.add(child.id);
        liveWire.markLocalEditionId(child.id);

        setTimelineTree((prev) => upsertEditionList(prev, child));
        setRecentEditions((prev) => upsertEditionList(prev, child, true).slice(0, 30));

        if (!data.cached && !wasAlreadyKnown) {
          setStats((prev) => ({
            ...prev,
            totalEditions: prev.totalEditions + 1,
            totalBranches: prev.totalBranches + 1,
          }));
        }

        setActiveEdition(child);
        setLetters([]);
        setLettersOpen(false);

        if (typeof window !== 'undefined') {
          window.history.pushState(
            { slug: child.slug },
            '',
            `/edition/${encodeURIComponent(child.slug)}`
          );
          document.title = `${child.lead_headline} (${child.edition_date}) — The Alternate Press`;
        }

        scrollToMasthead();
        recordEditionView(child.id);
        if (data.cached) {
          void hydrateEditionTreeAndLetters(child.id, false);
        }
      } catch (err) {
        setErrorBanner(
          err instanceof Error ? err.message : 'Unable to print this future branch right now.'
        );
      } finally {
        setBranchingSlug(null);
      }
    },
    [
      activeEdition.id,
      branchingSlug,
      childrenByHeadline,
      handleNavigateEdition,
      hydrateEditionTreeAndLetters,
      liveWire,
      loadingMilestoneSlug,
      recordEditionView,
      scrollToMasthead,
    ]
  );

  const handleUpvote = useCallback(async () => {
    const editionId = activeEdition.id;
    if (upvotedIds.has(editionId)) return;

    const nextUpvoted = new Set(upvotedIds);
    nextUpvoted.add(editionId);
    setSessionUpvotedIds((prev) => {
      const merged = new Set(prev);
      merged.add(editionId);
      return merged;
    });

    try {
      window.localStorage.setItem(
        UPVOTED_STORAGE_KEY,
        JSON.stringify(Array.from(nextUpvoted).slice(-100))
      );
      window.dispatchEvent(new Event('alt-press-upvotes-changed'));
    } catch {
      // Ignore storage errors
    }

    const optimisticCount = activeEdition.upvotes_count + 1;
    const applyUpvote = (count: number) => {
      setActiveEdition((curr) =>
        curr.id === editionId ? { ...curr, upvotes_count: count } : curr
      );
      setTimelineTree((prev) =>
        prev.map((item) =>
          item.id === editionId ? { ...item, upvotes_count: count } : item
        )
      );
      setRecentEditions((prev) =>
        prev.map((item) =>
          item.id === editionId ? { ...item, upvotes_count: count } : item
        )
      );
      setFeaturedRoots((prev) =>
        prev.map((item) =>
          item.id === editionId ? { ...item, upvotes_count: count } : item
        )
      );
    };

    applyUpvote(optimisticCount);

    try {
      const res = await fetch(`/api/editions/${encodeURIComponent(editionId)}/upvote`, {
        method: 'POST',
      });
      if (res.ok) {
        const data = (await res.json()) as { upvotes_count?: number };
        if (typeof data.upvotes_count === 'number') {
          applyUpvote(data.upvotes_count);
        }
      }
    } catch {
      // Keep optimistic count
    }
  }, [activeEdition.id, activeEdition.upvotes_count, upvotedIds]);

  const handleEditionCreated = useCallback(
    (edition: Edition, cached: boolean) => {
      const wasKnown = knownEditionIdsRef.current.has(edition.id);
      knownEditionIdsRef.current.add(edition.id);
      liveWire.markLocalEditionId(edition.id);

      setRecentEditions((prev) => upsertEditionList(prev, edition, true).slice(0, 30));
      if (edition.parent_edition_id === null) {
        setFeaturedRoots((prev) => upsertEditionList(prev, edition));
      }
      if (!cached && !wasKnown) {
        setStats((prev) => ({
          ...prev,
          totalEditions: prev.totalEditions + 1,
          totalRoots: prev.totalRoots + 1,
        }));
      }

      handleNavigateEdition(edition, { scrollTarget: 'top' });
    },
    [handleNavigateEdition, liveWire]
  );

  const handleLetterReceived = useCallback((letter: LetterToEditor) => {
    setLetters((prev) => {
      if (prev.some((l) => l.id === letter.id)) return prev;
      return [letter, ...prev];
    });
  }, []);

  // Build clean 3-pill era selector (1969 · Moon, 1912 · Titanic, 48 BC · Alexandria + active custom root)
  const chroniclePills = useMemo(() => {
    const seeded = featuredRoots
      .filter((r) => r.is_featured)
      .sort((a, b) => getSeededSortRank(a) - getSeededSortRank(b))
      .slice(0, 3);
    const primary = seeded.length > 0 ? seeded : featuredRoots.slice(0, 3);

    if (rootEdition && !primary.some((p) => p.id === rootEdition.id)) {
      return [...primary, rootEdition];
    }
    return primary;
  }, [featuredRoots, rootEdition]);

  return (
    <div
      data-era={activeEdition.era_style}
      className="desk-backdrop min-h-screen flex flex-col text-[var(--ink-primary)] transition-colors duration-300"
    >
      {/* 1. Single Calm Navigation Bar */}
      <header
        className="sticky top-0 z-40 border-b border-[var(--rule-strong)]/80 backdrop-blur-md"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--paper-bg) 94%, transparent)',
        }}
      >
        <div className="max-w-[1320px] mx-auto px-3 sm:px-5 lg:px-6 min-h-14 py-2 flex flex-wrap items-center justify-between gap-3">
          {/* Left: Crisp Wordmark */}
          <button
            type="button"
            onClick={() => {
              const defaultRoot = chroniclePills[0];
              if (defaultRoot && defaultRoot.id !== activeEdition.id) {
                handleNavigateEdition(defaultRoot, { scrollTarget: 'top' });
              } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            className="flex items-center gap-2 text-left group cursor-pointer"
          >
            <span className="font-[family-name:var(--font-headline)] text-base sm:text-[17px] font-black tracking-[0.06em] uppercase text-[var(--ink-primary)] group-hover:text-[var(--accent)] transition-colors">
              The Alternate Press
            </span>
          </button>

          {/* Center: Clean 3-Pill Era Selector */}
          <nav
            aria-label="Featured Historical Eras"
            className="order-3 md:order-2 w-full md:w-auto flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pb-0.5 md:pb-0"
          >
            {chroniclePills.map((root) => {
              const isActiveRoot = root.id === activeRootId;
              return (
                <button
                  key={root.id}
                  type="button"
                  onClick={() => handleNavigateEdition(root, { scrollTarget: 'top' })}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1 border font-[family-name:var(--font-mono)] text-[11px] tracking-wide transition-colors cursor-pointer ${
                    isActiveRoot
                      ? 'bg-[var(--ink-primary)] text-[var(--paper-bg)] border-[var(--ink-primary)] font-semibold'
                      : 'bg-transparent hover:bg-[var(--paper-elevated)] border-[var(--rule-hairline)] hover:border-[var(--rule-strong)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                  title={`${root.divergence_date}: ${root.divergence_event}`}
                >
                  <span
                    className={
                      isActiveRoot ? 'text-amber-300' : 'text-[var(--accent)] font-semibold'
                    }
                  >
                    {formatPillYear(root.edition_year)}
                  </span>
                  <span className="opacity-45">·</span>
                  <span>{getChroniclePillLabel(root)}</span>
                  {!root.is_featured && <Sparkles className="w-3 h-3 text-amber-400" />}
                </button>
              );
            })}
          </nav>

          {/* Right: Live Wire Badge + Primary Rewrite History CTA */}
          <div className="order-2 md:order-3 flex items-center gap-2">
            <LiveWireBadge
              onlineReaders={liveWire.onlineReaders}
              realtimeStatus={liveWire.realtimeStatus}
              hasFreshDispatch={liveWire.freshIds.size > 0}
              onClick={() => openDrawer('archive')}
            />

            <button
              type="button"
              onClick={() => setComposerOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] border border-[var(--accent)] font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.1em] font-semibold transition-colors cursor-pointer"
            >
              <Feather className="w-3.5 h-3.5" />
              <span>Rewrite History</span>
            </button>
          </div>
        </div>

        {(isSwitchingRoot || Boolean(loadingMilestoneSlug)) && (
          <div className="h-0.5 w-full bg-black/10 overflow-hidden">
            <div className="h-full w-1/3 bg-[var(--accent)] animate-pulse" />
          </div>
        )}
      </header>

      {/* Transient Error Banner */}
      {errorBanner && (
        <div className="max-w-[1320px] w-full mx-auto px-2 sm:px-4 lg:px-6 pt-4">
          <div
            role="alert"
            className="p-3 bg-red-950/10 border border-[var(--accent)] text-[var(--accent)] flex items-center justify-between gap-3 text-sm font-[family-name:var(--font-body)]"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorBanner(null)}
              className="p-1 hover:bg-red-900/10 cursor-pointer"
              aria-label="Dismiss error"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* 2. Guided Vertical Reading Flow */}
      <main className="flex-1 pb-8">
        {/* 2a. Premise + Horizontal Ripple Timeline (Divergence → ... → 2026 Today) */}
        <RippleTimelineBar
          rootEdition={rootEdition}
          activeEdition={activeEdition}
          milestones={milestones}
          worldIn2026={worldIn2026}
          printedMilestoneSlugs={printedMilestoneSlugs}
          loadingMilestoneSlug={loadingMilestoneSlug}
          onSelectMilestone={handleSelectMilestone}
        />

        {/* 2b. Pure Uncluttered Broadsheet Front Page */}
        <div ref={broadsheetTopRef}>
          <BroadsheetFrontPage
            edition={activeEdition}
            ancestors={ancestors}
            childrenByHeadline={childrenByHeadline}
            branchingSlug={branchingSlug}
            hasUpvoted={upvotedIds.has(activeEdition.id)}
            lettersCount={letters.length}
            lettersOpen={lettersOpen}
            treeCount={timelineTree.length}
            has2026Milestone={Boolean(milestone2026)}
            loading2026={Boolean(
              milestone2026 && loadingMilestoneSlug === milestone2026.slug
            )}
            onBranchStory={handleBranchStory}
            onJumpTo2026={handleJumpTo2026}
            onNavigateEdition={(ed) =>
              handleNavigateEdition(ed, { scrollTarget: 'masthead' })
            }
            onUpvote={handleUpvote}
            onToggleLetters={() => setLettersOpen((open) => !open)}
            onOpenTree={() => openDrawer('tree')}
          />
        </div>

        {/* 2c. Progressive-Disclosure Letters to the Editor (collapsed by default) */}
        <LettersDispatch
          key={activeEdition.id}
          editionId={activeEdition.id}
          editionDate={activeEdition.edition_date}
          masthead={activeEdition.masthead}
          initialLetters={letters}
          isOpen={lettersOpen}
          onClose={() => setLettersOpen(false)}
          onLetterReceived={handleLetterReceived}
        />
      </main>

      {/* 3. Quiet Understated Colophon Footer */}
      <footer className="border-t border-[var(--rule-hairline)] bg-[var(--paper-bg)]/80">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
          <span>The Alternate Press · Branching Alternate-History Archive</span>
          <span className="tabular-nums">
            Powered by Supabase Postgres &amp; Realtime · {stats.totalEditions} Editions Archived
          </span>
        </div>
      </footer>

      {/* 4. Chronicle Tree & Live Wire Archive Drawer */}
      <TimelineTreeDrawer
        key={`${drawerTab}-${drawerOpen ? 'open' : 'closed'}`}
        isOpen={drawerOpen}
        initialTab={drawerTab}
        onClose={() => setDrawerOpen(false)}
        activeEdition={activeEdition}
        timelineTree={timelineTree}
        wireEditions={liveWire.wireEditions}
        featuredRoots={featuredRoots}
        onlineReaders={liveWire.onlineReaders}
        realtimeStatus={liveWire.realtimeStatus}
        freshIds={liveWire.freshIds}
        totalEditionsCount={stats.totalEditions}
        onSelectEdition={(ed) => handleNavigateEdition(ed, { scrollTarget: 'top' })}
        onOpenComposer={() => setComposerOpen(true)}
      />

      {/* 5. The Divergence Desk Modal */}
      <DivergenceComposer
        isOpen={composerOpen}
        onClose={() => setComposerOpen(false)}
        onEditionCreated={handleEditionCreated}
      />

      {/* 6. Unobtrusive Corner Toast ONLY when another visitor prints a new edition */}
      <BreakingDispatchToast
        edition={liveWire.breakingToast}
        onSelectEdition={(ed) => handleNavigateEdition(ed, { scrollTarget: 'top' })}
        onDismiss={liveWire.dismissBreakingToast}
      />
    </div>
  );
}
