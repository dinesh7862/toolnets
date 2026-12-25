"use client";
import { useEffect, useState, useRef } from "react";
import { Tool } from "../lib/registry";
import { fields, files, run, Result } from "../lib/run";
import ImageCompressor from "./tools/ImageCompressor";
import QrGenerator from "./tools/QrGenerator";
import PasswordGenerator from "./tools/PasswordGenerator";
import UnitConverter from "./tools/UnitConverter";
import InvoiceGenerator from "./tools/InvoiceGenerator";
import ResumeBuilder from "./tools/ResumeBuilder";
import PassportPhotoMaker from "./tools/PassportPhotoMaker";
function Reader({ text, speed }: { text: string; speed: number }) {
  const ref = useRef<HTMLDivElement>(null),
    [play, set] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    if (!play) return;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 1) el.scrollTop = 0;
    const start = performance.now(),
      top = el.scrollTop;
    let frame = 0;
    function tick() {
      el.scrollTop = top + ((performance.now() - start) * speed) / 1000;
      if (el.scrollTop + el.clientHeight >= el.scrollHeight - 1) set(false);
      else frame = requestAnimationFrame(tick);
    }
    tick();
    return () => cancelAnimationFrame(frame);
  }, [play, speed]);
  return (
    <>
      <button onClick={() => set(!play)}>{play ? "Pause" : "Play"}</button>
      <div
        ref={ref}
        className="h-64 overflow-auto bg-black text-white text-3xl p-5 whitespace-pre-wrap"
      >
        <div className="pb-64">{text}</div>
      </div>
    </>
  );
}
export default function Workbench({ t }: { t: Tool }) {
  if (t.id === 0) return <ImageCompressor />;
  if (t.id === 2) return <QrGenerator />;
  if (t.id === 9) return <PassportPhotoMaker />;
  if (t.id === 10) return <InvoiceGenerator />;
  if (t.id === 11) return <PasswordGenerator />;
  if (t.id === 16) return <ResumeBuilder />;
  if (t.id === 19) return <UnitConverter />;
  const id = t.id,
    accept = files[id],
    multi = id === 1 || id === 7;
  const [fs, set] = useState<File[]>([]),
    [res, result] = useState<Result>(),
    [url, link] = useState(""),
    [msg, status] = useState(""),
    [busy, wait] = useState(false),
    [speed, rate] = useState(40);
  useEffect(() => {
    if (!res) return;
    const u = URL.createObjectURL(
      res.blob || new Blob([res.text], { type: "text/plain" }),
    );
    link(u);
    return () => URL.revokeObjectURL(u);
  }, [res]);
  function clear() {
    status("");
    result(undefined);
    link("");
  }
  function pick(f: FileList | null) {
    clear();
    const items = Array.from(f || []);
    if (!multi && items.length > 1) {
      status("Choose a single file.");
      set([]);
    } else set(items);
  }
  async function copy() {
    if (!res) return;
    try {
      if (res.blob && res.ext !== "pdf") {
        const im = await createImageBitmap(res.blob),
          cv = document.createElement("canvas");
        cv.width = im.width;
        cv.height = im.height;
        cv.getContext("2d")!.drawImage(im, 0, 0);
        const png = await new Promise<Blob>((ok) => cv.toBlob((b) => ok(b!)));
        await navigator.clipboard.write([
          new ClipboardItem({ "image/png": png }),
        ]);
      } else await navigator.clipboard.writeText(res.text);
      status("Copied");
    } catch {
      status("Clipboard blocked. Select the result or download it instead.");
    }
  }
  return (
    <div className="panel">
      <form
        onChange={clear}
        onReset={() => {
          clear();
          set([]);
        }}
        onSubmit={async (ev) => {
          ev.preventDefault();
          clear();
          wait(true);
          const vals = new FormData(ev.currentTarget)
            .getAll("value")
            .map(String);
          try {
            if (vals.some((v) => !v.trim()))
              throw Error("Please fill all fields.");
            const data = await run(id, vals, fs);
            if (!data.text)
              throw Error("Try input containing letters or numbers.");
            rate(+vals[1]);
            result(data);
          } catch (err) {
            status(
              (accept ? "Check that files are valid and unlocked. " : "") +
                (err instanceof Error
                  ? err.message
                  : "Check the input format."),
            );
          } finally {
            wait(false);
          }
        }}
      >
        <fieldset disabled={busy}>
          {accept && (
            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (!busy) pick(e.dataTransfer.files);
              }}
            >
              Drop or choose{" "}
              {accept
                .replaceAll("image/", "")
                .replace("application/", "")
                .replaceAll(",", ", ")}{" "}
              · 30 MB total
              <input
                type="file"
                accept={accept}
                multiple={multi}
                onChange={(e) => pick(e.target.files)}
              />
              {fs.map((f, i) => (
                <p key={i}>{f.name}</p>
              ))}
              <small>Your files never leave your device</small>
            </label>
          )}
          {fields[id]?.map((field) => {
            const [name, def = ""] = field.split(":"),
              props = { name: "value", required: true, defaultValue: def };
            return (
              <label key={field}>
                {name.replace(/^[#*@]/, "")}
                {def.includes("/") ? (
                  <select name="value">
                    {def.split("/").map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                ) : name.startsWith("*") ? (
                  <textarea
                    {...props}
                    rows={id === 16 ? 2 : 5}
                    maxLength={200000}
                  />
                ) : (
                  <input
                    {...props}
                    type={
                      name.startsWith("#")
                        ? "number"
                        : name.startsWith("@")
                          ? "date"
                          : "text"
                    }
                    step="any"
                  />
                )}
              </label>
            );
          })}
          {[4, 8, 9].includes(id) && <p>{t.note}</p>}
          {[6, 17].includes(id) && <p>Estimate only, not financial advice.</p>}
          <div className="actions">
            <button className="primary">
              {busy ? "Processing…" : t.action}
            </button>
            <button type="reset">Reset</button>
          </div>
        </fieldset>
      </form>
      <p role="status">{msg}</p>
      {res && (
        <section aria-label="Result">
          <h3>Result</h3>
          {res.blob &&
            url &&
            (res.ext === "pdf" ? (
              <object
                data={url}
                type="application/pdf"
                width="100%"
                height="320"
              >
                Download to view this PDF.
              </object>
            ) : (
              <img src={url} alt={t.name + " result"} className="max-h-72" />
            ))}
          {id === 24 && (
            <div className="flex">
              {res.text.split("\n").map((x) => (
                <span
                  key={x}
                  className="flex-1 h-16"
                  style={{ background: x }}
                />
              ))}
            </div>
          )}
          {id === 14 ? (
            <Reader text={res.text} speed={speed} />
          ) : (
            <pre>{res.text}</pre>
          )}
          <div className="actions">
            <button onClick={copy}>
              {res.ext === "pdf" ? "Copy summary" : "Copy"}
            </button>
            {url && (
              <a href={url} download={t.slug + "." + (res.ext || "txt")}>
                Download
              </a>
            )}
            {[10, 16].includes(id) && (
              <button onClick={() => print()}>Print / PDF</button>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
