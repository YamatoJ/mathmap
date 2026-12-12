"use client";

import { useState } from "react";
import { MICRO_LESSONS } from "@/data/microLessons";
import type { ConceptId } from "@/lib/domain/types";
import { matchesExpected, parseSpokenMath } from "@/lib/mathParser";

export function MicroLesson({ conceptId }: { conceptId: ConceptId }) {
  const lesson = MICRO_LESSONS[conceptId];
  return (
    <div className="space-y-5">
      <p className="text-stone-600">{lesson.intro}</p>
      {lesson.widget.type === "shade" && (
        <ShadeBar total={lesson.widget.total} goal={lesson.widget.goal} caption={lesson.widget.caption} />
      )}
      {lesson.widget.type === "grid" && (
        <ShadeGrid cols={lesson.widget.cols} rows={lesson.widget.rows} goal={lesson.widget.goal} caption={lesson.widget.caption} />
      )}
      {lesson.widget.type === "choices" && (
        <ChoiceTiles caption={lesson.widget.caption} options={lesson.widget.options} />
      )}
      <ol className="space-y-4">
        {lesson.steps.map((step, index) => (
          <li key={step.prompt}>
            <PracticeStep index={index + 1} prompt={step.prompt} expected={step.expected} success={step.success} nudge={step.nudge} />
          </li>
        ))}
      </ol>
    </div>
  );
}

function ShadeBar({ total, goal, caption }: { total: number; goal: number; caption: string }) {
  const [filled, setFilled] = useState(0);
  const [checked, setChecked] = useState<boolean | null>(null);
  return (
    <div className="rounded-2xl bg-[#F4F1EA] p-4">
      <p className="mb-3 font-semibold text-teal-900">{caption}</p>
      <div className="flex gap-1.5">
        {Array.from({ length: total }, (_, index) => (
          <button
            key={index}
            type="button"
            aria-label={`Piece ${index + 1}`}
            onClick={() => {
              setFilled(index + 1 === filled ? index : index + 1);
              setChecked(null);
            }}
            className={`h-12 flex-1 rounded-lg ${index < filled ? "bg-teal-700" : "bg-white"}`}
          />
        ))}
      </div>
      <CheckRow checked={checked} onCheck={() => setChecked(filled === goal)} success="That's the amount." nudge={`Count again. We're aiming for ${goal} of ${total}.`} />
    </div>
  );
}

function ShadeGrid({ cols, rows, goal, caption }: { cols: number; rows: number; goal: number; caption: string }) {
  const [on, setOn] = useState<boolean[]>(() => Array(cols * rows).fill(false));
  const [checked, setChecked] = useState<boolean | null>(null);
  const count = on.filter(Boolean).length;
  return (
    <div className="rounded-2xl bg-[#F4F1EA] p-4">
      <p className="mb-3 font-semibold text-teal-900">{caption}</p>
      <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {on.map((cell, index) => (
          <button
            key={index}
            type="button"
            aria-label={`Square ${index + 1}`}
            onClick={() => {
              setOn((current) => current.map((value, cellIndex) => (cellIndex === index ? !value : value)));
              setChecked(null);
            }}
            className={`h-10 rounded-md ${cell ? "bg-teal-700" : "bg-white"}`}
          />
        ))}
      </div>
      <CheckRow checked={checked} onCheck={() => setChecked(count === goal)} success="The rectangle is covered." nudge={`Shade ${goal} squares. You have ${count}.`} />
    </div>
  );
}

function ChoiceTiles({ caption, options }: { caption: string; options: { label: string; correct: boolean }[] }) {
  const [picked, setPicked] = useState<number | null>(null);
  return (
    <div className="rounded-2xl bg-[#F4F1EA] p-4">
      <p className="mb-3 font-semibold text-teal-900">{caption}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((option, index) => {
          const chosen = picked === index;
          const tone = chosen ? (option.correct ? "bg-emerald-600 text-white" : "bg-amber-500 text-white") : "bg-white text-stone-800";
          return (
            <button key={option.label} type="button" onClick={() => setPicked(index)} className={`rounded-2xl px-4 py-3 text-lg font-semibold shadow-sm ${tone}`}>
              {option.label}
            </button>
          );
        })}
      </div>
      {picked != null && (
        <p className="mt-3 text-sm text-stone-600">
          {options[picked].correct ? "That's the one." : "Try the other tile. Take the operations in order."}
        </p>
      )}
    </div>
  );
}

function PracticeStep({
  index,
  prompt,
  expected,
  success,
  nudge,
}: {
  index: number;
  prompt: string;
  expected: Parameters<typeof matchesExpected>[1];
  success: string;
  nudge: string;
}) {
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<boolean | null>(null);
  return (
    <form
      className="rounded-2xl border border-stone-200 bg-white p-4"
      onSubmit={(event) => {
        event.preventDefault();
        setResult(matchesExpected(parseSpokenMath(answer), expected));
      }}
    >
      <p className="font-semibold text-stone-800">Try {index}. {prompt}</p>
      <div className="mt-2 flex gap-2">
        <input
          value={answer}
          onChange={(event) => {
            setAnswer(event.target.value);
            setResult(null);
          }}
          className="min-w-0 flex-1 rounded-xl border border-stone-200 px-3 py-2"
          aria-label={prompt}
        />
        <button type="submit" className="rounded-xl bg-teal-700 px-3 py-2 font-semibold text-white">
          Check
        </button>
      </div>
      {result === true && <p className="mt-2 text-sm text-emerald-700">{success}</p>}
      {result === false && <p className="mt-2 text-sm text-amber-700">{nudge}</p>}
    </form>
  );
}

function CheckRow({
  checked,
  onCheck,
  success,
  nudge,
}: {
  checked: boolean | null;
  onCheck: () => void;
  success: string;
  nudge: string;
}) {
  return (
    <div className="mt-3">
      <button type="button" onClick={onCheck} className="rounded-xl bg-indigo-700 px-3 py-2 text-sm font-semibold text-white">
        Check the picture
      </button>
      {checked === true && <p className="mt-2 text-sm text-emerald-700">{success}</p>}
      {checked === false && <p className="mt-2 text-sm text-amber-700">{nudge}</p>}
    </div>
  );
}
