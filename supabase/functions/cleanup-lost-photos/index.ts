import { createClient } from 'npm:@supabase/supabase-js@2';

const BUCKET = 'report-photos';
const KEEP_DAYS = 7;
const BATCH = 100;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  const secret = Deno.env.get('CRON_SECRET');
  if (!secret || req.headers.get('x-cron-secret') !== secret) {
    return json({ error: 'unauthorized' }, 401);
  }

  const dry = new URL(req.url).searchParams.get('dry') === '1';
  const admin = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { auth: { persistSession: false } },
  );

  const cutoff = new Date(Date.now() - KEEP_DAYS * 24 * 60 * 60 * 1000).toISOString();
  const { data: rows, error } = await admin
    .from('reports')
    .select('id, photo_url')
    .eq('kind', 'lost_found')
    .not('photo_url', 'is', null)
    .lt('created_at', cutoff)
    .limit(1000);
  if (error) return json({ error: error.message }, 500);

  const targets = rows ?? [];
  if (dry) {
    return json({ dry: true, cutoff, count: targets.length, paths: targets.map((r) => r.photo_url) });
  }

  let removed = 0;
  let failed = 0;
  for (let i = 0; i < targets.length; i += BATCH) {
    const chunk = targets.slice(i, i + BATCH);
    const { error: rmError } = await admin.storage
      .from(BUCKET)
      .remove(chunk.map((r) => r.photo_url as string));
    if (rmError) {
      console.error('storage remove failed', rmError.message);
      failed += chunk.length;
      continue;
    }
    const { error: upError } = await admin
      .from('reports')
      .update({ photo_url: null })
      .in('id', chunk.map((r) => r.id));
    if (upError) {
      console.error('reports update failed', upError.message);
      failed += chunk.length;
      continue;
    }
    removed += chunk.length;
  }
  return json({ removed, failed, cutoff });
});
