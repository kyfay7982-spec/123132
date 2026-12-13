let cachedId = '';
let cachedAt = 0;

async function extractSoundCloudClientId() {
  const htmlRes = await fetch('https://soundcloud.com/', {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
  });
  const html = await htmlRes.text();
  const scripts = [...html.matchAll(/https:\/\/a-v2\.sndcdn\.com\/assets\/[^"']+\.js/g)].map((m) => m[0]);

  for (const scriptUrl of scripts.reverse()) {
    const jsRes = await fetch(scriptUrl);
    if (!jsRes.ok) continue;
    const js = await jsRes.text();
    const match = js.match(/client_id\s*:\s*"([a-zA-Z0-9]{20,40})"/);
    if (match) return match[1];
  }
  return '';
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const force = req.query?.force === '1';

  if (!force && cachedId && Date.now() - cachedAt < 6 * 3600 * 1000) {
    return res.status(200).json({ id: cachedId });
  }

  try {
    let id = await extractSoundCloudClientId();
    if (!id) {
      const fallback = await fetch('https://afterhrs.ru/api/sc/cid');
      if (fallback.ok) {
        const data = await fallback.json();
        id = data?.id || '';
      }
    }
    if (id) {
      cachedId = id;
      cachedAt = Date.now();
    }
    return res.status(200).json({ id: id || '' });
  } catch {
    return res.status(200).json({ id: cachedId || '' });
  }
}
