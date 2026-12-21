# Case Closed

A detective game for one to six people around one corkboard. Port Merrow, October 1998: an inventor vanishes on the night the clocks go back, and five people account for where they were at 1:40 in the morning.

**Play it: [fine-crane-901.convex.site](https://fine-crane-901.convex.site)**

![The shared board](docs/screenshots/board.jpg)

## The film

**[Watch the one-minute film](trailer/case-closed-film.mp4)** (sound on). An original short made in Blender for this project, with an original score. How it was made: [film/TREATMENT.md](film/TREATMENT.md), [film/ASSETS.md](film/ASSETS.md).

## Play

Open the case, sign your name, and send the case number to a colleague. Everything on the desk works: the board, the terminal, the telephone, the tape recorder, the notebook. When you know what happened, close the case. It can be solved by reasoning alone. **[docs/CASE_BIBLE.md](docs/CASE_BIBLE.md) contains the full solution.**

## How it uses Convex and its partners

| | What it does here | Where |
|---|---|---|
| **Convex** | Shared board, presence, threads and notes in realtime; the truth system; scheduled telephone calls; the 1998 Web, served as HTTP actions; webhook; rate limiting; static hosting | `convex/` |
| **Daytona** | The Gauge House terminal: real shell and Python over the case's logs, in a short-lived sandbox with no network | `convex/sandbox.ts` |
| **Anchor Browser** | "Send the legman": a real browser reads the game's own 1998 sites and pins what it finds | `convex/legman.ts` |
| **Photon** | Built but switched off: opt-in iMessage calls from witnesses. It needs a dedicated line, so calls ring on the in-game telephone instead | `convex/wire.ts`, `convex/http.ts` |

If a partner does not answer, the game says which one and carries on. See [docs/DEVLOG.md](docs/DEVLOG.md) for what has been verified live and what has not.

## Run it

Needs Node 22 or later. No accounts are required to play locally.

```bash
npm install
npx convex dev      # first terminal
npm run dev         # second terminal, http://localhost:5178
```

Optional keys are listed in [.env.example](.env.example). Set them with `npx convex env set NAME`.

```bash
npm test            # case logic, access control, leaks, webhook signatures
npm run e2e         # full playthrough and two-player sync in Chrome
npm run typecheck
```

More: [architecture](docs/ARCHITECTURE.md), [assets and licences](docs/ATTRIBUTION.md), [build log](hackathon.md). MIT licensed. Everyone and everywhere in the game is invented.
