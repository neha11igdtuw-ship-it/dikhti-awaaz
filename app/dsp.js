/** In-place radix-2 FFT. Lengths must be a power of two. */
export function fft(re, im, inverse = false) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const half = len >> 1, a = ((inverse ? 2 : -2) * Math.PI) / len;
    const c = new Float64Array(half), s = new Float64Array(half);
    for (let k = 0; k < half; k++) { c[k] = Math.cos(a * k); s[k] = Math.sin(a * k); }
    for (let i = 0; i < n; i += len) for (let k = 0; k < half; k++) {
      const p = i + k, q = p + half;
      const r = re[q] * c[k] - im[q] * s[k], m = re[q] * s[k] + im[q] * c[k];
      re[q] = re[p] - r; im[q] = im[p] - m; re[p] += r; im[p] += m;
    }
  }
  if (inverse) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
}
export const pow2 = (n) => 2 ** Math.ceil(Math.log2(n));

/** Linear convolution, or correlation when `correlate` is set. */
export function convolve(x, h, correlate = false) {
  const n = pow2(x.length + h.length);
  const a = new Float64Array(n), ai = new Float64Array(n), b = new Float64Array(n), bi = new Float64Array(n);
  a.set(x); b.set(h); fft(a, ai); fft(b, bi);
  for (let i = 0; i < n; i++) {
    const y = correlate ? -bi[i] : bi[i], r = a[i] * b[i] - ai[i] * y;
    ai[i] = a[i] * y + ai[i] * b[i]; a[i] = r;
  }
  fft(a, ai, true);
  return a;
}
