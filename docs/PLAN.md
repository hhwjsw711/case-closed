# Case Closed: plan and decisions

## Competition: confirmed vs assumed
Confirmed on buildbreak.sh (read 2026-12-20):
- Convex plus at least one partner; public GitHub repo; live URL; app started on or after 14 Dec 2026.
- One submission per person or team per week; teams of two at most; 18+; regional exclusions apply.
- Weeks 1-4 close Sunday 23:59 PT. Week 5 closes Fri 15 Jan 2027 17:00 PT. The same app may enter later weeks.
- Judges *and agents* read the repo to confirm partner use. Partner proof is source/config, not README prose.
- `hackathon.md` in the official format is recommended, not required.

Assumed: judging weighs originality, polish and working integrations (inferred from earlier Convex events; Build Break publishes no weights). A video is not listed as required.

## Decisions
| Decision | Why |
|---|---|
| Vite + React, not Next.js | No SSR need. One Convex deployment serves client, API and in-world web. |
| Blender path-traced plate + live DOM evidence | Offline global illumination with crisp, accessible, draggable documents. Realtime 3D could not match it on phones. |
| 1998 websites served by Convex HTTP actions | They are real public pages, so Anchor Browser can genuinely investigate them. |
| Suspects never receive the solution | A model cannot leak what it was not told. The server picks releasable facts per turn. |
| Statements unlock by rule, not by model | Progress is deterministic and testable; the model only performs the voice. |
| Photon is inbound-first | The player texts the line. We never collect a phone number in the client. |
| Every partner has an honest offline state | The case stays solvable; the UI says which service did not answer. |

## Risks
- Convex AI Gateway needs a paid team: support a direct provider key and a labelled scripted-statement mode.
- Daytona low tiers restrict network at org level: request `networkBlockAll` and rely on no secrets in the sandbox.
- Anchor sessions bill until ended: every run ends its session on success, failure and timeout, with a credit cap.

## Phases
1. Truth model + tests. 2. Backend. 3. Room, board, evidence. 4. Interrogation, web, terminal, wire. 5. Accusation + finale. 6. QA, partners live, deploy, trailer, submission.
