// MV3 extension worker: cross-origin speech requests run here, not in the page content script.
const GEMINI_MODEL = 'gemini-3.5-flash-lite';
const GROQ_MODEL = 'whisper-large-v3-turbo';

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === 'BVT_ENGINE_STATUS') {
    engineStatus(message.engine).then(sendResponse).catch(error =>
      sendResponse({ ready: false, error: error.message })
    );
    return true;
  }
  if (message?.type === 'BVT_TRANSCRIBE_AUDIO') {
    transcribeAudio(message).then(sendResponse).catch(error =>
      sendResponse({ ok: false, error: error.message || 'ট্রান্সক্রিপশন হয়নি' })
    );
    return true;
  }
  return false;
});

async function engineStatus(engine) {
  const keys = await chrome.storage.local.get(['geminiApiKey', 'groqApiKey']);
  const key = engine === 'gemini' ? keys.geminiApiKey : engine === 'groq' ? keys.groqApiKey : '';
  if (!['gemini', 'groq'].includes(engine))
    return { ready: false, error: 'অজানা speech engine' };
  return key?.trim()
    ? { ready: true }
    : { ready: false, error: engine === 'gemini'
      ? 'Popup-এ Google Gemini API Key দিন'
      : 'Popup-এ Groq API Key দিন' };
}

async function transcribeAudio(message) {
  const { ready, error } = await engineStatus(message.engine);
  if (!ready) throw new Error(error);
  if (!message.audioBase64) throw new Error('অডিও পাওয়া যায়নি');

  const keys = await chrome.storage.local.get(['geminiApiKey', 'groqApiKey']);
  const apiKey = message.engine === 'gemini' ? keys.geminiApiKey.trim() : keys.groqApiKey.trim();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45000);
  try {
    if (message.engine === 'gemini')
      return await transcribeWithGemini(message, apiKey, controller.signal);
    return await transcribeWithGroq(message, apiKey, controller.signal);
  } finally {
    clearTimeout(timeout);
  }
}

async function transcribeWithGemini(message, apiKey, signal) {
  const language = message.language?.startsWith('bn') ? 'Bengali' : 'English';
  const mimeType = normalizeMimeType(message.mimeType);
  const url = 'https://generativelanguage.googleapis.com/v1beta/models/'
    + GEMINI_MODEL + ':generateContent';
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey
    },
    body: JSON.stringify({
      contents: [{
        role: 'user',
        parts: [
          { text: 'Transcribe this audio exactly in ' + language
            + '. Preserve the original words and script. Return only the transcript, without explanation or translation.' },
          { inline_data: { mime_type: mimeType, data: message.audioBase64 } }
        ]
      }],
      generationConfig: { temperature: 0 }
    }),
    signal
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(readApiError(data, 'Google Gemini', response.status));
  const text = data.candidates?.[0]?.content?.parts
    ?.map(part => part.text || '')
    .join('')
    .trim();
  if (!text) throw new Error('Google Gemini কোনো লেখা ফেরত দেয়নি');
  return { ok: true, text };
}

async function transcribeWithGroq(message, apiKey, signal) {
  const binary = atob(message.audioBase64);
  const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
  const mimeType = normalizeMimeType(message.mimeType);
  const form = new FormData();
  form.append('file', new Blob([bytes], { type: mimeType }), mimeType.includes('webm') ? 'audio.webm' : 'audio.bin');
  form.append('model', GROQ_MODEL);
  form.append('language', message.language?.startsWith('bn') ? 'bn' : 'en');
  form.append('response_format', 'json');

  const response = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + apiKey },
    body: form,
    signal
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(readApiError(data, 'Groq', response.status));
  if (!data.text?.trim()) throw new Error('Groq কোনো লেখা ফেরত দেয়নি');
  return { ok: true, text: data.text.trim() };
}

function normalizeMimeType(mimeType) {
  const type = (mimeType || 'audio/webm').split(';')[0].trim().toLowerCase();
  return type || 'audio/webm';
}

function readApiError(data, provider, status) {
  const detail = data.error?.message || data.message || provider + ' API error';
  return (provider + ' (' + status + '): ' + detail).slice(0, 500);
}

// Local TinyASR runs in an extension document so it can keep the microphone open.
let tinyDocument;
async function ensureTinyDocument() {
  if (tinyDocument) return tinyDocument;
  tinyDocument = (async () => {
    const url = chrome.runtime.getURL('tinyasr-offscreen.html');
    const contexts = await chrome.runtime.getContexts({ contextTypes: ['OFFSCREEN_DOCUMENT'], documentUrls: [url] });
    if (!contexts.length) await chrome.offscreen.createDocument({
      url: 'tinyasr-offscreen.html',
      reasons: ['USER_MEDIA'],
      justification: 'Local speech recognition for voice typing'
    });
  })();
  try { await tinyDocument; } finally { tinyDocument = null; }
}
chrome.runtime.onMessage.addListener((m, sender, respond) => {
  if (m.target === 'tiny-router' && sender.url === chrome.runtime.getURL('tinyasr-offscreen.html')) {
    chrome.tabs.sendMessage(m.tabId, m).catch(() => {});
    return false;
  }
  if (m.target !== 'tiny-background' || !sender.tab?.id) return false;
  (async () => {
    await ensureTinyDocument();
    return chrome.runtime.sendMessage({
      target: 'tiny-offscreen', action: m.action, tabId: sender.tab.id, lang: m.lang
    });
  })().then(respond, e => respond({ ok: false, error: e.message }));
  return true;
});
