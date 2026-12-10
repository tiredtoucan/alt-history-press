import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase';

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase.rpc('increment_edition_views', {
      target_edition_id: id,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ views_count: data ?? 0 });
  } catch (err) {
    console.error('POST /api/editions/[id]/view error:', err);
    return NextResponse.json({ error: 'Unable to record view.' }, { status: 500 });
  }
}
