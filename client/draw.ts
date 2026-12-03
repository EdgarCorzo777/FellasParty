import {
  bridgeTarget,
  lane,
  outline,
  panelCount,
  signs,
  tint,
  type State,
} from "../shared/catalog";
import { period, walls, refugeRadius, iceValue } from "../shared/arena";
import { sprite } from "./art";
type C = CanvasRenderingContext2D;
function rect(
  c: C,
  x: number,
  y: number,
  w: number,
  h: number,
  col: string,
  r = 8,
) {
  c.fillStyle = col;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}
function label(
  c: C,
  x: number,
  y: number,
  s: string,
  size = 24,
  col = "#fff0cf",
) {
  c.fillStyle = col;
  c.font = "bold " + size + "px system-ui";
  c.textAlign = "center";
  c.fillText(s, x, y);
}
function disc(c: C, x: number, y: number, r: number, col: string) {
  c.fillStyle = col;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}
export function draw(c: C, s: State, now: number) {
  const f = s.field;
  if (!f) return;
  const id = s.game,
    t = f.elapsed,
    b = (t % period(id)) / period(id),
    A = f.actors;
  const wood = ["escape", "curtain", "stilts", "cases", "parade"].includes(id);
  const studio = [
    "cover",
    "face",
    "soda",
    "leap",
    "flags",
    "shake",
    "cut",
    "ice",
  ].includes(id);
  const bg = c.createLinearGradient(0, 0, 0, 560);
  bg.addColorStop(0, wood ? "#5f4246" : studio ? "#3f304c" : "#293b4b");
  bg.addColorStop(1, wood ? "#976a58" : studio ? "#77576a" : "#456868");
  c.fillStyle = bg;
  c.fillRect(0, 0, 1000, 560);
  if (wood) {
    for (let i = 0; i < 10; i++) {
      rect(c, 0, i * 60, 1000, 3, "#49383b80", 1);
      for (let j = 0; j < 4; j++)
        rect(c, j * 330 + (i % 2) * 95, i * 60, 3, 60, "#49383b80", 1);
    }
  }
  if (studio) {
    for (let i = 0; i < 5; i++) {
      c.fillStyle = "#f7db9a0c";
      c.beginPath();
      c.moveTo(i * 250, -5);
      c.lineTo(i * 250 - 140, 560);
      c.lineTo(i * 250 + 175, 560);
      c.fill();
    }
    for (let i = 0; i < 20; i++) disc(c, 25 + i * 50, 14, 4, "#e3c382");
  }
  const target = (r: number, icon: string) => {
    disc(c, f.tx, f.ty, r, "#e3be7266");
    c.strokeStyle = "#f4ce82";
    c.lineWidth = 4;
    c.beginPath();
    c.arc(f.tx, f.ty, r, 0, Math.PI * 2);
    c.stroke();
    label(c, f.tx, f.ty + 10, icon, 40);
  };
  if (["curtain", "cases", "ice", "cover"].includes(id)) {
    target(
      id === "curtain"
        ? refugeRadius(f.beat)
        : id === "cases"
          ? 140
          : id === "ice"
            ? 80
            : 69,
      {
        curtain: "↓",
        cases: "!",
        ice: iceValue(f.beat) === 3 ? "★" : "▼",
        cover: "◎",
      }[id]!,
    );
    rect(c, 0, 0, 1000 * b, 8, "#ffd389");
    if (id === "cases") {
      for (const bag of f.cases ?? []) {
        rect(c, bag.x - 45, bag.y - 27, 90, 55, "#815642");
        rect(c, bag.x - 25, bag.y - 27, 8, 55, "#deb584");
        rect(c, bag.x + 20, bag.y - 27, 8, 55, "#deb584");
      }
      rect(c, f.tx - 28, f.ty - 100 * (1 - b) - 24, 56, 40, "#df9971");
    }
    if (id === "curtain") {
      for (let i = 0; i < 20; i++)
        rect(
          c,
          i * 50,
          -45,
          51,
          65 + 26 * b,
          b > 0.8 ? "#bc655c" : "#975960",
          14,
        );
    }
  }
  if (id === "tiles" || id === "bulbs") {
    const cols = id === "tiles" ? 3 : 4,
      rows = id === "tiles" ? 2 : 3;
    for (let i = 0; i < cols * rows; i++) {
      const x = ((i % cols) * 1000) / cols,
        y = (Math.floor(i / cols) * 560) / rows,
        n = panelCount(i, t);
      rect(
        c,
        x + 4,
        y + 4,
        1000 / cols - 8,
        560 / rows - 8,
        id === "tiles"
          ? tint[i]
          : ["#352f3a", "#b55c59", "#aa8560", "#6d9290", "#809c87"][n],
      );
      label(
        c,
        x + 500 / cols,
        y + 280 / rows + 18,
        id === "tiles" ? signs[i] : String(n),
        55,
        "#332e3c",
      );
    }
    if (id === "tiles") {
      rect(c, 405, 3, 190, 40, "#302a35");
      label(c, 500, 32, "BUSCA  " + signs[f.sign], 25);
    }
  }
  if (id === "feast" || id === "stamp") {
    f.tiles.forEach((v, i) =>
      rect(
        c,
        ((i % 12) * 1000) / 12 + 2,
        Math.floor(i / 12) * 70 + 2,
        79,
        66,
        v < 0
          ? id === "feast"
            ? "#d69d67"
            : "#e1c7ab"
          : v === 0
            ? "#52898f"
            : "#b1666c",
        5,
      ),
    );
  }
  if (id === "tops") {
    c.fillStyle = "#c8906c";
    c.beginPath();
    c.ellipse(500, 280, 460, 250, 0, 0, 2 * Math.PI);
    c.fill();
    c.strokeStyle = "#f4d397";
    c.lineWidth = 6;
    c.stroke();
  }
  if (id === "parade") {
    const y = b * 680 - 60;
    for (let x = -30; x < 1060; x += 48)
      if (Math.abs(x - f.tx) > 112)
        rect(c, x - 22, y - 23, 45, 48, "#dc9d74", 12);
  }
  if (id === "camera") {
    for (const [x, y, w, h] of walls) rect(c, x, y, w, h, "#b78c77");
    label(c, 500, 38, "MAPA DE FLASHES", 20);
  }
  if (id === "stilts" && f.owner < 0) target(40, "♛");
  if (id === "escape") {
    [0, 1].forEach((team) => {
      const y = 105 + team * 250,
        k = f.stages[team];
      label(
        c,
        500,
        y - 44,
        (team ? "Coral" : "Menta") + " · tramo " + (k + 1),
        25,
      );
      rect(c, 140, y, 720, 25, "#192f35");
      rect(c, 140 + bridgeTarget(k) * 720 - 60, y - 10, 120, 45, "#e0b56e");
      rect(
        c,
        140 + f.bridges[team] * 720 - 10,
        y - 19,
        20,
        62,
        team ? "#dd8e84" : "#82c8bc",
      );
      const mates = s.players.filter((p) => p.team === team);
      mates.forEach((p, i) => {
        const x = 350 + i * 150,
          a = A.find((a) => a.id === p.id)!;
        sprite(c, p.skin, x, y + 77, 56, now / 1000);
        label(c, x, y + 113, p.name, 16);
        label(
          c,
          x,
          y + 133,
          i === k % mates.length ? "Puente" : a.step > k ? "Cruzó" : "Cruce",
          14,
          "#f2c96f",
        );
      });
    });
    return;
  }
  if (id === "flags" || id === "soda") {
    if (id === "flags") {
      label(c, 500, 148, b * period(id) < 850 ? "ESPERA…" : "¡AHORA!", 30);
      label(c, 500, 260, b * period(id) < 850 ? "· · ·" : signs[f.sign], 98);
    } else {
      label(
        c,
        500,
        98,
        t - f.blast < 900
          ? "¡DESTAPADO!"
          : "Turno de " + s.players.find((p) => p.id === A[f.turn].id)?.name,
        34,
      );
      for (let i = 0; i < 6; i++) {
        disc(
          c,
          140 + i * 144,
          220,
          44,
          f.used.includes(i) ? "#48565b" : tint[i],
        );
        label(c, 140 + i * 144, 234, String(i + 1), 38, "#352d3a");
      }
    }
  }
  const laneGames = ["flags", "soda", "shake", "leap", "wash", "face", "cut"];
  for (const [i, a] of A.entries()) {
    const p = s.players.find((p) => p.id === a.id)!,
      lx = ((i + 0.5) * 1000) / A.length;
    let x = a.x,
      y = a.y;
    if (laneGames.includes(id)) {
      x = lx;
      y = 390;
      if (id === "leap") {
        label(
          c,
          x,
          148,
          Array.from({ length: 3 }, (_, k) =>
            lane(f.seed, a.step + k) ? "→" : "←",
          ).join(" "),
          24,
        );
        label(c, x, 195, "↑ " + a.step, 32);
      }
      if (id === "shake") {
        const h = Math.min(230, 10 + a.s * 2);
        rect(c, x - 12, 340 - h, 24, h, tint[p.seat]);
        label(c, x, 85, String(a.s), 26);
      }
      if (id === "cut" || id === "wash" || id === "face") {
        rect(c, x - 65, 150, 130, 130, "#f5dab2");
        if (id === "cut")
          outline.forEach(([u, v], k) =>
            disc(
              c,
              x - 65 + u * 130,
              150 + v * 130,
              3,
              a.marks.includes(k) ? "#da7056" : "#5f555c",
            ),
          );
        if (id === "wash")
          for (let k = 0; k < 48; k++) {
            if (!a.marks.includes(k))
              disc(
                c,
                x - 58 + (k % 8) * 16,
                160 + Math.floor(k / 8) * 21,
                8,
                "#906e58",
              );
          }
        if (id === "face")
          for (let k = 0; k < 3; k++) {
            disc(
              c,
              x - 65 + a.shape[k * 2] * 130,
              150 + a.shape[k * 2 + 1] * 130,
              k === 2 ? 10 : 6,
              "#482f43",
            );
          }
      }
    }
    if (x < 0) continue;
    disc(c, x, y + 16, 18, "#17272c80");
    if (id === "tops") {
      disc(c, x, y + 7, 29, tint[p.seat]);
      disc(c, x, y + 4, 22, "#755872");
    }
    if (id === "ice") {
      for (let k = 0; k < Math.min(9, a.s); k++)
        disc(c, x + 21, y - 20 - k * 6, 8, tint[k % 6]);
    }
    sprite(
      c,
      p.skin,
      x,
      y - (a.jump > t ? 24 : 0),
      f.owner === i && id === "stilts" ? 84 : 54,
      now / 1000,
      t - a.flash < 420,
    );
    const name = p.name;
    const w = Math.max(50, name.length * 9 + 18);
    rect(c, x - w / 2, y + 24, w, 24, "#282333e8", 7);
    label(c, x, y + 42, name, 15, tint[p.seat]);
  }
  if (id === "cover" && f.photo && t - f.photo.time < 1400) {
    rect(c, 760, 20, 215, 170, "#f6e6c4", 3);
    rect(c, 769, 29, 197, 125, "#89707d", 1);
    for (const snap of f.photo.players) {
      const p = s.players.find((p) => p.id === snap.id)!;
      sprite(c, p.skin, 865 + snap.x * 0.45, 92 + snap.y * 0.38, 40, 0, true);
    }
    label(c, 867, 177, "Foto de portada", 16, "#443546");
  }
}
