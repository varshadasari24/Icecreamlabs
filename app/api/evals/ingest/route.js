import { createClient } from '@supabase/supabase-js';
import { randomUUID } from 'crypto';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

export async function POST(req) {
  try {
    const body = await req.json();
    let { user_id, agent, status, latency_ms, pii_tokens_redacted, interaction_id } = body;

    // Validate required fields
    if (!user_id) {
      return new Response(JSON.stringify({ error: 'Missing required field: user_id' }), { status: 400 });
    }
    if (latency_ms === undefined || pii_tokens_redacted === undefined) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: latency_ms or pii_tokens_redacted' }),
        { status: 400 }
      );
    }

    // Provide defaults
    if (!agent) agent = 'unknown-agent';
    if (!status) status = 'unknown-status';
    if (!interaction_id) interaction_id = `interaction-${randomUUID()}`;

    // Check authorization token
    const token = req.headers.get('x-ingest-token');
    if (token !== process.env.EVAL_INGEST_TOKEN) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }

    // Insert into Supabase and return the inserted row
    const { data, error } = await supabase
      .from('evals')
      .insert([
        {
          user_id,
          agent,
          status,
          latency_ms,
          pii_tokens_redacted,
          interaction_id,
          created_at: new Date(),
        }
      ])
      .select() // <-- this ensures the inserted row is returned

    if (error) {
      console.error('Supabase insert error details:', error);
      return new Response(JSON.stringify({ error: error.message, details: error }), { status: 500 });
    }

    return new Response(JSON.stringify({ success: true, data }), { status: 200 });
  } catch (err) {
    console.error('Eval insert failed:', err);
    return new Response(JSON.stringify({ error: 'Failed to insert eval', details: err.message }), { status: 500 });
  }
}
