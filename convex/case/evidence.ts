export type Role = "archivist" | "interviewer" | "technician";
export type Evidence = {
  id: string; title: string; kind: "clipping" | "photo" | "memo" | "note" | "receipt" | "printout" | "web" | "statement" | "map" | "card" | "envelope" | "cipher";
  body: string; image?: string; x: number; y: number; rot: number; start?: boolean; about?: string[];
  /** A detail only one specialism notices. Solo players hold every specialism. */
  lens?: { role: Role; note: string };
};
// x / y are fractions of the corkboard.
export const EVIDENCE: Evidence[] = [
  { id: "gazette", title: "Gazette, Monday 26 October 1998", kind: "clipping", start: true, x: .13, y: .24, rot: -2.5, about: ["marsh"],
    body: "INVENTOR LOST TO THE SEA\nOttilie Marsh, 41, founder of Halcyon Tidal Instruments, is feared drowned after her coat and one shoe were found on the Gauge House ladder early on Sunday.\nMiss Marsh was to unveil the Meridian, a machine said to foretell any tide in the world, at the Harbour Club this morning.\nHer partner, Mr Conrad Pell, called the loss \"beyond arithmetic\". The unveiling will go ahead on Friday in her memory.",
    lens: { role: "archivist", note: "The Gazette went to press at noon on Sunday. Pell had already fixed the new date." } },
  { id: "ladder", title: "Gauge House ladder, 07:10 Sunday", kind: "photo", image: "ladder", start: true, x: .37, y: .2, rot: 3, about: ["marsh"],
    body: "Coat, folded over the rail. One shoe, left, on the third rung. No note.",
    lens: { role: "technician", note: "The coat is folded lining-out. That is how you carry someone else's coat, not how you take off your own." } },
  { id: "watch", title: "Wristwatch, found on the platform", kind: "photo", image: "watch", start: true, x: .515, y: .17, rot: -4, about: ["marsh"],
    body: "Strap torn. Glass broken. Stopped at 1:40.",
    lens: { role: "technician", note: "Mechanical, hand-wound. It showed local time, whatever local time was." } },
  { id: "memo", title: "Constabulary memorandum", kind: "memo", start: true, x: .12, y: .66, rot: 1.5, about: ["pell", "wren", "aubry", "rennie", "crewe"],
    body: "PORT MERROW CONSTABULARY\nRe: MARSH, Ottilie. Sunday 25 October 1998\nWatch stopped 1.40 a.m. We take this as the time she entered the water.\nC. PELL, partner. At the Harbour Club. Bar chit stamped 1.46 a.m., six minutes later. The Gauge House is fifteen minutes' walk. Eliminated.\nT. WREN, engineer. Says he was at home. Nobody to vouch for him.\nH. AUBRY, Norrland Maritime. Made two offers for the company.\nJ. RENNIE, sister. Says she was at home in Carrow, forty miles off.\nA. CREWE, lamp keeper. Reports a quiet night, lamp burning.\nMisadventure or suicide. Recommend we close.",
    lens: { role: "interviewer", note: "Five people, five accounts, and the constable checked exactly one of them." } },
  { id: "chit", title: "Harbour Club bar chit No. 4421", kind: "receipt", start: true, x: .29, y: .56, rot: -5, about: ["pell"],
    body: "THE HARBOUR CLUB\nNo. 4421\nSUN 25 OCT 98   01:46\n1 brandy, large     3.20\nSigned: C. Pell",
    lens: { role: "archivist", note: "The till prints the number and the time. The number comes from a counter. The time comes from the clock on the wall." } },
  { id: "map", title: "Port Merrow harbour", kind: "map", image: "map", start: true, x: .5, y: .56, rot: 1, about: [],
    body: "Harbour Club to Gauge House, by the breakwater: 15 minutes on foot.\nLamp House, on the opposite pier.\nSt Brannock's Steps, below the Lantern Guest House, on the inner shore." },
  { id: "team", title: "Halcyon Tidal, summer 1998", kind: "photo", image: "team", start: true, x: .69, y: .2, rot: 2.5, about: ["marsh", "pell", "wren"],
    body: "On the back, in ink: O. Marsh, C. Pell, T. Wren. \"Before the trials.\"",
    lens: { role: "interviewer", note: "Marsh and Wren lean together. Pell stands a full step apart." } },
  { id: "card", title: "Card from her coat pocket", kind: "card", start: true, x: .87, y: .18, rot: -3, about: ["marsh"],
    body: "OTTILIE MARSH\nHalcyon Tidal Instruments\nstaff login: omarsh\nOn the back, in pencil: \"The Drowned Hour. It is all on my page.\"" },
  { id: "envelope", title: "Envelope, Harbour Club bin", kind: "envelope", start: true, x: .72, y: .6, rot: -2, about: ["pell"],
    body: "Swept up on Sunday morning. The bar's copy of the till roll, torn across. Somebody wanted it in pieces." },

  { id: "till_roll", title: "Till roll, pieced together", kind: "receipt", x: .3, y: .8, rot: 2, about: ["pell"],
    body: "THE HARBOUR CLUB  (bar copy)\n4416   01:41   2 stout\n4417   01:55   1 port\n4418   01:58   3 whisky\n4419   01:12   1 stout\n4420   01:31   2 port\n4421   01:46   1 brandy, large",
    lens: { role: "archivist", note: "A counter never runs backwards. A clock can." } },
  { id: "clock_notice", title: "Notice: clocks go back", kind: "web", x: .47, y: .84, rot: -2, about: [],
    body: "PORT MERROW HARBOUR AUTHORITY\nSummer time ends on Sunday 25 October. At 2.00 a.m. all public clocks will be put back to 1.00 a.m.\nMasters are reminded that the hour from one to two will occur twice. Logs should be kept in UTC.\n1.40 a.m. summer time is 00:40 UTC. 1.40 a.m. winter time is 01:40 UTC.",
    lens: { role: "technician", note: "Summer time is UTC plus one. After the change, local time and UTC are the same." } },
  { id: "tide_table", title: "Set of the flood, 25 October", kind: "web", x: .61, y: .82, rot: 3, about: ["marsh"],
    body: "PORT MERROW HARBOUR AUTHORITY\nOn the first of the flood the stream sets from the Gauge House across the basin to St Brannock's Steps.\nDrift time: about 25 minutes. Water: 11 degrees.\nAnything lost off the breakwater before two in the morning comes ashore at the Steps. After high water it goes out to sea.",
    lens: { role: "technician", note: "Twenty-five minutes at eleven degrees. Cold, but a swimmer lives." } },
  { id: "homepage", title: "\"The Drowned Hour\", last changed", kind: "web", x: .84, y: .42, rot: 2, about: ["marsh"],
    body: "http://www.worldgate.example/~omarsh/\n\"Every autumn the town is given an hour that belongs to nobody. The fishermen called it slackwater.\"\nLast changed: Sunday 25 October 1998, 03:12 UTC",
    lens: { role: "archivist", note: "03:12 UTC. Two and a half hours after her watch stopped. Drowned women do not edit web pages." } },
  { id: "guest_board", title: "Lantern Guest House, kitchen board", kind: "web", x: .86, y: .8, rot: -3, about: ["rennie", "marsh"],
    body: "KITCHEN BOARD, SUNDAY\nRoom 2, Mr Dace: kipper.\nRoom 4, Mrs Rennie: breakfast for TWO on a tray, left at the door. Extra blankets. Two hot water bottles. No visitors, please.",
    lens: { role: "interviewer", note: "Mrs Rennie told the constable she was forty miles away." } },
  { id: "badge_mail", title: "Mail: missing badge", kind: "printout", x: .16, y: .45, rot: 3, about: ["wren", "pell"],
    body: "From: twren\nTo: omarsh, cpell\nDate: Fri 23 Oct 1998 17:10\nSubject: door badge\nI can't find my badge (07). I had it when Conrad and I went over the accounts at lunch. Can someone stop it until I get a new one? T." },
  { id: "ledger", title: "Sea trial accounts", kind: "printout", x: .24, y: .4, rot: -3, about: ["pell"],
    body: "HALCYON TIDAL: SEA TRIALS, 1998\nApproved by: C. Pell\nBoat hire, June      14,000   (vessel laid up all June)\nBoat hire, July      14,000   (vessel laid up all July)\nInstruments          22,500   (no delivery note)\nResults filed: 61 days of readings, all taken on days with no boat.",
    lens: { role: "archivist", note: "Sixty-one days of data from a boat that never left its cradle." } },
  { id: "cipher", title: "Attachment: MONDAY.TXT", kind: "cipher", x: .7, y: .42, rot: 1, about: ["marsh", "pell"],
    body: "" /* filled from CIPHERTEXT */ },
  { id: "speech", title: "MONDAY.TXT, deciphered", kind: "printout", x: .7, y: .4, rot: -2, about: ["marsh", "pell"],
    body: "What she meant to say on Monday:\n\"The Meridian works. The sea trials do not exist. Conrad Pell wrote the results at his desk and spent the money. I have told him I will say so from this stage. If I am not here to say it, ask him where he was in the hour that happened twice.\"",
    lens: { role: "interviewer", note: "\"I have told him.\" He knew what Monday would bring." } },
  { id: "door_log", title: "door.log, 00:21 and 00:44 UTC", kind: "printout", x: .36, y: .4, rot: 2, about: ["wren", "pell"],
    body: "GAUGE HOUSE, OUTER DOOR (UTC)\n00:21  BADGE 07 IN   T.WREN\n00:44  BADGE 07 OUT  T.WREN\nBADGE 01 (O.MARSH) HAS NOT LEFT" },
  { id: "gauge_log", title: "gauge.csv, 00:40 UTC", kind: "printout", x: .53, y: .36, rot: -2, about: ["marsh"],
    body: "SEA LEVEL IN THE GAUGE WELL (UTC)\n00:38   normal\n00:40   jumps about 30 cm in two minutes\n00:42   settling\nNo wave does that inside a stilling well. Something heavy went in beside it.",
    lens: { role: "technician", note: "00:40 UTC is 1:40 in the morning, summer time. The first 1:40." } },
  { id: "lamp_log", title: "lamp.log, 00:18 to 00:57 UTC", kind: "printout", x: .62, y: .36, rot: 4, about: ["crewe"],
    body: "BREAKWATER LAMP, SUPPLY (UTC)\n00:18   0.00 A   SWITCHED OFF BY HAND\n00:57   4.12 A   SWITCHED ON BY HAND\nThe keeper's written log says: \"Lamp burning all night.\"" },
  { id: "exchange_log", title: "exchange.log, 00:12 to 00:58 UTC", kind: "printout", x: .8, y: .56, rot: -3, about: ["wren", "aubry"],
    body: "DATA CALLS OUT OF TOWN (UTC)\nT Wren, 3 Chapel Row   00:12 to 00:58   to Norrland Maritime\nHis line was busy, from his flat, for 46 minutes." },
  { id: "shoes", title: "Cloakroom ticket 88", kind: "receipt", x: .2, y: .82, rot: -4, about: ["pell"],
    body: "THE HARBOUR CLUB: CLOAKROOM\nTicket 88\n1 pr gentleman's shoes, SOAKED, salt. To dry by boiler.\nTaken in after the clocks were changed.\nName: Mr Pell",
    lens: { role: "interviewer", note: "He told the constable he never left the building." } },
  { id: "st_pell", title: "Tape: Conrad Pell", kind: "statement", x: .41, y: .7, rot: 2, about: ["pell"],
    body: "PELL: \"Nobody could have helped her. You couldn't see your own hand out there with the lamp gone.\"\nThe keeper's log, and the police, both say the lamp was lit." },
  { id: "st_crewe", title: "Tape: Ansel Crewe", kind: "statement", x: .59, y: .69, rot: -3, about: ["crewe", "pell"],
    body: "CREWE: \"Fifty pounds to leave her dark for forty minutes. I thought it was whisky coming in. He gave it me in a Harbour Club envelope. Good shoes, he had. I was up at the lamp house the whole while, across the water. I never touched that girl.\"" },
  { id: "st_wren", title: "Tape: Tobias Wren", kind: "statement", x: .79, y: .72, rot: 3, about: ["wren", "aubry"],
    body: "WREN: \"I sold Aubry the drawings. That's where I was, sat at home watching a progress bar. The badge went missing on the Friday, after lunch with Conrad.\"" },
  { id: "st_aubry", title: "Water taxi receipt", kind: "receipt", x: .92, y: .6, rot: -2, about: ["aubry"],
    body: "MERROW WATER TAXI\nSun 25 Oct, 12.30 a.m.\n1 passenger, Gauge House steps to Norrland pier, across the bay\nPaid: H. Aubry\nNext sailing back: 7.00 a.m." },
  { id: "st_rennie", title: "Tape: Judith Rennie", kind: "statement", x: .92, y: .4, rot: 3, about: ["rennie", "marsh"],
    body: "RENNIE: \"She came up the Steps on her hands and knees. She said he would only do it again, and do it better. So I shut the door and I lied to a policeman. Now you know. Please don't let him find out.\"" },
];

export const CIPHER_KEY = "SLACKWATER";
export function vigenere(text: string, key: string, dir: 1 | -1) {
  const k = key.toUpperCase().replace(/[^A-Z]/g, ""); if (!k) return text;
  let i = 0;
  return text.toUpperCase().replace(/[A-Z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 65 + dir * (k.charCodeAt(i++ % k.length) - 65) + 26) % 26) + 65));
}
const PLAIN = "THE MERIDIAN WORKS. THE SEA TRIALS DO NOT EXIST. CONRAD PELL WROTE THE RESULTS AT HIS DESK AND SPENT THE MONEY. I HAVE TOLD HIM I WILL SAY SO FROM THIS STAGE.";
const c = EVIDENCE.find((e) => e.id === "cipher")!;
c.body = "The key is the fishermen's word for an hour that belongs to nobody.\n\n" + vigenere(PLAIN, CIPHER_KEY, 1);
export const byId = new Map(EVIDENCE.map((e) => [e.id, e]));
