# The Alternate Press

> **Pick any date in history, change one event, and read the newspaper front page of the timeline that results. Click any headline to branch deeper into unwritten futures.**

Built for **Supabase Builder Day**, **The Alternate Press** is an interactive alternate-history broadsheet newspaper backed by **Supabase Postgres** (persistent parent-child multiverse tree + zero-waste generation cache) and **Supabase Realtime** (live global breaking wire, active newsroom presence, and live reader telegrams).

---

## Core Experience

1. **Rewrite History** — Enter any historical date and point of divergence (or choose from curated sparks spanning Ancient Rome to Modern CERN) to print an era-styled broadsheet front page with period masthead, woodcut archival illustration, market ticker, wire dispatches, and classified ads.
2. **Branch Every Headline** — Every front page includes 4 clickable stories pointing 2–18 years into that timeline's future. Clicking any headline generates—or instantaneously loads from Postgres—the next newspaper in that branch, carrying full ancestor-chain continuity.
3. **Explore the Shared Multiverse Tree** — Every edition ever printed by any visitor becomes a permanent node with its own permalink (`/edition/[slug]`) and appears in the visual Chronicle Tree and Live Breaking Wire.

### Pre-Seeded Chronicles

- **July 21, 1969** — *Apollo & Soviet Crews Share Tea on the Moon* (with pre-explored **1976 Selenopolis Charter** and **1989** future branches)
- **48 BC** — *The Great Library of Alexandria Is Saved from Fire* (with pre-explored **14 AD** future branch)
- **April 15, 1912** — *RMS Titanic Evades Iceberg Using Tesla Wireless Radar*

---

## Supabase Features Used

| Feature | Implementation |
| --- | --- |
| **Postgres Tree & Cache** | `public.editions` stores every broadsheet with `root_edition_id`, `parent_edition_id`, `parent_headline_slug`, and `depth` (0–12). A deterministic SHA-256 `cache_key` unique constraint plus a partial unique index `idx_editions_parent_headline` prevent duplicate AI calls across concurrent visitors and make revisit/branch hits instantaneous. |
| **Row Level Security (RLS)** | Enabled on `public.editions` and `public.letters_to_editor` with public `SELECT` and schema-validated `INSERT` policies—while keeping `UPDATE` and `DELETE` closed to direct client mutations. |
| **Atomic `SECURITY DEFINER` RPCs** | `public.upvote_edition(uuid)` and `public.increment_edition_views(uuid)` perform race-free counter increments without exposing broad table update privileges. |
| **Realtime Live Wire (`postgres_changes`)** | Subscribes to `INSERT` and `UPDATE` events on `public.editions` (added to `supabase_realtime` publication) so newly printed timelines flash across every visitor's newsroom ticker in real time. |
| **Realtime Presence** | Channel `alt-press-newsroom` tracks concurrent readers currently browsing the archive. |
| **Realtime Letters to the Editor** | Filtered `postgres_changes` (`INSERT` on `public.letters_to_editor` scoped by `edition_id`) streams in-character reader telegrams live to everyone reading the same broadsheet. |

---

## Architecture

- **Framework**: Next.js 16 (App Router, Server Components with `force-dynamic` SSR for instant broadsheet HTML on first byte), React 19, TypeScript, Tailwind CSS v4.
- **Era-Adaptive Broadsheet Engine**: Five period-authentic themes (`parchment`, `victorian`, `midcentury`, `latecentury`, `modern`) paired with bespoke inline SVG woodcut/halftone archival plates (`space`, `treaty`, `empire`, `science`, `maritime`, `revolt`, `city`, `radio`, `globe`).
- **Generation Pipeline (`src/lib/generator.ts`)**: Uses `gpt-4o-mini` structured JSON output with ancestor-chain narrative context when `OPENAI_API_KEY` is configured, and seamlessly falls back to a deterministic procedural archival press engine when no API key is present.

### API Routes

| Endpoint | Method | Purpose |
| --- | --- | --- |
| `/api/editions` | `GET` | Fetch featured root timelines, recent editions, and archive stats |
| `/api/editions` | `POST` | Create or return cached root edition for `{ divergenceDate, divergenceEvent }` |
| `/api/editions/branch` | `POST` | Create or return cached child edition for `{ parentEditionId, headlineSlug }` |
| `/api/editions/[id]/tree` | `GET` | Fetch `{ edition, tree, letters }` for instant client-side edition switching |
| `/api/editions/[id]/upvote` | `POST` | Atomically increment upvotes via `upvote_edition` RPC |
| `/api/editions/[id]/view` | `POST` | Atomically increment views via `increment_edition_views` RPC |
| `/api/editions/[id]/letters` | `GET`, `POST` | List or dispatch in-character Letters to the Editor |
| `/api/health` | `GET` | Verify live Supabase connectivity, archive counts, and AI generation status |

---

## Local Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and supply your Supabase project credentials:

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-publishable-or-anon-key
# Optional: enables live GPT-4o-mini generation (falls back to built-in procedural press if omitted)
OPENAI_API_KEY=
```

### 3. Apply Database Schema

Run the SQL migrations in [`supabase/migrations/`](./supabase/migrations/) against your Supabase Postgres database (via Supabase SQL Editor, CLI, or MCP):

- `supabase/migrations/0001_init_alt_history_press.sql` — tables, indexes, RLS policies, atomic RPCs, and Realtime publication setup.
- `supabase/migrations/0002_seed_featured_editions.sql` — reference seed verification for the 3 featured eras.

### 4. Run the Press

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to browse the live archive, or hit [http://localhost:3000/api/health](http://localhost:3000/api/health) to confirm Supabase connectivity.
