"use client";
import { useState, useEffect, useMemo } from "react";
import { Download } from "lucide-react";

type Mode = "url" | "text" | "wifi" | "email" | "phone" | "whatsapp";

export default function QrGenerator() {
  const [mode, setMode] = useState<Mode>("url");
  const [value, setValue] = useState("https://example.com");
  const [ssid, setSsid] = useState("");
  const [wifiPass, setWifiPass] = useState("");
  const [wifiEnc, setWifiEnc] = useState("WPA");
  const [emailTo, setEmailTo] = useState("");
  const [emailSubj, setEmailSubj] = useState("");
  const [phone, setPhone] = useState("");
  const [waMsg, setWaMsg] = useState("");
  const [fg, setFg] = useState("#000000");
  const [bg, setBg] = useState("#ffffff");
  const [size, setSize] = useState(512);
  const [ecl, setEcl] = useState<"L" | "M" | "Q" | "H">("M");
  const [pngUrl, setPngUrl] = useState("");
  const [svgStr, setSvgStr] = useState("");
  const [error, setError] = useState("");

  const payload = useMemo(() => {
    switch (mode) {
      case "wifi":
        if (!ssid.trim()) return "";
        return `WIFI:T:${wifiEnc};S:${ssid};P:${wifiPass};;`;
      case "email":
        if (!emailTo.trim()) return "";
        return `mailto:${emailTo.trim()}${emailSubj ? `?subject=${encodeURIComponent(emailSubj)}` : ""}`;
      case "phone":
        if (!phone.trim()) return "";
        return `tel:${phone.replace(/[^\d+]/g, "")}`;
      case "whatsapp": {
        const digits = phone.replace(/\D/g, "");
        if (!digits) return "";
        return `https://wa.me/${digits}${waMsg ? `?text=${encodeURIComponent(waMsg)}` : ""}`;
      }
      default:
        return value.trim();
    }
  }, [mode, value, ssid, wifiPass, wifiEnc, emailTo, emailSubj, phone, waMsg]);

  useEffect(() => {
    let cancelled = false;
    async function render() {
      if (!payload) {
        setPngUrl("");
        setSvgStr("");
        setError("");
        return;
      }
      try {
        const QRCode = await import("qrcode");
        const opts = {
          width: size,
          margin: 4,
          errorCorrectionLevel: ecl,
          color: { dark: fg, light: bg },
        };
        const [dataUrl, svg] = await Promise.all([
          QRCode.toDataURL(payload, opts),
          QRCode.toString(payload, { ...opts, type: "svg" }),
        ]);
        if (!cancelled) {
          setPngUrl(dataUrl);
          setSvgStr(svg);
          setError("");
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Could not generate QR.");
        }
      }
    }
    render();
    return () => {
      cancelled = true;
    };
  }, [payload, size, ecl, fg, bg]);

  const downloadSvg = () => {
    if (!svgStr) return;
    const blob = new Blob([svgStr], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "qr-code.svg";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="panel">
      <div className="grid gap-4">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["url", "URL"],
              ["text", "Text"],
              ["wifi", "WiFi"],
              ["email", "Email"],
              ["phone", "Phone"],
              ["whatsapp", "WhatsApp"],
            ] as [Mode, string][]
          ).map(([m, label]) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={mode === m ? "primary" : ""}
              style={{
                padding: "6px 12px",
                borderRadius: 8,
                fontSize: 13,
                border: "1px solid var(--line)",
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {(mode === "url" || mode === "text") && (
          <label>
            {mode === "url" ? "Website URL" : "Text content"}
            <input
              type="text"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={
                mode === "url" ? "https://example.com" : "Enter any text"
              }
            />
          </label>
        )}

        {mode === "wifi" && (
          <div className="grid gap-3 md:grid-cols-3">
            <label>
              Network name (SSID)
              <input
                type="text"
                value={ssid}
                onChange={(e) => setSsid(e.target.value)}
              />
            </label>
            <label>
              Password
              <input
                type="text"
                value={wifiPass}
                onChange={(e) => setWifiPass(e.target.value)}
              />
            </label>
            <label>
              Encryption
              <select
                value={wifiEnc}
                onChange={(e) => setWifiEnc(e.target.value)}
              >
                <option value="WPA">WPA/WPA2</option>
                <option value="WEP">WEP</option>
                <option value="nopass">None</option>
              </select>
            </label>
          </div>
        )}

        {mode === "email" && (
          <div className="grid gap-3 md:grid-cols-2">
            <label>
              Email address
              <input
                type="email"
                value={emailTo}
                onChange={(e) => setEmailTo(e.target.value)}
              />
            </label>
            <label>
              Subject (optional)
              <input
                type="text"
                value={emailSubj}
                onChange={(e) => setEmailSubj(e.target.value)}
              />
            </label>
          </div>
        )}

        {(mode === "phone" || mode === "whatsapp") && (
          <div className="grid gap-3 md:grid-cols-2">
            <label>
              Phone number (with country code)
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 555 0100"
              />
            </label>
            {mode === "whatsapp" && (
              <label>
                Prefilled message (optional)
                <input
                  type="text"
                  value={waMsg}
                  onChange={(e) => setWaMsg(e.target.value)}
                />
              </label>
            )}
          </div>
        )}

        <div className="grid gap-3 md:grid-cols-4">
          <label>
            Foreground
            <input
              type="color"
              value={fg}
              onChange={(e) => setFg(e.target.value)}
            />
          </label>
          <label>
            Background
            <input
              type="color"
              value={bg}
              onChange={(e) => setBg(e.target.value)}
            />
          </label>
          <label>
            Size: {size}px
            <input
              type="range"
              min={200}
              max={1024}
              step={32}
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
            />
          </label>
          <label>
            Error correction
            <select
              value={ecl}
              onChange={(e) => setEcl(e.target.value as "L" | "M" | "Q" | "H")}
            >
              <option value="L">L (7%)</option>
              <option value="M">M (15%)</option>
              <option value="Q">Q (25%)</option>
              <option value="H">H (30%)</option>
            </select>
          </label>
        </div>

        {error && <p role="status">{error}</p>}

        {pngUrl && (
          <div className="grid gap-3 justify-items-start">
            <img
              src={pngUrl}
              alt="Generated QR code"
              width={256}
              height={256}
              style={{ border: "1px solid var(--line)", borderRadius: 12 }}
            />
            <div className="actions">
              <a
                href={pngUrl}
                download="qr-code.png"
                className="primary"
                style={{ padding: "10px 18px", borderRadius: 10 }}
              >
                <Download size={16} /> Download PNG
              </a>
              <button type="button" onClick={downloadSvg}>
                <Download size={16} /> Download SVG
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
