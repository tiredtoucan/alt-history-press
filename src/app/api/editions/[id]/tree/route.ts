import { NextResponse } from 'next/server';
import {
  getEditionById,
  getEditionBySlug,
  getLettersForEdition,
  getTimelineTree,
} from '@/lib/editions';

export const dynamic = 'force-dynamic';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const key = id.trim();
    if (!key) {
      return NextResponse.json({ error: 'Edition identifier is required.' }, { status: 400 });
    }

    const edition = UUID_REGEX.test(key)
      ? await getEditionById(key)
      : await getEditionBySlug(key);

    if (!edition) {
      return NextResponse.json({ error: 'Edition not found in archive.' }, { status: 404 });
    }

    const rootId = edition.root_edition_id ?? edition.id;
    const [tree, letters] = await Promise.all([
      getTimelineTree(rootId),
      getLettersForEdition(edition.id),
    ]);

    return NextResponse.json({
      edition,
      tree: tree.length > 0 ? tree : [edition],
      letters,
    });
  } catch (err) {
    console.error('GET /api/editions/[id]/tree error:', err);
    return NextResponse.json(
      { error: 'Unable to load timeline tree for edition.' },
      { status: 500 }
    );
  }
}
