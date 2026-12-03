import { test, expect, chromium } from "@playwright/test";
import { createServer } from "vite";
import { writeFile } from "node:fs/promises";

test("Las veinte atracciones dibujan una ronda con seis modelos en WebGL", async () => {
  test.setTimeout(150000);
  const vite = await createServer({
    server: { host: "127.0.0.1", port: 0 },
    logLevel: "error",
  });
  await vite.listen();
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_BIN || undefined,
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1100, height: 650 },
    });
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    await page.route("**/scene-check", (route) =>
      route.fulfill({
        contentType: "text/html",
        body: "<!doctype html><html><body></body></html>",
      }),
    );
    await page.goto(new URL("scene-check", vite.resolvedUrls!.local[0]).href);
    // Use Vite's module loader so this exercises the same mount and disposal path as a tournament.
    const scenes = await page.evaluate(async () => {
      const load = (path: string) => import(path);
      const { mountStage } = await load("/client/stage.ts"),
        { games } = await load("/shared/catalog.ts");
      const { beginRound } = await load("/server/match.ts");
      const surface = document.createElement("div");
      surface.style.cssText = "width:1000px;height:560px";
      document.body.replaceChildren(surface);
      const names: string[] = [];
      const gallery = document.createElement("canvas");
      gallery.width = 1100;
      gallery.height = 5 * 179;
      const ctx = gallery.getContext("2d")!;
      for (const g of games) {
        const players = Array.from({ length: 6 }, (_, seat) => ({
          id: String(seat),
          name: "Artista " + seat,
          skin: (names.length + seat) % 16,
          seat,
          ready: true,
          online: true,
          points: 0,
          gain: 0,
          team: seat % 2,
        }));
        const state = {
          round: 0,
          total: 8,
          game: "",
          players,
          field: null,
          phase: "lobby",
          tie: false,
          champions: [],
          finalists: [],
          ends: 0,
          code: "demo",
        };
        beginRound(state, g.id, 0, []);
        const close = mountStage(surface, () => state);
        try {
          await new Promise<void>((done) =>
            requestAnimationFrame(() => requestAnimationFrame(() => done())),
          );
          const canvas = surface.querySelector("canvas")!;
          if (!canvas.getContext("webgl2") || canvas.width === 0)
            throw Error(g.id + " sin WebGL");
          const x = (names.length % 4) * 275,
            y = Math.floor(names.length / 4) * 179;
          await new Promise<void>((done) =>
            requestAnimationFrame(() => {
              ctx.drawImage(canvas, x, y, 275, 154);
              ctx.fillStyle = "#332b40";
              ctx.fillRect(x, y + 154, 275, 25);
              ctx.font = "bold 14px system-ui";
              ctx.fillStyle = "#fff0cb";
              ctx.fillText(g.name, x + 8, y + 172);
              done();
            }),
          );
          names.push(g.id);
        } finally {
          close();
        }
      }
      return { names, image: gallery.toDataURL("image/png").split(",")[1] };
    });
    const gallery = test.info().outputPath("arenas.png");
    await writeFile(gallery, Buffer.from(scenes.image, "base64"));
    await test
      .info()
      .attach("arenas", { path: gallery, contentType: "image/png" });
    expect(new Set(scenes.names).size).toBe(20);
    expect(errors).toEqual([]);
  } finally {
    await browser.close();
    await vite.close();
  }
});
