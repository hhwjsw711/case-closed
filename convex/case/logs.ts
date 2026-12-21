// The Gauge House machine's own records. Everything here is UTC, because the machine never heard of summer time.
const pad = (n: number) => String(n).padStart(2, "0");
const hm = (m: number) => `${pad(Math.floor((((m % 1440) + 1440) % 1440) / 60))}:${pad(((m % 60) + 60) % 60)}`;
const stamp = (m: number) => `${m < 0 ? "1998-10-24" : "1998-10-25"} ${hm(m)}`;

function gauge() {
  const rows = ["utc,level_m,temp_c"];
  let seed = 1998;
  const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647 - 0.5);
  for (let m = -240; m <= 300; m += 2) {
    // Low water 23:05 UTC, flooding after it.
    const tide = 3.1 - 1.9 * Math.cos(((m + 55) / 745) * 2 * Math.PI);
    const splash = m === 40 ? 0.31 : m === 42 ? 0.12 : m === 44 ? 0.04 : 0;
    rows.push(`${stamp(m)},${(tide + splash + rnd() * 0.02).toFixed(3)},${(11.2 + rnd() * 0.2).toFixed(1)}`);
  }
  return rows.join("\n") + "\n";
}

const door = `# GAUGE HOUSE - OUTER DOOR - all times UTC
1998-10-23 07:52 BADGE 07 IN   T.WREN
1998-10-23 11:05 BADGE 07 OUT  T.WREN
1998-10-23 16:10 BADGE 07 REPORTED MISSING (see mail)
${stamp(-372)} BADGE 02 IN   C.PELL
${stamp(-340)} BADGE 02 OUT  C.PELL
${stamp(-84)} BADGE 01 IN   O.MARSH
${stamp(-68)} DOORBELL     VISITOR (opened from inside)
${stamp(-34)} EXIT BUTTON  VISITOR
${stamp(21)} BADGE 07 IN   T.WREN
${stamp(44)} BADGE 07 OUT  T.WREN
${stamp(425)} FORCED OPEN  PORT MERROW CONSTABULARY
# BADGE 01 HAS NOT LEFT
`;

const lamp = `# BREAKWATER LAMP - supply current, amps - all times UTC
${[-60, -30, 0, 10].map((m) => `${stamp(m)} 4.${10 + (Math.abs(m) % 7)}`).join("\n")}
${stamp(18)} 0.00  SWITCHED OFF AT LAMP HOUSE (MANUAL)
${[25, 35, 45, 55].map((m) => `${stamp(m)} 0.00`).join("\n")}
${stamp(57)} 4.12  SWITCHED ON AT LAMP HOUSE (MANUAL)
${[70, 90, 120].map((m) => `${stamp(m)} 4.1${m % 3}`).join("\n")}
`;

const exchange = `# TOWN EXCHANGE - DATA CALLS OUT OF PORT MERROW - all times UTC
CALLER                    START  END    TO
Merrow Library            19:02  19:31  WorldGate
Lantern Guest House       22:14  22:20  WorldGate
T Wren, 3 Chapel Row      00:12  00:58  Norrland Maritime (data)
Lantern Guest House       03:04  03:15  WorldGate
`;

const readme = `GAUGE HOUSE MACHINE - RECOVERED DISK
Four files. The machine keeps UTC all year round. The town does not.

  door.log       who opened the outer door
  gauge.csv      sea level in the well, every two minutes
  lamp.log       current drawn by the breakwater lamp
  exchange.log   data calls placed from town that night

You have a working shell and python3. When a line matters, pin it:
  pin door.log 23:15        (file, then the UTC time that matters)
`;

export const CASE_FILES: Record<string, string> = {
  "README.txt": readme, "door.log": door, "gauge.csv": gauge(), "lamp.log": lamp, "exchange.log": exchange,
};

export const PINS: Record<string, { times: string[]; evidence: string; miss: string }> = {
  "door.log": { times: ["00:21", "00:44"], evidence: "door_log", miss: "That line is routine. Who came in late, and when did they leave?" },
  "gauge.csv": { times: ["00:40"], evidence: "gauge_log", miss: "The water is behaving itself at that minute. Look for a jump the tide cannot explain." },
  "lamp.log": { times: ["00:18", "00:57"], evidence: "lamp_log", miss: "The lamp is steady then. When does the current change?" },
  "exchange.log": { times: ["00:12", "00:58"], evidence: "exchange_log", miss: "An ordinary call. Whose call overlaps the trouble?" },
};
