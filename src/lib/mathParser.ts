import type { ExpectedAnswer } from "./domain/types";

export type ParsedSpeech =
  | { type: "empty" }
  | { type: "hint" }
  | { type: "skip" }
  | { type: "dont_know" }
  | { type: "unparsed"; raw: string }
  | {
      type: "value";
      kind: "number" | "decimal" | "fraction" | "mixed" | "percent" | "equation";
      numeric: number;
      display: string;
      percent?: number;
      numerator?: number;
      denominator?: number;
      whole?: number;
      variable?: string;
    };

const ONES: Record<string, number> = {
  zero: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
};

const TENS: Record<string, number> = {
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
};

const DENOMINATORS: Record<string, number> = {
  half: 2,
  halves: 2,
  third: 3,
  thirds: 3,
  fourth: 4,
  fourths: 4,
  quarter: 4,
  quarters: 4,
  fifth: 5,
  fifths: 5,
  sixth: 6,
  sixths: 6,
  seventh: 7,
  sevenths: 7,
  eighth: 8,
  eighths: 8,
  ninth: 9,
  ninths: 9,
  tenth: 10,
  tenths: 10,
  twelfth: 12,
  twelfths: 12,
};

function normalize(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/-/g, " ")
    .replace(/[^a-z0-9./%'=\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function parseNumberWords(phrase: string): number | null {
  const tokens = phrase
    .split(/\s+/)
    .filter((token) => token && token !== "and");
  if (tokens.length === 0) return null;
  let current = 0;
  for (const token of tokens) {
    if (token === "hundred") {
      current = (current || 1) * 100;
      continue;
    }
    if (token in TENS) {
      current += TENS[token];
      continue;
    }
    if (token in ONES) {
      current += ONES[token];
      continue;
    }
    if (/^\d+$/.test(token)) {
      current += Number(token);
      continue;
    }
    return null;
  }
  return current;
}

function parseFractionPhrase(phrase: string): { numerator: number; denominator: number } | null {
  const cleaned = phrase.replace(/^(an?)\s+/, "").trim();
  if (cleaned in DENOMINATORS) {
    return { numerator: 1, denominator: DENOMINATORS[cleaned] };
  }
  const bits = cleaned.split(/\s+/);
  if (bits.length < 2) return null;
  const denominator = DENOMINATORS[bits[bits.length - 1]];
  if (!denominator) return null;
  const numerator = parseNumberWords(bits.slice(0, -1).join(" "));
  if (numerator == null || numerator <= 0) return null;
  return { numerator, denominator };
}

function formatNumber(value: number): string {
  if (Number.isInteger(value)) return String(value);
  const rounded = Math.round(value * 10000) / 10000;
  return String(rounded);
}

function valueFromFraction(
  numerator: number,
  denominator: number,
  whole = 0,
  kind: "fraction" | "mixed" = whole ? "mixed" : "fraction",
): ParsedSpeech {
  const numeric = whole + numerator / denominator;
  const display = whole ? `${whole} ${numerator}/${denominator}` : `${numerator}/${denominator}`;
  return {
    type: "value",
    kind,
    numeric,
    display,
    numerator,
    denominator,
    whole: whole || undefined,
  };
}

function isHint(text: string): boolean {
  return /\b(hint|help)\b/.test(text);
}

function isUnsure(text: string): boolean {
  return /\b(don't know|dont know|do not know|not sure|no idea|idk|dunno)\b/.test(text);
}

function isSkip(text: string): boolean {
  return /^(please\s+)?(skip|skip it|pass|next one|next question)$/.test(text);
}

export function parseSpokenMath(raw: string): ParsedSpeech {
  const original = normalize(raw);
  if (!original) return { type: "empty" };
  if (isHint(original)) return { type: "hint" };
  if (isUnsure(original)) return { type: "dont_know" };
  if (isSkip(original)) return { type: "skip" };

  let text = original
    .replace(/^(um+|uh+|er+|please|maybe|i think|i guess|it's|it is|that's|thats)\s+/g, "")
    .trim();
  if (!text) return { type: "unparsed", raw: original };
  if (isHint(text)) return { type: "hint" };
  if (isUnsure(text)) return { type: "dont_know" };
  if (isSkip(text)) return { type: "skip" };

  const equation = text.match(/^(?:the value of\s+)?([a-z])\s*(?:=|equals|is)\s+(.+)$/);
  if (equation) {
    const variable = equation[1];
    const numeric = parseLooseNumber(equation[2]);
    if (numeric != null) {
      return {
        type: "value",
        kind: "equation",
        variable,
        numeric,
        display: `${variable} = ${formatNumber(numeric)}`,
      };
    }
  }

  if (text.includes("percent") || text.includes("%")) {
    const cleaned = text.replace(/\bpercent\b/g, "").replace(/%/g, "").trim();
    const percent = parseLooseNumber(cleaned);
    if (percent != null) {
      return {
        type: "value",
        kind: "percent",
        percent,
        numeric: percent / 100,
        display: `${formatNumber(percent)}%`,
      };
    }
  }

  const pointed = text.match(/^(.*?)point\s+(.+)$/);
  if (pointed) {
    const wholePhrase = pointed[1].trim();
    const whole =
      wholePhrase === "" || wholePhrase === "zero" || wholePhrase === "oh"
        ? 0
        : parseNumberWords(wholePhrase);
    const digits = pointed[2]
      .trim()
      .split(/\s+/)
      .map((token) => {
        if (/^\d$/.test(token)) return token;
        if (token in ONES && ONES[token] < 10) return String(ONES[token]);
        return null;
      });
    if (whole != null && digits.length > 0 && digits.every((digit) => digit != null)) {
      const numeric = Number(`${whole}.${digits.join("")}`);
      return {
        type: "value",
        kind: "decimal",
        numeric,
        display: formatNumber(numeric),
      };
    }
  }

  const mixedWords = text.match(/^(.+?)\s+and\s+(.+)$/);
  if (mixedWords) {
    const whole = parseNumberWords(mixedWords[1]);
    const fraction = parseFractionPhrase(mixedWords[2]);
    if (whole != null && fraction) {
      return valueFromFraction(fraction.numerator, fraction.denominator, whole, "mixed");
    }
  }

  const mixedDigits = text.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if (mixedDigits) {
    const whole = Number(mixedDigits[1]);
    const numerator = Number(mixedDigits[2]);
    const denominator = Number(mixedDigits[3]);
    if (denominator !== 0) return valueFromFraction(numerator, denominator, whole, "mixed");
  }

  const slash = text.match(/^(\d+)\s*\/\s*(\d+)$/);
  if (slash) {
    const numerator = Number(slash[1]);
    const denominator = Number(slash[2]);
    if (denominator !== 0) return valueFromFraction(numerator, denominator);
  }

  const decimal = text.match(/^(\d+)\.(\d+)$/);
  if (decimal) {
    const numeric = Number(`${decimal[1]}.${decimal[2]}`);
    return { type: "value", kind: "decimal", numeric, display: formatNumber(numeric) };
  }

  const spokenFraction = parseFractionPhrase(text);
  if (spokenFraction) {
    return valueFromFraction(spokenFraction.numerator, spokenFraction.denominator);
  }

  const asNumber = parseNumberWords(text);
  if (asNumber != null && text.length > 0) {
    const kind = text.includes(".") ? "decimal" : "number";
    return { type: "value", kind, numeric: asNumber, display: formatNumber(asNumber) };
  }

  return { type: "unparsed", raw: original };
}

function parseLooseNumber(phrase: string): number | null {
  const trimmed = phrase.trim();
  if (!trimmed) return null;
  const decimal = trimmed.match(/^(\d+)\.(\d+)$/);
  if (decimal) return Number(`${decimal[1]}.${decimal[2]}`);
  const slash = trimmed.match(/^(\d+)\s*\/\s*(\d+)$/);
  if (slash) {
    const denominator = Number(slash[2]);
    if (denominator === 0) return null;
    return Number(slash[1]) / denominator;
  }
  const fraction = parseFractionPhrase(trimmed);
  if (fraction) return fraction.numerator / fraction.denominator;
  return parseNumberWords(trimmed);
}

export function matchesExpected(parsed: ParsedSpeech, expected: ExpectedAnswer): boolean {
  if (parsed.type !== "value") return false;
  const tolerance = expected.tolerance ?? 0.011;
  if (expected.fraction) {
    return (
      (parsed.whole ?? 0) === 0 &&
      parsed.numerator === expected.fraction.numerator &&
      parsed.denominator === expected.fraction.denominator
    );
  }
  if (expected.variable) {
    if (parsed.kind === "equation" && parsed.variable && parsed.variable !== expected.variable) {
      return false;
    }
    return Math.abs(parsed.numeric - expected.value) <= tolerance;
  }
  if (expected.unit === "percent") {
    const percent =
      parsed.kind === "percent" && parsed.percent != null
        ? parsed.percent
        : parsed.kind === "number"
          ? parsed.numeric
          : Number.NaN;
    return Math.abs(percent - expected.value) <= (expected.tolerance ?? 0.51);
  }
  return Math.abs(parsed.numeric - expected.value) <= tolerance;
}
