/**
 * Cloudflare Pages / Workers Function: /api/config
 * ส่งค่าตั้งค่าสาธารณะสำหรับเชื่อมต่อ Supabase อัตโนมัติ (เฉพาะ Anon / Publishable Key เท่านั้น)
 */

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}

function isUnsafeServiceRoleKey(key) {
  const k = String(key || '').trim();
  if (!k) return false;
  if (k.startsWith('sb_secret_')) return true;
  const parts = k.split('.');
  if (parts.length === 3) {
    try {
      const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
      const json = JSON.parse(atob(padded));
      if (json && json.role === 'service_role') return true;
    } catch {
      return false;
    }
  }
  return false;
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    }
  });
}

export async function onRequestGet(context) {
  const env = context?.env || {};
  const rawUrl = typeof env.SUPABASE_URL === 'string' ? env.SUPABASE_URL.trim().replace(/\/+$/, '') : '';
  const rawKey = typeof env.SUPABASE_ANON_KEY === 'string' && env.SUPABASE_ANON_KEY.trim()
    ? env.SUPABASE_ANON_KEY.trim()
    : (typeof env.SUPABASE_PUBLISHABLE_KEY === 'string' ? env.SUPABASE_PUBLISHABLE_KEY.trim() : '');
  const defaultRoomId = (typeof env.SUPABASE_DEFAULT_ROOM === 'string' && env.SUPABASE_DEFAULT_ROOM.trim())
    ? env.SUPABASE_DEFAULT_ROOM.trim().slice(0, 48)
    : 'iris-main';
  const autoConnect = String(env.SUPABASE_AUTO_CONNECT ?? 'true').trim().toLowerCase() !== 'false';

  const validUrl = rawUrl.startsWith('https://');
  const safeKey = !!rawKey && !isUnsafeServiceRoleKey(rawKey);
  const supabaseConfigured = validUrl && safeKey;

  return jsonResponse({
    ok: true,
    supabaseConfigured,
    supabaseUrl: supabaseConfigured ? rawUrl : '',
    supabaseKey: supabaseConfigured ? rawKey : '',
    defaultRoomId,
    autoConnect
  });
}
