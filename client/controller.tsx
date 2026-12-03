import React, { useEffect, useRef, useState } from "react";
import {
  cast,
  clamp,
  games,
  lane,
  outline,
  signs,
  type State,
  type Input,
  type Player,
} from "../shared/catalog";
import { walls } from "../shared/arena";
export type Visor = { id: string; x: number; y: number }[];
type Send = (data: Input) => void;
function Pad({ send }: { send: Send }) {
  const [pos, set] = useState([0, 0]);
  const active = useRef<number | null>(null);
  const last = useRef(0),
    pending = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const axis = useRef({ x: 0, y: 0 });
  const transmit = () => {
    clearTimeout(pending.current);
    pending.current = undefined;
    last.current = performance.now();
    send(axis.current);
  };
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    if (active.current !== e.pointerId) return;
    const r = e.currentTarget.getBoundingClientRect(),
      x = (e.clientX - r.left - r.width / 2) / (r.width * 0.35),
      y = (e.clientY - r.top - r.height / 2) / (r.height * 0.35),
      k = Math.max(1, Math.hypot(x, y));
    set([x / k, y / k]);
    axis.current = { x: x / k, y: y / k };
    const wait = 25 - (performance.now() - last.current);
    if (wait <= 0) transmit();
    else if (!pending.current) pending.current = setTimeout(transmit, wait);
  };
  function stop() {
    if (active.current !== null) {
      active.current = null;
      clearTimeout(pending.current);
      pending.current = undefined;
      set([0, 0]);
      send({ x: 0, y: 0 });
    }
  }
  useEffect(() => {
    window.addEventListener("blur", stop);
    return () => {
      window.removeEventListener("blur", stop);
      stop();
    };
  }, []);
  return (
    <div
      className="pad"
      aria-label="Control de movimiento"
      onPointerDown={(e) => {
        if (active.current !== null) return;
        last.current = -Infinity;
        active.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        move(e);
      }}
      onPointerMove={move}
      onLostPointerCapture={(e) => {
        if (e.pointerId === active.current) stop();
      }}
      onPointerUp={(e) => {
        if (e.pointerId === active.current) stop();
      }}
      onPointerCancel={(e) => {
        if (e.pointerId === active.current) stop();
      }}
    >
      <span>▲</span>
      <i
        style={{
          transform: "translate(" + pos[0] * 48 + "px," + pos[1] * 48 + "px)",
        }}
      />
    </div>
  );
}
export function Controls({
  s,
  p,
  send,
  view,
}: {
  s: State;
  p: Player;
  send: Send;
  view: Visor;
}) {
  const g = games.find((g) => g.id === s.game)!,
    f = s.field!,
    a = f.actors.find((a) => a.id === p.id),
    drag = useRef(-1),
    canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = canvas.current?.getContext("2d");
    if (!c || !a) return;
    c.fillStyle = "#eed5aa";
    c.fillRect(0, 0, 300, 300);
    if (g.controls === "face") {
      for (let k = 0; k < 3; k++) {
        const i = k * 2;
        c.strokeStyle = "#ac7658";
        c.lineWidth = 3;
        c.beginPath();
        c.arc(
          (a.goal ?? f.target)[i] * 300,
          (a.goal ?? f.target)[i + 1] * 300,
          k === 2 ? 18 : 12,
          0,
          2 * Math.PI,
        );
        c.stroke();
        c.fillStyle = "#423346";
        c.beginPath();
        c.ellipse(
          a.shape[i] * 300,
          a.shape[i + 1] * 300,
          k === 2 ? 16 : 8,
          8,
          0,
          0,
          2 * Math.PI,
        );
        c.fill();
      }
    }
    if (g.controls === "trace")
      outline.forEach(([x, y], i) => {
        c.fillStyle = a.marks.includes(i) ? "#348376" : "#8a6559";
        c.beginPath();
        c.arc(x * 300, y * 300, 4, 0, 2 * Math.PI);
        c.fill();
      });
    if (g.controls === "rub")
      for (let i = 0; i < 48; i++) {
        c.fillStyle = a.marks.includes(i) ? "#8fc4b6" : "#976b4d";
        c.beginPath();
        c.roundRect((i % 8) * 37.5 + 1, Math.floor(i / 8) * 50 + 1, 35, 48, 7);
        c.fill();
      }
    if (g.controls === "view") {
      const me = view.find((v) => v.id === p.id);
      if (!me) return;
      c.fillStyle = "#334a4a";
      c.fillRect(0, 0, 300, 300);
      c.fillStyle = "#bc9075";
      for (const [x, y, w, h] of walls)
        c.fillRect(150 + x - me.x, 150 + y - me.y, w, h);
      for (const v of view) {
        c.fillStyle = v.id === p.id ? "#faf1d1" : "#f68c77";
        c.beginPath();
        c.arc(150 + v.x - me.x, 150 + v.y - me.y, 9, 0, Math.PI * 2);
        c.fill();
      }
      c.strokeStyle = "#ead198";
      c.strokeRect(35, 35, 230, 230);
    }
  }, [s, view]);
  if (!a) return <h2>Desempate en la pantalla principal</h2>;
  const button = (label: string, n: number, disabled = false) => (
    <button
      key={n}
      className="action"
      disabled={disabled}
      onPointerDown={(e) => {
        if (e.button === 0) send({ button: n });
      }}
      onClick={(e) => {
        if (e.detail === 0) send({ button: n });
      }}
    >
      {label}
    </button>
  );
  const touch = (e: React.PointerEvent<HTMLCanvasElement>, start = false) => {
    if (g.controls === "view" || (!start && drag.current < 0)) return;
    const r = e.currentTarget.getBoundingClientRect(),
      u = clamp((e.clientX - r.left) / r.width, 0, 1),
      v = clamp((e.clientY - r.top) / r.height, 0, 1);
    if (start) {
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current =
        g.controls === "face"
          ? [0, 1, 2].sort(
              (i, j) =>
                Math.hypot(u - a.shape[2 * i], v - a.shape[2 * i + 1]) -
                Math.hypot(u - a.shape[2 * j], v - a.shape[2 * j + 1]),
            )[0]
          : 0;
    }
    send({ u, v, feature: drag.current, start });
  };
  let extra = null;
  if (g.id === "escape") {
    const members = f.actors.filter(
        (b) => s.players.find((q) => q.id === b.id)!.team === p.team,
      ),
      stage = f.stages[p.team];
    extra =
      members[stage % members.length].id === p.id ? (
        <>
          <p>Alinea el puente con la marca dorada.</p>
          {button("←", 0)}
          {button("→", 1)}
        </>
      ) : (
        <>
          <p>Espera a que el puente esté alineado.</p>
          {button("Pasar", 2, a.step > stage)}
        </>
      );
  }
  const surface = ["trace", "rub", "face", "view"].includes(g.controls);
  return (
    <>
      <div className="remotehead">
        <span>
          {p.name} · {cast[p.skin][0]}
        </span>
        <b>{a.s} pts</b>
      </div>
      <h2>{g.name}</h2>
      <details className="controlhelp">
        <summary>Cómo jugar</summary>
        <p>{g.help}</p>
      </details>
      {surface && (
        <canvas
          className={"touchsurface " + (g.controls === "view" ? "visor" : "")}
          ref={canvas}
          width="300"
          height="300"
          aria-label={g.name}
          onPointerDown={(e) => touch(e, true)}
          onPointerMove={(e) => touch(e)}
          onLostPointerCapture={() => (drag.current = -1)}
        />
      )}
      {g.id === "leap" && (
        <h2>
          {[0, 1, 2]
            .map((i) => (lane(f.seed, a.step + i) ? "→" : "←"))
            .join("　")}
        </h2>
      )}
      {g.controls === "pick" && (
        <p>
          {f.actors[f.turn].id === p.id
            ? "¡Tu turno!"
            : "Turno de " +
              s.players.find((q) => q.id === f.actors[f.turn].id)?.name}
        </p>
      )}
      <div className={"controls layout-" + g.controls}>
        {extra || (
          <>
            {["move", "action", "view"].includes(g.controls) && (
              <Pad send={send} />
            )}
            {["action", "view"].includes(g.controls) && button(g.action, 2)}
            {g.controls === "pair" &&
              [0, 1].map((i) =>
                button(g.id === "flags" ? signs[i] : i ? "→" : "←", i),
              )}
            {g.controls === "pick" &&
              Array.from({ length: 6 }, (_, i) =>
                button(
                  String(i + 1),
                  i,
                  f.used.includes(i) || f.actors[f.turn].id !== p.id,
                ),
              )}
          </>
        )}
      </div>
    </>
  );
}
