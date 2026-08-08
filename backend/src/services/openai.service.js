async function generateCompletion({ prompt, temperature = 0.2 }) {
  const geminiApiKey = process.env.GOOGLE_GEMINI_API_KEY || process.env.GEMINI_API_KEY;
  const openAiApiKey = process.env.OPENAI_API_KEY;

  if (geminiApiKey) {
    return generateWithGemini({ prompt, temperature, apiKey: geminiApiKey });
  }

  if (openAiApiKey) {
    return generateWithOpenAI({ prompt, temperature, apiKey: openAiApiKey });
  }

  return {
    provider: 'local-fallback',
    text: fallbackResponse(prompt)
  };
}

async function generateWithOpenAI({ prompt, temperature, apiKey }) {
  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      temperature,
      messages: [
        { role: 'system', content: 'You are a concise AI sales co-pilot.' },
        { role: 'user', content: typeof prompt === 'string' ? prompt : JSON.stringify(prompt) }
      ]
    })
  });

  if (!response.ok) {
    throw new Error(`OpenAI request failed with ${response.status}`);
  }

  const payload = await response.json();
  return {
    provider: 'openai',
    text: payload?.choices?.[0]?.message?.content || ''
  };
}

async function generateWithGemini({ prompt, temperature, apiKey }) {
  const model = process.env.GEMINI_MODEL || 'gemini-3.6-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [{ text: typeof prompt === 'string' ? prompt : JSON.stringify(prompt) }]
        }
      ]
    })
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Gemini request failed with ${response.status}: ${errorBody.slice(0, 300)}`);
  }

  const payload = await response.json();
  return {
    provider: 'gemini',
    text: payload?.candidates?.[0]?.content?.parts?.[0]?.text || ''
  };
}

function fallbackResponse(prompt) {
  const text = typeof prompt === 'string' ? prompt : JSON.stringify(prompt);

  if (text.toLowerCase().includes('next best action')) {
    return 'Explain the pay-in-3 benefit, confirm eligibility, then offer the onboarding link and schedule follow-up.';
  }

  if (text.toLowerCase().includes('follow-up')) {
    return 'Send a summary email, include the affordability steps, and queue a reminder for the drop-off stage.';
  }

  return 'Use the verified product facts, keep the human agent in control, and avoid quoting any unverified terms.';
}

module.exports = { generateCompletion };
