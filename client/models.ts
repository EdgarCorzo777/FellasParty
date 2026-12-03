import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { cast } from "../shared/catalog";

// Each toy shares one baked, vertex-coloured mesh across the roster and the arena.
const shapes = {
  ball: new T.SphereGeometry(1, 20, 14),
  block: new T.BoxGeometry(2, 2, 2),
  cone: new T.ConeGeometry(1, 2, 16),
  drum: new T.CylinderGeometry(1, 1, 2, 24),
  ring: new T.TorusGeometry(0.78, 0.22, 10, 24),
};
export const toyMaterial = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.56,
});
const characters = new Map<number, T.BufferGeometry>();
export function character(skin: number) {
  const baked = characters.get(skin);
  if (baked) return new T.Mesh(baked, toyMaterial);
  const pieces: T.BufferGeometry[] = [];
  const pigment = cast[skin][2],
    ink = "#352941",
    cream = "#fff0cb",
    gold = "#ffc965";
  function part(
    shape: keyof typeof shapes,
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    tilt = 0,
    pitch = 0,
  ) {
    const geometry = shapes[shape].clone();
    const transform = new T.Object3D();
    transform.position.set(x, y, z);
    transform.rotation.set(pitch, 0, tilt);
    transform.scale.set(w, h, d);
    transform.updateMatrix();
    geometry.applyMatrix4(transform.matrix);
    const rgb = new T.Color(color);
    const colors = new Float32Array(geometry.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3) {
      colors[i] = rgb.r;
      colors[i + 1] = rgb.g;
      colors[i + 2] = rgb.b;
    }
    geometry.setAttribute("color", new T.BufferAttribute(colors, 3));
    pieces.push(geometry);
  }
  const ball = part.bind(null, "ball");
  const block = part.bind(null, "block");
  const cone = part.bind(null, "cone");
  for (const side of [-1, 1]) {
    ball(ink, side * 0.31, 0.16, 0.14, 0.29, 0.16, 0.36);
    ball(pigment, side * 0.58, 0.81, 0.03, 0.17, 0.33, 0.19, side * 0.28);
  }
  ball(pigment, 0, 0.72, 0, 0.57, 0.64, 0.45);
  ball(cream, 0, 0.65, 0.37, 0.35, 0.35, 0.13);
  const head =
    skin === 7 ? "block" : skin === 3 || skin === 6 ? "drum" : "ball";
  part(head, pigment, 0, 1.48, 0, 0.63, 0.55, 0.48);
  for (const side of [-1, 1]) {
    ball(cream, side * 0.235, 1.55, 0.427, 0.17, 0.205, 0.11);
    ball(ink, side * 0.22, 1.55, 0.527, 0.09, 0.129, 0.045);
    ball("#ffffff", side * 0.22 - 0.027, 1.6, 0.566, 0.032, 0.035, 0.018);
    ball("#ed977e", side * 0.424, 1.31, 0.344, 0.102, 0.055, 0.048);
  }
  ball(ink, 0, 1.29, 0.445, 0.093, 0.047, 0.035);
  switch (skin) {
    case 0:
      ball("#ab4b44", 0, 0.88, -0.31, 0.62, 0.77, 0.36);
      for (const s of [-1, 1])
        cone(ink, s * 0.24, 2.07, 0, 0.13, 0.34, 0.13, -s * 0.4);
      break;
    case 1:
      for (const s of [-1, 1]) {
        ball("#e7cafc", s * 0.65, 1.05, -0.28, 0.37, 0.69, 0.12, -s * 0.55);
        ball("#a163bc", s * 0.84, 1.2, -0.17, 0.14, 0.23, 0.06, -s * 0.55);
        ball(gold, s * 0.27, 2.09, 0, 0.085, 0.27, 0.085, -s * 0.4);
      }
      break;
    case 2:
    case 14:
      cone(gold, 0, 1.37, 0.54, 0.19, 0.21, 0.16, 0, Math.PI / 2);
      if (skin === 2)
        for (const x of [-0.28, 0, 0.28])
          ball(cream, x, 2.08, 0, 0.27, 0.23, 0.28);
      else {
        block(ink, 0, 1.98, 0, 0.56, 0.055, 0.42);
        part("drum", ink, 0, 2.16, 0, 0.34, 0.19, 0.32);
      }
      break;
    case 3:
      for (const s of [-1, 1])
        ball(gold, s * 0.46, 2, 0, 0.26, 0.18, 0.26, -s * 0.45);
      block(ink, -0.08, 1.81, 0.46, 0.029, 0.12, 0.025, 0.7);
      break;
    case 4:
      for (let i = 0; i < 5; i++)
        ball(
          pigment,
          0.35 + i * 0.12,
          0.35 + i * i * 0.035,
          -0.26 - i * 0.13,
          0.27 - i * 0.025,
          0.25 - i * 0.025,
          0.23,
        );
      for (const s of [-1, 1])
        cone("#3989a3", s * 0.62, 1.57, -0.08, 0.2, 0.28, 0.18, -s * 0.8);
      break;
    case 5:
      ball("#477c60", 0, 0.9, -0.34, 0.67, 0.71, 0.37);
      part("drum", "#d38a53", 0, 0.57, 0.57, 0.39, 0.22, 0.32);
      part("drum", cream, 0, 0.8, 0.57, 0.41, 0.06, 0.34);
      break;
    case 6:
      ball("#fff1bb", 0.32, 1.65, 0.28, 0.115, 0.26, 0.12);
      block(ink, 0, 2.08, 0, 0.035, 0.11, 0.035);
      ball("#ff863e", 0, 2.35, 0, 0.18, 0.32, 0.15, -0.2);
      ball(gold, 0, 2.27, 0.1, 0.1, 0.18, 0.08);
      break;
    case 7:
      block(ink, 0, 2.13, 0, 0.044, 0.17, 0.044);
      ball(gold, 0, 2.33, 0, 0.13, 0.13, 0.13);
      for (const s of [-1, 1])
        block("#bbcdda", s * 0.67, 1.52, 0, 0.085, 0.17, 0.18);
      break;
    case 8:
    case 15:
      for (let i = 0; i < 12; i++) {
        const angle = (i * Math.PI) / 6;
        part(
          skin === 8 ? "cone" : "ball",
          skin === 8 ? "#905774" : "#bd7548",
          Math.sin(angle) * 0.58,
          1.51 + Math.cos(angle) * 0.53,
          -0.08,
          0.22,
          0.34,
          0.2,
          -angle,
        );
      }
      break;
    case 9:
      for (const s of [-1, 1])
        ball(pigment, s * 0.39, 1.88, 0.04, 0.25, 0.27, 0.23);
      ball("#e8d783", 0, 1.15, 0.31, 0.46, 0.22, 0.28);
      break;
    case 10:
      for (const s of [-1, 1]) {
        cone(cream, s * 0.39, 2.07, -0.08, 0.15, 0.32, 0.12, -s * 0.4);
        cone("#c35d65", s * 0.62, 0.99, -0.36, 0.39, 0.5, 0.11, -s * 0.8);
      }
      ball(pigment, 0, 1.31, 0.51, 0.36, 0.18, 0.22);
      break;
    case 11:
      part("ring", "#d88175", 0.16, 0.96, -0.37, 0.88, 0.88, 0.73);
      for (const s of [-1, 1]) {
        ball(pigment, s * 0.27, 2.07, 0, 0.08, 0.31, 0.08);
        ball(gold, s * 0.27, 2.35, 0, 0.13, 0.13, 0.13);
      }
      break;
    case 12:
      for (const s of [-1, 1]) {
        ball(pigment, s * 0.28, 2.18, 0, 0.18, 0.53, 0.15, -s * 0.16);
        ball("#edb0c1", s * 0.28, 2.22, 0.12, 0.09, 0.37, 0.055, -s * 0.16);
      }
      break;
    case 13:
      for (const s of [-1, 1]) {
        ball(pigment, s * 0.81, 1.04, 0, 0.27, 0.25, 0.2);
        cone(pigment, s * 0.92, 1.33, 0, 0.135, 0.23, 0.13, -s * 0.29);
        cone(gold, s * 0.7, 1.3, 0, 0.09, 0.15, 0.1, s * 0.3);
      }
      break;
  }
  const merged = mergeGeometries(pieces)!;
  pieces.forEach((g) => g.dispose());
  characters.set(skin, merged);
  return new T.Mesh(merged, toyMaterial);
}
export function studioLights(scene: T.Scene) {
  scene.add(new T.HemisphereLight(0xffeddb, 0x9d809b, 1.85));
  const key = new T.DirectionalLight(0xffe7bd, 2.4);
  key.position.set(-4, 8, 6);
  scene.add(key);
  const rim = new T.DirectionalLight(0xa4deff, 1.5);
  rim.position.set(4, 3, -5);
  scene.add(rim);
  return key;
}
