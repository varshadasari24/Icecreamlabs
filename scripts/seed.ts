import { createClient } from '@supabase/supabase-js';
import { faker } from '@faker-js/faker';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' }); // explicitly load .env.local

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!; // ← fix here

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function seedEvals(userId: string, count = 1000) {
  console.log(`Seeding ${count} evals for user ${userId}...`);

 const rows = Array.from({ length: count }).map(() => ({
  user_id: userId,
  interaction_id: faker.string.uuid(),
  prompt: faker.lorem.sentence(),
  response: faker.lorem.paragraph(),
  score: faker.number.float({ min: 0, max: 1, multipleOf: 0.01 }),
  latency_ms: faker.number.int({ min: 100, max: 2000 }),
  flags: faker.helpers.arrayElement([null, 'toxic', 'hallucination', '']),
  pii_tokens_redacted: faker.datatype.boolean(), 
  created_at: faker.date.recent({ days: 30 }).toISOString(),
}));


  const { error } = await supabase.from('evals').insert(rows);

  if (error) console.error('❌ Seed failed:', error.message);
  else console.log('✅ Seed successful!');
}

async function main() {
  const demoUserId = '5bb9e7bf-af95-43c8-bd97-7b72ee314b8c';
  await seedEvals(demoUserId, 1000);
  process.exit(0);
}

main();
