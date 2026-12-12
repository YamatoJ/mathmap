import type { ConceptId, ExpectedAnswer } from "@/lib/domain/types";

export type MicroStep = {
  prompt: string;
  expected: ExpectedAnswer;
  success: string;
  nudge: string;
};

export type MicroLesson = {
  conceptId: ConceptId;
  intro: string;
  widget:
    | { type: "shade"; total: number; goal: number; caption: string }
    | { type: "grid"; cols: number; rows: number; goal: number; caption: string }
    | { type: "choices"; caption: string; options: { label: string; correct: boolean }[] };
  steps: [MicroStep, MicroStep];
};

export const MICRO_LESSONS: Record<ConceptId, MicroLesson> = {
  "place-value-decimals": {
    conceptId: "place-value-decimals",
    intro: "The first digit after the decimal is tenths. Shade four of the ten spots.",
    widget: { type: "shade", total: 10, goal: 4, caption: "Shade four tenths." },
    steps: [
      {
        prompt: "What decimal is seven tenths?",
        expected: { value: 0.7 },
        success: "0.7 — seven tenths.",
        nudge: "Seven of ten is 0.7.",
      },
      {
        prompt: "Which is greater, 0.4 or 0.39? Say the greater number.",
        expected: { value: 0.4 },
        success: "0.4 is a little larger than 0.39.",
        nudge: "0.4 is the same as 0.40.",
      },
    ],
  },
  "order-of-operations": {
    conceptId: "order-of-operations",
    intro: "Multiply before you add. Tap the value that respects that order.",
    widget: {
      type: "choices",
      caption: "2 + 5 × 2",
      options: [
        { label: "14", correct: false },
        { label: "12", correct: true },
        { label: "9", correct: false },
      ],
    },
    steps: [
      {
        prompt: "What is 6 plus 2 times 3?",
        expected: { value: 12 },
        success: "2 times 3 is 6, then plus 6 is 12.",
        nudge: "Do the multiplication before the addition.",
      },
      {
        prompt: "What is (9 minus 4) times 2?",
        expected: { value: 10 },
        success: "Inside the parentheses first: 5 times 2 is 10.",
        nudge: "9 minus 4 is 5.",
      },
    ],
  },
  "factors-multiples": {
    conceptId: "factors-multiples",
    intro: "A multiple of 4 and of 6 has to land on both lists. 12 is the first shared one.",
    widget: {
      type: "choices",
      caption: "Least common multiple of 4 and 6",
      options: [
        { label: "8", correct: false },
        { label: "10", correct: false },
        { label: "12", correct: true },
      ],
    },
    steps: [
      {
        prompt: "What is the least common multiple of 3 and 4?",
        expected: { value: 12 },
        success: "12 is on both lists.",
        nudge: "3, 6, 9, 12 and 4, 8, 12.",
      },
      {
        prompt: "What is the greatest common factor of 8 and 12?",
        expected: { value: 4 },
        success: "4 divides both.",
        nudge: "Shared factors are 1, 2, and 4.",
      },
    ],
  },
  "equivalent-fractions": {
    conceptId: "equivalent-fractions",
    intro: "One half of eight pieces is four. Shade four eighths.",
    widget: { type: "shade", total: 8, goal: 4, caption: "Shade the amount equal to one half." },
    steps: [
      {
        prompt: "Write one half as a fraction with denominator 6.",
        expected: { value: 0.5, fraction: { numerator: 3, denominator: 6 } },
        success: "Three sixths is one half.",
        nudge: "Half of six is three.",
      },
      {
        prompt: "Simplify four eighths.",
        expected: { value: 0.5, fraction: { numerator: 1, denominator: 2 } },
        success: "Four eighths is one half.",
        nudge: "Divide the top and bottom by 4.",
      },
    ],
  },
  "add-sub-fractions": {
    conceptId: "add-sub-fractions",
    intro: "Turn one half into two fourths, then add one more fourth. Shade three fourths.",
    widget: { type: "shade", total: 4, goal: 3, caption: "Shade one half plus one fourth." },
    steps: [
      {
        prompt: "What is one fourth plus two fourths?",
        expected: { value: 0.75 },
        success: "Three fourths.",
        nudge: "The denominator stays 4. Add the numerators.",
      },
      {
        prompt: "What is one half plus one half?",
        expected: { value: 1 },
        success: "Two halves make one whole.",
        nudge: "One half plus one half is 2/2.",
      },
    ],
  },
  "mul-div-fractions": {
    conceptId: "mul-div-fractions",
    intro: "A half cut into fourths fits two fourths inside it.",
    widget: { type: "shade", total: 4, goal: 2, caption: "Shade how much of the bar is one half." },
    steps: [
      {
        prompt: "What is one half divided by one fourth?",
        expected: { value: 2 },
        success: "Two fourths sit inside one half.",
        nudge: "Ask how many fourths fit in a half.",
      },
      {
        prompt: "What is one half times one half?",
        expected: { value: 0.25 },
        success: "Half of a half is one fourth.",
        nudge: "1 times 1 over 2 times 2.",
      },
    ],
  },
  "decimal-operations": {
    conceptId: "decimal-operations",
    intro: "Line up the decimal points. 0.40 plus 0.30 is seven tenths.",
    widget: { type: "shade", total: 10, goal: 7, caption: "Shade 0.4 plus 0.3." },
    steps: [
      {
        prompt: "What is 0.5 plus 0.25?",
        expected: { value: 0.75 },
        success: "0.75.",
        nudge: "0.50 plus 0.25.",
      },
      {
        prompt: "What is 1.5 times 2?",
        expected: { value: 3 },
        success: "Two groups of 1.5 make 3.",
        nudge: "15 tenths times 2 is 30 tenths.",
      },
    ],
  },
  "frac-dec-percent": {
    conceptId: "frac-dec-percent",
    intro: "One fourth of a hundred is 25. That is 0.25 and 25 percent.",
    widget: { type: "shade", total: 4, goal: 1, caption: "Shade one fourth." },
    steps: [
      {
        prompt: "What is one half as a decimal?",
        expected: { value: 0.5 },
        success: "0.5.",
        nudge: "Five tenths.",
      },
      {
        prompt: "What is 0.25 as a percent?",
        expected: { value: 25, unit: "percent" },
        success: "25 percent.",
        nudge: "0.25 is 25 hundredths.",
      },
    ],
  },
  "ratios-unit-rates": {
    conceptId: "ratios-unit-rates",
    intro: "120 miles in 2 hours is 60 miles for each single hour.",
    widget: {
      type: "choices",
      caption: "Miles per hour if 120 miles take 2 hours",
      options: [
        { label: "30", correct: false },
        { label: "60", correct: true },
        { label: "120", correct: false },
      ],
    },
    steps: [
      {
        prompt: "4 notebooks cost 8 dollars. What does one notebook cost, in dollars?",
        expected: { value: 2 },
        success: "2 dollars each.",
        nudge: "Divide dollars by notebooks.",
      },
      {
        prompt: "The ratio of cats to dogs is 1 to 2. If there are 3 cats, how many dogs?",
        expected: { value: 6 },
        success: "6 dogs.",
        nudge: "Each cat matches two dogs.",
      },
    ],
  },
  "proportions-percents": {
    conceptId: "proportions-percents",
    intro: "20 percent is one fifth. One fifth of 50 is 10.",
    widget: { type: "shade", total: 5, goal: 1, caption: "Shade one fifth — that is 20 percent." },
    steps: [
      {
        prompt: "What is 10 percent of 80?",
        expected: { value: 8 },
        success: "8.",
        nudge: "10 percent means divide by 10.",
      },
      {
        prompt: "A 20 dollar toy is 50 percent off. How many dollars do you save?",
        expected: { value: 10 },
        success: "You save 10 dollars.",
        nudge: "Half of 20 is 10.",
      },
    ],
  },
  "area-volume": {
    conceptId: "area-volume",
    intro: "Cover the rectangle. A 4 by 2 grid has 8 squares.",
    widget: { type: "grid", cols: 4, rows: 2, goal: 8, caption: "Shade the whole 4 by 2 rectangle." },
    steps: [
      {
        prompt: "What is the area of a 6 by 2 rectangle?",
        expected: { value: 12 },
        success: "12 square units.",
        nudge: "Length times width.",
      },
      {
        prompt: "A cube has edges of 3. What is its volume?",
        expected: { value: 27 },
        success: "27 cubic units.",
        nudge: "3 times 3 times 3.",
      },
    ],
  },
  "intro-algebra": {
    conceptId: "intro-algebra",
    intro: "A balance stays level when you do the same thing to both sides.",
    widget: {
      type: "choices",
      caption: "x + 3 = 11",
      options: [
        { label: "x = 8", correct: true },
        { label: "x = 14", correct: false },
        { label: "x = 3", correct: false },
      ],
    },
    steps: [
      {
        prompt: "If x plus 2 equals 9, what is x?",
        expected: { value: 7, variable: "x" },
        success: "x is 7.",
        nudge: "9 minus 2.",
      },
      {
        prompt: "What is 4x when x is 3?",
        expected: { value: 12 },
        success: "4 times 3 is 12.",
        nudge: "4x means four groups of x.",
      },
    ],
  },
};
