// Song search through the iTunes Search API (free, no key). Returns only songs with a 30-second preview.
export async function GET(request) {
  const q = (new URL(request.url).searchParams.get('q') || '').trim().slice(0, 100);
  if (!q) return Response.json({ results: [] });
  const params = new URLSearchParams({ term: q, media: 'music', entity: 'song', limit: '15' });
  const r = await fetch(`https://itunes.apple.com/search?${params}`);
  if (!r.ok) return Response.json({ error: 'Search is unavailable right now.' }, { status: 502 });
  const data = await r.json();
  const results = (data.results || [])
    .filter((x) => x.previewUrl)
    .slice(0, 10)
    .map((x) => ({
      id: x.trackId,
      title: x.trackName,
      artist: x.artistName,
      album: x.collectionName,
      art: (x.artworkUrl100 || '').replace('100x100bb', '200x200bb'),
      preview: x.previewUrl,
      duration: x.trackTimeMillis ? x.trackTimeMillis / 1000 : null,
    }));
  return Response.json({ results }, { headers: { 'cache-control': 'public, s-maxage=86400' } });
}
