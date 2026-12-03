import type { IncomingMessage, ServerResponse } from 'http';
import { createClient } from '@supabase/supabase-js';

export default async function handler(_req: IncomingMessage, res: ServerResponse) {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');

  // Always prefer the VITE_SUPABASE_* env vars actually used by the live SABIS frontend
  // (avoids being shadowed by an unused Vercel Marketplace SUPABASE_URL integration project)
  const supabaseUrl = (
    process.env.VITE_SUPABASE_URL ||
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    ''
  )
    .trim()
    .replace(/\/+$/, '');

  const supabaseKey = (
    process.env.VITE_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    ''
  ).trim();

  if (!supabaseUrl || !supabaseKey) {
    res.statusCode = 200;
    res.end(
      JSON.stringify({
        ok: false,
        skipped: true,
        timestamp: new Date().toISOString(),
        message: 'Supabase environment variables are not configured on Vercel.',
      })
    );
    return;
  }

  let projectHost = '';
  try {
    projectHost = new URL(supabaseUrl).host;
  } catch {
    projectHost = 'invalid-url';
  }

  try {
    // Use the official Supabase client so both modern sb_publishable_ keys and legacy eyJ JWT keys
    // authenticate cleanly against PostgREST and execute a genuine Postgres read query.
    const client = createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });

    const { data, error, status } = await client.from('events').select('id').limit(1);

    if (error) {
      res.statusCode = 502;
      res.end(
        JSON.stringify({
          ok: false,
          projectHost,
          status,
          timestamp: new Date().toISOString(),
          error: error.message,
          code: error.code || null,
        })
      );
      return;
    }

    res.statusCode = 200;
    res.end(
      JSON.stringify({
        ok: true,
        projectHost,
        status,
        rowsSeen: Array.isArray(data) ? data.length : 0,
        timestamp: new Date().toISOString(),
        message: 'Supabase keep-alive database query succeeded.',
      })
    );
  } catch (err) {
    res.statusCode = 500;
    res.end(
      JSON.stringify({
        ok: false,
        projectHost,
        timestamp: new Date().toISOString(),
        error: err instanceof Error ? err.message : 'Ping failed',
      })
    );
  }
}
