import { NextResponse } from 'next/server';
import { createOrFetchBranchEdition } from '@/lib/editions';

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      parentEditionId?: string;
      headlineSlug?: string;
    };

    const parentEditionId = (body.parentEditionId ?? '').trim();
    const headlineSlug = (body.headlineSlug ?? '').trim();

    if (!parentEditionId || !headlineSlug) {
      return NextResponse.json(
        { error: 'parentEditionId and headlineSlug are required.' },
        { status: 400 }
      );
    }

    const result = await createOrFetchBranchEdition({
      parentEditionId,
      headlineSlug,
    });

    return NextResponse.json(result, { status: result.cached ? 200 : 201 });
  } catch (err) {
    console.error('POST /api/editions/branch error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to branch future edition.' },
      { status: 500 }
    );
  }
}
