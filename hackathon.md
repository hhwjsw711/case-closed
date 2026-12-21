# Hackathon log

- **Project:** Case Closed
- **Event:** Build Break
- **What it does:** A realtime multiplayer detective game in which one to six players investigate a disappearance around a shared corkboard.
- **Live app:** not deployed
- **Repo:** none
- **Frontend:** not deployed
- **Convex deployment:** not deployed
- **Components:** @convex-dev/rate-limiter, @convex-dev/static-hosting
- **Partner stack:** convex, daytona, photon, anchorbrowser
- **Convex features:** schema, indexes, queries, mutations, actions, HTTP actions, scheduled functions, realtime queries
- **Auth:** none
- **AI models:** anthropic/claude-haiku-5.5
- **Started:** 2026-12-21T07:44:22Z
- **Last updated:** 2026-12-21T08:20:58Z

## Partner evidence

- **Convex:** realtime board, truth system, in-game websites, webhook, rate limits (`convex/schema.ts`, `convex/rooms.ts`, `convex/board.ts`, `convex/http.ts`)
- **Daytona:** network-blocked sandbox behind the in-game terminal (`convex/sandbox.ts`)
- **Photon:** opt-in iMessage calls from witnesses, signed webhook (`convex/wire.ts`, `convex/http.ts`)
- **Anchor Browser:** browser agent that reads the in-game sites and pins evidence (`convex/legman.ts`)

## Log

### 2026-12-21 - 1338683
Built the first case end to end: shared board with threads and notes, five
suspects gated by server-side rules, two puzzles, a terminal, a 1998 Web, a
telephone, and a judged accusation. Partner code is written but has not yet run
against live services (`convex/`, `src/`). Added server and browser tests
(`convex/game.test.ts`, `e2e/play.spec.ts`).
