import { onRequestOptions as onAiOptions, onRequestPost as onAiPost } from './functions/api/ai.js';
import { onRequestGet as onConfigGet, onRequestOptions as onConfigOptions } from './functions/api/config.js';

function methodNotAllowed(allow) {
  return new Response(
    JSON.stringify({ ok: false, error: 'Method Not Allowed' }),
    {
      status: 405,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Allow': allow,
        'Cache-Control': 'no-store'
      }
    }
  );
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === '/api/config') {
      if (request.method === 'OPTIONS') {
        return onConfigOptions();
      }
      if (request.method === 'GET') {
        return onConfigGet({ request, env, ctx });
      }
      return methodNotAllowed('GET, OPTIONS');
    }

    if (url.pathname === '/api/ai') {
      if (request.method === 'OPTIONS') {
        return onAiOptions();
      }
      if (request.method === 'POST') {
        return onAiPost({ request, env, ctx });
      }
      return methodNotAllowed('POST, OPTIONS');
    }

    if (env && env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response('Not Found', { status: 404 });
  }
};
