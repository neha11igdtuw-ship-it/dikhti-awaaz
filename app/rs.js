// Reed-Solomon over GF(256), polynomial 0x11d, with errors-and-erasures decoding.
const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; }
for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);
const inv = (a) => EXP[255 - LOG[a]];

// Polynomials below are lowest-degree-first.
const polyMul = (a, b) => {
  const r = new Array(a.length + b.length - 1).fill(0);
  a.forEach((x, i) => b.forEach((y, j) => { r[i + j] ^= mul(x, y); }));
  return r;
};
const evalPoly = (p, x) => { let y = 0; for (let i = p.length - 1; i >= 0; i--) y = mul(y, x) ^ p[i]; return y; };

export function rsEncode(data, parity) {
  let gen = [1];                                   // highest-degree-first
  for (let i = 0; i < parity; i++) {
    const next = [...gen, 0];
    gen.forEach((g, j) => { next[j + 1] ^= mul(g, EXP[i]); });
    gen = next;
  }
  const rem = [...data, ...new Array(parity).fill(0)];
  for (let i = 0; i < data.length; i++) {
    const c = rem[i];
    if (c) for (let j = 1; j < gen.length; j++) rem[i + j] ^= mul(gen[j], c);
  }
  return Uint8Array.from([...data, ...rem.slice(data.length)]);
}

const syndromes = (cw, parity) =>
  Array.from({ length: parity }, (_, j) => cw.reduce((s, c) => mul(s, EXP[j]) ^ c, 0));

/** Returns the corrected codeword, or null when it cannot be corrected. */
export function rsDecode(received, parity, erasures = []) {
  const cw = Array.from(received), n = cw.length;
  if (erasures.length > parity) return null;
  const S = syndromes(cw, parity);
  if (S.every((s) => s === 0)) return Uint8Array.from(cw);

  // Berlekamp-Massey, started from the erasure locator.
  let C = [1];
  for (const p of erasures) C = polyMul(C, [1, EXP[n - 1 - p]]);
  let B = [...C], L = erasures.length;
  for (let r = erasures.length; r < parity; r++) {
    let d = 0;
    for (let i = 0; i < C.length && i <= r; i++) d ^= mul(C[i], S[r - i]);
    B = [0, ...B];
    if (d) {
      const T = Array.from({ length: Math.max(C.length, B.length) }, (_, i) => (C[i] || 0) ^ mul(d, B[i] || 0));
      if (2 * L <= r + erasures.length) { L = r + 1 + erasures.length - L; B = C.map((c) => mul(c, inv(d))); }
      C = T;
    }
  }
  while (C.length > 1 && C[C.length - 1] === 0) C.pop();
  const deg = C.length - 1;
  if (2 * (deg - erasures.length) + erasures.length > parity) return null;

  const omega = polyMul(S, C).slice(0, parity);
  const deriv = C.map((c, i) => (i % 2 ? c : 0)).slice(1);
  let found = 0;
  for (let p = 0; p < n; p++) {
    const X = EXP[n - 1 - p], Xi = inv(X);
    if (evalPoly(C, Xi)) continue;
    found++;
    const den = evalPoly(deriv, Xi);
    if (!den) return null;
    cw[p] ^= mul(X, mul(evalPoly(omega, Xi), inv(den)));
  }
  if (found !== deg || syndromes(cw, parity).some((s) => s)) return null;
  return Uint8Array.from(cw);
}
