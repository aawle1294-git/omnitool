export async function onRequestPost(context) {
  const { request, env } = context;

  const cobaltBase = (env.COBALT_API_URL || '').trim().replace(/\/+$/, '');
  if (!cobaltBase) {
    return Response.json(
      {
        success: false,
        error: 'SERVER_URL_MISSING',
        message: 'COBALT_API_URL is not configured on Cloudflare Pages.',
      },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const targetUrl = String(body?.url || '').trim();
    const mode = body?.mode === 'audio' ? 'audio' : 'auto';
    const quality = ['max', '1080', '720', '480', '360'].includes(String(body?.quality))
      ? String(body.quality)
      : '1080';

    if (!targetUrl || !/^https?:\/\//i.test(targetUrl)) {
      return Response.json(
        { success: false, error: 'INVALID_URL', message: 'Valid http(s) URL is required.' },
        { status: 400 }
      );
    }

    const headers = {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    };
    if (env.COBALT_API_KEY) {
      headers.Authorization = `Api-Key ${String(env.COBALT_API_KEY).trim()}`;
    }

    const payload =
      mode === 'audio'
        ? {
            url: targetUrl,
            downloadMode: 'audio',
            audioFormat: 'mp3',
            audioBitrate: '192',
          }
        : {
            url: targetUrl,
            downloadMode: 'auto',
            videoQuality: quality,
          };

    const upstream = await fetch(`${cobaltBase}/`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });

    const data = await upstream.json().catch(() => null);
    if (!upstream.ok || !data) {
      return Response.json(
        {
          success: false,
          error: data?.error?.code || `COBALT_HTTP_${upstream.status}`,
          message: data?.error?.context?.service
            ? `Unsupported or blocked on ${data.error.context.service}`
            : data?.error?.code || `Cobalt server returned HTTP ${upstream.status}`,
        },
        { status: upstream.ok ? 502 : upstream.status }
      );
    }

    if (data.status === 'error') {
      return Response.json(
        {
          success: false,
          error: data?.error?.code || 'COBALT_ERROR',
          message: data?.error?.code || 'Failed to extract media from this link.',
        },
        { status: 422 }
      );
    }

    return Response.json({
      success: true,
      status: data.status, // 'tunnel' | 'redirect' | 'picker'
      url: data.url || '',
      filename: data.filename || (mode === 'audio' ? 'audio.mp3' : 'video.mp4'),
      picker: Array.isArray(data.picker) ? data.picker : [],
    });
  } catch (err) {
    return Response.json(
      {
        success: false,
        error: 'COBALT_PROXY_ERROR',
        message: err?.message || 'Failed to connect to Cobalt server.',
      },
      { status: 502 }
    );
  }
}
