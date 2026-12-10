import { NextResponse } from 'next/server';
import { createOrFetchMilestoneEdition } from '@/lib/editions';

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      rootEditionId?: string;
      milestoneSlug?: string;
    };

    const rootEditionId = (body.rootEditionId ?? '').trim();
    const milestoneSlug = (body.milestoneSlug ?? '').trim();

    if (!rootEditionId || !milestoneSlug) {
      return NextResponse.json(
        { error: 'rootEditionId and milestoneSlug are required.' },
        { status: 400 }
      );
    }

    const result = await createOrFetchMilestoneEdition({
      rootEditionId,
      milestoneSlug,
    });

    return NextResponse.json(result, { status: result.cached ? 200 : 201 });
  } catch (err) {
    console.error('POST /api/editions/milestone error:', err);
    const message =
      err instanceof Error ? err.message : 'Failed to print milestone edition.';
    const status = /not found/i.test(message) ? 404 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
