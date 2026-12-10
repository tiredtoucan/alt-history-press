"use client";

import { useState } from "react";
import {
  ArrowRight,
  Award,
  Check,
  ChevronRight,
  Cog,
  Eye,
  Feather,
  GitBranch,
  Link2,
  Radio,
  Sparkles,
  Zap,
} from "lucide-react";
import type {
  Edition,
  EraStyle,
  GenerationSource,
  StoryItem,
} from "@/types/newspaper";
import { ArchivalPlate } from "./ArchivalPlate";

export interface BroadsheetFrontPageProps {
  edition: Edition;
  ancestors: Edition[];
  childrenByHeadline: Record<string, Edition>;
  branchingSlug: string | null;
  isCachedHit?: boolean;
  hasUpvoted?: boolean;
  onBranchStory: (story: StoryItem) => void;
  onNavigateEdition: (edition: Edition) => void;
  onUpvote: () => void;
  onOpenTree: () => void;
  onOpenComposer: () => void;
  treeCount: number;
}

function formatYear(year: number): string {
  if (year < 0) return `${Math.abs(year)} BC`;
  if (year > 0 && year < 500) return `${year} AD`;
  return String(year);
}

function eraMetadata(era: EraStyle): {
  label: string;
  weatherHeading: string;
  marketHeading: string;
  editionBadge: string;
} {
  switch (era) {
    case "parchment":
      return {
        label: "ANTIQUE FOLIO",
        weatherHeading: "PORT & SKY OMENS",
        marketHeading: "MERCHANT & GRAIN LEDGER",
        editionBadge: "PUBLIC PROCLAMATION",
      };
    case "victorian":
      return {
        label: "IMPERIAL RAG EDITION",
        weatherHeading: "TELEGRAPH METEOROLOGY",
        marketHeading: "TELEGRAPH & BULLION EXCHANGE",
        editionBadge: "MORNING DESPATCH",
      };
    case "midcentury":
      return {
        label: "LATE CITY BROADSHEET",
        weatherHeading: "CITY WEATHER BUREAU",
        marketHeading: "ALTERNATE EXCHANGE INDICES",
        editionBadge: "EXTRA FINAL EDITION",
      };
    case "latecentury":
      return {
        label: "INTERNATIONAL EDITION",
        weatherHeading: "GLOBAL FORECAST",
        marketHeading: "WORLD WIRE MARKETS",
        editionBadge: "SATELLITE EDITION",
      };
    case "modern":
      return {
        label: "ARCHIVAL PRINT EDITION",
        weatherHeading: "METROPOLITAN OUTLOOK",
        marketHeading: "ALTERNATE MARKET TICKER",
        editionBadge: "SPECIAL PRINT ISSUE",
      };
  }
}

function sourceBadgeLabel(source: GenerationSource): string {
  switch (source) {
    case "seed":
      return "CURATED ARCHIVE FOLIO";
    case "openai":
      return "AI TELETYPE EDITION";
    case "procedural":
      return "CHRONICLE PRESS ENGINE";
  }
}

function deltaTone(delta: string): "up" | "down" | "flat" {
  const trimmed = delta.trim();
  if (/^(\+|▲|↑)/.test(trimmed)) return "up";
  if (/^(-|−|▼|↓)/.test(trimmed)) return "down";
  return "flat";
}

function truncateLabel(text: string, maxLen = 34): string {
  if (text.length <= maxLen) return text;
  return `${text.slice(0, maxLen - 1).trimEnd()}…`;
}

export function BroadsheetFrontPage({
  edition,
  ancestors,
  childrenByHeadline,
  branchingSlug,
  isCachedHit = false,
  hasUpvoted = false,
  onBranchStory,
  onNavigateEdition,
  onUpvote,
  onOpenTree,
  onOpenComposer,
  treeCount,
}: BroadsheetFrontPageProps) {
  const [copiedPermalink, setCopiedPermalink] = useState(false);

  const era = eraMetadata(edition.era_style);
  const exploredCount = edition.stories.filter(
    (s) => Boolean(childrenByHeadline[s.slug])
  ).length;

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
      className="animate-edition-unfold mx-auto w-full max-w-[1320px] px-2 sm:px-4 lg:px-6 py-4 sm:py-6"
    >
      <div className="newsprint-grain newsprint-shadow border border-[var(--rule-strong)] px-4 py-5 sm:px-8 sm:py-7 lg:px-11 lg:py-9 text-[var(--ink-primary)] transition-colors duration-300">
        {/* ================================================================
            1. POINT OF DIVERGENCE ARCHIVAL STRIP
           ================================================================ */}
        <section
          aria-label="Timeline Point of Divergence"
          className="mb-5 border border-[var(--rule-strong)]/70 border-l-4 border-l-[var(--accent)] bg-[var(--paper-inset)]/90 px-3.5 py-3 sm:px-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 border px-2 py-0.5 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase ${
                  edition.depth === 0
                    ? "border-[var(--rule-strong)] bg-[var(--ink-primary)] text-[var(--paper-bg)]"
                    : "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                }`}
              >
                {edition.depth === 0
                  ? "ROOT EDITION"
                  : `GEN ${edition.depth} FUTURE`}
              </span>
              <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-[var(--accent)] uppercase">
                DIVERGENCE · {edition.divergence_date}
              </span>
              {isCachedHit && (
                <span className="animate-press-stamp inline-flex items-center gap-1 border border-[var(--archive-green)]/45 bg-[var(--archive-green-soft)] px-2 py-0.5 font-mono text-[10px] font-semibold tracking-[0.08em] text-[var(--archive-green)] uppercase">
                  <Zap className="h-3 w-3" />
                  ARCHIVE HIT
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onOpenTree}
                className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--rule-strong)]/75 bg-[var(--paper-bg)] px-2.5 py-1 font-mono text-[11px] font-medium tracking-[0.06em] text-[var(--ink-primary)] uppercase transition-colors hover:bg-[var(--ink-primary)] hover:text-[var(--paper-bg)]"
              >
                <GitBranch className="h-3.5 w-3.5" />
                <span>Timeline Tree</span>
                <span className="ml-0.5 inline-flex h-4 min-w-4 items-center justify-center bg-[var(--accent-soft)] px-1 text-[10px] font-semibold text-[var(--accent)] tabular-nums">
                  {treeCount}
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenComposer}
                className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--accent)] bg-[var(--accent)] px-2.5 py-1 font-mono text-[11px] font-semibold tracking-[0.08em] text-[var(--accent-ink)] uppercase transition-colors hover:bg-[var(--accent-hover)]"
              >
                <Feather className="h-3.5 w-3.5" />
                <span>Rewrite History</span>
              </button>
            </div>
          </div>

          <p className="mt-2 font-body text-[14.5px] sm:text-[15.5px] leading-snug italic text-[var(--ink-secondary)]">
            “{edition.divergence_event}”
          </p>

          {/* Clickable Timeline Ancestor Breadcrumb Trail */}
          <nav
            aria-label="Timeline Branch Lineage"
            className="mt-2.5 flex flex-wrap items-center gap-1 border-t border-[var(--rule-hairline)] pt-2 font-mono text-[11px] text-[var(--ink-muted)]"
          >
            <span className="mr-1 text-[10px] font-semibold tracking-[0.12em] uppercase text-[var(--ink-muted)]">
              LINEAGE:
            </span>
            {ancestors.map((ancestor) => (
              <span key={ancestor.id} className="inline-flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onNavigateEdition(ancestor)}
                  className="cursor-pointer rounded-none border border-transparent px-1.5 py-0.5 text-left text-[var(--ink-primary)] underline decoration-[var(--rule-hairline)] underline-offset-2 transition-colors hover:border-[var(--accent)]/40 hover:bg-[var(--paper-bg)] hover:text-[var(--accent)]"
                  title={`${ancestor.edition_date}: ${ancestor.lead_headline}`}
                >
                  <span className="font-semibold">
                    {formatYear(ancestor.edition_year)}
                  </span>{" "}
                  <span className="hidden sm:inline text-[var(--ink-muted)]">
                    · {truncateLabel(ancestor.lead_headline, 26)}
                  </span>
                </button>
                <ChevronRight className="h-3 w-3 shrink-0 opacity-60" />
              </span>
            ))}
            <span className="inline-flex items-center gap-1 bg-[var(--paper-bg)] px-1.5 py-0.5 font-semibold text-[var(--accent)] border border-[var(--accent)]/35">
              <span>{formatYear(edition.edition_year)}</span>
              <span className="hidden sm:inline font-normal text-[var(--ink-secondary)]">
                · Current Broadsheet
              </span>
            </span>
          </nav>
        </section>

        {/* ================================================================
            2. AUTHENTIC BROADSHEET MASTHEAD & EAR BOXES
           ================================================================ */}
        <header className="mb-6">
          <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-[205px_1fr_205px] lg:grid-cols-[225px_1fr_225px] md:gap-5">
            {/* Left Ear Box: Weather & Edition Type */}
            <div className="order-2 md:order-1 border border-[var(--rule-strong)] bg-[var(--paper-inset)]/65 p-2.5 text-center md:text-left">
              <div className="border-b border-[var(--rule-hairline)] pb-1 font-mono text-[9.5px] font-semibold tracking-[0.14em] text-[var(--accent)] uppercase">
                {era.weatherHeading}
              </div>
              <p className="mt-1.5 font-body text-[12.5px] leading-snug text-[var(--ink-secondary)]">
                {edition.weather_box}
              </p>
              <div className="mt-1.5 font-mono text-[9px] tracking-[0.14em] text-[var(--ink-muted)] uppercase">
                {era.editionBadge}
              </div>
            </div>

            {/* Center Masthead Lockup */}
            <div className="order-1 md:order-2 text-center">
              <div className="mb-1.5 flex items-center justify-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[var(--ink-muted)] uppercase">
                <span className="h-px w-8 bg-[var(--rule-strong)]/40" />
                <span>✦ {era.label} ✦</span>
                <span className="h-px w-8 bg-[var(--rule-strong)]/40" />
              </div>

              <h1 className="masthead-title text-[2.25rem] sm:text-[3.15rem] lg:text-[3.75rem] leading-[1.03] font-bold text-[var(--ink-primary)] text-balance">
                {edition.masthead}
              </h1>

              <p className="mt-1.5 font-body text-[13.5px] sm:text-[15px] italic text-[var(--ink-secondary)]">
                “{edition.masthead_motto}”
              </p>
            </div>

            {/* Right Ear Box: Price Stamp & Volume / Issue */}
            <div className="order-3 border border-[var(--rule-strong)] bg-[var(--paper-inset)]/65 p-2.5 text-center md:text-right">
              <div className="border-b border-[var(--rule-hairline)] pb-1 font-mono text-[9.5px] font-semibold tracking-[0.12em] text-[var(--ink-muted)] uppercase">
                {edition.volume_issue}
              </div>
              <div className="mt-1.5 font-headline text-lg font-extrabold tracking-wide text-[var(--ink-primary)]">
                {edition.price_stamp}
              </div>
              <div className="mt-1 font-mono text-[9.5px] tracking-[0.12em] text-[var(--accent)] uppercase">
                {formatYear(edition.edition_year)} ARCHIVE
              </div>
            </div>
          </div>

          {/* Double-Ruled City / Edition Date / Source Folio Bar */}
          <div className="broadsheet-double-rule-top mt-4 border-b border-[var(--rule-strong)] py-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] tracking-[0.12em] uppercase">
            <span className="font-semibold text-[var(--ink-primary)]">
              {edition.city}
            </span>
            <span className="font-body text-[14px] sm:text-[15px] font-bold tracking-[0.1em] text-[var(--ink-primary)]">
              {edition.edition_date}
            </span>
            <span className="inline-flex items-center gap-1.5 border border-[var(--rule-hairline)] bg-[var(--paper-inset)] px-2 py-0.5 text-[10px] font-medium text-[var(--ink-secondary)]">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]"
              />
              {sourceBadgeLabel(edition.generation_source)}
            </span>
          </div>
        </header>

        {/* ================================================================
            3. ABOVE-THE-FOLD LEAD BANNER HEADLINE & SUBHEADLINE DECK
           ================================================================ */}
        <section className="mb-7 border-b border-[var(--rule-strong)] pb-6 text-center">
          <h2 className="font-headline text-[2rem] sm:text-[3rem] lg:text-[3.7rem] font-black leading-[1.03] tracking-[-0.02em] text-[var(--ink-primary)] text-balance uppercase">
            {edition.lead_headline}
          </h2>

          <div
            aria-hidden="true"
            className="mx-auto my-3.5 flex items-center justify-center gap-2"
          >
            <span className="h-[2px] w-14 bg-[var(--accent)]" />
            <span className="text-[10px] text-[var(--accent)]">◆</span>
            <span className="h-[2px] w-14 bg-[var(--accent)]" />
          </div>

          <p className="mx-auto max-w-4xl font-body text-[18px] sm:text-[21px] leading-snug italic text-[var(--ink-secondary)] text-balance">
            {edition.lead_subheadline}
          </p>

          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-mono text-[11px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
            <span className="font-semibold text-[var(--ink-primary)]">
              By {edition.lead_byline}
            </span>
            <span aria-hidden="true">·</span>
            <span>{edition.lead_dateline}</span>
          </div>
        </section>

        {/* ================================================================
            4. 3-COLUMN BROADSHEET GRID (8 COLS LEAD+BRANCHES | 4 COLS SIDEBAR)
           ================================================================ */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-0">
          {/* LEFT / CENTER COLUMN (8 cols) */}
          <div className="lg:col-span-8 lg:pr-8">
            {/* Lead Archival Illustration Plate */}
            <ArchivalPlate
              motif={edition.lead_illustration_motif}
              caption={edition.lead_illustration_caption}
              eraStyle={edition.era_style}
            />

            {/* Lead Story Dateline & Drop-Cap Multi-Column Prose */}
            <div className="mb-2 flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.14em] text-[var(--accent)] uppercase">
              <span>{edition.lead_dateline}</span>
              <span className="h-px flex-1 bg-[var(--rule-hairline)]" />
              <span className="text-[10px] text-[var(--ink-muted)]">
                SPECIAL DISPATCH
              </span>
            </div>

            <div className="broadsheet-columns font-body text-[16.5px] leading-[1.66] text-[var(--ink-primary)]">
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

            {/* ============================================================
                BRANCHABLE STORIES SECTION (2x2 CLICKABLE FUTURE CARDS)
               ============================================================ */}
            <section
              aria-labelledby="branch-stories-heading"
              className="mt-8 pt-6 broadsheet-double-rule-top"
            >
              <div className="mb-5 flex flex-wrap items-end justify-between gap-2 border-b border-[var(--rule-hairline)] pb-3">
                <div>
                  <div className="flex items-center gap-1.5 font-mono text-[10.5px] font-semibold tracking-[0.16em] text-[var(--accent)] uppercase">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>INTERACTIVE CHRONICLE FORKS</span>
                  </div>
                  <h3
                    id="branch-stories-heading"
                    className="mt-0.5 font-headline text-[1.35rem] sm:text-[1.6rem] font-extrabold leading-tight tracking-[-0.01em] text-[var(--ink-primary)] uppercase"
                  >
                    Click Any Headline to Branch This Timeline’s Future
                  </h3>
                </div>
                <span className="font-mono text-[11px] tracking-[0.08em] text-[var(--ink-muted)] uppercase tabular-nums">
                  {exploredCount} of {edition.stories.length} printed in archive
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
                {edition.stories.map((story) => {
                  const existingChild = childrenByHeadline[story.slug];
                  const isBranchingThis = branchingSlug === story.slug;
                  const isBusyElsewhere =
                    branchingSlug !== null && branchingSlug !== story.slug;
                  const targetYearText = formatYear(story.target_year);

                  return (
                    <button
                      key={story.slug}
                      type="button"
                      disabled={branchingSlug !== null}
                      onClick={() => onBranchStory(story)}
                      className={`group relative flex h-full flex-col border text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                        isBranchingThis
                          ? "cursor-wait border-[var(--accent)] bg-[var(--paper-elevated)] ring-2 ring-[var(--accent)]/30"
                          : existingChild
                            ? "cursor-pointer border-[var(--archive-green)]/55 bg-[var(--paper-elevated)]/85 hover:-translate-y-0.5 hover:border-[var(--archive-green)] hover:bg-[var(--paper-elevated)] hover:shadow-md"
                            : "cursor-pointer border-[var(--rule-strong)]/45 bg-[var(--paper-bg)] hover:-translate-y-0.5 hover:border-[var(--accent)] hover:bg-[var(--paper-elevated)] hover:shadow-md"
                      } ${isBusyElsewhere ? "opacity-60 cursor-not-allowed" : ""} p-4 sm:p-5`}
                    >
                      {/* Top accent ribbon if already explored */}
                      <span
                        aria-hidden="true"
                        className={`absolute inset-x-0 top-0 h-[3px] transition-opacity ${
                          isBranchingThis
                            ? "bg-[var(--accent)] opacity-100"
                            : existingChild
                              ? "bg-[var(--archive-green)] opacity-90"
                              : "bg-[var(--accent)] opacity-0 group-hover:opacity-100"
                        }`}
                      />

                      {/* Kicker + Target Year Stamp */}
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] font-semibold tracking-[0.14em] text-[var(--accent)] uppercase truncate">
                          {story.kicker}
                        </span>
                        <span
                          className={`shrink-0 border px-1.5 py-0.5 font-mono text-[10.5px] font-semibold tracking-[0.06em] tabular-nums ${
                            existingChild
                              ? "border-[var(--archive-green)]/45 bg-[var(--archive-green-soft)] text-[var(--archive-green)]"
                              : "border-[var(--rule-strong)]/40 bg-[var(--paper-inset)] text-[var(--ink-primary)]"
                          }`}
                        >
                          → {targetYearText}
                        </span>
                      </div>

                      {/* Story Headline */}
                      <h4 className="font-headline text-[1.22rem] sm:text-[1.32rem] font-extrabold leading-[1.16] text-[var(--ink-primary)] decoration-[var(--accent)] decoration-2 underline-offset-4 group-hover:underline">
                        {story.headline}
                      </h4>

                      {/* Summary Lead */}
                      <p className="mt-2 font-body text-[14.5px] font-medium leading-snug text-[var(--ink-secondary)]">
                        {story.summary}
                      </p>

                      {/* Body Snippet */}
                      <p className="mt-2 line-clamp-3 font-body text-[13.5px] leading-relaxed text-[var(--ink-muted)]">
                        {story.body}
                      </p>

                      {/* Byline */}
                      <div className="mt-3 font-mono text-[10px] tracking-[0.1em] text-[var(--ink-muted)] uppercase">
                        — {story.byline}
                      </div>

                      {/* Tactile Action Stamp Pill */}
                      <div className="mt-auto pt-3.5">
                        <div className="border-t border-[var(--rule-hairline)] pt-3">
                          {isBranchingThis ? (
                            <div className="relative overflow-hidden border border-[var(--accent)] bg-[var(--accent)] px-3 py-2 font-mono text-[11px] font-semibold tracking-[0.1em] text-[var(--accent-ink)] uppercase">
                              <div className="flex items-center justify-center gap-2">
                                <Cog className="h-3.5 w-3.5 animate-rotary-spin" />
                                <span>
                                  TYPESETTING {targetYearText} EDITION...
                                </span>
                              </div>
                              <div
                                aria-hidden="true"
                                className="animate-press-progress absolute bottom-0 left-0 h-[2px] w-1/3 bg-[var(--paper-bg)]/85"
                              />
                            </div>
                          ) : existingChild ? (
                            <div className="flex flex-wrap items-center justify-between gap-1.5 border border-[var(--archive-green)] bg-[var(--archive-green-soft)] px-2.5 py-2 font-mono text-[10.5px] font-semibold tracking-[0.07em] text-[var(--archive-green)] uppercase transition-colors group-hover:bg-[var(--archive-green)] group-hover:text-[var(--paper-bg)]">
                              <span className="inline-flex items-center gap-1">
                                <Zap className="h-3.5 w-3.5 shrink-0" />
                                <span>
                                  EXPLORED IN ARCHIVE · JUMP TO {targetYearText}{" "}
                                  →
                                </span>
                              </span>
                              <span className="inline-flex items-center gap-1 text-[9.5px] opacity-85 tabular-nums">
                                <Eye className="h-3 w-3" />
                                {existingChild.views_count.toLocaleString()}
                              </span>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between gap-2 border border-[var(--accent)] bg-[var(--accent-soft)]/50 px-3 py-2 font-mono text-[10.5px] font-semibold tracking-[0.1em] text-[var(--accent)] uppercase transition-colors group-hover:bg-[var(--accent)] group-hover:text-[var(--accent-ink)]">
                              <span>✦ PRINT {targetYearText} FUTURE</span>
                              <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" />
                            </div>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* RIGHT SIDEBAR (4 cols with vertical hairline rule) */}
          <aside className="flex flex-col gap-6 lg:col-span-4 lg:border-l lg:border-[var(--rule-hairline)] lg:pl-7">
            {/* A. ALTERNATE MARKET / TELEGRAPH INDICES */}
            {edition.market_ticker.length > 0 && (
              <section className="broadsheet-double-rule-top border border-[var(--rule-hairline)] bg-[var(--paper-inset)]/75 p-4">
                <div className="mb-3 flex items-center justify-between border-b border-[var(--rule-strong)]/40 pb-2">
                  <h3 className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[var(--ink-primary)] uppercase">
                    {era.marketHeading}
                  </h3>
                  <span className="font-mono text-[9.5px] tracking-[0.1em] text-[var(--ink-muted)] uppercase">
                    CLOSING
                  </span>
                </div>

                <ul className="divide-y divide-dotted divide-[var(--rule-strong)]/25">
                  {edition.market_ticker.map((item, idx) => {
                    const tone = deltaTone(item.delta);
                    return (
                      <li
                        key={`${item.label}-${idx}`}
                        className="flex items-baseline justify-between gap-3 py-2 first:pt-0.5 last:pb-0"
                      >
                        <span className="font-body text-[14px] font-medium leading-snug text-[var(--ink-primary)]">
                          {item.label}
                        </span>
                        <div className="flex shrink-0 items-baseline gap-2 font-mono text-[12px] tabular-nums">
                          <span className="font-semibold text-[var(--ink-primary)]">
                            {item.value}
                          </span>
                          <span
                            className={`px-1 py-0.5 text-[10.5px] font-semibold ${
                              tone === "up"
                                ? "bg-[var(--archive-green-soft)] text-[var(--archive-green)]"
                                : tone === "down"
                                  ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                                  : "text-[var(--ink-muted)]"
                            }`}
                          >
                            {item.delta}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}

            {/* B. GLOBAL WIRE DISPATCHES */}
            {edition.wire_briefs.length > 0 && (
              <section className="border-t-2 border-[var(--rule-strong)] pt-3.5">
                <div className="mb-3 flex items-center gap-2">
                  <Radio className="h-3.5 w-3.5 text-[var(--accent)]" />
                  <h3 className="font-mono text-[11px] font-semibold tracking-[0.15em] text-[var(--ink-primary)] uppercase">
                    Global Wire Dispatches
                  </h3>
                </div>

                <ul className="divide-y divide-[var(--rule-hairline)]">
                  {edition.wire_briefs.map((brief, idx) => (
                    <li
                      key={`${brief.dateline}-${idx}`}
                      className="py-2.5 first:pt-0 last:pb-0 font-body text-[14.5px] leading-[1.52] text-[var(--ink-secondary)]"
                    >
                      <span className="mr-1.5 font-mono text-[10.5px] font-semibold tracking-[0.1em] text-[var(--accent)] uppercase">
                        {brief.dateline} —
                      </span>
                      <span>{brief.text}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* C. PERIOD CLASSIFIED ADVERTISEMENT BOX */}
            {edition.classified_ad && (
              <section
                aria-label="Period Classified Advertisement"
                className="relative border-2 border-[var(--rule-strong)] bg-[var(--paper-inset)] p-1.5"
              >
                <div className="border border-dashed border-[var(--rule-strong)]/70 bg-[var(--paper-bg)]/85 px-4 py-4 text-center">
                  {/* Ornate corners */}
                  <div className="mb-2 flex items-center justify-center gap-2 font-mono text-[9.5px] font-semibold tracking-[0.18em] text-[var(--accent)] uppercase">
                    <span>◆</span>
                    <span className="border border-[var(--accent)]/50 bg-[var(--accent-soft)] px-2 py-0.5">
                      {edition.classified_ad.badge}
                    </span>
                    <span>◆</span>
                  </div>

                  <h4 className="font-headline text-[1.2rem] font-black leading-tight tracking-[0.02em] text-[var(--ink-primary)] uppercase">
                    {edition.classified_ad.headline}
                  </h4>

                  <p className="mt-2 font-body text-[14px] leading-relaxed text-[var(--ink-secondary)]">
                    {edition.classified_ad.copy}
                  </p>

                  <div className="mt-3 border-t border-b border-[var(--rule-strong)]/40 py-1.5 font-mono text-[10.5px] font-semibold tracking-[0.08em] text-[var(--ink-primary)] uppercase">
                    {edition.classified_ad.price_or_address}
                  </div>
                </div>
              </section>
            )}

            {/* D. ARCHIVIST SUMMARY & READER STAMP BAR */}
            <section className="mt-auto border-t-2 border-[var(--rule-strong)] pt-4">
              {edition.timeline_summary && (
                <div className="mb-4 border-l-2 border-[var(--brass)] pl-3">
                  <div className="font-mono text-[9.5px] font-semibold tracking-[0.14em] text-[var(--brass)] uppercase">
                    CHRONICLE RECORD
                  </div>
                  <p className="mt-1 font-body text-[13.5px] leading-snug italic text-[var(--ink-secondary)]">
                    {edition.timeline_summary}
                  </p>
                </div>
              )}

              {/* Reader Stamp Bar */}
              <div className="border border-[var(--rule-strong)]/70 bg-[var(--paper-inset)]/80 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={onUpvote}
                    className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-2 border px-3 py-2 font-mono text-[11px] font-semibold tracking-[0.08em] uppercase transition-all ${
                      hasUpvoted
                        ? "animate-press-stamp border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                        : "border-[var(--rule-strong)] bg-[var(--paper-bg)] text-[var(--ink-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    }`}
                  >
                    <Award className="h-4 w-4 shrink-0" />
                    <span>
                      {hasUpvoted ? "Front Page Worthy ✓" : "Front Page Worthy"}
                    </span>
                    <span className="ml-0.5 border-l border-current/25 pl-2 tabular-nums">
                      {edition.upvotes_count.toLocaleString()}
                    </span>
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 pt-0.5 font-mono text-[11px] text-[var(--ink-muted)]">
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Eye className="h-3.5 w-3.5" />
                    <span>
                      {edition.views_count.toLocaleString()}{" "}
                      {edition.views_count === 1 ? "reader" : "readers"}
                    </span>
                  </span>

                  <button
                    type="button"
                    onClick={handleCopyPermalink}
                    className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--rule-hairline)] bg-[var(--paper-bg)] px-2.5 py-1 text-[10.5px] font-medium tracking-[0.06em] text-[var(--ink-primary)] uppercase transition-colors hover:border-[var(--rule-strong)] hover:bg-[var(--paper-elevated)]"
                  >
                    {copiedPermalink ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[var(--archive-green)]" />
                        <span className="text-[var(--archive-green)]">
                          Permalink Copied
                        </span>
                      </>
                    ) : (
                      <>
                        <Link2 className="h-3.5 w-3.5" />
                        <span>Copy Permalink</span>
                      </>
                    )}
                  </button>
                </div>

                {isCachedHit && (
                  <div className="animate-press-stamp flex items-center gap-2 border border-[var(--archive-green)]/40 bg-[var(--archive-green-soft)] px-2.5 py-1.5 font-mono text-[10.5px] font-medium text-[var(--archive-green)]">
                    <Zap className="h-3.5 w-3.5 shrink-0" />
                    <span>Loaded instantaneously from Supabase Archive</span>
                  </div>
                )}
              </div>
            </section>
          </aside>
        </div>
      </div>
    </article>
  );
}

export default BroadsheetFrontPage;
