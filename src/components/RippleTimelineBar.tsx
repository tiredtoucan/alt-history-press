"use client";

import { useState } from "react";
import { ArrowRight, ChevronDown, Cog } from "lucide-react";
import type {
  Edition,
  RippleMilestone,
  WorldIn2026,
} from "@/types/newspaper";

export interface RippleTimelineBarProps {
  rootEdition: Edition;
  activeEdition: Edition;
  milestones: RippleMilestone[];
  worldIn2026: WorldIn2026 | null;
  printedMilestoneSlugs: string[];
  loadingMilestoneSlug: string | null;
  onSelectMilestone: (milestone: RippleMilestone) => void;
}

function formatYear(year: number): string {
  if (year < 0) return `${Math.abs(year)} BC`;
  if (year > 0 && year < 500) return `${year} AD`;
  return String(year);
}

export function RippleTimelineBar({
  rootEdition,
  activeEdition,
  milestones,
  worldIn2026,
  printedMilestoneSlugs,
  loadingMilestoneSlug,
  onSelectMilestone,
}: RippleTimelineBarProps) {
  // Collapsed by default; auto-resets cleanly whenever the user switches to a different root timeline
  const [expandedRootId, setExpandedRootId] = useState<string | null>(null);
  const isExpanded = expandedRootId === rootEdition.id;

  const printedSet = new Set(printedMilestoneSlugs);
  const milestone2026 =
    milestones.find((m) => m.year === 2026) ??
    (milestones.length > 0 && milestones[milestones.length - 1].year >= 2026
      ? milestones[milestones.length - 1]
      : null);

  function isMilestoneActive(m: RippleMilestone, idx: number): boolean {
    if (activeEdition.parent_headline_slug === m.slug) return true;
    if (
      activeEdition.id === rootEdition.id &&
      (idx === 0 || m.year === rootEdition.edition_year)
    ) {
      return true;
    }
    return activeEdition.edition_year === m.year;
  }

  return (
    <section
      aria-label="Historical Ripple Timeline"
      data-era={activeEdition.era_style}
      className="mx-auto w-full max-w-[1220px] px-3 sm:px-6 pt-5 pb-3 text-[var(--ink-primary)]"
    >
      {/* 1. Quiet Editorial Premise Line */}
      <div className="flex flex-col items-center text-center">
        <p className="max-w-3xl font-body text-[15px] sm:text-[16.5px] leading-snug text-[var(--ink-secondary)]">
          <span className="mr-2 font-mono text-[10.5px] font-semibold tracking-[0.16em] text-[var(--accent)] uppercase not-italic">
            WHAT IF · {rootEdition.divergence_date}
          </span>
          <span className="italic text-[var(--ink-primary)]">
            “{rootEdition.divergence_event}”
          </span>
        </p>
      </div>

      {/* 2. Calm Horizontal Ripple Timeline Track (Divergence → ... → 2026 Today) */}
      {milestones.length > 0 && (
        <div className="mt-5">
          <div className="no-scrollbar overflow-x-auto pb-1">
            <div className="relative mx-auto flex min-w-[600px] max-w-5xl items-start justify-between px-4">
              {/* Continuous hairline rail behind the stops */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-10 right-10 top-[11px] h-px bg-[var(--rule-strong)]/25"
              />

              {milestones.map((milestone, idx) => {
                const active = isMilestoneActive(milestone, idx);
                const isPrinted =
                  printedSet.has(milestone.slug) ||
                  (idx === 0 && milestone.year === rootEdition.edition_year);
                const isLoading = loadingMilestoneSlug === milestone.slug;
                const isBusy = loadingMilestoneSlug !== null;
                const is2026 = milestone.year === 2026;
                const yearText = formatYear(milestone.year);

                return (
                  <button
                    key={milestone.slug}
                    type="button"
                    disabled={isBusy}
                    onClick={() => onSelectMilestone(milestone)}
                    aria-current={active ? "step" : undefined}
                    className={`group relative z-10 flex flex-1 flex-col items-center px-1.5 text-center transition-opacity focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)] ${
                      isBusy && !isLoading
                        ? "cursor-not-allowed opacity-60"
                        : isLoading
                          ? "cursor-wait"
                          : "cursor-pointer"
                    }`}
                  >
                    {/* Node Marker on the Rail */}
                    <span
                      className={`flex h-[22px] w-[22px] items-center justify-center rounded-full border transition-all duration-200 ${
                        isLoading
                          ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                          : active
                            ? "border-[var(--accent)] bg-[var(--accent)] ring-4 ring-[var(--accent-soft)]"
                            : is2026
                              ? "border-[var(--accent)] bg-[var(--paper-canvas)] group-hover:bg-[var(--accent)]"
                              : isPrinted
                                ? "border-[var(--ink-primary)] bg-[var(--ink-primary)] group-hover:border-[var(--accent)] group-hover:bg-[var(--accent)]"
                                : "border-[var(--rule-strong)]/45 bg-[var(--paper-canvas)] group-hover:border-[var(--accent)]"
                      }`}
                    >
                      {isLoading ? (
                        <Cog className="h-3 w-3 animate-rotary-spin" />
                      ) : active ? (
                        <span className="h-2 w-2 rounded-full bg-[var(--paper-bg)]" />
                      ) : is2026 ? (
                        <span className="h-2 w-2 rounded-full bg-[var(--accent)] group-hover:bg-[var(--paper-bg)]" />
                      ) : isPrinted ? (
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--paper-bg)]" />
                      ) : null}
                    </span>

                    {/* Year Label (2026 receives crisp crimson-outlined Today badge) */}
                    {is2026 ? (
                      <span
                        className={`mt-2 inline-flex items-center border px-2 py-0.5 font-mono text-[10.5px] font-semibold tracking-[0.08em] uppercase tabular-nums transition-colors ${
                          active
                            ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                            : "border-[var(--accent)] bg-[var(--paper-bg)] text-[var(--accent)] group-hover:bg-[var(--accent)] group-hover:text-[var(--accent-ink)]"
                        }`}
                      >
                        2026 · Today
                      </span>
                    ) : (
                      <span
                        className={`mt-2 font-mono text-[12px] tracking-[0.04em] tabular-nums transition-colors ${
                          active
                            ? "font-semibold text-[var(--accent)]"
                            : "font-medium text-[var(--ink-primary)] group-hover:text-[var(--accent)]"
                        }`}
                      >
                        {yearText}
                      </span>
                    )}

                    {/* Concise 2-3 Word Milestone Label */}
                    <span
                      className={`mt-0.5 max-w-[125px] font-body text-[12px] leading-tight transition-colors ${
                        active
                          ? "font-medium text-[var(--ink-primary)]"
                          : "text-[var(--ink-muted)] group-hover:text-[var(--ink-primary)]"
                      }`}
                    >
                      {isLoading ? "Typesetting…" : milestone.short_label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Subtle Expandable Toggle (Collapsed by Default) */}
          <div className="mt-3.5 flex items-center justify-center gap-3">
            <span
              aria-hidden="true"
              className="hidden sm:block h-px w-16 bg-[var(--rule-hairline)]"
            />
            <button
              type="button"
              aria-expanded={isExpanded}
              onClick={() =>
                setExpandedRootId(isExpanded ? null : rootEdition.id)
              }
              className="inline-flex cursor-pointer items-center gap-1.5 py-1 font-mono text-[11px] tracking-[0.06em] text-[var(--ink-muted)] transition-colors hover:text-[var(--ink-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <span>
                How history rippled to 2026 — compare with our timeline
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  isExpanded ? "rotate-180 text-[var(--accent)]" : ""
                }`}
              />
            </button>
            <span
              aria-hidden="true"
              className="hidden sm:block h-px w-16 bg-[var(--rule-hairline)]"
            />
          </div>

          {/* 4. Expanded Archival Comparison Dossier */}
          {isExpanded && (
            <div className="animate-edition-unfold mt-3 border border-[var(--rule-strong)]/35 bg-[var(--paper-bg)] px-5 py-6 sm:px-8 sm:py-7">
              {/* Part A: Our History vs This Timeline */}
              <div>
                <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--rule-hairline)] pb-2.5">
                  <h2 className="font-mono text-[11px] font-semibold tracking-[0.15em] text-[var(--ink-primary)] uppercase">
                    Chronological Ripple Comparison
                  </h2>
                  <span className="font-body text-[13px] italic text-[var(--ink-muted)]">
                    Select any turning point to print or open its front page
                  </span>
                </div>

                {/* Column labels on desktop */}
                <div className="hidden md:grid md:grid-cols-[120px_1fr_1fr_115px] gap-6 pb-2 font-mono text-[10px] tracking-[0.14em] text-[var(--ink-muted)] uppercase">
                  <span>Year</span>
                  <span>Our History</span>
                  <span>This Timeline</span>
                  <span className="text-right">Edition</span>
                </div>

                <ol className="divide-y divide-[var(--rule-hairline)]">
                  {milestones.map((milestone, idx) => {
                    const active = isMilestoneActive(milestone, idx);
                    const isLoading = loadingMilestoneSlug === milestone.slug;
                    const yearText = formatYear(milestone.year);

                    return (
                      <li
                        key={milestone.slug}
                        className="grid grid-cols-1 gap-2 py-3.5 md:grid-cols-[120px_1fr_1fr_115px] md:items-baseline md:gap-6"
                      >
                        <div>
                          <div className="font-mono text-[13px] font-semibold text-[var(--ink-primary)] tabular-nums">
                            {yearText}
                            {milestone.year === 2026 && (
                              <span className="ml-1.5 text-[10px] font-semibold text-[var(--accent)] uppercase">
                                Today
                              </span>
                            )}
                          </div>
                          <div className="font-body text-[12px] italic text-[var(--ink-muted)]">
                            {milestone.era_label}
                          </div>
                        </div>

                        <div className="font-body text-[14px] leading-snug text-[var(--ink-muted)]">
                          <span className="mr-1.5 font-mono text-[9.5px] tracking-[0.12em] uppercase md:hidden">
                            Our History:
                          </span>
                          <span className="line-through decoration-[var(--rule-strong)]/35">
                            {milestone.real_event_altered}
                          </span>
                        </div>

                        <div className="font-body text-[14.5px] leading-snug text-[var(--ink-primary)]">
                          <span className="mr-1.5 font-mono text-[9.5px] tracking-[0.12em] text-[var(--accent)] uppercase md:hidden">
                            This Timeline:
                          </span>
                          {milestone.alternate_outcome}
                        </div>

                        <div className="md:text-right">
                          {active ? (
                            <span className="font-mono text-[10.5px] font-semibold tracking-[0.1em] text-[var(--accent)] uppercase">
                              Reading Now
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={loadingMilestoneSlug !== null}
                              onClick={() => onSelectMilestone(milestone)}
                              className="inline-flex cursor-pointer items-center gap-1 font-mono text-[11px] font-medium text-[var(--ink-primary)] underline decoration-[var(--rule-hairline)] underline-offset-4 transition-colors hover:text-[var(--accent)] hover:decoration-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {isLoading ? (
                                <>
                                  <Cog className="h-3 w-3 animate-rotary-spin" />
                                  <span>Printing…</span>
                                </>
                              ) : (
                                <>
                                  <span>Read {yearText}</span>
                                  <ArrowRight className="h-3 w-3" />
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Part B: THE WORLD IN 2026 Callout Card */}
              {worldIn2026 && (
                <div className="mt-6 border-t border-[var(--rule-strong)]/40 pt-6">
                  <div className="border border-[var(--rule-hairline)] bg-[var(--paper-inset)]/65 p-5 sm:p-6">
                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                      <span className="font-mono text-[10.5px] font-semibold tracking-[0.18em] text-[var(--accent)] uppercase">
                        THE WORLD IN 2026
                      </span>
                      {milestone2026 && activeEdition.edition_year !== 2026 && (
                        <button
                          type="button"
                          disabled={loadingMilestoneSlug !== null}
                          onClick={() => onSelectMilestone(milestone2026)}
                          className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--accent)] bg-[var(--accent)] px-3.5 py-1.5 font-mono text-[11px] font-semibold tracking-[0.06em] text-[var(--accent-ink)] uppercase transition-colors hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {loadingMilestoneSlug === milestone2026.slug ? (
                            <>
                              <Cog className="h-3.5 w-3.5 animate-rotary-spin" />
                              <span>Typesetting December 2026…</span>
                            </>
                          ) : (
                            <>
                              <span>Read the December 2026 Front Page</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    <h3 className="mt-2 font-headline text-[1.35rem] sm:text-[1.55rem] font-extrabold leading-tight text-[var(--ink-primary)]">
                      {worldIn2026.headline}
                    </h3>
                    <p className="mt-2 max-w-4xl font-body text-[15px] leading-relaxed text-[var(--ink-secondary)]">
                      {worldIn2026.summary}
                    </p>

                    <div className="mt-5 grid grid-cols-1 gap-5 border-t border-[var(--rule-hairline)] pt-4 md:grid-cols-3 md:gap-0 md:divide-x md:divide-[var(--rule-hairline)]">
                      <div className="md:pr-5">
                        <div className="font-mono text-[10px] font-semibold tracking-[0.14em] text-[var(--ink-muted)] uppercase">
                          Everyday Life
                        </div>
                        <p className="mt-1.5 font-body text-[14px] leading-relaxed text-[var(--ink-secondary)]">
                          {worldIn2026.everyday_life}
                        </p>
                      </div>
                      <div className="md:px-5">
                        <div className="font-mono text-[10px] font-semibold tracking-[0.14em] text-[var(--ink-muted)] uppercase">
                          Geopolitics
                        </div>
                        <p className="mt-1.5 font-body text-[14px] leading-relaxed text-[var(--ink-secondary)]">
                          {worldIn2026.geopolitics}
                        </p>
                      </div>
                      <div className="md:pl-5">
                        <div className="font-mono text-[10px] font-semibold tracking-[0.14em] text-[var(--ink-muted)] uppercase">
                          Tech &amp; Culture
                        </div>
                        <p className="mt-1.5 font-body text-[14px] leading-relaxed text-[var(--ink-secondary)]">
                          {worldIn2026.tech_and_culture}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export default RippleTimelineBar;
