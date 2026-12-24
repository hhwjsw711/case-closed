import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icons";
import type { Place } from "./Guide";
type To = Place | "notebook" | "file";
const TOOLS: { to: To; icon: string; name: string; key: string; text: string; how: string }[] = [
  { to: "board", icon: "board", name: "证据板", key: "B", text: "任何人发现的线索都会钉在这里。点开文件细读，拖动调整位置，从图钉拖出红线连接两份证据，并写下关联理由。", how: "每一次改动都会经由 Convex 实时同步到每位侦探的屏幕上。" },
  { to: "terminal", icon: "terminal", name: "电脑终端", key: "T", text: "里面有她的验潮站磁盘、1998 年的本地网页，以及替你查网页的外勤探员。看到关键日志行时，用命令钉上证据板：pin door.log 23:15。", how: "磁盘运行在断网隔离的真实 Daytona Linux 沙箱中；若沙箱未响应，屏幕会提示并切换为不执行代码的只读模式。外勤探员是真实的 Anchor Browser 代理，大约需要一两分钟。" },
  { to: "recorder", icon: "recorder", name: "审讯录音", key: "I", text: "五位嫌疑人。你可以用自己的话发问，也可以把一份证据拍在桌上当面质询——实证往往比巧舌如簧更有用。", how: "台词由大语言模型生成，但服务端规则严格控制对方何时才会松口。标有「卷宗预设」的回复是模型未响应时使用的预设台词。" },
  { to: "phone", icon: "phone", name: "电话", key: "P", text: "有人要向你透露消息时，电话就会响起。拿起听筒接听吧。", how: "来电内容均为人工编写，而非随机生成。" },
  { to: "notebook", icon: "notebook", name: "笔记本", key: "N", text: "用于给同僚留言，也提供指向下一条未解线索的轻度提示，以防卡关。", how: "提示永远不会直接剧透结论。" },
  { to: "file", icon: "file", name: "结案卷宗", key: "C", text: "共六个问题。逐一作答并附上对应的证明文件。如果判断失误，可以重新开启卷宗。", how: "由服务端判分。在你签字提交前，答案绝不会发送到你的浏览器。" } ];
const TRAILS: [string, string[]][] = [
  ["核验不在场证明", ["在证据板上找到它所依据的文件", "寻找同一分钟的另一份独立记录", "用红线把两者连起来并写下理由", "拿这对矛盾去质询当事人"]],
  ["读取那台电脑", ["先执行 cat README.txt，看看盘里有什么", "记住这台机器采用 UTC 时间，而小镇并非如此", "用 grep 检索你在意的那一分钟", "用 pin 把关键一行钉上证据板"]],
  ["团队协作破案", ["点击左上角案件标牌复制邀请链接", "每位侦探在同一份文件上会留意到不同的细节", "分工合作：一人查网页，一人做审讯", "在笔记本里讨论，在证据板上达成共识"]] ];
/** The field manual on the desk. Short, and every entry can take you to the thing itself. */
export function Manual({ open, onClose, go, onTour, tour }: { open: string; onClose: () => void; go: (t: To) => void; onTour: () => void; tour: string }) {
  const [tab, setTab] = useState<"tools" | "trails" | "keys">("tools"); const [at, setAt] = useState(Math.max(0, TOOLS.findIndex((t) => t.to === open))); const shut = useRef<HTMLButtonElement>(null); const t = TOOLS[at];
  useEffect(() => { const prev = document.activeElement as HTMLElement | null; shut.current?.focus(); const k = (e: KeyboardEvent) => e.key === "Escape" && onClose(); addEventListener("keydown", k); return () => { removeEventListener("keydown", k); prev?.focus?.(); }; }, []); // eslint-disable-line
  return <div className="hand-scrim" onPointerDown={(e) => e.target === e.currentTarget && onClose()}><section className="manual" role="dialog" aria-modal="true" aria-label="外勤手册">
    <header><h2>外勤手册</h2><nav>{([["tools", "桌上物件"], ["trails", "办案方法"], ["keys", "快捷键"]] as const).map(([id, l]) => <button key={id} aria-pressed={tab === id} onClick={() => setTab(id)}>{l}</button>)}</nav></header>
    {tab === "tools" && <div className="spread"><ul>{TOOLS.map((x, i) => <li key={x.to}><button aria-current={i === at} onClick={() => setAt(i)}><Icon n={x.icon} />{x.name}</button></li>)}</ul><article key={t.to}><h3>{t.name}</h3><p>{t.text}</p><p className="how">{t.how}</p><button className="stampbtn small" onClick={() => go(t.to)}>带我去看看</button></article></div>}
    {tab === "trails" && <div className="trails">{TRAILS.map(([n, l]) => <div key={n}><h3>{n}</h3><ol>{l.map((x) => <li key={x}>{x}</li>)}</ol></div>)}</div>}
    {tab === "keys" && <dl className="keys">{TOOLS.map((x) => <div key={x.key}><dt><kbd>{x.key}</kbd></dt><dd>{x.name}</dd></div>)}<div><dt><kbd>?</kbd></dt><dd>打开本手册</dd></div><div><dt><kbd>M</kbd></dt><dd>开关声音</dd></div><div><dt><kbd>Esc</kbd></dt><dd>退后</dd></div><div><dt><kbd>方向键</kbd></dt><dd>移动选中的证据</dd></div></dl>}
    <footer><button className="plain" onClick={onTour}>{tour}</button><button className="plain" ref={shut} onClick={onClose}>合上手册</button></footer></section></div>;
}
