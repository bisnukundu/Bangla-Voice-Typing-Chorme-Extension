// Adapted from the Apache-2.0 TinyASR web demo (dkaraush/tinyasr).
let wasm, memory, model = 0, session = 0;
const bytes = () => new Uint8Array(memory.buffer);
function stringAt(p) {
  if (!p) return '';
  const b = bytes(); let end = p;
  while (b[end]) end++;
  return new TextDecoder().decode(b.subarray(p, end));
}
function alloc(data) {
  const p = wasm.tinyasr_alloc(data.length);
  bytes().set(data, p);
  return [p, data.length];
}
function release([p, n]) { wasm.tinyasr_dealloc(p, n); }
function withPcm(pcm, fn) {
  const p = wasm.tinyasr_alloc(pcm.length * 4);
  new Float32Array(memory.buffer, p, pcm.length).set(pcm);
  try { return fn(p); } finally { wasm.tinyasr_dealloc(p, pcm.length * 4); }
}
function finish() {
  if (!session) return;
  const events = JSON.parse(stringAt(wasm.tinyasr_session_finish(session)));
  postMessage({ type: 'events', events });
  wasm.tinyasr_session_free(session); session = 0;
}
onmessage = async ({ data: m }) => {
  try {
    if (m.type === 'init') {
      const instance = await WebAssembly.instantiate(m.wasm, { env: { now: () => performance.now() / 1000 } });
      wasm = instance.instance.exports; memory = wasm.memory;
    } else if (m.type === 'load') {
      finish();
      if (model) { wasm.tinyasr_free(model); model = 0; }
      const a = alloc(new Uint8Array(m.model)), v = alloc(new Uint8Array(m.vad));
      const err = wasm.tinyasr_alloc(256); bytes()[err] = 0;
      model = wasm.tinyasr_load(a[0], a[1], v[0], v[1], err, 256);
      const detail = stringAt(err);
      release(a); release(v); wasm.tinyasr_dealloc(err, 256);
      if (!model) throw new Error(detail || 'Model load failed');
    } else if (m.type === 'start') {
      finish();
      const lang = alloc(new TextEncoder().encode(m.lang + '\0'));
      const err = wasm.tinyasr_alloc(512); bytes()[err] = 0;
      session = wasm.tinyasr_session_new(model, lang[0], wasm.tinyasr_clock(), 1, 0, err, 512);
      const detail = stringAt(err);
      release(lang); wasm.tinyasr_dealloc(err, 512);
      if (!session) throw new Error(detail || 'Session failed');
    } else if (m.type === 'audio' && session) {
      const events = JSON.parse(stringAt(withPcm(m.pcm, p => wasm.tinyasr_session_push(session, p, m.pcm.length))));
      if (events.length) postMessage({ type: 'events', events });
    } else if (m.type === 'stop') finish();
    if (m.id) postMessage({ type: 'reply', id: m.id });
  } catch (e) {
    postMessage({ type: 'reply', id: m.id, error: e.message || String(e) });
  }
};
