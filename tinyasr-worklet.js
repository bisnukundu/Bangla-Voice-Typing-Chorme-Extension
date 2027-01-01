// Convert the microphone's native sample rate to mono 16 kHz PCM.
class TinyResampler extends AudioWorkletProcessor {
  constructor() { super(); this.r = sampleRate / 16000; this.t = 0; this.prev = 0; this.q = 0; this.out = []; }
  process(inputs) {
    const c = inputs[0]?.[0];
    if (!c) return true;
    const n = c.length, x = new Float32Array(n);
    for (let j = 0; j < n; j++) {
      const a = j ? c[j-1] : this.prev, b = c[j], d = j+1 < n ? c[j+1] : b;
      x[j] = this.r >= 2 ? (a+b+d)/3 : b;
    }
    let t = this.t;
    while (t < n-1) {
      const k = Math.floor(t), f = t-k, a = k < 0 ? this.q : x[k];
      this.out.push(a + (x[k+1]-a)*f); t += this.r;
    }
    this.t = t-n; this.prev = c[n-1]; this.q = x[n-1];
    if (this.out.length >= 640) {
      const out = Float32Array.from(this.out); this.out = [];
      this.port.postMessage(out, [out.buffer]);
    }
    return true;
  }
}
registerProcessor('tiny-resampler', TinyResampler);
