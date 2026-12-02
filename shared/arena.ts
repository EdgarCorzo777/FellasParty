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
export type Wall = [number, number, number, number];
export const walls: Wall[] = [
  [180, 100, 35, 335],
  [365, 0, 35, 180],
  [365, 315, 35, 245],
  [620, 140, 35, 280],
  [805, 0, 35, 280],
];
