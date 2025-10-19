import { createClient } from '@supabase/supabase-js';
import dayjs from 'dayjs';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('evals')
      .select('latency_ms, status, pii_tokens_redacted, created_at');

    if (error) throw error;

    // Aggregate 7-day and 30-day trends
    const now = dayjs();
    const last7 = now.subtract(6, 'day');
    const last30 = now.subtract(29, 'day');

    const dailyCounts7: Record<string, number> = {};
    const dailyCounts30: Record<string, number> = {};

    const latencies: number[] = [];
    let successCount = 0;
    let redactedCount = 0;

    data.forEach(d => {
      const day = dayjs(d.created_at).format('YYYY-MM-DD');

      if (dayjs(d.created_at).isAfter(last7)) {
        dailyCounts7[day] = (dailyCounts7[day] || 0) + 1;
      }
      if (dayjs(d.created_at).isAfter(last30)) {
        dailyCounts30[day] = (dailyCounts30[day] || 0) + 1;
      }

      if (d.latency_ms !== null) latencies.push(d.latency_ms);
      if (d.status === 'success') successCount++;
      if (d.pii_tokens_redacted) redactedCount++;
    });

    latencies.sort((a, b) => a - b);
    const p50 = latencies[Math.floor(latencies.length * 0.5)] || 0;
    const p90 = latencies[Math.floor(latencies.length * 0.9)] || 0;

    return new Response(JSON.stringify({
      total: data.length,
      success_rate: successCount / data.length || 0,
      redacted: redactedCount,
      latency_p50: p50,
      latency_p90: p90,
      trends7: dailyCounts7,
      trends30: dailyCounts30
    }), { status: 200 });

  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}
