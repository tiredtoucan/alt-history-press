import { getEditionContext } from '@/lib/editions';
import { PressWorkspace } from '@/components/PressWorkspace';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const context = await getEditionContext();

  if (!context.activeEdition) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#F5EFE1] text-[#151311] p-6">
        <div className="max-w-lg w-full border-2 border-[#151311] p-8 text-center bg-[#FCF8EE]">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#9B1C1C]">
            The Alternate Press · Archive Notice
          </p>
          <h1 className="mt-2 text-3xl font-black uppercase">
            Pressroom Archive Unavailable
          </h1>
          <p className="mt-3 text-sm opacity-80">
            No newspaper editions were found in the Supabase Postgres archive. Verify database seeding and connection settings.
          </p>
        </div>
      </main>
    );
  }

  return (
    <PressWorkspace
      initialEdition={context.activeEdition}
      initialFeaturedRoots={context.featuredRoots}
      initialRecentEditions={context.recentEditions}
      initialTimelineTree={context.timelineTree}
      initialLetters={context.letters}
      initialStats={context.stats}
    />
  );
}
