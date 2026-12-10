'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  ArrowUpRight,
  Clock,
  Eye,
  Radio,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { getSupabaseBrowserClient } from '@/lib/supabase';
import type { Edition } from '@/types/newspaper';

export type RealtimeStatus = 'connecting' | 'live' | 'offline';

export interface UseLiveWireOptions {
  initialEditions: Edition[];
  activeEditionId: string;
  onEditionBroadcast: (edition: Edition, eventType: 'INSERT' | 'UPDATE') => void;
}

export interface LiveWireState {
  wireEditions: Edition[];
  onlineReaders: number;
  realtimeStatus: RealtimeStatus;
  freshIds: Set<string>;
  breakingToast: Edition | null;
  dismissBreakingToast: () => void;
  markLocalEditionId: (id: string) => void;
}

function formatYearBadge(year: number): string {
  if (year < 0) return `${Math.abs(year)} BC`;
  if (year > 0 && year < 1000) return `${year} AD`;
  return String(year);
}

function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  if (Number.isNaN(diffMs) || diffMs < 60_000) return 'just now';
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

/**
 * Manages Supabase Realtime `postgres_changes` (`INSERT` & `UPDATE` on `public.editions`)
 * and Supabase Realtime Presence on `'alt-press-newsroom'`.
 */
export function useLiveWire({
  initialEditions,
  activeEditionId,
  onEditionBroadcast,
}: UseLiveWireOptions): LiveWireState {
  const [realtimeEditions, setRealtimeEditions] = useState<Edition[]>([]);
  const [onlineReaders, setOnlineReaders] = useState<number>(1);
  const [realtimeStatus, setRealtimeStatus] = useState<RealtimeStatus>(() =>
    getSupabaseBrowserClient() ? 'connecting' : 'offline'
  );
  const [breakingToast, setBreakingToast] = useState<Edition | null>(null);
  const [freshIds, setFreshIds] = useState<Set<string>>(() => new Set());

  const onBroadcastRef = useRef(onEditionBroadcast);
  const activeEditionIdRef = useRef(activeEditionId);
  const localMutationIdsRef = useRef<Set<string>>(new Set());
  const presenceChannelRef = useRef<
    ReturnType<NonNullable<ReturnType<typeof getSupabaseBrowserClient>>['channel']> | null
  >(null);
  const presenceKeyRef = useRef<string>('');
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    onBroadcastRef.current = onEditionBroadcast;
  }, [onEditionBroadcast]);

  useEffect(() => {
    activeEditionIdRef.current = activeEditionId;
    if (presenceChannelRef.current && presenceKeyRef.current) {
      presenceChannelRef.current
        .track({
          reader_id: presenceKeyRef.current,
          edition_id: activeEditionId,
          updated_at: new Date().toISOString(),
        })
        .catch(() => {
          // Ignore transient presence re-track errors
        });
    }
  }, [activeEditionId]);

  const markLocalEditionId = useCallback((id: string) => {
    localMutationIdsRef.current.add(id);
  }, []);

  const dismissBreakingToast = useCallback(() => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setBreakingToast(null);
  }, []);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    const readerKey =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? `reader-${crypto.randomUUID()}`
        : `reader-${Math.random().toString(36).slice(2, 10)}`;
    presenceKeyRef.current = readerKey;

    const editionsChannel = supabase
      .channel('alt-press-editions-wire')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'editions' },
        (payload) => {
          const incoming = payload.new as Edition | undefined;
          if (!incoming || !incoming.id) return;

          setRealtimeEditions((prev) => {
            const withoutDup = prev.filter((item) => item.id !== incoming.id);
            return [incoming, ...withoutDup].slice(0, 30);
          });

          const isFromSelf =
            localMutationIdsRef.current.has(incoming.id) ||
            activeEditionIdRef.current === incoming.id;

          if (!isFromSelf) {
            setFreshIds((prev) => {
              const next = new Set(prev);
              next.add(incoming.id);
              return next;
            });

            setBreakingToast(incoming);
            if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
            toastTimerRef.current = setTimeout(() => {
              setBreakingToast((current) => (current?.id === incoming.id ? null : current));
            }, 6500);
          }

          onBroadcastRef.current(incoming, 'INSERT');
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'editions' },
        (payload) => {
          const updated = payload.new as Edition | undefined;
          if (!updated || !updated.id) return;

          setRealtimeEditions((prev) => {
            const exists = prev.some((item) => item.id === updated.id);
            if (!exists) return [updated, ...prev].slice(0, 30);
            return prev.map((item) =>
              item.id === updated.id ? { ...item, ...updated } : item
            );
          });

          onBroadcastRef.current(updated, 'UPDATE');
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setRealtimeStatus('live');
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          setRealtimeStatus('offline');
        }
      });

    const presenceChannel = supabase.channel('alt-press-newsroom', {
      config: {
        presence: { key: readerKey },
      },
    });
    presenceChannelRef.current = presenceChannel;

    const syncReadersCount = () => {
      const state = presenceChannel.presenceState();
      const count = Object.keys(state).length;
      setOnlineReaders(Math.max(1, count));
    };

    presenceChannel
      .on('presence', { event: 'sync' }, syncReadersCount)
      .on('presence', { event: 'join' }, syncReadersCount)
      .on('presence', { event: 'leave' }, syncReadersCount)
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await presenceChannel.track({
            reader_id: readerKey,
            edition_id: activeEditionIdRef.current,
            joined_at: new Date().toISOString(),
          });
        }
      });

    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      presenceChannelRef.current = null;
      supabase.removeChannel(editionsChannel);
      supabase.removeChannel(presenceChannel);
    };
  }, []);

  const wireEditions = useMemo(() => {
    const merged = new Map<string, Edition>();
    for (const ed of initialEditions) merged.set(ed.id, ed);
    for (const ed of realtimeEditions) {
      const existing = merged.get(ed.id);
      merged.set(ed.id, existing ? { ...existing, ...ed } : ed);
    }
    return Array.from(merged.values())
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 30);
  }, [initialEditions, realtimeEditions]);

  return {
    wireEditions,
    onlineReaders,
    realtimeStatus,
    freshIds,
    breakingToast,
    dismissBreakingToast,
    markLocalEditionId,
  };
}

export interface LiveWireBadgeProps {
  onlineReaders: number;
  realtimeStatus: RealtimeStatus;
  hasFreshDispatch?: boolean;
  onClick: () => void;
}

/** Compact single-header button showing live Presence count; opens the Live Archive drawer. */
export function LiveWireBadge({
  onlineReaders,
  realtimeStatus,
  hasFreshDispatch = false,
  onClick,
}: LiveWireBadgeProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={`Supabase Realtime Live Wire · ${onlineReaders} ${
        onlineReaders === 1 ? 'reader' : 'readers'
      } currently in the archive`}
      className="inline-flex items-center gap-2 px-2.5 py-1.5 border border-[var(--rule-hairline)] hover:border-[var(--rule-strong)] bg-[var(--paper-elevated)]/80 hover:bg-[var(--paper-elevated)] font-[family-name:var(--font-mono)] text-[11px] tracking-wide text-[var(--ink-primary)] transition-colors cursor-pointer"
    >
      <span className="relative flex h-2 w-2">
        {realtimeStatus !== 'offline' && (
          <span
            className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
              hasFreshDispatch ? 'bg-[var(--accent)]' : 'bg-emerald-500'
            }`}
          />
        )}
        <span
          className={`relative inline-flex rounded-full h-2 w-2 ${
            hasFreshDispatch
              ? 'bg-[var(--accent)]'
              : realtimeStatus === 'live'
              ? 'bg-emerald-600'
              : realtimeStatus === 'connecting'
              ? 'bg-amber-500'
              : 'bg-stone-400'
          }`}
        />
      </span>
      <span className="font-medium">Live Wire</span>
      <span className="text-[var(--ink-muted)] tabular-nums text-[10px]">
        · {onlineReaders}
      </span>
    </button>
  );
}

export interface LiveWireListProps {
  editions: Edition[];
  featuredRoots: Edition[];
  activeEditionId: string;
  onlineReaders: number;
  realtimeStatus: RealtimeStatus;
  freshIds: Set<string>;
  totalEditionsCount: number;
  onSelectEdition: (edition: Edition) => void;
}

/** Clean live archive feed rendered inside TimelineTreeDrawer's "Live Archive" tab. */
export function LiveWireList({
  editions,
  featuredRoots,
  activeEditionId,
  onlineReaders,
  realtimeStatus,
  freshIds,
  totalEditionsCount,
  onSelectEdition,
}: LiveWireListProps) {
  const [filter, setFilter] = useState<'all' | 'roots'>('all');

  const items = useMemo(() => {
    const merged = new Map<string, Edition>();
    for (const ed of editions) merged.set(ed.id, ed);
    for (const ed of featuredRoots) {
      if (!merged.has(ed.id)) merged.set(ed.id, ed);
    }
    const list = Array.from(merged.values()).sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
    return filter === 'roots' ? list.filter((e) => e.parent_edition_id === null) : list;
  }, [editions, featuredRoots, filter]);

  return (
    <div>
      {/* Realtime Presence Status Strip */}
      <div className="mb-4 p-3 border border-[var(--rule-hairline)] bg-[var(--paper-inset)] flex flex-wrap items-center justify-between gap-2 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider">
        <div className="flex items-center gap-2 text-[var(--ink-primary)]">
          <Radio
            className={`w-3.5 h-3.5 ${
              realtimeStatus === 'live' ? 'text-[var(--archive-green)]' : 'text-[var(--ink-muted)]'
            }`}
          />
          <span className="font-semibold">
            {realtimeStatus === 'live' ? 'Supabase Realtime Active' : 'Archive Feed'}
          </span>
        </div>
        <div className="flex items-center gap-3 text-[var(--ink-muted)] tabular-nums">
          <span className="inline-flex items-center gap-1 text-[var(--archive-green)] font-semibold">
            <Users className="w-3 h-3" />
            {onlineReaders} {onlineReaders === 1 ? 'Reader' : 'Readers'} Online
          </span>
          <span>{totalEditionsCount} Archived</span>
        </div>
      </div>

      {/* Filter Row */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
          Timelines printed across the archive
        </p>
        <div className="inline-flex border border-[var(--rule-hairline)] bg-[var(--paper-inset)]">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider cursor-pointer transition-colors ${
              filter === 'all'
                ? 'bg-[var(--ink-primary)] text-[var(--paper-bg)]'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => setFilter('roots')}
            className={`px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider cursor-pointer transition-colors ${
              filter === 'roots'
                ? 'bg-[var(--ink-primary)] text-[var(--paper-bg)]'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            Roots
          </button>
        </div>
      </div>

      {/* Dispatches */}
      <div className="space-y-2.5">
        {items.map((ed) => {
          const isActive = ed.id === activeEditionId;
          const isFresh = freshIds.has(ed.id);
          return (
            <button
              key={ed.id}
              type="button"
              onClick={() => onSelectEdition(ed)}
              className={`w-full text-left p-3 border transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[var(--ink-primary)] text-[var(--paper-bg)] border-[var(--accent)]'
                  : isFresh
                  ? 'bg-[var(--paper-elevated)] text-[var(--ink-primary)] border-[var(--accent)] ring-1 ring-[var(--accent)]/30'
                  : 'bg-[var(--paper-elevated)] text-[var(--ink-primary)] border-[var(--rule-hairline)] hover:border-[var(--rule-strong)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 font-[family-name:var(--font-mono)] text-[10px]">
                <div className="flex items-center gap-1.5">
                  {isFresh && !isActive && (
                    <span className="px-1.5 py-0.5 bg-[var(--accent)] text-[var(--accent-ink)] uppercase font-bold tracking-wider">
                      NEW
                    </span>
                  )}
                  <span
                    className={`px-1.5 py-0.5 uppercase font-semibold ${
                      ed.depth === 0
                        ? isActive
                          ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                          : 'bg-[var(--ink-primary)] text-[var(--paper-bg)]'
                        : isActive
                        ? 'bg-white/15 text-amber-200'
                        : 'bg-[var(--paper-inset)] text-[var(--ink-secondary)]'
                    }`}
                  >
                    {ed.depth === 0 ? 'ROOT' : formatYearBadge(ed.edition_year)}
                  </span>
                  {ed.depth === 0 && (
                    <span
                      className={
                        isActive
                          ? 'text-amber-300 font-semibold'
                          : 'text-[var(--accent)] font-semibold'
                      }
                    >
                      {formatYearBadge(ed.edition_year)}
                    </span>
                  )}
                  <span className={isActive ? 'text-stone-400' : 'text-[var(--ink-muted)]'}>
                    · {ed.divergence_date}
                  </span>
                </div>
                <span
                  className={`inline-flex items-center gap-1 ${
                    isActive ? 'text-stone-400' : 'text-[var(--ink-muted)]'
                  }`}
                >
                  <Clock className="w-2.5 h-2.5" />
                  {formatRelativeTime(ed.created_at)}
                </span>
              </div>

              <h4 className="mt-1.5 font-[family-name:var(--font-headline)] text-sm font-bold leading-snug line-clamp-2">
                {ed.lead_headline}
              </h4>
              <p
                className={`mt-1 font-[family-name:var(--font-body)] text-xs line-clamp-1 italic ${
                  isActive ? 'text-stone-300' : 'text-[var(--ink-muted)]'
                }`}
              >
                {ed.divergence_event}
              </p>

              <div
                className={`mt-2 flex items-center justify-between font-[family-name:var(--font-mono)] text-[10px] ${
                  isActive ? 'text-stone-300' : 'text-[var(--ink-muted)]'
                }`}
              >
                <span className="truncate max-w-[230px]">{ed.masthead}</span>
                <span className="inline-flex items-center gap-2.5 shrink-0 tabular-nums">
                  <span className="inline-flex items-center gap-0.5">
                    <ArrowUp className="w-3 h-3" />
                    {ed.upvotes_count}
                  </span>
                  <span className="inline-flex items-center gap-0.5">
                    <Eye className="w-3 h-3" />
                    {ed.views_count}
                  </span>
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export interface BreakingDispatchToastProps {
  edition: Edition | null;
  onSelectEdition: (edition: Edition) => void;
  onDismiss: () => void;
}

/** Unobtrusive corner toast that appears briefly ONLY when another visitor prints a new edition. */
export function BreakingDispatchToast({
  edition,
  onSelectEdition,
  onDismiss,
}: BreakingDispatchToastProps) {
  if (!edition) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 max-w-xs sm:max-w-sm w-[calc(100vw-2.5rem)] bg-[var(--ink-primary)] text-[var(--paper-bg)] border border-[var(--accent)] shadow-xl p-3.5"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-amber-300 font-semibold">
          <Zap className="w-3 h-3 text-amber-300" />
          <span>Breaking Dispatch · Live Wire</span>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="opacity-65 hover:opacity-100 transition-opacity cursor-pointer"
          aria-label="Dismiss breaking dispatch notice"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
      <p className="mt-1.5 font-[family-name:var(--font-mono)] text-[10px] opacity-75 uppercase tracking-wider">
        {edition.masthead} · {formatYearBadge(edition.edition_year)}
      </p>
      <p className="mt-0.5 font-[family-name:var(--font-headline)] text-sm font-bold leading-snug line-clamp-2">
        {edition.lead_headline}
      </p>
      <div className="mt-2.5 flex items-center justify-between gap-2">
        <span className="font-[family-name:var(--font-mono)] text-[10px] opacity-65">
          Printed by another visitor
        </span>
        <button
          type="button"
          onClick={() => {
            const target = edition;
            onDismiss();
            onSelectEdition(target);
          }}
          className="inline-flex items-center gap-1 px-2.5 py-1 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] font-[family-name:var(--font-mono)] text-[10px] font-semibold tracking-wider uppercase transition-colors cursor-pointer"
        >
          <span>Read</span>
          <ArrowUpRight className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}
