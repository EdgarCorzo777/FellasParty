type C = CanvasRenderingContext2D;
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
const portraits = new Map<number, HTMLImageElement>();
export function sprite(
  c: C,
  skin: number,
  x: number,
  y: number,
  size: number,
  t = 0,
  win = false,
) {
  let picture = portraits.get(skin);
  if (!picture) {
    picture = new Image();
    picture.src = "/cast/" + skin + ".webp";
    portraits.set(skin, picture);
  }
  if (picture.complete && picture.naturalWidth)
    c.drawImage(
      picture,
      x - size / 2,
      y - size / 2 + Math.sin(t * 4) * (win ? 3 : 1),
      size,
      size,
    );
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
