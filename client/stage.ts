import * as T from "three";
import { draw } from "./draw";
import { attraction, inLanes, themes } from "./attractions";
import { character, studioLights } from "./models";
import { clamp, tint, type State } from "../shared/catalog";

export function mountStage(parent: HTMLDivElement, read: () => State | null) {
  const initial = read()!;
  let renderer: T.WebGLRenderer;
  try {
    renderer = new T.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
  } catch {
    const canvas = document.createElement("canvas");
    canvas.width = 1000;
    canvas.height = 560;
    parent.appendChild(canvas);
    const context = canvas.getContext("2d")!;
    let frame = 0;
    const paint = (time: number) => {
      const s = read();
      if (s) draw(context, s, time);
      frame = requestAnimationFrame(paint);
    };
    paint(0);
    return () => {
      cancelAnimationFrame(frame);
      canvas.remove();
    };
  }
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(29, 1000 / 560, 1, 4000);
  scene.background = new T.Color(themes[initial.game][1]).multiplyScalar(0.35);
  scene.fog = new T.FogExp2(scene.background, 0.00041);
  camera.position.set(0, 820, 1080);
  camera.lookAt(0, 20, -30);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const resize = () =>
    renderer.setSize(
      Math.max(1, parent.clientWidth),
      Math.max(1, parent.clientHeight),
      false,
    );
  parent.appendChild(renderer.domElement);
  const observer = new ResizeObserver(resize);
  observer.observe(parent);
  resize();
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const key = studioLights(scene);
  key.position.set(-410, 690, 360);
  key.castShadow = true;
  Object.assign(key.shadow.camera, {
    left: -680,
    right: 680,
    top: 540,
    bottom: -540,
    near: 1,
    far: 1750,
  });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.normalBias = 1.1;
  const arena = attraction(scene, initial);
  const actors = initial.field!.actors.map((a) => {
    const p = initial.players.find((p) => p.id === a.id)!;
    const mesh = character(p.skin);
    mesh.castShadow = true;
    scene.add(mesh);
    return { mesh, p, lastScore: a.s, gain: 0, scoredAt: -2000 };
  });
  let snapshot: State | null = null,
    lastElapsed = -1,
    arrival = 0;
  renderer.setAnimationLoop((time) => {
    const s = read();
    if (!s?.field) return;
    const f = s.field,
      fresh = s !== snapshot || lastElapsed !== f.elapsed;
    if (fresh) {
      snapshot = s;
      lastElapsed = f.elapsed;
      arrival = time;
      arena.update(s);
    }
    f.actors.forEach((a, i) => {
      const actor = actors[i],
        { mesh, p } = actor;
      if (a.s !== actor.lastScore) {
        actor.gain = a.s - actor.lastScore;
        actor.scoredAt = time;
        actor.lastScore = a.s;
      }
      const lead = clamp(time - arrival, 0, 35) / 1000;
      let x = clamp(a.x + a.vx * 285 * lead, 12, 988),
        y = clamp(a.y + a.vy * 285 * lead, 12, 548);
      if (inLanes(s.game)) {
        x = ((i + 0.5) * 1000) / f.actors.length;
        y = 411;
      }
      if (s.game === "escape") {
        const mates = s.players.filter((q) => q.team === p.team);
        x =
          500 +
          (mates.findIndex((q) => q.id === p.id) - (mates.length - 1) / 2) *
            146;
        y = 178 + p.team * 245;
      }
      mesh.visible = a.x >= 0;
      const moving = Math.hypot(a.vx, a.vy) > 0.1,
        beat = time / 105 + i;
      const scale = s.game === "stilts" && f.owner === i ? 43 : 32;
      const jump =
        a.jump > f.elapsed
          ? 27 * Math.sin(Math.PI * clamp((a.jump - f.elapsed) / 680, 0, 1))
          : 0;
      const base = s.game === "tops" ? 13 : 6;
      mesh.position.set(
        x - 500,
        base + jump + (moving ? Math.abs(Math.sin(beat)) * 3 : 0),
        y - 280,
      );
      mesh.rotation.set(
        0,
        moving ? Math.atan2(a.vx, a.vy) : -0.18,
        moving ? 0.075 * Math.cos(beat) : 0.024 * Math.sin(time / 540 + i),
      );
      const pulse = Math.max(0, 1 - (time - actor.scoredAt) / 360);
      mesh.scale.set(
        scale * (1 - pulse * 0.08),
        scale * (1 + pulse * 0.18),
        scale * (1 - pulse * 0.08),
      );
      if (fresh) {
        const shadow = arena.prop(
          "shadow" + i,
          "drum",
          "#494052",
          x,
          y,
          5,
          44,
          25,
          1.4,
        );
        shadow.visible = mesh.visible;
        if (s.game === "tops")
          arena.prop(
            "top" + i,
            "cone",
            tint[p.seat],
            x,
            y,
            8,
            60,
            60,
            15,
          ).rotation.z = Math.PI;
        if (s.game === "ice")
          for (let k = 0; k < Math.min(8, a.s); k++)
            arena.prop(
              "stack" + i + "/" + k,
              "orb",
              tint[k % 6],
              x + 19,
              y,
              45 + k * 7,
              14,
              14,
              14,
            );
        const tag = arena.text("name" + i, p.name, x, y + 22, 8, 18);
        tag.visible = mesh.visible;
        const showGain = actor.gain > 0 && time - actor.scoredAt < 660;
        if (actor.gain > 0) {
          const gain = arena.text(
            "gain" + i,
            "+" + actor.gain,
            x,
            y,
            scale * 2.7 + 8,
            18,
          );
          gain.visible = mesh.visible && showGain;
        }
      }
    });
    if (fresh) arena.flush();
    renderer.render(scene, camera);
  });
  return () => {
    observer.disconnect();
    renderer.setAnimationLoop(null);
    arena.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
  };
}
