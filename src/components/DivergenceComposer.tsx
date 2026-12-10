'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { X, Sparkles, Printer, Calendar, AlertCircle } from 'lucide-react';
import { INSPIRATION_SPARKS, type InspirationSpark } from '@/lib/prompts';
import type { Edition } from '@/types/newspaper';

export interface DivergenceComposerProps {
  isOpen: boolean;
  onClose: () => void;
  onEditionCreated: (edition: Edition, cached: boolean) => void;
}

const PRESS_STEPS = [
  'Checking the archive for this historical divergence...',
  'Tracing the ripples across decades all the way to 2026...',
  'Drafting the World in 2026 dossier & front-page dispatches...',
  'Setting lead type and rolling the rotary press...',
];

export function DivergenceComposer({
  isOpen,
  onClose,
  onEditionCreated,
}: DivergenceComposerProps) {
  const [divergenceDate, setDivergenceDate] = useState('');
  const [divergenceEvent, setDivergenceEvent] = useState('');
  const [selectedSparkId, setSelectedSparkId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, isSubmitting, onClose]);

  useEffect(() => {
    if (!isSubmitting) return;
    const interval = setInterval(() => {
      setStepIndex((prev) => (prev + 1) % PRESS_STEPS.length);
    }, 2000);
    return () => clearInterval(interval);
  }, [isSubmitting]);

  if (!isOpen) return null;

  const handleSelectSpark = (spark: InspirationSpark) => {
    setSelectedSparkId(spark.id);
    setDivergenceDate(spark.date);
    setDivergenceEvent(spark.event);
    setError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const dateTrimmed = divergenceDate.trim();
    const eventTrimmed = divergenceEvent.trim();

    if (dateTrimmed.length < 2) {
      setError('Enter a historical date (for example, "July 20, 1969" or "44 BC").');
      return;
    }
    if (eventTrimmed.length < 6) {
      setError('Describe what changed on that day in at least 6 characters.');
      return;
    }

    setError(null);
    setStepIndex(0);
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/editions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          divergenceDate: dateTrimmed,
          divergenceEvent: eventTrimmed,
        }),
      });

      const data = (await res.json()) as {
        edition?: Edition;
        cached?: boolean;
        error?: string;
      };

      if (!res.ok || !data.edition) {
        throw new Error(data.error ?? 'The printing press encountered an unexpected jam.');
      }

      onEditionCreated(data.edition, Boolean(data.cached));
      setDivergenceDate('');
      setDivergenceEvent('');
      setSelectedSparkId(null);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to print this edition right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="divergence-desk-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-[var(--paper-bg)] text-[var(--ink-primary)] border-2 border-[var(--rule-strong)] shadow-2xl">
        {/* Header */}
        <div className="border-b-2 border-[var(--rule-strong)] px-5 sm:px-7 py-5 bg-[var(--paper-inset)]">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-[family-name:var(--font-mono)] text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[var(--accent)] font-semibold">
                The Divergence Desk
              </p>
              <h2
                id="divergence-desk-title"
                className="mt-1 font-[family-name:var(--font-headline)] text-2xl sm:text-3xl font-black tracking-tight"
              >
                Rewrite History
              </h2>
              <p className="mt-1.5 font-[family-name:var(--font-body)] text-sm sm:text-[15px] text-[var(--ink-secondary)] leading-relaxed">
                Pick any date in history, change one event — we&apos;ll trace the ripples all the way to 2026 and print the front page.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="p-1.5 border border-[var(--rule-hairline)] hover:border-[var(--rule-strong)] hover:bg-[var(--ink-primary)] hover:text-[var(--paper-bg)] disabled:opacity-40 transition-colors cursor-pointer"
              aria-label="Close Rewrite History modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="px-5 sm:px-7 py-5">
          {/* Quick-fill Inspiration Sparks */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span className="inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.14em] font-semibold text-[var(--ink-secondary)]">
                <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>Or try a historical turning point</span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {INSPIRATION_SPARKS.map((spark) => {
                const isSelected = selectedSparkId === spark.id;
                return (
                  <button
                    key={spark.id}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleSelectSpark(spark)}
                    className={`text-left px-3 py-2 border transition-colors cursor-pointer disabled:opacity-50 ${
                      isSelected
                        ? 'bg-[var(--ink-primary)] text-[var(--paper-bg)] border-[var(--accent)]'
                        : 'bg-[var(--paper-elevated)] text-[var(--ink-primary)] border-[var(--rule-hairline)] hover:border-[var(--rule-strong)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider">
                      <span
                        className={
                          isSelected
                            ? 'text-amber-300 font-semibold'
                            : 'text-[var(--accent)] font-semibold'
                        }
                      >
                        {spark.date}
                      </span>
                      <span className={isSelected ? 'text-stone-400' : 'text-[var(--ink-muted)]'}>
                        {spark.eraTag}
                      </span>
                    </div>
                    <p className="mt-0.5 font-[family-name:var(--font-headline)] text-xs sm:text-[13px] font-bold leading-snug line-clamp-1">
                      {spark.label}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="divergence-date-input"
                className="flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.14em] font-semibold text-[var(--ink-secondary)]"
              >
                <Calendar className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>Historical Date</span>
              </label>
              <input
                id="divergence-date-input"
                type="text"
                value={divergenceDate}
                onChange={(e) => {
                  setDivergenceDate(e.target.value);
                  setSelectedSparkId(null);
                }}
                disabled={isSubmitting}
                maxLength={80}
                placeholder='e.g. July 20, 1969 · 44 BC · November 9, 1989 · 1995'
                className="mt-1.5 w-full px-3.5 py-2.5 bg-[var(--paper-elevated)] border border-[var(--rule-strong)]/45 focus:border-[var(--accent)] focus:outline-none font-[family-name:var(--font-body)] text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/70"
                required
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="divergence-event-input"
                  className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.14em] font-semibold text-[var(--ink-secondary)]"
                >
                  What changed on that day?
                </label>
                <span className="font-[family-name:var(--font-mono)] text-[10px] text-[var(--ink-muted)] tabular-nums">
                  {divergenceEvent.length}/360
                </span>
              </div>
              <textarea
                id="divergence-event-input"
                rows={3}
                value={divergenceEvent}
                onChange={(e) => {
                  setDivergenceEvent(e.target.value);
                  setSelectedSparkId(null);
                }}
                disabled={isSubmitting}
                maxLength={360}
                placeholder="Describe the turning point that rewrites the decades ahead..."
                className="mt-1.5 w-full px-3.5 py-2.5 bg-[var(--paper-elevated)] border border-[var(--rule-strong)]/45 focus:border-[var(--accent)] focus:outline-none font-[family-name:var(--font-body)] text-base leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/70 resize-none"
                required
              />
            </div>

            {error && (
              <div
                role="alert"
                className="p-3 bg-red-950/10 border border-[var(--accent)] text-[var(--accent)] flex items-start gap-2 text-sm font-[family-name:var(--font-body)]"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {isSubmitting ? (
              <div className="p-4 bg-[var(--ink-primary)] text-[var(--paper-bg)] border border-[var(--accent)]">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full border-2 border-amber-300/30 border-t-amber-300 animate-spin shrink-0" />
                  <div>
                    <p className="font-[family-name:var(--font-headline)] text-base font-bold">
                      Setting Lead Type &amp; Tracing to 2026...
                    </p>
                    <p className="mt-0.5 font-[family-name:var(--font-mono)] text-[11px] text-amber-200/90">
                      {PRESS_STEPS[stepIndex]}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="pt-1 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 border border-[var(--rule-hairline)] hover:border-[var(--rule-strong)] font-[family-name:var(--font-mono)] text-xs uppercase tracking-wider text-[var(--ink-secondary)] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Front Page</span>
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
