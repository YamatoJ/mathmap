import type { ConceptId, Question } from "@/lib/domain/types";

const expression = (text: string): Question["visual"] => ({ kind: "expression", text });

export const QUESTIONS: Record<ConceptId, Question[]> = {
  "place-value-decimals": [
    {
      id: "pv-1",
      prompt: "In the number 3.47, the digit 4 is in the tenths place. What is its value?",
      hint: "The first digit after the decimal point is worth tenths. Four tenths is 0.4.",
      expected: { value: 0.4 },
      visual: {
        kind: "place-value",
        places: ["ones", "tenths", "hundredths"],
        rows: [{ digits: ["3", "4", "7"], hot: 1 }],
      },
    },
    {
      id: "pv-2",
      prompt: "Which is greater, 0.6 or 0.58? Say the greater number.",
      hint: "Six tenths is the same as 0.60. Compare 0.60 and 0.58.",
      expected: { value: 0.6 },
      visual: {
        kind: "place-value",
        places: ["ones", "tenths", "hundredths"],
        rows: [
          { digits: ["0", "6", "0"], hot: 1 },
          { digits: ["0", "5", "8"], hot: 1 },
        ],
      },
    },
    {
      id: "pv-3",
      prompt: "What is four tenths written as a decimal?",
      hint: "Four out of ten is 0.4.",
      expected: { value: 0.4 },
      visual: {
        kind: "place-value",
        places: ["ones", "tenths"],
        rows: [{ digits: ["0", "4"], hot: 1 }],
      },
    },
  ],
  "order-of-operations": [
    {
      id: "oo-1",
      prompt: "What is 2 plus 3 times 4?",
      hint: "Multiply first. 3 times 4 is 12, then add 2.",
      expected: { value: 14 },
      visual: expression("2 + 3 × 4"),
    },
    {
      id: "oo-2",
      prompt: "What is the value of (8 minus 3) times 2?",
      hint: "Do the parentheses first. 8 minus 3 is 5, then times 2.",
      expected: { value: 10 },
      visual: expression("(8 − 3) × 2"),
    },
    {
      id: "oo-3",
      prompt: "What is 12 divided by 3, plus 1?",
      hint: "Divide first. 12 divided by 3 is 4, then add 1.",
      expected: { value: 5 },
      visual: expression("12 ÷ 3 + 1"),
    },
  ],
  "factors-multiples": [
    {
      id: "fm-1",
      prompt: "What is the least common multiple of 4 and 6?",
      hint: "Multiples of 4: 4, 8, 12. Multiples of 6: 6, 12. The first one they share is 12.",
      expected: { value: 12 },
      visual: {
        kind: "number-line",
        min: 0,
        max: 12,
        ticks: 12,
        highlights: [12],
        hops: [
          { from: 0, to: 4, lane: 0 },
          { from: 4, to: 8, lane: 0 },
          { from: 8, to: 12, lane: 0 },
          { from: 0, to: 6, lane: 1 },
          { from: 6, to: 12, lane: 1 },
        ],
      },
    },
    {
      id: "fm-2",
      prompt: "What is the greatest common factor of 12 and 18?",
      hint: "Factors of 12 include 1, 2, 3, 4, 6, 12. The greatest one also in 18 is 6.",
      expected: { value: 6 },
      visual: expression("GCF of 12 and 18"),
    },
    {
      id: "fm-3",
      prompt: "What is the smallest factor of 15 that is greater than 1?",
      hint: "15 equals 3 times 5. The smaller of those is 3.",
      expected: { value: 3 },
      visual: expression("15 = 3 × 5"),
    },
  ],
  "equivalent-fractions": [
    {
      id: "ef-1",
      prompt: "How do you write one half as a fraction with denominator 8?",
      hint: "One half of eight is four. So one half is four eighths.",
      expected: { value: 0.5, fraction: { numerator: 4, denominator: 8 } },
      visual: {
        kind: "fraction-bars",
        bars: [
          { label: "1/2", filled: 1, total: 2 },
          { label: "eighths", filled: 4, total: 8 },
        ],
      },
    },
    {
      id: "ef-2",
      prompt: "Simplify six eighths. Say the simplest fraction.",
      hint: "Divide the top and bottom by 2. Six eighths becomes three fourths.",
      expected: { value: 0.75, fraction: { numerator: 3, denominator: 4 } },
      visual: { kind: "fraction-bars", bars: [{ label: "6/8", filled: 6, total: 8 }] },
    },
    {
      id: "ef-3",
      prompt: "Two thirds equals how many twelfths? Just say the numerator.",
      hint: "Thirds to twelfths means times 4. 2 times 4 is 8.",
      expected: { value: 8 },
      visual: { kind: "fraction-bars", bars: [{ label: "2/3", filled: 2, total: 3 }] },
    },
  ],
  "add-sub-fractions": [
    {
      id: "as-1",
      prompt: "What is one half plus one fourth?",
      hint: "Turn one half into two fourths. Two fourths plus one fourth is three fourths.",
      expected: { value: 0.75 },
      visual: {
        kind: "fraction-bars",
        bars: [
          { label: "1/2", filled: 1, total: 2 },
          { label: "1/4", filled: 1, total: 4 },
        ],
      },
    },
    {
      id: "as-2",
      prompt: "What is one fourth plus one fourth?",
      hint: "Same denominator. One plus one is two, so two fourths, which is one half.",
      expected: { value: 0.5 },
      visual: { kind: "fraction-bars", bars: [{ label: "fourths", filled: 2, total: 4 }] },
    },
    {
      id: "as-3",
      prompt: "What is three fourths minus one fourth?",
      hint: "The denominators already match. Three minus one leaves two fourths.",
      expected: { value: 0.5 },
      visual: { kind: "fraction-bars", bars: [{ label: "3/4", filled: 3, total: 4 }] },
    },
  ],
  "mul-div-fractions": [
    {
      id: "md-1",
      prompt: "What is one half divided by one fourth?",
      hint: "How many fourths fit inside a half? Two.",
      expected: { value: 2 },
      visual: {
        kind: "fraction-bars",
        bars: [
          { label: "1/2", filled: 1, total: 2 },
          { label: "1/4", filled: 1, total: 4 },
        ],
      },
    },
    {
      id: "md-2",
      prompt: "What is one half times one third?",
      hint: "Multiply the tops and the bottoms. 1 times 1 over 2 times 3 is one sixth.",
      expected: { value: 1 / 6 },
      visual: { kind: "fraction-bars", bars: [{ label: "1/2 of 1/3", filled: 1, total: 6 }] },
    },
    {
      id: "md-3",
      prompt: "What is two thirds times 3?",
      hint: "Three groups of two thirds is six thirds, which is 2.",
      expected: { value: 2 },
      visual: { kind: "fraction-bars", bars: [{ label: "2/3", filled: 2, total: 3 }] },
    },
  ],
  "decimal-operations": [
    {
      id: "do-1",
      prompt: "What is 0.4 plus 0.35?",
      hint: "Line up the decimal points. 0.40 plus 0.35 is 0.75.",
      expected: { value: 0.75 },
      visual: { kind: "tape", rows: [{ label: "0.40", parts: 10, filled: 4 }, { label: "0.35", parts: 20, filled: 7 }] },
    },
    {
      id: "do-2",
      prompt: "What is 1.2 times 3?",
      hint: "12 tenths times 3 is 36 tenths, which is 3.6.",
      expected: { value: 3.6 },
      visual: expression("1.2 × 3"),
    },
    {
      id: "do-3",
      prompt: "What is 2.5 minus 0.8?",
      hint: "25 tenths minus 8 tenths is 17 tenths, or 1.7.",
      expected: { value: 1.7 },
      visual: { kind: "number-line", min: 0, max: 3, ticks: 6, highlights: [1.7, 2.5] },
    },
  ],
  "frac-dec-percent": [
    {
      id: "fp-1",
      prompt: "What is one fourth written as a decimal?",
      hint: "One fourth is 25 hundredths, which is 0.25.",
      expected: { value: 0.25 },
      visual: { kind: "fraction-bars", bars: [{ label: "1/4", filled: 1, total: 4 }] },
    },
    {
      id: "fp-2",
      prompt: "What is 0.5 as a percent?",
      hint: "Five tenths is one half, and one half is 50 percent.",
      expected: { value: 50, unit: "percent" },
      visual: { kind: "percent", filled: 50, label: "0.5" },
    },
    {
      id: "fp-3",
      prompt: "What is 75 percent as a fraction in simplest form?",
      hint: "75 percent is 75 hundredths. Divide by 25 to get three fourths.",
      expected: { value: 0.75, fraction: { numerator: 3, denominator: 4 } },
      visual: { kind: "percent", filled: 75, label: "75%" },
    },
  ],
  "ratios-unit-rates": [
    {
      id: "ru-1",
      prompt: "A car travels 120 miles in 2 hours. What is the unit rate in miles per hour?",
      hint: "Per hour means for one hour. 120 divided by 2 is 60.",
      expected: { value: 60 },
      visual: { kind: "tape", rows: [{ label: "miles", parts: 2, filled: 2 }, { label: "hours", parts: 2, filled: 2 }] },
    },
    {
      id: "ru-2",
      prompt: "The ratio of red to blue is 2 to 3. If there are 6 red, how many blue?",
      hint: "6 red is 3 groups of 2. Blue gets 3 groups of 3, which is 9.",
      expected: { value: 9 },
      visual: { kind: "tape", rows: [{ label: "red", parts: 6, filled: 6 }, { label: "blue", parts: 9, filled: 3 }] },
    },
    {
      id: "ru-3",
      prompt: "Three apples cost 6 dollars. What is the cost of one apple, in dollars?",
      hint: "Divide the dollars by the apples. 6 divided by 3 is 2.",
      expected: { value: 2 },
      visual: expression("3 apples → $6"),
    },
  ],
  "proportions-percents": [
    {
      id: "pp-1",
      prompt: "What is 20 percent of 50?",
      hint: "20 percent is one fifth. One fifth of 50 is 10.",
      expected: { value: 10 },
      visual: { kind: "percent", filled: 20, label: "of 50" },
    },
    {
      id: "pp-2",
      prompt: "A shirt costs 40 dollars and is 25 percent off. How many dollars do you save?",
      hint: "25 percent is one fourth. One fourth of 40 is 10.",
      expected: { value: 10 },
      visual: { kind: "percent", filled: 25, label: "$40" },
    },
    {
      id: "pp-3",
      prompt: "If 3 pencils cost 1 dollar and 50 cents, how many dollars do 6 pencils cost?",
      hint: "Six pencils is double three pencils. Double 1.50 is 3.",
      expected: { value: 3 },
      visual: { kind: "tape", rows: [{ label: "pencils", parts: 6, filled: 3 }, { label: "dollars", parts: 6, filled: 3 }] },
    },
  ],
  "area-volume": [
    {
      id: "av-1",
      prompt: "A rectangle is 5 units long and 3 units wide. What is its area?",
      hint: "Area is length times width. 5 times 3 is 15.",
      expected: { value: 15 },
      visual: { kind: "area", width: 5, height: 3, label: "5 × 3" },
    },
    {
      id: "av-2",
      prompt: "A cube has edges of length 2. What is its volume?",
      hint: "Volume of a cube is edge times edge times edge. 2 times 2 times 2 is 8.",
      expected: { value: 8 },
      visual: { kind: "area", width: 2, height: 2, depth: 2, label: "2 × 2 × 2" },
    },
    {
      id: "av-3",
      prompt: "A rectangular prism is 4 by 3 by 2. What is its volume?",
      hint: "Multiply all three edges. 4 times 3 is 12, times 2 is 24.",
      expected: { value: 24 },
      visual: { kind: "area", width: 4, height: 3, depth: 2, label: "4 × 3 × 2" },
    },
  ],
  "intro-algebra": [
    {
      id: "ia-1",
      prompt: "If x plus 4 equals 10, what is x?",
      hint: "Take 4 away from both sides. 10 minus 4 is 6.",
      expected: { value: 6, variable: "x" },
      visual: { kind: "balance", left: "x + 4", right: "10" },
    },
    {
      id: "ia-2",
      prompt: "What is the value of 3x when x is 2?",
      hint: "3x means 3 times x. 3 times 2 is 6.",
      expected: { value: 6 },
      visual: expression("3x, x = 2"),
    },
    {
      id: "ia-3",
      prompt: "If n minus 5 equals 7, what is n?",
      hint: "Add 5 to both sides. 7 plus 5 is 12.",
      expected: { value: 12, variable: "n" },
      visual: { kind: "balance", left: "n − 5", right: "7" },
    },
  ],
};

export function questionFor(conceptId: ConceptId, asked: number): Question {
  const list = QUESTIONS[conceptId];
  return list[Math.min(asked, list.length - 1)];
}
