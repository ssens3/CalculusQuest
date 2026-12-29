/**
 * Optional tutor backend for Cloudflare Workers (free plan). The API key lives here as a secret, never in the web page.
 *   npx wrangler deploy serverless/cloudflare-worker.js --name calculus-quest-tutor --compatibility-date 2026-01-01
 *   npx wrangler secret put ANTHROPIC_API_KEY
 *   npx wrangler secret put ALLOWED_ORIGIN        e.g. https://yourname.github.io
 * The model provider bills API use separately; the game itself stays free without this file.
 */
export default {
  async fetch(req, env) {
    const origin = req.headers.get('origin') ?? '',
      ok = origin === env.ALLOWED_ORIGIN;
    const cors = {
      'access-control-allow-origin': env.ALLOWED_ORIGIN,
      'access-control-allow-headers': 'content-type',
      'access-control-allow-methods': 'POST',
      'vary': 'origin',
    };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST' || !ok) return new Response('Forbidden', { status: 403, headers: cors });
    const { system, messages } = await req.json();
    if (typeof system !== 'string' || !Array.isArray(messages) || JSON.stringify(messages).length > 40000)
      return new Response('Bad request', { status: 400, headers: cors });
    const clean = messages
      .slice(-16)
      .map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content) }));
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: env.MODEL ?? 'claude-haiku-5-5',
        max_tokens: 1200,
        system,
        messages: clean,
      }),
    });
    if (!r.ok) return new Response('Upstream error', { status: 502, headers: cors });
    const d = await r.json();
    return Response.json(
      {
        text: (d.content ?? [])
          .filter(c => c.type === 'text')
          .map(c => c.text)
          .join(''),
      },
      { headers: cors },
    );
  },
};
