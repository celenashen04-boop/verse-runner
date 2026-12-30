// Streams an iTunes 30-second preview through this domain so the browser can decode it for beat detection.
// Only Apple preview hosts are allowed, so this is not an open proxy.
const ALLOWED = /(^|\.)(itunes\.apple\.com|mzstatic\.com)$/;

export async function GET(request) {
  let target;
  try {
    target = new URL(new URL(request.url).searchParams.get('url') || '');
  } catch {
    return new Response('Bad url', { status: 400 });
  }
  if (target.protocol !== 'https:' || !ALLOWED.test(target.hostname)) return new Response('Host not allowed', { status: 403 });
  const r = await fetch(target);
  if (!r.ok) return new Response('Preview unavailable', { status: 502 });
  return new Response(r.body, {
    headers: {
      'content-type': r.headers.get('content-type') || 'audio/mp4',
      'cache-control': 'public, s-maxage=604800',
    },
  });
}
