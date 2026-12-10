import crypto from 'node:crypto';
import type {
  Edition,
  EraStyle,
  GeneratedEditionPayload,
  GenerationSource,
  IllustrationMotif,
  StoryItem,
} from '@/types/newspaper';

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

function normalizePayload(
  raw: Partial<GeneratedEditionPayload>,
  fallback: GeneratedEditionPayload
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

  const stories: StoryItem[] =
    Array.isArray(raw.stories) && raw.stories.length >= 2
      ? raw.stories.slice(0, 4).map((s, idx) => {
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
      : fallback.stories;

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
}): GeneratedEditionPayload {
  const baseYear = params.targetYear ?? extractYearFromDate(params.divergenceDate);
  const era = inferEraStyle(baseYear);
  const combinedText = `${params.divergenceEvent} ${params.branchHeadline ?? ''} ${params.branchPremise ?? ''}`;
  const motif = inferMotif(combinedText);
  const meta = defaultMastheadForEra(era, combinedText);
  const isBranch = Boolean(params.parentEdition && params.branchHeadline);

  const eventClean = params.divergenceEvent.trim().replace(/\.$/, '');
  const branchClean = (params.branchPremise || params.branchHeadline || eventClean)
    .trim()
    .replace(/\.$/, '');

  const editionDate = isBranch
    ? params.targetDateLabel && /\d/.test(params.targetDateLabel)
      ? params.targetDateLabel
      : `October 14, ${formatYearLabel(baseYear)}`
    : params.divergenceDate.trim();

  const leadHeadline = isBranch
    ? `${params.branchHeadline!.toUpperCase()}`
    : `${eventClean.slice(0, 72).toUpperCase()}; CAPITALS SCRAMBLE AS NEW ORDER DAWNS`;

  const leadSubheadline = isBranch
    ? `Years after ${params.divergenceDate}, the ripple effects of "${eventClean}" reshape treaties, trade lanes, and daily life across five continents.`
    : `Extraordinary dispatch confirms historic turning point on ${params.divergenceDate}; diplomats, scientists, and citizens brace for an unwritten century.`;

  const bylines: Record<EraStyle, string> = {
    parchment: 'By Our Special Correspondent by Packet Boat & Rider',
    victorian: 'By Alistair Finch, Chief Continental Correspondent',
    midcentury: 'By Eleanor Vance, Senior Wire Desk Correspondent',
    latecentury: 'By Clara Lindqvist, Global Bureau Chief',
    modern: 'By Mateo Alvarez & Foreign Desk Bureaus',
  };

  const leadBody = isBranch
    ? [
        `What began on ${params.divergenceDate} when ${eventClean} has reached an unmistakable watershed today. Across ${meta.city} and allied capitals, crowds gathered outside telegraph offices and civic plazas as official bulletins confirmed the culmination of ${branchClean}.`,
        `Historians note that the institutional chain reaction set in motion during ${params.parentEdition?.edition_date ?? params.divergenceDate} left old orthodoxies obsolete. Ministries that once resisted the shift are now racing to draft joint charters, recalibrate currencies, and retrain a generation raised entirely inside this altered reality.`,
        `Yet beneath the celebratory salutes, sharp debates already fracture the assembly floor. Delegates from competing provinces warn that the next decade will test whether this bold experiment endures—or splits the world along entirely unforeseen fault lines.`,
      ]
    : [
        `An astonishing turn of events stunned observers around the globe today as verified dispatches confirmed that ${eventClean}. Within hours of the first bulletins reaching ${meta.city}, emergency sessions were convened in legislatures, academies, and bourses from Europe to the Pacific.`,
        `Veteran chroniclers struggled to find precedent for a single afternoon capable of redirecting the compass of an entire era. Markets halted briefly before surging along unexpected corridors, while ordinary citizens lined the boulevards clutching special-extra editions still warm from the flatbed press.`,
        `Already, embassies and research syndicates are sketching plans that would have seemed pure fantasy twenty-four hours ago. Whether today marks the opening chapter of a golden coalition or the prologue to a fiercer rivalry will be decided in the months immediately ahead.`,
      ];

  const y1 = baseYear + 2;
  const y2 = baseYear + 5;
  const y3 = baseYear + 9;
  const y4 = baseYear + 14;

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
      headline: `A Generation Born After the Divergence Challenges the Old Guard`,
      summary: `Manifestos, underground presses, and civic leagues demand a radical rethinking of citizenship and borders.`,
      byline: 'By Miriam Okafor',
      body: `In lecture halls and cafés, young thinkers argue that institutions built before ${params.divergenceDate} can no longer speak for a transformed public.`,
      target_year: y3,
      target_date_label: `April 22, ${formatYearLabel(y3)}`,
      branch_premise: `A sweeping cultural and political youth movement born from the world of "${branchClean}" sweeps elections and transforms society by ${formatYearLabel(y3)}.`,
    },
    {
      slug: slugify(`frontier-${y4}-${branchClean.slice(0, 20)}`),
      kicker: 'FAR HORIZONS',
      headline: `Audacious Expedition Sets Out Toward Uncharted Territory Under Joint Flag`,
      summary: `Backed by an unlikely coalition, explorers prepare a decade-defining venture once dismissed as impossible.`,
      byline: 'Special Dispatch to the Chronicle',
      body: `Supplies, instruments, and crews are assembling at the departure staging grounds, with historians predicting a milestone arrival by ${formatYearLabel(y4)}.`,
      target_year: y4,
      target_date_label: `September 9, ${formatYearLabel(y4)}`,
      branch_premise: `The audacious joint expedition launched in the wake of "${branchClean}" reaches its historic climax in ${formatYearLabel(y4)}, opening a brand-new frontier.`,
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
}): Promise<{ payload: GeneratedEditionPayload; source: GenerationSource }> {
  const fallback = generateProceduralEdition(params);
  const apiKey = process.env.OPENAI_API_KEY?.trim();

  if (!apiKey) {
    return { payload: fallback, source: 'procedural' };
  }

  const isBranch = Boolean(params.parentEdition && params.branchHeadline);
  const historyContext = params.ancestorSummaries?.length
    ? params.ancestorSummaries.map((s, i) => `Step ${i + 1}: ${s}`).join('\n')
    : `Point of Divergence (${params.divergenceDate}): ${params.divergenceEvent}`;

  const systemPrompt = `You are the Chief Archival Editor of a Pulitzer-worthy alternate-history broadsheet archive.
Given a historical date and point of divergence (and optionally a prior timeline chain + clicked headline jumping further into that alternate future), produce an immersive, razor-sharp, hyper-authentic newspaper FRONT PAGE printed in that alternate reality.

Editorial Craft Rules:
1. Write strictly in-universe, as if a genuine newspaper rolled off the presses on edition_date in that world. NEVER use meta terms like "alternate history", "timeline", "divergence", or "what if" inside articles or ads.
2. Invent an authentic period newspaper masthead for that city and era (e.g. "THE LONDON MORNING CHRONICLE", "ACTA DIURNA ALEXANDRINA", "LE COURRIER IMPÉRIAL", "THE NEW YORK WORLD-TELEGRAPH") — NEVER name the paper "The Alternate Press".
3. Nail the era's voice, period slang, idioms, spelling conventions, currency, honorifics, and typography tone.
4. Weave real historical figures of that exact era into unexpected, plausible alternate fates—promotions, alliances, eccentric rivalries, scandals, or careers altered by the butterfly effect.
5. Think two and three moves ahead: let geopolitics, technology, everyday street culture, sports, cuisine, and arts show unmistakable knock-on effects. Make the classified_ad bitingly witty period satire, and tailor market_ticker & wire_briefs to the altered economy and diplomatic map.
6. When writing a child future branch, carry rich narrative continuity across EVERY prior step in the ancestor chain—reference earlier treaties, inventions, institutions, or public controversies as lived history that shaped the new decade.
7. Include EXACTLY 4 clickable front-page "stories". Each story MUST act as an irresistible portal into a SPECIFIC future date (target_year strictly 2 to 18 years AFTER edition_year) so clicking it prints a compelling next newspaper in that branch.
8. Keep copy punchy, vivid, and crisp so the broadsheet scans like a museum artifact.
9. Return ONLY valid JSON matching the exact schema requested.`;

  const userPrompt = isBranch
    ? `TIMELINE HISTORY SO FAR:
${historyContext}

PREVIOUS EDITION: "${params.parentEdition!.masthead}" (${params.parentEdition!.edition_date})
CLICKED HEADLINE TO BRANCH INTO THE FUTURE: "${params.branchHeadline}"
BRANCH PREMISE: "${params.branchPremise ?? params.branchHeadline}"
TARGET DATE / YEAR: ${params.targetDateLabel ?? formatYearLabel(params.targetYear ?? fallback.edition_year)} (edition_year: ${params.targetYear ?? fallback.edition_year})

Generate the NEW future newspaper front page on or around that target date showing the dramatic consequences of that headline coming true inside this altered world, with unmistakable causal threads back to earlier generations in this archive.`
    : `POINT OF DIVERGENCE DATE: ${params.divergenceDate}
HISTORICAL CHANGE: ${params.divergenceEvent}
SUGGESTED YEAR: ${fallback.edition_year}

Generate the newspaper front page printed immediately (1 day to a few weeks) after this historical turning point occurred, capturing the shock, real historical figures reacting in-character, subtle second-order ripples, and 4 branching stories pointing 2 to 18 years ahead.`;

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
  "lead_body": ["3 vivid paragraphs of crisp broadsheet journalism, 45-65 words each"],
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
  "timeline_summary": "1 concise sentence summarizing the state of this alternate world for future child branches"
}`;

  const primaryModel = getConfiguredOpenAIModel();
  const modelChain = Array.from(new Set([primaryModel, 'gpt-4o', 'gpt-4o-mini']));
  const systemContent = `${systemPrompt}\n\n${schemaGuide}`;

  for (let i = 0; i < modelChain.length; i++) {
    const model = modelChain[i];
    const timeoutMs = i === 0 ? 25000 : 16000;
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
        payload: normalizePayload(parsed, fallback),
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
