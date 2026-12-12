import { aidFamily, aidLabel } from "@/lib/conceptAids";
import type { ConceptId, VisualSpec } from "@/lib/domain/types";

const INK = "#3E362F";
const CREAM = "#F4EFE6";

export function ConceptAid({
  conceptId,
  visual,
  className = "",
}: {
  conceptId: ConceptId;
  visual?: VisualSpec;
  className?: string;
}) {
  const family = aidFamily(conceptId);
  return (
    <div className={`overflow-hidden rounded-2xl bg-[#F4EFE6] ${className}`}>
      <svg viewBox="0 0 360 118" className="h-full w-full" role="img" aria-label={aidLabel(conceptId)}>
        {family === "fractions" && <FractionAid visual={visual} />}
        {family === "factors" && <FactorAid />}
        {family === "ratios" && <RatioAid visual={visual} />}
        {family === "decimals" && <DecimalAid />}
        {family === "measure" && conceptId === "intro-algebra" && <BalanceAid visual={visual} />}
        {family === "measure" && conceptId === "order-of-operations" && <OrderAid visual={visual} />}
        {family === "measure" && conceptId === "area-volume" && <GridAid visual={visual} />}
      </svg>
    </div>
  );
}

function FractionAid({ visual }: { visual?: VisualSpec }) {
  const bars = visual?.kind === "fraction-bars"
    ? visual.bars.slice(0, 2)
    : [
        { label: "1/2", filled: 1, total: 2 },
        { label: "2/4", filled: 2, total: 4 },
      ];
  const pizza = bars[0] ?? { label: "1/2", filled: 1, total: 2 };
  return (
    <g>
      <Pizza cx={48} cy={58} filled={pizza.filled} total={pizza.total} />
      <text x="48" y="108" textAnchor="middle" fontSize="11" fill={INK}>{pizza.label}</text>
      {bars.map((bar, index) => {
        const y = 18 + index * 48;
        const width = 210 / bar.total;
        return (
          <g key={`${bar.label}-${index}`}>
            <text x="92" y={y + 16} fontSize="11" fill={INK}>{bar.label}</text>
            {Array.from({ length: bar.total }, (_, piece) => (
              <rect
                key={piece}
                x={132 + piece * width}
                y={y}
                width={Math.max(width - 3, 2)}
                height="26"
                rx="5"
                fill={piece < bar.filled ? (index === 0 ? "#14B8A6" : "#F97316") : "#E7E1D6"}
              />
            ))}
          </g>
        );
      })}
    </g>
  );
}

function Pizza({ cx, cy, filled, total }: { cx: number; cy: number; filled: number; total: number }) {
  const slices = Math.max(1, Math.min(total, 8));
  const shaded = Math.round((filled / Math.max(total, 1)) * slices);
  const r = 28;
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#F6D7A8" />
      {Array.from({ length: slices }, (_, index) => {
        const a0 = (index / slices) * Math.PI * 2 - Math.PI / 2;
        const a1 = ((index + 1) / slices) * Math.PI * 2 - Math.PI / 2;
        const large = a1 - a0 > Math.PI ? 1 : 0;
        const x0 = cx + r * Math.cos(a0);
        const y0 = cy + r * Math.sin(a0);
        const x1 = cx + r * Math.cos(a1);
        const y1 = cy + r * Math.sin(a1);
        return (
          <path
            key={index}
            d={`M ${cx} ${cy} L ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1} Z`}
            fill={index < shaded ? "#E07A5F" : "#F6D7A8"}
            stroke="#FFFDF8"
            strokeWidth="1.5"
          />
        );
      })}
    </g>
  );
}

function FactorAid() {
  const pairs = [
    { left: "1", right: "12" },
    { left: "2", right: "6" },
    { left: "3", right: "4" },
  ];
  return (
    <g>
      <text x="16" y="16" fontSize="11" fill={INK}>Factor pairs of 12</text>
      {pairs.map((pair, index) => (
        <g key={pair.left} transform={`translate(16 ${26 + index * 28})`}>
          <rect width="28" height="22" rx="6" fill="#14B8A6" />
          <rect x="32" width="28" height="22" rx="6" fill="#F97316" />
          <text x="14" y="15" textAnchor="middle" fontSize="12" fill="#fff">{pair.left}</text>
          <text x="46" y="15" textAnchor="middle" fontSize="12" fill="#fff">{pair.right}</text>
        </g>
      ))}
      <line x1="150" y1="78" x2="340" y2="78" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      {[0, 4, 6, 8, 12].map((value) => {
        const x = 150 + (value / 12) * 190;
        const meet = value === 12;
        return (
          <g key={value}>
            <line x1={x} y1="72" x2={x} y2="84" stroke={INK} strokeWidth="2" />
            <text x={x} y="98" textAnchor="middle" fontSize="11" fill={INK}>{value}</text>
            {meet && <circle cx={x} cy="78" r="7" fill="#E07A5F" />}
          </g>
        );
      })}
      <path d="M150 78 C180 48 210 48 213 78" fill="none" stroke="#14B8A6" strokeWidth="2.5" />
      <path d="M150 78 C190 40 250 40 245 78" fill="none" stroke="#F97316" strokeWidth="2.5" />
      <text x="214" y="40" fontSize="10" fill="#0F766E">+4</text>
      <text x="230" y="28" fontSize="10" fill="#C2410C">+6</text>
    </g>
  );
}

function RatioAid({ visual }: { visual?: VisualSpec }) {
  const filled = visual?.kind === "percent" ? Math.max(0, Math.min(100, visual.filled)) : 40;
  const rows = visual?.kind === "tape"
    ? visual.rows.slice(0, 2)
    : [
        { label: "2", parts: 2, filled: 2 },
        { label: "3", parts: 3, filled: 3 },
      ];
  return (
    <g>
      {rows.map((row, index) => {
        const parts = Math.min(row.parts, 8);
        const shaded = Math.round((row.filled / row.parts) * parts);
        const y = 16 + index * 36;
        const width = 150 / parts;
        return (
          <g key={`${row.label}-${index}`}>
            <text x="8" y={y + 16} fontSize="11" fill={INK}>{row.label}</text>
            {Array.from({ length: parts }, (_, piece) => (
              <rect
                key={piece}
                x={28 + piece * width}
                y={y}
                width={Math.max(width - 3, 2)}
                height="22"
                rx="4"
                fill={piece < shaded ? (index === 0 ? "#E8607A" : "#6366F1") : "#E7E1D6"}
              />
            ))}
          </g>
        );
      })}
      {Array.from({ length: 100 }, (_, index) => {
        const col = index % 10;
        const row = Math.floor(index / 10);
        return (
          <rect
            key={index}
            x={214 + col * 12}
            y={12 + row * 9.2}
            width="10.5"
            height="8"
            rx="1.5"
            fill={index < filled ? "#65A30D" : "#FFFDF8"}
            stroke="#E4D5C4"
          />
        );
      })}
      <text x="274" y="112" textAnchor="middle" fontSize="11" fill={INK}>{filled} of 100</text>
    </g>
  );
}

function DecimalAid() {
  const columns = [
    { label: "ones", count: 3, color: "#F97316" },
    { label: "tenths", count: 4, color: "#14B8A6" },
    { label: "hundredths", count: 7, color: "#6366F1" },
  ];
  return (
    <g>
      <text x="16" y="16" fontSize="11" fill={INK}>3.47</text>
      {columns.map((column, index) => (
        <g key={column.label} transform={`translate(${16 + index * 114} 28)`}>
          <text x="40" y="12" textAnchor="middle" fontSize="11" fill={INK}>{column.label}</text>
          {Array.from({ length: column.count }, (_, piece) => (
            <rect
              key={piece}
              x={(piece % 4) * 22}
              y={20 + Math.floor(piece / 4) * 22}
              width="18"
              height="18"
              rx="4"
              fill={column.color}
            />
          ))}
        </g>
      ))}
    </g>
  );
}

function GridAid({ visual }: { visual?: VisualSpec }) {
  const cols = visual?.kind === "area" ? Math.min(visual.width, 6) : 5;
  const rows = visual?.kind === "area" ? Math.min(visual.height, 4) : 3;
  const label = visual?.kind === "area" ? visual.label : `${cols} × ${rows}`;
  return (
    <g>
      {Array.from({ length: rows }, (_, row) =>
        Array.from({ length: cols }, (_, col) => (
          <rect
            key={`${row}-${col}`}
            x={36 + col * 36}
            y={22 + row * 22}
            width="32"
            height="18"
            rx="3"
            fill="#C5D5C6"
            stroke="#6E8B74"
          />
        )),
      )}
      <text x="36" y="16" fontSize="12" fill={INK}>length {cols}</text>
      <text x={48 + cols * 36} y="70" fontSize="14" fill={INK}>{label}</text>
    </g>
  );
}

function BalanceAid({ visual }: { visual?: VisualSpec }) {
  const left = visual?.kind === "balance" ? visual.left : "x + 4";
  const right = visual?.kind === "balance" ? visual.right : "10";
  return (
    <g>
      <polygon points="180,28 168,52 192,52" fill={INK} />
      <line x1="70" y1="52" x2="290" y2="52" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <line x1="180" y1="52" x2="180" y2="96" stroke={INK} strokeWidth="4" />
      <path d="M70 52c0 18 36 18 36 0" fill="none" stroke="#C46B4A" strokeWidth="3" />
      <path d="M254 52c0 18 36 18 36 0" fill="none" stroke="#C46B4A" strokeWidth="3" />
      <text x="88" y="44" textAnchor="middle" fontSize="14" fill={INK}>{left}</text>
      <text x="272" y="44" textAnchor="middle" fontSize="14" fill={INK}>{right}</text>
    </g>
  );
}

function OrderAid({ visual }: { visual?: VisualSpec }) {
  const text = visual?.kind === "expression" ? visual.text : "2 + 3 × 4";
  return (
    <g>
      <rect x="28" y="28" width="180" height="62" rx="16" fill="#FFFDF8" />
      <text x="118" y="66" textAnchor="middle" fontSize="22" fill={INK}>{text}</text>
      <rect x="230" y="28" width="108" height="28" rx="10" fill="#F97316" />
      <text x="284" y="47" textAnchor="middle" fontSize="13" fill="#fff">× first</text>
      <rect x="230" y="64" width="108" height="28" rx="10" fill={CREAM} stroke="#E4D5C4" />
      <text x="284" y="83" textAnchor="middle" fontSize="13" fill={INK}>then +</text>
    </g>
  );
}
