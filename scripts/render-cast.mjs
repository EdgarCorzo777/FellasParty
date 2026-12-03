import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import { createServer } from "vite";

// Bake the in-game models once so phones can show the full picker without a GPU context.
const vite = await createServer({
  server: { host: "127.0.0.1", port: 0 },
  logLevel: "error",
});
await vite.listen();
let browser;
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROME_BIN || undefined,
    args: ["--enable-unsafe-swiftshader"],
  });
  const page = await browser.newPage();
  await page.goto(vite.resolvedUrls.local[0]);
  const images = await page.evaluate(async () => {
    const { character, studioLights } = await import("/client/models.ts");
    const { cast } = await import("/shared/catalog.ts");
    const T = await import("/node_modules/three/build/three.module.js");
    const renderer = new T.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    renderer.setSize(320, 320);
    const scene = new T.Scene();
    studioLights(scene);
    const camera = new T.OrthographicCamera(-1.62, 1.62, 1.62, -1.62, 0.1, 20);
    camera.position.set(2.2, 2.6, 7);
    camera.lookAt(0, 1.31, 0);
    return cast.map((_, i) => {
      const model = character(i);
      scene.add(model);
      renderer.render(scene, camera);
      const data = renderer.domElement
        .toDataURL("image/webp", 0.94)
        .split(",")[1];
      scene.remove(model);
      return data;
    });
  });
  await mkdir("public/cast", { recursive: true });
  for (const [i, data] of images.entries())
    await writeFile("public/cast/" + i + ".webp", Buffer.from(data, "base64"));
  console.log(images.length + " portraits rendered.");
} finally {
  await browser?.close();
  await vite.close();
}
