import React, { useEffect, useRef } from "react";
import {
  bridgeTarget,
  lane,
  outline,
  type Input,
  type State,
} from "../shared/catalog";
import { input, tick } from "../shared/engine";

export function Preview({ initial }: { initial: State }) {
  const surface = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const demo = structuredClone(initial),
      f = demo.field!;
    let step = 0;
    function animate() {
      step++;
      f.actors.forEach((a, i) => {
        const p = demo.players.find((p) => p.id === a.id)!;
        let x = f.tx,
          y = f.ty,
          b = i % 2;
        const g = demo.game;
        if (g === "tiles") {
          x = (((f.sign % 3) + 0.5) * 1000) / 3;
          y = (Math.floor(f.sign / 3) + 0.5) * 280;
        }
        if (g === "parade") y = 380;
        if (g === "cases") {
          x = a.x < f.tx ? 100 : 900;
          y = 280;
        }
        if (["tops", "feast", "stamp", "bulbs", "camera"].includes(g)) {
          x = 500 + 395 * Math.cos(step / 17 + i);
          y = 280 + 220 * Math.sin(step / 22 + i);
        }
        const len = Math.max(20, Math.hypot(x - a.x, y - a.y));
        const data: Input = { x: (x - a.x) / len, y: (y - a.y) / len };
        if (g === "flags") b = f.sign;
        if (["cover", "feast", "stamp", "bulbs", "cases", "camera"].includes(g))
          b = 2;
        if (g === "leap") b = lane(f.seed, a.step);
        if (g === "shake") b = step % 2;
        if (g === "escape") {
          const team = f.actors.filter(
            (other) =>
              demo.players.find((q) => q.id === other.id)!.team === p.team,
          );
          b =
            team[f.stages[p.team] % team.length] === a
              ? f.bridges[p.team] < bridgeTarget(f.stages[p.team])
                ? 1
                : 0
              : 2;
        }
        if (g === "soda")
          b = [0, 1, 2, 3, 4, 5].find((k) => !f.used.includes(k)) ?? 0;
        if (g === "flags" ? f.elapsed % 2200 > 850 : step % 3 === 0)
          data.button = b;
        const feature = step % 3,
          point = outline[step % outline.length];
        if (g === "cut" || g === "wash" || g === "face")
          Object.assign(data, {
            u:
              g === "face"
                ? (a.goal ?? f.target)[feature * 2]
                : g === "wash"
                  ? ((step % 8) + 0.5) / 8
                  : point[0],
            v:
              g === "face"
                ? (a.goal ?? f.target)[feature * 2 + 1]
                : g === "wash"
                  ? ((Math.floor(step / 8) % 6) + 0.5) / 6
                  : point[1],
            feature,
          });
        input(demo, a.id, data, 3);
      });
      tick(demo, 100);
    }
    animate();
    let active = true,
      close: (() => void) | undefined;
    import("./stage").then(({ mountStage }) => {
      if (active && surface.current)
        close = mountStage(surface.current, () => demo);
    });
    const timer = matchMedia("(prefers-reduced-motion: reduce)").matches
      ? undefined
      : setInterval(animate, 100);
    return () => {
      active = false;
      clearInterval(timer);
      close?.();
    };
  }, [initial.game, initial.round]);
  return (
    <div
      ref={surface}
      className="preview"
      aria-label="Demostración del minijuego"
    />
  );
}
