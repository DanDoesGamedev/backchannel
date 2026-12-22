// Seeded random numbers (mulberry32): same seed, same game. Seeds may be numbers or strings.
export function rng(seed) {
  let a = 0;
  for (const c of String(seed)) a = Math.imul(a ^ c.charCodeAt(0), 2654435761) + 1 | 0;
  return () => {
    a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
