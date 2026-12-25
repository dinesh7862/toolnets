"use client";
import { useState, useEffect } from "react";
import { Download } from "lucide-react";

type Preset = { label: string; w: number; h: number; unit: "mm" | "in" | "px" };

const PRESETS: Record<string, Preset> = {
  in: { label: "India / UK / EU / Australia (35 × 45 mm)", w: 35, h: 45, unit: "mm" },
  us: { label: "United States (2 × 2 in)", w: 2, h: 2, unit: "in" },
  ca: { label: "Canada (50 × 70 mm)", w: 50, h: 70, unit: "mm" },
  custom: { label: "Custom size", w: 35, h: 45, unit: "mm" },
};

function toPx(val: number, unit: "mm" | "cm" | "in" | "px", dpi: number) {
  if (unit === "px") return Math.round(val);
  if (unit === "in") return Math.round(val * dpi);
  if (unit === "cm") return Math.round((val / 2.54) * dpi);
  return Math.round((val / 25.4) * dpi);
}

export default function PassportPhotoMaker() {
  const [preset, setPreset] = useState("in");
  const [w, setW] = useState(35);
  const [h, setH] = useState(45);
  const [unit, setUnit] = useState<"mm" | "cm" | "in" | "px">("mm");
  const [dpi, setDpi] = useState(300);
  const [bg, setBg] = useState("#ffffff");
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [outUrl, setOutUrl] = useState("");
  const [sheetUrl, setSheetUrl] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    return () => {
      if (outUrl) URL.revokeObjectURL(outUrl);
      if (sheetUrl) URL.revokeObjectURL(sheetUrl);
    };
  }, [outUrl, sheetUrl]);

  const applyPreset = (key: string) => {
    setPreset(key);
    const p = PRESETS[key];
    setW(p.w);
    setH(p.h);
    setUnit(p.unit);
  };

  const render = async () => {
    if (!file) {
      setStatus("Please choose a portrait photo first.");
      return;
    }
    try {
      const targetW = Math.max(50, Math.min(4000, toPx(w, unit, dpi)));
      const targetH = Math.max(50, Math.min(4000, toPx(h, unit, dpi)));
      const bmp = await createImageBitmap(file);
      const cv = document.createElement("canvas");
      cv.width = targetW;
      cv.height = targetH;
      const ctx = cv.getContext("2d")!;
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, targetW, targetH);

      const scale = Math.max(targetW / bmp.width, targetH / bmp.height) * zoom;
      const dw = bmp.width * scale;
      const dh = bmp.height * scale;
      const dx = (targetW - dw) / 2 + (offsetX / 100) * targetW;
      const dy = (targetH - dh) / 2 + (offsetY / 100) * targetH;
      ctx.drawImage(bmp, dx, dy, dw, dh);
      bmp.close();

      const singleBlob = await new Promise<Blob>((ok, err) =>
        cv.toBlob((b) => (b ? ok(b) : err(Error("Export failed"))), "image/jpeg", 0.94),
      );

      // Build A4 sheet (2480 x 3508 px at 300 DPI) scaled proportionally
      const a4W = Math.round((210 / 25.4) * Math.min(dpi, 300));
      const a4H = Math.round((297 / 25.4) * Math.min(dpi, 300));
      const sheet = document.createElement("canvas");
      sheet.width = a4W;
      sheet.height = a4H;
      const sctx = sheet.getContext("2d")!;
      sctx.fillStyle = "#ffffff";
      sctx.fillRect(0, 0, a4W, a4H);
      const gap = 36;
      const cols = Math.max(1, Math.floor((a4W - gap) / (targetW + gap)));
      const rows = Math.max(1, Math.floor((a4H - gap) / (targetH + gap)));
      const startX = (a4W - (cols * targetW + (cols - 1) * gap)) / 2;
      const startY = (a4H - (rows * targetH + (rows - 1) * gap)) / 2;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          sctx.drawImage(
            cv,
            startX + c * (targetW + gap),
            startY + r * (targetH + gap),
          );
          sctx.strokeStyle = "#cccccc";
          sctx.strokeRect(
            startX + c * (targetW + gap),
            startY + r * (targetH + gap),
            targetW,
            targetH,
          );
        }
      }
      const sheetBlob = await new Promise<Blob>((ok, err) =>
        sheet.toBlob((b) => (b ? ok(b) : err(Error("Sheet export failed"))), "image/jpeg", 0.92),
      );

      if (outUrl) URL.revokeObjectURL(outUrl);
      if (sheetUrl) URL.revokeObjectURL(sheetUrl);
      setOutUrl(URL.createObjectURL(singleBlob));
      setSheetUrl(URL.createObjectURL(sheetBlob));
      setStatus(
        `Created ${targetW} × ${targetH} px photo and A4 sheet (${cols * rows} copies).`,
      );
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "Could not process photo.");
    }
  };

  return (
    <div className="panel">
      <div className="grid gap-4">
        <label>
          Choose portrait photo (JPG, PNG, WebP)
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              setFile(e.target.files?.[0] || null);
              setStatus("");
            }}
          />
          {file && <p>{file.name}</p>}
        </label>

        <label>
          Country / dimension preset
          <select value={preset} onChange={(e) => applyPreset(e.target.value)}>
            {Object.entries(PRESETS).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>
        </label>

        <div className="grid gap-3 md:grid-cols-4">
          <label>
            Width
            <input
              type="number"
              min={1}
              step="any"
              value={w}
              onChange={(e) => setW(Number(e.target.value))}
            />
          </label>
          <label>
            Height
            <input
              type="number"
              min={1}
              step="any"
              value={h}
              onChange={(e) => setH(Number(e.target.value))}
            />
          </label>
          <label>
            Unit
            <select
              value={unit}
              onChange={(e) =>
                setUnit(e.target.value as "mm" | "cm" | "in" | "px")
              }
            >
              <option value="mm">mm</option>
              <option value="cm">cm</option>
              <option value="in">inches</option>
              <option value="px">pixels</option>
            </select>
          </label>
          <label>
            DPI
            <select value={dpi} onChange={(e) => setDpi(Number(e.target.value))}>
              <option value={150}>150</option>
              <option value={300}>300</option>
              <option value={600}>600</option>
            </select>
          </label>
        </div>

        <div className="grid gap-3 md:grid-cols-4">
          <label>
            Fill background
            <input
              type="color"
              value={bg}
              onChange={(e) => setBg(e.target.value)}
            />
          </label>
          <label>
            Zoom ({zoom.toFixed(2)}×)
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
            />
          </label>
          <label>
            Horizontal ({offsetX}%)
            <input
              type="range"
              min={-40}
              max={40}
              value={offsetX}
              onChange={(e) => setOffsetX(Number(e.target.value))}
            />
          </label>
          <label>
            Vertical ({offsetY}%)
            <input
              type="range"
              min={-40}
              max={40}
              value={offsetY}
              onChange={(e) => setOffsetY(Number(e.target.value))}
            />
          </label>
        </div>

        <p style={{ fontSize: 12 }}>
          Note: Cropping and sizing run locally in your browser. Verify your
          official passport office requirements before printing; this tool does
          not guarantee government acceptance.
        </p>

        <div className="actions">
          <button type="button" className="primary" onClick={render} disabled={!file}>
            Generate photo & A4 sheet
          </button>
        </div>

        {status && <p role="status">{status}</p>}

        {(outUrl || sheetUrl) && (
          <div className="grid gap-4 md:grid-cols-2">
            {outUrl && (
              <div>
                <h3>Single photo</h3>
                <img
                  src={outUrl}
                  alt="Passport photo"
                  className="max-h-72"
                  style={{ border: "1px solid var(--line)", marginTop: 8 }}
                />
                <div className="actions" style={{ marginTop: 8 }}>
                  <a
                    href={outUrl}
                    download="passport-photo.jpg"
                    className="primary"
                    style={{ padding: "8px 14px", borderRadius: 8 }}
                  >
                    <Download size={16} /> Download JPG
                  </a>
                </div>
              </div>
            )}
            {sheetUrl && (
              <div>
                <h3>Printable A4 sheet</h3>
                <img
                  src={sheetUrl}
                  alt="A4 passport photo sheet"
                  className="max-h-72"
                  style={{ border: "1px solid var(--line)", marginTop: 8 }}
                />
                <div className="actions" style={{ marginTop: 8 }}>
                  <a
                    href={sheetUrl}
                    download="passport-sheet-a4.jpg"
                    className="primary"
                    style={{ padding: "8px 14px", borderRadius: 8 }}
                  >
                    <Download size={16} /> Download A4 sheet
                  </a>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
