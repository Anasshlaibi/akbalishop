/// <reference types="vite/client" />
import { createClient } from '@supabase/supabase-js';

const defaultUrl = 'https://rnngcrvefxfbbnamkfkc.supabase.co';
const defaultKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJubmdjcnZlZnhmYmJuYW1rZmtjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY0MDM0MzQsImV4cCI6MjEwMTk3OTQzNH0.BYYv713s64dU8f8jUBAnwOVPKzZXtwIdUFnNyhBCsmU';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || defaultUrl;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || defaultKey;

// Pages are generated from a snapshot, without a live connection
export const isSupabaseConfigured = !import.meta.env.SSR && Boolean(supabaseUrl && supabaseAnonKey);

declare const __IS_PREVIEW__: boolean;
export const IS_PREVIEW = __IS_PREVIEW__;

// Previews read the real shop's data but must never change it:
// only reads and admin sign-in reach the server.
const readOnlyFetch: typeof fetch = (input, init) => {
  const url = input instanceof Request ? input.url : String(input);
  const method = (init?.method || (input instanceof Request ? input.method : 'GET')).toUpperCase();
  const path = new URL(url).pathname;
  if (method === 'GET' || method === 'HEAD' || path.startsWith('/auth/v1/') || path === '/rest/v1/rpc/is_admin') {
    return fetch(input, init);
  }
  return Promise.resolve(new Response(
    JSON.stringify({ message: 'Aperçu : modification non enregistrée, la vraie boutique est protégée.', code: 'PREVIEW' }),
    { status: 403, headers: { 'Content-Type': 'application/json' } }
  ));
};

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, IS_PREVIEW ? { global: { fetch: readOnlyFetch } } : undefined)
  : (null as any);
