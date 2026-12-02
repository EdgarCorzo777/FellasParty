import { cast } from "../shared/catalog";
type C = CanvasRenderingContext2D;
const ink = "#272237",
  pale = "#fff1c9";
function poly(c: C, pts: number[], color: string) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  c.closePath();
  c.fill();
  c.stroke();
}
function oval(
  c: C,
  x: number,
  y: number,
  rx: number,
  ry: number,
  color: string,
  rot = 0,
) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  c.fill();
  c.stroke();
}
function line(c: C, x: number, y: number, a: number, b: number) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(a, b);
  c.stroke();
}
function box(
  c: C,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  r = 6,
) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = color;
  c.fill();
  c.stroke();
}
export function sprite(
  c: C,
  i: number,
  x: number,
  y: number,
  size: number,
  t = 0,
  win = false,
) {
  const body = cast[i][2],
    beat = Math.sin(t * (2 + i * 0.16)),
    bob = beat * (win ? 5 : 1.5);
  c.save();
  c.translate(x, y + (bob * size) / 92);
  c.scale(size / 92, size / 92);
  c.lineWidth = 2.7;
  c.lineJoin = "round";
  c.lineCap = "round";
  c.strokeStyle = ink;
  if (i === 4) c.scale(1 + beat * 0.07, 1 - beat * 0.06);
  if (i === 1) c.scale(1 + beat * 0.09, 1);
  if (i === 9) c.scale(1 + Math.max(0, beat) * 0.08, 1);
  c.rotate(win ? Math.sin(t * 5 + i) * 0.13 : Math.sin(t * 1.7 + i) * 0.024);
  oval(c, -14, 30, 10, 5, ink);
  oval(c, 14, 30, 10, 5, ink);
  switch (i) {
    case 0:
      oval(c, -13, 1, 19, 28, "#ad4d42", -0.2);
      oval(c, 13, 1, 19, 28, body, 0.2);
      box(c, -23, -26, 46, 26, body, 11);
      line(c, -12, -26, -20, -39);
      line(c, 12, -26, 20, -39);
      box(c, 22, 7, 8, 27, "#81a3ae", 2);
      poly(
        c,
        [19, 8, 17, -3, 23, 1, 28, -2, 30, -9, 34, -1, 30, 10],
        "#a9bfc6",
      );
      break;
    case 1:
      poly(
        c,
        [0, -12, -36, -31, -33, 12, -9, 25, 0, 15, 13, 25, 35, 9, 38, -32],
        body,
      );
      oval(c, -24, -7, 7, 11, "#ecd48f");
      oval(c, 25, -7, 7, 11, "#ecd48f");
      oval(c, 0, 5, 13, 23, "#8e75ab");
      oval(c, 0, -13, 18, 15, pale);
      line(c, -5, -25, -15, -39);
      line(c, 5, -25, 15, -39);
      break;
    case 2:
      oval(c, 0, 6, 28, 25, body);
      oval(c, 2, -12, 20, 18, body);
      poly(c, [-4, -3, 4, -10, 16, -4, 4, 0], "#f5bc4d");
      box(c, -17, -35, 36, 13, pale);
      oval(c, -11, -38, 10, 9, pale);
      oval(c, 2, -40, 12, 10, pale);
      oval(c, 14, -37, 8, 8, pale);
      oval(c, -16, 12, 16, 9, "#d07c95", 0.5);
      break;
    case 3:
      oval(c, 0, 0, 28, 28, body);
      oval(c, 0, 0, 22, 22, pale);
      oval(c, -19, -27, 12, 7, body, -0.5);
      oval(c, 19, -27, 12, 7, body, 0.5);
      line(c, 0, 0, 1, -10);
      line(c, 0, 0, 10, 6);
      break;
    case 4:
      c.save();
      c.strokeStyle = ink;
      c.lineWidth = 19;
      c.beginPath();
      c.moveTo(-28, 22);
      c.bezierCurveTo(46, 40, -13, 8, 3, -14);
      c.stroke();
      c.strokeStyle = body;
      c.lineWidth = 13;
      c.stroke();
      c.restore();
      oval(c, 4, -14, 20, 13, body, -0.2);
      poly(c, [-9, 0, 12, -1, 24, 11, 8, 10, 1, 16], "#f48969");
      break;
    case 5:
      oval(c, 0, 7, 26, 24, "#518360");
      oval(c, 0, 12, 21, 17, "#e7bc74");
      line(c, -16, 4, -10, 21);
      line(c, 15, 3, 9, 22);
      oval(c, 0, -16, 19, 16, body);
      line(c, -18, 6, -33, -13);
      line(c, 19, 8, 32, -9);
      break;
    case 6:
      box(c, -17, -19, 34, 48, body, 8);
      oval(c, 0, -20, 17, 6, pale);
      line(c, 0, -21, 1, -30);
      poly(c, [1, -28, -6, -36, 4, -50, 10, -34], "#ff9c55");
      oval(c, -10, -12, 4, 10, "#fff0cd");
      break;
    case 7:
      box(c, -16, 4, 32, 27, body);
      box(c, -25, -26, 50, 34, body);
      box(c, -20, -20, 40, 16, "#e7d8ad", 3);
      line(c, 0, -26, 2, -35);
      oval(c, 3, -38, 4, 4, "#ee8d73");
      box(c, -8, 14, 19, 5, ink, 1);
      poly(c, [0, 18, 12, 18, 16, 33, 5, 31], "#f6c982");
      break;
    case 8:
      poly(
        c,
        [
          -32, 18, -38, 2, -28, 1, -34, -13, -22, -12, -22, -30, -12, -23, -4,
          -39, 5, -24, 16, -34, 17, -18, 32, -22, 29, -8, 38, -5, 29, 17,
        ],
        body,
      );
      oval(c, 0, 5, 23, 22, "#e7b69c");
      poly(c, [-7, 6, 0, 2, 6, 6, 0, 10], ink);
      box(c, -30, -16, 10, 17, "#e2bd72", 2);
      break;
    case 9:
      oval(c, 0, 9, 29, 21, body);
      oval(c, -15, -14, 12, 13, body);
      oval(c, 15, -14, 12, 13, body);
      oval(c, 0, 0, 27, 15, body);
      oval(c, 0, 14, 20, 11, "#e1dc9b");
      poly(c, [-19, 16, -3, 24, -9, 30, -23, 24], "#9b5763");
      break;
  }
  const ey = i === 9 ? -15 : i === 6 ? -5 : i === 8 ? -3 : i === 3 ? -6 : -14,
    ex = i === 9 ? 15 : i === 4 ? 7 : 9;
  oval(c, -ex, ey, 2, 3, ink);
  oval(c, ex, ey, 2, 3, ink);
  if (win) {
    switch (i) {
      case 0:
        c.save();
        c.translate(26, 8);
        c.rotate(beat * 0.45);
        box(c, -3, -20, 6, 24, "#c9d5d0", 2);
        oval(c, 0, -22, 6, 4, "#c9d5d0");
        c.restore();
        break;
      case 1:
        line(c, 28, 7, 38, -17);
        oval(c, 38, -23, 5, 7, "#ffe497");
        break;
      case 2:
        oval(c, 24, 9 + beat * 2, 13, 7, "#e7a650", -0.3);
        line(c, 19, 5, 21, 9);
        line(c, 25, 4, 27, 8);
        break;
      case 3:
        line(c, -34, -28, -38, -34 - beat * 3);
        line(c, 33, -28, 38, -35 + beat * 3);
        break;
      case 4:
        oval(c, -3, 19, 14, 7, body, beat * 0.4);
        oval(c, -3, 19, 5, 2, ink);
        break;
      case 5:
        line(c, -20, 9, -34, -11 + beat * 10);
        line(c, 20, 9, 34, -11 - beat * 10);
        break;
      case 6:
        oval(c, 3, -38, 2, 3 + Math.max(0, beat) * 5, "#fff6ba");
        break;
      case 7:
        poly(
          c,
          [
            5,
            20,
            14,
            20,
            25,
            25 + beat * 5,
            35,
            18 + beat * 9,
            35,
            26 + beat * 9,
            23,
            33 + beat * 5,
            7,
            27,
          ],
          "#f4cd8c",
        );
        break;
      case 8:
        box(c, -15, 32, 42 + beat * 8, 5, "#dd645c", 2);
        oval(c, 28 + beat * 8, 30, 5, 7, "#dd645c");
        break;
      case 9:
        oval(c, 0, 16, 15 + beat * 2, 9 + beat * 3, "#ded68c");
        break;
    }
  }
  c.restore();
}
export function carnival(c: C, w: number, h: number, t: number) {
  c.save();
  c.scale(w / 1000, h / 560);
  const sky = c.createLinearGradient(0, 0, 0, 560);
  sky.addColorStop(0, "#292842");
  sky.addColorStop(0.65, "#675167");
  sky.addColorStop(1, "#d78b70");
  c.fillStyle = sky;
  c.fillRect(0, 0, 1000, 560);
  c.strokeStyle = "#9c7881";
  c.lineWidth = 3;
  for (let i = 0; i < 66; i++) {
    c.fillStyle = i % 3 ? "#e3ba8d" : "#fff3c7";
    c.fillRect((i * 163) % 1000, (i * i * 17) % 345, (i % 3) + 1, 2);
  }
  c.strokeStyle = "#c59a88";
  c.lineWidth = 5;
  c.beginPath();
  c.arc(730, 237, 135, 0, Math.PI * 2);
  c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6 + t * 0.045,
      x = 730 + 135 * Math.cos(a),
      y = 237 + 135 * Math.sin(a);
    line(c, 730, 237, x, y);
    box(c, x - 13, y, 26, 15, i % 2 ? "#d98468" : "#69a5a4", 4);
  }
  poly(
    c,
    [722, 235, 660, 451, 680, 451, 733, 255, 778, 451, 799, 451, 738, 234],
    "#857383",
  );
  for (let j = 0; j < 3; j++) {
    const x = [115, 426, 915][j],
      y = [290, 349, 302][j];
    c.strokeStyle = "#35283b";
    c.lineWidth = 3;
    box(c, x - 118, y + 60, 236, 125, "#c87e73");
    for (let i = 0; i < 6; i++)
      poly(
        c,
        [x, y - 40, x - 132 + i * 44, y + 66, x - 88 + i * 44, y + 66],
        i % 2 ? "#e5af89" : "#b66565",
      );
    line(c, x, y - 40, x, y - 70);
    poly(c, [x, y - 70, x + 39, y - 60, x, y - 52], "#e9c371");
  }
  c.strokeStyle = "#36283c";
  c.lineWidth = 6;
  c.beginPath();
  c.moveTo(0, 10);
  c.quadraticCurveTo(480, 225, 1000, 8);
  c.stroke();
  for (let i = 0; i < 24; i++) {
    let u = i / 23;
    oval(c, u * 1000, 12 + 420 * u * (1 - u), 4, 6, "#ffdc90");
  }
  c.fillStyle = "#423747";
  c.fillRect(0, 448, 1000, 112);
  c.fillStyle = "#56434d";
  for (let k = 0; k < 12; k++) c.fillRect(0, 454 + k * 11, 1000, 2);
  c.restore();
}
