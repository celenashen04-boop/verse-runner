// Lyrics from LRCLIB (free, no key). Prefers timed (LRC) lyrics, falls back to plain text.
const UA = { 'user-agent': 'VerseRunner/1.0' };

export async function GET(request) {
  const sp = new URL(request.url).searchParams;
  const track = (sp.get('track') || '').trim().slice(0, 200);
  const artist = (sp.get('artist') || '').trim().slice(0, 200);
  const duration = Number(sp.get('duration')) || 0;
  if (!track) return Response.json({ error: 'Missing track.' }, { status: 400 });

  const r = await fetch(`https://lrclib.net/api/search?${new URLSearchParams({ track_name: track, artist_name: artist })}`, { headers: UA });
  let list = r.ok ? await r.json() : [];
  if (!list.length && artist) {
    const r2 = await fetch(`https://lrclib.net/api/search?${new URLSearchParams({ q: `${track} ${artist}` })}`, { headers: UA });
    list = r2.ok ? await r2.json() : [];
  }
  // Closest length first, timed lyrics first.
  const score = (x) => (duration && x.duration ? Math.abs(x.duration - duration) : 30) - (x.syncedLyrics ? 20 : 0);
  const best = list.filter((x) => x.syncedLyrics || x.plainLyrics).sort((a, b) => score(a) - score(b))[0];
  if (!best) return Response.json({ found: false }, { headers: { 'cache-control': 'public, s-maxage=86400' } });
  return Response.json(
    { found: true, synced: best.syncedLyrics || null, plain: best.plainLyrics || null, duration: best.duration },
    { headers: { 'cache-control': 'public, s-maxage=86400' } },
  );
}
