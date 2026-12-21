# Development log

## State on 21 December 2026

**Tested and passing, against a local Convex backend**
- 25 server tests: every clue reachable, logs agree with the story, access control, no undiscovered clue or answer sent to a client, suspects stay shut until the evidence is held, model replies that leak are discarded (with a stubbed model), webhook signatures, a full playthrough to 100 per cent.
- 3 browser tests in Chrome: the whole case solo through the interface (both puzzles, telephone, terminal, 1998 Web, staff login, five interviews, a wrong accusation, reopening, the right one); two detectives syncing, including going offline and coming back; bad codes and lost files.
- Every screen inspected at 1440x810 and 390x844. Production build and type checks pass.

**Verified against the live service**
- Daytona (`node e2e/live-daytona.mjs`): real shell and Python in a sandbox, under 5 s to start and about 0.7 s per command. Outbound network refused, no secrets in the environment, a 30-second command cut off at 10.

**Written, not yet run against the live service**
- Anchor Browser errands, Photon messages, AI-voiced suspects. No credentials have been set. What has been tested is what the game does without them.
- Deployment to a public URL.

## Found and fixed in testing
- Chrome's GPU raster drops small text inside rotated elements with stacked CSS filters: half the board was blank. Shadows and lamp falloff no longer use filters.
- The door log had Wren using badge 07 the day after reporting it missing. Corrected, with a test.
- The telephone query sent a caller's words before anyone picked up, and the finale's text shipped in the client bundle. Both now stay on the server until earned.
- After reopening a case the old file stayed open over the desk.
- On phones the terminal and interviews could not be reached.

## Known issues
- `spectrum-ts` brings in 23 moderate npm advisories through its link-preview dependency (`css-what`). It runs only on the server and we do not use link previews. The offered fix is a breaking downgrade.
- Voices fall back to scripted lines, marked "from the file", when no model answers.

## Next
1. Connect the services and verify each one live. 2. Deploy. 3. Trailer from the live game. 4. Submit.
5. Explore generated cases, admitted only if they pass the same reachability and consistency tests.
