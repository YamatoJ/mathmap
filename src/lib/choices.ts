import { QUESTIONS } from "@/data/questions";
import type { ConceptId, ExpectedAnswer, Question, VisualSpec } from "@/lib/domain/types";
import { matchesExpected, parseSpokenMath } from "@/lib/mathParser";

export type ChoiceKey = "A" | "B" | "C" | "D";

export type AnswerChoice = {
  key: ChoiceKey;
  label: string;
  correct: boolean;
};

const KEYS: ChoiceKey[] = ["A", "B", "C", "D"];

function formatNumber(value: number): string {
  if (Number.isInteger(value)) return String(value);
  return String(Math.round(value * 1000) / 1000);
}

export function formatExpected(expected: ExpectedAnswer): string {
  if (expected.fraction) return `${expected.fraction.numerator}/${expected.fraction.denominator}`;
  if (expected.unit === "percent") return `${formatNumber(expected.value)}%`;
  if (expected.variable) return `${expected.variable} = ${formatNumber(expected.value)}`;
  return formatNumber(expected.value);
}

function parsesAsValue(label: string): boolean {
  return parseSpokenMath(label).type === "value";
}

function isRight(label: string, expected: ExpectedAnswer): boolean {
  return matchesExpected(parseSpokenMath(label), expected);
}

function candidatesFor(expected: ExpectedAnswer): string[] {
  const value = expected.value;
  if (expected.fraction) {
    const { numerator, denominator } = expected.fraction;
    return [
      `${numerator + 1}/${denominator}`,
      `${numerator}/${denominator + 1}`,
      `${numerator + 1}/${denominator + 1}`,
      `${denominator}/${Math.max(numerator, 1)}`,
      `${numerator + 2}/${denominator}`,
    ];
  }
  if (expected.unit === "percent") {
    return [`${formatNumber(value + 10)}%`, `${formatNumber(Math.max(value - 10, 1))}%`, `${formatNumber(value + 25)}%`, `${formatNumber(value + 5)}%`];
  }
  if (expected.variable) {
    const name = expected.variable;
    return [1, 2, 3, 4].map((step) => `${name} = ${formatNumber(value + step)}`);
  }
  return [1, 2, 3, 4, 5].map((step) => formatNumber(value + step * (Math.abs(value) < 1 ? 0.1 : 1)));
}

function distractors(expected: ExpectedAnswer): string[] {
  const picked: string[] = [];
  const push = (label: string) => {
    if (picked.length >= 3 || picked.includes(label)) return;
    if (!parsesAsValue(label) || isRight(label, expected)) return;
    picked.push(label);
  };
  for (const label of candidatesFor(expected)) push(label);
  let step = 6;
  while (picked.length < 3 && step < 20) {
    if (expected.fraction) push(`${expected.fraction.numerator + step}/${expected.fraction.denominator + 2}`);
    else if (expected.unit === "percent") push(`${formatNumber(expected.value + step)}%`);
    else if (expected.variable) push(`${expected.variable} = ${formatNumber(expected.value + step)}`);
    else push(formatNumber(expected.value + step));
    step += 1;
  }
  return picked;
}

function hash(id: string): number {
  return [...id].reduce((sum, char) => sum + char.charCodeAt(0), 0);
}

export function choicesFor(question: Question): AnswerChoice[] {
  const correct = formatExpected(question.expected);
  const labels = [correct, ...distractors(question.expected)];
  const shift = hash(question.id) % 4;
  return KEYS.map((key, index) => {
    const label = labels[(index + shift) % labels.length] ?? correct;
    return { key, label, correct: isRight(label, question.expected) };
  });
}

export function questionMatching(conceptId: ConceptId, prompt: string): Question {
  return QUESTIONS[conceptId].find((question) => question.prompt === prompt) ?? QUESTIONS[conceptId][0];
}

export function teachVisual(question: Question): { hint: string; visual: VisualSpec; prompt: string } {
  return { hint: question.hint, visual: question.visual, prompt: question.prompt };
}
