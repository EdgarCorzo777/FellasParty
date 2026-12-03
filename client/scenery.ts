import * as T from "three";

export function paintedFloor(id: string, base: string, trim: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 576;
  const c = canvas.getContext("2d")!;
  c.fillStyle = base;
  c.fillRect(0, 0, 1024, 576);
  const timber = [
    "curtain",
    "cases",
    "parade",
    "escape",
    "cut",
    "flags",
  ].includes(id);
  const sweets = ["ice", "feast", "shake", "soda"].includes(id);
  c.save();
  if (timber) {
    for (let row = 0; row < 12; row++) {
      c.fillStyle = row % 2 ? "#fff0c709" : "#40233a10";
      c.fillRect(0, row * 48, 1024, 48);
      c.strokeStyle = "#442e3d36";
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(0, row * 48);
      c.lineTo(1024, row * 48);
      c.stroke();
      for (let col = -1; col < 5; col++) {
        const x = col * 256 + (row % 2) * 128,
          y = row * 48;
        c.fillStyle = "#442e3d38";
        c.fillRect(x, y, 2, 48);
        for (const dy of [8, 39]) {
          c.beginPath();
          c.arc(x + 7, y + dy, 1.8, 0, Math.PI * 2);
          c.fill();
        }
        c.strokeStyle = "#ffe9af20";
        c.beginPath();
        c.moveTo(x + 35, y + 22);
        c.bezierCurveTo(x + 80, y + 12, x + 160, y + 28, x + 204, y + 15);
        c.stroke();
      }
    }
  } else if (sweets) {
    for (let row = 0; row < 12; row++)
      for (let col = 0; col < 21; col++) {
        const x = col * 52 + (row % 2) * 26,
          y = row * 50;
        c.save();
        c.translate(x, y);
        c.rotate((col + row) * 1.4);
        c.fillStyle = ["#fff4df40", "#984d7044", "#636ba43b"][(row + col) % 3];
        c.beginPath();
        c.roundRect(-6, -2, 12, 4, 2);
        c.fill();
        c.restore();
      }
  } else {
    c.strokeStyle = "#fff6da25";
    c.lineWidth = 2;
    for (let x = -580; x < 1100; x += 68) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + 576, 576);
      c.stroke();
    }
    for (let x = 0; x < 1700; x += 68) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x - 576, 576);
      c.stroke();
    }
  }
  c.restore();
  const glow = c.createRadialGradient(460, 228, 54, 520, 290, 630);
  glow.addColorStop(0, "#fff2ce1a");
  glow.addColorStop(0.67, "#472b4004");
  glow.addColorStop(1, "#381c395a");
  c.fillStyle = glow;
  c.fillRect(0, 0, 1024, 576);
  c.strokeStyle = "#fff0c28a";
  c.lineWidth = 4;
  if (id === "tops") {
    for (const r of [0.18, 0.43, 0.86, 0.97]) {
      c.beginPath();
      c.ellipse(512, 288, 508 * r, 284 * r, 0, 0, Math.PI * 2);
      c.stroke();
    }
  } else {
    c.strokeRect(12, 12, 1000, 552);
    c.strokeStyle = trim;
    c.lineWidth = 2;
    c.strokeRect(18, 18, 988, 540);
    for (const x of [32, 992])
      for (const y of [30, 546]) {
        c.save();
        c.translate(x, y);
        c.rotate(Math.PI / 4);
        c.fillStyle = "#ffe6ae";
        c.fillRect(-5, -5, 10, 10);
        c.restore();
      }
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  // A circular mesh gives the spinning platform its actual playable outline.
  const circular = id === "tops";
  const geometry = circular
    ? new T.CircleGeometry(1, 64)
    : new T.PlaneGeometry(1008, 568);
  const material = new T.MeshStandardMaterial({ map, roughness: 0.78 });
  const mesh = new T.Mesh(geometry, material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.7;
  if (circular) mesh.scale.set(460, 250, 1);
  mesh.receiveShadow = true;
  return {
    mesh,
    dispose() {
      geometry.dispose();
      material.dispose();
      map.dispose();
    },
  };
}
