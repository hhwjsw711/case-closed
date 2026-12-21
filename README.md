# Case Closed

A detective game for one to six people around one corkboard. Port Merrow, October 1998: an inventor vanishes on the night the clocks go back, and five people account for where they were at 1:40 in the morning.

**Play it: [fine-crane-901.convex.site](https://fine-crane-901.convex.site)**

![The opening: a rain-dark office with one lamp on](docs/screens/opening.jpg)

## Two minutes, no sign-up

Choose **Try the demo**. It opens a real case with a second detective signed in beside you on a small monitor. You move a photograph and it moves on both screens, run Python on a recovered disk, and put a log in front of a man who lied about it. Nothing in it is recorded. At the end it shows what ran and how long each service took, or that you skipped it.

| | |
|---|---|
| ![Two sessions, one board](docs/screens/demo-board.jpg) | ![Python in a Daytona sandbox](docs/screens/demo-daytona.jpg) |
| ![The keeper changes his story](docs/screens/demo-interview.jpg) | ![What really ran](docs/screens/demo-record.jpg) |

One paper is pinned ahead of time so the demo fits in two minutes. The demo says so too.

## The film

**[Watch the one-minute film](trailer/case-closed-film.mp4)** (sound on). An original short made in Blender for this project, with an original score. How it was made: [film/TREATMENT.md](film/TREATMENT.md), [film/ASSETS.md](film/ASSETS.md).

## Play

Open the case, sign your name, and send the case number to a colleague. The first case shows you round, one real action at a time. The manual (press `?`) explains each object, lists the keys and restarts the tour. Everything on the desk works: the board, the terminal, the telephone, the tape recorder, the notebook. When you know what happened, close the case. It can be solved by reasoning alone. **[docs/CASE_BIBLE.md](docs/CASE_BIBLE.md) contains the full solution.**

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
npm run e2e         # full playthrough, two players, demo, tutorial and film in Chrome
npm run typecheck
```

More: [architecture](docs/ARCHITECTURE.md), [creative direction](docs/CREATIVE_DIRECTION.md), [assets and licences](docs/ATTRIBUTION.md), [build log](hackathon.md). MIT licensed. Everyone and everywhere in the game is invented.
