import type { ConceptId } from "@/lib/domain/types";
import { CONCEPTS } from "@/lib/domain/concepts";

export type MextyLesson = {
  conceptId: ConceptId;
  title: string;
  summary: string;
  localPath: string;
};

export const MEXTY_LESSONS: Record<ConceptId, MextyLesson> = Object.fromEntries(
  Object.values(CONCEPTS).map((concept) => [
    concept.id,
    {
      conceptId: concept.id,
      title: concept.title,
      summary: concept.summary,
      localPath: `/mexty/${concept.id}/index.html`,
    },
  ]),
) as Record<ConceptId, MextyLesson>;
