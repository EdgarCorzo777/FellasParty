import { test } from "node:test";
import assert from "node:assert/strict";
import { games, outline, type State } from "../shared/catalog";
import {
  afterResult,
  beginRound,
  finishRound,
  schedule,
} from "../server/match";
import { input, tick } from "../shared/engine";

function room(n: number): State {
  return {
    code: "12345",
    phase: "lobby",
    players: Array.from({ length: n }, (_, i) => ({
      id: String(i),
      seat: i,
      skin: i,
      name: "Jugador " + i,
      ready: true,
      online: true,
      team: i % 2,
      points: 0,
      gain: 0,
    })),
    round: 0,
    total: 8,
    game: "",
    ends: 0,
    field: null,
    tie: false,
    finalists: [],
    champions: [],
  };
}
test("Los torneos rotan compañeros y solo incluyen juegos compatibles", () => {
  for (let n = 2; n <= 6; n++)
    for (let i = 0; i < 35; i++) {
      const s = room(n),
        deck = schedule(n),
        prev: string[] = [];
      assert.equal(new Set(deck).size, 8);
      let old: string[] = [];
      for (const id of deck) {
        beginRound(s, id, 0, prev);
        if (!games.find((g) => g.id === id)!.team) continue;
        assert.equal(n % 2, 0);
        assert.equal(prev.length, n / 2);
        if (old.length) {
          assert(prev.some((p) => old.includes(p)));
          assert(prev.some((p) => !old.includes(p)));
        }
        old = [...prev];
      }
      assert.equal(
        deck.filter((id) => games.find((g) => g.id === id)!.team).length,
        n === 4 || n === 6 ? 2 : 0,
      );
    }
});
test("Los veinte juegos aceptan mandos y llegan a un resultado finito", () => {
  for (const game of games) {
    const s = room(6);
    beginRound(s, game.id, 0, []);
    s.phase = "play";
    for (let i = 0; i < 450; i++) {
      for (let j = 0; j < 6; j++) {
        const [u, v] = outline[(i + j) % 40];
        input(
          s,
          String(j),
          {
            button: (i + j) % 3,
            x: Math.sin(i * 0.03 + j),
            y: Math.cos(i * 0.03 + j),
            u,
            v,
            feature: i % 3,
          },
          2,
        );
      }
      tick(s, 100);
    }
    finishRound(s, 45100);
    assert.equal(s.phase, "result");
    assert(
      s.players.every(
        (p) => Number.isFinite(p.points) && p.points >= 2 && p.points <= 10,
      ),
    );
  }
});
test("Los empates comparten puntos y el desempate solo admite finalistas", () => {
  const s = room(4);
  beginRound(s, "shake", 0, []);
  s.field!.actors.forEach((a, i) => (a.s = i < 2 ? 8 : 0));
  finishRound(s, 100);
  assert.deepEqual(
    s.players.map((p) => p.points),
    [8.7, 8.7, 3.3, 3.3],
  );
  afterResult(s, ["shake"], 100, []);
  assert(s.tie);
  assert.deepEqual(
    s.field!.actors.map((a) => a.id),
    ["0", "1"],
  );
  s.field!.actors[1].s = 1;
  finishRound(s, 200);
  assert.deepEqual(s.champions, ["1"]);
});
test("Las mordidas y sellos respetan los bordes y el tiempo entre acciones", () => {
  for (const id of ["feast", "stamp"]) {
    const s = room(4);
    beginRound(s, id, 0, []);
    const f = s.field!,
      a = f.actors[0];
    a.x = 999;
    a.y = 0;
    input(s, a.id, { button: 2 }, 0);
    assert.deepEqual(
      f.tiles.flatMap((v, k) => (v >= 0 ? [k] : [])),
      [10, 11, 23],
    );
    a.x = 25;
    a.y = 535;
    tick(s, 120);
    input(s, a.id, { button: 2 }, 0);
    assert.equal(f.tiles.filter((v) => v >= 0).length, 3);
    tick(s, 220);
    input(s, a.id, { button: 2 }, 0);
    assert.equal(f.tiles.filter((v) => v >= 0).length, 6);
  }
});
test("Una salida falsa gasta la señal y una respuesta rápida vale doble", () => {
  const s = room(2);
  beginRound(s, "flags", 0, []);
  const f = s.field!;
  input(s, "0", { button: f.sign }, 0);
  tick(s, 1000);
  input(s, "0", { button: f.sign }, 0);
  input(s, "1", { button: f.sign }, 0);
  assert.deepEqual(
    f.actors.map((a) => a.s),
    [0, 2],
  );
});
test("Solo el jugador de turno puede abrir una válvula", () => {
  const s = room(3);
  beginRound(s, "soda", 0, []);
  input(s, "1", { button: 0 }, 4);
  assert.equal(s.field!.turn, 0);
  input(s, "0", { button: 0 }, 4);
  assert.equal(s.field!.turn, 1);
  assert.equal(s.field!.actors[0].s, 2);
});
