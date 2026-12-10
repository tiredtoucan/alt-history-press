"use client";

import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  Cog,
  GitBranch,
  Link2,
  MessageSquareText,
} from "lucide-react";
import type { Edition, StoryItem } from "@/types/newspaper";
import { ArchivalPlate } from "./ArchivalPlate";

export interface BroadsheetFrontPageProps {
  edition: Edition;
  ancestors: Edition[];
  childrenByHeadline: Record<string, Edition>;
  branchingSlug: string | null;
  hasUpvoted?: boolean;
  lettersCount: number;
  lettersOpen: boolean;
  treeCount: number;
  has2026Milestone: boolean;
  loading2026: boolean;
  onBranchStory: (story: StoryItem) => void;
  onJumpTo2026: () => void;
  onNavigateEdition: (edition: Edition) => void;
  onUpvote: () => void;
  onToggleLetters: () => void;
  onOpenTree: () => void;
}

function formatYear(year: number): string {
  if (year < 0) return `${Math.abs(year)} BC`;
  if (year > 0 && year < 500) return `${year} AD`;
  return String(year);
}

export function BroadsheetFrontPage({
  edition,
  ancestors,
  childrenByHeadline,
  branchingSlug,
  hasUpvoted = false,
  lettersCount,
  lettersOpen,
  treeCount,
  has2026Milestone,
  loading2026,
  onBranchStory,
  onJumpTo2026,
  onNavigateEdition,
  onUpvote,
  onToggleLetters,
  onOpenTree,
}: BroadsheetFrontPageProps) {
  const [copiedPermalink, setCopiedPermalink] = useState(false);

  const parentEdition =
    ancestors.length > 0 ? ancestors[ancestors.length - 1] : null;
  const visibleStories = edition.stories.slice(0, 3);
  const isAnyGenerating = branchingSlug !== null || loading2026;

  async function handleCopyPermalink() {
    if (typeof window === "undefined") return;
    const url = `${window.location.origin}/edition/${edition.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedPermalink(true);
      window.setTimeout(() => setCopiedPermalink(false), 2200);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = url;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopiedPermalink(true);
      window.setTimeout(() => setCopiedPermalink(false), 2200);
    }
  }

  return (
    <article
      key={edition.id}
      data-era={edition.era_style}
      className="animate-edition-unfold mx-auto w-full max-w-[1220px] px-2 sm:px-6 pb-8"
    >
      <div className="newsprint-grain newsprint-shadow border border-[var(--rule-strong)]/85 px-5 py-7 sm:px-10 sm:py-9 lg:px-14 lg:py-11 text-[var(--ink-primary)] transition-colors duration-300">
        {/* ================================================================
            1. PURE MASTHEAD (Quiet Back Link + Centered Title + Single Folio Line)
           ================================================================ */}
        <header className="mb-8">
          {parentEdition && (
            <div className="mb-4">
              <button
                type="button"
                onClick={() => onNavigateEdition(parentEdition)}
                className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[11px] tracking-[0.08em] text-[var(--ink-muted)] uppercase transition-colors hover:text-[var(--accent)]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>
                  Back to {formatYear(parentEdition.edition_year)} Edition
                </span>
              </button>
            </div>
          )}

          <div className="text-center">
            <h1 className="masthead-title text-[2.35rem] sm:text-[3.4rem] lg:text-[4.1rem] leading-[1.03] font-bold text-[var(--ink-primary)] text-balance">
              {edition.masthead}
            </h1>

            <p className="mt-2 font-body text-[14.5px] sm:text-[16px] italic text-[var(--ink-muted)]">
              “{edition.masthead_motto}”
            </p>
          </div>

          {/* Single clean double-ruled folio metadata line */}
          <div className="broadsheet-double-rule-top mt-5 border-b border-[var(--rule-strong)] py-2.5 flex flex-wrap items-center justify-center sm:justify-between gap-x-5 gap-y-1 font-mono text-[11px] tracking-[0.13em] text-[var(--ink-secondary)] uppercase">
            <span className="font-semibold text-[var(--ink-primary)]">
              {edition.city}
            </span>
            <span className="font-body text-[15px] font-bold tracking-[0.08em] text-[var(--ink-primary)]">
              {edition.edition_date}
            </span>
            <span className="flex items-center gap-3">
              <span>{edition.price_stamp}</span>
              <span aria-hidden="true" className="opacity-45">
                ·
              </span>
              <span>{edition.volume_issue}</span>
            </span>
          </div>
        </header>

        {/* ================================================================
            2. FRONT-PAGE READING AREA (2 Calm Columns on lg: 8 + 4)
           ================================================================ */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-0">
          {/* LEFT READING COLUMN (8 cols) */}
          <div className="lg:col-span-8 lg:pr-10">
            {/* Commanding Lead Banner Headline */}
            <h2 className="font-headline text-[2.05rem] sm:text-[2.85rem] lg:text-[3.35rem] font-black leading-[1.04] tracking-[-0.02em] text-[var(--ink-primary)] text-balance">
              {edition.lead_headline}
            </h2>

            {/* Subheadline Deck */}
            <p className="mt-3.5 font-body text-[18px] sm:text-[20px] leading-snug italic text-[var(--ink-secondary)]">
              {edition.lead_subheadline}
            </p>

            {/* Clean Byline & Dateline */}
            <div className="mt-4 mb-6 flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-[var(--rule-hairline)] pt-3 font-mono text-[11px] tracking-[0.11em] text-[var(--ink-muted)] uppercase">
              <span className="font-semibold text-[var(--ink-primary)]">
                By {edition.lead_byline}
              </span>
              <span aria-hidden="true">·</span>
              <span>{edition.lead_dateline}</span>
            </div>

            {/* Archival Woodcut Plate */}
            <ArchivalPlate
              motif={edition.lead_illustration_motif}
              caption={edition.lead_illustration_caption}
              eraStyle={edition.era_style}
            />

            {/* Generous Drop-Cap Multi-Column Lead Prose */}
            <div className="broadsheet-columns mt-6 font-body text-[17px] leading-[1.72] text-[var(--ink-primary)]">
              {edition.lead_body.map((paragraph, idx) => (
                <p
                  key={idx}
                  className={
                    idx === 0
                      ? "drop-cap mb-4 text-justify"
                      : "mb-4 text-justify indent-5"
                  }
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </div>

          {/* RIGHT SIDEBAR COLUMN (4 cols, 1 crisp vertical hairline, generous whitespace) */}
          <aside className="flex flex-col gap-9 lg:col-span-4 lg:border-l lg:border-[var(--rule-hairline)] lg:pl-9">
            {/* IN BRIEF (Clean Typographic List) */}
            {edition.wire_briefs.length > 0 && (
              <section aria-label="In Brief">
                <h3 className="border-b border-[var(--rule-strong)] pb-2 font-mono text-[11px] font-semibold tracking-[0.16em] text-[var(--ink-primary)] uppercase">
                  In Brief
                </h3>

                <ul className="mt-4 space-y-4">
                  {edition.wire_briefs.map((brief, idx) => (
                    <li
                      key={`${brief.dateline}-${idx}`}
                      className="border-b border-[var(--rule-hairline)] pb-4 last:border-b-0 last:pb-0 font-body text-[15px] leading-[1.58] text-[var(--ink-secondary)]"
                    >
                      <span className="mr-1.5 font-mono text-[10.5px] font-semibold tracking-[0.1em] text-[var(--ink-primary)] uppercase">
                        {brief.dateline} —
                      </span>
                      <span>{brief.text}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* PERIOD CLASSIFIED (Classic Single Framed Vintage Box) */}
            {edition.classified_ad && (
              <section
                aria-label="Period Classified Advertisement"
                className="border border-[var(--rule-strong)] bg-[var(--paper-inset)]/60 p-1.5"
              >
                <div className="border border-dashed border-[var(--rule-strong)]/60 bg-[var(--paper-bg)]/90 px-5 py-5 text-center">
                  <div className="font-mono text-[9.5px] font-semibold tracking-[0.18em] text-[var(--accent)] uppercase">
                    ◆ {edition.classified_ad.badge} ◆
                  </div>

                  <h4 className="mt-2.5 font-headline text-[1.2rem] font-extrabold leading-tight tracking-[0.01em] text-[var(--ink-primary)] uppercase">
                    {edition.classified_ad.headline}
                  </h4>

                  <p className="mt-2.5 font-body text-[14.5px] leading-relaxed text-[var(--ink-secondary)]">
                    {edition.classified_ad.copy}
                  </p>

                  <div className="mt-4 border-t border-[var(--rule-hairline)] pt-2.5 font-mono text-[10.5px] font-medium tracking-[0.08em] text-[var(--ink-primary)] uppercase">
                    {edition.classified_ad.price_or_address}
                  </div>
                </div>
              </section>
            )}
          </aside>
        </div>

        {/* ================================================================
            3. CLEAR NEXT-STEP SECTION BELOW THE LEAD STORY
           ================================================================ */}
        <section
          aria-labelledby="future-stories-heading"
          className="broadsheet-double-rule-top mt-11 pt-7"
        >
          <div className="mb-6">
            <h3
              id="future-stories-heading"
              className="font-mono text-[11px] font-semibold tracking-[0.18em] text-[var(--accent)] uppercase"
            >
              Follow a Story into the Future
            </h3>
            <p className="mt-1 font-body text-[15px] italic text-[var(--ink-muted)]">
              Every headline below opens a new future edition.
            </p>
          </div>

          {/* 3-Column Editorial Strip Separated by Vertical Hairline Rules */}
          <div className="grid grid-cols-1 divide-y divide-[var(--rule-hairline)] md:grid-cols-3 md:divide-x md:divide-y-0">
            {visibleStories.map((story, idx) => {
              const existingChild = childrenByHeadline[story.slug];
              const isBranchingThis = branchingSlug === story.slug;
              const targetYearText = formatYear(story.target_year);

              return (
                <button
                  key={story.slug}
                  type="button"
                  disabled={isAnyGenerating}
                  onClick={() => onBranchStory(story)}
                  className={`group flex flex-col py-5 md:py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                    idx === 0
                      ? "md:pr-7"
                      : idx === visibleStories.length - 1
                        ? "md:pl-7"
                        : "md:px-7"
                  } ${
                    isBranchingThis
                      ? "cursor-wait bg-[var(--paper-tint)]"
                      : isAnyGenerating
                        ? "cursor-not-allowed opacity-55"
                        : "cursor-pointer hover:bg-[var(--paper-tint)]"
                  }`}
                >
                  {/* Kicker · Target Year */}
                  <div className="font-mono text-[10.5px] font-medium tracking-[0.13em] text-[var(--ink-muted)] uppercase">
                    <span>{story.kicker}</span>
                    <span aria-hidden="true" className="mx-1.5">
                      ·
                    </span>
                    <span className="font-semibold text-[var(--ink-primary)] tabular-nums">
                      {targetYearText}
                    </span>
                  </div>

                  {/* Bold Serif Headline */}
                  <h4 className="mt-2 font-headline text-[1.28rem] sm:text-[1.35rem] font-extrabold leading-[1.18] text-[var(--ink-primary)] decoration-[var(--accent)] decoration-2 underline-offset-4 group-hover:underline">
                    {story.headline}
                  </h4>

                  {/* 1-Sentence Summary */}
                  <p className="mt-2.5 font-body text-[14.5px] leading-relaxed text-[var(--ink-secondary)]">
                    {story.summary}
                  </p>

                  {/* Single Subtle Action Line */}
                  <div className="mt-auto pt-4 font-mono text-[11px] font-semibold tracking-[0.06em] uppercase">
                    {isBranchingThis ? (
                      <span className="inline-flex items-center gap-1.5 text-[var(--accent)]">
                        <Cog className="h-3.5 w-3.5 animate-rotary-spin" />
                        <span>Typesetting {targetYearText} Edition…</span>
                      </span>
                    ) : existingChild ? (
                      <span className="inline-flex items-center gap-1 text-[var(--archive-green)]">
                        <span>Jump to {targetYearText} Edition</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[var(--accent)]">
                        <span>Print {targetYearText} Future</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Sleek Jump-to-2026 Invitation Strip */}
          {edition.edition_year !== 2026 && has2026Milestone && (
            <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-b border-[var(--rule-strong)]/30 bg-[var(--paper-inset)]/60 px-5 py-4 sm:flex-row sm:items-center">
              <p className="font-body text-[16px] italic text-[var(--ink-primary)]">
                Want to see how all of this reshaped today?
              </p>
              <button
                type="button"
                disabled={isAnyGenerating}
                onClick={onJumpTo2026}
                className="inline-flex shrink-0 cursor-pointer items-center gap-2 border border-[var(--accent)] bg-[var(--accent)] px-4 py-2 font-mono text-[11.5px] font-semibold tracking-[0.08em] text-[var(--accent-ink)] uppercase transition-colors hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading2026 ? (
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
            </div>
          )}
        </section>

        {/* ================================================================
            4. QUIET BOTTOM ARCHIVAL BAR
           ================================================================ */}
        <footer
          aria-label="Edition Actions"
          className="mt-9 flex flex-wrap items-center justify-center sm:justify-between gap-x-6 gap-y-3 border-t border-[var(--rule-hairline)] pt-5 font-mono text-[11.5px] tracking-[0.06em] text-[var(--ink-muted)]"
        >
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <button
              type="button"
              onClick={onUpvote}
              className={`inline-flex cursor-pointer items-center gap-1.5 transition-colors ${
                hasUpvoted
                  ? "font-semibold text-[var(--accent)]"
                  : "hover:text-[var(--ink-primary)]"
              }`}
            >
              <Award className="h-3.5 w-3.5" />
              <span className="tabular-nums">
                Front Page Worthy ({edition.upvotes_count.toLocaleString()})
              </span>
            </button>

            <span aria-hidden="true" className="opacity-35">
              ·
            </span>

            <button
              type="button"
              aria-expanded={lettersOpen}
              onClick={onToggleLetters}
              className={`inline-flex cursor-pointer items-center gap-1.5 transition-colors ${
                lettersOpen
                  ? "font-semibold text-[var(--ink-primary)] underline underline-offset-4"
                  : "hover:text-[var(--ink-primary)]"
              }`}
            >
              <MessageSquareText className="h-3.5 w-3.5" />
              <span className="tabular-nums">
                Letters to the Editor ({lettersCount})
              </span>
            </button>

            <span aria-hidden="true" className="opacity-35">
              ·
            </span>

            <button
              type="button"
              onClick={onOpenTree}
              className="inline-flex cursor-pointer items-center gap-1.5 transition-colors hover:text-[var(--ink-primary)]"
            >
              <GitBranch className="h-3.5 w-3.5" />
              <span className="tabular-nums">Timeline Tree ({treeCount})</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopyPermalink}
            className="inline-flex cursor-pointer items-center gap-1.5 transition-colors hover:text-[var(--ink-primary)]"
          >
            {copiedPermalink ? (
              <>
                <Check className="h-3.5 w-3.5 text-[var(--archive-green)]" />
                <span className="text-[var(--archive-green)]">Link Copied</span>
              </>
            ) : (
              <>
                <Link2 className="h-3.5 w-3.5" />
                <span>Copy Link</span>
              </>
            )}
          </button>
        </footer>
      </div>
    </article>
  );
}

export default BroadsheetFrontPage;
