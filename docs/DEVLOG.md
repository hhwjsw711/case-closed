# Development log

## State on 21 December 2026

**Tested and passing, against a local Convex backend**
- 26 server tests: every clue reachable, logs agree with the story, access control, no undiscovered clue or answer sent to a client, suspects stay shut until the evidence is held, model replies that leak are discarded (with a stubbed model), webhook signatures, a full playthrough to 100 per cent.
- 3 browser tests in Chrome: the whole case solo through the interface (both puzzles, telephone, terminal, 1998 Web, staff login, five interviews, a wrong accusation, reopening, the right one); two detectives syncing, including going offline and coming back; bad codes and lost files.
- Every screen, including the ending, inspected at 1440x810 and 390x844. Production build and type checks pass.

**Verified against the live service**
- Daytona (`node e2e/live-daytona.mjs`): real shell and Python in a sandbox, under 5 s to start and about 0.7 s per command. Outbound network refused, no secrets in the environment, a 30-second command cut off at 10.

- Anchor Browser (`node e2e/live-legman.mjs`): read the in-game sites and pinned two correct clues in 76 s.
- Suspect voices (`node e2e/live-voices.mjs`): all five answer through OpenAI `gpt-6-luna` in 1.5 to 3 s. Nine test questions, including two prompt-injection attempts, released no secrets.
- Public deployment (https://fine-crane-901.convex.site): the 3 browser tests, the suspect voices, the Daytona terminal and the Anchor errand all pass against it.

**Written, not yet run against the live service**
- Photon messages. Credentials are accepted, but a single public iMessage number needs the Business plan, and the free plan would mean collecting players' phone numbers. Off for launch.

## Found and fixed in testing
- Chrome's GPU raster drops small text inside rotated elements with stacked CSS filters: half the board was blank. Shadows and lamp falloff no longer use filters.
- The door log had Wren using badge 07 the day after reporting it missing. Corrected, with a test.
- The telephone query sent a caller's words before anyone picked up, and the finale's text shipped in the client bundle. Both now stay on the server until earned.
- After reopening a case the old file stayed open over the desk.
- "Print page" could be pressed before the in-game page had loaded, and its reply was then wiped. The button now waits for the page.
- The first public build loaded its in-game web pages from the test deployment. The address now follows the client's own deployment.
- One of the public test runs failed to drop a till-roll scrap in its slot. Not reproduced in 70 further drags. The drop position is now checked on release, and interrupted touch drags are cleaned up.
- On phones the terminal and interviews could not be reached.

- A new thread's label box lost focus on release of the mouse, so typing went nowhere. It now keeps focus.

### Redesign
- The site was rebuilt around the film: new opening page, film viewer, live demo, tutorial and manual, and new room plates rendered from the film's scene.
- Focusing a field scrolled the room out of frame after a terminal command. The room can no longer scroll.
- On phones the tutorial card covered the button it asked for. It now carries that button itself, and folds away while a paper is held.
- Anchor Browser marks a run that used up its steps as an error even when it returns a sound report. We were discarding those. One of three errands failed this way; after the fix, three of three came back with evidence.
- With the server unreachable, the demo button waited silently. The page now says there is no line.
- On the first public run Daytona refused a sandbox: the account allows ten CPUs at once and idle ones were held for five minutes. The demo also moved on as if Python had answered. Sandboxes now go after one quiet minute, a waiting room takes back the one idle longest, and if none comes free the demo says no code ran. Tested with 13 rooms at once.

## Known issues
- `spectrum-ts` brings in 23 moderate npm advisories through its link-preview dependency (`css-what`). It runs only on the server and we do not use link previews. The offered fix is a breaking downgrade.
- Voices fall back to scripted lines, marked "from the file", when no model answers.

## Next
1. Connect the services and verify each one live. 2. Deploy. 3. Trailer from the live game. 4. Submit.
5. Explore generated cases, admitted only if they pass the same reachability and consistency tests.
