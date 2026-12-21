import type { Ev } from "./session";
/** One physical document. The same element is pinned small on the cork and held large in the hand. */
export function Paper({ e, held }: { e: Ev; held?: boolean }) {
  const L = e.body.split("\n");
  return <article className={`paper k-${e.kind} ${held ? "held" : "mini"}`} data-id={e.id}>{(() => {
    switch (e.kind) {
      case "clipping": return <><header>The Port Merrow Gazette</header><h3>{L[0]}</h3><div className="cols">{L.slice(1).map((l, i) => <p key={i}>{l}</p>)}</div></>;
      case "photo": return <><img src={`/photos/${e.image}.jpg`} alt={e.title} draggable={false} /><figcaption>{e.title}</figcaption>{held && <p className="hand">{e.body}</p>}</>;
      case "memo": return <><h3>{L[0]}</h3>{L.slice(1).map((l, i) => <p key={i} className={/^[A-Z]\. [A-Z]+,/.test(l) ? "row" : ""}>{l}</p>)}<i className="rubber">Close?</i></>;
      case "receipt": return <><h3>{L[0]}</h3>{L.slice(1).map((l, i) => <pre key={i}>{l}</pre>)}</>;
      case "card": return <><h3>{L[0]}</h3>{L.slice(1, 3).map((l) => <p key={l}>{l}</p>)}<p className="hand">{L.slice(3).join(" ").replace("On the back, in pencil: ", "")}</p></>;
      case "envelope": return <><b>{e.title}</b><p className="hand">{held ? e.body : "bar bin, Sunday"}</p><i className="flap" /></>;
      case "map": return <><HarbourMap /><p className="hand">{held ? L.map((l) => <span key={l}>{l}<br /></span>) : e.title}</p></>;
      case "web": return <><header><span>WorldGate print-out</span><span>1 / 1</span></header><h3>{e.title}</h3>{L.map((l, i) => <p key={i}>{l}</p>)}</>;
      case "statement": return <><header>Transcript</header><h3>{e.title}</h3>{L.map((l, i) => <p key={i}>{l}</p>)}</>;
      default: return <><h3>{e.title}</h3><pre>{e.body}</pre></>;
    }
  })()}</article>;
}
function HarbourMap() {
  return <svg className="map" viewBox="0 0 400 300" role="img" aria-label="Harbour map: the club on the west shore, the breakwater running east to the Gauge House, the lamp house on the opposite pier, St Brannock's Steps on the north inner shore"><defs><pattern id="ht" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0v6" stroke="#5b4a33" strokeWidth=".7" opacity=".5" /></pattern></defs>
    <path d="M0 0H400V70C340 78 300 60 262 74 215 92 170 70 132 96 96 120 104 160 86 188 74 214 40 226 0 228Z" fill="url(#ht)" stroke="#3b2f20" strokeWidth="1.6" />
    {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${120 + i * 9} ${110 + i * 9}C${150 + i * 8} ${96 + i * 9} ${230 + i * 6} ${96 + i * 8} 396 ${86 + i * 9}`} fill="none" stroke="#4d6b74" strokeWidth=".6" opacity={.6 - i * .1} />)}
    {[[20, 30, 34, 18], [64, 24, 26, 22], [100, 40, 30, 15], [24, 66, 26, 26], [62, 62, 34, 14], [150, 26, 22, 26], [188, 34, 34, 16], [236, 22, 26, 26], [20, 112, 32, 16], [18, 146, 24, 26], [56, 128, 20, 28], [280, 28, 40, 14], [334, 34, 28, 20]].map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} fill="#cdbb95" stroke="#4a3b28" strokeWidth=".9" transform={`rotate(${i * 7 % 13 - 6} ${x} ${y})`} />)}
    <path d="M84 196C150 214 214 222 288 214" fill="none" stroke="#3b2f20" strokeWidth="7" /><path d="M84 196C150 214 214 222 288 214" fill="none" stroke="#d8c69e" strokeWidth="4.5" />
    <path d="M388 84L346 150" stroke="#3b2f20" strokeWidth="6" /><path d="M388 84L346 150" stroke="#d8c69e" strokeWidth="3.5" />
    <path d="M280 206C262 170 236 140 226 98" fill="none" stroke="#8d1d1d" strokeWidth="1.3" strokeDasharray="4 4" />
    <g fill="#8d1d1d"><circle cx="84" cy="196" r="4.5" /><circle cx="290" cy="213" r="4.5" /><circle cx="345" cy="152" r="4.5" /><circle cx="224" cy="92" r="4.5" /></g>
    <g fontFamily="Special Elite" fontSize="11" fill="#2a2015"><text x="30" y="216">Harbour Club</text><text x="252" y="236">Gauge House</text><text x="312" y="172">Lamp House</text><text x="233" y="100">St Brannock's Steps</text><text x="150" y="238" fontSize="9">breakwater, 15 min.</text><text x="120" y="276" fontSize="15" letterSpacing="3">PORT MERROW</text></g><text x="244" y="152" fontFamily="Caveat" fontSize="13" fill="#8d1d1d">flood?</text></svg>;
}
