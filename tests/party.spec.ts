import { test, expect, chromium } from "@playwright/test";
test("Seis mandos, sala llena, reconexión y primera ronda en pantalla", async () => {
  test.setTimeout(120000);
  const browser = await chromium.launch(
    process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : {},
  );
  const base = process.env.TEST_URL || "http://127.0.0.1:3000",
    errors: string[] = [];
  try {
    const host = await browser.newPage({
      viewport: { width: 1366, height: 850 },
    });
    host.on("pageerror", (e) => errors.push(e.message));
    await host.goto(base);
    await host.getByRole("button", { name: "Crear sala" }).click();
    const qr = host.getByAltText("Código QR de la sala");
    await expect(qr).toBeVisible();
    const code = await host.locator(".qr strong").innerText();
    const controllers = await Promise.all(
      Array.from({ length: 6 }, async (_, i) => {
        const page = await browser.newPage({
          viewport: { width: 390, height: 844 },
          isMobile: true,
          hasTouch: true,
        });
        page.on("pageerror", (e) => errors.push(e.message));
        await page.goto(base + "/join?sala=" + code);
        await page.getByLabel("Tu apodo").fill("Fella " + i);
        await page.getByRole("button", { name: "Entrar" }).click();
        await expect(page.locator(".latency")).toHaveText(/\d+ ms/);
        if (await page.evaluate(() => document.fullscreenEnabled))
          await expect
            .poll(() =>
              page.evaluate(() => Boolean(document.fullscreenElement)),
            )
            .toBe(true);
        await page.getByRole("button", { name: "Estoy listo" }).click();
        return page;
      }),
    );
    const extra = await browser.newPage();
    await extra.goto(base + "/join?sala=" + code);
    await extra.getByLabel("Tu apodo").fill("Extra");
    await extra.getByRole("button", { name: "Entrar" }).click();
    await expect(extra.getByRole("alert")).toContainText("llena");
    await controllers[0].reload();
    await expect(
      controllers[0].getByText("Fella 0", { exact: true }),
    ).toBeVisible();
    await controllers[0].getByRole("button", { name: "Estoy listo" }).click();
    await host.getByRole("button", { name: "Empezar partida" }).click();
    await expect(host.locator(".demo")).toBeVisible();
    await host.reload();
    await expect(host.locator(".stage canvas")).toBeVisible({ timeout: 18000 });
    await expect(controllers[0].locator(".remotehead")).toContainText(
      "Fella 0",
    );
    await expect(
      host.getByRole("heading", { name: "Resultado de la ronda" }),
    ).toBeVisible({ timeout: 55000 });
    await expect(host.locator(".rank li")).toHaveCount(6);
    expect(errors).toEqual([]);
  } finally {
    await browser.close();
  }
});
