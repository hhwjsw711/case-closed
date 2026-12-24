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

const door = `# 验潮站 - 外门门禁记录 - 全部时间为 UTC
1998-10-23 07:52 门禁卡 07 进入   T.伦
1998-10-23 11:05 门禁卡 07 离开   T.伦
1998-10-23 16:10 门禁卡 07 报失（见内部邮件）
${stamp(-372)} 门禁卡 02 进入   C.佩尔
${stamp(-340)} 门禁卡 02 离开   C.佩尔
${stamp(-84)} 门禁卡 01 进入   O.马什
${stamp(-68)} 门铃         访客（由室内开门）
${stamp(-34)} 出门按钮     访客离开
${stamp(21)} 门禁卡 07 进入   T.伦
${stamp(44)} 门禁卡 07 离开   T.伦
${stamp(425)} 强行破门     梅罗港警署
# 门禁卡 01 尚未离开
`;

const lamp = `# 防波堤航标灯 - 供电电流（安培）- 全部时间为 UTC
${[-60, -30, 0, 10].map((m) => `${stamp(m)} 4.${10 + (Math.abs(m) % 7)}`).join("\n")}
${stamp(18)} 0.00  灯屋手动关闭
${[25, 35, 45, 55].map((m) => `${stamp(m)} 0.00`).join("\n")}
${stamp(57)} 4.12  灯屋手动开启
${[70, 90, 120].map((m) => `${stamp(m)} 4.1${m % 3}`).join("\n")}
`;

const exchange = `# 城镇电话交换局 - 梅罗港外埠数据通话 - 全部时间为 UTC
主叫方                    开始   结束   被叫方
梅罗图书馆                19:02  19:31  万维门户 (WorldGate)
提灯旅馆                  22:14  22:20  万维门户 (WorldGate)
T.伦，教堂排3号           00:12  00:58  诺兰海运（数据传输）
提灯旅馆                  03:04  03:15  万维门户 (WorldGate)
`;

const readme = `验潮站电脑 - 已恢复磁盘
共四份文件。这台电脑全年采用 UTC 时间，小镇却并非如此。

  door.log       外门门禁进出记录
  gauge.csv      验潮井海平面水位，每两分钟采样一次
  lamp.log       防波堤航标灯供电电流
  exchange.log   当晚城镇发出的外埠数据通话记录

你可以使用完整的 Shell 与 python3。找到关键记录时，将它钉到证据板上：
  pin door.log 23:15        （先写文件名，再写关键的 UTC 时间）
`;

export const CASE_FILES: Record<string, string> = {
  "README.txt": readme, "door.log": door, "gauge.csv": gauge(), "lamp.log": lamp, "exchange.log": exchange,
};

export const PINS: Record<string, { times: string[]; evidence: string; miss: string }> = {
  "door.log": { times: ["00:21", "00:44"], evidence: "door_log", miss: "这行只是常规记录。谁在深夜进来了，又是何时离开的？" },
  "gauge.csv": { times: ["00:40"], evidence: "gauge_log", miss: "那一分钟水面风平浪静。找找潮汐本身无法解释的水位骤升。" },
  "lamp.log": { times: ["00:18", "00:57"], evidence: "lamp_log", miss: "那个时间航标灯电流很稳定。电流究竟是在何时发生变化的？" },
  "exchange.log": { times: ["00:12", "00:58"], evidence: "exchange_log", miss: "只是一通寻常通话。谁的通话时段正好覆盖了出事的时间？" },
};
