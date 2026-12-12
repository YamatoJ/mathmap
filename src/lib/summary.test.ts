import { describe, expect, it } from "vitest";
import { diagnosticReducer } from "@/lib/adaptiveEngine";
import { createDiagnosticState } from "@/lib/domain/initial";
import { loadSampleStudent } from "@/lib/sampleStudent";
import { conversationPhase, lessonInvitation } from "@/lib/summary";

describe("tutor room cues", () => {
  it("stays quiet before a gap shows up", () => {
    const state = createDiagnosticState();
    expect(lessonInvitation(state)).toBeNull();
    expect(conversationPhase(state, "disconnected")).toBe("Warming up");
    expect(conversationPhase(state, "connecting")).toBe("Checking in");
  });

  it("names the work once a problem is on the table", () => {
    const started = diagnosticReducer(createDiagnosticState(), { type: "start-local" });
    expect(conversationPhase(started, "disconnected")).toBe("Learning together");
    const live = diagnosticReducer(createDiagnosticState(), { type: "live-connected" });
    expect(conversationPhase(live, "connected")).toBe("Checking in");
  });

  it("points at the root gap for the sample student", () => {
    const sample = loadSampleStudent();
    expect(lessonInvitation(sample)).toBe("factors-multiples");
    expect(conversationPhase(sample, "disconnected")).toBe("Mini-lesson ready");
  });
});