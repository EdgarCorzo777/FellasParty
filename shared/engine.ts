import { period, walls, type Wall } from "./arena";
import {
  bridgeTarget,
  cell,
  clamp,
  distance,
  lane,
  outline,
  panelCount,
  type Field,
  type Input,
  type State,
} from "./catalog";
const random = (a: number, b: number) => a + Math.random() * (b - a);
export function setup(room: State): Field {
  const people = room.players.filter(
    (p) => !room.tie || room.finalists.includes(p.id),
  );
  const actors = people.map((p, i) => {
    const a = (2 * Math.PI * i) / people.length;
    return {
      id: p.id,
      x: 500 + 155 * Math.cos(a),
      y: 280 + 110 * Math.sin(a),
      vx: 0,
      vy: 0,
      s: 0,
      hits: 0,
      last: -1000,
      btn: -1,
      jump: 0,
      step: 0,
      flash: -1000,
      shape: [0.28, 0.36, 0.72, 0.36, 0.5, 0.69],
      marks: [] as number[],
    };
  });
  if (room.game === "camera") {
    actors.forEach((a, i) => {
      a.x = [110, 285, 485, 715, 910, 520][i];
      a.y = [225, 105, 265, 105, 365, 475][i];
    });
  }
  return {
    actors,
    elapsed: 0,
    beat: 0,
    tx: 500,
    ty: 280,
    sign: 0,
    tiles: Array(96).fill(-1),
    used: [],
    turn: 0,
    owner: -1,
    power: 0,
    bridges: [0.5, 0.5],
    stages: [0, 0],
    target: [
      random(0.18, 0.41),
      random(0.21, 0.51),
      random(0.59, 0.82),
      random(0.21, 0.51),
      random(0.31, 0.69),
      random(0.62, 0.83),
    ],
    seed: Math.floor(random(1, 99999)),
    blast: -2000,
  };
}
export function crew(room: State, team: number) {
  return room.field!.actors.filter(
    (a) => room.players.find((p) => p.id === a.id)!.team === team,
  );
}
export function input(
  room: State,
  id: string,
  data: Input,
  unsafeValve: number,
) {
  const f = room.field!,
    a = f.actors.find((a) => a.id === id);
  if (!a) return false;
  if (Number.isFinite(data.x) && Number.isFinite(data.y)) {
    let x = clamp(data.x!, -1, 1),
      y = clamp(data.y!, -1, 1);
    const n = Math.max(1, Math.hypot(x, y));
    a.vx = x / n;
    a.vy = y / n;
  }
  const b = data.button,
    t = f.elapsed,
    g = room.game;
  if (Number.isFinite(data.u) && Number.isFinite(data.v)) {
    const x = clamp(data.u!, 0, 1),
      y = clamp(data.v!, 0, 1),
      i = data.feature ?? 0;
    if (g === "face" && Number.isInteger(i) && i >= 0 && i < 3) {
      a.shape[i * 2] = x;
      a.shape[i * 2 + 1] = y;
      a.s = Math.max(
        0,
        Math.round(
          100 -
            100 *
              a.shape.reduce((sum, v, k) => sum + Math.abs(v - f.target[k]), 0),
        ),
      );
    }
    if (g === "wash") {
      const k =
        clamp(Math.floor(y * 6), 0, 5) * 8 + clamp(Math.floor(x * 8), 0, 7);
      if (!a.marks.includes(k)) {
        a.marks.push(k);
        a.s++;
      }
    }
    if (g === "cut") {
      if (data.start) {
        a.marks = [];
        a.hits = 0;
      }
      const k = outline.findIndex(([u, v]) => distance(x, y, u, v) < 0.045);
      if (k < 0) a.hits++;
      else if (!a.marks.includes(k)) a.marks.push(k);
      a.s = Math.max(0, Math.round(a.marks.length * 2.5 - a.hits * 0.3));
    }
  }
  if (!Number.isInteger(b) || t - a.last < 90) return false;
  a.last = t;
  switch (g) {
    case "flags":
      if (t % period(g) > 850 && a.step === f.beat) {
        a.s += b === f.sign ? 1 : 0;
        a.step++;
        a.flash = t;
      }
      break;
    case "shake":
      if ((b === 0 || b === 1) && b !== a.btn) {
        a.btn = b;
        a.s++;
      }
      break;
    case "leap":
      if (b === lane(f.seed, a.step)) {
        a.step++;
        a.s = a.step;
      } else {
        a.step = Math.max(0, a.step - 1);
        a.s = a.step;
      }
      break;
    case "bulbs":
    case "cases":
      if (t > a.jump + 450) a.jump = t + 680;
      break;
    case "camera":
      if (t - a.flash > 1100) {
        a.flash = t;
        const photo = f.actors.filter(
          (other) => other !== a && visible(a, other, 143),
        );
        a.s += photo.length;
      }
      break;
    case "escape": {
      const team = room.players.find((p) => p.id === id)!.team,
        members = crew(room, team),
        stage = f.stages[team];
      if (members[stage % members.length] === a) {
        if (b === 0 || b === 1)
          f.bridges[team] = clamp(
            f.bridges[team] + (b === 0 ? -0.08 : 0.08),
            0,
            1,
          );
      } else if (
        b === 2 &&
        a.step <= stage &&
        Math.abs(f.bridges[team] - bridgeTarget(stage)) < 0.09
      ) {
        a.step = stage + 1;
        a.s++;
        if (
          members.every(
            (m, i) => i === stage % members.length || m.step > stage,
          )
        ) {
          f.stages[team]++;
          f.bridges[team] = 0.5;
          members[stage % members.length].s++;
        }
      }
      break;
    }
    case "soda":
      if (
        f.actors[f.turn] !== a ||
        b === undefined ||
        b < 0 ||
        b > 5 ||
        f.used.includes(b)
      )
        break;
      if (b === unsafeValve) {
        f.blast = t;
        f.used = [];
        a.s = Math.max(0, a.s - 1);
      } else {
        a.s += 2;
        f.used.push(b!);
      }
      f.turn = (f.turn + 1) % f.actors.length;
      f.power = t;
      return b === unsafeValve;
  }
  return false;
}
export function tick(room: State, dt: number) {
  const f = room.field!,
    g = room.game;
  f.elapsed += dt;
  const t = f.elapsed,
    d = dt / 1000,
    cycle = period(g),
    beat = Math.floor(t / cycle),
    change = beat > f.beat;
  const movers = [
    "curtain",
    "tiles",
    "cover",
    "feast",
    "tops",
    "bulbs",
    "camera",
    "parade",
    "ice",
    "stamp",
    "stilts",
    "cases",
  ];
  for (const [i, a] of f.actors.entries()) {
    const team = room.players.find((p) => p.id === a.id)!.team;
    if (movers.includes(g)) {
      let x = a.x + a.vx * d * 285,
        y = a.y + a.vy * d * 285;
      if (g === "camera") {
        for (const wall of walls) {
          if (inside(x, a.y, wall)) x = a.x;
          if (inside(x, y, wall)) y = a.y;
        }
      }
      if (g === "cases" && a.jump <= t) {
        for (const bag of f.cases ?? []) {
          const old = distance(a.x, a.y, bag.x, bag.y);
          if (
            distance(x, y, bag.x, bag.y) < 54 &&
            distance(x, y, bag.x, bag.y) < old
          ) {
            x = a.x;
            y = a.y;
            break;
          }
        }
      }
      a.x = clamp(x, 12, 988);
      a.y = clamp(y, 12, 548);
    }
    const k = cell(a.x, a.y, 12, 8),
      near = distance(a.x, a.y, f.tx, f.ty);
    switch (g) {
      case "curtain":
        if (change && near < 117) a.s++;
        break;
      case "tiles":
        if (change && cell(a.x, a.y, 3, 2) === f.sign) a.s++;
        break;
      case "bulbs": {
        const k = cell(a.x, a.y, 4, 3);
        if (Math.floor(t / 1000) > a.step) {
          a.step = Math.floor(t / 1000);
          if (panelCount(k, t) > 0 || a.jump > t) a.s++;
          else a.flash = t;
        }
        break;
      }
      case "parade": {
        const row = ((t % cycle) / cycle) * 680 - 60;
        if (Math.abs(row - a.y) < 35 && Math.abs(a.x - f.tx) > 112) a.hits = 1;
        if (change) {
          if (!a.hits) a.s++;
          a.hits = 0;
        }
        break;
      }
      case "cases":
        if (change) {
          if (near > 140 || a.jump > t) a.s++;
          else a.flash = t;
        }
        break;
      case "feast":
        if (f.tiles[k] < 0) {
          f.tiles[k] = team;
          a.s++;
        }
        break;
      case "stamp":
        f.tiles[k] = team;
        break;
      case "tops": {
        for (const other of f.actors.slice(i + 1)) {
          const dx = other.x - a.x,
            dy = other.y - a.y,
            len = Math.max(1, Math.hypot(dx, dy));
          if (len < 62) {
            const impact = (1 - len / 62) * 20 + 2,
              dirX = dx / len,
              dirY = dy / len;
            other.x += dirX * impact;
            other.y += dirY * impact;
            a.x -= dirX * impact;
            a.y -= dirY * impact;
            other.btn = i;
            a.btn = f.actors.indexOf(other);
          }
        }
        if (((a.x - 500) / 460) ** 2 + ((a.y - 280) / 250) ** 2 > 1) {
          if (a.btn >= 0) f.actors[a.btn].s++;
          a.x = random(400, 600);
          a.y = random(190, 370);
          a.btn = -1;
          a.flash = t;
        }
        break;
      }
      case "stilts":
        if (f.owner < 0 && near < 50) {
          f.owner = i;
          f.power = t + 4800;
        }
        if (f.owner === i) {
          for (const other of f.actors) {
            if (
              other !== a &&
              t - other.flash > 1500 &&
              distance(a.x, a.y, other.x, other.y) < 67
            ) {
              a.s++;
              other.flash = t;
              other.x = random(50, 950);
              other.y = random(50, 510);
            }
          }
        }
        break;
    }
  }
  if (g === "stamp")
    for (const a of f.actors) {
      a.s = f.tiles.filter(
        (v) => v === room.players.find((p) => p.id === a.id)!.team,
      ).length;
    }
  if (g === "stilts" && f.owner >= 0 && t > f.power) {
    f.owner = -1;
    f.tx = random(90, 910);
    f.ty = random(80, 480);
  }
  if (g === "soda" && t - f.power >= cycle) {
    f.turn = (f.turn + 1) % f.actors.length;
    f.power = t;
  }
  if (change) {
    if (g === "cases") {
      f.cases = [...(f.cases ?? []).slice(-4), { x: f.tx, y: f.ty }];
    }
    if (g === "cover") {
      f.photo = { time: t, players: framedPlayers(f) };
    }
    if (g === "cover" || g === "ice") {
      const closest = f.actors.reduce((a, b) =>
        distance(a.x, a.y, f.tx, f.ty) < distance(b.x, b.y, f.tx, f.ty) ? a : b,
      );
      if (g === "cover" || distance(closest.x, closest.y, f.tx, f.ty) < 115) {
        closest.s++;
        closest.flash = t;
      }
    }
    f.beat = beat;
    f.sign = Math.floor(random(0, g === "flags" ? 2 : 6));
    if (g === "flags") for (const a of f.actors) a.step = beat;
    if (g !== "stilts") {
      f.tx = random(135, 865);
      f.ty = random(125, 435);
    }
  }
}
function inside(x: number, y: number, [a, b, w, h]: Wall) {
  return x > a - 9 && x < a + w + 9 && y > b - 9 && y < b + h + 9;
}
function framedPlayers(f: Field) {
  return f.actors
    .filter((a) => Math.abs(a.x - f.tx) < 170 && Math.abs(a.y - f.ty) < 120)
    .map((a) => ({ id: a.id, x: a.x - f.tx, y: a.y - f.ty }));
}
export function visible(
  a: { x: number; y: number },
  b: { x: number; y: number },
  range: number,
) {
  if (distance(a.x, a.y, b.x, b.y) > range) return false;
  for (let i = 1; i < 12; i++) {
    if (
      walls.some((w) =>
        inside(a.x + ((b.x - a.x) * i) / 12, a.y + ((b.y - a.y) * i) / 12, w),
      )
    )
      return false;
  }
  return true;
}
