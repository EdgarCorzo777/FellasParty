export const period = (id: string) =>
  ({
    flags: 2200,
    ice: 1900,
    parade: 2900,
    cases: 2400,
    cover: 3500,
    tiles: 3200,
    curtain: 3000,
    soda: 4200,
  })[id] ?? 3000;
export const bridgeWindow = (stage: number) =>
  Math.max(0.048, 0.1 - 0.012 * stage);
export const refugeRadius = (beat: number) => Math.max(66, 124 - beat * 6);
export const iceValue = (beat: number) => (beat % 4 === 3 ? 3 : 1);
export type Wall = [number, number, number, number];
export const walls: Wall[] = [
  [180, 100, 35, 335],
  [365, 0, 35, 180],
  [365, 315, 35, 245],
  [620, 140, 35, 280],
  [805, 0, 35, 280],
];
