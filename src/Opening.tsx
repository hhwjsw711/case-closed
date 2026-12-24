import { useNoLine } from "./session";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Icon, Mark } from "./Icons";
import { Film } from "./Film";
import { past, type Past } from "./session";
import { audible, hear, hush, switchSound } from "./audio";
type Go = { onOpen: () => void; onDemo: () => void; onReturn: (p: Past) => void; busy: boolean; err: string };
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** The front door. It is the first shot of the film, and the lamp is already coming on. */
export function Opening({ onOpen, onDemo, onReturn, busy, err }: Go) {
  const noLine = useNoLine(busy);
  const [lit, setLit] = useState(calm()), [film, setFilm] = useState(false), [down, setDown] = useState(false); const mine = past()[0];
  useEffect(() => { const t = setTimeout(() => setLit(true), 1500); return () => clearTimeout(t); }, []);
  const roll = () => setFilm(true); useEffect(() => { if (!film) return; hush(true); return () => hush(false); }, [film]);
  const ways = <div className="ways"><button className="stampit" onClick={onOpen}>开启案件</button><button className="ask" disabled={busy} onClick={onDemo}><Icon n="glass" /><span>{busy ? "正在布置案发现场" : "体验演示"}<small>无需注册</small></span></button><button className="ask" onClick={roll}><Icon n="play" /><span>观看短片<small>1 分钟，建议开声</small></span></button></div>;
  return <div className="opening" onScroll={(e) => setDown(e.currentTarget.scrollTop > innerHeight * .7)}>
    <header className={`topbar ${down ? "down" : ""}`} inert={!down}><Mark /><nav><button onClick={roll}>短片</button><button disabled={busy} onClick={onDemo}>演示</button><Sound /><button className="stampit small" onClick={onOpen}>开启案件</button></nav></header>
    <section className={`hero ${lit ? "lit" : ""}`}><div className="shotbox" aria-hidden><img src="/room/office-dark.jpg" alt="" /><img className="on" src="/room/office-lamp.jpg" alt="" /><Rain /></div>
      <Sound /><div className="say"><Mark /><h1>他们之中，有人在时间上撒了谎。</h1><p>一场可供一至六人围绕同一块证据板展开的侦探推理游戏。嫌疑人会当场反驳，老式电脑可以实际运行，而真相由你裁定。</p>{ways}<p className="err" role="alert">{err || noLine}</p>
        {mine && <button className="resume" onClick={() => onReturn(mine)}>回到办公桌，案件 {mine.code}</button>}</div></section>
    <TwoHours />
    <section className="works"><h2>办公桌上的一切，都能真正运作。</h2>
      <Shot cls="s-a" img="/film/two-detectives.jpg" alt="并排摆放的两台老式显示器，显示着同一块证据板" title="一块证据板，所有侦探同步共享" text="移动一张照片，搭档的屏幕上会同步移动；拉起一根红线，他们立刻就能看见。发去六位案件编号，对方就能走进这间屋子。" how="Convex 让每一块屏幕实时同步。" />
      <Shot cls="s-b" img="/film/recorder-wide.jpg" alt="昏暗办公桌上的磁带录音机" title="五位嫌疑人，用自己的话回答" text="你可以问任何问题。把一份证据拍在桌上，听听他们的说辞如何动摇。没有人会因为你输入了某个“通关暗号”而招供。" how="由大语言模型发声，但服务端规则会根据你掌握的证据，严格控制他们能承认什么。" />
      <div className="shotrow s-c"><div className="crtshot" role="img" aria-label="显示已恢复磁盘内容的老式显示器"><img src="/room/machine.jpg" alt="" /><pre>{"$ cat README.txt\n验潮站电脑 - 已恢复磁盘\n共四份文件。这台电脑全年采用\nUTC 时间，小镇却并非如此。\n\n$ _"}</pre></div><Words title="一台只认自己时间的机器" text="她的电脑从那一夜幸存了下来。用 grep 检索它的日志，或者写几行 Python 代码核对数据。" how="所有命令都运行在真实、断网隔离的 Daytona 沙箱中。" /></div>
      <Shot cls="s-d" img="/film/telephone-wide.jpg" alt="夜色中的黑色拨盘电话" title="一座有电话、也有早期网页的小镇" text="目击证人会打来电话，梅罗港 1998 年的本地网页也静静等着你翻阅。忙不过来？派外勤探员替你去查。" how="外勤探员是由 Anchor Browser 驱动的真实浏览器代理。" /></section>
    <section className="lastcall"><img src="/film/file.jpg" alt="台灯下翻开的案件卷宗" loading="lazy" /><div><h2>警员已经草草结案了。</h2><p>全程约 45 至 75 分钟，仅凭推理即可彻底破案。</p>{ways}</div></section>
    <footer className="credits"><p>梅罗港及其中所有人物均为虚构。</p><p><a href="https://github.com/rdeepakpro/case-closed" target="_blank" rel="noreferrer">源代码与制作说明</a></p></footer>
    {film && <Film onClose={() => setFilm(false)} onPlay={() => { setFilm(false); onOpen(); }} />}</div>;
}
/** Music on or off. */
function Sound() { const on = useSyncExternalStore(hear, audible); return <button className="sound" data-sound onClick={switchSound} aria-label={on ? "关闭声音" : "开启声音"} title={on ? "声音已开启" : "声音已关闭"}><Icon n={on ? "sound" : "mute"} /></button>; }
const Words = ({ title, text, how }: { title: string; text: string; how: string }) => <div className="words"><h3>{title}</h3><p>{text}</p><p className="how">{how}</p></div>;
const Shot = ({ cls, img, alt, ...w }: { cls: string; img: string; alt: string; title: string; text: string; how: string }) => <div className={`shotrow ${cls}`}><img src={img} alt={alt} loading="lazy" /><Words {...w} /></div>;
/** The premise, in the visitor's hands: drag through the night and pass 1:40 twice. */
function TwoHours() {
  const [m, setM] = useState(20), [touched, setTouched] = useState(false); const box = useRef<HTMLElement>(null);
  const second = m >= 120, wall = second ? m - 60 : m; const h = Math.floor(wall / 60) % 12, mm = wall % 60; const face = `${h || 12}:${String(mm).padStart(2, "0")}`;
  // It turns by itself once when first seen, then waits for a hand.
  useEffect(() => { if (calm()) return; let raf = 0; const o = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; o.disconnect(); const t0 = performance.now(); const f = (t: number) => { const u = Math.min(1, (t - t0) / 3200); setM((x) => (box.current?.dataset.held ? x : Math.round(20 + 80 * (1 - (1 - u) ** 3)))); if (u < 1 && !box.current?.dataset.held) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); }, { threshold: .55 }); o.observe(box.current!); return () => { o.disconnect(); cancelAnimationFrame(raf); }; }, []);
  const near = (x: number) => Math.abs(m - x) <= 3; const say = near(100) ? "她的手表停走了。" : near(160) ? "现在又是 1:40。" : m < 97 ? "验潮站里，一台机器正在运转。" : m < 120 ? "防波堤上的航标灯熄灭了。" : m < 124 ? "时钟回拨，现在又回到了凌晨一点。" : m < 157 ? "小镇重新经历了已经过去的一小时。" : "天亮时，五个人都向警员交代了自己 1:40 时的去向。";
  return <section className="twohours" ref={box} data-held={touched || undefined}><div className="dial" aria-hidden><img src="/film/dial.jpg" alt="" /><svg viewBox="-100 -100 200 200"><g style={{ rotate: `${(wall / 60) * 30}deg` }}><path d="M-3 13 3 13 4-30 0-46-4-30Z" /></g><g style={{ rotate: `${wall * 6}deg` }}><path d="M-2 18 2 18 3-46 0-74-3-46Z" /></g><circle r="4.500" /></svg></div>
    <div className="night"><h2>那一夜，有一个小时发生了两次。</h2><p className="clockread"><b>{face}</b><span>{second ? "冬令时" : "夏令时"}</span></p><p className="event" aria-live="off">{say}</p>
      <div className="turner"><input type="range" min={0} max={180} value={m} aria-label="拨动那一夜的时钟" aria-valuetext={`${face} ${second ? "冬令时" : "夏令时"}。${say}`} onPointerDown={() => setTouched(true)} onKeyDown={() => setTouched(true)} onChange={(e) => { setTouched(true); setM(+e.target.value); }} /><i style={{ left: `${100 / 180 * 100}%` }}>1:40</i><i className="turn" style={{ left: `${120 / 180 * 100}%` }}>时钟回拨</i><i style={{ left: `${160 / 180 * 100}%` }}>1:40</i></div>
      <p className="ask1">却没人追问，究竟是哪一个 1:40。</p></div></section>;
}
/** Rain on the office window. A handful of runners, drawn only while the hero is on screen. */
function Rain() {
  const c = useRef<HTMLCanvasElement>(null);
  useEffect(() => { if (calm()) return; const el = c.current!, g = el.getContext("2d")!; el.width = 420; el.height = 250; const R = Array.from({ length: 26 }, () => ({ x: Math.random() * 420, y: Math.random() * 250, v: .25 + Math.random() * 1.1, l: 8 + Math.random() * 26, w: .5 + Math.random() * .9 })); let raf = 0, on = true;
    const f = () => { g.clearRect(0, 0, 420, 250); for (const d of R) { d.y += d.v * (Math.random() < .08 ? 4 : 1); d.x += (Math.random() - .5) * .25; if (d.y - d.l > 250) { d.y = 0; d.x = Math.random() * 420; } const s = g.createLinearGradient(0, d.y - d.l, 0, d.y); s.addColorStop(0, "#cfe3ff00"); s.addColorStop(1, "#dcebff66"); g.strokeStyle = s; g.lineWidth = d.w; g.beginPath(); g.moveTo(d.x, d.y - d.l); g.lineTo(d.x, d.y); g.stroke(); g.fillStyle = "#eef5ff88"; g.beginPath(); g.arc(d.x, d.y, d.w * 1.1, 0, 7); g.fill(); } if (on) raf = requestAnimationFrame(f); };
    const o = new IntersectionObserver(([e]) => { on = e.isIntersecting; cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(f); }); o.observe(el); return () => { on = false; o.disconnect(); cancelAnimationFrame(raf); }; }, []);
  return <canvas ref={c} />;
}
