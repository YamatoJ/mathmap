import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CONCEPT_IDS } from "@/lib/domain/types";
import { mextyHtmlPath, resolveMextyLesson } from "@/lib/mextyLesson";

describe("mexty lesson paths", () => {
  it("resolves every concept to a flat html export", () => {
    for (const id of CONCEPT_IDS) {
      expect(mextyHtmlPath(id)).toBe(`/mexty/${id}.html`);
      expect(resolveMextyLesson({ conceptId: id, flatExists: true, nestedExists: true }).path).toBe(`/mexty/${id}.html`);
    }
  });

  it("falls back to a custom url, then a nested export", () => {
    expect(
      resolveMextyLesson({
        conceptId: "area-volume",
        flatExists: false,
        nestedExists: true,
        customUrl: "https://mexty.example/area",
      }).path,
    ).toBe("https://mexty.example/area");
    expect(
      resolveMextyLesson({ conceptId: "area-volume", flatExists: false, nestedExists: true }).path,
    ).toBe("/mexty/area-volume/index.html");
    expect(
      resolveMextyLesson({ conceptId: "area-volume", flatExists: false, nestedExists: false }).available,
    ).toBe(false);
  });

  it("ships a real html file for every concept", () => {
    for (const id of CONCEPT_IDS) {
      expect(existsSync(`public/mexty/${id}.html`), id).toBe(true);
    }
    expect(existsSync("public/mexty/mexty-block.js")).toBe(true);
  });
});
