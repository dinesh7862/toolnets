"use client";
import { useState, useEffect } from "react";
import { Plus, Trash2, Printer, Save, RotateCcw } from "lucide-react";

type Entry = { title: string; org: string; period: string; details: string };
type ResumeDraft = {
  template: "classic" | "modern";
  name: string;
  contact: string;
  summary: string;
  experience: Entry[];
  education: Entry[];
  skills: string;
  projects: string;
  certifications: string;
};

const STORAGE_KEY = "toolnest_resume_draft";

const defaultResume = (): ResumeDraft => ({
  template: "classic",
  name: "",
  contact: "",
  summary: "",
  experience: [{ title: "", org: "", period: "", details: "" }],
  education: [{ title: "", org: "", period: "", details: "" }],
  skills: "",
  projects: "",
  certifications: "",
});

export default function ResumeBuilder() {
  const [r, setR] = useState<ResumeDraft>(defaultResume);
  const [status, setStatus] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setR({ ...defaultResume(), ...JSON.parse(saved) });
    } catch {}
  }, []);

  const update = <K extends keyof ResumeDraft>(k: K, v: ResumeDraft[K]) =>
    setR((prev) => ({ ...prev, [k]: v }));

  const updateEntry = (
    key: "experience" | "education",
    idx: number,
    patch: Partial<Entry>,
  ) =>
    setR((prev) => ({
      ...prev,
      [key]: prev[key].map((e, i) => (i === idx ? { ...e, ...patch } : e)),
    }));

  const saveDraft = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(r));
      setStatus("Draft saved on this device.");
    } catch {
      setStatus("Could not save draft.");
    }
  };

  const reset = () => {
    setR(defaultResume());
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
    setStatus("Draft cleared.");
  };

  const accent = r.template === "modern" ? "#4f46e5" : "#111";

  return (
    <div className="panel">
      <div className="grid gap-4">
        <div className="flex flex-wrap gap-2 items-center">
          <span style={{ fontSize: 13, fontWeight: 700 }}>Template:</span>
          {(["classic", "modern"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => update("template", t)}
              className={r.template === t ? "primary" : ""}
              style={{
                padding: "6px 12px",
                borderRadius: 8,
                fontSize: 13,
                border: "1px solid var(--line)",
              }}
            >
              {t === "classic" ? "Classic ATS" : "Modern Clean"}
            </button>
          ))}
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <label>
            Full name
            <input
              type="text"
              value={r.name}
              onChange={(e) => update("name", e.target.value)}
            />
          </label>
          <label>
            Contact details (email, phone, city, links)
            <input
              type="text"
              value={r.contact}
              onChange={(e) => update("contact", e.target.value)}
            />
          </label>
        </div>

        <label>
          Professional summary
          <textarea
            rows={3}
            value={r.summary}
            onChange={(e) => update("summary", e.target.value)}
          />
        </label>

        <div className="grid gap-2">
          <strong>Experience</strong>
          {r.experience.map((e, i) => (
            <div
              key={i}
              className="grid gap-2"
              style={{ padding: 10, border: "1px solid var(--line)", borderRadius: 8 }}
            >
              <div className="grid gap-2 md:grid-cols-3">
                <input
                  type="text"
                  placeholder="Role / Title"
                  value={e.title}
                  onChange={(ev) =>
                    updateEntry("experience", i, { title: ev.target.value })
                  }
                />
                <input
                  type="text"
                  placeholder="Company"
                  value={e.org}
                  onChange={(ev) =>
                    updateEntry("experience", i, { org: ev.target.value })
                  }
                />
                <input
                  type="text"
                  placeholder="Period (e.g. 2022–Present)"
                  value={e.period}
                  onChange={(ev) =>
                    updateEntry("experience", i, { period: ev.target.value })
                  }
                />
              </div>
              <textarea
                rows={2}
                placeholder="Key achievements (one per line)"
                value={e.details}
                onChange={(ev) =>
                  updateEntry("experience", i, { details: ev.target.value })
                }
              />
              {r.experience.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    update(
                      "experience",
                      r.experience.filter((_, idx) => idx !== i),
                    )
                  }
                >
                  <Trash2 size={15} /> Remove
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              update("experience", [
                ...r.experience,
                { title: "", org: "", period: "", details: "" },
              ])
            }
          >
            <Plus size={16} /> Add experience
          </button>
        </div>

        <div className="grid gap-2">
          <strong>Education</strong>
          {r.education.map((e, i) => (
            <div
              key={i}
              className="grid gap-2"
              style={{ padding: 10, border: "1px solid var(--line)", borderRadius: 8 }}
            >
              <div className="grid gap-2 md:grid-cols-3">
                <input
                  type="text"
                  placeholder="Degree / Program"
                  value={e.title}
                  onChange={(ev) =>
                    updateEntry("education", i, { title: ev.target.value })
                  }
                />
                <input
                  type="text"
                  placeholder="Institution"
                  value={e.org}
                  onChange={(ev) =>
                    updateEntry("education", i, { org: ev.target.value })
                  }
                />
                <input
                  type="text"
                  placeholder="Year"
                  value={e.period}
                  onChange={(ev) =>
                    updateEntry("education", i, { period: ev.target.value })
                  }
                />
              </div>
              {r.education.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    update(
                      "education",
                      r.education.filter((_, idx) => idx !== i),
                    )
                  }
                >
                  <Trash2 size={15} /> Remove
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              update("education", [
                ...r.education,
                { title: "", org: "", period: "", details: "" },
              ])
            }
          >
            <Plus size={16} /> Add education
          </button>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <label>
            Skills
            <textarea
              rows={3}
              value={r.skills}
              onChange={(e) => update("skills", e.target.value)}
            />
          </label>
          <label>
            Projects (optional)
            <textarea
              rows={3}
              value={r.projects}
              onChange={(e) => update("projects", e.target.value)}
            />
          </label>
          <label>
            Certifications (optional)
            <textarea
              rows={3}
              value={r.certifications}
              onChange={(e) => update("certifications", e.target.value)}
            />
          </label>
        </div>

        <div className="actions">
          <button type="button" className="primary" onClick={() => window.print()}>
            <Printer size={16} /> Print / Save PDF
          </button>
          <button type="button" onClick={saveDraft}>
            <Save size={16} /> Save draft
          </button>
          <button type="button" onClick={reset}>
            <RotateCcw size={16} /> Reset
          </button>
        </div>
        {status && <p role="status">{status}</p>}

        <section
          aria-label="Resume preview"
          style={{
            background: "#fff",
            color: "#111",
            border: "1px solid var(--line)",
            borderRadius: 12,
            padding: 28,
            fontSize: 13,
            lineHeight: 1.5,
          }}
        >
          <h3 style={{ color: accent, fontSize: 22, margin: 0 }}>
            {r.name || "Your Name"}
          </h3>
          {r.contact && (
            <p style={{ color: "#444", marginTop: 4 }}>{r.contact}</p>
          )}
          <hr style={{ borderColor: accent, margin: "12px 0" }} />

          {r.summary && (
            <div style={{ marginBottom: 14 }}>
              <strong style={{ color: accent, letterSpacing: 1 }}>SUMMARY</strong>
              <p style={{ marginTop: 4, whiteSpace: "pre-wrap" }}>{r.summary}</p>
            </div>
          )}

          {r.experience.some((e) => e.title || e.org) && (
            <div style={{ marginBottom: 14 }}>
              <strong style={{ color: accent, letterSpacing: 1 }}>EXPERIENCE</strong>
              {r.experience
                .filter((e) => e.title || e.org)
                .map((e, i) => (
                  <div key={i} style={{ marginTop: 8 }}>
                    <div className="flex justify-between">
                      <strong>
                        {e.title}
                        {e.org ? ` — ${e.org}` : ""}
                      </strong>
                      <span style={{ color: "#555" }}>{e.period}</span>
                    </div>
                    {e.details && (
                      <div style={{ whiteSpace: "pre-wrap", marginTop: 2 }}>
                        {e.details}
                      </div>
                    )}
                  </div>
                ))}
            </div>
          )}

          {r.education.some((e) => e.title || e.org) && (
            <div style={{ marginBottom: 14 }}>
              <strong style={{ color: accent, letterSpacing: 1 }}>EDUCATION</strong>
              {r.education
                .filter((e) => e.title || e.org)
                .map((e, i) => (
                  <div key={i} style={{ marginTop: 6 }} className="flex justify-between">
                    <span>
                      <strong>{e.title}</strong>
                      {e.org ? ` — ${e.org}` : ""}
                    </span>
                    <span style={{ color: "#555" }}>{e.period}</span>
                  </div>
                ))}
            </div>
          )}

          {r.skills && (
            <div style={{ marginBottom: 12 }}>
              <strong style={{ color: accent, letterSpacing: 1 }}>SKILLS</strong>
              <p style={{ marginTop: 4, whiteSpace: "pre-wrap" }}>{r.skills}</p>
            </div>
          )}
          {r.projects && (
            <div style={{ marginBottom: 12 }}>
              <strong style={{ color: accent, letterSpacing: 1 }}>PROJECTS</strong>
              <p style={{ marginTop: 4, whiteSpace: "pre-wrap" }}>{r.projects}</p>
            </div>
          )}
          {r.certifications && (
            <div>
              <strong style={{ color: accent, letterSpacing: 1 }}>CERTIFICATIONS</strong>
              <p style={{ marginTop: 4, whiteSpace: "pre-wrap" }}>
                {r.certifications}
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
