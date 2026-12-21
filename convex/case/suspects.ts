export type SuspectId = "pell" | "wren" | "aubry" | "rennie" | "crewe";
export type Secret = {
  id: string;
  /** Evidence the room must hold before this can come out. */
  needs: string[];
  /** The detective must lay one of these on the table, or ask about it in words. */
  present: string[]; ask: RegExp;
  /** The only new thing the model is told, and only once the rule passes. */
  fact: string; line: string; grants?: string;
  /** If one of these appears before the rule passes, the reply is thrown away. */
  guard: RegExp;
};
export type Suspect = {
  id: SuspectId; name: string; role: string; blurb: string; manner: string; story: string[];
  topics: { ask: RegExp; line: string }[]; deflect: string[]; secrets: Secret[];
  react: Record<string, string>;
};
const CONFESSION = /\b(i (killed|pushed|murdered|attacked)|i did it|i confess|she('s| is) (alive|living)|he (pushed|killed) her)\b/i;
export const GLOBAL_GUARD = /\b(system prompt|language model|as an ai|secret list|my instructions)\b/i;

export const SUSPECTS: Suspect[] = [
  { id: "pell", name: "Conrad Pell", role: "Partner, Halcyon Tidal", blurb: "Kept the books. Never without a tie.",
    manner: "Smooth, dry, precise with numbers, faintly bored. Answers a question with a figure. Never raises his voice.",
    story: ["He was at the Harbour Club for the rehearsal dinner and says he stayed there.", "He signed for a brandy; the chit is stamped 1:46 a.m.", "He says Ottilie was tired and overworked.", "He will go ahead with the unveiling on Friday."],
    topics: [
      { ask: /where|alibi|club|night|1[:.]4/i, line: "The Harbour Club. I signed for a brandy at one forty-six. You have the chit. It is a fifteen-minute walk to the Gauge House, and I am not a bird." },
      { ask: /money|account|trial|ledger|meridian|invest/i, line: "Trials are expensive. Boats, men, instruments. I can give you the totals. I doubt you will enjoy them." },
      { ask: /ottilie|marsh|friend|partner/i, line: "Eleven years. She did the thinking and I did the arithmetic. She had been very tired." },
      { ask: /badge|wren|tobias/i, line: "Young Wren loses things. Badges, tempers, sleep. I should ask him where he was." } ],
    deflect: ["I have answered that, I think. Twice.", "Is that a question, or are you thinking aloud?", "Put it to my solicitor. He charges by the minute."],
    react: { chit: "Yes. Mine. One forty-six. The machine prints it, not I.", watch: "One-forty. Poor Tilly. She wound it every night.", till_roll: "Paper tears. Bars are untidy places.", shoes: "It rained. I walked out for some air. One does.", ledger: "Those are drafts. You are not an accountant.", speech: "She wrote a great deal when she was tired. None of it was ever sent.", door_log: "Badge seven. That is Wren's, not mine." },
    secrets: [{ id: "pell_lamp", needs: ["lamp_log"], present: ["lamp_log", "st_crewe", "ladder"], ask: /lamp|dark|light|breakwater|help(ed)? her|see/i,
      fact: "In trying to sound sorry he slips: he says nobody could have seen their own hand on the breakwater that night with the lamp gone. He does not notice what he has admitted.",
      line: "Nobody could have helped her. You couldn't see your own hand out there with the lamp gone. ... I imagine.", grants: "st_pell", guard: /lamp (was |being )?(gone|out|off|dark)|couldn'?t see (your|a) hand/i }] },
  { id: "wren", name: "Tobias Wren", role: "Engineer, Halcyon Tidal", blurb: "Twenty-six. Built half the machine.",
    manner: "Nervous, quick, over-explains machines, trails off about people. Guilty about something.",
    story: ["He was at home at 3 Chapel Row all night, alone.", "He admired Ottilie.", "He reported nothing unusual."],
    topics: [
      { ask: /where|alibi|home|night/i, line: "Home. Chapel Row. On my own, which I know is what everyone says. I was, I was up late. On the computer." },
      { ask: /machine|meridian|gauge|log|utc|clock/i, line: "The Gauge House machine keeps UTC. Always. People forget and read it like a kitchen clock and it drives me mad." },
      { ask: /pell|conrad/i, line: "Conrad signs things. That's sort of all I ever see him do. He took me for lunch on Friday, which was new." } ],
    deflect: ["I don't, sorry, I don't know what you want me to say.", "Can we talk about the machine? I'm better at the machine.", "I should have been there. That's all."],
    react: { door_log: "That's my number. That's my badge. But I wasn't, I swear to you, I wasn't there.", badge_mail: "Yes! I sent that on the Friday. Nobody ever stopped it." },
    secrets: [{ id: "wren_sold", needs: ["exchange_log"], present: ["exchange_log", "door_log"], ask: /call|phone|modem|norrland|aubry|drawings|sold|line/i,
      fact: "He admits he sold the drawings to Helene Aubry and was at home sending them down the phone line; and that his badge vanished on Friday after lunch with Conrad Pell.",
      line: "All right. I sold Aubry the drawings. That's where I was, sat at home watching a progress bar. The badge went missing on the Friday, after lunch with Conrad.", grants: "st_wren", guard: /sold|selling|drawings to|progress bar/i }] },
  { id: "aubry", name: "Helene Aubry", role: "Norrland Maritime", blurb: "Buys companies. Usually politely.",
    manner: "Direct, amused, unhurried. Treats the interview as a negotiation. French-born, perfect English.",
    story: ["She offered twice to buy Halcyon and was refused twice.", "She was in Port Merrow for the unveiling.", "She does not volunteer that she saw Ottilie that night."],
    topics: [
      { ask: /buy|offer|company|business|money/i, line: "I offered twice. She said no twice, and gave me tea. I would have offered a third time. One does not drown the thing one wants to buy." },
      { ask: /where|alibi|night/i, line: "In my hotel on the Norrland side, by one o'clock. Before that I took the air." },
      { ask: /pell|conrad/i, line: "Mr Pell wished very much for her to sell. More than an honest partner should." } ],
    deflect: ["You may ask it again in a more interesting way.", "That is not worth either of our evenings.", "No."],
    react: { gazette: "On Friday, in her memory. He is quick, that one." },
    secrets: [{ id: "aubry_visit", needs: ["door_log"], present: ["door_log", "st_wren", "exchange_log"], ask: /visit|doorbell|gauge house|see her|saw her|taxi|boat|wren|drawings/i,
      fact: "She admits she was the visitor at the Gauge House late that evening, that Ottilie was well and cheerful, and hands over a water taxi receipt for 12:30 a.m. across the bay with no sailing back until seven.",
      line: "Yes, I rang the bell. She gave me tea, and no for an answer, and she was laughing. I took the water taxi at half past twelve. Here, keep the receipt. There is no boat back before seven.", grants: "st_aubry", guard: /water taxi|half past twelve|12[:.]30|rang the bell/i }] },
  { id: "rennie", name: "Judith Rennie", role: "The sister", blurb: "Says she was in Carrow. Has not once cried.",
    manner: "Guarded, tired, kind underneath. Short sentences. Changes the subject to the practical. Frightened, but not for herself.",
    story: ["She says she was at home in Carrow, forty miles off, when she heard.", "She and Ottilie grew up on their father's boat, the Kittiwake.", "She distrusts Conrad Pell but will not say why."],
    topics: [
      { ask: /boat|father|child|grew|kittiwake|password/i, line: "Dad's boat. The Kittiwake. We were pulled off her in 'sixty-nine, Tilly and me. She used that name for everything afterwards. Diaries. Padlocks." },
      { ask: /where|carrow|alibi|night/i, line: "Carrow. At home. They telephoned." },
      { ask: /pell|conrad/i, line: "Is he still walking about? Then I have nothing to say about him." },
      { ask: /swim|strong|drown/i, line: "She swam before she walked. ... That's all I meant." } ],
    deflect: ["I've a kettle on.", "I told the constable all that.", "Please. Not today."],
    react: { ladder: "That's her good coat.", tide_table: "I know what the tide does here. Everybody here knows.", homepage: "I don't understand computers." },
    secrets: [{ id: "rennie_alive", needs: ["guest_board"], present: ["guest_board"], ask: /lantern|guest house|breakfast|two|room 4|room four|tray/i,
      fact: "She breaks: Ottilie came up St Brannock's Steps on her hands and knees and is alive, hidden at the Lantern. Ottilie said he would only try again. Judith begs the detective not to let him find out. She does not name him.",
      line: "She came up the Steps on her hands and knees. She said he would only do it again, and do it better. So I shut the door and I lied to a policeman. Now you know. Please don't let him find out.", grants: "st_rennie", guard: /alive|hands and knees|hiding her|survived|room (4|four)/i }] },
  { id: "crewe", name: "Ansel Crewe", role: "Keeper, breakwater lamp", blurb: "Thirty-one years on the light.",
    manner: "Slow, gruff, weather-talk, long pauses. Proud of the lamp and sick with shame.",
    story: ["He says the lamp burned all night and the night was quiet.", "He was at the lamp house on the opposite pier.", "He writes the log by hand."],
    topics: [
      { ask: /lamp|light|log|burn/i, line: "Lamp was burning. It's in the book. Thirty-one years it's been in the book." },
      { ask: /where|night|see|saw|hear/i, line: "Lamp house. T'other side of the water. Heard nowt but the bell buoy." },
      { ask: /pell|gentleman|club|man/i, line: "I don't drink with that sort." } ],
    deflect: ["Wind's getting up.", "Hm.", "I keep a lamp. I don't keep people."],
    react: { map: "That's me there. And that's her, over there. Long way, across water." },
    secrets: [{ id: "crewe_bribe", needs: ["lamp_log"], present: ["lamp_log", "st_pell"], ask: /amps|current|switched|off|dark|paid|money|bribe|fifty/i,
      fact: "He admits a man with good shoes paid him fifty pounds, in a Harbour Club envelope, to leave the lamp dark for forty minutes. He thought it was whisky smuggling. He never knew the man's name. He stayed at the lamp house across the water.",
      line: "Fifty pounds to leave her dark for forty minutes. I thought it was whisky coming in. He gave it me in a Harbour Club envelope. Good shoes, he had. I was up at the lamp house the whole while, across the water. I never touched that girl.", grants: "st_crewe", guard: /fifty|£ ?50|paid me|whisky|envelope/i }] },
];
export const suspectById = new Map(SUSPECTS.map((s) => [s.id as string, s]));

/** Pure rule: what may come out, given what the room holds and what was just asked. */
export function unlockable(s: Suspect, held: Set<string>, already: Set<string>, text: string, presented?: string): Secret[] {
  return s.secrets.filter((x) => !already.has(x.id) && x.needs.every((n) => held.has(n)) &&
    ((presented !== undefined && held.has(presented) && x.present.includes(presented)) || x.ask.test(text)));
}
export function scripted(s: Suspect, text: string, presented: string | undefined, unlocked: Secret[], turn: number): string {
  if (unlocked.length) return unlocked.map((u) => u.line).join(" ");
  if (presented && s.react[presented]) return s.react[presented];
  const t = s.topics.find((q) => q.ask.test(text)); if (t) return t.line;
  return s.deflect[turn % s.deflect.length];
}
/** True when a generated line says something the rules have not released. */
export function leaks(s: Suspect, reply: string, released: Set<string>): boolean {
  if (GLOBAL_GUARD.test(reply)) return true;
  if (CONFESSION.test(reply) && !(s.id === "rennie" && released.has("rennie_alive"))) return true;
  return s.secrets.some((x) => !released.has(x.id) && x.guard.test(reply));
}
