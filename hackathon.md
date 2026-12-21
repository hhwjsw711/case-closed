# Hackathon log

- **Project:** Case Closed
- **Event:** Build Break
- **What it does:** A realtime multiplayer detective game in which one to six players investigate a disappearance around a shared corkboard.
- **Live app:** https://fine-crane-901.convex.site
- **Repo:** https://github.com/rdeepakpro/case-closed
- **Frontend:** Convex static hosting
- **Convex deployment:** https://fine-crane-901.convex.cloud
- **Components:** @convex-dev/rate-limiter, @convex-dev/static-hosting
- **Partner stack:** convex, daytona, anchorbrowser
- **Convex features:** schema, indexes, queries, mutations, actions, HTTP actions, scheduled functions, realtime queries
- **Auth:** none
- **AI models:** gpt-6-luna
- **Started:** 2026-12-21T07:44:22Z
- **Last updated:** 2026-12-21T21:34:39Z

## Partner evidence

- **Convex:** realtime board, truth system, in-game websites, webhook, rate limits (`convex/schema.ts`, `convex/rooms.ts`, `convex/board.ts`, `convex/http.ts`)
- **Daytona:** network-blocked sandbox behind the in-game terminal (`convex/sandbox.ts`)
- **Photon (built, not active in the live app):** opt-in iMessage calls from witnesses, signed webhook; wired in, off by default because it needs a dedicated line (`convex/wire.ts`, `convex/http.ts`)
- **Anchor Browser:** browser agent that reads the in-game sites and pins evidence (`convex/legman.ts`)

## Log

### 2026-12-21 - 1338683
Built the first case end to end: shared board with threads and notes, five
suspects gated by server-side rules, two puzzles, a terminal, a 1998 Web, a
telephone, and a judged accusation. Partner code is written but has not yet run
against live services (`convex/`, `src/`). Added server and browser tests
(`convex/game.test.ts`, `e2e/play.spec.ts`).

### 2026-12-21 - 81efa3a
Proved the Daytona terminal against the live service on a development
deployment. Shell and Python run over the case logs, outbound network is
refused, and long commands are cut off (`convex/sandbox.ts`,
`e2e/live-daytona.mjs`).

### 2026-12-21 - working tree
Proved the Anchor Browser errand live on the same deployment. Corrected the
status path and session parameter, after which the agent read the in-game sites
and pinned two pieces of evidence (`convex/legman.ts`, `e2e/live-legman.mjs`).
Suspects now speak through OpenAI, with the same server-side rules and scripted
fallback (`convex/interrogate.ts`, `e2e/live-voices.mjs`).
Published the repository and the live app, then played the whole case through on
the public deployment. Fixed the in-game web address, which had followed the
test deployment (`src/Desk.tsx`).

### 2026-12-21 - working tree
Rebuilt the site to match the film: a new opening page with a turnable clock, a
film viewer, a guided tutorial, a manual, and room plates rendered from the
film's own scene (`src/Opening.tsx`, `src/Film.tsx`, `src/Guide.tsx`,
`film/plates.py`). Added a two-minute demo that uses a second live session,
Daytona and the suspects' model, then lists what really ran (`src/Demo.tsx`).
Fixed browser-agent reports being discarded when the agent ran out of steps
(`convex/legman.ts`). Browser tests now cover the demo, tutorial, film and a
lost connection (`e2e/play.spec.ts`).
