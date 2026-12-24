import { Component, useEffect, useState, type ReactNode } from "react";
import { useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { Room } from "./Room";
import { Stage } from "./Stage";
import { Opening } from "./Opening";
import { forget, past, remember, token, why, type Past, useNoLine } from "./session";
import { overture, sfx, wake } from "./audio";

const Q = new URLSearchParams(location.search);
export function App() { return Q.get("chair") === "2" && Q.get("case") ? <Chair code={Q.get("case")!} /> : <Main />; }
/** The demo's second screen: a separate session that joins the case like anybody else. */
function Chair({ code }: { code: string }) {
  const join = useMutation(api.rooms.join); const [id, setId] = useState<Past["roomId"] | null>(null), [bad, setBad] = useState(""); const me = token("cc.token2");
  useEffect(() => { join({ token: me, name: "二号侦探", code }).then((r) => (r.roomId ? setId(r.roomId) : setBad("找不到该编号对应的案件。")), (e) => setBad(why(e))); }, []); // eslint-disable-line
  return id ? <Lost onLeave={() => location.reload()}><Room chair session={{ roomId: id, token: me }} me="二号侦探" onLeave={() => {}} onOpen={() => {}} /></Lost> : <Stage lit={false} focus="board"><p className="line">{bad || "正在签到入组"}</p></Stage>;
}
function Main() {
  useEffect(overture, []);
  const wanted = new URLSearchParams(location.search).get("case")?.toUpperCase() ?? "";
  const [here, setHere] = useState<Past | null>(() => past().find((p) => p.code === wanted) ?? null);
  const [asked, setAsked] = useState(wanted), [door, setDoor] = useState(0); const enter = (p: Past) => { remember(p); history.replaceState(null, "", `?case=${p.code}`); setHere(p); };
  const leave = () => { history.replaceState(null, "", location.pathname); setAsked(""); setDoor(0); setHere(null); };
  const fresh = () => { leave(); setDoor(1); };
  return here ? <Lost onLeave={() => { forget(here.roomId); leave(); }}><Room key={here.roomId} session={{ roomId: here.roomId, token: token() }} me={here.name} onLeave={leave} onOpen={fresh} /></Lost> : <Office key={door} straight={!!door} wanted={asked} onEnter={enter} />;
}
/** A case that cannot be opened (deleted, or this browser was never on it) sends you back to the office instead of a blank page. */
class Lost extends Component<{ children: ReactNode; onLeave: () => void }, { gone: boolean }> {
  state = { gone: false }; static getDerivedStateFromError() { return { gone: true }; }
  render() { return this.state.gone ? <Stage lit={false} focus="room"><div className="lost"><p className="line">档案柜里找不到这份卷宗。</p><button className="stampit" onClick={this.props.onLeave}>返回事务所</button></div></Stage> : this.props.children; }
}
/** The office door: the opening shot, then the folder on the desk. An invitation goes straight to the folder. */
function Office({ wanted, straight, onEnter }: { wanted: string; straight: boolean; onEnter: (p: Past) => void }) {
  const [sign, setSign] = useState(!!wanted || straight), [busy, setBusy] = useState(false), [err, setErr] = useState(""); const open = useMutation(api.rooms.open);
  const demo = async () => { wake(); setBusy(true); setErr(""); try { const r = await open({ token: token(), name: "你", demo: true }); onEnter({ roomId: r.roomId, code: r.code, name: "你", at: Date.now(), demo: true }); } catch (e) { setErr(why(e)); setBusy(false); } };
  useEffect(() => { const t = setTimeout(() => { for (const f of ["desk-dark", "desk-lamp"]) new Image().src = `/room/${f}.jpg`; }, 2500); return () => clearTimeout(t); }, []);
  if (!sign) return <Opening busy={busy} err={err} onDemo={demo} onOpen={() => { wake(); sfx.lamp(); setSign(true); }} onReturn={(p) => { wake(); sfx.paper(); onEnter(p); }} />;
  return <Stage lit focus="desk"><Records wanted={wanted} onEnter={onEnter} /><button className="back" onClick={() => setSign(false)}>返回门外</button></Stage>;
}
function Records({ wanted, onEnter }: { wanted: string; onEnter: (p: Past) => void }) {
  const open = useMutation(api.rooms.open), join = useMutation(api.rooms.join);
  const [name, setName] = useState(localStorage.getItem("cc.name") ?? ""); const [code, setCode] = useState(wanted); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const go = async (kind: "open" | "join") => {
    if (!name.trim()) { setErr("请先签下你的名字。"); document.getElementById("signature")?.focus(); return; }
    wake(); setBusy(true); setErr(""); localStorage.setItem("cc.name", name.trim());
    try { const r = kind === "open" ? await open({ token: token(), name }) : await join({ token: token(), name, code }); if (r.roomId) { sfx.paper(); onEnter({ roomId: r.roomId, code: r.code, name: name.trim(), at: Date.now() }); } else setErr("error" in r ? r.error ?? "" : ""); }
    catch (e) { setErr(why(e)); } finally { setBusy(false); }
  };
  const mine = past().filter((p) => !p.demo).slice(0, 3), noLine = useNoLine(busy);
  return <div className="records"><section className="folder" aria-label="案件卷宗">
    <div className="tab">98-1025 <b>马什，奥蒂莉</b></div>
    <div className="cover">
      <h1>重演的一小时</h1>
      <p className="typed">就在向世人展示新机器的前一夜，一位发明家离奇失踪。五个人都说出了凌晨 1:40 时自己的行踪，警员对此深信不疑。</p>
      <dl><dt>难度</dt><dd>中等</dd><dt>时长</dt><dd>45 至 75 分钟</dd><dt>人数</dt><dd>1 至 6 位侦探</dd></dl>
      <label className="sign">侦探署名 <input id="signature" value={name} maxLength={24} onChange={(e) => setName(e.target.value)} placeholder="在此签名" autoFocus onKeyDown={(e) => { if (e.nativeEvent.isComposing || e.keyCode === 229) return; if (e.key === "Enter") void (wanted ? go("join") : go("open")); }} autoComplete="nickname" /></label>
      {!wanted && <button className="stampbtn" disabled={busy} onClick={() => go("open")}>开启案件</button>}
      <form className="slip" onSubmit={(e) => { e.preventDefault(); void go("join"); }}><label>{wanted ? "你受邀协查案件" : "加入同僚的调查？案件编号"} <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} maxLength={6} size={7} placeholder="6位编号" aria-label="案件编号" spellCheck={false} /></label><button disabled={busy || code.length < 6}>加入</button></form>
      <p className="err" role="alert">{err || noLine}</p>
    </div>
  </section>
  {mine.length > 0 && !wanted && <section className="returns" aria-label="已开启的案件">{mine.map((p, i) => <button key={p.roomId} style={{ rotate: `${i * 1.7 - 2}deg` }} onClick={() => { sfx.paper(); onEnter(p); }}><b>编号 {p.code}</b><span>{p.name}，{new Date(p.at).toLocaleDateString("zh-CN", { day: "numeric", month: "short" })}</span>回到证据板</button>)}</section>}
  </div>;
}
