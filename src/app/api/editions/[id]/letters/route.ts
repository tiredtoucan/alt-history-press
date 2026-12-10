import { NextResponse } from 'next/server';
import { getLettersForEdition } from '@/lib/editions';
import { createSupabaseServerClient } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const letters = await getLettersForEdition(id);
    return NextResponse.json({ letters });
  } catch (err) {
    console.error('GET /api/editions/[id]/letters error:', err);
    return NextResponse.json({ error: 'Unable to load letters.' }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as {
      authorName?: string;
      authorCity?: string;
      message?: string;
    };

    const authorName = (body.authorName ?? '').trim().slice(0, 60);
    const authorCity = (body.authorCity ?? 'Telegraph Wire').trim().slice(0, 50) || 'Telegraph Wire';
    const message = (body.message ?? '').trim().slice(0, 280);

    if (authorName.length < 2 || message.length < 4) {
      return NextResponse.json(
        { error: 'Please include your signature (2+ chars) and telegram message (4+ chars).' },
        { status: 400 }
      );
    }

    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase
      .from('letters_to_editor')
      .insert({
        edition_id: id,
        author_name: authorName,
        author_city: authorCity,
        message,
      })
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ letter: data }, { status: 201 });
  } catch (err) {
    console.error('POST /api/editions/[id]/letters error:', err);
    return NextResponse.json({ error: 'Unable to dispatch letter.' }, { status: 500 });
  }
}
