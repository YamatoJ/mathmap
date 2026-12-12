# 2 Sigma

A Grade 5–6 diagnostic tutor for parents and personal tutors. Ada talks a student through a short adaptive session, the concept mastery map lights up live, and a root-gap trace points at the prerequisite to practice first. Each concept can open a Mexty lesson.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The default view is the landscape **Tutor Console**: the active tutor on the left of one stage, thumb controls on both edges, and a teaching area that moves between a question, a visual aid, and a Mexty activity without leaving the conversation.

- Five circular portraits along the top of the stage switch Ada, Coach Leo, Mira, Kai, and Grandpa Theo. The map stays put. If a voice session is open, it ends so the next **Talk** connects to the tutor you just chose.
- The left **Talk** button starts a public WebRTC conversation with the selected tutor. No API key is required. Tap it again to **pause**: the WebRTC stream ends, the tutor goes silent, and the button reads **Paused**. One more tap resumes with the same tutor, concept, and captions. **End** hangs up without the paused state.
- Captions of what the tutor is saying sit under the teaching area. **CC** toggles them. They start on.
- While a question is up, the right buttons are **A B C D**. Otherwise they are **Next**, **Explain**, **Mexty**, and **Topics**. A typed answer still works from the line under the stage. **Visual Guide (Mexty)** opens that concept's interactive block in the teaching area.
- **Topics** and the left **Parent map** button slide the live concept map over the stage. **Parent view** opens the grown-up map, with a Visual Guide on every concept.
- **Load Sample Student** and **Reset Session** live in the corner menu, and again on the parent map.

## ElevenLabs voice

Live two-way voice uses `@elevenlabs/react` `useConversation` with `connectionType: "webrtc"`. The agent can call:

- `record_concept_result` — updates a concept to `mastered`, `developing`, or `root_gap`, stores the student answer and note, and highlights `next_concept_id` as in progress.
- `set_avatar_mood` — sets the tutor to `idle`, `happy`, `listening`, `thinking`, `speaking`, `celebrating`, or `encouraging`.

While the session is connected, the portrait’s mood also follows `conversation.isSpeaking` (speaking) and the connected waiting state (listening). Pausing ends the stream, so the tutor cannot keep talking.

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

1. Renders `public/mexty/<concept-id>.html` when that export exists. All 12 concepts ship with a real Mexty block, and they share `public/mexty/mexty-block.js`.
2. Otherwise uses a custom Mexty URL from Settings, then `public/mexty/<concept-id>/index.html`, then the built-in manipulative, so the stage is never blank.

Settings has an optional **Open in Mexty** URL per concept. The modal keeps the packaged lesson and adds a link that opens that live workspace or block in a new tab.

Concept ids: `place-value-decimals`, `order-of-operations`, `factors-multiples`, `equivalent-fractions`, `add-sub-fractions`, `mul-div-fractions`, `decimal-operations`, `frac-dec-percent`, `ratios-unit-rates`, `proportions-percents`, `area-volume`, `intro-algebra`.

## Checks

```bash
npm test
npm run lint
npm run build
```
