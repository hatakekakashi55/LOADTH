import axios from 'axios';

// New Dedicated Premium Proxy
const AI_PROXY = 'https://divine-leaf-d1cf.antigravity4531.workers.dev';
const DDG_WORKER = 'https://bitter-sea-46dc.keerthan4531.workers.dev/';

// HELPER: Check if text is HTML garbage / error page
const isHtml = (text) => {
  const t = (text || '').trim();
  return (
    t.startsWith('<!DOCTYPE') || t.startsWith('<html') || t.startsWith('<div') ||
    t.includes('<script') || t.includes('502 Bad Gateway') || t.includes('Queue full') ||
    t.includes('Sorry, AI servers are busy') || t.length < 3
  );
};

const isPollinationsNotice = (text) => {
  return text.includes('IMPORTANT NOTICE') || text.includes('legacy text API') || text.includes('being deprecated');
};

async function unifiedPost(url, data, timeout = 30000, extraHeaders = {}) {
  try {
    const res = await axios.post(url, data, {
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json, text/plain', ...extraHeaders },
      timeout: timeout,
    });
    // axios returns data as object if it's JSON, or string if text
    return { 
      ok: res.status >= 200 && res.status < 300, 
      text: typeof res.data === 'string' ? res.data : JSON.stringify(res.data), 
      json: typeof res.data === 'string' ? null : res.data, 
      status: res.status 
    };
  } catch (e) {
    if (e.response) {
      return { 
        ok: false, 
        text: typeof e.response.data === 'string' ? e.response.data : JSON.stringify(e.response.data), 
        json: typeof e.response.data === 'string' ? null : e.response.data, 
        status: e.response.status, 
        errorStr: e.message 
      };
    }
    return { ok: false, text: '', json: null, status: 0, errorStr: e.message };
  }
}

// DuckDuckGo
const tryDuckDuckGo = async (messages, modelStr = 'gpt-4o-mini') => {
  console.log('Testing Engine: DuckDuckGo Proxy');
  try {
    const { ok, json, text } = await unifiedPost(
      DDG_WORKER,
      { model: modelStr, messages },
      25000
    );

    if (!ok || (json && json.ok === false)) return null;

    if (text && text.includes('data: ')) {
       let parsedContent = '';
       for (const line of text.split('\n')) {
          if (line.startsWith('data: ') && line.length > 10) {
             try {
               const p = JSON.parse(line.trim().slice(6));
               if (p.message) parsedContent += p.message;
             } catch {}
          }
       }
       if (parsedContent) return parsedContent.trim();
    }

    if (json?.content) return json.content.trim();
    if (text && text.length > 5 && !isHtml(text) && !text.startsWith('{')) return text.trim();
    return null;
  } catch (e) { 
    return null; 
  }
};

// Pollinations
const tryPollinations = async (messages, modelStr = 'openai') => {
  console.log('Using Engine: Pollinations');
  try {
    const { ok, json, text } = await unifiedPost(
      AI_PROXY + '/pollinations',
      {
        model: modelStr,
        messages: messages.map(m => ({ role: m.role, content: m.content })),
        seed: Math.floor(Math.random() * 999999)
      },
      45000
    );
    
    if (!ok) return null;
    if (json?.content) {
      const content = json.content;
      if (content.includes('IMPORTANT NOTICE') || content.includes('deprecated')) return null;
      return content.trim();
    }
    if (json?.choices?.[0]?.message?.content) return json.choices[0].message.content.trim();
    if (text && !text.startsWith('{') && !isHtml(text) && !isPollinationsNotice(text)) return text.trim();
    return null;
  } catch (e) { 
    return null; 
  }
};

// LLM7
const tryLLM7 = async (messages, modelStr = 'gpt-4o-mini') => {
  console.log('Testing Engine: LLM7');
  try {
    const { ok, json } = await unifiedPost(
      'https://api.llm7.io/v1/chat/completions',
      { model: modelStr, messages, stream: false },
      25000
    );
    if (!ok) return null;
    const content = json?.choices?.[0]?.message?.content;
    if (content && !isHtml(content)) return content.trim();
    return null;
  } catch (e) { 
    return null; 
  }
};

// G4F
const tryG4F = async (messages, modelStr = 'gpt-4o') => {
  console.log('Testing Engine: G4F');
  try {
    const { ok, json } = await unifiedPost(
      AI_PROXY + '/g4f',
      { model: modelStr, messages },
      25000
    );
    if (!ok || (json && json.ok === false)) return null;
    if (json?.content) return json.content.trim();
    return null;
  } catch (e) { 
    return null; 
  }
};

const cleanAiResponse = (text) => {
  if (!text) return text;
  return text.replace(/Support Pollinations\.AI:[\s\S]*?(?:keep AI accessible for everyone\.)/gi, '').trim();
};

export const aiChat = async (messages) => {
  const chain = [
    { name: 'duckduckgo',   fn: () => tryDuckDuckGo(messages, 'gpt-4o-mini') }, // Primary
    { name: 'pollinations', fn: () => tryPollinations(messages, 'openai') },
    { name: 'llm7',         fn: () => tryLLM7(messages, 'gpt-4o-mini') },
    { name: 'g4f',          fn: () => tryG4F(messages, 'gpt-4o') },
  ];

  for (const engine of chain) {
    try {
      const result = await engine.fn();
      if (result && !isHtml(result)) {
        console.log(`✓ Auto-Fallback Success: ${engine.name}`);
        return cleanAiResponse(result);
      }
    } catch (err) {
      console.warn(`${engine.name} error:`, err);
    }
  }

  throw new Error('All AI engines are currently unavailable.');
};
