import type { VisualSpec } from "@/lib/domain/types";

const INK = "#26231F";
const MUTED = "#6F675F";
const AMBER = "#E0A14A";
const TEAL = "#2F7D74";
const CORAL = "#E08B78";
const INDIGO = "#3E4E86";
const EMPTY = "#E7E1D6";
const PAPER = "#FFFDF8";
const LANE = [AMBER, TEAL, CORAL, INDIGO];

export function MathVisual({ visual, className = "" }: { visual: VisualSpec; className?: string }) {
  return (
    <div className={`flex h-full min-h-0 w-full items-center justify-center overflow-hidden rounded-2xl bg-[#F4EFE6] ${className}`}>
      <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid meet" className="h-full w-full" role="img" aria-label={caption(visual)}>
        {visual.kind === "fraction-bars" && <FractionBars visual={visual} />}
        {visual.kind === "number-line" && <NumberLine visual={visual} />}
        {visual.kind === "place-value" && <PlaceValue visual={visual} />}
        {visual.kind === "area" && <AreaBox visual={visual} />}
        {visual.kind === "balance" && <Balance visual={visual} />}
        {visual.kind === "percent" && <PercentBar visual={visual} />}
        {visual.kind === "tape" && <Tape visual={visual} />}
        {visual.kind === "expression" && <Expression visual={visual} />}
      </svg>
    </div>
  );
}

function FractionBars({ visual }: { visual: Extract<VisualSpec, { kind: "fraction-bars" }> }) {
  const bars = visual.bars.slice(0, 3);
  const col = 640 / bars.length;
  return (
    <g>
      {bars.map((bar, index) => {
        const color = LANE[index % LANE.length];
        const cx = col * index + col / 2;
        const pie = Math.min(78, col * 0.28);
        return (
          <g key={`${bar.label}-${index}`}>
            <text x={cx} y="36" textAnchor="middle" fontSize="26" fontWeight="700" fill={INK}>{bar.label}</text>
            <Pie cx={cx} cy={128} r={pie} total={bar.total} filled={bar.filled} color={color} />
            <Bar x={cx - pie} y={128 + pie + 28} width={pie * 2} total={bar.total} filled={bar.filled} color={color} />
            <text x={cx} y={128 + pie + 78} textAnchor="middle" fontSize="18" fill={MUTED}>
              {bar.filled} of {bar.total}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function Pie({ cx, cy, r, total, filled, color }: { cx: number; cy: number; r: number; total: number; filled: number; color: string }) {
  const slices = Math.max(total, 1);
  return (
    <g>
      {Array.from({ length: slices }, (_, piece) => (
        <path
          key={piece}
          className="viz-cell"
          d={slicePath(cx, cy, r, piece / slices, (piece + 1) / slices)}
          fill={piece < filled ? color : EMPTY}
          stroke={PAPER}
          strokeWidth="3"
        />
      ))}
    </g>
  );
}

function Bar({ x, y, width, total, filled, color }: { x: number; y: number; width: number; total: number; filled: number; color: string }) {
  const cell = width / Math.max(total, 1);
  return (
    <g>
      {Array.from({ length: total }, (_, piece) => (
        <rect
          key={piece}
          className="viz-cell"
          x={x + piece * cell + 1.5}
          y={y}
          width={Math.max(cell - 3, 2)}
          height="28"
          rx="6"
          fill={piece < filled ? color : EMPTY}
        />
      ))}
    </g>
  );
}

function NumberLine({ visual }: { visual: Extract<VisualSpec, { kind: "number-line" }> }) {
  const span = visual.max - visual.min || 1;
  const xFor = (value: number) => 56 + ((value - visual.min) / span) * 528;
  const ticks = Math.max(visual.ticks, 2);
  const y = visual.hops?.length ? 268 : 188;
  const showEvery = ticks > 8 ? 2 : 1;
  return (
    <g>
      {visual.hops?.map((hop, index) => {
        const lane = hop.lane ?? 0;
        const color = LANE[lane % LANE.length];
        const x1 = xFor(hop.from);
        const x2 = xFor(hop.to);
        const lift = 36 + lane * 34 + Math.min(48, Math.abs(x2 - x1) * 0.12);
        const mid = (x1 + x2) / 2;
        return (
          <g key={`${hop.from}-${hop.to}-${index}`}>
            <path className="viz-hop" d={`M ${x1} ${y} Q ${mid} ${y - lift} ${x2} ${y}`} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" />
            <text x={mid} y={y - lift - 6} textAnchor="middle" fontSize="16" fontWeight="700" fill={color}>
              {trimNumber(hop.to - hop.from)}
            </text>
          </g>
        );
      })}
      <line x1="48" y1={y} x2="592" y2={y} stroke={INK} strokeWidth="4" strokeLinecap="round" />
      {Array.from({ length: ticks + 1 }, (_, index) => {
        const value = visual.min + (span * index) / ticks;
        const x = xFor(value);
        const label = index % showEvery === 0 || visual.highlights.includes(value);
        return (
          <g key={index}>
            <line x1={x} y1={y - 10} x2={x} y2={y + 10} stroke={INK} strokeWidth="2.5" />
            {label && (
              <text x={x} y={y + 36} textAnchor="middle" fontSize="18" fill={MUTED}>
                {trimNumber(value)}
              </text>
            )}
          </g>
        );
      })}
      {visual.highlights.map((value) => (
        <g key={value}>
          <circle className="viz-land" cx={xFor(value)} cy={y} r="16" fill={CORAL} />
          <text x={xFor(value)} y={y + 6} textAnchor="middle" fontSize="16" fontWeight="700" fill={PAPER}>
            {trimNumber(value)}
          </text>
        </g>
      ))}
    </g>
  );
}

function PlaceValue({ visual }: { visual: Extract<VisualSpec, { kind: "place-value" }> }) {
  const places = visual.places;
  const rows = visual.rows.slice(0, 2);
  const card = Math.min(92, 460 / Math.max(places.length, 1));
  const rowGap = rows.length > 1 ? 118 : 0;
  const originY = rows.length > 1 ? 78 : 96;
  return (
    <g>
      {rows.map((row, rowIndex) => {
        const y = originY + rowIndex * rowGap;
        const total = card * places.length + 28;
        const x0 = (640 - total) / 2;
        const split = places.findIndex((place) => place === "tenths");
        return (
          <g key={rowIndex}>
            {places.map((place, index) => {
              const hot = row.hot === index;
              const x = x0 + index * card + (split > 0 && index >= split ? 28 : 0);
              return (
                <g key={place}>
                  {rowIndex === 0 && (
                    <text x={x + card / 2 - 4} y="42" textAnchor="middle" fontSize="16" fill={hot ? AMBER : MUTED}>
                      {place}
                    </text>
                  )}
                  <rect className="viz-cell" x={x} y={y} width={card - 10} height="84" rx="16" fill={hot ? "#F8E7C8" : PAPER} stroke={hot ? AMBER : EMPTY} strokeWidth={hot ? 4 : 2} />
                  <text x={x + (card - 10) / 2} y={y + 56} textAnchor="middle" fontSize="40" fontWeight="700" fill={hot ? "#8A5A12" : INDIGO}>
                    {row.digits[index] ?? ""}
                  </text>
                </g>
              );
            })}
            {split > 0 && (
              <circle cx={x0 + split * card + 8} cy={y + 62} r="5" fill={INK} />
            )}
          </g>
        );
      })}
    </g>
  );
}

function AreaBox({ visual }: { visual: Extract<VisualSpec, { kind: "area" }> }) {
  if (visual.depth != null) return <Prism visual={visual} />;
  const cols = Math.max(1, Math.round(visual.width));
  const rows = Math.max(1, Math.round(visual.height));
  const cell = Math.min(64, 420 / cols, 210 / rows);
  const gridW = cell * cols;
  const gridH = cell * rows;
  const x0 = (640 - gridW) / 2 + 16;
  const y0 = 70 + (200 - gridH) / 2;
  return (
    <g>
      <text x="320" y="40" textAnchor="middle" fontSize="26" fontWeight="700" fill={INK}>{visual.label}</text>
      {Array.from({ length: rows }, (_, row) =>
        Array.from({ length: cols }, (_, col) => (
          <rect
            key={`${row}-${col}`}
            className="viz-cell"
            x={x0 + col * cell + 2}
            y={y0 + row * cell + 2}
            width={cell - 4}
            height={cell - 4}
            rx="6"
            fill={(row + col) % 2 === 0 ? TEAL : "#7DABA3"}
          />
        )),
      )}
      <Dimension x1={x0} y1={y0 + gridH + 28} x2={x0 + gridW} y2={y0 + gridH + 28} label={String(visual.width)} />
      <Dimension x1={x0 - 28} y1={y0 + gridH} x2={x0 - 28} y2={y0} label={String(visual.height)} />
    </g>
  );
}

function Prism({ visual }: { visual: Extract<VisualSpec, { kind: "area" }> }) {
  const w = Math.max(visual.width, 1);
  const h = Math.max(visual.height, 1);
  const d = Math.max(visual.depth ?? 1, 1);
  const s = Math.min(36, 250 / (w + d), 180 / (h + (w + d) * 0.5));
  const p = (x: number, y: number, z: number) => {
    const sx = 330 + (x - z) * s;
    const sy = 250 - y * s + (x + z) * s * 0.42;
    return `${sx},${sy}`;
  };
  const face = (points: string, fill: string) => <polygon className="viz-cell" points={points} fill={fill} stroke="#FFFDF8" strokeWidth="3" strokeLinejoin="round" />;
  return (
    <g>
      <text x="320" y="42" textAnchor="middle" fontSize="26" fontWeight="700" fill={INK}>{visual.label}</text>
      {face(`${p(0, h, 0)} ${p(w, h, 0)} ${p(w, h, d)} ${p(0, h, d)}`, "#F6E3C0")}
      {face(`${p(w, 0, 0)} ${p(w, h, 0)} ${p(w, h, d)} ${p(w, 0, d)}`, TEAL)}
      {face(`${p(0, 0, d)} ${p(w, 0, d)} ${p(w, h, d)} ${p(0, h, d)}`, CORAL)}
      <text x={pointX(p(w / 2, 0, d))} y={pointY(p(w / 2, 0, d)) + 28} textAnchor="middle" fontSize="20" fontWeight="700" fill={INDIGO}>{trimNumber(w)}</text>
      <text x={pointX(p(w, h / 2, d)) + 18} y={pointY(p(w, h / 2, d))} fontSize="20" fontWeight="700" fill={TEAL}>{trimNumber(h)}</text>
      <text x={pointX(p(w, h, d / 2))} y={pointY(p(w, h, d / 2)) - 10} textAnchor="middle" fontSize="20" fontWeight="700" fill="#8A5A12">{trimNumber(d)}</text>
    </g>
  );
}

function Balance({ visual }: { visual: Extract<VisualSpec, { kind: "balance" }> }) {
  return (
    <g>
      <ellipse cx="320" cy="312" rx="78" ry="14" fill="#E7DCCB" />
      <rect x="308" y="176" width="24" height="132" rx="8" fill="#A3523A" />
      <g className="viz-sway">
        <line x1="96" y1="168" x2="544" y2="168" stroke="#5C3A32" strokeWidth="8" strokeLinecap="round" />
        <Pan x={150} label={visual.left} color={AMBER} />
        <Pan x={490} label={visual.right} color={TEAL} />
        <polygon points="320,148 302,176 338,176" fill={AMBER} />
      </g>
    </g>
  );
}

function Pan({ x, label, color }: { x: number; label: string; color: string }) {
  return (
    <g>
      <line x1={x - 46} y1="168" x2={x - 46} y2="214" stroke="#5C3A32" strokeWidth="3" />
      <line x1={x + 46} y1="168" x2={x + 46} y2="214" stroke="#5C3A32" strokeWidth="3" />
      <path d={`M ${x - 58} 214 Q ${x} 262 ${x + 58} 214`} fill={color} opacity="0.9" />
      <text x={x} y="198" textAnchor="middle" fontSize="26" fontWeight="700" fill={INK}>{label}</text>
    </g>
  );
}

function PercentBar({ visual }: { visual: Extract<VisualSpec, { kind: "percent" }> }) {
  const filled = Math.max(0, Math.min(100, visual.filled));
  const cells = 10;
  const width = 52;
  const x0 = (640 - cells * width) / 2;
  return (
    <g>
      <text x="320" y="64" textAnchor="middle" fontSize="40" fontWeight="700" fill={INDIGO}>{trimNumber(filled)}%</text>
      {Array.from({ length: cells }, (_, index) => {
        const start = index * 10;
        const amount = Math.max(0, Math.min(10, filled - start)) / 10;
        return (
          <g key={index}>
            <rect className="viz-cell" x={x0 + index * width} y="128" width="44" height="96" rx="12" fill={EMPTY} />
            {amount > 0 && (
              <rect x={x0 + index * width} y={128 + 96 * (1 - amount)} width="44" height={96 * amount} rx="12" fill={index < 5 ? CORAL : AMBER} />
            )}
          </g>
        );
      })}
      <text x="320" y="292" textAnchor="middle" fontSize="22" fill={MUTED}>{visual.label}</text>
    </g>
  );
}

function Tape({ visual }: { visual: Extract<VisualSpec, { kind: "tape" }> }) {
  const rows = visual.rows.slice(0, 3);
  const band = Math.min(72, 220 / rows.length);
  const top = 48 + (250 - rows.length * (band + 36)) / 2;
  return (
    <g>
      {rows.map((row, index) => {
        const parts = Math.max(row.parts, 1);
        const y = top + index * (band + 40);
        const color = LANE[index % LANE.length];
        const barX = 150;
        const barW = 450;
        if (parts > 12) {
          const ratio = Math.max(0, Math.min(1, row.filled / parts));
          return (
            <g key={row.label}>
              <text x="16" y={y + band / 2 + 8} fontSize="22" fontWeight="700" fill={INK}>{row.label}</text>
              <rect x={barX} y={y} width={barW} height={band} rx="16" fill={EMPTY} />
              <rect className="viz-cell" x={barX} y={y} width={barW * ratio} height={band} rx="16" fill={color} />
            </g>
          );
        }
        const cell = barW / parts;
        return (
          <g key={row.label}>
            <text x="16" y={y + band / 2 + 8} fontSize="22" fontWeight="700" fill={INK}>{row.label}</text>
            {Array.from({ length: parts }, (_, piece) => (
              <rect
                key={piece}
                className="viz-cell"
                x={barX + piece * cell + 2}
                y={y}
                width={Math.max(cell - 4, 2)}
                height={band}
                rx="10"
                fill={piece < row.filled ? color : EMPTY}
              />
            ))}
          </g>
        );
      })}
    </g>
  );
}

function Expression({ visual }: { visual: Extract<VisualSpec, { kind: "expression" }> }) {
  const gcf = visual.text.match(/^GCF of (\d+) and (\d+)$/);
  if (gcf) return <FactorPair left={Number(gcf[1])} right={Number(gcf[2])} />;
  const apples = visual.text.match(/^(\d+) apples → \$(\d+(?:\.\d+)?)/);
  if (apples) return <AppleTrade count={Number(apples[1])} dollars={apples[2]} />;
  return (
    <g>
      <rect x="48" y="78" width="544" height="180" rx="28" fill={PAPER} />
      <text x="320" y="188" textAnchor="middle" fontSize="48" fontWeight="700">
        {tokenize(visual.text).map((token, index) => (
          <tspan key={`${token}-${index}`} fill={tokenColor(token)}>{token}</tspan>
        ))}
      </text>
    </g>
  );
}

function FactorPair({ left, right }: { left: number; right: number }) {
  const shared = new Set(factors(left).filter((factor) => factors(right).includes(factor)));
  return (
    <g>
      <FactorColumn x={170} value={left} shared={shared} color={TEAL} />
      <FactorColumn x={470} value={right} shared={shared} color={INDIGO} />
      <text x="320" y="40" textAnchor="middle" fontSize="20" fill={MUTED}>shared factors in amber</text>
    </g>
  );
}

function FactorColumn({ x, value, shared, color }: { x: number; value: number; shared: Set<number>; color: string }) {
  const list = factors(value);
  return (
    <g>
      <text x={x} y="78" textAnchor="middle" fontSize="40" fontWeight="700" fill={color}>{value}</text>
      {list.map((factor, index) => {
        const col = index % 3;
        const row = Math.floor(index / 3);
        const cx = x - 70 + col * 70;
        const cy = 140 + row * 58;
        const common = shared.has(factor);
        return (
          <g key={factor}>
            <rect className="viz-cell" x={cx - 26} y={cy - 22} width="52" height="40" rx="14" fill={common ? AMBER : PAPER} />
            <text x={cx} y={cy + 6} textAnchor="middle" fontSize="20" fontWeight="700" fill={common ? "#6A4A16" : INK}>{factor}</text>
          </g>
        );
      })}
    </g>
  );
}

function AppleTrade({ count, dollars }: { count: number; dollars: string }) {
  const shown = Math.min(count, 6);
  return (
    <g>
      {Array.from({ length: shown }, (_, index) => {
        const x = 90 + index * 78;
        return (
          <g key={index} className="viz-cell">
            <circle cx={x} cy="150" r="30" fill={CORAL} />
            <ellipse cx={x + 10} cy="124" rx="8" ry="12" fill={TEAL} />
          </g>
        );
      })}
      <text x="470" y="160" textAnchor="middle" fontSize="42" fontWeight="700" fill={INDIGO}>${dollars}</text>
      <text x="320" y="270" textAnchor="middle" fontSize="22" fill={MUTED}>{count} apples</text>
    </g>
  );
}

function Dimension({ x1, y1, x2, y2, label }: { x1: number; y1: number; x2: number; y2: number; label: string }) {
  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={INDIGO} strokeWidth="2.5" />
      <text x={midX + (x1 === x2 ? -8 : 0)} y={midY + (y1 === y2 ? 22 : 6)} textAnchor="middle" fontSize="20" fontWeight="700" fill={INDIGO}>
        {label}
      </text>
    </g>
  );
}

function slicePath(cx: number, cy: number, r: number, start: number, end: number) {
  const a0 = start * Math.PI * 2 - Math.PI / 2;
  const a1 = end * Math.PI * 2 - Math.PI / 2;
  const large = end - start > 0.5 ? 1 : 0;
  const x0 = cx + r * Math.cos(a0);
  const y0 = cy + r * Math.sin(a0);
  const x1 = cx + r * Math.cos(a1);
  const y1 = cy + r * Math.sin(a1);
  return `M ${cx} ${cy} L ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1} Z`;
}

function factors(value: number) {
  const found: number[] = [];
  for (let factor = 1; factor <= value; factor += 1) {
    if (value % factor === 0) found.push(factor);
  }
  return found;
}

function tokenize(text: string) {
  return text.split(/(\s+|[+×÷−\-=(),→])/).filter((token) => token.length > 0);
}

function tokenColor(token: string) {
  if (/^\d/.test(token) || token === "x" || token === "n") return INDIGO;
  if (/[+×÷−\-=→]/.test(token)) return CORAL;
  return INK;
}

function trimNumber(value: number) {
  if (Number.isInteger(value)) return String(value);
  const fixed = value.toFixed(2);
  return fixed.replace(/0+$/, "").replace(/\.$/, "");
}

function pointX(pair: string) {
  return Number(pair.split(",")[0]);
}

function pointY(pair: string) {
  return Number(pair.split(",")[1]);
}

function caption(visual: VisualSpec) {
  switch (visual.kind) {
    case "fraction-bars":
      return `Fraction picture: ${visual.bars.map((bar) => bar.label).join(", ")}`;
    case "number-line":
      return `Number line from ${visual.min} to ${visual.max}`;
    case "place-value":
      return `Place value columns: ${visual.places.join(", ")}`;
    case "area":
      return visual.depth != null ? `Prism ${visual.label}` : `Area ${visual.label}`;
    case "balance":
      return `Balance scale, ${visual.left} and ${visual.right}`;
    case "percent":
      return `${visual.filled} percent, ${visual.label}`;
    case "tape":
      return `Bar model: ${visual.rows.map((row) => row.label).join(", ")}`;
    case "expression":
      return visual.text;
    default:
      return "Math picture";
  }
}
