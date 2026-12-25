export type Result = { text: string; blob?: Blob; ext?: string };
export const files: Record<number, string> = {
  0: "image/png,image/jpeg,image/webp",
  1: "application/pdf",
  4: "image/png,image/jpeg,image/webp",
  7: "image/jpeg",
  8: "application/pdf",
  9: "image/png,image/jpeg,image/webp",
  12: "image/png,image/jpeg,image/webp",
  24: "image/png,image/jpeg,image/webp",
  25: "image/png,image/jpeg,image/webp",
  26: "image/jpeg",
  27: "image/png",
  28: "image/webp",
  29: "image/png,image/jpeg",
  30: "image/png,image/jpeg,image/webp",
  31: "image/png,image/jpeg,image/webp",
  32: "image/png,image/jpeg,image/webp",
  33: "image/png,image/jpeg,image/webp",
  34: "image/png,image/jpeg,image/webp",
  35: "image/png,image/jpeg,image/webp",
  36: "image/png,image/jpeg,image/webp",
  37: "image/png,image/jpeg,image/webp",
  38: "image/png,image/jpeg,image/webp",
  39: "image/png,image/jpeg,image/webp",
  40: "image/png,image/jpeg,image/webp",
  41: "image/png,image/jpeg,image/webp",
  42: "image/png,image/jpeg,image/webp",
  43: "image/png,image/jpeg,image/webp",
  44: "image/png,image/jpeg,image/webp",
};
const scales: Record<string, number> = {
  m: 1,
  km: 1000,
  cm: 0.01,
  mm: 0.001,
  in: 0.0254,
  ft: 0.3048,
  yd: 0.9144,
  mi: 1609.344,
};
const units = Object.keys(scales).join("/");
export const fields: Record<number, string[]> = {
  0: ["#JPEG quality (1–100):80"],
  2: ["Link or text"],
  3: ["*Text"],
  4: ["#Colour tolerance (0–442):30"],
  5: ["*JSON"],
  6: ["#Loan amount", "#Annual interest (%)", "#Months"],
  8: ["#JPEG quality (1–100):65"],
  10: [
    "Invoice number",
    "From",
    "Bill to",
    "Currency:USD",
    "*Items (description | quantity | price)",
  ],
  11: ["#Length (8–256):20"],
  12: ["Video title"],
  13: ["*Script", "#Words per minute:130"],
  14: ["*Script", "#Pixels per second:40"],
  15: [
    "Subject",
    "Style:Editorial photography",
    "Lighting:Soft daylight",
    "Composition:Wide shot",
  ],
  16: ["Full name", "Contact details", "*Experience", "*Education", "*Skills"],
  17: ["#Amount", "#GST rate (%):18", "Mode:Add tax/Inclusive"],
  18: ["@Birth date", "@As of"],
  19: ["#Distance", "From:" + units, "To:ft/" + units.replace("ft/", "")],
  20: ["*Text", "Mode:Encode/Decode"],
  21: ["Title"],
  22: ["*Tags"],
  23: ["*SRT or WebVTT cues"],
  25: ["#Width (px):800", "#Height (px, 0 = auto):0"],
  27: ["#JPEG quality (1–100):85"],
  29: ["#WebP quality (1–100):80"],
  30: ["Angle (degrees):90/180/270"],
  31: ["Direction:Horizontal/Vertical"],
  35: ["#Brightness (-100 to 100):20"],
  36: ["#Contrast (-100 to 100):25"],
  37: ["#Saturation (% 0–200):130"],
  38: ["#Block size (2–64 px):12"],
  39: ["#Corner radius (px):40"],
  40: ["#Border width (px):20", "Border colour:#6341e9"],
  42: ["#Avatar size (px):512"],
  43: ["Watermark text:© Toolnest", "#Opacity (10–100%):60", "Position:Bottom right/Centre/Top left"],
  44: ["#Intensity (0–100%):50"],
  45: ["*Text", "Mode:UPPERCASE/lowercase/Title Case/Sentence case/camelCase/snake_case/kebab-case"],
  46: ["*Lines", "Case sensitive:No/Yes"],
  47: ["*Lines", "Order:A-Z/Z-A/Shortest/Longest"],
  48: ["*Text", "Find", "Replace with", "Case sensitive:Yes/No"],
  49: ["*Text"],
  50: ["*Text"],
  51: ["*Text", "#Words per minute:200"],
  52: ["*Text"],
  53: ["*Text"],
  54: ["*Lines"],
  55: ["*Lines", "#Start at:1"],
  56: ["*Lines", "Separator:Space/Comma/Semicolon"],
  57: ["*Text"],
  58: ["*Text"],
  59: ["*Text"],
  60: ["*Text"],
  61: ["*Text"],
  62: ["*Text"],
  63: ["*Text"],
  64: ["*Text"],
};
function check(ok: unknown, msg: string) {
  if (!ok) throw Error(msg);
}
function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c.getContext("2d", { willReadFrequently: true })!;
}
const exportImage = (ctx: CanvasRenderingContext2D, png = false, q = 0.92) =>
  new Promise<Blob>((resolve, reject) =>
    ctx.canvas.toBlob(
      (b) =>
        b
          ? resolve(b)
          : reject(Error("Image export failed. Try a smaller file.")),
      png ? "image/png" : "image/jpeg",
      q,
    ),
  );
export async function run(
  id: number,
  values: string[],
  fs: File[],
): Promise<Result> {
  const [s = "", b, c, d, e] = values,
    [n, r, m] = values.map(Number);
  const money = (v: number) => {
    check(Number.isFinite(v), "Value too large.");
    return v.toFixed(2);
  };
  const words = () =>
    Array.from(
      new Intl.Segmenter(undefined, { granularity: "word" }).segment(s),
    ).filter((x) => x.isWordLike).length;
  if (files[id]) {
    check(
      fs.length >= (id === 1 ? 2 : 1) && fs.length <= 40,
      "Select " + (id === 1 ? "2" : "1") + " to 40 supported files.",
    );
    check(
      fs.reduce((a, f) => a + f.size, 0) <= 30 * 1024 ** 2,
      "Choose files totalling 30 MB or less.",
    );
    for (const f of fs)
      check(
        files[id].split(",").includes(f.type) && f.size,
        "Please check the file format and size.",
      );
    if (id === 0 || id === 8)
      check(n >= 1 && n <= 100, "Enter a quality between 1 and 100.");
    if ([1, 7, 8].includes(id)) {
      const { PDFDocument } = await import("pdf-lib"),
        pdf = await PDFDocument.create();
      for (const f of fs) {
        const data = await f.arrayBuffer();
        if (id === 1) {
          const src = await PDFDocument.load(data);
          for (const p of await pdf.copyPages(src, src.getPageIndices()))
            pdf.addPage(p);
        }
        if (id === 7) {
          const img = await pdf.embedJpg(data);
          pdf.addPage([img.width, img.height]).drawImage(img);
        }
        if (id === 8) {
          const js = await import("pdfjs-dist");
          js.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
          const task = js.getDocument({ data }),
            doc = await task.promise;
          try {
            check(doc.numPages <= 60, "Choose a PDF of 60 pages or fewer.");
            for (let i = 1; i <= doc.numPages; i++) {
              const page = await doc.getPage(i),
                { width, height } = page.getViewport({ scale: 1 }),
                viewport = page.getViewport({
                  scale: Math.min(1.5, 1600 / Math.max(width, height)),
                }),
                ctx = canvas(
                  Math.ceil(viewport.width),
                  Math.ceil(viewport.height),
                );
              await page.render({ canvas: ctx.canvas, viewport }).promise;
              const img = await pdf.embedJpg(
                await (await exportImage(ctx, false, n / 100)).arrayBuffer(),
              );
              pdf.addPage([width, height]).drawImage(img, { width, height });
              page.cleanup();
            }
          } finally {
            await task.destroy();
          }
        }
      }
      check(pdf.getPageCount(), "No pages found.");
      const blob = new Blob([new Uint8Array(await pdf.save())], {
        type: "application/pdf",
      });
      return {
        blob,
        ext: "pdf",
        text:
          pdf.getPageCount() +
          " pages · " +
          blob.size +
          " bytes" +
          (id === 8 ? " (original " + fs[0].size + " bytes)" : ""),
      };
    }
    const img = await createImageBitmap(fs[0]),
      { width: w, height: h } = img;
    check(
      w * h <= 20000000 && Math.max(w, h) <= 10000,
      "Use a photo up to 20 megapixels and 10,000 pixels per edge.",
    );
    if (id >= 25 && id <= 34) {
      let W = w,
        H = h;
      if (id === 25) {
        const reqW = Math.round(Number(s)),
          reqH = Math.round(Number(b));
        check(reqW > 0 && reqW <= 10000, "Enter a width between 1 and 10,000.");
        check(reqH >= 0 && reqH <= 10000, "Enter a height between 0 and 10,000.");
        W = reqW;
        H = reqH > 0 ? reqH : Math.max(1, Math.round((h * reqW) / w));
      } else if (id === 30 && (s === "90" || s === "270")) {
        W = h;
        H = w;
      }
      const ctx = canvas(W, H);
      if (id === 27) {
        ctx.fillStyle = "white";
        ctx.fillRect(0, 0, W, H);
      }
      if (id === 30) {
        ctx.translate(W / 2, H / 2);
        ctx.rotate((Number(s) * Math.PI) / 180);
        ctx.drawImage(img, -w / 2, -h / 2);
      } else if (id === 31) {
        if (s === "Vertical") {
          ctx.translate(0, H);
          ctx.scale(1, -1);
        } else {
          ctx.translate(W, 0);
          ctx.scale(-1, 1);
        }
        ctx.drawImage(img, 0, 0, W, H);
      } else {
        ctx.drawImage(img, 0, 0, W, H);
      }
      img.close();
      if (id === 32 || id === 33 || id === 34) {
        const data = ctx.getImageData(0, 0, W, H),
          a = data.data;
        for (let i = 0; i < a.length; i += 4) {
          const r0 = a[i],
            g0 = a[i + 1],
            b0 = a[i + 2];
          if (id === 32) {
            a[i] = 255 - r0;
            a[i + 1] = 255 - g0;
            a[i + 2] = 255 - b0;
          } else if (id === 33) {
            const y = Math.round(0.299 * r0 + 0.587 * g0 + 0.114 * b0);
            a[i] = a[i + 1] = a[i + 2] = y;
          } else {
            a[i] = Math.min(255, Math.round(0.393 * r0 + 0.769 * g0 + 0.189 * b0));
            a[i + 1] = Math.min(255, Math.round(0.349 * r0 + 0.686 * g0 + 0.168 * b0));
            a[i + 2] = Math.min(255, Math.round(0.272 * r0 + 0.534 * g0 + 0.131 * b0));
          }
        }
        ctx.putImageData(data, 0, 0);
      }
      const isJpg = id === 27,
        isWebp = id === 29;
      if (isJpg || isWebp)
        check(n >= 1 && n <= 100, "Enter a quality between 1 and 100.");
      const blob = isWebp
        ? await new Promise<Blob>((resolve, reject) =>
            ctx.canvas.toBlob(
              (bl) => (bl ? resolve(bl) : reject(Error("WebP export failed."))),
              "image/webp",
              n / 100,
            ),
          )
        : await exportImage(ctx, !isJpg, isJpg ? n / 100 : 0.92);
      const ext = isJpg ? "jpg" : isWebp ? "webp" : "png";
      return {
        blob,
        ext,
        text: `${W} × ${H} · ${blob.size} bytes (original ${fs[0].size} bytes)`,
      };
    }
    if (id >= 35 && id <= 44) {
      let W = w,
        H = h;
      if (id === 40) {
        const bw = Math.max(0, Math.min(500, Math.round(n)));
        W = w + bw * 2;
        H = h + bw * 2;
      } else if (id === 41) {
        const side = Math.min(w, h);
        W = H = side;
      } else if (id === 42) {
        const side = Math.max(16, Math.min(4096, Math.round(n)));
        W = H = side;
      }
      const ctx = canvas(W, H);
      if (id === 35) {
        check(n >= -100 && n <= 100, "Enter brightness between -100 and 100.");
        ctx.filter = `brightness(${100 + n}%)`;
        ctx.drawImage(img, 0, 0, W, H);
      } else if (id === 36) {
        check(n >= -100 && n <= 100, "Enter contrast between -100 and 100.");
        ctx.filter = `contrast(${100 + n}%)`;
        ctx.drawImage(img, 0, 0, W, H);
      } else if (id === 37) {
        check(n >= 0 && n <= 200, "Enter saturation between 0 and 200.");
        ctx.filter = `saturate(${n}%)`;
        ctx.drawImage(img, 0, 0, W, H);
      } else if (id === 38) {
        const blk = Math.max(2, Math.min(64, Math.round(n)));
        const sw = Math.max(1, Math.ceil(w / blk)),
          sh = Math.max(1, Math.ceil(h / blk));
        const tmp = canvas(sw, sh);
        tmp.drawImage(img, 0, 0, sw, sh);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(tmp.canvas, 0, 0, sw, sh, 0, 0, W, H);
      } else if (id === 39) {
        const rad = Math.max(0, Math.min(Math.min(W, H) / 2, n));
        ctx.beginPath();
        ctx.roundRect(0, 0, W, H, rad);
        ctx.clip();
        ctx.drawImage(img, 0, 0, W, H);
      } else if (id === 40) {
        const bw = Math.max(0, Math.min(500, Math.round(n)));
        ctx.fillStyle = b || "#6341e9";
        ctx.fillRect(0, 0, W, H);
        ctx.drawImage(img, bw, bw, w, h);
      } else if (id === 41) {
        ctx.beginPath();
        ctx.arc(W / 2, H / 2, W / 2, 0, Math.PI * 2);
        ctx.clip();
        const sx = (w - W) / 2,
          sy = (h - H) / 2;
        ctx.drawImage(img, sx, sy, W, H, 0, 0, W, H);
      } else if (id === 42) {
        const k = Math.max(W / w, H / h);
        ctx.drawImage(img, (W - w * k) / 2, (H - h * k) / 2, w * k, h * k);
      } else if (id === 43) {
        ctx.drawImage(img, 0, 0, W, H);
        const op = Math.max(10, Math.min(100, Number(b) || 60)) / 100;
        const fontSize = Math.max(16, Math.round(Math.min(W, H) * 0.06));
        ctx.font = `700 ${fontSize}px sans-serif`;
        ctx.fillStyle = `rgba(255,255,255,${op})`;
        ctx.strokeStyle = `rgba(0,0,0,${op * 0.6})`;
        ctx.lineWidth = Math.max(1, fontSize / 16);
        const pos = c || "Bottom right";
        const pad = Math.round(fontSize * 0.8);
        let x = W - pad,
          y = H - pad;
        ctx.textAlign = "right";
        ctx.textBaseline = "bottom";
        if (pos === "Centre") {
          x = W / 2;
          y = H / 2;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
        } else if (pos === "Top left") {
          x = pad;
          y = pad;
          ctx.textAlign = "left";
          ctx.textBaseline = "top";
        }
        ctx.strokeText(s, x, y);
        ctx.fillText(s, x, y);
      } else if (id === 44) {
        const amt = Math.max(0, Math.min(100, n)) / 100;
        ctx.drawImage(img, 0, 0, W, H);
        const g = ctx.createRadialGradient(
          W / 2,
          H / 2,
          Math.min(W, H) * 0.25,
          W / 2,
          H / 2,
          Math.max(W, H) * 0.72,
        );
        g.addColorStop(0, "rgba(0,0,0,0)");
        g.addColorStop(1, `rgba(0,0,0,${amt * 0.85})`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }
      img.close();
      const blob = await exportImage(ctx, true, 0.92);
      return {
        blob,
        ext: "png",
        text: `${W} × ${H} · ${blob.size} bytes (original ${fs[0].size} bytes)`,
      };
    }
    const [W, H] =
        id === 9
          ? [413, 531]
          : id === 12
            ? [320, 180]
            : id === 24
              ? [128, 128]
              : [w, h],
      ctx = canvas(W, H),
      k = Math.max(W / w, H / h);
    if (id !== 4 && id !== 24) {
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, W, H);
    }
    if (id === 24) ctx.drawImage(img, 0, 0, W, H);
    else ctx.drawImage(img, (W - w * k) / 2, (H - h * k) / 2, w * k, h * k);
    img.close();
    if (id === 4 || id === 24) {
      const data = ctx.getImageData(0, 0, W, H),
        a = data.data,
        bins = new Map<number, number[]>();
      if (id === 4) check(n >= 0 && n <= 442, "Use a tolerance of 0 to 442.");
      for (let i = 0; i < a.length; i += 4) {
        const [x, y, z] = [a[i], a[i + 1], a[i + 2]];
        if (id === 4) {
          if ((x - a[0]) ** 2 + (y - a[1]) ** 2 + (z - a[2]) ** 2 <= n * n)
            a[i + 3] = 0;
        } else if (a[i + 3] > 127) {
          const key = (x >> 5) * 64 + (y >> 5) * 8 + (z >> 5),
            v = bins.get(key) || [0, 0, 0, 0];
          v[0] += x;
          v[1] += y;
          v[2] += z;
          v[3]++;
          bins.set(key, v);
        }
      }
      if (id === 24) {
        check(bins.size, "Choose an image with visible pixels.");
        return {
          text: [...bins.values()]
            .sort((a, b) => b[3] - a[3])
            .slice(0, 5)
            .map(
              (v) =>
                "#" +
                v
                  .slice(0, 3)
                  .map((x) =>
                    Math.round(x / v[3])
                      .toString(16)
                      .padStart(2, "0"),
                  )
                  .join(""),
            )
            .join("\n"),
        };
      }
      ctx.putImageData(data, 0, 0);
    }
    const blob = await exportImage(ctx, id === 4, id === 0 ? n / 100 : 0.94);
    return {
      blob,
      ext: id === 4 ? "png" : "jpg",
      text:
        (id === 12 ? s + " · " : "") +
        W +
        " × " +
        H +
        " · " +
        blob.size +
        " bytes (original " +
        fs[0].size +
        " bytes)",
    };
  }
  switch (id) {
    case 2: {
      const qr = await import("qrcode"),
        cv = await qr.toCanvas(s, { width: 512, margin: 4 });
      return {
        text: s,
        ext: "png",
        blob: await exportImage(cv.getContext("2d")!, true),
      };
    }
    case 3:
      return {
        text:
          words() +
          " words · " +
          [...s].length +
          " characters · " +
          [
            ...new Intl.Segmenter(undefined, {
              granularity: "sentence",
            }).segment(s),
          ].length +
          " sentences",
      };
    case 5:
      return { text: JSON.stringify(JSON.parse(s), null, 2) };
    case 6: {
      check(
        n > 0 && r >= 0 && Number.isInteger(m) && m > 0,
        "Use a positive loan, nonnegative rate and whole months.",
      );
      const rate = r / 1200,
        p = rate ? (n * rate) / -Math.expm1(-m * Math.log1p(rate)) : n / m;
      return {
        text:
          "Monthly EMI " +
          money(p) +
          "\nInterest " +
          money(p * m - n) +
          "\nTotal " +
          money(p * m),
      };
    }
    case 10: {
      let total = 0;
      const lines = e
        .trim()
        .split("\n")
        .map((line) => {
          const [item, q, p, ...rest] = line.split("|");
          check(
            !rest.length && item.trim() && +q > 0 && p?.trim() && +p >= 0,
            "Use e.g. Design | 2 | 100",
          );
          const amount = Math.round(+q * +p * 100);
          total += amount;
          return item + "   " + q + " × " + p + " = " + money(amount / 100);
        });
      return {
        text: [
          "INVOICE " + s,
          "From " + b,
          "Bill to " + c,
          "",
          ...lines,
          "",
          "Total " + d + " " + money(total / 100),
        ].join("\n"),
      };
    }
    case 11: {
      check(
        Number.isInteger(n) && n >= 8 && n <= 256,
        "Choose a whole length from 8 to 256.",
      );
      return {
        text: [...crypto.getRandomValues(new Uint8Array(n))]
          .map(
            (i) =>
              "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"[
                i % 64
              ],
          )
          .join(""),
      };
    }
    case 13: {
      check(r > 0, "Use a positive speaking speed.");
      const secs = Math.ceil((words() * 60) / r);
      return { text: Math.floor(secs / 60) + " min " + (secs % 60) + " sec" };
    }
    case 14:
      check(r > 0 && r <= 500, "Use 1–500 pixels per second.");
      return { text: s };
    case 15:
      return {
        text: `Create an image of ${s} in the style of ${b}. Composition: ${d}. Light the subject with ${c}. Use consistent shadow direction, a clear silhouette and subtle background contrast. Keep key details within the frame. Avoid lettering and watermarks.`,
      };
    case 16:
      return {
        text: [
          s,
          b,
          "",
          "EXPERIENCE",
          c,
          "",
          "EDUCATION",
          d,
          "",
          "SKILLS",
          e,
        ].join("\n"),
      };
    case 17: {
      check(n >= 0 && r >= 0, "Use nonnegative values.");
      const base = c === "Inclusive" ? n / (1 + r / 100) : n;
      return {
        text:
          "Base " +
          money(base) +
          "\nGST " +
          money((base * r) / 100) +
          "\nTotal " +
          money(base * (1 + r / 100)),
      };
    }
    case 18: {
      check(
        Date.parse(b) >= Date.parse(s),
        "Reference date must follow birth.",
      );
      return {
        text:
          +b.slice(0, 4) -
          +s.slice(0, 4) -
          Number(b.slice(5) < s.slice(5)) +
          " years · " +
          (Date.parse(b) - Date.parse(s)) / 86400000 +
          " days elapsed",
      };
    }
    case 19:
      return { text: +((n * scales[b]) / scales[c]).toPrecision(12) + " " + c };
    case 20: {
      if (b === "Decode")
        return {
          text: new TextDecoder("utf-8", { fatal: true }).decode(
            Uint8Array.from(atob(s), (v) => v.charCodeAt(0)),
          ),
        };
      return {
        text: btoa(
          Array.from(new TextEncoder().encode(s), (v) =>
            String.fromCharCode(v),
          ).join(""),
        ),
      };
    }
    case 21:
      return { text: (await import("./registry")).slugify(s) };
    case 22:
      return {
        text: [
          ...new Set(
            s
              .toLowerCase()
              .split(/[\s,]+/)
              .map((v) => v.replace(/[^\p{L}\p{M}\p{N}_]/gu, ""))
              .filter(Boolean),
          ),
        ]
          .map((v) => "#" + v)
          .join(" "),
      };
    case 23: {
      const v = s.trim().startsWith("WEBVTT"),
        blocks = s
          .trim()
          .replace(/^WEBVTT\s*/, "")
          .split(/\n\s*\n/);
      return {
        ext: v ? "srt" : "vtt",
        text:
          (v ? "" : "WEBVTT\n\n") +
          blocks
            .map((block, i) => {
              const lines = block.split("\n");
              if (!lines[0].includes("-->")) lines.shift();
              const time = lines.shift() || "";
              check(
                /^\d{2}:\d{2}:\d{2}[,.]\d{3} --> \d{2}:\d{2}:\d{2}[,.]\d{3}$/.test(
                  time,
                ) && lines.length,
                "Check cue " +
                  (i + 1) +
                  " and use HH:MM:SS,mmm --> HH:MM:SS,mmm",
              );
              return (
                i +
                1 +
                "\n" +
                time.replace(/[.,]/g, v ? "," : ".") +
                "\n" +
                lines.join("\n")
              );
            })
            .join("\n\n"),
      };
    }
    case 45: {
      if (b === "UPPERCASE") return { text: s.toUpperCase() };
      if (b === "lowercase") return { text: s.toLowerCase() };
      if (b === "Title Case")
        return {
          text: s.toLowerCase().replace(/\b\p{L}/gu, (ch) => ch.toUpperCase()),
        };
      if (b === "Sentence case")
        return {
          text: s
            .toLowerCase()
            .replace(/(^\s*\p{L}|[.!?]\s+\p{L})/gu, (ch) => ch.toUpperCase()),
        };
      const parts = s
        .trim()
        .split(/[\s_-]+/)
        .filter(Boolean)
        .map((w) => w.toLowerCase());
      if (b === "camelCase")
        return {
          text: parts
            .map((w, i) => (i === 0 ? w : w[0].toUpperCase() + w.slice(1)))
            .join(""),
        };
      if (b === "snake_case") return { text: parts.join("_") };
      return { text: parts.join("-") };
    }
    case 46: {
      const seen = new Set<string>();
      const out: string[] = [];
      for (const line of s.split(/\r?\n/)) {
        if (!line.trim()) continue;
        const key = b === "Yes" ? line : line.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          out.push(line);
        }
      }
      return { text: out.join("\n") };
    }
    case 47: {
      const lines = s.split(/\r?\n/).filter((l) => l.trim());
      if (b === "A-Z") lines.sort((a, z) => a.localeCompare(z));
      else if (b === "Z-A") lines.sort((a, z) => z.localeCompare(a));
      else if (b === "Shortest") lines.sort((a, z) => a.length - z.length);
      else lines.sort((a, z) => z.length - a.length);
      return { text: lines.join("\n") };
    }
    case 48: {
      check(b.length > 0, "Enter text to find.");
      if (d === "Yes") return { text: s.split(b).join(c) };
      const esc = b.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return { text: s.replace(new RegExp(esc, "gi"), () => c) };
    }
    case 49: {
      const count = [
        ...new Intl.Segmenter(undefined, { granularity: "sentence" }).segment(
          s.trim(),
        ),
      ].filter((x) => x.segment.trim()).length;
      return { text: `${count} sentences · ${words()} words` };
    }
    case 50: {
      const paras = s.split(/\n\s*\n/).filter((p) => p.trim()).length;
      const lines = s.split(/\r?\n/).filter((l) => l.trim()).length;
      return { text: `${paras} paragraphs · ${lines} non-empty lines` };
    }
    case 51: {
      const wpm = Number(b);
      check(wpm > 0, "Enter a positive reading speed.");
      const wCount = words();
      const secs = Math.ceil((wCount * 60) / wpm);
      return {
        text: `${Math.floor(secs / 60)} min ${secs % 60} sec (${wCount} words at ${wpm} wpm)`,
      };
    }
    case 52:
      return { text: s.trim().split(/\s+/).reverse().join(" ") };
    case 53:
      return { text: [...s].reverse().join("") };
    case 54: {
      const arr = s.split(/\r?\n/).filter((l) => l.trim());
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return { text: arr.join("\n") };
    }
    case 55: {
      const start = Math.round(Number(b) || 1);
      return {
        text: s
          .split(/\r?\n/)
          .map((l, i) => `${start + i}. ${l}`)
          .join("\n"),
      };
    }
    case 56: {
      const sep = b === "Comma" ? ", " : b === "Semicolon" ? "; " : " ";
      return {
        text: s
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean)
          .join(sep),
      };
    }
    case 57:
      return {
        text: s
          .split(/\r?\n/)
          .map((l) => l.replace(/[ \t]+/g, " ").trim())
          .join("\n"),
      };
    case 58:
      return {
        text: s
          .split(/\r?\n/)
          .filter((l) => l.trim().length > 0)
          .join("\n"),
      };
    case 59:
      return { text: s.replace(/\p{P}+/gu, "") };
    case 60:
      return { text: s.normalize("NFKD").replace(/\p{M}/gu, "") };
    case 61:
      return {
        text: s
          .replace(/(^|[\s(\[{—–-])"/g, "$1\u201c")
          .replace(/"/g, "\u201d")
          .replace(/(^|[\s(\[{—–-])'/g, "$1\u2018")
          .replace(/'/g, "\u2019"),
      };
    case 62:
      return {
        text: s
          .replace(/[\u201c\u201d]/g, '"')
          .replace(/[\u2018\u2019]/g, "'"),
      };
    case 63: {
      const matches =
        s.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [];
      const uniq = [...new Set(matches)];
      return { text: uniq.length ? uniq.join("\n") : "No email addresses found." };
    }
    case 64: {
      const matches = s.match(/https?:\/\/[^\s<>"')\]]+/gi) || [];
      const uniq = [...new Set(matches)];
      return { text: uniq.length ? uniq.join("\n") : "No URLs found." };
    }
  }
  throw Error("Unsupported input");
}
