export type Question = { id: string; ask: string; options: { id: string; label: string }[]; answer: string; support: string[]; right: string; wrong: string };
export const QUESTIONS: Question[] = [
  { id: "who", ask: "Who was with her on the platform?", answer: "pell", support: ["shoes", "st_pell", "badge_mail", "st_wren", "exchange_log"],
    options: [["pell","Conrad Pell"],["wren","Tobias Wren"],["aubry","Helene Aubry"],["rennie","Judith Rennie"],["crewe","Ansel Crewe"],["nobody","Nobody. She was alone"]].map(([id,label])=>({id,label})),
    right: "Conrad Pell carried Wren's badge, and salt water home in his shoes.", wrong: "It was Conrad Pell, with Wren's badge in his hand. Wren was at home on the telephone line the whole time." },
  { id: "when", ask: "When did she go into the water?", answer: "first", support: ["gauge_log", "door_log", "clock_notice"],
    options: [["first","1:40, before the clocks went back"],["second","1:40, after the clocks went back"],["midnight","Before midnight"],["dawn","Just before dawn"]].map(([id,label])=>({id,label})),
    right: "The first 1:40. The Gauge House machine felt her fall at 00:40 UTC.", wrong: "It was the first 1:40, before the change. The gauge jumped at 00:40 UTC." },
  { id: "alibi", ask: "What is wrong with the 1:46 bar chit?", answer: "second", support: ["till_roll", "clock_notice"],
    options: [["second","It was stamped an hour later, in the second 1:46"],["forged","The signature is forged"],["other","Someone else drank the brandy"],["fine","Nothing. It is genuine and it clears him"]].map(([id,label])=>({id,label})),
    right: "Chit 4421 came after 4417, which reads 1:55. The hour had already turned over.", wrong: "The chit is real. It was stamped in the second 1:46, an hour after she fell. Chit 4417, sold earlier, reads 1:55." },
  { id: "why", ask: "Why?", answer: "trials", support: ["speech", "ledger"],
    options: [["trials","She was going to expose the forged sea trials"],["sale","She refused to sell the company"],["drawings","She found out about the stolen drawings"],["family","A quarrel over the family money"]].map(([id,label])=>({id,label})),
    right: "She had told him what she would say on Monday. He had three days to stop her.", wrong: "The sea trials never happened. She was going to say so on Monday, and she had told him." },
  { id: "lamp", ask: "Why was the breakwater dark?", answer: "bribe", support: ["st_crewe", "lamp_log", "st_pell"],
    options: [["bribe","The keeper was paid to put the lamp out"],["fault","The lamp failed"],["asleep","The keeper fell asleep"],["lit","It was not. The log says it was lit"]].map(([id,label])=>({id,label})),
    right: "Fifty pounds, in a Harbour Club envelope.", wrong: "Crewe was paid fifty pounds to switch it off. The current fell to nothing at 00:18." },
  { id: "where", ask: "Where is Ottilie Marsh now?", answer: "lantern", support: ["st_rennie", "guest_board", "homepage", "tide_table"],
    options: [["sea","At the bottom of the harbour"],["lantern","Alive, at the Lantern Guest House"],["norrland","Across the bay, with Norrland Maritime"],["ran","Gone. She staged it herself"]].map(([id,label])=>({id,label})),
    right: "Room 4. She has been waiting for somebody to do the sum.", wrong: "She is alive. The flood carried her to St Brannock's Steps, and her sister shut the door behind her." },
];
export type Answers = Record<string, { choice: string; support?: string }>;
export function judge(answers: Answers, held: Set<string>) {
  const lines = QUESTIONS.map((q) => {
    const a = answers[q.id]; const correct = a?.choice === q.answer;
    const proven = correct && !!a?.support && held.has(a.support) && q.support.includes(a.support);
    return { id: q.id, ask: q.ask, correct, proven, text: correct ? q.right : q.wrong, chosen: q.options.find((o) => o.id === a?.choice)?.label ?? "No answer", points: correct ? (proven ? 15 : 9) : 0 };
  });
  const missed = [...new Set(QUESTIONS.flatMap((q) => q.support))].filter((e) => !held.has(e));
  const base = lines.reduce((n, l) => n + l.points, 0); // max 90
  const score = Math.min(100, base + Math.round(10 * (1 - missed.length / new Set(QUESTIONS.flatMap((q) => q.support)).size)));
  const solved = lines.filter((l) => ["who", "alibi", "where"].includes(l.id)).every((l) => l.correct) && lines.filter((l) => l.proven).length >= 3;
  return { lines, missed, score, solved, rank: score >= 95 ? "Case closed" : solved ? "Solved, with loose ends" : score >= 40 ? "Half the truth" : "The wrong story" };
}
export const publicQuestions = QUESTIONS.map(({ id, ask, options }) => ({ id, ask, options }));
/** The reconstruction. It leaves the server only inside a verdict. */
export const REEL: [string, string][] = [
  ["01:18", "Across the water, the keeper switches off his lamp. Fifty pounds."], ["01:21", "A badge opens the Gauge House door. It is not in its owner's hand."], ["01:40", "A push. The machine that measures the sea feels her go in."], ["01:44", "The door closes. He walks fifteen minutes in wet shoes."],
  ["01:59", "The Harbour Club. Everyone is looking at the clock."], ["01:00", "The steward puts it back an hour, and they cheer."], ["01:06", "\"Would you dry these for me?\""], ["01:46", "One large brandy. Conrad Pell signs for it, and for his alibi."], ["03:12", "In a room above St Brannock's Steps, somebody with cold hands changes a web page."] ];
export const CODA = { solved: "On Friday the Meridian was unveiled at the Harbour Club. Its inventor walked in at the back, in a borrowed coat, and asked Mr Pell what time he made it.", unsolved: "On Friday the Meridian was unveiled in her memory. In Room 4 of the Lantern, somebody turned off the wireless." };
