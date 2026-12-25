"use client";
import { useState, useEffect } from "react";
import {
  Layers,
  Star,
  Moon,
  Sun,
  Search,
  ChevronDown,
  ImageDown,
  Files,
  QrCode,
  WholeWord,
  Eraser,
  Braces,
  Calculator,
  FileImage,
  FileDown,
  Contact,
  Receipt,
  KeyRound,
  SquarePlay,
  Timer,
  MonitorPlay,
  Sparkles,
  FileUser,
  Percent,
  CalendarDays,
  ArrowLeftRight,
  Binary,
  Link,
  Hash,
  Captions,
  Pipette,
  Image as Picture,
  Scissors,
  Type,
  ArrowRight,
  Menu,
  X,
  ShieldCheck,
  Zap,
  UserRoundCheck,
} from "lucide-react";
import { tools, groups, slugify, Tool } from "../lib/registry";
const icons = {
  ImageDown,
  Files,
  QrCode,
  WholeWord,
  Eraser,
  Braces,
  Calculator,
  FileImage,
  FileDown,
  Contact,
  Receipt,
  KeyRound,
  SquarePlay,
  Timer,
  MonitorPlay,
  Sparkles,
  FileUser,
  Percent,
  CalendarDays,
  ArrowLeftRight,
  Binary,
  Link,
  Hash,
  Captions,
  Pipette,
  Scissors,
  Type,
};
export function Badge({ t }: { t: Tool }) {
  const Icon = icons[t.icon as keyof typeof icons];
  return (
    <span className={"badge tone" + [0, 1, 2, 3, 4, 5, 6, 7][t.id % 8]}>
      <Icon />
    </span>
  );
}
export function Logo() {
  return (
    <a className="logo" href="/">
      <span>
        <Layers size={23} strokeWidth={2.6} />
      </span>
      Toolnest
    </a>
  );
}
function read(k: string): string[] {
  try {
    return JSON.parse(localStorage.getItem(k) || "[]");
  } catch {
    return [];
  }
}
function save(k: string, v: string[]) {
  try {
    localStorage.setItem(k, JSON.stringify(v));
    window.dispatchEvent(new Event("updated"));
  } catch {}
}
function useList(k: string) {
  const [v, set] = useState<string[]>([]);
  useEffect(() => {
    function sync() {
      set(read(k));
    }
    sync();
    window.addEventListener("updated", sync);
    return () => window.removeEventListener("updated", sync);
  }, [k]);
  return v;
}
export function Favorite({ t, visit = false }: { t: Tool; visit?: boolean }) {
  const list = useList("favorites"),
    on = list.includes(t.slug);
  useEffect(() => {
    if (visit)
      save(
        "recent",
        [t.slug, ...read("recent").filter((s) => s !== t.slug)].slice(0, 8),
      );
  }, [visit, t.slug]);
  return (
    <button
      className="star"
      aria-label={"Favorite " + t.name}
      aria-pressed={on}
      onClick={() =>
        save(
          "favorites",
          on ? list.filter((s) => s !== t.slug) : [...list, t.slug],
        )
      }
    >
      <Star size={19} fill={on ? "currentColor" : "none"} />
    </button>
  );
}
export function Header() {
  const [dark, set] = useState(false),
    [menu, show] = useState(false),
    [banner, b] = useState(false);
  function theme(d: boolean) {
    set(d);
    document.documentElement.classList.toggle("dark", d);
  }
  useEffect(() => {
    theme(read("theme")[0] === "dark");
    b(!read("consent").length);
  }, []);
  return (
    <>
      <header>
        <div className="wrap flex items-center">
          <Logo />
          <nav className={menu ? "open" : ""} onClick={() => show(false)}>
            <a href="/all-tools/">All tools</a>
            <a href="/#categories">
              Categories <ChevronDown size={15} />
            </a>
            <a href="/about/">About</a>
          </nav>
          <a className="fav" href="/favorites/">
            <Star size={18} />
            <span>Favorites</span>
          </a>
          <button
            aria-label="Toggle theme"
            onClick={() => {
              theme(!dark);
              save("theme", [dark ? "light" : "dark"]);
            }}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
          <button
            className="menu"
            aria-label="Toggle navigation"
            aria-expanded={menu}
            onClick={() => show(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      {banner && (
        <aside className="consent">
          No tracking cookies. We save preferences and recent tools on this
          device. <a href="/privacy/">Privacy</a>{" "}
          <button
            onClick={() => {
              save("consent", ["essential"]);
              b(false);
            }}
          >
            Essential only
          </button>
        </aside>
      )}
    </>
  );
}
export function Cards({ items }: { items: Tool[] }) {
  return (
    <div className="cards">
      {items.map((t) => (
        <article key={t.slug}>
          <a href={"/tools/" + t.slug + "/"}>
            <Badge t={t} />
            <h3>{t.name}</h3>
            <p>{t.description}</p>
          </a>
          <Favorite t={t} />
        </article>
      ))}
    </div>
  );
}
function Art() {
  return (
    <div className="art" aria-hidden>
      <svg viewBox="0 0 440 300" className="orbit">
        <ellipse
          cx="219"
          cy="154"
          rx="209"
          ry="94"
          transform="rotate(-21 219 154)"
          stroke="#aaa0f3"
          strokeDasharray="5 6"
          fill="none"
        />
        {[
          [69, 87, 1],
          [359, 196, 0.8],
          [188, 260, 0.6],
          [301, 32, 0.55],
        ].map(([x, y, s]) => (
          <path
            key={x}
            transform={`translate(${x} ${y}) scale(${s})`}
            d="M0 -17Q2 -2 16 0Q2 2 0 17Q-2 2 -16 0Q-2 -2 0 -17"
            fill="#8263f9"
          />
        ))}
      </svg>
      <i>
        <Picture />
      </i>
      <i>
        <Braces />
      </i>
      <i>
        <Type />
      </i>
      <i>
        <Scissors />
      </i>
    </div>
  );
}
export function Directory({ mode = "home" }: { mode?: string }) {
  const [q, set] = useState(""),
    recent = useList("recent"),
    fav = useList("favorites");
  const home = mode === "home",
    pool =
      mode === "favorites" ? tools.filter((t) => fav.includes(t.slug)) : tools,
    results = pool.filter((t) =>
      q
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .every((w) => t.keywords.join(" ").toLowerCase().includes(w)),
    );
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "/" && document.activeElement?.tagName !== "INPUT") {
        e.preventDefault();
        document.querySelector("input")?.focus();
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  return (
    <>
      <section className={home ? "hero" : "plain"}>
        {home && <Art />}
        <h1>
          {home ? (
            <>
              Everyday tools.
              <br />
              <em>One simple place.</em>
            </>
          ) : mode === "favorites" ? (
            "Favorites"
          ) : (
            "All tools"
          )}
        </h1>
        {home && <p>Free online tools for files, text, numbers and more.</p>}
        <label className="search">
          <Search />
          <input
            type="search"
            aria-label="Search tools"
            placeholder={"Search " + tools.length + " free tools…"}
            value={q}
            onChange={(e) => set(e.target.value)}
          />
          <kbd>/</kbd>
        </label>
        {home && (
          <div className="perks">
            <span>
              <Zap />
              Always free
            </span>
            <span>
              <UserRoundCheck />
              No sign-up
            </span>
            <span>
              <ShieldCheck />
              Private by design
            </span>
          </div>
        )}
      </section>
      {q || !home ? (
        <>
          <h2 aria-live="polite">{results.length} tools</h2>
          <Cards items={results} />
          {!results.length && (
            <p>
              {!q
                ? "Select a star on any tool to save it here."
                : "Try another keyword."}
            </p>
          )}
        </>
      ) : (
        <>
          <div className="heading">
            <h2>Popular tools</h2>
            <a href="/all-tools/">
              View all tools <ArrowRight size={17} />
            </a>
          </div>
          <Cards items={tools.slice(0, 8)} />
          <h2 id="categories">Browse by category</h2>
          <div className="cards cats">
            {groups.map((g, i) => {
              const items = tools.filter((t) => t.cat === i);
              return items.length ? (
                <a key={g} href={"/category/" + slugify(g) + "/"}>
                  <Badge t={items[0]} />
                  <div>
                    <strong>{g}</strong>
                    <p>
                      {items.length} {items.length === 1 ? "tool" : "tools"}
                    </p>
                  </div>
                </a>
              ) : null;
            })}
          </div>
          <h2>Recently used by you</h2>
          {recent.length ? (
            <Cards
              items={recent.flatMap((s) => tools.filter((t) => t.slug === s))}
            />
          ) : (
            <p>Tools you open on this device will appear here.</p>
          )}
          <h2>Recently added</h2>
          <Cards items={tools.slice(-4).reverse()} />
        </>
      )}
    </>
  );
}
