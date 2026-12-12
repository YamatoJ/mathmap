import { CONCEPT_IDS, type ConceptId } from "@/lib/domain/types";

export function mextyHtmlPath(conceptId: ConceptId): string {
  return `/mexty/${conceptId}.html`;
}

export function nestedMextyPath(conceptId: ConceptId): string {
  return `/mexty/${conceptId}/index.html`;
}

export function resolveMextyLesson(options: {
  conceptId: ConceptId;
  flatExists: boolean;
  nestedExists: boolean;
  customUrl?: string;
}): { available: boolean; path: string | null } {
  if (options.flatExists) {
    return { available: true, path: mextyHtmlPath(options.conceptId) };
  }
  const custom = options.customUrl?.trim() ?? "";
  if (custom) return { available: true, path: custom };
  if (options.nestedExists) {
    return { available: true, path: nestedMextyPath(options.conceptId) };
  }
  return { available: false, path: null };
}

export const MEXTY_CONCEPT_IDS: readonly ConceptId[] = CONCEPT_IDS;
