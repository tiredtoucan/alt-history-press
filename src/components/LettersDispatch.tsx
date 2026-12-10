'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Send, Radio, Feather, MapPin, AlertCircle, CheckCircle2 } from 'lucide-react';
import { getSupabaseBrowserClient } from '@/lib/supabase';
import type { LetterToEditor } from '@/types/newspaper';

export interface LettersDispatchProps {
  editionId: string;
  editionDate: string;
  masthead: string;
  initialLetters: LetterToEditor[];
}

function formatDispatchTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Telegraph Wire';
  const diffMs = Date.now() - date.getTime();
  if (diffMs < 60_000) return 'Just wired';
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function LettersDispatch({
  editionId,
  editionDate,
  masthead,
  initialLetters,
}: LettersDispatchProps) {
  const [realtimeLetters, setRealtimeLetters] = useState<LetterToEditor[]>([]);
  const [authorName, setAuthorName] = useState('');
  const [authorCity, setAuthorCity] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [justSent, setJustSent] = useState(false);
  const [freshLetterId, setFreshLetterId] = useState<string | null>(null);
  const [subscribedEditionId, setSubscribedEditionId] = useState<string | null>(null);

  const channelLive = subscribedEditionId === editionId;

  const letters = useMemo(() => {
    const map = new Map<string, LetterToEditor>();
    for (const l of initialLetters) {
      if (l.edition_id === editionId) map.set(l.id, l);
    }
    for (const l of realtimeLetters) {
      if (l.edition_id === editionId) map.set(l.id, l);
    }
    return Array.from(map.values()).sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }, [editionId, initialLetters, realtimeLetters]);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !editionId) {
      return;
    }

    const channel = supabase
      .channel(`alt-press-letters-${editionId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'letters_to_editor',
          filter: `edition_id=eq.${editionId}`,
        },
        (payload) => {
          const incoming = payload.new as LetterToEditor | undefined;
          if (!incoming || !incoming.id) return;

          setRealtimeLetters((prev) => {
            if (prev.some((l) => l.id === incoming.id)) return prev;
            return [incoming, ...prev];
          });
          setFreshLetterId(incoming.id);
          setTimeout(() => {
            setFreshLetterId((curr) => (curr === incoming.id ? null : curr));
          }, 5000);
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setSubscribedEditionId(editionId);
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [editionId]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nameTrimmed = authorName.trim();
    const cityTrimmed = authorCity.trim() || 'Telegraph Wire';
    const msgTrimmed = message.trim();

    if (nameTrimmed.length < 2) {
      setError('Sign your telegram with at least 2 characters.');
      return;
    }
    if (msgTrimmed.length < 4) {
      setError('Write a dispatch message of at least 4 characters.');
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch(`/api/editions/${encodeURIComponent(editionId)}/letters`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorName: nameTrimmed,
          authorCity: cityTrimmed,
          message: msgTrimmed,
        }),
      });

      const data = (await res.json()) as { letter?: LetterToEditor; error?: string };
      if (!res.ok || !data.letter) {
        throw new Error(data.error ?? 'Failed to send telegraph dispatch.');
      }

      const persisted = data.letter;
      setRealtimeLetters((prev) => {
        if (prev.some((l) => l.id === persisted.id)) return prev;
        return [persisted, ...prev];
      });
      setMessage('');
      setJustSent(true);
      setTimeout(() => setJustSent(false), 3500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to transmit dispatch.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-labelledby="letters-dispatch-heading"
      className="mx-auto w-full max-w-[1320px] px-2 sm:px-4 lg:px-6 mt-2 pb-4"
    >
      <div className="newsprint-grain newsprint-shadow border border-[var(--rule-strong)] px-4 py-6 sm:px-8 sm:py-7 lg:px-11 lg:py-8 text-[var(--ink-primary)]">
        {/* Section Header */}
        <div className="broadsheet-double-rule-top pt-4 flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-[var(--rule-hairline)]">
          <div>
            <p className="font-[family-name:var(--font-mono)] text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[var(--ink-muted)]">
              Correspondence from {editionDate} · {masthead}
            </p>
            <h2
              id="letters-dispatch-heading"
              className="mt-1 font-[family-name:var(--font-headline)] text-2xl sm:text-3xl font-black tracking-tight uppercase text-[var(--ink-primary)]"
            >
              Letters to the Editor · Live Telegraph Desk
            </h2>
          </div>

          <div className="inline-flex items-center gap-2 self-start sm:self-auto px-2.5 py-1 border border-[var(--rule-hairline)] bg-[var(--paper-inset)] font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.14em] text-[var(--ink-primary)]">
            <Radio className={`w-3 h-3 ${channelLive ? 'text-[var(--archive-green)]' : 'text-[var(--ink-muted)]'}`} />
            <span>{channelLive ? 'Realtime Telegraph Active' : 'Telegraph Desk Ready'}</span>
            <span className="opacity-40">·</span>
            <span className="tabular-nums font-semibold">
              {letters.length} {letters.length === 1 ? 'Letter' : 'Letters'}
            </span>
          </div>
        </div>

        {/* 2-Column Broadsheet Correspondence Layout */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Compose Form (5 cols) */}
          <div className="lg:col-span-5 lg:pr-6 lg:border-r lg:border-current/20">
            <div className="p-4 sm:p-5 border border-current/25 bg-white/45">
              <div className="flex items-center gap-2 mb-3">
                <Feather className="w-4 h-4 text-[#9B1C1C]" />
                <h3 className="font-[family-name:var(--font-headline)] text-lg font-bold">
                  Wire Your Reaction In-Character
                </h3>
              </div>
              <p className="font-[family-name:var(--font-body)] text-xs sm:text-sm opacity-80 leading-relaxed mb-4">
                Write as a citizen, scientist, or correspondent living inside this timeline. Your telegram appears live across every visitor&apos;s paper via Supabase Realtime.
              </p>

              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="letter-author-name"
                      className="block font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.14em] font-semibold opacity-80"
                    >
                      Period Persona Name
                    </label>
                    <input
                      id="letter-author-name"
                      type="text"
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      disabled={submitting}
                      maxLength={60}
                      placeholder="e.g. Prof. Ada Sterling"
                      className="mt-1 w-full px-3 py-2 bg-white/85 border border-current/30 focus:border-[#9B1C1C] focus:outline-none font-[family-name:var(--font-body)] text-sm text-[#171310] placeholder:text-[#7E7366]"
                      required
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="letter-author-city"
                      className="block font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.14em] font-semibold opacity-80"
                    >
                      City / Station
                    </label>
                    <input
                      id="letter-author-city"
                      type="text"
                      value={authorCity}
                      onChange={(e) => setAuthorCity(e.target.value)}
                      disabled={submitting}
                      maxLength={50}
                      placeholder="e.g. Tranquility Base"
                      className="mt-1 w-full px-3 py-2 bg-white/85 border border-current/30 focus:border-[#9B1C1C] focus:outline-none font-[family-name:var(--font-body)] text-sm text-[#171310] placeholder:text-[#7E7366]"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="letter-message"
                      className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.14em] font-semibold opacity-80"
                    >
                      Telegram Dispatch
                    </label>
                    <span className="font-[family-name:var(--font-mono)] text-[10px] opacity-60 tabular-nums">
                      {message.length}/280
                    </span>
                  </div>
                  <textarea
                    id="letter-message"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    disabled={submitting}
                    maxLength={280}
                    placeholder="Sir — Having witnessed today's astonishing events firsthand..."
                    className="mt-1 w-full px-3 py-2 bg-white/85 border border-current/30 focus:border-[#9B1C1C] focus:outline-none font-[family-name:var(--font-body)] text-sm leading-relaxed text-[#171310] placeholder:text-[#7E7366] resize-none"
                    required
                  />
                </div>

                {error && (
                  <div
                    role="alert"
                    className="p-2.5 bg-red-950/10 border border-[#9B1C1C] text-[#7F1515] flex items-center gap-2 text-xs font-[family-name:var(--font-body)]"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {justSent && (
                  <div className="p-2.5 bg-emerald-950/10 border border-emerald-700/60 text-emerald-900 flex items-center gap-2 text-xs font-[family-name:var(--font-mono)] uppercase tracking-wider">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>Telegram received &amp; broadcast live</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 bg-[#191512] hover:bg-[#9B1C1C] disabled:opacity-50 text-[#FAF5EB] font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? 'Transmitting Wire...' : 'Dispatch Telegram'}</span>
                </button>
              </form>
            </div>
          </div>

          {/* Live Correspondence Column (7 cols) */}
          <div className="lg:col-span-7">
            {letters.length === 0 ? (
              <div className="h-full min-h-[190px] flex flex-col items-center justify-center text-center p-6 border border-dashed border-current/30 bg-black/[0.02]">
                <p className="font-[family-name:var(--font-headline)] text-lg font-bold">
                  The Telegraph Desk Awaits Its First Correspondent
                </p>
                <p className="mt-1 font-[family-name:var(--font-body)] text-sm opacity-75 max-w-md">
                  No readers have wired in a letter for this edition yet. Send the first in-era dispatch on the left — it will stream live to anyone reading this front page.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {letters.map((letter) => {
                  const isFresh = letter.id === freshLetterId;
                  return (
                    <article
                      key={letter.id}
                      className={`p-4 border transition-all ${
                        isFresh
                          ? 'bg-amber-50/90 border-[#9B1C1C] ring-1 ring-[#9B1C1C]/50'
                          : 'bg-white/40 border-current/20'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider opacity-70">
                        <span className="inline-flex items-center gap-1 truncate">
                          <MapPin className="w-2.5 h-2.5 shrink-0" />
                          <span className="truncate">{letter.author_city}</span>
                        </span>
                        <span className="shrink-0">
                          {isFresh ? '● LIVE WIRE' : formatDispatchTime(letter.created_at)}
                        </span>
                      </div>
                      <p className="mt-2 font-[family-name:var(--font-body)] text-sm leading-relaxed italic">
                        “{letter.message}”
                      </p>
                      <p className="mt-2.5 pt-2 border-t border-current/15 font-[family-name:var(--font-headline)] text-xs font-bold tracking-wide">
                        — {letter.author_name}
                      </p>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
