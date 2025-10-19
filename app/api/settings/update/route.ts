import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// GET – fetch settings
export async function GET(req: NextRequest) {
  const userId = req.nextUrl.searchParams.get('user_id');
  if (!userId)
    return NextResponse.json({ success: false, error: 'Missing user_id' });

  const { data: settings, error } = await supabase
    .from('eval_settings')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error) return NextResponse.json({ success: false, error: error.message });

  return NextResponse.json({ success: true, settings });
}

// POST – upsert settings
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { user_id, run_policy, sample_rate_pct, obfuscate_pii, max_eval_per_day } = body;

  if (!user_id)
    return NextResponse.json({ success: false, error: 'Missing user_id' });

  const { error } = await supabase
    .from('eval_settings')
    .upsert(
      {
        user_id,
        run_policy,
        sample_rate_pct,
        obfuscate_pii,
        max_eval_per_day,
      },
      { onConflict: 'user_id' }
    );

  if (error) return NextResponse.json({ success: false, error: error.message });

  return NextResponse.json({ success: true });
}
