import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { why, type Board, type Session } from "./session";
import { CloseUp } from "./Stage";
import { sfx } from "./audio";
import { tell } from "./bus";
type Props = { session: Session; b: Board; onBack: () => void; oops: (e: unknown) => void };
const useBottom = (dep: unknown) => { const r = useRef<HTMLDivElement>(null); useEffect(() => { r.current?.scrollTo({ top: 1e9 }); }, [dep]); return r; };
// Always the same deployment as the client; .env.local's site address is for `vite dev` only.
const WEB = `${(import.meta.env.VITE_CONVEX_SITE_URL && import.meta.env.DEV) ? import.meta.env.VITE_CONVEX_SITE_URL : import.meta.env.VITE_CONVEX_URL.replace(/\.convex\.cloud$/, ".convex.site")}/api/web/`;

export function Terminal({ session, b, onBack }: Props) {
  const [tab, setTab] = useState<"disk" | "web" | "legman">("disk");
  return <CloseUp plate="terminal" label="电脑终端" onBack={onBack} onPlate={<div className="crt"><nav aria-label="终端程序">{([["disk", "验潮站磁盘"], ["web", "万维门户"], ["legman", "派遣外勤"]] as const).map(([id, l], i) => <button key={id} aria-pressed={tab === id} onClick={() => { sfx.key(); setTab(id); }}>F{i + 1} {l}</button>)}</nav>
    {tab === "disk" ? <Shell session={session} /> : tab === "web" ? <Web session={session} b={b} /> : <Legman session={session} b={b} />}<div className="scan" aria-hidden /></div>} />;
}
function Shell({ session }: { session: Session }) {
  const log = useQuery(api.terminal.screen, session); const run = useMutation(api.terminal.run); const [cmd, setCmd] = useState(""); const [err, setErr] = useState(""); const hist = useRef<string[]>([]); const hi = useRef(0); const box = useBottom(log);
  const last = log?.at(-1); const was = useRef(false); const running = last?.status === "running"; useEffect(() => { if (was.current && !running) { tell(last?.engine === "reader" ? "read" : "ran"); if (last?.command.startsWith("jumps")) tell("jumped"); } was.current = running; }, [running]);
  const enter = async (c: string) => { if (running) return; sfx.key(); setErr(""); try { await run({ ...session, command: c }); } catch (x) { setErr(why(x)); } }; const engine = log?.filter((l) => l.engine && l.engine !== "desk").at(-1)?.engine;
  return <div className="shell" ref={box} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.querySelector("textarea")?.focus(); }}>
    <pre>{"验潮站电脑  已恢复磁盘，所有时间均为 UTC\n试试：cat README.txt     支持 Shell 命令与 python3。\n将关键记录钉上证据板：pin <文件名> <hh:mm>\n"}</pre>
    {engine === "reader" && <p className="warn">沙箱未响应，已切换至只读模式：支持 ls、cat、head、tail、grep、jumps，无法执行代码。</p>}
    {log?.map((l) => <div key={l._id}><pre className="cmd">{l.by.toLowerCase()}$ {l.command}</pre><pre>{l.status === "running" ? <Busy fresh={!log.some((q) => q.engine === "daytona")} /> : l.output}</pre></div>)}
    <form onSubmit={async (e) => { e.preventDefault(); const c = cmd.trim(); if (!c || last?.status === "running") return; hist.current.push(c); hi.current = hist.current.length; setCmd(""); setErr(""); try { await run({ ...session, command: c }); } catch (x) { setErr(why(x)); setCmd(c); } }}><span>$</span><textarea value={cmd} rows={Math.min(6, cmd.split("\n").length)} autoFocus spellCheck={false} autoCapitalize="off" aria-label="输入命令" maxLength={1500} onChange={(e) => { sfx.key(); setCmd(e.target.value); }} onKeyDown={(e) => { if (e.nativeEvent.isComposing || e.keyCode === 229) return; if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); e.currentTarget.form!.requestSubmit(); } if (e.key === "ArrowUp" && !cmd.includes("\n")) { e.preventDefault(); setCmd(hist.current[hi.current = Math.max(0, hi.current - 1)] ?? ""); } }} /></form>{err && <p className="warn" role="alert">{err}</p>}{!running && (log?.length ?? 0) < 3 && <p className="chips"><span>试试</span>{["cat README.txt", "ls -l", "head -5 gauge.csv"].map((c) => <button key={c} onClick={() => enter(c)}>{c}</button>)}</p>}</div>;
}
/** What the machine is really doing: the first command starts a sandbox, later ones reuse it. */
function Busy({ fresh }: { fresh: boolean }) { const [s, setS] = useState(0); useEffect(() => { const t = setInterval(() => setS((x) => x + 1), 1000); return () => clearInterval(t); }, []); return <span>{fresh ? "正在启动沙箱" : "执行中"}{".".repeat(s % 4)} {s > 1 && `${s}秒`}</span>; }
function Web({ session, b }: { session: Session; b: Board }) {
  const print = useMutation(api.board.printPage); const [path, setPath] = useState(""); const [loaded, setLoaded] = useState(false); const [msg, setMsg] = useState(""); const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => { const f = (e: MessageEvent) => { if (e.source === frame.current?.contentWindow && e.data?.caseclosed === "nav" && typeof e.data.path === "string") { setPath(e.data.path.slice(0, 80)); setLoaded(true); setMsg(""); } }; addEventListener("message", f); return () => removeEventListener("message", f); }, []);
  void b; return <div className="web"><div className="bar"><button onClick={() => { if (frame.current) { setLoaded(false); frame.current.src = WEB; } }}>目录</button><span className="url">http://www.worldgate.example/{path}</span><button disabled={!loaded} onClick={async () => { try { const r = await print({ ...session, path }); sfx.tape(); tell("printed"); setMsg(r.status === "new" ? "已打印并钉上证据板。" : r.status === "had" ? "已在证据板上了。" : "这一页没什么值得打印的。"); } catch (e) { setMsg(why(e)); } }}>打印页面</button><b role="status">{msg}</b></div><iframe ref={frame} src={WEB} title="万维门户，1998 年的互联网" sandbox="allow-scripts allow-forms" /></div>;
}
function Legman({ session, b }: { session: Session; b: Board }) {
  const list = useQuery(api.legman.list, session); const send = useMutation(api.legman.send); const [brief, setBrief] = useState(""); const [err, setErr] = useState(""); const out = list?.[0]?.status === "out";
  return <div className="shell legman"><pre>{"外勤探员\n他会替你查阅网页，带回与案件有关的线索。\n但他无法打开任何需要密码的页面。\n"}</pre><form onSubmit={async (e) => { e.preventDefault(); try { setErr(""); await send({ ...session, brief }); setBrief(""); } catch (x) { setErr(why(x)); } }}><span>&gt;</span><textarea value={brief} rows={2} maxLength={300} disabled={out} aria-label="你想让他去查什么？" placeholder="查查那天晚上潮水的流向" onChange={(e) => setBrief(e.target.value)} onKeyDown={(e) => { if (e.nativeEvent.isComposing || e.keyCode === 229) return; if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); e.currentTarget.form!.requestSubmit(); } }} /><button disabled={out || brief.trim().length < 2}>{out ? "外勤中" : "派他去查"}</button></form>{err && <p className="warn" role="alert">{err}</p>}
    {list?.map((l) => <div key={l._id}><pre className="cmd">{l.by}：{l.brief}</pre><pre>{l.status === "out" ? "正在真实浏览器中查阅，大约需要一两分钟。" : l.report}{l.brought.length ? `\n已钉上证据板：${l.brought.map((x) => b.evidence.find((e) => e.id === x)?.title ?? x).join("；")}` : ""}</pre></div>)}</div>;
}

export function Interview({ session, b, onBack, first, oops }: Props & { first?: { suspect: string; ev: string } }) {
  const [who, setWho] = useState(first?.suspect ?? ""); const [ev, setEv] = useState(first?.ev ?? ""); const [text, setText] = useState(""); const s = b.suspects.find((x) => x.id === who);
  const tape = useQuery(api.interrogate.tape, who ? { ...session, suspect: who } : "skip"); const ask = useMutation(api.interrogate.ask); const box = useBottom(tape); const waiting = tape?.at(-1)?.pending; const was = useRef(false); useEffect(() => { if (was.current && !waiting) tell("answered"); was.current = !!waiting; }, [waiting]); const shown = b.evidence.find((e) => e.id === ev);
  const put = async (q: string) => { if (waiting || (!q.trim() && !ev)) return; setText(""); sfx.tape(); try { await ask({ ...session, suspect: who, text: q, presented: ev || undefined }); setEv(""); } catch (x) { setText(q); oops(x); } };
  return <CloseUp plate="recorder" label="审讯录音" onBack={who && !first ? () => setWho("") : onBack} onPlate={<><span className="tapelabel" aria-hidden>98-1025 马什案</span>{waiting && <i className="reclight" aria-hidden />}</>}>
    {!s ? <div className="lineup"><h2>你想请谁坐上审讯椅？</h2><div>{b.suspects.map((p, i) => <button key={p.id} className="polaroid" style={{ rotate: `${[-3, 2, -1.5, 3, -2][i]}deg` }} onClick={() => { sfx.tape(); setWho(p.id); }}><img src={`/photos/${p.id}.jpg`} alt="" /><b>{p.name}</b><span>{p.role}</span></button>)}</div></div>
      : <div className="chair"><figure className="polaroid still"><img src={`/photos/${s.id}.jpg`} alt={`${s.name}的剪影`} /><b>{s.name}</b><span>{s.blurb}</span></figure>
        <div className="transcript"><header>磁带：{s.name}</header><div className="lines" ref={box} aria-live="polite">{tape?.length === 0 && <p className="typed dim">录音带正在转动，对方正等着你开口。</p>}{tape?.length === 0 && <p className="openers">{["1:40 的时候你在哪里？", "跟我说说奥蒂莉的事。", "谁会希望她消失？"].map((q) => <button key={q} type="button" onClick={() => put(q)}>{q}</button>)}</p>}{tape?.map((t) => <p key={t._id} className={t.from === s.id ? "them" : "us"}><b>{t.from === s.id ? s.name : t.from}</b> {t.presented && <em>[出示：{b.evidence.find((e) => e.id === t.presented)?.title}] </em>}{t.pending ? <span className="hiss">...</span> : t.text}{t.source === "script" && <small title="大语言模型未响应，以下为预设卷宗台词。">卷宗预设</small>}</p>)}</div>
          <form onSubmit={(e) => { e.preventDefault(); void put(text); }}>
            <select value={ev} onChange={(e) => setEv(e.target.value)} aria-label="把一份证据放到桌上"><option value="">把一份证据放到桌上</option>{b.evidence.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}</select>
            <div><input value={text} autoFocus maxLength={400} placeholder={shown ? "关于这份证据，你能说明一下吗？" : "随便问点什么"} aria-label="你的问题" onChange={(e) => setText(e.target.value)} /><button disabled={waiting}>提问</button></div></form></div></div>}</CloseUp>;
}
export function Phone({ session, b, onBack, oops }: Props) {
  const d = useQuery(api.wireData.calls, session); const pick = useMutation(api.wireData.pickUp), unlink = useMutation(api.wireData.unlink); const [cur, setCur] = useState<string | null>(null); const next = d?.calls.find((c) => !c.heard); const now = d?.calls.find((c) => c._id === cur);
  return <CloseUp plate="phone" label="电话" onBack={onBack}><div className="phonepaper"><h2>电话</h2>
    {next && !now && <button className="stampbtn" onClick={() => { sfx.tape(); setCur(next._id); pick({ ...session, id: next._id }).then(() => tell("heard")).catch(oops); }}>接听</button>}
    {now && <blockquote><b>{now.from}</b><p>{now.text}</p></blockquote>}{!next && !now && <p className="typed dim">电话线很安静。</p>}
    {!!d?.calls.filter((c) => c.heard && c._id !== cur).length && <details><summary>此前的来电</summary>{d.calls.filter((c) => c.heard && c._id !== cur).map((c) => <p key={c._id}><b>{c.from}：</b>{c.text}</p>)}</details>}
    <hr /><h3>让证人直接打到你的手机上</h3>{d?.linked ? <><p>已有一部手机接入本案。</p><button className="plain" onClick={() => unlink(session).catch(oops)}>断开连接</button></> : d?.line ? <p>发送短信 <b>CASE {b.code}</b>（或 <b>案件 {b.code}</b>）至 <a href={`sms:${d.line}&body=${encodeURIComponent(`CASE ${b.code}`)}`}>{d.line}</a>。由你发起联系，回复「停止」（或 STOP）即可结束。不接入手机也完全可以破案。</p> : <p>今晚外线未接通，来电将直接打到桌上的这部电话。</p>}</div></CloseUp>;
}
export function Notebook({ session, onClose, oops }: { session: Session; onClose: () => void; oops: (e: unknown) => void }) {
  const talk = useQuery(api.board.talk, session); const hint = useQuery(api.rooms.hint, session); const say = useMutation(api.board.say); const [t, setT] = useState(""); const [show, setShow] = useState(false); const box = useBottom(talk);
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && onClose(); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [onClose]);
  return <div className="hand-scrim" onPointerDown={(e) => e.target === e.currentTarget && onClose()}><section className="notebook" role="dialog" aria-label="笔记本"><h2>笔记本</h2><div className="lines" ref={box}>{talk?.length === 0 && <p className="dim">还没有人写下任何内容。本案中的所有侦探都能看到这一页。</p>}{talk?.map((m) => <p key={m._id} style={{ color: m.ink }}><b>{m.by}：</b>{m.text}</p>)}</div>
    <form onSubmit={async (e) => { e.preventDefault(); const q = t; if (!q.trim()) return; setT(""); try { await say({ ...session, text: q }); } catch (x) { setT(q); oops(x); } }}><input value={t} autoFocus maxLength={400} onChange={(e) => setT(e.target.value)} aria-label="给同僚留言" placeholder="给同僚留言" /><button>记下</button></form><p className="hint">{show ? hint : <button className="plain" onClick={() => setShow(true)}>我卡住了，给我一点提示。</button>}</p><button className="put" onClick={onClose}>合上笔记本</button></section></div>;
}
