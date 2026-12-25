"use client";
import { useState, useMemo } from "react";
import { ArrowLeftRight, Copy, Check } from "lucide-react";

type UnitDef = {
  label: string;
  toBase: (v: number) => number;
  fromBase: (v: number) => number;
};

type CategoryDef = {
  name: string;
  units: Record<string, UnitDef>;
  defaultFrom: string;
  defaultTo: string;
};

const linear = (label: string, factor: number): UnitDef => ({
  label,
  toBase: (v) => v * factor,
  fromBase: (v) => v / factor,
});

const CATEGORIES: Record<string, CategoryDef> = {
  length: {
    name: "Length",
    defaultFrom: "m",
    defaultTo: "ft",
    units: {
      mm: linear("Millimetre (mm)", 0.001),
      cm: linear("Centimetre (cm)", 0.01),
      m: linear("Metre (m)", 1),
      km: linear("Kilometre (km)", 1000),
      in: linear("Inch (in)", 0.0254),
      ft: linear("Foot (ft)", 0.3048),
      yd: linear("Yard (yd)", 0.9144),
      mi: linear("Mile (mi)", 1609.344),
      nmi: linear("Nautical mile (nmi)", 1852),
    },
  },
  weight: {
    name: "Weight / Mass",
    defaultFrom: "kg",
    defaultTo: "lb",
    units: {
      mg: linear("Milligram (mg)", 1e-6),
      g: linear("Gram (g)", 0.001),
      kg: linear("Kilogram (kg)", 1),
      t: linear("Metric tonne (t)", 1000),
      oz: linear("Ounce (oz)", 0.028349523125),
      lb: linear("Pound (lb)", 0.45359237),
      st: linear("Stone (st)", 6.35029318),
    },
  },
  temperature: {
    name: "Temperature",
    defaultFrom: "C",
    defaultTo: "F",
    units: {
      C: { label: "Celsius (°C)", toBase: (v) => v, fromBase: (v) => v },
      F: {
        label: "Fahrenheit (°F)",
        toBase: (v) => ((v - 32) * 5) / 9,
        fromBase: (v) => (v * 9) / 5 + 32,
      },
      K: {
        label: "Kelvin (K)",
        toBase: (v) => v - 273.15,
        fromBase: (v) => v + 273.15,
      },
    },
  },
  speed: {
    name: "Speed",
    defaultFrom: "kmh",
    defaultTo: "mph",
    units: {
      ms: linear("Metres/sec (m/s)", 1),
      kmh: linear("Kilometres/hour (km/h)", 1 / 3.6),
      mph: linear("Miles/hour (mph)", 0.44704),
      kn: linear("Knots (kn)", 0.5144444444),
      fps: linear("Feet/sec (ft/s)", 0.3048),
    },
  },
  area: {
    name: "Area",
    defaultFrom: "sqm",
    defaultTo: "sqft",
    units: {
      sqmm: linear("Square mm (mm²)", 1e-6),
      sqcm: linear("Square cm (cm²)", 1e-4),
      sqm: linear("Square m (m²)", 1),
      ha: linear("Hectare (ha)", 10000),
      sqkm: linear("Square km (km²)", 1e6),
      sqin: linear("Square inch (in²)", 0.00064516),
      sqft: linear("Square foot (ft²)", 0.09290304),
      sqyd: linear("Square yard (yd²)", 0.83612736),
      ac: linear("Acre (ac)", 4046.8564224),
      sqmi: linear("Square mile (mi²)", 2589988.110336),
    },
  },
  volume: {
    name: "Volume",
    defaultFrom: "L",
    defaultTo: "gal",
    units: {
      mL: linear("Millilitre (mL)", 0.001),
      L: linear("Litre (L)", 1),
      m3: linear("Cubic metre (m³)", 1000),
      tsp: linear("US Teaspoon (tsp)", 0.00492892159375),
      tbsp: linear("US Tablespoon (tbsp)", 0.01478676478125),
      floz: linear("US Fluid oz (fl oz)", 0.0295735295625),
      cup: linear("US Cup", 0.2365882365),
      pt: linear("US Pint (pt)", 0.473176473),
      qt: linear("US Quart (qt)", 0.946352946),
      gal: linear("US Gallon (gal)", 3.785411784),
    },
  },
  time: {
    name: "Time",
    defaultFrom: "hr",
    defaultTo: "min",
    units: {
      ms: linear("Millisecond (ms)", 0.001),
      s: linear("Second (s)", 1),
      min: linear("Minute (min)", 60),
      hr: linear("Hour (h)", 3600),
      d: linear("Day (d)", 86400),
      wk: linear("Week (wk)", 604800),
      yr: linear("Year (365d)", 31536000),
    },
  },
  pressure: {
    name: "Pressure",
    defaultFrom: "bar",
    defaultTo: "psi",
    units: {
      Pa: linear("Pascal (Pa)", 1),
      kPa: linear("Kilopascal (kPa)", 1000),
      bar: linear("Bar", 100000),
      atm: linear("Atmosphere (atm)", 101325),
      psi: linear("PSI", 6894.757293168),
      mmHg: linear("mmHg (Torr)", 133.322387415),
    },
  },
  energy: {
    name: "Energy",
    defaultFrom: "kcal",
    defaultTo: "kJ",
    units: {
      J: linear("Joule (J)", 1),
      kJ: linear("Kilojoule (kJ)", 1000),
      cal: linear("Calorie (cal)", 4.184),
      kcal: linear("Kilocalorie (kcal)", 4184),
      Wh: linear("Watt-hour (Wh)", 3600),
      kWh: linear("Kilowatt-hour (kWh)", 3600000),
      BTU: linear("BTU", 1055.05585262),
    },
  },
  power: {
    name: "Power",
    defaultFrom: "kW",
    defaultTo: "hp",
    units: {
      W: linear("Watt (W)", 1),
      kW: linear("Kilowatt (kW)", 1000),
      MW: linear("Megawatt (MW)", 1e6),
      hp: linear("Horsepower (hp)", 745.699871582),
    },
  },
  data: {
    name: "Data Storage",
    defaultFrom: "GB",
    defaultTo: "MB",
    units: {
      B: linear("Byte (B)", 1),
      KB: linear("Kilobyte (KB, 1000)", 1000),
      MB: linear("Megabyte (MB, 1000²)", 1e6),
      GB: linear("Gigabyte (GB, 1000³)", 1e9),
      TB: linear("Terabyte (TB, 1000⁴)", 1e12),
      KiB: linear("Kibibyte (KiB, 1024)", 1024),
      MiB: linear("Mebibyte (MiB, 1024²)", 1024 ** 2),
      GiB: linear("Gibibyte (GiB, 1024³)", 1024 ** 3),
      TiB: linear("Tebibyte (TiB, 1024⁴)", 1024 ** 4),
    },
  },
};

export default function UnitConverter() {
  const [catKey, setCatKey] = useState("length");
  const cat = CATEGORIES[catKey];
  const [fromUnit, setFromUnit] = useState(cat.defaultFrom);
  const [toUnit, setToUnit] = useState(cat.defaultTo);
  const [inputVal, setInputVal] = useState("1");
  const [precision, setPrecision] = useState(6);
  const [copied, setCopied] = useState(false);

  const changeCategory = (key: string) => {
    setCatKey(key);
    setFromUnit(CATEGORIES[key].defaultFrom);
    setToUnit(CATEGORIES[key].defaultTo);
  };

  const result = useMemo(() => {
    const num = Number(inputVal);
    if (inputVal.trim() === "" || Number.isNaN(num)) return "";
    const base = cat.units[fromUnit].toBase(num);
    const out = cat.units[toUnit].fromBase(base);
    if (!Number.isFinite(out)) return "Invalid";
    return Number(out.toPrecision(precision)).toString();
  }, [cat, fromUnit, toUnit, inputVal, precision]);

  const swap = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
    if (result && result !== "Invalid") setInputVal(result);
  };

  const copyResult = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(`${result} ${toUnit}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  return (
    <div className="panel">
      <div className="grid gap-4">
        <div className="flex flex-wrap gap-2">
          {Object.entries(CATEGORIES).map(([k, v]) => (
            <button
              key={k}
              type="button"
              onClick={() => changeCategory(k)}
              className={catKey === k ? "primary" : ""}
              style={{
                padding: "6px 12px",
                borderRadius: 8,
                fontSize: 13,
                border: "1px solid var(--line)",
              }}
            >
              {v.name}
            </button>
          ))}
        </div>

        <div className="grid gap-3 md:grid-cols-[1fr_auto_1fr] items-end">
          <label>
            From
            <select
              value={fromUnit}
              onChange={(e) => setFromUnit(e.target.value)}
            >
              {Object.entries(cat.units).map(([k, u]) => (
                <option key={k} value={k}>
                  {u.label}
                </option>
              ))}
            </select>
            <input
              type="number"
              step="any"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="Enter value"
            />
          </label>

          <button
            type="button"
            onClick={swap}
            aria-label="Swap units"
            style={{
              padding: "10px 14px",
              borderRadius: 10,
              border: "1px solid var(--line)",
            }}
          >
            <ArrowLeftRight size={18} />
          </button>

          <label>
            To
            <select value={toUnit} onChange={(e) => setToUnit(e.target.value)}>
              {Object.entries(cat.units).map(([k, u]) => (
                <option key={k} value={k}>
                  {u.label}
                </option>
              ))}
            </select>
            <input type="text" readOnly value={result} placeholder="Result" />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <label style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            Precision ({precision} significant digits)
            <input
              type="range"
              min={2}
              max={12}
              value={precision}
              onChange={(e) => setPrecision(Number(e.target.value))}
            />
          </label>
          <div className="actions">
            <button type="button" onClick={copyResult} disabled={!result}>
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? "Copied" : "Copy"}
            </button>
            <button type="button" onClick={() => setInputVal("1")}>
              Reset
            </button>
          </div>
        </div>

        {result && (
          <p role="status" style={{ fontWeight: 700, fontSize: 16 }}>
            {inputVal} {fromUnit} = {result} {toUnit}
          </p>
        )}
      </div>
    </div>
  );
}
