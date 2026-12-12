import type { AvatarMood } from "@/lib/domain/types";

const MOOD_LINE: Record<AvatarMood, string> = {
  idle: "Here with you",
  happy: "Glad you are here",
  listening: "Listening",
  thinking: "Thinking with you",
  speaking: "Talking with you",
  celebrating: "That was lovely",
  encouraging: "Right here with you",
};

export function AdaAvatar({
  mood,
  voiceOn = false,
  facing = false,
}: {
  mood: AvatarMood;
  voiceOn?: boolean;
  facing?: boolean;
}) {
  return (
    <figure className="flex h-full min-h-0 w-full items-center justify-center">
      <div
        className="ada-stage relative h-full w-full"
        data-voice={voiceOn ? "on" : "off"}
      >
        <span className="ada-ring" />
        <span className="ada-ring" />
        <span className="ada-ring" />
        <div className={`ada ada-${mood} ${facing ? "ada-turn" : ""} relative h-full w-full`}>
          <svg viewBox="0 0 220 250" preserveAspectRatio="xMidYMid meet" className="h-full w-full" aria-hidden="true">
            <ellipse cx="110" cy="232" rx="54" ry="10" fill="#E7DCCB" />
            <g className="ada-star">
              <path d="M28 46l4 9 9 .8-7 6 2.2 9L28 66l-8.2 4.8 2.2-9-7-6 9-.8z" fill="#E0A14A" />
              <path d="M188 38l3 7 7 .6-5.4 4.6 1.7 7L188 54l-6.3 3.2 1.7-7-5.4-4.6 7-.6z" fill="#F3D7A1" />
            </g>
            <g className="ada-sparkle">
              <circle cx="46" cy="78" r="3" fill="#E0A14A" />
              <circle cx="176" cy="70" r="2.4" fill="#E7B2A4" />
              <circle cx="168" cy="108" r="2" fill="#C46B4A" />
            </g>
            <g className="ada-bob">
              <path d="M62 168c8 36 88 40 104 2 6-14 8-28 4-40H70c-2 12-4 26-8 38z" fill="#A3523A" />
              <path d="M78 150h64c8 18 6 34-2 48H84c-10-14-12-30-6-48z" fill="#C46B4A" />
              <path d="M86 168c18 10 34 10 52 0" stroke="#E0A14A" strokeWidth="8" strokeLinecap="round" />
              <path d="M58 156c-16 8-22 28-14 40" stroke="#A3523A" strokeWidth="12" strokeLinecap="round" />
              <path d="M164 156c16 8 22 28 14 40" stroke="#A3523A" strokeWidth="12" strokeLinecap="round" />
              <circle cx="48" cy="198" r="9" fill="#F6C9A8" />
              <circle cx="176" cy="198" r="9" fill="#F6C9A8" />
              <g className="ada-head">
                <path d="M58 118c2-46 102-52 112-4-8 10-18 14-28 14H84c-10 0-18-4-26-10z" fill="#5C3A32" />
                <circle cx="112" cy="112" r="48" fill="#F6C9A8" />
                <path d="M70 96c8-28 64-34 84-8-16-10-54-12-84 8z" fill="#5C3A32" />
                <path d="M148 78c10 4 16 14 14 24-8-8-16-14-14-24z" fill="#E0A14A" />
                <g className="ada-eyes">
                  <ellipse cx="98" cy="112" rx="6.5" ry="7.5" fill="#243036" />
                  <ellipse cx="136" cy="112" rx="6.5" ry="7.5" fill="#243036" />
                  <circle cx="100" cy="109" r="2" fill="#fff" />
                  <circle cx="138" cy="109" r="2" fill="#fff" />
                </g>
                <path d="M88 104c4-6 12-6 16-1" stroke="#C4846A" strokeWidth="2" strokeLinecap="round" fill="none" />
                <path d="M128 103c4-5 12-5 16 0" stroke="#C4846A" strokeWidth="2" strokeLinecap="round" fill="none" />
                <ellipse cx="84" cy="124" rx="7" ry="4" fill="#F3A7A0" opacity="0.85" />
                <ellipse cx="150" cy="124" rx="7" ry="4" fill="#F3A7A0" opacity="0.85" />
                <path className="ada-mouth-smile" d="M96 132c6 8 24 8 32 0" stroke="#C46B6B" strokeWidth="3" strokeLinecap="round" fill="none" />
                <path className="ada-mouth-warm" d="M92 130c8 14 32 14 40 0-8 6-32 6-40 0z" fill="#C46B6B" />
                <ellipse className="ada-mouth-open" cx="112" cy="136" rx="9" ry="7" fill="#9B3D4A" />
              </g>
            </g>
          </svg>
        </div>
        <div className="ada-voice" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
      </div>
      <figcaption className="sr-only">
        Ada. {MOOD_LINE[mood]}
      </figcaption>
    </figure>
  );
}
