# Architecture

One Convex deployment serves the client, the API and the fictional Web. There is no other server.

## The truth system
The solution lives in `convex/case/` and is never sent to a client or a model.
1. A room holds evidence only through `discover()` in `convex/lib.ts`. `rooms.board` returns only what that room has found.
2. When a detective speaks, `unlockable()` decides from the evidence held and the question asked what the suspect may now admit. No model is involved.
3. The model receives that suspect's public story plus the facts released to it, and voices one reply.
4. `leaks()` rejects a reply containing anything unreleased and substitutes a scripted line, labelled "from the file" on the tape.
5. Unlocks and new evidence are saved whether the model or the script spoke, so progress never depends on a model.

The repository is public, so a player can read the ending here. The running game does not reveal it.

## Access and abuse
- A browser holds a random 256-bit token. The server stores its SHA-256, and every public function checks it against the room. Case numbers are invitations: whoever has one can join, up to six.
- Per-player, per-room and global daily limits cover questions, sandbox commands and errands (`convex/lib.ts`), so spending is capped.
- Player text is length-limited, stripped of control characters, and given to models as quoted data.
- Sandboxes are ephemeral, network-blocked, contain only four fictional files and no secrets, and limit CPU, processes and time.
- The legman's results count only if they name a page we publish. Its browser session is always ended and has a credit cap.
- The Photon webhook checks an HMAC over the raw body, a five-minute window and message ids. Contact addresses never reach a client.
- The 1998 pages load in a sandboxed iframe with a strict content policy.

## The room
`art/room.py` renders the office in Blender Cycles. The evidence is live HTML placed in the plate's coordinates, so it stays sharp, selectable and keyboard-accessible. `src/Stage.tsx` is the camera.

## The demo and the tutorial
Both are the same `Guide` (`src/Guide.tsx`) given different steps (`src/tours.ts`). A step points at a live element and finishes when the backend state or a client event shows the action really happened, so it cannot advance on a pretend result.

The demo opens an ordinary room with `demo: true`, which pins one extra paper and silences the first telephone call. The second monitor is an iframe of the same app with its own token (`src/Demo.tsx`), so what it shows arrives through Convex like any other player. The closing record reads the room's own rows: sessions, papers, threads, the `ms` stored with each terminal run and answer, and the errand's status.

## The film
Convex static hosting does not answer byte-range requests, so a plain video element could not seek. `src/Film.tsx` downloads the file whole, shows the progress, and plays it from memory.
