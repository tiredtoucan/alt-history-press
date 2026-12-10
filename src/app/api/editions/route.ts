import { NextResponse } from 'next/server';
import {
  createOrFetchRootEdition,
  getArchiveStats,
  getFeaturedRootEditions,
  getRecentEditions,
} from '@/lib/editions';

export const maxDuration = 60;

export async function GET() {
  try {
    const [roots, recent, stats] = await Promise.all([
      getFeaturedRootEditions(),
      getRecentEditions(20),
      getArchiveStats(),
    ]);
    return NextResponse.json({ roots, recent, stats });
  } catch (err) {
    console.error('GET /api/editions error:', err);
    return NextResponse.json(
      { error: 'Unable to query newspaper archive.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      divergenceDate?: string;
      divergenceEvent?: string;
    };

    const divergenceDate = (body.divergenceDate ?? '').trim();
    const divergenceEvent = (body.divergenceEvent ?? '').trim();

    if (divergenceDate.length < 2 || divergenceDate.length > 80) {
      return NextResponse.json(
        { error: 'Please provide a historical date (e.g. "July 20, 1969" or "44 BC").' },
        { status: 400 }
      );
    }

    if (divergenceEvent.length < 6 || divergenceEvent.length > 360) {
      return NextResponse.json(
        { error: 'Describe the historical change in 6 to 360 characters.' },
        { status: 400 }
      );
    }

    const result = await createOrFetchRootEdition({
      divergenceDate,
      divergenceEvent,
    });

    return NextResponse.json(result, { status: result.cached ? 200 : 201 });
  } catch (err) {
    console.error('POST /api/editions error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to print edition.' },
      { status: 500 }
    );
  }
}
