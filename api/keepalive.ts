import type { IncomingMessage, ServerResponse } from 'http';
import { createClient } from '@supabase/supabase-js';

function normalizeUrl(raw?: string): string {
  return (raw || '').trim().replace(/\/+$/, '');
}

function getHost(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return 'invalid-url';
  }
}

function buildRestHeaders(key: string): Record<string, string> {
  const headers: Record<string, string> = { apikey: key };
  // Only attach Bearer header for legacy JWT keys (eyJ...); modern sb_publishable_ keys
  // fail PostgREST JWT verification if sent in Authorization: Bearer.
  if (key.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${key}`;
  }
  return headers;
}

export default async function handler(_req: IncomingMessage, res: ServerResponse) {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');

  // Primary: the live SABIS frontend database (VITE_SUPABASE_*)
  const primaryUrl = normalizeUrl(
    process.env.VITE_SUPABASE_URL ||
      process.env.SUPABASE_URL ||
      process.env.NEXT_PUBLIC_SUPABASE_URL
  );
  const primaryKey = (
    process.env.VITE_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    ''
  ).trim();

  if (!primaryUrl || !primaryKey) {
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

  const projectHost = getHost(primaryUrl);

  try {
    // 1. Ping primary SABIS database via official Supabase JS client (handles both sb_publishable_ & JWT keys)
    const client = createClient(primaryUrl, primaryKey, {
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

    // 2. If Vercel Marketplace also attached a separate SUPABASE_URL project, ping its PostgREST root
    //    (works even on an empty database without an `events` table) so it stays awake too.
    const secondaryUrl = normalizeUrl(process.env.SUPABASE_URL);
    const secondaryKey = (
      process.env.SUPABASE_ANON_KEY ||
      process.env.SUPABASE_PUBLISHABLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      ''
    ).trim();

    let secondary: { projectHost: string; ok: boolean; status?: number; error?: string } | undefined;
    if (secondaryUrl && secondaryKey && secondaryUrl !== primaryUrl) {
      const secHost = getHost(secondaryUrl);
      try {
        const secRes = await fetch(`${secondaryUrl}/rest/v1/`, {
          method: 'GET',
          headers: buildRestHeaders(secondaryKey),
        });
        secondary = {
          projectHost: secHost,
          ok: secRes.ok,
          status: secRes.status,
        };
      } catch (secErr) {
        secondary = {
          projectHost: secHost,
          ok: false,
          error: secErr instanceof Error ? secErr.message : 'Secondary ping failed',
        };
      }
    }

    res.statusCode = 200;
    res.end(
      JSON.stringify({
        ok: true,
        projectHost,
        status,
        rowsSeen: Array.isArray(data) ? data.length : 0,
        ...(secondary ? { secondary } : {}),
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
