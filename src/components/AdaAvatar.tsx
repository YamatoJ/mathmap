import type { CSSProperties } from "react";
import Image from "next/image";
import type { Tutor } from "@/data/tutors";
import type { AvatarMood } from "@/lib/domain/types";

const MOOD_LINE: Record<AvatarMood, string> = {
  idle: "Here with you",
  happy: "Glad you are here",
  listening: "Listening",
  thinking: "Thinking",
  speaking: "Speaking",
  celebrating: "Celebrating",
  encouraging: "Encouraging",
};

const BADGED: ReadonlySet<AvatarMood> = new Set(["celebrating", "encouraging", "thinking", "listening", "speaking"]);

export function TutorPortrait({
  tutor,
  mood,
  voiceOn = false,
}: {
  tutor: Tutor;
  mood: AvatarMood;
  voiceOn?: boolean;
}) {
  return (
    <figure className="flex h-full min-h-0 w-full items-center justify-center">
      <div
        className="tutor-stage"
        data-voice={voiceOn ? "on" : "off"}
        style={{ "--tutor-accent": tutor.accentColor } as CSSProperties}
      >
        <span className="tutor-halo" />
        <span className="tutor-halo" />
        <Image src={tutor.avatar} alt="" width={384} height={384} className="tutor-portrait" priority />
        {BADGED.has(mood) && <span className="tutor-mood">{MOOD_LINE[mood]}</span>}
      </div>
      <figcaption className="sr-only">
        {tutor.name}. {tutor.tagline}. {MOOD_LINE[mood]}
      </figcaption>
    </figure>
  );
}
