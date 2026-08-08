async function transcribeLiveAudio(input = {}) {
  const audioBase64 = normalizeBase64(input.audioBase64 || input.audio || '');
  const mimeType = input.mimeType || input.mime_type || 'audio/webm';

  if (!audioBase64) {
    return {
      text: String(input.transcript || input.liveUtterance || ''),
      confidence: input.transcript || input.liveUtterance ? 1 : 0,
      source: 'text-fallback'
    };
  }

  const geminiApiKey = process.env.GOOGLE_GEMINI_API_KEY || process.env.GEMINI_API_KEY;

  if (!geminiApiKey) {
    return {
      text: String(input.transcript || input.liveUtterance || ''),
      confidence: input.transcript || input.liveUtterance ? 1 : 0,
      source: 'text-fallback'
    };
  }

  const model = process.env.GEMINI_MODEL || 'gemini-3.6-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiApiKey}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: 'Transcribe the spoken audio exactly as text. Return only the transcript with no extra commentary.'
            },
            {
              inlineData: {
                mimeType,
                data: audioBase64
              }
            }
          ]
        }
      ]
    })
  });

  if (!response.ok) {
    const errorBody = await response.text();
    return {
      text: String(input.transcript || input.liveUtterance || ''),
      confidence: input.transcript || input.liveUtterance ? 1 : 0,
      source: 'text-fallback',
      error: `Gemini transcription failed with ${response.status}: ${errorBody.slice(0, 300)}`
    };
  }

  const payload = await response.json();
  const text = payload?.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('').trim() || '';

  return {
    text: text || String(input.transcript || input.liveUtterance || ''),
    confidence: text ? 0.9 : 0.5,
    source: text ? 'gemini-live-audio' : 'audio-empty'
  };
}

function transcribeInput(input = {}) {
  if (input.transcript) {
    return {
      text: String(input.transcript),
      confidence: 1,
      source: 'provided-transcript'
    };
  }

  if (input.audioUrl) {
    return {
      text: `Transcription placeholder for ${input.audioUrl}`,
      confidence: 0.55,
      source: 'audio-placeholder'
    };
  }

  return {
    text: '',
    confidence: 0,
    source: 'empty'
  };
}

function normalizeBase64(value) {
  const text = String(value || '');
  const commaIndex = text.indexOf(',');

  if (text.startsWith('data:') && commaIndex !== -1) {
    return text.slice(commaIndex + 1);
  }

  return text;
}

module.exports = { transcribeInput, transcribeLiveAudio };
