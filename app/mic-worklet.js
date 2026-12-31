class Tap extends AudioWorkletProcessor {
  constructor() { super(); this.b = new Float32Array(4096); this.n = 0; }
  process([input]) {
    const x = input[0];
    if (x) for (const v of x) { this.b[this.n++] = v; if (this.n === 4096) { this.port.postMessage(this.b.slice()); this.n = 0; } }
    return true;
  }
}
registerProcessor('tap', Tap);
