import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TUTORS } from "@/data/tutors";

describe("tutors", () => {
  it("lists the five public tutors", () => {
    expect(TUTORS.map((tutor) => tutor.name)).toEqual(["Ada", "Coach Leo", "Mira", "Kai", "Grandpa Theo"]);
    expect(new Set(TUTORS.map((tutor) => tutor.agentId)).size).toBe(5);
    expect(TUTORS[0].agentId).toBe("agent_1701m9m8z48yef3tq8mzsvxfkvqe");
  });

  it("matches the unpacked tutor catalog", () => {
    expect(existsSync("public/tutors/tutors.json")).toBe(true);
    const parsed = JSON.parse(readFileSync("public/tutors/tutors.json", "utf8")) as unknown;
    const list = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === "object" && Array.isArray((parsed as { tutors?: unknown }).tutors)
        ? (parsed as { tutors: unknown[] }).tutors
        : [];
    const agents = list.map((item) => {
      if (!item || typeof item !== "object") return "";
      const record = item as { agentId?: unknown; agent_id?: unknown };
      return typeof record.agentId === "string" ? record.agentId : typeof record.agent_id === "string" ? record.agent_id : "";
    });
    expect(agents).toEqual(TUTORS.map((tutor) => tutor.agentId));
  });
});
