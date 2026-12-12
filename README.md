# MathMap

A Grade 5–6 diagnostic tutor for parents and personal tutors. Ada talks a student through a short adaptive session, the concept mastery map lights up live, and a root-gap trace points at the prerequisite to practice first. Each concept can open a Mexty lesson.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The default view is the landscape **Tutor Console**: Ada on the left of one stage, thumb controls on both edges, and a teaching area that moves between a question and a lesson without leaving the conversation.

- The left **Talk** button starts a public WebRTC conversation. No API key is required. The prefilled agent id is `agent_1701m9m8z48yef3tq8mzsvxfkvqe` (editable from the corner menu as ElevenLabs Agent ID). Tap again to mute. **End** hangs up.
- While a question is up, the right buttons are **A B C D**. Otherwise they are **Next**, **Explain**, **Mexty**, and **Topics**. A typed answer still works from the line under the stage.
- **Mexty** opens the interactive lesson in the teaching area, beside Ada. **Topics** and the left **Parent map** button slide the live concept map over the stage. **Parent view** opens the grown-up map.
- **Load Sample Student** and **Reset Session** live in the corner menu, and again on the parent map.

## ElevenLabs voice

Live two-way voice uses `@elevenlabs/react` `useConversation` with `connectionType: "webrtc"`. The agent can call:

- `record_concept_result` — updates a concept to `mastered`, `developing`, or `root_gap`, stores the student answer and note, and highlights `next_concept_id` as in progress.
- `set_avatar_mood` — sets Ada to `idle`, `happy`, `listening`, `thinking`, `speaking`, `celebrating`, or `encouraging`.

While the session is connected, Ada’s mood also follows `conversation.isSpeaking` (speaking) and the connected waiting state (listening).

Local practice speaks with ElevenLabs Text to Speech when a key is available, and falls back to `speechSynthesis` otherwise.

Add a key in either place:

1. Settings drawer (sent only as the `x-elevenlabs-key` header to `/api/tts`).
2. `.env.local`:

```bash
ELEVENLABS_API_KEY=your_key
```

The default voice is Bella (`hpp4J3VqNfWAUOO0d1Us`) and the default model is `eleven_v4_turbo`. Copy `.env.example` if you want the variable names.

## Mexty lessons

Launch Mexty Lesson checks `/api/mexty/<concept-id>` (so a missing file does not 404 in the console) and then:

1. Renders `public/mexty/<concept-id>/index.html` when that export exists. Factors & multiples, adding & subtracting fractions, and ratios & unit rates already ship with standalone lessons.
2. Otherwise shows the built-in manipulative and two guided practice steps, so the stage is never blank.

Settings has an optional **Open in Mexty** URL per concept. The modal keeps the packaged lesson and adds a link that opens that live workspace or block in a new tab.

Concept ids: `place-value-decimals`, `order-of-operations`, `factors-multiples`, `equivalent-fractions`, `add-sub-fractions`, `mul-div-fractions`, `decimal-operations`, `frac-dec-percent`, `ratios-unit-rates`, `proportions-percents`, `area-volume`, `intro-algebra`.

## Checks

```bash
npm test
npm run lint
npm run build
```
