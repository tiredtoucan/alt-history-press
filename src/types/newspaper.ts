export type EraStyle =
  | 'parchment'
  | 'victorian'
  | 'midcentury'
  | 'latecentury'
  | 'modern';

export type IllustrationMotif =
  | 'space'
  | 'treaty'
  | 'empire'
  | 'science'
  | 'maritime'
  | 'revolt'
  | 'city'
  | 'radio'
  | 'globe';

export type GenerationSource = 'seed' | 'openai' | 'procedural';

export interface StoryItem {
  slug: string;
  kicker: string;
  headline: string;
  summary: string;
  byline: string;
  body: string;
  target_year: number;
  target_date_label: string;
  branch_premise: string;
}

export interface WireBrief {
  dateline: string;
  text: string;
}

export interface ClassifiedAd {
  headline: string;
  copy: string;
  price_or_address: string;
  badge: string;
}

export interface MarketItem {
  label: string;
  value: string;
  delta: string;
}

export interface RippleMilestone {
  slug: string;
  year: number;
  date_label: string;
  short_label: string;
  real_event_altered: string;
  alternate_outcome: string;
  era_label: string;
}

export interface WorldIn2026 {
  headline: string;
  summary: string;
  everyday_life: string;
  geopolitics: string;
  tech_and_culture: string;
}

export interface Edition {
  id: string;
  slug: string;
  root_edition_id: string | null;
  parent_edition_id: string | null;
  parent_headline_slug: string | null;
  cache_key: string;
  depth: number;
  divergence_date: string;
  divergence_event: string;
  edition_date: string;
  edition_year: number;
  era_style: EraStyle;
  masthead: string;
  masthead_motto: string;
  city: string;
  price_stamp: string;
  volume_issue: string;
  lead_headline: string;
  lead_subheadline: string;
  lead_byline: string;
  lead_dateline: string;
  lead_body: string[];
  lead_illustration_motif: IllustrationMotif;
  lead_illustration_caption: string;
  stories: StoryItem[];
  wire_briefs: WireBrief[];
  classified_ad: ClassifiedAd;
  market_ticker: MarketItem[];
  weather_box: string;
  timeline_summary: string;
  ripple_timeline: RippleMilestone[];
  world_in_2026: WorldIn2026 | null;
  is_featured: boolean;
  generation_source: GenerationSource;
  views_count: number;
  upvotes_count: number;
  created_at: string;
}

export interface LetterToEditor {
  id: string;
  edition_id: string;
  author_name: string;
  author_city: string;
  message: string;
  created_at: string;
}

export interface GeneratedEditionPayload {
  edition_date: string;
  edition_year: number;
  era_style: EraStyle;
  masthead: string;
  masthead_motto: string;
  city: string;
  price_stamp: string;
  volume_issue: string;
  lead_headline: string;
  lead_subheadline: string;
  lead_byline: string;
  lead_dateline: string;
  lead_body: string[];
  lead_illustration_motif: IllustrationMotif;
  lead_illustration_caption: string;
  stories: StoryItem[];
  wire_briefs: WireBrief[];
  classified_ad: ClassifiedAd;
  market_ticker: MarketItem[];
  weather_box: string;
  timeline_summary: string;
  ripple_timeline: RippleMilestone[];
  world_in_2026: WorldIn2026 | null;
}
