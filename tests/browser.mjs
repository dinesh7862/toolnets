import { chromium } from "playwright";
import { PDFDocument } from "pdf-lib";
import { tools } from "../lib/registry.ts";
import fs from "node:fs/promises";
import assert from "node:assert/strict";
import sharp from "sharp";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const base = process.env.TEST_URL || "http://localhost:3000";
const page = await browser.newPage({
  viewport: { width: 360, height: 800 },
  permissions: ["clipboard-write", "clipboard-read"],
});
page.setDefaultTimeout(5000);
let errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text() + m.location().url);
});
const doc = await PDFDocument.create();
doc.addPage().drawText("Example");
const pdf = {
  name: "sample.pdf",
  mimeType: "application/pdf",
  buffer: Buffer.from(await doc.save()),
};
const image = {
  name: "sample.jpg",
  mimeType: "image/jpeg",
  buffer: await sharp({
    create: { width: 640, height: 600, channels: 3, background: "red" },
  })
    .composite([
      {
        input: {
          create: { width: 200, height: 200, channels: 3, background: "blue" },
        },
      },
    ])
    .jpeg()
    .toBuffer(),
};
const scan = await PDFDocument.create();
const noise = await sharp({
  create: {
    width: 1400,
    height: 1600,
    channels: 3,
    noise: { type: "gaussian", mean: 215, sigma: 22 },
  },
})
  .png()
  .toBuffer();
const raster = await scan.embedPng(noise);
scan.addPage([700, 800]).drawImage(raster, { width: 700, height: 800 });
const scanned = { ...pdf, buffer: Buffer.from(await scan.save()) };
const cases = [
  [[80], /640 × 600/, [image]],
  [[], /2 pages/, [pdf, pdf]],
  [["https://example.org"], /example/],
  [["Hello world"], /2 words/],
  [[40], /640/, [image]],
  [['{"a":2}'], /"a": 2/],
  [[1200, 0, 12], /100.00/],
  [[], /1 pages/, [image]],
  [[65], /1 pages/, [scanned]],
  [[], /413 × 531/, [image]],
  [["101", "Me", "Client", "USD", "Art | 2 | 80"], /160.00/],
  [[18], /^.{18}$/],
  [["Demo"], /320 × 180/, [image]],
  [["Hello you", 120], /1 sec/],
  [["Test scroll", 70], /Test scroll/],
  [["A lake"], /A lake/],
  [["Ada", "Email", "Analyst", "BSc", "SQL"], /EDUCATION/],
  [[100, 18], /118.00/],
  [["2000-04-01", "2024-04-01"], /24 years/],
  [[1], /3.2808/],
  [["hello"], /aGVsbG8=/],
  [["Hello, World"], /hello-world/],
  [["cat cat #Dog"], /#cat #dog/],
  [["1\n00:00:01,000 --> 00:00:03,000\nHello"], /WEBVTT/],
  [[], /#[a-f0-9]{6}/, [image]],
];
async function fits() {
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    "overflow",
  );
}
try {
  await page.goto(base);
  await page.getByText("Essential only").click();
  await fits();
  await page.locator("input").fill("emi");
  await page.getByText("EMI calculator", { exact: true }).waitFor();
  await page.locator("article button").first().click();
  await page.goto(base + "/favorites/");
  await page.locator("article").first().waitFor();
  await page.setViewportSize({ width: 1400, height: 940 });
  await page.goto(base);
  await page.screenshot({ path: "/tmp/home.png" });
  await page.setViewportSize({ width: 360, height: 800 });
  for (const t of tools) {
    try {
      const [args, re, files] = cases[t.id];
      await page.goto(base + "/tools/" + t.slug + "/");
      await page.waitForLoadState("load");
      await page.waitForTimeout(180);
      if (files) await page.locator("input[type=file]").setInputFiles(files);
      for (const [i, x] of args.entries())
        await page.locator("[name=value]").nth(i).fill(String(x));
      await page.locator(".primary").click();
      await page
        .locator("section[aria-label=Result]")
        .waitFor({ timeout: 10000 });
      const text = await page
        .locator(t.id === 14 ? "section .pb-64" : "pre")
        .innerText();
      assert.match(text, re);
      await fits();
      if (t.id === 14) {
        await page.getByText("Play", { exact: true }).click();
        await page.waitForTimeout(250);
        assert(
          await page
            .locator(".overflow-auto")
            .evaluate((el) => el.scrollTop > 0),
        );
      }
      await page.locator("section .actions button").first().click();
      await page.getByText("Copied", { exact: true }).waitFor();
      const pending = page.waitForEvent("download");
      await page.locator("[download]").click();
      const dl = await pending,
        bytes = await fs.readFile(await dl.path()),
        ext = dl.suggestedFilename().split(".").pop();
      if (t.id === 8) assert(bytes.length < scanned.buffer.length);
      if (ext === "pdf")
        assert.equal(
          (await PDFDocument.load(bytes)).getPageCount(),
          t.id === 1 ? 2 : 1,
        );
      else if (["jpg", "png"].includes(ext)) {
        const meta = await sharp(bytes).metadata();
        assert.equal(meta.width, { 2: 512, 9: 413, 12: 320 }[t.id] || 640);
        if (t.id === 4) {
          const pixels = await sharp(bytes).raw().toBuffer();
          assert.equal(pixels[3], 0);
          assert.equal(pixels[(640 * 300 + 320) * 4 + 3], 255);
        }
      } else assert.match(bytes.toString(), re);
      await page.locator("button[type=reset]").click();
      assert.equal(await page.locator("[download]").count(), 0);
      console.log("PASS", t.name, bytes.length, ext);
    } catch (e) {
      errors.push(
        t.name +
          ": " +
          e.message +
          " " +
          (await page
            .locator("[role=status]")
            .first()
            .textContent()
            .catch(() => "")),
      );
    }
  }
} finally {
  await browser.close();
  console.log("Errors", errors);
  if (errors.length) process.exitCode = 1;
}
