let worker, context, stream, node, tabId, nextId = 0, loadedLang, busy = false;
const pending = new Map();
let lastLevel = 0, lastPreview = '';
async function gunzip(buf) {
  const b = new Uint8Array(buf);
  if (b[0] !== 31 || b[1] !== 139) return buf;
  return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
function notify(message) {
  if (tabId != null) chrome.runtime.sendMessage({ target: 'tiny-router', tabId, ...message }).catch(() => {});
}
function rpc(type, data = {}, transfer = []) {
  return new Promise((resolve, reject) => {
    const id = ++nextId;
    pending.set(id, { resolve, reject });
    worker.postMessage({ type, id, ...data }, transfer);
  });
}
async function prepare(lang) {
  if (!['bn', 'en'].includes(lang)) throw new Error('Unknown language');
  const packed = await TinyStore.get(lang);
  if (!packed) throw new Error('আগে TinyASR সেটিংস থেকে ভাষার মডেল ডাউনলোড করুন');
  if (!worker) {
    const [wasm, vad] = await Promise.all([
      fetch('tinyasr/tinyasr.wasm').then(r => r.arrayBuffer()),
      fetch('tinyasr/silero_vad.onnx.gz').then(r => r.arrayBuffer()).then(gunzip)
    ]);
    worker = new Worker('tinyasr-worker.js');
    worker.onmessage = ({ data: m }) => {
      if (m.type === 'reply') {
        const p = pending.get(m.id); pending.delete(m.id);
        if (p) m.error ? p.reject(new Error(m.error)) : p.resolve();
      } else if (m.type === 'events') {
        for (const e of m.events) {
          const wordsText = words => (words || []).map((w, i) => (i && !w.join ? ' ' : '') + w.text).join('').trim();
          if (e.type === 'commit' || e.type === 'replace') {
            const text = wordsText(e.words);
            if (text) notify({ type: 'TINY_TEXT', text });
            if (lastPreview) { lastPreview = ''; notify({ type: 'TINY_PREVIEW', text: '' }); }
          } else if (e.type === 'partial') {
            const text = [wordsText(e.open), wordsText(e.tail)].filter(Boolean).join(' ');
            if (text !== lastPreview) { lastPreview = text; notify({ type: 'TINY_PREVIEW', text }); }
          }
        }
      }
    };
    worker.onerror = () => {
      for (const p of pending.values()) p.reject(new Error('TinyASR worker failed'));
      pending.clear(); cleanup(); worker?.terminate(); worker = null; loadedLang = null;
      notify({ type: 'TINY_ERROR', error: 'TinyASR worker failed' });
    };
    await rpc('init', { wasm, vad }, [wasm, vad]);
  }
  if (loadedLang !== lang) {
    const model = await gunzip(packed);
    const vad = await fetch('tinyasr/silero_vad.onnx.gz').then(r => r.arrayBuffer()).then(gunzip);
    await rpc('load', { model, vad }, [model, vad]);
    loadedLang = lang;
  }
}
function cleanup() {
  if (node) { node.port.onmessage = null; node.disconnect(); node = null; }
  if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; }
  if (context) { context.close().catch(() => {}); context = null; }
}
async function start(id, lang) {
  if (busy || stream) throw new Error('TinyASR ইতিমধ্যে চলছে');
  busy = true; tabId = id;
  try {
    await prepare(lang);
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    context = new AudioContext();
    await context.audioWorklet.addModule('tinyasr-worklet.js');
    await rpc('start', { lang });
    node = new AudioWorkletNode(context, 'tiny-resampler');
    lastLevel = 0; lastPreview = '';
    node.port.onmessage = ({ data: pcm }) => {
      const now = performance.now();
      if (now - lastLevel >= 100) {
        const rms = Math.sqrt(pcm.reduce((sum, x) => sum + x*x, 0) / pcm.length);
        notify({ type: 'TINY_LEVEL', level: Math.min(1, rms * 5) });
        lastLevel = now;
      }
      worker.postMessage({ type: 'audio', pcm }, [pcm.buffer]);
    };
    context.createMediaStreamSource(stream).connect(node);
    await context.resume();
  } catch (e) {
    cleanup();
    throw new Error(e.name === 'NotAllowedError' ? 'TinyASR সেটিংসে মাইক্রোফোনের অনুমতি দিন' : e.message);
  } finally { busy = false; }
}
async function stop(id) {
  if (id !== tabId) return;
  cleanup();
  if (worker) await rpc('stop');
  notify({ type: 'TINY_STOPPED' });
  tabId = null;
}
chrome.runtime.onMessage.addListener((m, _sender, respond) => {
  if (m.target !== 'tiny-offscreen') return false;
  const action = m.action === 'start' ? start(m.tabId, m.lang) : stop(m.tabId);
  action.then(() => respond({ ok: true }), e => respond({ ok: false, error: e.message }));
  return true;
});
