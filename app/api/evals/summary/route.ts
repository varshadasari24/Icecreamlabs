import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import dayjs from 'dayjs';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET(req: NextRequest) {
  try {
    // 1️⃣ Total evals
    const { count: total, error: totalError } = await supabase
      .from('evals')
      .select('*', { count: 'exact', head: true });

    if (totalError) throw totalError;

    // 2️⃣ Redacted
    const { count: redacted } = await supabase
      .from('evals')
      .select('*', { count: 'exact', head: true })
      .eq('pii_tokens_redacted', true);

    // 3️⃣ Average latency
    const { data: latencyData } = await supabase
      .from('evals')
      .select('latency_ms');

    const avgLatency =
      latencyData?.length
        ? latencyData.reduce((a, b) => a + (b.latency_ms || 0), 0) / latencyData.length
        : 0;

    // 4️⃣ Success rate (score >= 0.5)
    const { count: success } = await supabase
      .from('evals')
      .select('*', { count: 'exact', head: true })
      .gte('score', 0.5);

    // 5️⃣ 30-day trend
    const today = dayjs();
    const startDate = today.subtract(30, 'day').format('YYYY-MM-DD');

    const { data: trendData } = await supabase
      .from('evals')
      .select('created_at')
      .gte('created_at', startDate);

    const trendMap: Record<string, number> = {};
    for (let i = 0; i <= 30; i++) {
      const date = today.subtract(i, 'day').format('YYYY-MM-DD');
      trendMap[date] = 0;
    }

    trendData?.forEach(row => {
      const date = dayjs(row.created_at).format('YYYY-MM-DD');
      if (trendMap[date] !== undefined) trendMap[date]++;
    });

    const trend = Object.entries(trendMap)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => (a.date > b.date ? 1 : -1));

    return NextResponse.json({
      total,
      redacted,
      avgLatency,
      success,
      trend,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
