import crypto from 'node:crypto';
import type {
  Edition,
  EraStyle,
  GeneratedEditionPayload,
  GenerationSource,
  IllustrationMotif,
  RippleMilestone,
  StoryItem,
  WorldIn2026,
} from '@/types/newspaper';

export interface MilestoneContext {
  milestone: RippleMilestone;
  priorMilestones: RippleMilestone[];
  worldIn2026: WorldIn2026 | null;
}

export function slugify(input: string, maxLen = 48): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, maxLen) || 'edition';
}

export function buildRootCacheKey(divergenceDate: string, divergenceEvent: string): string {
  const normalized = `${divergenceDate.trim().toLowerCase()}::${divergenceEvent
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')}`;
  return `root:${crypto.createHash('sha256').update(normalized).digest('hex').slice(0, 24)}`;
}

export function buildBranchCacheKey(parentEditionId: string, headlineSlug: string): string {
  return `branch:${parentEditionId}:${slugify(headlineSlug, 60)}`;
}

export function extractYearFromDate(dateStr: string): number {
  const bcMatch = dateStr.match(/(\d{1,4})\s*(B\.?C\.?E?\.?)/i);
  if (bcMatch) {
    return -Math.abs(parseInt(bcMatch[1], 10));
  }
  const fourDigit = dateStr.match(/\b(1\d{3}|20\d{2}|21\d{2})\b/);
  if (fourDigit) {
    return parseInt(fourDigit[1], 10);
  }
  const anyNum = dateStr.match(/\b(\d{2,4})\b/);
  if (anyNum) {
    return parseInt(anyNum[1], 10);
  }
  return 1969;
}

export function inferEraStyle(year: number): EraStyle {
  if (year < 1850) return 'parchment';
  if (year < 1920) return 'victorian';
  if (year < 1975) return 'midcentury';
  if (year < 2010) return 'latecentury';
  return 'modern';
}

export function inferMotif(text: string): IllustrationMotif {
  const lower = text.toLowerCase();
  if (/(moon|lunar|apollo|mars|orbit|space|sputnik|rocket|cosmos|star)/.test(lower)) return 'space';
  if (/(treaty|peace|accord|summit|congress|charter|alliance|league|pact)/.test(lower)) return 'treaty';
  if (/(rome|caesar|empire|king|queen|crown|dynasty|napoleon|alexandria|pharaoh|shogun|tsar)/.test(lower)) return 'empire';
  if (/(library|science|atom|nuclear|computer|internet|arpanet|printing|telegraph|tesla|darwin|steam|engine|electric|vaccine|flight)/.test(lower)) return 'science';
  if (/(titanic|ship|fleet|armada|voyage|sea|ocean|canal|harbor|atlantic|pacific)/.test(lower)) return 'maritime';
  if (/(revolution|revolt|strike|uprising|wall|berlin|protest|independence|coup|rebellion)/.test(lower)) return 'revolt';
  if (/(radio|broadcast|television|press|wire|signal|cinema)/.test(lower)) return 'radio';
  if (/(city|metropolis|london|paris|tokyo|new york|venice|constantinople|chicago)/.test(lower)) return 'city';
  return 'globe';
}

export function formatYearLabel(year: number): string {
  if (year < 0) return `${Math.abs(year)} BC`;
  return String(year);
}

function defaultMastheadForEra(era: EraStyle, seedText: string): {
  masthead: string;
  motto: string;
  city: string;
  price: string;
  volume: string;
} {
  const lower = seedText.toLowerCase();
  const isLondon = /(london|britain|england|victoria|thames|titanic|parliament)/.test(lower);
  const isParis = /(paris|france|napoleon|versailles|bastille|french)/.test(lower);
  const isRome = /(rome|caesar|roman|alexandria|constantinople|byzant|mediterranean)/.test(lower);
  const isTokyo = /(tokyo|japan|edo|kyoto|shogun|meiji|pacific)/.test(lower);

  if (era === 'parchment') {
    if (isRome) {
      return {
        masthead: 'ACTA DIURNA MEDITERRANEA',
        motto: 'Public Chronicles Posted by Order of the Civic Scribes',
        city: 'ALEXANDRIA & ROME',
        price: 'TWO OBOLS',
        volume: 'SCROLL XLII · EDITION IV',
      };
    }
    return {
      masthead: isParis ? 'LA GAZETTE DE L’HISTOIRE' : 'THE ROYAL MERCURY & CHRONICLE',
      motto: 'Faithful Intelligence from Every Court, Port & Province',
      city: isParis ? 'PARIS' : 'LONDON',
      price: 'TWO PENCE',
      volume: 'VOL. XIV · NO. 812',
    };
  }
  if (era === 'victorian') {
    return {
      masthead: isLondon
        ? 'THE LONDON ILLUSTRATED TELEGRAPH'
        : isParis
          ? 'LE MONDE UNIVERSEL'
          : 'THE NEW YORK MORNING HERALD',
      motto: 'By Cable, Steam & Courier — Independent in All Things',
      city: isLondon ? 'LONDON' : isParis ? 'PARIS' : 'NEW YORK',
      price: isLondon ? 'ONE PENNY' : 'TWO CENTS',
      volume: 'VOL. LXIV · NO. 19,408',
    };
  }
  if (era === 'midcentury') {
    return {
      masthead: isTokyo
        ? 'THE PACIFIC CHRONICLE'
        : isLondon
          ? 'THE DAILY DISPATCH'
          : 'THE METROPOLITAN CHRONICLE',
      motto: 'All the History That Might Have Been — Late City Final',
      city: isTokyo ? 'TOKYO' : isLondon ? 'LONDON' : 'NEW YORK',
      price: 'TEN CENTS',
      volume: 'VOL. CXIV · NO. 38,914',
    };
  }
  if (era === 'latecentury') {
    return {
      masthead: 'THE INTERNATIONAL HERALD CHRONICLE',
      motto: 'Global Wire Edition · Printed Simultaneously on Four Continents',
      city: 'GENEVA & NEW YORK',
      price: '75 CENTS',
      volume: 'VOL. CLII · NO. 51,203',
    };
  }
  return {
    masthead: 'THE GLOBAL CHRONICLE',
    motto: 'Archival Front Page · Continuous Multiverse Wire',
    city: 'NEW YORK · LONDON · TOKYO',
    price: '$2.50',
    volume: 'VOL. CXCVIII · NO. 64,119',
  };
}

function normalizeWorldIn2026(
  raw: Partial<WorldIn2026> | null | undefined,
  fallback: WorldIn2026 | null
): WorldIn2026 | null {
  if (
    raw &&
    typeof raw === 'object' &&
    typeof raw.headline === 'string' &&
    raw.headline.trim().length > 3 &&
    typeof raw.summary === 'string' &&
    raw.summary.trim().length > 10
  ) {
    return {
      headline: raw.headline.trim(),
      summary: raw.summary.trim(),
      everyday_life:
        typeof raw.everyday_life === 'string' && raw.everyday_life.trim()
          ? raw.everyday_life.trim()
          : fallback?.everyday_life ?? raw.summary.trim(),
      geopolitics:
        typeof raw.geopolitics === 'string' && raw.geopolitics.trim()
          ? raw.geopolitics.trim()
          : fallback?.geopolitics ?? raw.summary.trim(),
      tech_and_culture:
        typeof raw.tech_and_culture === 'string' && raw.tech_and_culture.trim()
          ? raw.tech_and_culture.trim()
          : fallback?.tech_and_culture ?? raw.summary.trim(),
    };
  }
  return fallback;
}

function normalizeRippleTimeline(
  raw: Partial<RippleMilestone>[] | undefined,
  fallback: RippleMilestone[],
  editionYear: number
): RippleMilestone[] {
  if (!Array.isArray(raw) || raw.length < 3) {
    return fallback;
  }

  const seen = new Set<string>();
  const normalized: RippleMilestone[] = raw.slice(0, 6).map((item, idx) => {
    const fb = fallback[Math.min(idx, Math.max(0, fallback.length - 1))];
    const year =
      typeof item?.year === 'number' && Number.isFinite(item.year)
        ? Math.round(item.year)
        : fb?.year ?? (idx === 0 ? editionYear : 2026);
    const shortLabel =
      typeof item?.short_label === 'string' && item.short_label.trim()
        ? item.short_label.trim().slice(0, 48)
        : fb?.short_label ?? `Turning Point ${formatYearLabel(year)}`;
    let slug = slugify(
      item?.slug || `${year < 0 ? `${Math.abs(year)}bc` : year}-${shortLabel}`,
      52
    );
    if (seen.has(slug)) {
      slug = `${slug}-${idx + 1}`;
    }
    seen.add(slug);

    return {
      slug,
      year,
      date_label:
        typeof item?.date_label === 'string' && item.date_label.trim()
          ? item.date_label.trim()
          : fb?.date_label ?? formatYearLabel(year),
      short_label: shortLabel,
      real_event_altered:
        typeof item?.real_event_altered === 'string' && item.real_event_altered.trim()
          ? item.real_event_altered.trim()
          : fb?.real_event_altered ?? 'Conventional trajectory of the era',
      alternate_outcome:
        typeof item?.alternate_outcome === 'string' && item.alternate_outcome.trim()
          ? item.alternate_outcome.trim()
          : fb?.alternate_outcome ?? shortLabel,
      era_label:
        typeof item?.era_label === 'string' && item.era_label.trim()
          ? item.era_label.trim()
          : year === 2026
            ? 'Today · 2026'
            : idx === 0
              ? 'Divergence'
              : fb?.era_label ?? 'Ripple',
    };
  });

  normalized.sort((a, b) => a.year - b.year);

  // Guarantee a 2026 present-day stop when the root starts before 2026
  if (editionYear < 2026 && !normalized.some((m) => m.year === 2026)) {
    const fallback2026 = fallback.find((m) => m.year === 2026);
    if (fallback2026) {
      if (normalized.length >= 6) {
        normalized[normalized.length - 1] = fallback2026;
      } else {
        normalized.push(fallback2026);
      }
    }
  }

  return normalized;
}

function normalizePayload(
  raw: Partial<GeneratedEditionPayload>,
  fallback: GeneratedEditionPayload,
  preserveTimelineFromFallback = false
): GeneratedEditionPayload {
  const validEras: EraStyle[] = ['parchment', 'victorian', 'midcentury', 'latecentury', 'modern'];
  const validMotifs: IllustrationMotif[] = [
    'space',
    'treaty',
    'empire',
    'science',
    'maritime',
    'revolt',
    'city',
    'radio',
    'globe',
  ];

  const editionYear =
    typeof raw.edition_year === 'number' && Number.isFinite(raw.edition_year)
      ? Math.round(raw.edition_year)
      : fallback.edition_year;

  const eraStyle: EraStyle = validEras.includes(raw.era_style as EraStyle)
    ? (raw.era_style as EraStyle)
    : inferEraStyle(editionYear);

  const motif: IllustrationMotif = validMotifs.includes(
    raw.lead_illustration_motif as IllustrationMotif
  )
    ? (raw.lead_illustration_motif as IllustrationMotif)
    : fallback.lead_illustration_motif;

  const rawStories: StoryItem[] =
    Array.isArray(raw.stories) && raw.stories.length >= 2
      ? raw.stories.slice(0, 3).map((s, idx) => {
          const fb = fallback.stories[idx] ?? fallback.stories[0];
          const rawTargetYear =
            typeof s?.target_year === 'number' && Number.isFinite(s.target_year)
              ? Math.round(s.target_year)
              : fb.target_year;
          const targetYear =
            rawTargetYear > editionYear ? rawTargetYear : fb.target_year;
          const headline =
            typeof s?.headline === 'string' && s.headline.trim().length > 4
              ? s.headline.trim()
              : fb.headline;
          return {
            slug: slugify(s?.slug || headline || `story-${idx + 1}`, 44),
            kicker:
              typeof s?.kicker === 'string' && s.kicker.trim()
                ? s.kicker.trim().toUpperCase()
                : fb.kicker,
            headline,
            summary:
              typeof s?.summary === 'string' && s.summary.trim() ? s.summary.trim() : fb.summary,
            byline:
              typeof s?.byline === 'string' && s.byline.trim() ? s.byline.trim() : fb.byline,
            body: typeof s?.body === 'string' && s.body.trim() ? s.body.trim() : fb.body,
            target_year: targetYear,
            target_date_label:
              typeof s?.target_date_label === 'string' && s.target_date_label.trim()
                ? s.target_date_label.trim()
                : formatYearLabel(targetYear),
            branch_premise:
              typeof s?.branch_premise === 'string' && s.branch_premise.trim()
                ? s.branch_premise.trim()
                : `${headline} — ${typeof s?.summary === 'string' ? s.summary : fb.summary}`,
          };
        })
      : fallback.stories.slice(0, 3);

  // Pad to 3 crisp stories if AI returned only 2
  const stories: StoryItem[] = [...rawStories];
  while (stories.length < 3 && fallback.stories[stories.length]) {
    stories.push(fallback.stories[stories.length]);
  }

  // Ensure story slugs are unique within the edition
  const seenSlugs = new Set<string>();
  const uniqueStories = stories.map((story, i) => {
    let candidate = story.slug || `story-${i + 1}`;
    if (seenSlugs.has(candidate)) {
      candidate = `${candidate}-${i + 1}`;
    }
    seenSlugs.add(candidate);
    return { ...story, slug: candidate };
  });

  const leadBody =
    Array.isArray(raw.lead_body) && raw.lead_body.filter((p) => typeof p === 'string' && p.trim()).length >= 2
      ? raw.lead_body.filter((p): p is string => typeof p === 'string' && p.trim().length > 0).slice(0, 4)
      : fallback.lead_body;

  const wireBriefs =
    Array.isArray(raw.wire_briefs) && raw.wire_briefs.length >= 2
      ? raw.wire_briefs.slice(0, 3).map((b, i) => ({
          dateline:
            typeof b?.dateline === 'string' && b.dateline.trim()
              ? b.dateline.trim().toUpperCase()
              : fallback.wire_briefs[i]?.dateline ?? 'WIRE',
          text:
            typeof b?.text === 'string' && b.text.trim()
              ? b.text.trim()
              : fallback.wire_briefs[i]?.text ?? '',
        }))
      : fallback.wire_briefs;

  const marketTicker =
    Array.isArray(raw.market_ticker) && raw.market_ticker.length >= 2
      ? raw.market_ticker.slice(0, 4).map((m, i) => ({
          label:
            typeof m?.label === 'string' && m.label.trim()
              ? m.label.trim()
              : fallback.market_ticker[i]?.label ?? 'INDEX',
          value:
            typeof m?.value === 'string' && m.value.trim()
              ? m.value.trim()
              : fallback.market_ticker[i]?.value ?? '100.0',
          delta:
            typeof m?.delta === 'string' && m.delta.trim()
              ? m.delta.trim()
              : fallback.market_ticker[i]?.delta ?? '+1.2%',
        }))
      : fallback.market_ticker;

  const classifiedAd =
    raw.classified_ad && typeof raw.classified_ad.headline === 'string' && raw.classified_ad.headline.trim()
      ? {
          headline: raw.classified_ad.headline.trim(),
          copy: raw.classified_ad.copy?.trim() || fallback.classified_ad.copy,
          price_or_address:
            raw.classified_ad.price_or_address?.trim() || fallback.classified_ad.price_or_address,
          badge: raw.classified_ad.badge?.trim() || fallback.classified_ad.badge,
        }
      : fallback.classified_ad;

  return {
    edition_date: raw.edition_date?.trim() || fallback.edition_date,
    edition_year: editionYear,
    era_style: eraStyle,
    masthead:
      raw.masthead?.trim() &&
      raw.masthead.trim().toUpperCase() !== 'THE ALTERNATE PRESS'
        ? raw.masthead.trim().toUpperCase()
        : fallback.masthead,
    masthead_motto: raw.masthead_motto?.trim() || fallback.masthead_motto,
    city: raw.city?.trim().toUpperCase() || fallback.city,
    price_stamp: raw.price_stamp?.trim().toUpperCase() || fallback.price_stamp,
    volume_issue: raw.volume_issue?.trim().toUpperCase() || fallback.volume_issue,
    lead_headline:
      typeof raw.lead_headline === 'string' && raw.lead_headline.trim().length >= 3
        ? raw.lead_headline.trim().slice(0, 220)
        : fallback.lead_headline,
    lead_subheadline: raw.lead_subheadline?.trim() || fallback.lead_subheadline,
    lead_byline: raw.lead_byline?.trim() || fallback.lead_byline,
    lead_dateline: raw.lead_dateline?.trim().toUpperCase() || fallback.lead_dateline,
    lead_body: leadBody,
    lead_illustration_motif: motif,
    lead_illustration_caption:
      raw.lead_illustration_caption?.trim() || fallback.lead_illustration_caption,
    stories: uniqueStories,
    wire_briefs: wireBriefs,
    classified_ad: classifiedAd,
    market_ticker: marketTicker,
    weather_box: raw.weather_box?.trim() || fallback.weather_box,
    timeline_summary: raw.timeline_summary?.trim() || fallback.timeline_summary,
    ripple_timeline: preserveTimelineFromFallback
      ? fallback.ripple_timeline
      : normalizeRippleTimeline(raw.ripple_timeline, fallback.ripple_timeline, editionYear),
    world_in_2026: preserveTimelineFromFallback
      ? fallback.world_in_2026
      : normalizeWorldIn2026(raw.world_in_2026, fallback.world_in_2026),
  };
}

function buildProceduralRippleTimeline(
  startYear: number,
  divergenceDate: string,
  eventClean: string
): RippleMilestone[] {
  const shortEvent = eventClean.split(/[.;,:]/)[0].trim().slice(0, 32) || 'Historic Shift';
  const span = 2026 - startYear;

  if (span <= 0) {
    return [
      {
        slug: slugify(`${startYear}-divergence-${shortEvent}`, 48),
        year: startYear,
        date_label: divergenceDate,
        short_label: shortEvent,
        real_event_altered: 'Expected course of contemporary global affairs',
        alternate_outcome: eventClean,
        era_label: 'Divergence',
      },
    ];
  }

  const pickYear = (fraction: number, prevYear: number, slotsLeft: number): number => {
    const raw = Math.round(startYear + span * fraction);
    const minY = prevYear + 1;
    const maxY = 2026 - slotsLeft;
    if (minY > maxY) return Math.min(2025, prevYear);
    return Math.max(minY, Math.min(maxY, raw));
  };

  const y1 = pickYear(0.12, startYear, 4);
  const y2 = pickYear(0.3, y1, 3);
  const y3 = pickYear(0.56, y2, 2);
  const y4 = pickYear(0.8, y3, 1);

  const candidates: RippleMilestone[] = [
    {
      slug: slugify(`${startYear < 0 ? `${Math.abs(startYear)}bc` : startYear}-${shortEvent}`, 48),
      year: startYear,
      date_label: divergenceDate,
      short_label: shortEvent,
      real_event_altered: `Original historical outcome on ${divergenceDate}`,
      alternate_outcome: eventClean,
      era_label: 'Divergence',
    },
    {
      slug: slugify(`${y1}-first-treaty-realignment`, 48),
      year: y1,
      date_label: `June 14, ${formatYearLabel(y1)}`,
      short_label: 'Treaty Realignment',
      real_event_altered: `Traditional alliances & rivalries of ${formatYearLabel(y1)}`,
      alternate_outcome: `Rival powers ratify an emergency charter adapting trade, currency, and security to the shock of ${formatYearLabel(startYear)}.`,
      era_label: 'First Ripple',
    },
    {
      slug: slugify(`${y2}-industrial-leap-charter`, 48),
      year: y2,
      date_label: `October 9, ${formatYearLabel(y2)}`,
      short_label: 'Industrial Leap',
      real_event_altered: `Slow incremental technology adoption in ${formatYearLabel(y2)}`,
      alternate_outcome: `Redirected treasuries and joint laboratories unleash a generation-defining infrastructure and scientific boom decades ahead of schedule.`,
      era_label: 'New Order',
    },
    {
      slug: slugify(`${y3}-civic-renaissance-accord`, 48),
      year: y3,
      date_label: `April 19, ${formatYearLabel(y3)}`,
      short_label: 'Civic Renaissance',
      real_event_altered: `Mid-era political stalemates and ideological fractures of ${formatYearLabel(y3)}`,
      alternate_outcome: `A generation raised entirely inside the new order rewrites constitutions, urban transit, and public media across five continents.`,
      era_label: 'Global Pivot',
    },
    {
      slug: slugify(`${y4}-continental-network-era`, 48),
      year: y4,
      date_label: `September 3, ${formatYearLabel(y4)}`,
      short_label: 'Continental Mesh',
      real_event_altered: `Late-era geopolitical crises and energy bottlenecks of ${formatYearLabel(y4)}`,
      alternate_outcome: `Synchronized international grids, rapid transit corridors, and open archival networks tie major regions into a single civic commons.`,
      era_label: 'Modern Shift',
    },
    {
      slug: slugify(`2026-present-day-${shortEvent}`, 48),
      year: 2026,
      date_label: 'December 10, 2026',
      short_label: 'Present Day',
      real_event_altered: 'Our familiar 2026 geopolitical map, economy, and daily culture',
      alternate_outcome: `By December 2026, centuries or decades of compounding consequences from ${divergenceDate} have remade borders, cities, technology, and everyday life.`,
      era_label: 'Today · 2026',
    },
  ];

  // Deduplicate by year in case of very narrow spans (e.g. divergence in 2023)
  const seenYears = new Set<number>();
  return candidates.filter((m) => {
    if (seenYears.has(m.year)) return false;
    seenYears.add(m.year);
    return true;
  });
}

function buildProceduralWorldIn2026(
  divergenceDate: string,
  eventClean: string
): WorldIn2026 {
  return {
    headline: `A World Remade by the Turning Point of ${divergenceDate}`,
    summary: `Looking back from December 2026, the moment when ${eventClean} stands as the hinge of modern civilization—rerouting alliances, accelerating science, and reshaping the cities and institutions people take for granted today.`,
    everyday_life: `Ordinary citizens commute along high-speed civic corridors, read multilingual broadsheets alongside pocket terminals, and take public institutions born from ${divergenceDate} completely for granted.`,
    geopolitics: `Old twentieth-century rivalries gave way to regional federations and shared resource charters forged in the decades after ${divergenceDate}, shifting today's debates toward frontier governance and open trade.`,
    tech_and_culture: `Public research syndicates accelerated clean engineering and global communication standards, while architecture, cinema, and street slang blend cross-cultural traditions that never met in our own timeline.`,
  };
}

export function generateProceduralEdition(params: {
  divergenceDate: string;
  divergenceEvent: string;
  targetYear?: number;
  targetDateLabel?: string;
  parentEdition?: Edition | null;
  branchHeadline?: string | null;
  branchPremise?: string | null;
  milestoneContext?: MilestoneContext | null;
}): GeneratedEditionPayload {
  const milestone = params.milestoneContext?.milestone ?? null;
  const baseYear =
    milestone?.year ?? params.targetYear ?? extractYearFromDate(params.divergenceDate);
  const era = inferEraStyle(baseYear);
  const combinedText = `${params.divergenceEvent} ${params.branchHeadline ?? ''} ${params.branchPremise ?? ''} ${milestone?.alternate_outcome ?? ''}`;
  const motif = inferMotif(combinedText);
  const meta = defaultMastheadForEra(era, combinedText);
  const isMilestone = Boolean(milestone);
  const isBranch = Boolean(params.parentEdition && params.branchHeadline);

  const eventClean = params.divergenceEvent.trim().replace(/\.$/, '');
  const branchClean = (
    milestone?.alternate_outcome ||
    params.branchPremise ||
    params.branchHeadline ||
    eventClean
  )
    .trim()
    .replace(/\.$/, '');

  const editionDate = isMilestone
    ? milestone!.date_label
    : isBranch
      ? params.targetDateLabel && /\d/.test(params.targetDateLabel)
        ? params.targetDateLabel
        : `October 14, ${formatYearLabel(baseYear)}`
      : params.divergenceDate.trim();

  const worldIn2026 =
    params.milestoneContext?.worldIn2026 ??
    params.parentEdition?.world_in_2026 ??
    buildProceduralWorldIn2026(params.divergenceDate, eventClean);

  const rippleTimeline =
    params.parentEdition?.ripple_timeline?.length
      ? params.parentEdition.ripple_timeline
      : buildProceduralRippleTimeline(
          extractYearFromDate(params.divergenceDate),
          params.divergenceDate.trim(),
          eventClean
        );

  const is2026Present = baseYear === 2026 && isMilestone;

  const leadHeadline = is2026Present
    ? (worldIn2026.headline || milestone!.short_label).toUpperCase()
    : isMilestone
      ? `${milestone!.short_label.toUpperCase()}: NEW WATERSHED RESHAPES ${formatYearLabel(baseYear)}`
      : isBranch
        ? `${params.branchHeadline!.toUpperCase()}`
        : `${eventClean.slice(0, 72).toUpperCase()}; CAPITALS SCRAMBLE AS NEW ORDER DAWNS`;

  const leadSubheadline = is2026Present
    ? worldIn2026.summary
    : isMilestone
      ? `${milestone!.alternate_outcome} Historians trace the turning point directly back to ${params.divergenceDate}.`
      : isBranch
        ? `Years after ${params.divergenceDate}, the ripple effects of "${eventClean}" reshape treaties, trade lanes, and daily life across five continents.`
        : `Extraordinary dispatch confirms historic turning point on ${params.divergenceDate}; diplomats, scientists, and citizens brace for an unwritten century.`;

  const bylines: Record<EraStyle, string> = {
    parchment: 'By Our Special Correspondent by Packet Boat & Rider',
    victorian: 'By Alistair Finch, Chief Continental Correspondent',
    midcentury: 'By Eleanor Vance, Senior Wire Desk Correspondent',
    latecentury: 'By Clara Lindqvist, Global Bureau Chief',
    modern: 'By Mateo Alvarez & Foreign Desk Bureaus',
  };

  const leadBody = is2026Present
    ? [
        `${worldIn2026.summary} Across ${meta.city} and partner capitals this December morning, citizens paused to mark how decisively the turning point of ${params.divergenceDate}—when ${eventClean}—rewrote every assumption of modern life.`,
        `${worldIn2026.geopolitics} In council chambers and neighborhood assemblies alike, lawmakers now negotiate treaties and infrastructure budgets that would be unrecognizable in any world where ${params.divergenceDate} had unfolded along familiar lines.`,
        `${worldIn2026.everyday_life} Meanwhile, ${worldIn2026.tech_and_culture} Yet even amid celebration, younger delegates warn that the next decade will bring sharper tests of governance, equity, and ambition across every frontier.`,
      ]
    : isBranch || isMilestone
      ? [
          `What began on ${params.divergenceDate} when ${eventClean} has reached an unmistakable watershed today. Across ${meta.city} and allied capitals, crowds gathered outside civic plazas and dispatch bureaus as official bulletins confirmed the culmination of ${branchClean}.`,
          `Historians note that the institutional chain reaction set in motion since ${params.parentEdition?.edition_date ?? params.divergenceDate} left old orthodoxies obsolete. Ministries that once resisted the shift are now racing to draft joint charters, recalibrate currencies, and retrain a generation raised entirely inside this altered world.`,
          `Yet beneath the celebratory salutes, sharp debates already fracture the assembly floor. Delegates from competing provinces warn that the next decade will test whether this bold experiment endures—or splits the world along entirely unforeseen fault lines.`,
        ]
      : [
          `An astonishing turn of events stunned observers around the globe today as verified dispatches confirmed that ${eventClean}. Within hours of the first bulletins reaching ${meta.city}, emergency sessions were convened in legislatures, academies, and bourses from Europe to the Pacific as envoys scrambled to assess the shock.`,
          `Veteran chroniclers struggled to find precedent for a single afternoon capable of redirecting the compass of an entire era. Markets halted briefly before surging along unexpected corridors, while ordinary citizens lined the boulevards clutching special-extra editions still warm from the flatbed press.`,
          `Already, embassies and research syndicates are sketching plans that would have seemed pure fantasy twenty-four hours ago. Whether today marks the opening chapter of a golden coalition or the prologue to a fiercer rivalry will be decided in the months and decades immediately ahead.`,
        ];

  const y1 = baseYear + 3;
  const y2 = baseYear + 6;
  const y3 = baseYear + 11;

  const stories: StoryItem[] = [
    {
      slug: slugify(`accord-${y1}-${branchClean.slice(0, 20)}`),
      kicker: 'DIPLOMATIC CABLE',
      headline: `Emergency Grand Charter Proposed as Rival Powers Realign After ${formatYearLabel(baseYear)}`,
      summary: `Envoys draft an unprecedented supranational compact to govern the fallout of ${branchClean.slice(0, 80)}.`,
      byline: 'From Our Geneva Bureau',
      body: `Behind closed doors, senior plenipotentiaries circulated a twelve-article draft that would redraw spheres of trade and security before ${formatYearLabel(y1)}.`,
      target_year: y1,
      target_date_label: `June 18, ${formatYearLabel(y1)}`,
      branch_premise: `The Grand Charter drafted after "${branchClean}" is ratified—or dramatically collapses—reshaping world alliances by ${formatYearLabel(y1)}.`,
    },
    {
      slug: slugify(`invention-${y2}-${branchClean.slice(0, 20)}`),
      kicker: 'SCIENCE & INDUSTRY',
      headline: `Syndicate Unveils Radical Engineering Leap Funded by the New Era`,
      summary: `Flush with redirected treasury grants, laboratories announce a breakthrough decades ahead of schedule.`,
      byline: 'By H. K. Mercer, Science Editor',
      body: `Engineers demonstrated a working prototype before stunned commissioners this morning, promising commercial deployment across major corridors by ${formatYearLabel(y2)}.`,
      target_year: y2,
      target_date_label: `November 3, ${formatYearLabel(y2)}`,
      branch_premise: `A radical technological breakthrough accelerated by "${branchClean}" goes into mass public operation in ${formatYearLabel(y2)}, transforming cities and labor.`,
    },
    {
      slug: slugify(`culture-${y3}-${branchClean.slice(0, 20)}`),
      kicker: 'SOCIETY & DISSENT',
      headline: `A Generation Born After the Turning Point Challenges the Old Guard`,
      summary: `Manifestos, independent presses, and civic leagues demand a radical rethinking of citizenship and borders.`,
      byline: 'By Miriam Okafor',
      body: `In lecture halls and cafés, young thinkers argue that institutions built before ${params.divergenceDate} can no longer speak for a transformed public.`,
      target_year: y3,
      target_date_label: `April 22, ${formatYearLabel(y3)}`,
      branch_premise: `A sweeping cultural and political youth movement born from the world of "${branchClean}" sweeps elections and transforms society by ${formatYearLabel(y3)}.`,
    },
  ];

  const wireBriefs = [
    {
      dateline: 'GENEVA',
      text: `Postal and telegraph unions standardize new transcontinental relay tariffs effective Monday at noon.`,
    },
    {
      dateline: 'LONDON',
      text: `Royal Exchange clerks extend trading hours after record dispatches arrive from Mediterranean and Pacific ports.`,
    },
    {
      dateline: 'TOKYO',
      text: `Imperial Observatory confirms synchronized time-ball signals across twelve maritime stations.`,
    },
  ];

  const classifiedAd =
    era === 'parchment'
      ? {
          headline: 'CHRONOMETER & ASTROLABE MAKERS',
          copy: 'Finely engraved brass instruments calibrated for the New Meridian. Guaranteed true upon land or tempestuous sea.',
          price_or_address: 'Sign of the Golden Compass, Fleet Alley',
          badge: 'BY ROYAL WARRANT',
        }
      : era === 'victorian'
        ? {
            headline: 'TRANS-CONTINENTAL AERO-COACH LINE',
            copy: 'Reserve first-class berths aboard our new steam-heated dirigible express. Dining saloon & wireless salon included.',
            price_or_address: 'Tickets 14 Shillings · Grand Terminus',
            badge: 'NEW ROUTE',
          }
        : {
            headline: 'ATLAS CHRONICLE TELETYPE SERVICE',
            copy: 'Receive synchronized bulletins from twenty-four alternate capitals direct to your parlor or counting house.',
            price_or_address: '42 Press Row · Subscription 12¢ Weekly',
            badge: 'SPECIAL EDITION',
          };

  const marketTicker = [
    { label: 'CONSULS 3%', value: '104.75', delta: '+2.4%' },
    { label: 'TRANS-OCEANIC', value: '218.40', delta: '+6.1%' },
    { label: 'GOLD BULLION', value: '35.12', delta: '-0.8%' },
    { label: 'NEW VENTURES', value: '164.90', delta: '+9.3%' },
  ];

  return {
    edition_date: editionDate,
    edition_year: baseYear,
    era_style: era,
    masthead: meta.masthead,
    masthead_motto: meta.motto,
    city: meta.city,
    price_stamp: meta.price,
    volume_issue: meta.volume,
    lead_headline: leadHeadline,
    lead_subheadline: leadSubheadline,
    lead_byline: bylines[era],
    lead_dateline: `${meta.city}, ${editionDate.toUpperCase()}`,
    lead_body: leadBody,
    lead_illustration_motif: motif,
    lead_illustration_caption: `Fig. 1 — Archival front-page plate commemorating the turning point of ${editionDate}.`,
    stories,
    wire_briefs: wireBriefs,
    classified_ad: classifiedAd,
    market_ticker: marketTicker,
    weather_box: `FAIR & BRISK — High 64°F, Low 48°F. Barometer rising steadily; clear skies over ${meta.city}.`,
    timeline_summary: `After ${eventClean} on ${params.divergenceDate}, ${branchClean} reshapes the world of ${formatYearLabel(baseYear)}.`,
    ripple_timeline: rippleTimeline,
    world_in_2026: worldIn2026,
  };
}

export const DEFAULT_OPENAI_MODEL = 'gpt-4.1';

export function getConfiguredOpenAIModel(): string {
  return process.env.OPENAI_MODEL?.trim() || DEFAULT_OPENAI_MODEL;
}

function buildModelRequestBody(
  model: string,
  systemContent: string,
  userContent: string
): Record<string, unknown> {
  const body: Record<string, unknown> = {
    model,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: systemContent },
      { role: 'user', content: userContent },
    ],
  };

  if (/^gpt-5/i.test(model)) {
    body.reasoning_effort = 'none';
    body.temperature = 0.85;
  } else if (!/^(o1|o3|o4)/i.test(model)) {
    body.temperature = 0.85;
  }

  return body;
}

export async function generateNewspaperEdition(params: {
  divergenceDate: string;
  divergenceEvent: string;
  targetYear?: number;
  targetDateLabel?: string;
  parentEdition?: Edition | null;
  branchHeadline?: string | null;
  branchPremise?: string | null;
  ancestorSummaries?: string[];
  milestoneContext?: MilestoneContext | null;
}): Promise<{ payload: GeneratedEditionPayload; source: GenerationSource }> {
  const fallback = generateProceduralEdition(params);
  const apiKey = process.env.OPENAI_API_KEY?.trim();

  if (!apiKey) {
    return { payload: fallback, source: 'procedural' };
  }

  const isMilestone = Boolean(params.milestoneContext?.milestone);
  const isBranch = Boolean(!isMilestone && params.parentEdition && params.branchHeadline);
  const isRoot = !isMilestone && !isBranch;

  const historyContext = params.ancestorSummaries?.length
    ? params.ancestorSummaries.map((s, i) => `Step ${i + 1}: ${s}`).join('\n')
    : `Point of Divergence (${params.divergenceDate}): ${params.divergenceEvent}`;

  const systemPrompt = `You are the Chief Archival Editor of a Pulitzer-worthy alternate-history broadsheet archive.
Given a historical date and point of divergence (and optionally a prior ripple arc or clicked headline jumping further into that alternate future), produce an immersive, razor-sharp, deeply authentic newspaper FRONT PAGE printed in that alternate reality.

Editorial Craft Rules:
1. Write strictly in-universe, as if a genuine newspaper rolled off the presses on edition_date in that world. NEVER use meta terms like "alternate history", "timeline", "divergence", or "what if" inside articles, headlines, or ads. (You MAY reference real altered history cleanly inside the structured ripple_timeline and world_in_2026 metadata fields when requested.)
2. Invent an authentic period newspaper masthead for that city and era (e.g. "THE LONDON MORNING CHRONICLE", "ACTA DIURNA ALEXANDRINA", "LE COURRIER IMPÉRIAL", "THE TERRESTRIAL & ORBITAL CHRONICLE") — NEVER name the paper "The Alternate Press".
3. Nail the era's voice, period slang, idioms, spelling conventions, currency, honorifics, and editorial gravitas.
4. Weave real historical figures of that exact era into unexpected, plausible alternate fates—promotions, alliances, eccentric rivalries, scandals, or careers altered by the butterfly effect.
5. Ground the lead story in 3 rich, vivid broadsheet paragraphs (60-85 words each) showing concrete geopolitical, economic, and everyday human consequences—not vague abstractions.
6. Make classified_ad bitingly witty period satire, and tailor wire_briefs and market_ticker to the altered global map and economy.
7. Include EXACTLY 3 razor-sharp clickable front-page "stories" (quality over noise). Each story MUST act as an irresistible portal into a SPECIFIC future date (target_year strictly 2 to 18 years AFTER edition_year) so clicking it prints a compelling next newspaper.
8. When writing a milestone or child branch edition, carry unmistakable causal continuity across EVERY prior milestone or ancestor edition—reference earlier treaties, inventions, crises, and cultural turns as lived history that shaped the new decade.
9. Return ONLY valid JSON matching the exact schema requested.`;

  let userPrompt: string;
  if (isMilestone && params.milestoneContext) {
    const { milestone, priorMilestones, worldIn2026 } = params.milestoneContext;
    const priorArc = priorMilestones.length
      ? priorMilestones
          .map(
            (m, i) =>
              `${i + 1}. [${m.date_label} · ${m.short_label}] Instead of "${m.real_event_altered}" -> ${m.alternate_outcome}`
          )
          .join('\n')
      : `Point of Divergence (${params.divergenceDate}): ${params.divergenceEvent}`;
    const dossier2026 = worldIn2026
      ? `\nWORLD IN 2026 DOSSIER:\n- Headline: ${worldIn2026.headline}\n- Summary: ${worldIn2026.summary}\n- Everyday Life: ${worldIn2026.everyday_life}\n- Geopolitics: ${worldIn2026.geopolitics}\n- Tech & Culture: ${worldIn2026.tech_and_culture}`
      : '';

    userPrompt = `ORIGINAL POINT OF DIVERGENCE (${params.divergenceDate}): ${params.divergenceEvent}

PRIOR ALTERED HISTORY LEADING UP TO THIS EDITION:
${priorArc}

TARGET MILESTONE TO PRINT NOW:
- Date: ${milestone.date_label} (edition_year: ${milestone.year})
- Turning Point: ${milestone.short_label}
- Real Event Altered: ${milestone.real_event_altered}
- What Happened Instead: ${milestone.alternate_outcome}${dossier2026}

Generate the iconic newspaper front page printed on ${milestone.date_label} showing the culmination of this altered historical chain${milestone.year === 2026 ? '—making December 2026 feel vividly lived-in across geopolitics, everyday life, technology, and culture, with 3 forward-looking stories pointing into the 2030s' : ', with unmistakable continuity from every prior turning point above and 3 sharp future stories pointing 2 to 18 years ahead'}.`;
  } else if (isBranch) {
    userPrompt = `TIMELINE HISTORY SO FAR:
${historyContext}

PREVIOUS EDITION: "${params.parentEdition!.masthead}" (${params.parentEdition!.edition_date})
CLICKED HEADLINE TO BRANCH INTO THE FUTURE: "${params.branchHeadline}"
BRANCH PREMISE: "${params.branchPremise ?? params.branchHeadline}"
TARGET DATE / YEAR: ${params.targetDateLabel ?? formatYearLabel(params.targetYear ?? fallback.edition_year)} (edition_year: ${params.targetYear ?? fallback.edition_year})

Generate the NEW future newspaper front page on or around that target date showing the dramatic consequences of that headline coming true inside this altered world, with unmistakable causal threads back to earlier generations in this archive and 3 razor-sharp future stories.`;
  } else {
    userPrompt = `POINT OF DIVERGENCE DATE: ${params.divergenceDate}
HISTORICAL CHANGE: ${params.divergenceEvent}
SUGGESTED YEAR: ${fallback.edition_year}

Generate:
1. The newspaper front page printed immediately (1 day to a few weeks) after this turning point occurred, capturing the shock, real historical figures reacting in-character, concrete consequences across 3 vivid lead paragraphs (60-85 words each), and 3 razor-sharp branching stories pointing 2 to 18 years ahead.
2. A deeply compelling 6-step "ripple_timeline" stretching chronologically from ${params.divergenceDate} all the way to December 10, 2026 (year: 2026), explicitly naming iconic real-world historical events altered along the way (wars, treaties, inventions, financial crises, space/science leaps, cultural turns) in "real_event_altered" contrasted with vivid "alternate_outcome".
3. A rich "world_in_2026" dossier showing how all of these compounding ripples reshaped everyday life, geopolitics, and technology/culture by December 2026.`;
  }

  const rootExtraSchema = isRoot
    ? `,
  "ripple_timeline": [
    {
      "slug": "short-kebab-slug-with-year",
      "year": integer (6 chronological steps starting at edition_year and ending at 2026),
      "date_label": "Month Day, Year (final step MUST be 'December 10, 2026')",
      "short_label": "2-4 word crisp stop title",
      "real_event_altered": "Specific iconic real historical event that changed or never happened",
      "alternate_outcome": "1 vivid sentence explaining what happened instead in this world",
      "era_label": "Short stage label (first='Divergence', final='Today · 2026')"
    }
  ],
  "world_in_2026": {
    "headline": "Memorable 6-12 word title capturing what 2026 looks like",
    "summary": "2 crisp sentences summarizing how the divergence remade the world by December 2026",
    "everyday_life": "1-2 vivid sentences on commutes, work, cities, and daily routines in 2026",
    "geopolitics": "1-2 vivid sentences on borders, alliances, and today's biggest political debate in 2026",
    "tech_and_culture": "1-2 vivid sentences on inventions, media, art, sports, or slang in 2026"
  }`
    : '';

  const schemaGuide = `Return a single JSON object with these exact keys:
{
  "edition_date": "string, e.g. July 21, 1969",
  "edition_year": integer (use negative for BC, e.g. -44),
  "era_style": "parchment" | "victorian" | "midcentury" | "latecentury" | "modern",
  "masthead": "UPPERCASE authentic period paper name (never 'THE ALTERNATE PRESS')",
  "masthead_motto": "short editorial motto",
  "city": "UPPERCASE city of publication",
  "price_stamp": "period price e.g. TEN CENTS or TWO PENCE",
  "volume_issue": "e.g. VOL. CXVIII · NO. 40,721",
  "lead_headline": "punchy broadsheet banner headline (6-13 words)",
  "lead_subheadline": "1-2 sentence deck summarizing the lead scoop",
  "lead_byline": "By [period journalist name], [beat]",
  "lead_dateline": "CITY, DATE",
  "lead_body": ["3 rich, vivid paragraphs of broadsheet journalism, 60-85 words each"],
  "lead_illustration_motif": "space" | "treaty" | "empire" | "science" | "maritime" | "revolt" | "city" | "radio" | "globe",
  "lead_illustration_caption": "Fig. 1 — archival engraving/photo caption",
  "stories": [
    {
      "slug": "short-kebab-slug",
      "kicker": "2-3 WORD SECTION KICKER",
      "headline": "intriguing clickable headline (6-12 words)",
      "summary": "1 crisp sentence hook",
      "byline": "By [Reporter]",
      "body": "1 vivid paragraph (40-60 words)",
      "target_year": integer (strictly greater than edition_year by 2 to 18 years),
      "target_date_label": "Month Day, Year (matching target_year)",
      "branch_premise": "1 sentence describing what happens by target_year if we follow this story"
    }
  ],
  "wire_briefs": [{"dateline": "CITY", "text": "1 crisp sentence telegraph dispatch"}],
  "classified_ad": {"headline": "UPPERCASE", "copy": "wry alternate-world period ad (20-35 words)", "price_or_address": "period price/address", "badge": "2-3 word stamp"},
  "market_ticker": [{"label": "INDEX/ASSET", "value": "number/price", "delta": "+X.X% or -X.X%"}],
  "weather_box": "1 short period weather forecast for the paper's city",
  "timeline_summary": "1 concise sentence summarizing the state of this alternate world for future child branches"${rootExtraSchema}
}`;

  const primaryModel = getConfiguredOpenAIModel();
  const modelChain = Array.from(new Set([primaryModel, 'gpt-4o', 'gpt-4o-mini']));
  const systemContent = `${systemPrompt}\n\n${schemaGuide}`;

  for (let i = 0; i < modelChain.length; i++) {
    const model = modelChain[i];
    const timeoutMs = i === 0 ? (isRoot ? 32000 : 25000) : 16000;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(buildModelRequestBody(model, systemContent, userPrompt)),
        signal: controller.signal,
      });

      if (!response.ok) {
        console.error(`OpenAI generation failed for model=${model} with status=${response.status}`);
        continue;
      }

      const data = await response.json();
      const content = data?.choices?.[0]?.message?.content;
      if (typeof content !== 'string' || !content.trim()) {
        console.error(`OpenAI generation returned empty content for model=${model}`);
        continue;
      }

      const parsed = JSON.parse(content) as Partial<GeneratedEditionPayload>;
      return {
        payload: normalizePayload(parsed, fallback, !isRoot),
        source: 'openai',
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'unknown error';
      console.error(`OpenAI generation error for model=${model}: ${message}`);
    } finally {
      clearTimeout(timer);
    }
  }

  console.error('All OpenAI models exhausted, falling back to procedural archival engine.');
  return { payload: fallback, source: 'procedural' };
}
