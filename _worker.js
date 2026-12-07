// Password gate for review. Set SITE_PASSWORD in Cloudflare Pages:
// Settings > Environment variables (Production). If it is not set, the site is open.
const COOKIE = 'dd_auth';
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

async function sha256(text) {
  const data = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function getCookie(request, name) {
  const header = request.headers.get('Cookie') || '';
  const match = header.split(';').map(s => s.trim()).find(s => s.startsWith(name + '='));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
}

function loginPage(error) {
  return new Response(`<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow">
<title>Diageo x dentsu</title>
<style>
  body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0b0b;color:#f5f5f2;font-family:"Hanken Grotesk",Helvetica,Arial,sans-serif}
  form{width:min(90vw,320px);display:grid;gap:12px}
  h1{font-size:1.1rem;font-weight:700;letter-spacing:.02em;margin:0 0 8px}
  input{padding:12px 14px;background:#161616;border:1px solid #333;color:#fff;font:inherit;font-size:1rem}
  button{padding:12px;background:#f5f5f2;color:#000;border:0;font:inherit;font-weight:700;cursor:pointer}
  button:hover{background:#e30613;color:#fff}
  .err{color:#e30613;font-size:.85rem;margin:0}
</style></head><body>
<form method="POST" action="/__login">
  <h1>Diageo x dentsu</h1>
  <input type="password" name="password" placeholder="Password" required autofocus>
  ${error ? '<p class="err">Incorrect password.</p>' : ''}
  <button type="submit">Enter</button>
</form></body></html>`, {
    status: error ? 401 : 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const expected = 'globalexcellence';

    // No password configured: serve the site openly.
    if (!expected) return env.ASSETS.fetch(request);

    const token = await sha256('diageo-dentsu:' + expected);

    if (url.pathname === '/__login' && request.method === 'POST') {
      const form = await request.formData();
      const given = String(form.get('password') || '');
      if (given === expected) {
        const headers = new Headers({ Location: '/' });
        headers.append('Set-Cookie', `${COOKIE}=${token}; Path=/; Max-Age=${MAX_AGE}; HttpOnly; Secure; SameSite=Lax`);
        return new Response(null, { status: 303, headers });
      }
      return loginPage(true);
    }

    if (getCookie(request, COOKIE) === token) {
      return env.ASSETS.fetch(request);
    }
    return loginPage(false);
  },
};
