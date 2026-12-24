import type { Scene, Step } from "./Guide";
import { layout } from "./Guide";
const paper = (id: string) => `[data-ev="${id}"]`;
const free = (s: Scene, id: string) => (s.held ? ".put" : paper(id));
/** First case: seven things, each done for real, on the visitor's own board. */
export const TOUR: Step[] = [
  { id: "board", title: "从证据板开始", text: "一位发明家失踪了，警方却急着草草结案。他们手头的所有材料都钉在这里。走上前看看。", at: ".boardspot", done: (s) => s.place === "board" },
  { id: "read", title: "拿起一份文件", text: "先看看酒吧账单吧。那是替她管账的合伙人所依赖的不在场证明。", place: "board", at: (s) => free(s, "chit"), done: (s) => !!s.held },
  { id: "back", title: "留意页边批注", text: "铅笔批注是受过专业训练的眼睛才能发现的细节。团队协作时，每个人看到的细节各不相同。看完了就把它钉回板上。", at: ".margin", does: { label: "钉回板上", run: () => document.querySelector<HTMLElement>(".put")?.click() }, done: (s) => !s.held },
  { id: "thread", title: "拉一根红线", text: "从酒吧账单的图钉拖到手表上，或者点开文件从下拉列表里选择。红线就是你建立推理链条的方式。", place: "board", open: true, also: `${paper("watch")} .pin`, at: (s) => (s.held ? ".pick" : `${paper("chit")} .pin`), done: (s) => s.b.threads.length > s.from.threads },
  { id: "phone", title: "电话响了", text: "退回办公桌前，接听桌上的电话。", place: "phone", at: ".phonepaper", done: (s) => s.signs.has("heard") },
  { id: "ask", title: "请人坐上审讯椅", text: "挑一位嫌疑人，用你自己的话问问他们凌晨 1:40 时在哪里。", place: "recorder", at: ".lineup, .transcript", float: true, done: (s) => s.signs.has("answered") },
  { id: "run", title: "唤醒那台电脑", text: "它记录下了那一夜自己的数据。读一读磁盘里的文件——这是一个真实的命令行终端。", place: "terminal", at: ".crt", done: (s) => s.signs.has("ran") || s.signs.has("read") },
  { id: "end", title: "现在案件交给你了", text: "当你能证明真相时，翻开桌上的结案卷宗。如果卡住了，笔记本里会给你提示；角落里随时可以翻阅外勤手册。", next: "开始调查" },
];
export const PYTHON = "python3 -c \"import csv; r=[*csv.DictReader(open('gauge.csv'))]; print(max(zip(r,r[1:]), key=lambda p: float(p[1]['level_m'])-float(p[0]['level_m']))[1])\"";
export const demo = (o: { run: (c: string) => void; ask: () => void }): Step[] => [
  { id: "two", title: "两位侦探，一块证据板", text: "右下角显示器是另一位加入本案的侦探。拖动任意一份证据，看看那边如何同步移动——或者在那边拖动，看看这边。", place: "board", open: true, at: paper("watch"), done: (s) => layout(s.b) !== s.from.moves },
  { id: "thread", title: "建立你的论点", text: "她的手表停在 1:40，而他的酒吧账单时间是 1:46，两地步行要十五分钟。从一个图钉拖到另一个，或点开账单选择手表。", place: "board", open: true, also: `${paper("watch")} .pin`, at: (s) => (s.held ? ".pick" : `${paper("chit")} .pin`), done: (s) => s.b.threads.length > s.from.threads },
  { id: "python", title: "询问这台机器", text: "这是从她失踪的验潮站平台恢复出来的磁盘。跑一段 Python 查查：海平面究竟是在何时突然抬升的？", place: "terminal", at: ".crt", does: { label: "运行脚本", run: () => o.run(PYTHON) }, done: (s) => s.signs.has("ran") || s.signs.has("jumped"),
    alt: (s) => (s.signs.has("read") ? { text: "眼下所有沙箱都被占用了，因此未运行 Python。但这台机器依然能读取自己的文件，改用内置命令查看跳变记录吧。", does: { label: "查看跳变", run: () => o.run("jumps gauge.csv") } } : null) },
  { id: "pin", title: "00:40 UTC", text: "按机器的时钟，水位在零点四十分突然抬升。把这一行记录钉上证据板吧。", place: "terminal", at: ".crt", does: { label: "钉上这一行", run: () => o.run("pin gauge.csv 00:40") }, done: (s) => s.b.evidence.some((e) => e.id === "gauge_log") },
  { id: "crewe", title: "现在向证人施压", text: "航标灯看守人在值班簿上写了「整夜长明」，但你手里有电流日志，上面的记录截然相反。把它拍在他面前。", place: "recorder", open: true, float: true, at: ".transcript", does: { label: "向他出示日志", run: o.ask }, done: (s) => s.b.evidence.some((e) => e.id === "st_crewe") },
  { id: "end", title: "他开口了", text: "他的供词已经作为新证据钉在了板上，两位侦探都能看到。来看看刚刚真实运行了什么。", open: true, next: "查看运行记录" },
];
