"use client";

import { type CSSProperties, type ReactNode, useMemo, useRef, useState } from "react";
import { JsonLens } from "@jsonlens/react";
import type { IconStyle } from "@jsonlens/react";
import type { LensController } from "@jsonlens/core";
import { getTheme, themes } from "@jsonlens/themes";

const SAMPLES: Record<string, unknown> = {
  Simple: { name: "Ada", age: 36, active: true, tags: ["math", "engine"], website: null },
  Nested: {
    users: [
      { id: 1, name: "Ada", roles: ["admin"], meta: { lastLogin: "2026-01-01" } },
      { id: 2, name: "Bob", roles: ["viewer", "editor"], meta: { lastLogin: null } },
    ],
    meta: { count: 2, nested: { deep: { deeper: { value: 42, flag: false } } } },
  },
  "Large (1k)": Array.from({ length: 250 }, (_, i) => ({
    id: i,
    label: `item-${i}`,
    ok: i % 2 === 0,
    score: Math.round((i * 37) % 100),
  })),
};

const THEME_NAMES = Object.keys(themes);
const ICON_STYLES: IconStyle[] = ["triangle", "circle", "square"];
type Tab = "preview" | "code" | "json";

interface Props {
  theme: string;
  height: number;
  fontSize: number;
  defaultExpandDepth: number;
  sortKeys: boolean;
  indentWidth: number;
  iconStyle: IconStyle;
  displayDataTypes: boolean;
  displaySize: boolean;
  quotesOnKeys: boolean;
  collapseStringsAfterLength: number;
  rootName: string; // "" = hidden (false)
  enableClipboard: boolean;
  search: boolean;
  overscan: number;
}

const DEFAULTS: Props = {
  theme: "github",
  height: 400,
  fontSize: 13,
  defaultExpandDepth: 1,
  sortKeys: false,
  indentWidth: 16,
  iconStyle: "triangle",
  displayDataTypes: false,
  displaySize: true,
  quotesOnKeys: false,
  collapseStringsAfterLength: 0,
  rootName: "",
  enableClipboard: true,
  search: true,
  overscan: 8,
};

/** Build the <JsonLens> snippet, omitting props left at default. */
function generateCode(p: Props): string {
  const L: string[] = ["  data={data}"];
  const add = (s: string) => L.push("  " + s);
  if (p.theme !== DEFAULTS.theme) add(`theme="${p.theme}"`);
  if (p.height !== DEFAULTS.height) add(`height={${p.height}}`);
  if (p.fontSize !== DEFAULTS.fontSize) add(`fontSize={${p.fontSize}}`);
  if (p.defaultExpandDepth !== DEFAULTS.defaultExpandDepth)
    add(`defaultExpandDepth={${p.defaultExpandDepth}}`);
  if (p.sortKeys) add(`sortKeys`);
  if (p.indentWidth !== DEFAULTS.indentWidth) add(`indentWidth={${p.indentWidth}}`);
  if (p.iconStyle !== DEFAULTS.iconStyle) add(`iconStyle="${p.iconStyle}"`);
  if (p.displayDataTypes) add(`displayDataTypes`);
  if (!p.displaySize) add(`displaySize={false}`);
  if (p.quotesOnKeys) add(`quotesOnKeys`);
  if (p.collapseStringsAfterLength > 0)
    add(`collapseStringsAfterLength={${p.collapseStringsAfterLength}}`);
  if (p.rootName !== "") add(`rootName="${p.rootName}"`);
  if (!p.enableClipboard) add(`enableClipboard={false}`);
  if (!p.search) add(`search={false}`);
  if (p.overscan !== DEFAULTS.overscan) add(`overscan={${p.overscan}}`);
  return `import { JsonLens } from "@jsonlens/react";\n\n<JsonLens\n${L.join("\n")}\n/>`;
}

export default function Page() {
  const [text, setText] = useState(() => JSON.stringify(SAMPLES.Nested, null, 2));
  const [p, setP] = useState<Props>({ ...DEFAULTS, theme: "dracula", height: 560 });
  const [tab, setTab] = useState<Tab>("preview");
  const [toast, setToast] = useState<string | null>(null);
  const controllerRef = useRef<LensController | null>(null);
  const [nodeCount, setNodeCount] = useState(0);

  const set = <K extends keyof Props>(k: K, v: Props[K]) => setP((prev) => ({ ...prev, [k]: v }));

  const parsed = useMemo(() => {
    try {
      return { data: JSON.parse(text) as unknown, error: null as string | null };
    } catch (e) {
      return { data: null, error: (e as Error).message };
    }
  }, [text]);

  const c = palette(getTheme(p.theme).dark);
  const code = generateCode(p);
  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 1800);
  };

  return (
    <div style={{ minHeight: "100vh", background: c.pageBg, color: c.pageFg }}>
      <header
        style={{
          padding: "14px 20px",
          borderBottom: `1px solid ${c.border}`,
          display: "flex",
          alignItems: "baseline",
          gap: 12,
        }}
      >
        <strong style={{ fontSize: 18 }}>JSONLens</strong>
        <span style={{ fontSize: 12, opacity: 0.6 }}>playground · beta harness</span>
        <span style={{ marginLeft: "auto", fontSize: 12, opacity: 0.6 }}>
          {nodeCount.toLocaleString()} nodes
        </span>
      </header>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "300px 1fr",
          minHeight: "calc(100vh - 49px)",
        }}
      >
        {/* ---- Props panel ---- */}
        <aside
          style={{
            borderRight: `1px solid ${c.border}`,
            padding: 16,
            overflowY: "auto",
            background: c.panelBg,
          }}
        >
          <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 12 }}>
            &lt;JsonLens /&gt; Props
          </div>

          <Group title="Appearance">
            <Row label="theme">
              <select value={p.theme} onChange={(e) => set("theme", e.target.value)} style={inp(c)}>
                {THEME_NAMES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </Row>
            <Row label="iconStyle">
              <select
                value={p.iconStyle}
                onChange={(e) => set("iconStyle", e.target.value as IconStyle)}
                style={inp(c)}
              >
                {ICON_STYLES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </Row>
            <Slider
              label="fontSize"
              min={11}
              max={22}
              value={p.fontSize}
              onChange={(v) => set("fontSize", v)}
              suffix="px"
            />
            <Slider
              label="indentWidth"
              min={8}
              max={40}
              value={p.indentWidth}
              onChange={(v) => set("indentWidth", v)}
              suffix="px"
            />
            <Num
              label="height"
              min={200}
              max={900}
              step={40}
              value={p.height}
              onChange={(v) => set("height", v)}
              c={c}
            />
          </Group>

          <Group title="Structure">
            <Num
              label="defaultExpandDepth"
              min={0}
              max={20}
              value={p.defaultExpandDepth}
              onChange={(v) => set("defaultExpandDepth", v)}
              c={c}
            />
            <Toggle label="sortKeys" checked={p.sortKeys} onChange={(v) => set("sortKeys", v)} />
            <Row label="rootName (empty = hidden)">
              <input
                value={p.rootName}
                onChange={(e) => set("rootName", e.target.value)}
                placeholder="hidden"
                style={inp(c)}
              />
            </Row>
          </Group>

          <Group title="Display">
            <Toggle
              label="displayDataTypes"
              checked={p.displayDataTypes}
              onChange={(v) => set("displayDataTypes", v)}
            />
            <Toggle
              label="displaySize"
              checked={p.displaySize}
              onChange={(v) => set("displaySize", v)}
            />
            <Toggle
              label="quotesOnKeys"
              checked={p.quotesOnKeys}
              onChange={(v) => set("quotesOnKeys", v)}
            />
            <Num
              label="collapseStringsAfterLength"
              min={0}
              max={200}
              step={5}
              value={p.collapseStringsAfterLength}
              onChange={(v) => set("collapseStringsAfterLength", v)}
              c={c}
            />
          </Group>

          <Group title="Interaction">
            <Toggle
              label="enableClipboard"
              checked={p.enableClipboard}
              onChange={(v) => set("enableClipboard", v)}
            />
            <Toggle label="search" checked={p.search} onChange={(v) => set("search", v)} />
            <Num
              label="overscan"
              min={0}
              max={50}
              value={p.overscan}
              onChange={(v) => set("overscan", v)}
              c={c}
            />
          </Group>

          <Group title="Actions">
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button onClick={() => controllerRef.current?.expandAll()} style={btn(c)}>
                Expand all
              </button>
              <button onClick={() => controllerRef.current?.collapseAll()} style={btn(c)}>
                Collapse all
              </button>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
              {Object.keys(SAMPLES).map((name) => (
                <button
                  key={name}
                  onClick={() => setText(JSON.stringify(SAMPLES[name], null, 2))}
                  style={btn(c)}
                >
                  {name}
                </button>
              ))}
            </div>
          </Group>
        </aside>

        {/* ---- Main: tabs ---- */}
        <main
          style={{ padding: 16, display: "flex", flexDirection: "column", gap: 12, minWidth: 0 }}
        >
          <div style={{ display: "flex", gap: 4 }}>
            {(["preview", "code", "json"] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                style={{
                  ...btn(c),
                  background: tab === t ? c.accent : "transparent",
                  color: tab === t ? "#fff" : c.pageFg,
                  borderColor: tab === t ? c.accent : c.border,
                  textTransform: "capitalize",
                }}
              >
                {t}
              </button>
            ))}
          </div>

          {tab === "preview" &&
            (parsed.data !== null ? (
              <JsonLens
                data={parsed.data}
                theme={p.theme}
                height={p.height}
                fontSize={p.fontSize}
                defaultExpandDepth={p.defaultExpandDepth}
                sortKeys={p.sortKeys}
                indentWidth={p.indentWidth}
                iconStyle={p.iconStyle}
                displayDataTypes={p.displayDataTypes}
                displaySize={p.displaySize}
                quotesOnKeys={p.quotesOnKeys}
                collapseStringsAfterLength={p.collapseStringsAfterLength}
                rootName={p.rootName === "" ? false : p.rootName}
                enableClipboard={p.enableClipboard}
                search={p.search}
                overscan={p.overscan}
                onReady={(ctrl) => {
                  controllerRef.current = ctrl;
                  setNodeCount(ctrl.store.getState().doc.nodeCount);
                }}
                onCopy={(kind, t) =>
                  flash(`Copied ${kind}: ${t.length > 40 ? t.slice(0, 40) + "…" : t}`)
                }
              />
            ) : (
              <div
                style={{
                  padding: 24,
                  opacity: 0.6,
                  border: `1px dashed ${c.border}`,
                  borderRadius: 8,
                }}
              >
                Fix the JSON to preview…
              </div>
            ))}

          {tab === "code" && (
            <div style={{ position: "relative" }}>
              <button
                onClick={() => {
                  void navigator.clipboard?.writeText(code);
                  flash("Copied code");
                }}
                style={{ ...btn(c), position: "absolute", top: 8, right: 8 }}
              >
                Copy
              </button>
              <pre
                style={{
                  margin: 0,
                  padding: 16,
                  background: c.panelBg,
                  border: `1px solid ${c.border}`,
                  borderRadius: 8,
                  overflow: "auto",
                  fontFamily: "ui-monospace, Menlo, monospace",
                  fontSize: 13,
                  lineHeight: 1.6,
                }}
              >
                {code}
              </pre>
            </div>
          )}

          {tab === "json" && (
            <>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                spellCheck={false}
                placeholder="Paste JSON here…"
                style={{
                  width: "100%",
                  height: p.height,
                  fontFamily: "ui-monospace, Menlo, monospace",
                  fontSize: 13,
                  lineHeight: 1.5,
                  padding: 12,
                  background: c.panelBg,
                  color: c.pageFg,
                  border: `1px solid ${c.border}`,
                  borderRadius: 8,
                  resize: "vertical",
                  boxSizing: "border-box",
                  outline: "none",
                }}
              />
              {parsed.error && (
                <p style={{ color: "#f85149", fontFamily: "monospace", fontSize: 12, margin: 0 }}>
                  ⚠ {parsed.error}
                </p>
              )}
            </>
          )}

          <p style={{ fontSize: 12, opacity: 0.55, margin: 0 }}>
            Click row to select · ▶ expand · ↑ ↓ Enter Backspace · ⌘/Ctrl+F search · ⌘/Ctrl+C copy
            value · ⌘/Ctrl+Shift+C copy path.
          </p>
        </main>
      </div>

      {toast && (
        <div
          role="status"
          style={{
            position: "fixed",
            bottom: 20,
            left: "50%",
            transform: "translateX(-50%)",
            padding: "8px 16px",
            background: "#111",
            color: "#fff",
            borderRadius: 8,
            fontSize: 13,
            fontFamily: "monospace",
            boxShadow: "0 4px 16px rgba(0,0,0,0.3)",
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}

/* ---------- palette + tiny controls ---------- */

interface C {
  pageBg: string;
  pageFg: string;
  panelBg: string;
  border: string;
  accent: string;
}
function palette(dark: boolean): C {
  return dark
    ? {
        pageBg: "#0d1117",
        pageFg: "#e6edf3",
        panelBg: "#161b22",
        border: "#30363d",
        accent: "#e5397e",
      }
    : {
        pageBg: "#f6f8fa",
        pageFg: "#1f2328",
        panelBg: "#ffffff",
        border: "#d0d7de",
        accent: "#e5397e",
      };
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <div
        style={{
          fontSize: 11,
          fontWeight: 600,
          letterSpacing: 0.6,
          textTransform: "uppercase",
          opacity: 0.55,
          marginBottom: 8,
        }}
      >
        {title}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>{children}</div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label style={{ display: "grid", gap: 4 }}>
      <code style={{ fontSize: 12, opacity: 0.85 }}>{label}</code>
      {children}
    </label>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label
      style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}
    >
      <code style={{ fontSize: 12, opacity: 0.85 }}>{label}</code>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

function Num({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  c,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step?: number;
  c: C;
}) {
  return (
    <Row label={label}>
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={inp(c)}
      />
    </Row>
  );
}

function Slider({
  label,
  value,
  onChange,
  min,
  max,
  suffix,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  suffix?: string;
}) {
  return (
    <Row label={label}>
      <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <input
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          style={{ flex: 1 }}
        />
        <code style={{ fontSize: 11, opacity: 0.7, width: 34 }}>
          {value}
          {suffix}
        </code>
      </span>
    </Row>
  );
}

function inp(c: C): CSSProperties {
  return {
    width: "100%",
    padding: "5px 8px",
    border: `1px solid ${c.border}`,
    borderRadius: 6,
    background: "transparent",
    color: c.pageFg,
    fontSize: 13,
    boxSizing: "border-box",
  };
}

function btn(c: C): CSSProperties {
  return {
    padding: "5px 12px",
    border: `1px solid ${c.border}`,
    borderRadius: 6,
    background: "transparent",
    color: c.pageFg,
    cursor: "pointer",
    fontSize: 13,
  };
}
