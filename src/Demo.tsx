import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import type { Board, Session } from "./session";
import { Icon } from "./Icons";
/** The second detective is not a picture. It is this same app, in its own session, joined to this case. */
export function Twin({ code }: { code: string }) {
  const [big, setBig] = useState(false); return <aside className={`twin ${big ? "big" : ""}`} aria-label="第二位侦探的屏幕"><img src="/room/machine.jpg" alt="" /><div className="tube"><iframe src={`/?case=${code}&chair=2`} title="同一案件在第二个会话中打开" /></div><button onClick={() => setBig(!big)} aria-label={big ? "缩小第二块屏幕" : "放大第二块屏幕"}><Icon n="full" /></button><p>二号侦探，实时同步</p></aside>;
}
/** What really ran during the demo, read back from the case itself. */
export function Record({ b, session, onOpen, onStay, onLeave }: { b: Board; session: Session; onOpen: () => void; onStay: () => void; onLeave: () => void }) {
  const log = useQuery(api.terminal.screen, session), tape = useQuery(api.interrogate.tape, { ...session, suspect: "crewe" }), legs = useQuery(api.legman.list, session), people = useQuery(api.rooms.people, session); const h = useRef<HTMLHeadingElement>(null); useEffect(() => h.current?.focus(), []);
  const ran = log?.filter((l) => l.engine !== "desk" && l.status === "done").at(-1), said = tape?.filter((t) => t.from === "crewe" && !t.pending).at(-1), leg = legs?.[0]; const sec = (ms?: number) => (ms ? `${(ms / 1000).toFixed(1)} 秒` : "");
  const rows: [string, string, string, string][] = [
    ["证据板", "Convex", people && people.length > 1 ? `${people.length} 个会话、${b.evidence.length} 份证据、${b.threads.length} 根红线实时同步` : "仅当前会话。第二块屏幕尚未加入。", "实时"],
    ["Python", ran?.engine === "daytona" ? "Daytona 沙箱" : ran ? "只读模式，未执行代码" : "Daytona 沙箱", ran ? (ran.engine === "daytona" ? "你的命令已在断网隔离环境中真实运行" : "沙箱未响应，因此未执行任何代码") : "你跳过了这一步", ran ? sec(ran.ms) : ""],
    ["安塞尔·克鲁", said?.source === "model" ? "大语言模型" : said ? "卷宗预设台词" : "大语言模型", said ? (said.source === "model" ? "他用即时生成的台词作答，可承认的秘密由服务端规则解锁" : "模型未响应，因此他使用了卷宗预设台词") : "你跳过了这一步", said ? sec(said.ms) : ""],
    ["外勤探员", "Anchor Browser", !leg ? "尚未派出" : leg.status === "out" ? "正在真实浏览器中外出查证" : leg.status === "back" ? `已返回，带回 ${leg.brought.length} 份证据` : "空手而归", ""] ];
  return <div className="hand-scrim"><section className="record" role="dialog" aria-modal="true" aria-label="刚刚实际运行的内容"><h2 ref={h} tabIndex={-1}>刚刚的一切，都不是录播。</h2><p>案情虽为虚构，且为演示提前钉上了一份证据，但以下一切都真实运行过：</p>
    <table><tbody>{rows.map(([a, w, d, t]) => <tr key={a}><th scope="row">{a}<small>{w}</small></th><td>{d}</td><td className="ms">{t}</td></tr>)}</tbody></table>
    {!leg && <Send session={session} />}
    <footer><button className="stampbtn" onClick={onOpen}>开启完整案件</button><button className="plain" onClick={onStay}>留在这张桌前</button><button className="plain" onClick={onLeave}>离开</button></footer></section></div>;
}
function Send({ session }: { session: Session }) {
  const send = useMutation(api.legman.send); const [err, setErr] = useState("");
  return <p className="sendleg">如果你还有一分钟，还可以再试一项。<button className="plain" onClick={() => send({ ...session, brief: "查查那天晚上潮水的流向" }).catch((e) => setErr(String(e?.data ?? "无法联系到外勤探员。")))}>派外勤探员去查潮汐记录</button> <span role="alert">{err}</span></p>;
}
