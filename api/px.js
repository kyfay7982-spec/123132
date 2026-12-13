const ALLOWED_HOSTS = new Set([
  'soundcloud.com',
  'api-v2.soundcloud.com',
  'api.soundcloud.com',
  'cf-hls-media.sndcdn.com',
  'cf-media.sndcdn.com',
  'lrclib.net',
  'open.spotify.com',
  'api.music.yandex.net',
]);

function isAllowedHost(hostname) {
  const h = String(hostname || '').toLowerCase();
  if (ALLOWED_HOSTS.has(h)) return true;
  if (h.endsWith('.soundcloud.com') || h.endsWith('.sndcdn.com') || h.endsWith('.lrclib.net')) return true;
  if (/^music\.yandex\.(ru|com|by|kz)$/.test(h)) return true;
  return false;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ ok: false, status: 405, text: '', error: 'Method not allowed' });

  try {
    const { url, method = 'GET', headers = {}, body } = req.body || {};
    if (!url) return res.status(400).json({ ok: false, status: 400, text: '', error: 'Missing url' });

    const target = new URL(url);
    if (!isAllowedHost(target.hostname)) {
      return res.status(403).json({ ok: false, status: 403, text: '', error: 'Host not allowed' });
    }

    const fwdHeaders = {
      'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
      ...headers,
    };
    delete fwdHeaders.host;
    delete fwdHeaders.origin;
    delete fwdHeaders.referer;

    const upstream = await fetch(target.toString(), {
      method,
      headers: fwdHeaders,
      body: body !== undefined ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined,
    });

    const text = await upstream.text();
    return res.status(200).json({ ok: upstream.ok, status: upstream.status, text });
  } catch (err) {
    return res.status(200).json({ ok: false, status: 0, text: '', error: err?.message || 'proxy' });
  }
}
