"use client";
import { useState, useEffect } from "react";
import { Download } from "lucide-react";

const PRESETS_KB = [10, 20, 50, 100, 200];

const fmtBytes = (b: number) =>
  b < 1024
    ? `${b} B`
    : b < 1024 * 1024
      ? `${(b / 1024).toFixed(1)} KB`
      : `${(b / (1024 * 1024)).toFixed(2)} MB`;

async function canvasToJpg(
  canvas: HTMLCanvasElement,
  quality: number,
): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(Error("JPEG export failed."))),
      "image/jpeg",
      quality,
    ),
  );
}

export default function ImageCompressor() {
  const [file, setFile] = useState<File | null>(null);
  const [origUrl, setOrigUrl] = useState("");
  const [outUrl, setOutUrl] = useState("");
  const [outSize, setOutSize] = useState(0);
  const [quality, setQuality] = useState(80);
  const [targetKb, setTargetKb] = useState("");
  const [usedQuality, setUsedQuality] = useState<number | null>(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    return () => {
      if (origUrl) URL.revokeObjectURL(origUrl);
      if (outUrl) URL.revokeObjectURL(outUrl);
    };
  }, [origUrl, outUrl]);

  const onPick = (f: File | undefined) => {
    if (!f) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) {
      setStatus("Please select a JPG, PNG, or WebP image.");
      return;
    }
    if (f.size > 30 * 1024 * 1024) {
      setStatus("File must be 30 MB or smaller.");
      return;
    }
    if (origUrl) URL.revokeObjectURL(origUrl);
    if (outUrl) URL.revokeObjectURL(outUrl);
    setFile(f);
    setOrigUrl(URL.createObjectURL(f));
    setOutUrl("");
    setOutSize(0);
    setUsedQuality(null);
    setStatus("");
  };

  const compress = async (overrideTargetKb?: number) => {
    if (!file) {
      setStatus("Choose an image first.");
      return;
    }
    setBusy(true);
    setStatus("");
    try {
      const bmp = await createImageBitmap(file);
      const canvas = document.createElement("canvas");
      canvas.width = bmp.width;
      canvas.height = bmp.height;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, bmp.width, bmp.height);
      ctx.drawImage(bmp, 0, 0);
      bmp.close();

      const target =
        overrideTargetKb !== undefined
          ? overrideTargetKb
          : targetKb.trim()
            ? Number(targetKb)
            : null;

      let bestBlob: Blob;
      let bestQ = quality;

      if (target && target > 0) {
        const targetBytes = target * 1024;
        let lo = 0.05;
        let hi = 0.98;
        bestBlob = await canvasToJpg(canvas, lo);
        bestQ = Math.round(lo * 100);

        if (bestBlob.size > targetBytes) {
          setStatus(
            `Target ${target} KB cannot be met by quality alone (lowest quality is ${fmtBytes(bestBlob.size)}). Try resizing the image first.`,
          );
        } else {
          for (let i = 0; i < 8; i++) {
            const mid = (lo + hi) / 2;
            const b = await canvasToJpg(canvas, mid);
            if (b.size <= targetBytes) {
              bestBlob = b;
              bestQ = Math.round(mid * 100);
              lo = mid;
            } else {
              hi = mid;
            }
          }
          setStatus(
            `Optimized to ${fmtBytes(bestBlob.size)} at quality ${bestQ}.`,
          );
        }
      } else {
        bestBlob = await canvasToJpg(canvas, quality / 100);
        setStatus(`Compressed at quality ${quality}.`);
      }

      if (outUrl) URL.revokeObjectURL(outUrl);
      setOutUrl(URL.createObjectURL(bestBlob));
      setOutSize(bestBlob.size);
      setUsedQuality(bestQ);
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "Compression failed.");
    } finally {
      setBusy(false);
    }
  };

  const ratio =
    file && outSize ? Math.round((1 - outSize / file.size) * 100) : 0;

  return (
    <div className="panel">
      <div className="grid gap-4">
        <label
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            onPick(e.dataTransfer.files[0]);
          }}
        >
          Drop or choose JPG, PNG, or WebP · 30 MB max
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => onPick(e.target.files?.[0])}
          />
          {file && (
            <p>
              {file.name} ({fmtBytes(file.size)})
            </p>
          )}
          <small>Your image never leaves your device</small>
        </label>

        <div className="grid gap-3 md:grid-cols-2">
          <label>
            JPEG quality: {quality}
            <input
              type="range"
              min={1}
              max={100}
              value={quality}
              onChange={(e) => {
                setQuality(Number(e.target.value));
                setTargetKb("");
              }}
            />
          </label>
          <label>
            Or target size (KB)
            <input
              type="number"
              min={1}
              step="1"
              value={targetKb}
              onChange={(e) => setTargetKb(e.target.value)}
              placeholder="e.g. 50"
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-2 items-center">
          <span style={{ fontSize: 13, fontWeight: 700 }}>Presets:</span>
          {PRESETS_KB.map((kb) => (
            <button
              key={kb}
              type="button"
              onClick={() => {
                setTargetKb(String(kb));
                if (file) compress(kb);
              }}
              style={{
                padding: "4px 10px",
                borderRadius: 8,
                fontSize: 13,
                border: "1px solid var(--line)",
              }}
            >
              {kb} KB
            </button>
          ))}
        </div>

        <div className="actions">
          <button
            type="button"
            className="primary"
            disabled={busy || !file}
            onClick={() => compress()}
          >
            {busy ? "Compressing…" : "Compress"}
          </button>
          <button
            type="button"
            onClick={() => {
              if (origUrl) URL.revokeObjectURL(origUrl);
              if (outUrl) URL.revokeObjectURL(outUrl);
              setFile(null);
              setOrigUrl("");
              setOutUrl("");
              setOutSize(0);
              setStatus("");
            }}
          >
            Reset
          </button>
        </div>

        {status && <p role="status">{status}</p>}

        {(origUrl || outUrl) && (
          <div className="grid gap-4 md:grid-cols-2">
            {origUrl && (
              <div>
                <h3>Original ({file ? fmtBytes(file.size) : ""})</h3>
                <img
                  src={origUrl}
                  alt="Original"
                  className="max-h-72"
                  style={{ borderRadius: 8, marginTop: 8 }}
                />
              </div>
            )}
            {outUrl && (
              <div>
                <h3>
                  Compressed ({fmtBytes(outSize)} ·{" "}
                  {ratio >= 0 ? `${ratio}% smaller` : `${-ratio}% larger`}
                  {usedQuality !== null ? ` · Q${usedQuality}` : ""})
                </h3>
                <img
                  src={outUrl}
                  alt="Compressed"
                  className="max-h-72"
                  style={{ borderRadius: 8, marginTop: 8 }}
                />
                <div className="actions" style={{ marginTop: 10 }}>
                  <a
                    href={outUrl}
                    download="compressed.jpg"
                    className="primary"
                    style={{ padding: "8px 16px", borderRadius: 8 }}
                  >
                    <Download size={16} /> Download JPG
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
