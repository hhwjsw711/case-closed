export type Question = { id: string; ask: string; options: { id: string; label: string }[]; answer: string; support: string[]; right: string; wrong: string };
export const QUESTIONS: Question[] = [
  { id: "who", ask: "当时在平台上和她在一起的是谁？", answer: "pell", support: ["shoes", "st_pell", "badge_mail", "st_wren", "exchange_log"],
    options: [["pell","康拉德·佩尔"],["wren","托比亚斯·伦"],["aubry","海伦·奥布里"],["rennie","朱迪思·伦尼"],["crewe","安塞尔·克鲁"],["nobody","没有别人，她独自一人"]].map(([id,label])=>({id,label})),
    right: "康拉德·佩尔拿走了伦的门禁卡，还踩着一双浸透海水的皮鞋回到了俱乐部。", wrong: "是康拉德·佩尔，他手里拿着伦的门禁卡。而伦整晚都在家里通过电话线传文件。" },
  { id: "when", ask: "她是什么时候落水的？", answer: "first", support: ["gauge_log", "door_log", "clock_notice"],
    options: [["first","凌晨 1:40，时钟回拨之前"],["second","凌晨 1:40，时钟回拨之后"],["midnight","午夜之前"],["dawn","黎明前夕"]].map(([id,label])=>({id,label})),
    right: "第一个凌晨 1:40。验潮站的机器在 00:40 UTC 记录到了她落水的冲击。", wrong: "是时钟回拨之前的第一个 1:40。验潮井水位在 00:40 UTC 突然跃升。" },
  { id: "alibi", ask: "那张凌晨 1:46 的酒吧签单有什么问题？", answer: "second", support: ["till_roll", "clock_notice"],
    options: [["second","它是在一小时后的第二个 1:46 打印的"],["forged","签名是伪造的"],["other","那杯白兰地是别人喝的"],["fine","没有问题，它是真的，能证明他清白"]].map(([id,label])=>({id,label})),
    right: "4421号签单排在打印着 1:55 的 4417号之后——时钟早已回拨了一小时。", wrong: "签单本身是真的，但它是在她落水一小时后的第二个 1:46 打出来的。排在前面的 4417号签单时间可是 1:55。" },
  { id: "why", ask: "凶手的动机是什么？", answer: "trials", support: ["speech", "ledger"],
    options: [["trials","她准备揭穿伪造海试数据的真相"],["sale","她拒绝出售公司"],["drawings","她发现了图纸被盗卖的事"],["family","因家族财产产生争执"]].map(([id,label])=>({id,label})),
    right: "她已经告诉过他周一会在台上说什么。他只剩三天时间阻止她。", wrong: "所谓海试从未进行过。她打算在周一发布会上当众拆穿，而且提前告诉了他。" },
  { id: "lamp", ask: "防波堤为什么会一片漆黑？", answer: "bribe", support: ["st_crewe", "lamp_log", "st_pell"],
    options: [["bribe","看守人收了钱，故意把航标灯关掉了"],["fault","航标灯发生故障"],["asleep","看守人睡着了"],["lit","根本没黑，值班日志写着灯一直亮着"]].map(([id,label])=>({id,label})),
    right: "五十英镑，装在海港俱乐部的信封里。", wrong: "克鲁收了五十英镑把灯熄掉。00:18 时供电电流骤降为零。" },
  { id: "where", ask: "奥蒂莉·马什现在在哪里？", answer: "lantern", support: ["st_rennie", "guest_board", "homepage", "tide_table"],
    options: [["sea","沉在港口海底"],["lantern","还活着，藏在提灯旅馆"],["norrland","在海湾对岸的诺兰海运"],["ran","失踪了，是她自导自演的"]].map(([id,label])=>({id,label})),
    right: "提灯旅馆4号房。她一直在等有人把这笔时间账算清楚。", wrong: "她还活着。涨潮把她送到了圣布兰诺克石阶，她姐姐在她身后关上了房门。" },
];
export type Answers = Record<string, { choice: string; support?: string }>;
export function judge(answers: Answers, held: Set<string>) {
  const lines = QUESTIONS.map((q) => {
    const a = answers[q.id]; const correct = a?.choice === q.answer;
    const proven = correct && !!a?.support && held.has(a.support) && q.support.includes(a.support);
    return { id: q.id, ask: q.ask, correct, proven, text: correct ? q.right : q.wrong, chosen: q.options.find((o) => o.id === a?.choice)?.label ?? "未作答", points: correct ? (proven ? 15 : 9) : 0 };
  });
  const missed = [...new Set(QUESTIONS.flatMap((q) => q.support))].filter((e) => !held.has(e));
  const base = lines.reduce((n, l) => n + l.points, 0); // max 90
  const score = Math.min(100, base + Math.round(10 * (1 - missed.length / new Set(QUESTIONS.flatMap((q) => q.support)).size)));
  const solved = lines.filter((l) => ["who", "alibi", "where"].includes(l.id)).every((l) => l.correct) && lines.filter((l) => l.proven).length >= 3;
  return { lines, missed, score, solved, rank: score >= 95 ? "正式结案" : solved ? "已破案，尚有疑点" : score >= 40 ? "真相过半" : "推理失实" };
}
export const publicQuestions = QUESTIONS.map(({ id, ask, options }) => ({ id, ask, options }));
/** The reconstruction. It leaves the server only inside a verdict. */
export const REEL: [string, string][] = [
  ["01:18", "海湾对岸，看守人拉下了航标灯电闸。五十英镑。"], ["01:21", "一张门禁卡刷开了验潮站外门，持卡的却并非卡主本人。"], ["01:40", "背后猛地一推。那台丈量沧海的机器，记录下了她坠入水中的瞬间。"], ["01:44", "外门合上。他踩着湿透的皮鞋，步行十五分钟离开。"],
  ["01:59", "海港俱乐部。所有人都仰头望着挂钟。"], ["01:00", "管家把指针往回拨了一小时，满堂欢呼。"], ["01:06", "“麻烦帮我把这双鞋烘干好吗？”"], ["01:46", "一大杯白兰地。康拉德·佩尔签下自己的名字，也签下了他的不在场证明。"], ["03:12", "圣布兰诺克石阶上方的房间里，一双冰冷的手修改了一个网页。"] ];
export const CODA = { solved: "周五，“子午仪”在海港俱乐部如期发布。它的发明人披着借来的外套从后排缓步走入，轻声问佩尔先生，他表上现在几点了。", unsolved: "周五，“子午仪”在追思声中如期发布。提灯旅馆4号房里，有人默默关掉了收音机。" };
