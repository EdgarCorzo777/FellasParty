import * as T from "three";
import { paintedFloor } from "./scenery";
import {
  bridgeTarget,
  lane,
  outline,
  panelCount,
  signs,
  tint,
  type State,
} from "../shared/catalog";
import {
  period,
  walls,
  refugeRadius,
  iceValue,
  bridgeWindow,
} from "../shared/arena";
export const themes: Record<string, [string, string]> = {
  curtain: ["#bf5464", "#654453"],
  flags: ["#567baa", "#283e63"],
  escape: ["#83957b", "#40575d"],
  tiles: ["#846aba", "#433756"],
  soda: ["#47aaa9", "#385166"],
  cover: ["#c07fa9", "#62465e"],
  feast: ["#e0ab69", "#9f5960"],
  tops: ["#6fbab6", "#376b80"],
  bulbs: ["#70629c", "#31354c"],
  face: ["#daac81", "#776482"],
  camera: ["#568985", "#344659"],
  shake: ["#ec8d6a", "#98566a"],
  parade: ["#deac73", "#805467"],
  wash: ["#72baca", "#47657a"],
  ice: ["#ce98bf", "#7986a1"],
  leap: ["#7c97c3", "#455b80"],
  stamp: ["#c6af97", "#6c7485"],
  cut: ["#ca9271", "#805e69"],
  stilts: ["#8cb77b", "#496958"],
  cases: ["#ac8874", "#63546c"],
};
export const inLanes = (id: string) =>
  ["flags", "soda", "shake", "leap", "wash", "face", "cut"].includes(id);
type Primitive = "box" | "orb" | "cone" | "drum" | "ring";
export function attraction(scene: T.Scene, initial: State) {
  const id = initial.game,
    [floor, trim] = themes[id];
  const geometry = {
    box: new T.BoxGeometry(1, 1, 1),
    orb: new T.SphereGeometry(0.5, 16, 12),
    cone: new T.ConeGeometry(0.5, 1, 20),
    drum: new T.CylinderGeometry(0.5, 0.5, 1, 32),
    ring: new T.TorusGeometry(0.47, 0.03, 8, 48),
  };
  const materials = new Map<string, T.MeshStandardMaterial>();
  const textures = new Map<string, T.SpriteMaterial>();
  const nodes = new Map<string, T.Mesh>();
  const batches = new Map<T.BufferGeometry, T.InstancedMesh>();
  const batchMaterial = new T.MeshStandardMaterial({ roughness: 0.64 });
  function flush() {
    batches.forEach((batch) => {
      batch.count = 0;
    });
    nodes.forEach((mesh) => {
      if (!mesh.visible) return;
      let batch = batches.get(mesh.geometry);
      if (!batch) {
        batch = new T.InstancedMesh(mesh.geometry, batchMaterial, 512);
        batch.frustumCulled = false;
        batch.receiveShadow = true;
        batch.castShadow = true;
        batch.count = 0;
        batches.set(mesh.geometry, batch);
        scene.add(batch);
      }
      mesh.updateMatrix();
      batch.setMatrixAt(batch.count, mesh.matrix);
      batch.setColorAt(
        batch.count,
        (mesh.material as T.MeshStandardMaterial).color,
      );
      batch.count++;
    });
    batches.forEach((batch) => {
      batch.instanceMatrix.needsUpdate = true;
      if (batch.instanceColor) batch.instanceColor.needsUpdate = true;
    });
  }
  const captions = new Map<string, T.Sprite>();
  function material(color: string) {
    let m = materials.get(color);
    if (!m) {
      m = new T.MeshStandardMaterial({ color, roughness: 0.68 });
      materials.set(color, m);
    }
    return m;
  }
  // Positions follow the simulation's x/y floor coordinates. Height is measured above the floor.
  function prop(
    key: string,
    shape: Primitive,
    color: string,
    x: number,
    y: number,
    h: number,
    w: number,
    d: number,
    height: number,
  ) {
    let mesh = nodes.get(key);
    if (!mesh) {
      mesh = new T.Mesh(geometry[shape], material(color));
      nodes.set(key, mesh);
    }
    mesh.material = material(color);
    mesh.position.set(x - 500, h, y - 280);
    mesh.scale.set(w, height, d);
    return mesh;
  }
  function text(
    key: string,
    words: string,
    x: number,
    y: number,
    h: number,
    size: number,
  ) {
    let m = textures.get(words);
    if (!m) {
      const canvas = document.createElement("canvas"),
        c = canvas.getContext("2d")!;
      c.font = "bold 36px system-ui";
      canvas.width = Math.ceil(c.measureText(words).width) + 32;
      canvas.height = 56;
      c.fillStyle = "#292337";
      c.beginPath();
      c.roundRect(1, 1, canvas.width - 2, 54, 15);
      c.fill();
      c.font = "bold 36px system-ui";
      c.textAlign = "center";
      c.fillStyle = "#fff2ce";
      c.fillText(words, canvas.width / 2, 40);
      const map = new T.CanvasTexture(canvas);
      map.colorSpace = T.SRGBColorSpace;
      m = new T.SpriteMaterial({ map, depthTest: false });
      textures.set(words, m);
    }
    let label = captions.get(key);
    if (!label) {
      label = new T.Sprite(m);
      scene.add(label);
      captions.set(key, label);
    }
    label.material = m;
    label.position.set(x - 500, h, y - 280);
    label.scale.set(
      (size * (m.map!.image as HTMLCanvasElement).width) / 56,
      size,
      1,
    );
    label.visible = true;
    label.renderOrder = 3;
    return label;
  }
  const gold = "#ffce79",
    cream = "#ffebcb",
    coral = "#ef8175",
    teal = "#72c8bc";
  const disc = id === "tops";
  const surface = paintedFloor(id, floor, trim);
  scene.add(surface.mesh);
  prop(
    "plinth",
    disc ? "drum" : "box",
    trim,
    500,
    280,
    -25,
    disc ? 928 : 1028,
    disc ? 508 : 588,
    44,
  );
  prop(
    "gilt",
    disc ? "drum" : "box",
    gold,
    500,
    280,
    -9,
    disc ? 924 : 1020,
    disc ? 504 : 580,
    7,
  );
  prop(
    "floor",
    disc ? "drum" : "box",
    floor,
    500,
    280,
    -4,
    disc ? 920 : 1012,
    disc ? 500 : 572,
    9,
  );
  for (let i = 0; i < 23; i++) {
    prop(
      "bulb" + i,
      "orb",
      i % 2 ? gold : cream,
      8 + i * 45,
      disc
        ? 280 +
            250 * Math.sqrt(Math.max(0, 1 - ((8 + i * 45 - 500) / 460) ** 2))
        : 570,
      -16,
      9,
      9,
      9,
    );
  }
  // Striped tents, a lit observation wheel and footlights frame the fairground.
  for (let i = 0; i < 7; i++) {
    const x = -180 + i * 223,
      y = -125 - (i % 2) * 52,
      col = i % 2 ? trim : floor;
    prop("tent" + i, "drum", col, x, y, 14, 138, 110, 72);
    prop("canopy" + i, "cone", i % 2 ? coral : teal, x, y, 80, 175, 138, 76);
    prop("finial" + i, "orb", gold, x, y, 120, 11, 11, 11);
  }
  const wheel = prop("wheel", "ring", gold, 810, -240, 121, 200, 15, 200);
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5;
    prop(
      "cab" + i,
      "orb",
      tint[i % 6],
      810 + 94 * Math.cos(a),
      -238,
      121 + 94 * Math.sin(a),
      24,
      22,
      20,
    );
    const spoke = prop(
      "spoke" + i,
      "box",
      cream,
      810 + 45 * Math.cos(a),
      -241,
      121 + 45 * Math.sin(a),
      94,
      4,
      4,
    );
    spoke.rotation.z = a;
  }
  wheel.rotation.y = 0.04;
  // Side wings give each booth its own silhouette without obscuring the playing field.
  for (const side of [-1, 1]) {
    const x = 500 + side * 536;
    if (["curtain", "flags", "cover", "face", "cut"].includes(id)) {
      prop("post" + side, "drum", trim, x, 62, 60, 22, 22, 120);
      for (let j = 0; j < 4; j++)
        prop(
          "ruffle" + side + j,
          "orb",
          j % 2 ? coral : trim,
          x,
          22 + j * 20,
          79,
          46,
          30,
          120,
        );
      prop("crown" + side, "orb", gold, x, 60, 144, 30, 30, 30);
    } else if (["soda", "shake", "feast", "ice", "wash"].includes(id)) {
      prop("bottle" + side + "wing", "drum", teal, x, 65, 43, 56, 56, 75);
      prop("neck" + side, "drum", teal, x, 65, 96, 25, 25, 41);
      prop("cap" + side, "drum", gold, x, 65, 118, 29, 29, 8);
      prop("band" + side, "drum", cream, x, 65, 48, 57, 57, 23);
    } else if (["escape", "cases", "camera", "parade"].includes(id)) {
      for (let j = 0; j < 3; j++)
        prop(
          "crate" + side + j,
          "box",
          j % 2 ? trim : floor,
          x,
          45 + (j % 2) * 43,
          19 + Math.floor(j / 2) * 41,
          54,
          41,
          39,
        );
      prop("lantern" + side, "orb", gold, x, 44, 96, 30, 30, 38);
    } else {
      prop("pole" + side, "cone", gold, x, 44, 76, 13, 13, 148);
      for (let j = 0; j < 4; j++)
        prop(
          "ribbon" + side + j,
          "cone",
          tint[(j + 2) % 6],
          x,
          44,
          24 + j * 28,
          65 - j * 8,
          55 - j * 7,
          44,
        );
    }
  }
  for (let i = 0; i < 33; i++) {
    const x = i * 34 - 44,
      h = 108 - Math.sin((i * Math.PI) / 32) * 46;
    prop("wire" + i, "box", trim, x, -18, h, 35, 2, 2);
    prop(
      "festoon" + i,
      "orb",
      i % 3 === 0 ? coral : i % 3 === 1 ? gold : cream,
      x,
      -18,
      h - 5,
      7,
      7,
      10,
    );
  }
  if (id === "camera")
    walls.forEach(([x, y, w, d], i) =>
      prop("wall" + i, "box", trim, x + w / 2, y + d / 2, 18, w, d, 36),
    );
  function update(s: State) {
    const f = s.field!,
      t = f.elapsed,
      b = (t % period(id)) / period(id);
    if (["curtain", "cases", "ice", "cover", "stilts"].includes(id)) {
      const radius = {
        curtain: refugeRadius(f.beat),
        cases: 140,
        ice: 115,
        cover: 69,
        stilts: 50,
      }[id]!;
      const hoop = prop(
        "target",
        "ring",
        gold,
        f.tx,
        f.ty,
        3,
        radius * 2,
        radius * 2,
        radius * 2,
      );
      hoop.rotation.x = -Math.PI / 2;
      hoop.visible = id !== "stilts" || f.owner < 0;
      if (id === "ice") {
        prop(
          "scoop",
          "orb",
          iceValue(f.beat) === 3 ? gold : tint[f.beat % 6],
          f.tx,
          f.ty,
          13 + 130 * (1 - b),
          34,
          34,
          32,
        );
      } else if (id === "cases") {
        prop("drop", "box", coral, f.tx, f.ty, 20 + 145 * (1 - b), 66, 42, 42);
        (f.cases ?? []).forEach((v, i) => {
          prop("bag" + i, "box", "#966653", v.x, v.y, 16, 78, 46, 32);
          prop("strap" + i, "box", gold, v.x - 16, v.y, 16, 9, 47, 34);
        });
      } else if (id === "curtain") {
        for (let i = 0; i < 14; i++)
          prop(
            "valance" + i,
            "orb",
            i % 2 ? "#c85867" : "#e4837f",
            35 + i * 72,
            -6,
            69 - b * 47,
            90,
            32,
            75,
          );
      } else if (id === "cover") {
        prop("lens", "drum", trim, f.tx, f.ty, 5, 39, 39, 8);
        if (f.photo && t - f.photo.time < 1000)
          text("flash", "¡Foto!", f.tx, f.ty, 80, 29);
        else if (captions.has("flash")) captions.get("flash")!.visible = false;
      } else {
        for (const side of [-1, 1])
          prop(
            "stilt" + side,
            "box",
            gold,
            f.tx + side * 12,
            f.ty,
            27,
            8,
            9,
            51,
          ).visible = f.owner < 0;
      }
    }
    if (id === "tiles" || id === "bulbs" || id === "feast" || id === "stamp") {
      const cols = id === "tiles" ? 3 : id === "bulbs" ? 4 : 12,
        rows = id === "tiles" ? 2 : id === "bulbs" ? 3 : 8;
      for (let i = 0; i < cols * rows; i++) {
        const x = (((i % cols) + 0.5) * 1000) / cols,
          y = ((Math.floor(i / cols) + 0.5) * 560) / rows;
        const count = panelCount(i, t),
          owner = f.tiles[i];
        const color =
          id === "tiles"
            ? tint[i]
            : id === "bulbs"
              ? ["#303346", coral, gold, teal, "#91bb8d"][count]
              : owner < 0
                ? floor
                : owner
                  ? coral
                  : teal;
        prop(
          "tile" + i,
          "box",
          color,
          x,
          y,
          1,
          1000 / cols - 5,
          560 / rows - 5,
          7,
        );
        if (id === "tiles" || id === "bulbs")
          text(
            "sign" + i,
            id === "tiles" ? signs[i] : String(count),
            x,
            y,
            10,
            29,
          );
        if (id === "feast")
          prop(
            "berry" + i,
            "orb",
            i % 3 ? cream : coral,
            x,
            y,
            9,
            16,
            16,
            12,
          ).visible = owner < 0;
      }
      if (id === "tiles")
        text("goal", "Busca " + signs[f.sign], 500, -7, 45, 36);
    }
    if (id === "cover" && f.photo) {
      const visible = t - f.photo.time < 1200;
      prop("frame", "box", cream, 835, 32, 41, 219, 12, 94).visible = visible;
      prop("print", "box", trim, 835, 40, 44, 202, 3, 75).visible = visible;
      s.players.forEach((p) => {
        const snap = f.photo!.players.find((a) => a.id === p.id);
        const fig = prop(
          "print" + p.id,
          "orb",
          tint[p.seat],
          835 + (snap?.x ?? 0) * 0.49,
          43,
          46 - (snap?.y ?? 0) * 0.23,
          18,
          5,
          21,
        );
        fig.visible = visible && !!snap;
      });
    }
    if (id === "flags") {
      const ready = b * period(id) > 850;
      prop("mast", "drum", gold, 500, 133, 56, 9, 9, 112);
      const flag = prop(
        "flag",
        "box",
        ready ? tint[f.sign] : trim,
        553,
        133,
        92,
        100,
        6,
        58,
      );
      flag.rotation.y = 0.14 * Math.sin(t / 140);
      text("signal", ready ? signs[f.sign] : "Espera", 550, 144, 94, 34);
    }
    if (id === "parade")
      for (let i = 0; i < 23; i++) {
        const x = -28 + i * 48,
          y = b * 680 - 60,
          show = Math.abs(x - f.tx) > 112;
        prop("float" + i, "orb", tint[i % 6], x, y, 20, 46, 45, 44).visible =
          show;
        prop("beak" + i, "cone", gold, x, y + 21, 18, 16, 14, 16).visible =
          show;
      }
    if (id === "soda") {
      for (let i = 0; i < 6; i++) {
        const x = 135 + i * 146,
          h = f.used.includes(i) ? 9 : 26;
        prop("pipe" + i, "drum", trim, x, 200, 9, 77, 77, 18);
        prop(
          "valve" + i,
          "drum",
          f.used.includes(i) ? trim : tint[i],
          x,
          200,
          h / 2,
          66,
          66,
          h,
        );
        text("v" + i, String(i + 1), x, 200, h + 10, 25);
      }
      text(
        "turn",
        t - f.blast < 800
          ? "¡Estalló!"
          : "Turno de " +
              s.players.find((p) => p.id === f.actors[f.turn].id)!.name,
        500,
        55,
        56,
        29,
      );
    }
    if (id === "escape")
      for (let team = 0; team < 2; team++) {
        const y = 98 + team * 245,
          k = f.stages[team];
        prop("rail" + team, "box", trim, 500, y, 4, 744, 42, 8);
        prop(
          "landing" + team,
          "box",
          gold,
          140 + 720 * bridgeTarget(k),
          y,
          7,
          1440 * bridgeWindow(k),
          53,
          10,
        );
        prop(
          "lift" + team,
          "box",
          team ? coral : teal,
          140 + 720 * f.bridges[team],
          y,
          16,
          28,
          63,
          24,
        );
        text(
          "tramo" + team,
          (team ? "Coral" : "Menta") + " · " + (k + 1),
          500,
          y - 38,
          29,
          22,
        );
      }
    f.actors.forEach((a, i) => {
      const x = ((i + 0.5) * 1000) / f.actors.length;
      if (id === "leap") {
        for (let k = 0; k < 3; k++)
          prop(
            "step" + i + "/" + k,
            "drum",
            tint[(a.step + k) % 6],
            x + (lane(f.seed, a.step + k) ? 26 : -26),
            250 - k * 65,
            12 + k * 14,
            72,
            53,
            12,
          );
        text(
          "arrow" + i,
          [0, 1, 2]
            .map((k) => (lane(f.seed, a.step + k) ? "→" : "←"))
            .join(" "),
          x,
          180,
          92,
          28,
        );
      }
      if (id === "shake") {
        const h = 12 + Math.min(185, a.s * 2);
        prop("bottle" + i, "drum", tint[i], x, 200, 22, 52, 52, 42);
        prop("jet" + i, "cone", cream, x, 200, 43 + h / 2, 23, 23, h);
      }
      if (["cut", "face", "wash"].includes(id)) {
        prop(
          "bench" + i,
          id === "face" ? "orb" : "box",
          id === "wash" ? teal : cream,
          x,
          200,
          16,
          135,
          140,
          id === "face" ? 39 : 29,
        );
        if (id === "wash")
          for (const side of [-1, 1]) {
            for (const end of [-1, 1])
              prop(
                "wheel" + i + "/" + side + "/" + end,
                "orb",
                trim,
                x + side * 61,
                200 + end * 45,
                12,
                22,
                24,
                23,
              );
            prop(
              "lamp" + i + "/" + side,
              "orb",
              gold,
              x + side * 39,
              271,
              19,
              15,
              10,
              14,
            );
          }
        if (id === "face") {
          for (let n = 0; n < 3; n++)
            prop(
              "feature" + i + "/" + n,
              "orb",
              trim,
              x + (a.shape[n * 2] - 0.5) * 125,
              140 + a.shape[n * 2 + 1] * 125,
              36,
              n === 2 ? 20 : 12,
              14,
              12,
            );
        } else {
          const count = id === "cut" ? outline.length : 48;
          for (let k = 0; k < count; k++) {
            const [u, v] =
              id === "cut"
                ? outline[k]
                : [((k % 8) + 0.5) / 8, (Math.floor(k / 8) + 0.5) / 6];
            prop(
              "dot" + i + "/" + k,
              "orb",
              id === "cut" ? (a.marks.includes(k) ? coral : trim) : "#875f54",
              x + (u - 0.5) * 125,
              137 + v * 125,
              31,
              id === "cut" ? 6 : 13,
              12,
              7,
            ).visible = id === "cut" || !a.marks.includes(k);
          }
        }
      }
    });
  }
  return {
    update,
    text,
    prop,
    flush,
    dispose() {
      batches.forEach((batch) => batch.dispose());
      batchMaterial.dispose();
      surface.dispose();
      Object.values(geometry).forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((m) => {
        m.map?.dispose();
        m.dispose();
      });
    },
  };
}
