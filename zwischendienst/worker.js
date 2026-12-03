// Zwischendienst für die Flächenwidmungs-App (Cloudflare Worker)
// Leitet Abfragen nur an die Geodienste der Provinz Bozen weiter
// und ergänzt die Freigabe, die der Browser auf dem iPad verlangt.
export default {
  async fetch(request) {
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Accept'
    };
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (request.method !== 'GET') return new Response('Nur GET', { status: 405, headers: cors });
    const target = new URL(request.url).searchParams.get('url');
    let url;
    try { url = new URL(target); } catch { return new Response('Parameter url fehlt', { status: 400, headers: cors }); }
    if (url.protocol !== 'https:' || !/^geoservices\d*\.civis\.bz\.it$/.test(url.hostname)) {
      return new Response('Nur Geodienste der Provinz Bozen erlaubt', { status: 403, headers: cors });
    }
    const res = await fetch(url.toString(), { headers: { Accept: 'application/json' }, cf: { cacheTtl: 300, cacheEverything: true } });
    const headers = new Headers(cors);
    headers.set('Content-Type', res.headers.get('Content-Type') || 'application/json');
    headers.set('Cache-Control', 'no-store');
    return new Response(res.body, { status: res.status, headers });
  }
};
