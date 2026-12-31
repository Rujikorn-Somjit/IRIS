/**
 * Cloudflare Pages Function: /api/ai
 * Serverless AI Proxy สำหรับ IRiskPad — เก็บ API Key ไว้ฝั่งเซิร์ฟเวอร์ (env.GEMINI_API_KEY)
 * หรือใช้ Cloudflare Workers AI (env.AI) เป็น fallback โดยไม่เปิดเผย Key ให้เบราว์เซอร์
 */

const MAX_INPUT_CHARS = 32000;

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    }
  });
}

export async function onRequestPost(context) {
  const { request, env } = context;

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON request body' }, 400);
  }

  const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';
  const systemInstruction = typeof body?.systemInstruction === 'string' ? body.systemInstruction.trim() : '';
  const jsonMode = !!body?.jsonMode;
  const requestedModel = typeof body?.model === 'string' ? body.model.trim() : '';

  if (!prompt) {
    return jsonResponse({ ok: false, error: 'กรุณาระบุคำสั่งหรือข้อความ (prompt)' }, 400);
  }
  if (prompt.length + systemInstruction.length > MAX_INPUT_CHARS) {
    return jsonResponse({ ok: false, error: `ข้อความยาวเกินขีดจำกัด (${MAX_INPUT_CHARS} ตัวอักษร)` }, 413);
  }

  // 1. Primary: Google Gemini API via Server Environment Variable
  if (env && env.GEMINI_API_KEY) {
    const model = (requestedModel || env.GEMINI_MODEL || 'gemini-2.5-flash').replace(/[^a-zA-Z0-9._-]/g, '');
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

    const payload = {
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 2048,
        ...(jsonMode ? { responseMimeType: 'application/json' } : {})
      }
    };
    if (systemInstruction) {
      payload.systemInstruction = { parts: [{ text: systemInstruction }] };
    }

    try {
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': env.GEMINI_API_KEY
        },
        body: JSON.stringify(payload)
      });

      const result = await resp.json();
      if (!resp.ok) {
        const msg = result?.error?.message || `Gemini API HTTP ${resp.status}`;
        return jsonResponse({ ok: false, error: msg }, resp.status >= 400 && resp.status < 600 ? resp.status : 502);
      }

      const text = result?.candidates?.[0]?.content?.parts
        ?.map(p => p.text || '')
        .join('')
        .trim();

      if (!text) {
        return jsonResponse({ ok: false, error: 'โมเดลไม่ส่งข้อความตอบกลับ' }, 502);
      }

      return jsonResponse({ ok: true, text, provider: 'gemini', model });
    } catch (err) {
      return jsonResponse({ ok: false, error: `เชื่อมต่อ Gemini API ไม่สำเร็จ: ${err.message}` }, 502);
    }
  }

  // 2. Fallback: Cloudflare Workers AI Binding (env.AI)
  if (env && typeof env.AI?.run === 'function') {
    const primaryModel = (requestedModel && requestedModel.startsWith('@cf/') && requestedModel !== '@cf/meta/llama-3.1-8b-instruct')
      ? requestedModel
      : (env.CF_AI_MODEL || '@cf/meta/llama-3.3-70b-instruct-fp8-fast');
    const candidates = Array.from(new Set([
      primaryModel,
      '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
      '@cf/meta/llama-3.1-8b-instruct-fast'
    ]));
    const messages = [];
    if (systemInstruction) messages.push({ role: 'system', content: systemInstruction });
    messages.push({ role: 'user', content: prompt });

    let lastErr = null;
    for (const cfModel of candidates) {
      try {
        const baseInput = { messages, max_tokens: 2048, temperature: 0.7 };
        let aiRes;
        if (jsonMode) {
          try {
            aiRes = await env.AI.run(cfModel, { ...baseInput, response_format: { type: 'json_object' } });
          } catch {
            aiRes = await env.AI.run(cfModel, baseInput);
          }
        } else {
          aiRes = await env.AI.run(cfModel, baseInput);
        }
        const text = (
          aiRes?.response ||
          aiRes?.result?.response ||
          aiRes?.choices?.[0]?.message?.content ||
          ''
        ).trim();
        if (text) {
          return jsonResponse({ ok: true, text, provider: 'workers-ai', model: cfModel });
        }
        lastErr = new Error('Workers AI ไม่ส่งข้อความตอบกลับ');
      } catch (err) {
        lastErr = err;
      }
    }
    return jsonResponse({ ok: false, error: `Workers AI error: ${lastErr?.message || 'ไม่ทราบสาเหตุ'}` }, 502);
  }

  return jsonResponse({
    ok: false,
    error: 'ยังไม่ได้ตั้งค่า GEMINI_API_KEY หรือ Workers AI binding ใน Cloudflare Pages Environment Variables'
  }, 503);
}
