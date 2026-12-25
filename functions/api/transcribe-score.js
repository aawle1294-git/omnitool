export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const body = await request.json();
    const audioBase64 = body?.audioBase64;
    const mimeType = body?.mimeType || 'audio/wav';
    const userKey = body?.apiKey;

    const apiKey = (userKey && String(userKey).trim()) || env.GEMINI_API_KEY;
    if (!apiKey) {
      return Response.json(
        {
          error: 'SERVER_KEY_MISSING',
          message: 'GEMINI_API_KEY is not configured on Cloudflare Pages.',
        },
        { status: 503 }
      );
    }

    if (!audioBase64) {
      return Response.json({ error: 'AUDIO_REQUIRED', message: 'Missing audio data.' }, { status: 400 });
    }

    const prompt = [
      'You are an expert music transcriber.',
      'Listen carefully to the main vocal or lead instrument melody in this audio clip.',
      'Ignore drums, percussion, and low sub-bass rumble.',
      'Transcribe the primary melody as an ordered list of up to 120 discrete musical notes in the treble clef range (MIDI 55 to 84).',
      'Estimate the tempo in BPM (between 60 and 180).',
      'Return ONLY valid JSON with this exact schema:',
      '{',
      '  "bpm": number,',
      '  "notes": [',
      '    { "midi": integer (55..84), "startSec": number, "durationSec": number }',
      '  ]',
      '}',
    ].join('\n');

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                {
                  inline_data: {
                    mime_type: mimeType,
                    data: audioBase64,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.1,
          },
        }),
      }
    );

    const geminiJson = await geminiRes.json();
    if (!geminiRes.ok) {
      return Response.json(
        {
          error: 'GEMINI_ERROR',
          message: geminiJson?.error?.message || `Gemini HTTP ${geminiRes.status}`,
        },
        { status: geminiRes.status }
      );
    }

    const rawText = geminiJson?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const parsed = JSON.parse(rawText);

    return Response.json({
      bpm: Number(parsed?.bpm) || 110,
      notes: Array.isArray(parsed?.notes) ? parsed.notes : [],
    });
  } catch (err) {
    return Response.json(
      { error: 'TRANSCRIBE_FAILED', message: err?.message || 'Transcription failed' },
      { status: 500 }
    );
  }
}
