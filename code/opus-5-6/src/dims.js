// The minster of Saint Vaire. An invented church. Every number here is the single source for the model,
// the three drawings, the window glass and the light that falls from it.
export const D = {
  wn: 6,                       // half width of the nave, to the centre of the arcade wall
  wa: 11.5,                    // outer aisle wall
  xt: 17,                      // end of the transept
  zw: 49,                      // west wall
  zt: 44,                      // where the towers begin
  c0: 6, c1: 14,               // the crossing
  ar: 6,                       // radius of the apse
  arc: { w: 4.3, sill: 0, spring: 8.4, k: 0.82 },
  tri: { w: 0.84, sill: 14.3, spring: 15.7, k: 0.9 },
  cler: { w: 4.1, sill: 17.6, spring: 22.2, k: 0.86 },
  aisle: { w: 3.2, sill: 2.8, spring: 7.6, k: 0.9 },
  lancet: { w: 2.3, sill: 6.2, spring: 21.2, k: 1.15 },
  rose: { r: 4.2, y: 20.6 },
  trose: { r: 3.1, y: 19.6 },
  vault: { spring: 20.4, crown: 27.4 },
  avault: { spring: 8.4, crown: 13 },
  sheet: { x0: -30, x1: 28, z0: -11, z1: 66, h: 66 },
};
export const PIERS = [0, 6, 14, 20, 26, 32, 38, 44];
export const BAYS = [[0, 6], [14, 20], [20, 26], [26, 32], [32, 38], [38, 44]];
export const SUN = [-0.36, 0.86, 0.36];
// height of a pointed arch above its springing line, at offset u from the centre
export function archY(u, w, k) {
  const R = k * w, c = R - w / 2, a = Math.abs(u);
  return a >= w / 2 ? 0 : Math.sqrt(Math.max(R * R - (a + c) ** 2, 0));
}
export const apex = (o) => o.spring + archY(0, o.w, o.k);
// where each window's glass lives in the 2048 atlas: x, y, w, h in pixels, y down
export const ATLAS = 2048;
export const REG = {
  cler: (i) => [i * 256, 0, 256, 512],
  aisle: (i) => [1024 + i * 256, 0, 256, 512],
  lancet: (i) => [i * 128, 512, 128, 1024],
  trose: [1024, 512, 512, 512],
  rose: [1024, 1024, 1024, 1024],
};
