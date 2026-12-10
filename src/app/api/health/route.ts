import { NextResponse } from 'next/server';
import { getConfiguredOpenAIModel } from '@/lib/generator';
import { createSupabaseServerClient } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET() {
  const openaiConfigured = Boolean(process.env.OPENAI_API_KEY?.trim());
  const openaiModel = openaiConfigured ? getConfiguredOpenAIModel() : 'procedural';
  let supabaseConnected = false;
  let stats = {
    totalEditions: 0,
    totalRoots: 0,
    totalBranches: 0,
  };

  try {
    const supabase = createSupabaseServerClient();
    const [totalRes, rootsRes] = await Promise.all([
      supabase.from('editions').select('*', { count: 'exact', head: true }),
      supabase
        .from('editions')
        .select('*', { count: 'exact', head: true })
        .is('parent_edition_id', null),
    ]);

    if (!totalRes.error && !rootsRes.error) {
      supabaseConnected = true;
      const total = totalRes.count ?? 0;
      const roots = rootsRes.count ?? 0;
      stats = {
        totalEditions: total,
        totalRoots: roots,
        totalBranches: Math.max(0, total - roots),
      };
    } else {
      console.error('GET /api/health Supabase query error:', totalRes.error ?? rootsRes.error);
    }
  } catch (err) {
    console.error('GET /api/health Supabase connection error:', err);
  }

  return NextResponse.json({
    ok: true,
    supabaseConnected,
    stats,
    openaiConfigured,
    openaiModel,
  });
}
