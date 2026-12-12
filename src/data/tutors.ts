export type TutorId = "ada" | "leo" | "mira" | "kai" | "theo";

export type Tutor = {
  id: TutorId;
  name: string;
  agentId: string;
  avatar: string;
  tagline: string;
  accentColor: string;
  greeting: string;
};

export const TUTORS: readonly Tutor[] = [
  {
    id: "ada",
    name: "Ada",
    agentId: "agent_1701m9m8z48yef3tq8mzsvxfkvqe",
    avatar: "/tutors/ada.webp",
    tagline: "Your patient puzzle buddy",
    accentColor: "#14B8A6",
    greeting: "Hi, I'm Ada. Your patient puzzle buddy.",
  },
  {
    id: "leo",
    name: "Coach Leo",
    agentId: "agent_5901m9mfgxc5emnbvvydkgcc8jch",
    avatar: "/tutors/leo.webp",
    tagline: "Math is a team sport!",
    accentColor: "#F97316",
    greeting: "Hi, I'm Coach Leo. Math is a team sport!",
  },
  {
    id: "mira",
    name: "Mira",
    agentId: "agent_8101m9mfgzehfgqrf8mjdk01nrd6",
    avatar: "/tutors/mira.webp",
    tagline: "Let's bake up some math",
    accentColor: "#E8607A",
    greeting: "Hi, I'm Mira. Let's bake up some math.",
  },
  {
    id: "kai",
    name: "Kai",
    agentId: "agent_8601m9mfh1ksexmb7yphjtkfmrzp",
    avatar: "/tutors/kai.webp",
    tagline: "Blast off into numbers",
    accentColor: "#6366F1",
    greeting: "Hi, I'm Kai. Blast off into numbers.",
  },
  {
    id: "theo",
    name: "Grandpa Theo",
    agentId: "agent_4601m9mfh46ee76bqyc9qh6mtshs",
    avatar: "/tutors/theo.webp",
    tagline: "Every puzzle hides a clue",
    accentColor: "#65A30D",
    greeting: "Hi, I'm Grandpa Theo. Every puzzle hides a clue.",
  },
];

export const DEFAULT_TUTOR_ID: TutorId = "ada";

export function tutorById(id: TutorId): Tutor {
  return TUTORS.find((tutor) => tutor.id === id) ?? TUTORS[0];
}

export function tutorIdForAgent(agentId: string): TutorId {
  return TUTORS.find((tutor) => tutor.agentId === agentId.trim())?.id ?? DEFAULT_TUTOR_ID;
}

export function isKnownAgent(agentId: string): boolean {
  return TUTORS.some((tutor) => tutor.agentId === agentId.trim());
}
