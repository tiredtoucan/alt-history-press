'use client';

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import {
  GitBranch,
  Plus,
  Database,
  Radio,
  Sparkles,
  AlertCircle,
  X,
} from 'lucide-react';
import { BroadsheetFrontPage } from '@/components/BroadsheetFrontPage';
import { LiveWireTicker } from '@/components/LiveWireTicker';
import { TimelineTreeDrawer } from '@/components/TimelineTreeDrawer';
import { DivergenceComposer } from '@/components/DivergenceComposer';
import { LettersDispatch } from '@/components/LettersDispatch';
import type { Edition, LetterToEditor, StoryItem } from '@/types/newspaper';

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
  if (slug.includes('moon') || slug.includes('tea-kettle')) return 'Moon Tea';
  if (slug.includes('alexandria') || slug.includes('library')) return 'Library Saved';
  if (slug.includes('titanic') || slug.includes('tesla')) return 'Titanic Radar';

  const words = root.lead_headline
    .replace(/[^a-zA-Z0-9\s'-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  return words.slice(0, 3).join(' ') || root.masthead;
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
  const [isCachedHit, setIsCachedHit] = useState<boolean>(true);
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
  const [treeDrawerOpen, setTreeDrawerOpen] = useState<boolean>(false);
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

  useEffect(() => {
    activeEditionRef.current = activeEdition;
  }, [activeEdition]);

  useEffect(() => {
    timelineTreeRef.current = timelineTree;
  }, [timelineTree]);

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
        // Non-blocking telemetry failure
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
          // Only apply if user hasn't navigated elsewhere during fetch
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

  const handleNavigateEdition = useCallback(
    (
      target: Edition,
      options?: { isCached?: boolean; skipPushState?: boolean; skipScroll?: boolean }
    ) => {
      setErrorBanner(null);
      knownEditionIdsRef.current.add(target.id);

      const currentTree = timelineTreeRef.current;
      const inLocalTree = currentTree.some((item) => item.id === target.id);
      const targetRootId = target.root_edition_id ?? target.id;
      const currentRootId =
        activeEditionRef.current.root_edition_id ?? activeEditionRef.current.id;
      const sameRoot = inLocalTree || targetRootId === currentRootId;

      setActiveEdition(target);
      setIsCachedHit(options?.isCached ?? true);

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

      if (!options?.skipScroll && typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }

      recordEditionView(target.id);
      void hydrateEditionTreeAndLetters(target.id, !sameRoot);
    },
    [hydrateEditionTreeAndLetters, recordEditionView]
  );

  // Support browser back/forward navigation across pushState edition URLs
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
        handleNavigateEdition(known, { isCached: true, skipPushState: true });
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
              setIsCachedHit(true);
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

  const handleBranchStory = useCallback(
    async (story: StoryItem) => {
      if (branchingSlug) return;
      setErrorBanner(null);

      // Instant zero-latency jump if already cached in local timeline tree!
      const existingChild = childrenByHeadline[story.slug];
      if (existingChild) {
        handleNavigateEdition(existingChild, { isCached: true });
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

        setTimelineTree((prev) => upsertEditionList(prev, child));
        setRecentEditions((prev) => upsertEditionList(prev, child, true).slice(0, 24));

        if (!data.cached && !wasAlreadyKnown) {
          setStats((prev) => ({
            ...prev,
            totalEditions: prev.totalEditions + 1,
            totalBranches: prev.totalBranches + 1,
          }));
        }

        setActiveEdition(child);
        setIsCachedHit(Boolean(data.cached));
        setLetters([]);

        if (typeof window !== 'undefined') {
          window.history.pushState(
            { slug: child.slug },
            '',
            `/edition/${encodeURIComponent(child.slug)}`
          );
          document.title = `${child.lead_headline} (${child.edition_date}) — The Alternate Press`;
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }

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
      recordEditionView,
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
      // Keep optimistic count on transient failure
    }
  }, [activeEdition.id, activeEdition.upvotes_count, upvotedIds]);

  const handleEditionBroadcast = useCallback(
    (incoming: Edition, eventType: 'INSERT' | 'UPDATE') => {
      const isNewToClient = !knownEditionIdsRef.current.has(incoming.id);
      knownEditionIdsRef.current.add(incoming.id);

      setRecentEditions((prev) =>
        upsertEditionList(prev, incoming, eventType === 'INSERT').slice(0, 24)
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

  const handleEditionCreated = useCallback(
    (edition: Edition, cached: boolean) => {
      const wasKnown = knownEditionIdsRef.current.has(edition.id);
      knownEditionIdsRef.current.add(edition.id);

      setRecentEditions((prev) => upsertEditionList(prev, edition, true).slice(0, 24));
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

      handleNavigateEdition(edition, { isCached: cached });
    },
    [handleNavigateEdition]
  );

  const activeRootId = activeEdition.root_edition_id ?? activeEdition.id;

  // Build concise Featured Chronicle Pills (3 primary featured eras + active custom root if outside featured list)
  const chroniclePills = useMemo(() => {
    const seeded = featuredRoots.filter((r) => r.is_featured).slice(0, 3);
    const primary = seeded.length > 0 ? seeded : featuredRoots.slice(0, 3);
    const activeRoot =
      timelineTree.find((e) => e.id === activeRootId) ??
      featuredRoots.find((e) => e.id === activeRootId) ??
      (activeEdition.parent_edition_id === null ? activeEdition : null);

    if (activeRoot && !primary.some((p) => p.id === activeRoot.id)) {
      return [...primary, activeRoot];
    }
    return primary;
  }, [activeEdition, activeRootId, featuredRoots, timelineTree]);

  return (
    <div
      data-era={activeEdition.era_style}
      className="desk-backdrop min-h-screen flex flex-col text-[var(--ink-primary)] transition-colors duration-300"
    >
      {/* 1. Supabase Realtime Live Wire & Online Presence Ticker */}
      <div className="sticky top-0 z-40">
        <LiveWireTicker
          initialEditions={recentEditions}
          activeEditionId={activeEdition.id}
          totalEditionsCount={stats.totalEditions}
          onSelectEdition={(ed) => handleNavigateEdition(ed, { isCached: true })}
          onEditionBroadcast={handleEditionBroadcast}
        />

        {/* 2. Archival Navigation Bar */}
        <header
          className="border-b-2 border-[var(--rule-strong)] backdrop-blur-md"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--paper-bg) 95%, transparent)',
          }}
        >
          <div className="max-w-[1320px] mx-auto px-3 sm:px-5 lg:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
            {/* Brand Lockup */}
            <button
              type="button"
              onClick={() => {
                const defaultRoot = chroniclePills[0];
                if (defaultRoot && defaultRoot.id !== activeEdition.id) {
                  handleNavigateEdition(defaultRoot, { isCached: true });
                } else {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
              className="flex items-center gap-2.5 text-left group cursor-pointer"
            >
              <span className="w-8 h-8 flex items-center justify-center border-2 border-[var(--rule-strong)] bg-[var(--ink-primary)] text-[var(--paper-bg)] font-[family-name:var(--font-blackletter)] text-xl leading-none shadow-xs group-hover:bg-[var(--accent)] group-hover:border-[var(--accent)] transition-colors">
                A
              </span>
              <div>
                <span className="block font-[family-name:var(--font-headline)] text-base sm:text-lg font-black tracking-tight uppercase leading-none text-[var(--ink-primary)]">
                  The Alternate Press
                </span>
                <span className="hidden sm:block font-[family-name:var(--font-mono)] text-[9px] uppercase tracking-[0.18em] text-[var(--ink-muted)] mt-0.5">
                  Branching Chronicle Archive
                </span>
              </div>
            </button>

            {/* Featured Chronicle Pills */}
            <nav
              aria-label="Featured Historical Timelines"
              className="order-3 lg:order-2 w-full lg:w-auto flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pb-0.5 lg:pb-0"
            >
              <span className="hidden xl:inline font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)] mr-1">
                Eras:
              </span>
              {chroniclePills.map((root) => {
                const isActiveRoot = root.id === activeRootId;
                return (
                  <button
                    key={root.id}
                    type="button"
                    onClick={() => handleNavigateEdition(root, { isCached: true })}
                    className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 border font-[family-name:var(--font-mono)] text-[11px] tracking-wide transition-all cursor-pointer ${
                      isActiveRoot
                        ? 'bg-[var(--ink-primary)] text-[var(--paper-bg)] border-[var(--ink-primary)] font-semibold'
                        : 'bg-[var(--paper-elevated)]/85 hover:bg-[var(--paper-elevated)] border-[var(--rule-hairline)] hover:border-[var(--rule-strong)] text-[var(--ink-primary)]'
                    }`}
                    title={`${root.divergence_date}: ${root.divergence_event}`}
                  >
                    <span className={isActiveRoot ? 'text-amber-300' : 'text-[var(--accent)] font-semibold'}>
                      {formatPillYear(root.edition_year)}
                    </span>
                    <span className="opacity-45">·</span>
                    <span>{getChroniclePillLabel(root)}</span>
                    {!root.is_featured && (
                      <Sparkles className="w-3 h-3 text-amber-400" />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Primary Actions */}
            <div className="order-2 lg:order-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTreeDrawerOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[var(--rule-strong)]/60 hover:border-[var(--rule-strong)] bg-[var(--paper-elevated)] hover:bg-[var(--ink-primary)] hover:text-[var(--paper-bg)] font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-wider font-semibold transition-colors cursor-pointer"
              >
                <GitBranch className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Timeline Tree</span>
                <span className="sm:hidden">Tree</span>
                <span className="ml-0.5 px-1.5 py-0.2 bg-[var(--accent-soft)] text-[var(--accent)] text-[10px] rounded-[2px] tabular-nums font-bold">
                  {timelineTree.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setComposerOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] border border-[var(--accent)] font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.12em] font-semibold transition-colors cursor-pointer shadow-xs"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Rewrite History</span>
              </button>
            </div>
          </div>

          {isSwitchingRoot && (
            <div className="h-0.5 w-full bg-black/10 overflow-hidden">
              <div className="h-full w-1/3 bg-[var(--accent)] animate-pulse" />
            </div>
          )}
        </header>
      </div>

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

      {/* 3. Main Broadsheet Front Page */}
      <main className="flex-1 pb-6">
        <BroadsheetFrontPage
          edition={activeEdition}
          ancestors={ancestors}
          childrenByHeadline={childrenByHeadline}
          branchingSlug={branchingSlug}
          isCachedHit={isCachedHit}
          hasUpvoted={upvotedIds.has(activeEdition.id)}
          onBranchStory={handleBranchStory}
          onNavigateEdition={(ed) => handleNavigateEdition(ed, { isCached: true })}
          onUpvote={handleUpvote}
          onOpenTree={() => setTreeDrawerOpen(true)}
          onOpenComposer={() => setComposerOpen(true)}
          treeCount={timelineTree.length}
        />

        {/* 4. Below-the-Fold Real-Time Letters to the Editor */}
        <LettersDispatch
          key={activeEdition.id}
          editionId={activeEdition.id}
          editionDate={activeEdition.edition_date}
          masthead={activeEdition.masthead}
          initialLetters={letters}
        />
      </main>

      {/* 5. Archival Colophon Footer */}
      <footer className="mt-8 border-t-2 border-[var(--rule-strong)] bg-[var(--paper-bg)]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <p className="font-[family-name:var(--font-headline)] text-base font-black uppercase tracking-wide text-[var(--ink-primary)]">
              The Alternate Press — Multiverse Broadsheet Archive
            </p>
            <p className="mt-1 font-[family-name:var(--font-body)] text-xs sm:text-sm text-[var(--ink-muted)]">
              Every alternate timeline and branched future is typeset once, cached forever, and streamed live across all readers.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 font-[family-name:var(--font-mono)] text-[10px] sm:text-[11px] uppercase tracking-wider">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-[var(--rule-hairline)] bg-[var(--paper-elevated)] text-[var(--ink-primary)]">
              <Database className="w-3.5 h-3.5 text-[var(--archive-green)]" />
              <span>Powered by Supabase Postgres &amp; Realtime</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-[var(--rule-hairline)] bg-[var(--paper-elevated)] text-[var(--ink-primary)] tabular-nums">
              <Radio className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>
                {stats.totalEditions} Editions · {stats.totalRoots} Timelines · {stats.totalBranches} Branches
              </span>
            </span>
          </div>
        </div>
      </footer>

      {/* 6. Multiverse Chronicle Tree Drawer */}
      <TimelineTreeDrawer
        isOpen={treeDrawerOpen}
        onClose={() => setTreeDrawerOpen(false)}
        activeEdition={activeEdition}
        timelineTree={timelineTree}
        recentEditions={recentEditions}
        featuredRoots={featuredRoots}
        onSelectEdition={(ed) => handleNavigateEdition(ed, { isCached: true })}
        onOpenComposer={() => setComposerOpen(true)}
      />

      {/* 7. The Divergence Desk Modal */}
      <DivergenceComposer
        isOpen={composerOpen}
        onClose={() => setComposerOpen(false)}
        onEditionCreated={handleEditionCreated}
      />
    </div>
  );
}
