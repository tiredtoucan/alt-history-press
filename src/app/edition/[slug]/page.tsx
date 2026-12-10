import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getEditionBySlug, getEditionContext } from '@/lib/editions';
import { PressWorkspace } from '@/components/PressWorkspace';

export const dynamic = 'force-dynamic';

interface EditionPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: EditionPageProps): Promise<Metadata> {
  const { slug } = await params;
  const edition = await getEditionBySlug(decodeURIComponent(slug));

  if (!edition) {
    return {
      title: 'Edition Not Found — The Alternate Press',
      description: 'The requested alternate-history broadsheet could not be located in the archive.',
    };
  }

  const title = `${edition.lead_headline} (${edition.edition_date}) — The Alternate Press`;
  const description =
    edition.lead_subheadline ||
    edition.timeline_summary ||
    `Alternate-history front page from ${edition.edition_date}: ${edition.divergence_event}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'article',
    },
  };
}

export default async function EditionSlugPage({ params }: EditionPageProps) {
  const { slug } = await params;
  const context = await getEditionContext(decodeURIComponent(slug));

  if (!context.activeEdition) {
    notFound();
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
