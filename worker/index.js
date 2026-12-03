export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/gif-search') {
      const source = url.searchParams.get('source') || 'klipy';
      const q = (url.searchParams.get('q') || 'cat').trim();
      const pos = url.searchParams.get('pos') || '';
      const offset = url.searchParams.get('offset') || '0';
      const locale = url.searchParams.get('locale') || 'ko_KR';

      try {
        if (source === 'klipy') {
          const key = env.KLIPY_API_KEY || env.TENOR_API_KEY;
          if (!key) {
            return Response.json(
              {
                error: 'SERVER_KEY_MISSING',
                message: 'KLIPY_API_KEY is not configured on the server.',
              },
              { status: 503 }
            );
          }

          const params = new URLSearchParams({
            key,
            client_key: 'alldesk',
            q,
            limit: '16',
            media_filter: 'gif,tinygif',
            locale,
          });
          if (pos) params.set('pos', pos);

          const upstream = await fetch(`https://api.klipy.com/v2/search?${params.toString()}`);
          const data = await upstream.json();
          return Response.json(data, { status: upstream.status });
        }

        if (source === 'giphy') {
          const key = env.GIPHY_API_KEY;
          if (!key) {
            return Response.json(
              {
                error: 'SERVER_KEY_MISSING',
                message: 'GIPHY_API_KEY is not configured on the server.',
              },
              { status: 503 }
            );
          }

          const params = new URLSearchParams({
            api_key: key,
            q,
            limit: '16',
            offset,
            rating: 'g',
          });

          const upstream = await fetch(`https://api.giphy.com/v1/gifs/search?${params.toString()}`);
          const data = await upstream.json();
          return Response.json(data, { status: upstream.status });
        }

        return Response.json({ error: 'Invalid source' }, { status: 400 });
      } catch (err) {
        return Response.json(
          { error: 'UPSTREAM_ERROR', message: err?.message || 'Upstream request failed' },
          { status: 502 }
        );
      }
    }

    return env.ASSETS.fetch(request);
  },
};
