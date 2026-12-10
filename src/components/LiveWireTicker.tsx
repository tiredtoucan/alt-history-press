'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Radio, Users, Newspaper, Zap, X, ArrowUpRight } from 'lucide-react';
import { getSupabaseBrowserClient } from '@/lib/supabase';
import type { Edition } from '@/types/newspaper';

export interface LiveWireTickerProps {
  initialEditions: Edition[];
  activeEditionId: string;
  totalEditionsCount: number;
  onSelectEdition: (edition: Edition) => void;
  onEditionBroadcast: (edition: Edition, eventType: 'INSERT' | 'UPDATE') => void;
}

function formatYearBadge(year: number): string {
  if (year < 0) return `${Math.abs(year)} BC`;
  if (year > 0 && year < 1000) return `${year} AD`;
  return String(year);
}

export function LiveWireTicker({
  initialEditions,
  activeEditionId,
  totalEditionsCount,
  onSelectEdition,
  onEditionBroadcast,
}: LiveWireTickerProps) {
  const [realtimeEditions, setRealtimeEditions] = useState<Edition[]>([]);
  const [onlineReaders, setOnlineReaders] = useState<number>(1);
  const [realtimeStatus, setRealtimeStatus] = useState<'connecting' | 'live' | 'offline'>(() =>
    getSupabaseBrowserClient() ? 'connecting' : 'offline'
  );
  const [breakingToast, setBreakingToast] = useState<Edition | null>(null);
  const [freshIds, setFreshIds] = useState<Set<string>>(() => new Set());

  const onBroadcastRef = useRef(onEditionBroadcast);
  const activeEditionIdRef = useRef(activeEditionId);
  const presenceChannelRef = useRef<ReturnType<NonNullable<ReturnType<typeof getSupabaseBrowserClient>>['channel']> | null>(null);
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
          // Ignore transient presence re-track errors during reconnect
        });
    }
  }, [activeEditionId]);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      return;
    }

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
            return [incoming, ...withoutDup].slice(0, 24);
          });

          setFreshIds((prev) => {
            const next = new Set(prev);
            next.add(incoming.id);
            return next;
          });

          setBreakingToast(incoming);
          if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
          toastTimerRef.current = setTimeout(() => {
            setBreakingToast((current) => (current?.id === incoming.id ? null : current));
          }, 7000);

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
            if (!exists) return [updated, ...prev].slice(0, 24);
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

  const displayedEditions = useMemo(() => {
    const merged = new Map<string, Edition>();
    for (const ed of initialEditions) merged.set(ed.id, ed);
    for (const ed of realtimeEditions) {
      const existing = merged.get(ed.id);
      merged.set(ed.id, existing ? { ...existing, ...ed } : ed);
    }
    return Array.from(merged.values())
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 18);
  }, [initialEditions, realtimeEditions]);

  return (
    <>
      <div
        role="region"
        aria-label="Supabase Realtime Live Wire"
        className="w-full bg-[#12100E] text-[#F4EFE4] border-b border-[#2D2721] select-none"
      >
        <div className="max-w-[1380px] mx-auto px-3 sm:px-5 h-10 flex items-center gap-3">
          {/* Left status badges */}
          <div className="flex items-center gap-2.5 shrink-0 pr-3 border-r border-[#332C25]">
            <div className="flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                {realtimeStatus !== 'offline' && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75" />
                )}
                <span
                  className={`relative inline-flex rounded-full h-2 w-2 ${
                    realtimeStatus === 'live'
                      ? 'bg-red-500'
                      : realtimeStatus === 'connecting'
                      ? 'bg-amber-400'
                      : 'bg-stone-500'
                  }`}
                />
              </span>
              <span className="font-[family-name:var(--font-mono)] text-[10px] sm:text-[11px] font-semibold tracking-[0.14em] uppercase text-[#F7F1E3] flex items-center gap-1">
                <Radio className="w-3 h-3 text-red-400 hidden sm:inline" />
                <span className="hidden md:inline">Supabase Realtime Wire</span>
                <span className="md:hidden">Live Wire</span>
              </span>
            </div>

            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-[#1F1B17] border border-[#383028] font-[family-name:var(--font-mono)] text-[10px] tracking-wider uppercase text-emerald-300 tabular-nums"
              title="Live online readers tracked via Supabase Realtime Presence"
            >
              <Users className="w-2.5 h-2.5" />
              <span>
                LIVE · {onlineReaders} {onlineReaders === 1 ? 'Reader' : 'Readers'}
                <span className="hidden lg:inline"> in Archive</span>
              </span>
            </span>

            <span
              className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-[#1F1B17] border border-[#383028] font-[family-name:var(--font-mono)] text-[10px] tracking-wider uppercase text-[#D8CCB8] tabular-nums"
              title="Total Alternate-History editions cached in Supabase Postgres"
            >
              <Newspaper className="w-2.5 h-2.5 text-amber-300/80" />
              <span>{totalEditionsCount} Archived</span>
            </span>
          </div>

          {/* Horizontal clickable dispatches */}
          <div className="flex-1 min-w-0 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="flex items-center gap-2 py-1">
              {displayedEditions.map((ed) => {
                const isActive = ed.id === activeEditionId;
                const isFresh = freshIds.has(ed.id);
                return (
                  <button
                    key={ed.id}
                    type="button"
                    onClick={() => onSelectEdition(ed)}
                    className={`group shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-left transition-colors cursor-pointer border ${
                      isActive
                        ? 'bg-[#9B1C1C] border-[#C93B3B] text-white'
                        : isFresh
                        ? 'bg-[#2A1614] border-red-500/70 text-[#FFF5F0] hover:bg-[#3A1C19]'
                        : 'bg-[#1B1814] border-[#2E2822] text-[#E3DACB] hover:border-[#6A5D4D] hover:bg-[#25201B]'
                    }`}
                    title={`${ed.masthead} (${ed.edition_date}) — ${ed.lead_headline}`}
                  >
                    {isFresh && !isActive && (
                      <span className="px-1 py-0.2 bg-red-600 text-[9px] font-[family-name:var(--font-mono)] font-bold tracking-wider uppercase text-white rounded-[2px]">
                        NEW
                      </span>
                    )}
                    <span
                      className={`font-[family-name:var(--font-mono)] text-[10px] font-semibold tracking-wider tabular-nums ${
                        isActive ? 'text-amber-200' : 'text-amber-300/90'
                      }`}
                    >
                      {formatYearBadge(ed.edition_year)}
                    </span>
                    <span className="text-[#786D5F]">·</span>
                    <span className="font-[family-name:var(--font-body)] text-xs font-medium max-w-[230px] truncate">
                      {ed.lead_headline}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Breaking Wire Toast for newly broadcast Supabase Realtime editions */}
      {breakingToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm w-[calc(100vw-2.5rem)] bg-[#1A1110] text-[#FAF4E8] border-2 border-[#B91C1C] shadow-2xl p-3.5 animate-in fade-in slide-in-from-bottom-4 duration-200"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[10px] font-[family-name:var(--font-mono)] uppercase tracking-[0.16em] text-red-400 font-semibold">
              <Zap className="w-3.5 h-3.5 fill-red-500 text-red-400" />
              <span>Breaking Wire · Fresh Off The Press</span>
            </div>
            <button
              type="button"
              onClick={() => setBreakingToast(null)}
              className="text-stone-400 hover:text-white transition-colors cursor-pointer"
              aria-label="Dismiss breaking wire alert"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="mt-1.5 font-[family-name:var(--font-mono)] text-[11px] text-amber-300/90 uppercase tracking-wider">
            {breakingToast.masthead} · {formatYearBadge(breakingToast.edition_year)}
          </p>
          <p className="mt-0.5 font-[family-name:var(--font-headline)] text-base font-bold leading-snug text-white">
            {breakingToast.lead_headline}
          </p>
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <span className="font-[family-name:var(--font-mono)] text-[10px] text-stone-400">
              {breakingToast.depth === 0 ? 'New Root Timeline' : `Gen ${breakingToast.depth} Future`}
            </span>
            <button
              type="button"
              onClick={() => {
                const target = breakingToast;
                setBreakingToast(null);
                onSelectEdition(target);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#B91C1C] hover:bg-[#991B1B] text-white font-[family-name:var(--font-mono)] text-[11px] font-semibold tracking-wider uppercase transition-colors cursor-pointer"
            >
              <span>Read Dispatch</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
