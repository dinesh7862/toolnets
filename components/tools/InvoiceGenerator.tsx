"use client";
import { useState, useEffect, useMemo } from "react";
import { Plus, Trash2, Printer, Save, RotateCcw } from "lucide-react";

type Item = { desc: string; qty: number; price: number };
type Draft = {
  invoiceNo: string;
  issueDate: string;
  dueDate: string;
  currency: string;
  fromName: string;
  fromDetails: string;
  toName: string;
  toDetails: string;
  notes: string;
  taxPct: number;
  discountPct: number;
  items: Item[];
  logo: string;
};

const STORAGE_KEY = "toolnest_invoice_draft";
const CURRENCIES = ["USD", "EUR", "GBP", "INR", "AUD", "CAD"];

const defaultDraft = (): Draft => ({
  invoiceNo: "INV-001",
  issueDate: new Date().toISOString().slice(0, 10),
  dueDate: "",
  currency: "USD",
  fromName: "",
  fromDetails: "",
  toName: "",
  toDetails: "",
  notes: "Thank you for your business.",
  taxPct: 0,
  discountPct: 0,
  items: [{ desc: "Service or product", qty: 1, price: 100 }],
  logo: "",
});

export default function InvoiceGenerator() {
  const [draft, setDraft] = useState<Draft>(defaultDraft);
  const [status, setStatus] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setDraft({ ...defaultDraft(), ...JSON.parse(saved) });
    } catch {}
  }, []);

  const update = <K extends keyof Draft>(k: K, v: Draft[K]) =>
    setDraft((d) => ({ ...d, [k]: v }));

  const updateItem = (idx: number, patch: Partial<Item>) =>
    setDraft((d) => ({
      ...d,
      items: d.items.map((it, i) => (i === idx ? { ...it, ...patch } : it)),
    }));

  const totals = useMemo(() => {
    const subtotal = draft.items.reduce(
      (sum, it) => sum + (Number(it.qty) || 0) * (Number(it.price) || 0),
      0,
    );
    const discount = subtotal * ((Number(draft.discountPct) || 0) / 100);
    const taxable = Math.max(0, subtotal - discount);
    const tax = taxable * ((Number(draft.taxPct) || 0) / 100);
    return { subtotal, discount, tax, total: taxable + tax };
  }, [draft.items, draft.discountPct, draft.taxPct]);

  const fmt = (n: number) => `${draft.currency} ${n.toFixed(2)}`;

  const saveDraft = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
      setStatus("Draft saved on this device.");
    } catch {
      setStatus("Could not save draft (storage full or blocked).");
    }
  };

  const resetDraft = () => {
    const fresh = defaultDraft();
    setDraft(fresh);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
    setStatus("Draft cleared.");
  };

  const onLogo = (f: File | undefined) => {
    if (!f) return;
    if (!f.type.startsWith("image/") || f.size > 2 * 1024 * 1024) {
      setStatus("Choose an image logo under 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => update("logo", String(reader.result || ""));
    reader.readAsDataURL(f);
  };

  return (
    <div className="panel">
      <div className="grid gap-4">
        <div className="grid gap-3 md:grid-cols-4">
          <label>
            Invoice #
            <input
              type="text"
              value={draft.invoiceNo}
              onChange={(e) => update("invoiceNo", e.target.value)}
            />
          </label>
          <label>
            Issue date
            <input
              type="date"
              value={draft.issueDate}
              onChange={(e) => update("issueDate", e.target.value)}
            />
          </label>
          <label>
            Due date
            <input
              type="date"
              value={draft.dueDate}
              onChange={(e) => update("dueDate", e.target.value)}
            />
          </label>
          <label>
            Currency
            <select
              value={draft.currency}
              onChange={(e) => update("currency", e.target.value)}
            >
              {CURRENCIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        </div>

        <label>
          Business logo (optional, under 2 MB)
          <input type="file" accept="image/*" onChange={(e) => onLogo(e.target.files?.[0])} />
        </label>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="grid gap-2">
            <label>
              From (your business)
              <input
                type="text"
                placeholder="Company or your name"
                value={draft.fromName}
                onChange={(e) => update("fromName", e.target.value)}
              />
            </label>
            <textarea
              rows={3}
              placeholder="Address, email, phone, tax ID"
              value={draft.fromDetails}
              onChange={(e) => update("fromDetails", e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <label>
              Bill to (customer)
              <input
                type="text"
                placeholder="Client name"
                value={draft.toName}
                onChange={(e) => update("toName", e.target.value)}
              />
            </label>
            <textarea
              rows={3}
              placeholder="Client address, email"
              value={draft.toDetails}
              onChange={(e) => update("toDetails", e.target.value)}
            />
          </div>
        </div>

        <div className="grid gap-2">
          <strong>Line items</strong>
          {draft.items.map((it, idx) => (
            <div
              key={idx}
              className="grid gap-2 md:grid-cols-[1fr_90px_120px_auto] items-center"
            >
              <input
                type="text"
                placeholder="Description"
                value={it.desc}
                onChange={(e) => updateItem(idx, { desc: e.target.value })}
              />
              <input
                type="number"
                min={0}
                step="any"
                placeholder="Qty"
                value={it.qty}
                onChange={(e) => updateItem(idx, { qty: Number(e.target.value) })}
              />
              <input
                type="number"
                min={0}
                step="any"
                placeholder="Price"
                value={it.price}
                onChange={(e) =>
                  updateItem(idx, { price: Number(e.target.value) })
                }
              />
              <button
                type="button"
                aria-label="Remove item"
                disabled={draft.items.length === 1}
                onClick={() =>
                  update(
                    "items",
                    draft.items.filter((_, i) => i !== idx),
                  )
                }
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              update("items", [...draft.items, { desc: "", qty: 1, price: 0 }])
            }
          >
            <Plus size={16} /> Add item
          </button>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <label>
            Discount (%)
            <input
              type="number"
              min={0}
              max={100}
              step="any"
              value={draft.discountPct}
              onChange={(e) => update("discountPct", Number(e.target.value))}
            />
          </label>
          <label>
            Tax / GST (%)
            <input
              type="number"
              min={0}
              max={100}
              step="any"
              value={draft.taxPct}
              onChange={(e) => update("taxPct", Number(e.target.value))}
            />
          </label>
        </div>

        <label>
          Notes / payment terms
          <textarea
            rows={2}
            value={draft.notes}
            onChange={(e) => update("notes", e.target.value)}
          />
        </label>

        <div className="actions">
          <button type="button" className="primary" onClick={() => window.print()}>
            <Printer size={16} /> Print / Save PDF
          </button>
          <button type="button" onClick={saveDraft}>
            <Save size={16} /> Save draft
          </button>
          <button type="button" onClick={resetDraft}>
            <RotateCcw size={16} /> Reset
          </button>
        </div>
        {status && <p role="status">{status}</p>}

        <section
          aria-label="Invoice preview"
          style={{
            background: "#fff",
            color: "#111",
            border: "1px solid var(--line)",
            borderRadius: 12,
            padding: 24,
          }}
        >
          <div className="flex flex-wrap justify-between gap-4 items-start">
            <div>
              {draft.logo && (
                <img
                  src={draft.logo}
                  alt="Business logo"
                  style={{ maxHeight: 56, marginBottom: 8 }}
                />
              )}
              <h3 style={{ color: "#111", margin: 0 }}>INVOICE</h3>
              <p style={{ color: "#555" }}>#{draft.invoiceNo}</p>
            </div>
            <div style={{ textAlign: "right", fontSize: 13 }}>
              {draft.issueDate && <div>Issued: {draft.issueDate}</div>}
              {draft.dueDate && <div>Due: {draft.dueDate}</div>}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2" style={{ marginTop: 18 }}>
            <div style={{ fontSize: 13, whiteSpace: "pre-wrap" }}>
              <strong>From</strong>
              <div>{draft.fromName || "—"}</div>
              <div>{draft.fromDetails}</div>
            </div>
            <div style={{ fontSize: 13, whiteSpace: "pre-wrap" }}>
              <strong>Bill To</strong>
              <div>{draft.toName || "—"}</div>
              <div>{draft.toDetails}</div>
            </div>
          </div>

          <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 18, fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid #222", textAlign: "left" }}>
                <th style={{ padding: "8px 4px" }}>Description</th>
                <th style={{ padding: "8px 4px", textAlign: "right" }}>Qty</th>
                <th style={{ padding: "8px 4px", textAlign: "right" }}>Price</th>
                <th style={{ padding: "8px 4px", textAlign: "right" }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {draft.items.map((it, i) => (
                <tr key={i} style={{ borderBottom: "1px solid #e5e5e5" }}>
                  <td style={{ padding: "8px 4px" }}>{it.desc || "Item"}</td>
                  <td style={{ padding: "8px 4px", textAlign: "right" }}>{it.qty}</td>
                  <td style={{ padding: "8px 4px", textAlign: "right" }}>
                    {fmt(Number(it.price) || 0)}
                  </td>
                  <td style={{ padding: "8px 4px", textAlign: "right" }}>
                    {fmt((Number(it.qty) || 0) * (Number(it.price) || 0))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{ marginTop: 14, textAlign: "right", fontSize: 13 }}>
            <div>Subtotal: {fmt(totals.subtotal)}</div>
            {totals.discount > 0 && (
              <div>
                Discount ({draft.discountPct}%): -{fmt(totals.discount)}
              </div>
            )}
            {totals.tax > 0 && (
              <div>
                Tax ({draft.taxPct}%): {fmt(totals.tax)}
              </div>
            )}
            <div style={{ fontSize: 17, fontWeight: 800, marginTop: 6 }}>
              Total: {fmt(totals.total)}
            </div>
          </div>

          {draft.notes && (
            <p style={{ marginTop: 18, fontSize: 12, color: "#555", whiteSpace: "pre-wrap" }}>
              {draft.notes}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
