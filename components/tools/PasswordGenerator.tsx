"use client";
import { useState, useCallback, useEffect } from "react";
import { Copy, Check, RefreshCw } from "lucide-react";

const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWER = "abcdefghijklmnopqrstuvwxyz";
const NUMS = "0123456789";
const SYMS = "!@#$%^&*()-_=+[]{}|;:,.<>?";
const AMBIGUOUS = /[O0Il1]/g;

function secureRandomInt(max: number): number {
  const arr = new Uint32Array(1);
  const limit = Math.floor(0xffffffff / max) * max;
  let val = 0;
  do {
    crypto.getRandomValues(arr);
    val = arr[0];
  } while (val >= limit);
  return val % max;
}

export default function PasswordGenerator() {
  const [length, setLength] = useState(20);
  const [count, setCount] = useState(1);
  const [useUpper, setUseUpper] = useState(true);
  const [useLower, setUseLower] = useState(true);
  const [useNums, setUseNums] = useState(true);
  const [useSyms, setUseSyms] = useState(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(false);
  const [passwords, setPasswords] = useState<string[]>([]);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [error, setError] = useState("");

  const charset = [
    useUpper ? UPPER : "",
    useLower ? LOWER : "",
    useNums ? NUMS : "",
    useSyms ? SYMS : "",
  ]
    .join("")
    .replace(excludeAmbiguous ? AMBIGUOUS : /$^/, "");

  const generate = useCallback(() => {
    if (!charset.length) {
      setError("Select at least one character type.");
      setPasswords([]);
      return;
    }
    setError("");
    const list: string[] = [];
    for (let i = 0; i < count; i++) {
      let pw = "";
      for (let j = 0; j < length; j++) {
        pw += charset[secureRandomInt(charset.length)];
      }
      list.push(pw);
    }
    setPasswords(list);
  }, [charset, count, length]);

  useEffect(() => {
    generate();
  }, [generate]);

  const entropy = charset.length
    ? Math.round(length * Math.log2(charset.length))
    : 0;
  const strength =
    entropy < 40
      ? "Weak"
      : entropy < 60
        ? "Moderate"
        : entropy < 80
          ? "Strong"
          : "Very strong";

  const copyOne = async (pw: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(pw);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1500);
    } catch {}
  };

  return (
    <div className="panel">
      <div className="grid gap-4">
        <div className="grid gap-3 md:grid-cols-2">
          <label>
            Length: {length}
            <input
              type="range"
              min={8}
              max={128}
              value={length}
              onChange={(e) => setLength(Number(e.target.value))}
            />
          </label>
          <label>
            Quantity: {count}
            <input
              type="range"
              min={1}
              max={10}
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-4">
          <label style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <input
              type="checkbox"
              checked={useUpper}
              onChange={(e) => setUseUpper(e.target.checked)}
            />
            Uppercase (A–Z)
          </label>
          <label style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <input
              type="checkbox"
              checked={useLower}
              onChange={(e) => setUseLower(e.target.checked)}
            />
            Lowercase (a–z)
          </label>
          <label style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <input
              type="checkbox"
              checked={useNums}
              onChange={(e) => setUseNums(e.target.checked)}
            />
            Numbers (0–9)
          </label>
          <label style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <input
              type="checkbox"
              checked={useSyms}
              onChange={(e) => setUseSyms(e.target.checked)}
            />
            Symbols (!@#$)
          </label>
          <label style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <input
              type="checkbox"
              checked={excludeAmbiguous}
              onChange={(e) => setExcludeAmbiguous(e.target.checked)}
            />
            Exclude ambiguous (0, O, l, 1, I)
          </label>
        </div>

        <div className="flex items-center justify-between gap-4">
          <span style={{ fontSize: 14, fontWeight: 700 }}>
            Estimated strength: {strength} ({entropy} bits entropy)
          </span>
          <button type="button" className="primary" onClick={generate}>
            <RefreshCw size={16} /> Regenerate
          </button>
        </div>

        {error && <p role="status">{error}</p>}

        {passwords.length > 0 && (
          <div className="grid gap-2">
            {passwords.map((pw, i) => (
              <div
                key={i}
                className="flex items-center gap-2 justify-between"
                style={{
                  padding: "10px 12px",
                  border: "1px solid var(--line)",
                  borderRadius: 10,
                  background: "var(--base)",
                }}
              >
                <code
                  style={{
                    wordBreak: "break-all",
                    fontSize: 15,
                    fontWeight: 600,
                  }}
                >
                  {pw}
                </code>
                <button
                  type="button"
                  onClick={() => copyOne(pw, i)}
                  aria-label="Copy password"
                >
                  {copiedIdx === i ? <Check size={16} /> : <Copy size={16} />}
                  {copiedIdx === i ? "Copied" : "Copy"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
