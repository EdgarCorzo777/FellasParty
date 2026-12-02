import { games, type State } from "../shared/catalog";
import { setup } from "../shared/engine";
export function shuffle<T>(items: T[]) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
export function schedule(n: number) {
  const team = n === 4 || n === 6;
  const solo = shuffle(games.filter((g) => !g.team)).slice(0, team ? 6 : 8);
  if (team) {
    const pair = shuffle(games.filter((g) => g.team));
    solo.splice(2, 0, pair[0]);
    solo.splice(6, 0, pair[1]);
  }
  return solo.map((g) => g.id);
}
export function beginRound(
  s: State,
  game: string,
  now: number,
  previous: string[],
) {
  s.game = game;
  s.round++;
  s.phase = "intro";
  s.ends = now + 7500;
  if (games.find((g) => g.id === game)!.team) {
    const list = shuffle(s.players),
      half = list.length / 2;
    if (
      previous.length &&
      list
        .slice(0, half)
        .every((p) => previous.includes(p.id) === previous.includes(list[0].id))
    ) {
      [list[0], list[half]] = [list[half], list[0]];
    }
    previous.splice(
      0,
      previous.length,
      ...list.slice(0, half).map((p) => p.id),
    );
    list.forEach((p, i) => (p.team = Number(i >= half)));
  }
  s.field = setup(s);
  for (const p of s.players) p.gain = 0;
}
export function finishRound(s: State, now: number) {
  const f = s.field!,
    game = games.find((g) => g.id === s.game)!;
  if (s.tie) {
    const high = Math.max(...f.actors.map((a) => a.s));
    s.champions = f.actors.filter((a) => a.s === high).map((a) => a.id);
    s.phase = "podium";
    s.ends = 0;
    return;
  }
  const sorted = [...f.actors].sort((a, b) => b.s - a.s),
    teams = [0, 0];
  for (const a of sorted) {
    const p = s.players.find((p) => p.id === a.id)!;
    if (game.id === "stamp") teams[p.team] = a.s;
    else teams[p.team] += a.s;
  }
  for (const p of s.players) {
    if (game.team) {
      const diff = teams[p.team] - teams[1 - p.team];
      p.gain = diff === 0 ? 6 : diff > 0 ? 10 : 2;
    } else {
      const score = sorted.find((a) => a.id === p.id)!.s,
        above = sorted.filter((a) => a.s > score).length,
        equal = sorted.filter((a) => a.s === score).length;
      p.gain =
        Math.round(
          (10 - (8 * (above + (equal - 1) / 2)) / (sorted.length - 1)) * 10,
        ) / 10;
    }
    p.points = Math.round((p.points + p.gain) * 10) / 10;
  }
  s.phase = "result";
  s.ends = now + 6000;
}
export function afterResult(
  s: State,
  deck: string[],
  now: number,
  previous: string[],
) {
  if (s.round < deck.length) {
    beginRound(s, deck[s.round], now, previous);
    return;
  }
  const high = Math.max(...s.players.map((p) => p.points));
  s.finalists = s.players.filter((p) => p.points === high).map((p) => p.id);
  if (s.finalists.length > 1) {
    s.tie = true;
    beginRound(s, "flags", now, previous);
  } else {
    s.phase = "podium";
    s.champions = [...s.finalists];
    s.ends = 0;
  }
}
