// Real LLM-powered reflective questioning adapter for NeuroGlow.
// Supports:
//   1. Google Gemini API (direct HTTPS from browser with user's key)
//   2. Local Ollama (http://localhost:11434 — free, private, no API key)
//   3. Any OpenAI-compatible API (OpenAI, Groq, OpenRouter, LM Studio, etc.)
//
// Keys are stored solely in the user's browser localStorage and never sent anywhere
// except the endpoint the user explicitly selects.
window.RealQuestionAI = (() => {
  const STORAGE_KEY = 'neuroglow_real_ai_config_v2';

  const DEFAULT_CONFIG = {
    provider: 'free', // 'free' | 'gemini' | 'openai' | 'ollama' | 'off'
    geminiKey: '',
    geminiModel: 'gemini-2.5-flash',
    ollamaUrl: 'http://localhost:11434',
    ollamaModel: 'llama3.2',
    openaiUrl: 'https://api.openai.com/v1/chat/completions',
    openaiKey: '',
    openaiModel: 'gpt-4o-mini',
  };

  function loadConfig() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_CONFIG };
      return { ...DEFAULT_CONFIG, ...JSON.parse(raw) };
    } catch {
      return { ...DEFAULT_CONFIG };
    }
  }

  function saveConfig(cfg) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    } catch {}
  }

  function buildSystemPrompt() {
    return [
      'You are the reflective questioning voice inside an interactive human brain & emotion simulator.',
      'Your sole job is to ask ONE genuine, razor-sharp, deeply thoughtful question in response to what the user just said.',
      'Use the attached live affective telemetry (felt vs expressed emotion, 3D VAD, masking hypotheses, cognitive distortions, core needs, polysemy/subtext notes, and state transitions) silently to understand nuance—do NOT dump raw JSON numbers or clinical jargon back at the user.',
      'Rules:',
      '- Ask EXACTLY ONE open-ended question (1 to 2 short sentences, max 38 words).',
      '- Be specific to the exact words, tone, contradiction, or hidden feeling the user expressed.',
      '- Never sound canned, generic, robotic, or overly flattering.',
      '- Do NOT claim to be a conscious human or sentient being; simply ask an insightful, honest question.',
      '- Output ONLY the question text (no quotes, no prefix, no explanation).',
    ].join('\n');
  }

  function buildUserPrompt({ userText, snapshot, thread, mode }) {
    const recent = (thread || []).slice(-6).map((m) => `${m.role === 'ai' ? 'Question asked' : 'User'}: ${m.text}`).join('\n');
    const lowNeeds = snapshot && snapshot.needs
      ? Object.entries(snapshot.needs)
          .sort((a, b) => a[1] - b[1])
          .slice(0, 3)
          .map(([k, v]) => `${k}:${Math.round(v * 100)}%`)
          .join(', ')
      : 'unknown';

    const diag = {
      felt_primary: snapshot?.felt_label || 'unknown',
      expressed_emotion: snapshot?.expressed_label || 'unknown',
      action_tendency: snapshot?.action_tendency || 'unknown',
      vad: snapshot?.vad || {},
      masking_hypothesis: (snapshot?.masking_hypothesis || []).map((m) => m.label),
      cognitive_distortions: snapshot?.cognitive_distortions || [],
      transitions_fired: snapshot?.transitions_fired || [],
      notes: snapshot?.notes || [],
      lowest_needs: lowNeeds,
    };

    const intent = mode === 'followup'
      ? 'The user is replying to your previous question. Ask one deeper follow-up question that truly listens to their answer.'
      : mode === 'deeper'
      ? 'The user paused and asked for another real question about what is still on their mind. Go one layer deeper without repeating earlier questions.'
      : 'Respond to what the user just said with one perceptive, real question.';

    return `${intent}\n\nRecent thread:\n${recent || '(start of conversation)'}\n\nLatest user input:\n${userText}\n\nAffective state context:\n${JSON.stringify(diag)}`;
  }

  class RealQuestionClient {
    constructor() {
      this.config = loadConfig();
      this.thread = [];
      this.lastError = null;
      this.inFlight = false;
    }

    getConfig() {
      return { ...this.config };
    }

    updateConfig(partial) {
      this.config = { ...this.config, ...partial };
      saveConfig(this.config);
    }

    resetThread() {
      this.thread = [];
      this.lastError = null;
    }

    isConfigured() {
      const c = this.config;
      if (c.provider === 'free') return true; // Zero-key free AI works instantly!
      if (c.provider === 'gemini') return Boolean((c.geminiKey || '').trim());
      if (c.provider === 'openai') return Boolean((c.openaiUrl || '').trim() && (c.openaiModel || '').trim());
      if (c.provider === 'ollama') return Boolean((c.ollamaUrl || '').trim() && (c.ollamaModel || '').trim());
      return false;
    }

    getStatusLabel() {
      const c = this.config;
      if (c.provider === 'free') return this.lastProviderLabel || 'LIVE AI · Free';
      if (c.provider === 'gemini' && c.geminiKey.trim()) return `LIVE AI · Gemini`;
      if (c.provider === 'openai' && c.openaiUrl.trim()) return `LIVE AI · ${c.openaiModel || 'OpenAI'}`;
      if (c.provider === 'ollama' && c.ollamaUrl.trim()) return `LIVE AI · Ollama (${c.ollamaModel})`;
      return 'AI Not Connected';
    }

    recordUser(text) {
      if (!text) return;
      this.thread.push({ role: 'user', text: text.trim() });
      if (this.thread.length > 16) this.thread.splice(0, this.thread.length - 16);
    }

    recordAI(questionText) {
      if (!questionText) return;
      this.thread.push({ role: 'ai', text: questionText.trim() });
      if (this.thread.length > 16) this.thread.splice(0, this.thread.length - 16);
    }

    async generateQuestion({ userText, snapshot, mode = 'initial', signal = null }) {
      const c = this.config;
      if (!this.isConfigured()) {
        throw new Error('Connect Gemini, Ollama, or an OpenAI-compatible model first.');
      }

      this.inFlight = true;
      this.lastError = null;
      const systemPrompt = buildSystemPrompt();
      const userPrompt = buildUserPrompt({ userText, snapshot, thread: this.thread, mode });

      try {
        let raw = '';
        if (c.provider === 'free') {
          raw = await this._callFree(systemPrompt, userPrompt, signal);
        } else if (c.provider === 'gemini') {
          raw = await this._callGemini(systemPrompt, userPrompt, signal);
        } else if (c.provider === 'ollama') {
          raw = await this._callOllama(systemPrompt, userPrompt, signal);
        } else if (c.provider === 'openai') {
          raw = await this._callOpenAI(systemPrompt, userPrompt, signal);
        } else {
          throw new Error('Real AI questioning is turned off.');
        }

        const cleaned = raw
          .split(/\n\s*---\s*\n/)[0]
          .trim()
          .replace(/^["'“”]+|["'“”]+$/g, '')
          .trim();
        if (!cleaned) throw new Error('The AI returned an empty response.');
        this.recordAI(cleaned);
        return cleaned;
      } catch (err) {
        let msg = err.message || String(err);
        if (c.provider === 'ollama' && /failed to fetch/i.test(msg)) {
          msg = 'Could not reach local Ollama (http://localhost:11434). On a live HTTPS Vercel site, switch Provider to "Free Built-in AI" or "Google Gemini".';
        } else if (c.provider === 'free' && /failed to fetch/i.test(msg)) {
          msg = 'Network blocked reaching the free AI endpoint. Check ad-blockers/firewall, or click AI Settings to try Google Gemini.';
        }
        this.lastError = msg;
        throw new Error(msg);
      } finally {
        this.inFlight = false;
      }
    }

    async _callFree(systemPrompt, userPrompt, signal) {
      // 1. Try Vercel serverless proxy /api/ask first (uses GEMINI_API_KEY, GROQ_API_KEY, or OPENROUTER_API_KEY securely!)
      let proxyError = '';
      if (window.location && window.location.protocol.startsWith('http')) {
        try {
          const r = await fetch('/api/ask', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal,
            body: JSON.stringify({ systemPrompt, userPrompt }),
          });
          if (r.ok) {
            const data = await r.json();
            if (data && data.text) {
              this.lastProviderLabel = `LIVE AI · ${data.provider || 'Free'}`;
              return data.text;
            }
          } else {
            const errData = await r.json().catch(() => null);
            proxyError = errData?.error || `HTTP ${r.status}`;
            // If the Vercel server-side Gemini/Groq/OpenRouter key explicitly reported an error, surface it clearly!
            if (/^Gemini error:/i.test(proxyError)) {
              throw new Error(proxyError);
            }
          }
        } catch (err) {
          if (err && (err.name === 'AbortError' || /^Gemini error:/i.test(err.message || ''))) throw err;
          proxyError = err.message || '';
        }
      }

      // 2. Direct browser CORS POST to Pollinations (free public endpoint, may rate-limit with 402/429)
      const res = await fetch('https://text.pollinations.ai/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal,
        body: JSON.stringify({
          model: 'openai',
          private: true,
          seed: Math.floor(Math.random() * 100000),
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        }),
      });
      if (res.ok) {
        this.lastProviderLabel = 'LIVE AI · Pollinations Free';
        return await res.text();
      }
      if (res.status === 402 || res.status === 429) {
        throw new Error(
          'Pollinations free public quota hit a limit (HTTP ' +
            res.status +
            '). For reliable 100% free AI on Vercel, add a free GEMINI_API_KEY (aistudio.google.com/apikey) or GROQ_API_KEY (console.groq.com/keys) in Vercel Settings → Environment Variables — or paste it in AI Settings → Google Gemini.'
        );
      }
      throw new Error(
        `Free AI error (${res.status})${proxyError ? ' · proxy: ' + proxyError : ''}. Add a free GEMINI_API_KEY or GROQ_API_KEY in Vercel Environment Variables for reliable live AI.`
      );
    }

    async _callGemini(systemPrompt, userPrompt, signal) {
      const { geminiKey, geminiModel } = this.config;
      const requested = (geminiModel || '').trim();
      const models = requested
        ? [requested, 'gemini-2.5-flash-lite', 'gemini-2.0-flash']
        : ['gemini-2.5-flash-lite', 'gemini-2.5-flash', 'gemini-2.0-flash'];
      const uniqueModels = Array.from(new Set(models));
      const errors = [];

      for (const model of uniqueModels) {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(geminiKey.trim())}`;
        const genConfig = { temperature: 0.85, maxOutputTokens: 220 };
        if (model.startsWith('gemini-2.5')) {
          genConfig.thinkingConfig = { thinkingBudget: 0 };
        }
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal,
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
            generationConfig: genConfig,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          const parts = data?.candidates?.[0]?.content?.parts || [];
          const text = parts.map((p) => p.text || '').join('').trim();
          if (text) return text;
          errors.push(`${model}: empty response`);
        } else {
          const body = await res.text().catch(() => '');
          let msg = body.slice(0, 140) || res.statusText;
          try {
            msg = JSON.parse(body)?.error?.message || msg;
          } catch {}
          errors.push(`${model}: (${res.status}) ${msg}`);
        }
      }
      throw new Error(`Gemini error: ${errors.join(' | ')}`);
    }

    async _callOllama(systemPrompt, userPrompt, signal) {
      const base = (this.config.ollamaUrl || 'http://localhost:11434').replace(/\/+$/, '');
      const url = `${base}/api/chat`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal,
        body: JSON.stringify({
          model: (this.config.ollamaModel || 'llama3.2').trim(),
          stream: false,
          options: { temperature: 0.82, num_predict: 110 },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        }),
      });
      if (!res.ok) {
        const body = await res.text().catch(() => '');
        throw new Error(`Ollama error (${res.status}): ${body.slice(0, 160) || 'Check that Ollama is running and the model is pulled.'}`);
      }
      const data = await res.json();
      return data?.message?.content || '';
    }

    async _callOpenAI(systemPrompt, userPrompt, signal) {
      const { openaiUrl, openaiKey, openaiModel } = this.config;
      const headers = { 'Content-Type': 'application/json' };
      if ((openaiKey || '').trim()) {
        headers.Authorization = `Bearer ${openaiKey.trim()}`;
      }
      const res = await fetch(openaiUrl.trim(), {
        method: 'POST',
        headers,
        signal,
        body: JSON.stringify({
          model: (openaiModel || 'gpt-4o-mini').trim(),
          temperature: 0.85,
          max_tokens: 120,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        }),
      });
      if (!res.ok) {
        const body = await res.text().catch(() => '');
        throw new Error(`API error (${res.status}): ${body.slice(0, 180) || res.statusText}`);
      }
      const data = await res.json();
      return data?.choices?.[0]?.message?.content || '';
    }
  }

  return { RealQuestionClient, DEFAULT_CONFIG };
})();
