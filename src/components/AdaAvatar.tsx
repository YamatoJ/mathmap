import type { AvatarMood } from "@/lib/domain/types";

const MOOD_LINE: Record<AvatarMood, string> = {
  idle: "Ada is here whenever you are",
  listening: "Ada is listening",
  thinking: "Ada is thinking with you",
  speaking: "Ada is talking",
  celebrating: "Ada is celebrating",
  encouraging: "Ada is right here with you",
};

export function AdaAvatar({ mood }: { mood: AvatarMood }) {
  return (
    <figure className="flex flex-col items-center">
      <div className={`ada ada-${mood} w-[168px]`} aria-hidden="true">
        <svg viewBox="0 0 220 250" className="h-auto w-full overflow-visible">
          <ellipse cx="110" cy="232" rx="54" ry="10" fill="#E7E0D4" />
          <g className="ada-star">
            <path d="M28 46l4 9 9 .8-7 6 2.2 9L28 66l-8.2 4.8 2.2-9-7-6 9-.8z" fill="#FBBF24" />
            <path d="M188 38l3 7 7 .6-5.4 4.6 1.7 7L188 54l-6.3 3.2 1.7-7-5.4-4.6 7-.6z" fill="#FDE68A" />
          </g>
          <g className="ada-sparkle">
            <circle cx="46" cy="78" r="3" fill="#FBBF24" />
            <circle cx="176" cy="70" r="2.4" fill="#5EEAD4" />
            <circle cx="168" cy="108" r="2" fill="#A5B4FC" />
          </g>
          <g className="ada-halo">
            <rect className="ada-bar" x="18" y="96" width="7" height="28" rx="3.5" fill="#5EEAD4" />
            <rect className="ada-bar" x="30" y="88" width="7" height="36" rx="3.5" fill="#2DD4BF" />
            <rect className="ada-bar" x="183" y="90" width="7" height="34" rx="3.5" fill="#2DD4BF" />
            <rect className="ada-bar" x="195" y="98" width="7" height="26" rx="3.5" fill="#5EEAD4" />
            <rect className="ada-bar" x="24" y="128" width="7" height="18" rx="3.5" fill="#99F6E4" />
          </g>
          <g className="ada-bob">
            <path d="M62 168c8 36 88 40 104 2 6-14 8-28 4-40H70c-2 12-4 26-8 38z" fill="#0F766E" />
            <path d="M78 150h64c8 18 6 34-2 48H84c-10-14-12-30-6-48z" fill="#14B8A6" />
            <path d="M86 168c18 10 34 10 52 0" stroke="#E07A5F" strokeWidth="8" strokeLinecap="round" />
            <path d="M58 156c-16 8-22 28-14 40" stroke="#0F766E" strokeWidth="12" strokeLinecap="round" />
            <path d="M164 156c16 8 22 28 14 40" stroke="#0F766E" strokeWidth="12" strokeLinecap="round" />
            <circle cx="48" cy="198" r="9" fill="#F8C9A4" />
            <circle cx="176" cy="198" r="9" fill="#F8C9A4" />
            <g className="ada-head">
              <path d="M58 118c2-46 102-52 112-4-8 10-18 14-28 14H84c-10 0-18-4-26-10z" fill="#1F6F78" />
              <circle cx="112" cy="112" r="48" fill="#F8C9A4" />
              <path d="M70 96c8-28 64-34 84-8-16-10-54-12-84 8z" fill="#1F6F78" />
              <path d="M148 78c10 4 16 14 14 24-8-8-16-14-14-24z" fill="#FBBF24" />
              <g className="ada-eyes">
                <ellipse cx="94" cy="112" rx="6.5" ry="7.5" fill="#243036" />
                <ellipse cx="132" cy="112" rx="6.5" ry="7.5" fill="#243036" />
                <circle cx="96" cy="109" r="2" fill="#fff" />
                <circle cx="134" cy="109" r="2" fill="#fff" />
              </g>
              <path d="M84 104c4-6 12-6 16-1" stroke="#C4846A" strokeWidth="2" strokeLinecap="round" fill="none" />
              <path d="M124 103c4-5 12-5 16 0" stroke="#C4846A" strokeWidth="2" strokeLinecap="round" fill="none" />
              <ellipse cx="80" cy="124" rx="7" ry="4" fill="#F3A7A0" opacity="0.85" />
              <ellipse cx="146" cy="124" rx="7" ry="4" fill="#F3A7A0" opacity="0.85" />
              <path className="ada-mouth-smile" d="M96 132c6 8 24 8 32 0" stroke="#C46B6B" strokeWidth="3" strokeLinecap="round" fill="none" />
              <path className="ada-mouth-warm" d="M92 130c8 14 32 14 40 0-8 6-32 6-40 0z" fill="#C46B6B" />
              <ellipse className="ada-mouth-open" cx="112" cy="136" rx="9" ry="7" fill="#9B3D4A" />
            </g>
          </g>
        </svg>
      </div>
      <figcaption className="mt-1 text-center">
        <p className="font-display text-xl text-teal-900">Ada</p>
        <p className="text-sm text-stone-500">{MOOD_LINE[mood]}</p>
      </figcaption>
    </figure>
  );
}
