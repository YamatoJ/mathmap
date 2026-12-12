import type { VisualSpec } from "@/lib/domain/types";

export function MathVisual({ visual, className = "" }: { visual: VisualSpec; className?: string }) {
  return (
    <div className={`overflow-hidden rounded-2xl bg-[#F4EFE6] px-2 py-1 ${className}`}>
      <svg viewBox="0 0 360 150" className="h-full w-full" role="img">
        {visual.kind === "fraction-bars" && <FractionBars visual={visual} />}
        {visual.kind === "number-line" && <NumberLine visual={visual} />}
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
  return (
    <g>
      {visual.bars.map((bar, index) => {
        const y = 28 + index * 52;
        const width = 280 / bar.total;
        return (
          <g key={bar.label}>
            <text x="8" y={y + 22} fontSize="13" fill="#44403C">{bar.label}</text>
            {Array.from({ length: bar.total }, (_, piece) => (
              <rect
                key={piece}
                x={78 + piece * width}
                y={y}
                width={Math.max(width - 3, 2)}
                height="32"
                rx="6"
                fill={piece < bar.filled ? "#6E8B74" : "#E7E1D6"}
              />
            ))}
          </g>
        );
      })}
    </g>
  );
}

function NumberLine({ visual }: { visual: Extract<VisualSpec, { kind: "number-line" }> }) {
  const span = visual.max - visual.min || 1;
  const xFor = (value: number) => 30 + ((value - visual.min) / span) * 300;
  const ticks = Math.max(visual.ticks, 2);
  return (
    <g>
      <line x1="30" y1="78" x2="330" y2="78" stroke="#44403C" strokeWidth="3" strokeLinecap="round" />
      {Array.from({ length: ticks + 1 }, (_, index) => {
        const value = visual.min + (span * index) / ticks;
        const x = xFor(value);
        return (
          <g key={index}>
            <line x1={x} y1="70" x2={x} y2="86" stroke="#44403C" strokeWidth="2" />
            <text x={x} y="108" textAnchor="middle" fontSize="12" fill="#57534E">
              {Number.isInteger(value) ? value : value.toFixed(1)}
            </text>
          </g>
        );
      })}
      {visual.highlights.map((value) => (
        <circle key={value} cx={xFor(value)} cy="78" r="8" fill="#E07A5F" />
      ))}
    </g>
  );
}

function AreaBox({ visual }: { visual: Extract<VisualSpec, { kind: "area" }> }) {
  const cols = Math.min(visual.width, 8);
  const rows = Math.min(visual.height, 5);
  return (
    <g>
      {Array.from({ length: rows }, (_, row) =>
        Array.from({ length: cols }, (_, col) => (
          <rect
            key={`${row}-${col}`}
            x={40 + col * 28}
            y={24 + row * 22}
            width="24"
            height="18"
            rx="3"
            fill="#C5D5C6"
            stroke="#6E8B74"
          />
        )),
      )}
      <text x="250" y="70" fontSize="16" fill="#134E4A">{visual.label}</text>
      {visual.depth != null && (
        <text x="250" y="96" fontSize="14" fill="#57534E">depth {visual.depth}</text>
      )}
    </g>
  );
}

function Balance({ visual }: { visual: Extract<VisualSpec, { kind: "balance" }> }) {
  return (
    <g>
      <polygon points="180,46 168,78 192,78" fill="#44403C" />
      <line x1="70" y1="78" x2="290" y2="78" stroke="#44403C" strokeWidth="4" strokeLinecap="round" />
      <line x1="180" y1="78" x2="180" y2="128" stroke="#44403C" strokeWidth="4" />
      <path d="M70 78c0 22 36 22 36 0" fill="none" stroke="#C46B4A" strokeWidth="3" />
      <path d="M254 78c0 22 36 22 36 0" fill="none" stroke="#C46B4A" strokeWidth="3" />
      <text x="88" y="70" textAnchor="middle" fontSize="16" fill="#134E4A">{visual.left}</text>
      <text x="272" y="70" textAnchor="middle" fontSize="16" fill="#134E4A">{visual.right}</text>
    </g>
  );
}

function PercentBar({ visual }: { visual: Extract<VisualSpec, { kind: "percent" }> }) {
  const filled = Math.max(0, Math.min(100, visual.filled));
  return (
    <g>
      <rect x="30" y="52" width="300" height="36" rx="18" fill="#E7E5E4" />
      <rect x="30" y="52" width={300 * (filled / 100)} height="36" rx="18" fill="#6E8B74" />
      <text x="180" y="118" textAnchor="middle" fontSize="16" fill="#134E4A">
        {visual.label} · {filled}%
      </text>
    </g>
  );
}

function Tape({ visual }: { visual: Extract<VisualSpec, { kind: "tape" }> }) {
  return (
    <g>
      {visual.rows.map((row, index) => {
        const parts = Math.min(row.parts, 12);
        const filled = Math.round((row.filled / row.parts) * parts);
        const y = 24 + index * 58;
        const width = 240 / parts;
        return (
          <g key={row.label}>
            <text x="8" y={y + 20} fontSize="13" fill="#44403C">{row.label}</text>
            {Array.from({ length: parts }, (_, piece) => (
              <rect
                key={piece}
                x={86 + piece * width}
                y={y}
                width={Math.max(width - 3, 2)}
                height="30"
                rx="6"
                fill={piece < filled ? "#E0A14A" : "#E7E1D6"}
              />
            ))}
          </g>
        );
      })}
    </g>
  );
}

function Expression({ visual }: { visual: Extract<VisualSpec, { kind: "expression" }> }) {
  return (
    <g>
      <rect x="40" y="36" width="280" height="78" rx="18" fill="#fff" stroke="#E7E5E4" />
      <text x="180" y="84" textAnchor="middle" fontSize="28" fill="#134E4A">
        {visual.text}
      </text>
    </g>
  );
}
