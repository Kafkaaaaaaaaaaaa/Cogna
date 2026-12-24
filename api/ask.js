// Vercel Serverless Function: /api/ask
// Automatically picks the best configured free/BYO AI provider on Vercel:
//   1. GEMINI_API_KEY      -> Google Gemini 2.5 Flash (free tier, very smart & fast)
//   2. GROQ_API_KEY        -> Groq Llama 3.3 70B (free tier, ultra-fast)
//   3. OPENROUTER_API_KEY  -> OpenRouter free model
//   4. No env var needed!  -> Pollinations AI (free, no API key required)
//
// Zero secrets ever reach the browser.

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: 'Invalid JSON body' });
    }
  }

  const systemPrompt = String(body?.systemPrompt || '').slice(0, 4000);
  const userPrompt = String(body?.userPrompt || '').slice(0, 6000);
  if (!userPrompt) {
    return res.status(400).json({ error: 'Missing userPrompt' });
  }

  const messages = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt },
  ];

  // 1. Optional server-side Gemini free-tier key (tries fast free-tier models with thinking disabled so tokens aren't eaten!)
  const diagnostics = [];
  if (process.env.GEMINI_API_KEY) {
    const geminiModels = process.env.GEMINI_MODEL
      ? [process.env.GEMINI_MODEL]
      : ['gemini-2.5-flash-lite', 'gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-2.0-flash-lite', 'gemini-flash-latest'];

    for (const model of geminiModels) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY.trim())}`;
        const genConfig = { temperature: 0.85, maxOutputTokens: 220 };
        if (model.startsWith('gemini-2.5')) {
          genConfig.thinkingConfig = { thinkingBudget: 0 };
        }
        const r = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
            generationConfig: genConfig,
          }),
        });
        if (r.ok) {
          const data = await r.json();
          const parts = data?.candidates?.[0]?.content?.parts || [];
          const text = parts.map((p) => p.text || '').join('').trim();
          if (text) return res.status(200).json({ text, provider: `Gemini (${model})` });
          diagnostics.push(`${model}: empty response (finishReason=${data?.candidates?.[0]?.finishReason || 'unknown'})`);
        } else {
          const errBody = await r.text().catch(() => '');
          let shortErr = errBody.slice(0, 140);
          try {
            const parsed = JSON.parse(errBody);
            shortErr = parsed?.error?.message || shortErr;
          } catch {}
          diagnostics.push(`${model}: HTTP ${r.status} (${shortErr})`);
        }
      } catch (e) {
        diagnostics.push(`${model}: ${e.message || 'network error'}`);
      }
    }
  }

  // 2. Optional server-side Groq free-tier key
  if (process.env.GROQ_API_KEY) {
    try {
      const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
          temperature: 0.85,
          max_tokens: 120,
          messages,
        }),
      });
      if (r.ok) {
        const data = await r.json();
        const text = (data?.choices?.[0]?.message?.content || '').trim();
        if (text) return res.status(200).json({ text, provider: 'Groq Llama 3.3 (Vercel)' });
      }
    } catch (e) {
      // Fall through to next provider
    }
  }

  // 3. Optional server-side OpenRouter free-tier key
  if (process.env.OPENROUTER_API_KEY) {
    try {
      const r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        },
        body: JSON.stringify({
          model: process.env.OPENROUTER_MODEL || 'meta-llama/llama-3.3-70b-instruct:free',
          temperature: 0.85,
          max_tokens: 120,
          messages,
        }),
      });
      if (r.ok) {
        const data = await r.json();
        const text = (data?.choices?.[0]?.message?.content || '').trim();
        if (text) return res.status(200).json({ text, provider: 'OpenRouter Free (Vercel)' });
      }
    } catch (e) {
      // Fall through to free key-less Pollinations
    }
  }

  // If a server-side key WAS configured (Gemini/Groq/OpenRouter) and failed, report its REAL error directly instead of hiding behind Pollinations!
  if (diagnostics.length > 0 && !process.env.GROQ_API_KEY && !process.env.OPENROUTER_API_KEY) {
    return res.status(502).json({
      error: `Gemini error: ${diagnostics.join(' | ')}`,
    });
  }

  // 4. Default: Free, key-less Pollinations AI (works when no env var key is set!)
  try {
    const r = await fetch('https://text.pollinations.ai/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages,
        model: 'openai',
        private: true,
        seed: Math.floor(Math.random() * 100000),
      }),
    });
    if (!r.ok) {
      const errTxt = await r.text().catch(() => '');
      return res.status(502).json({ error: `Free AI upstream error (${r.status}): ${errTxt.slice(0, 140)}` });
    }
    const text = (await r.text()).split(/\n\s*---\s*\n/)[0].trim();
    if (!text) return res.status(502).json({ error: 'Free AI returned an empty response.' });
    return res.status(200).json({ text, provider: 'Pollinations Free AI' });
  } catch (err) {
    return res.status(502).json({ error: err.message || 'Could not reach free AI endpoint.' });
  }
};
