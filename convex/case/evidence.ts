export type Role = "archivist" | "interviewer" | "technician";
export type Evidence = {
  id: string; title: string; kind: "clipping" | "photo" | "memo" | "note" | "receipt" | "printout" | "web" | "statement" | "map" | "card" | "envelope" | "cipher";
  body: string; image?: string; x: number; y: number; rot: number; start?: boolean; about?: string[];
  /** A detail only one specialism notices. Solo players hold every specialism. */
  lens?: { role: Role; note: string };
};
// x / y are fractions of the corkboard.
export const EVIDENCE: Evidence[] = [
  { id: "gazette", title: "《梅罗港公报》，1998年10月26日（周一）", kind: "clipping", start: true, x: .13, y: .24, rot: -2.5, about: ["marsh"],
    body: "发明家疑葬身大海\n现年41岁的翠鸟潮汐仪器公司创始人奥蒂莉·马什恐已溺亡。周日清晨，人们在验潮站扶梯处发现了她的外套和一只鞋。\n马什女士原定于今晨在海港俱乐部发布“子午仪”——一台据称能精准预测全球任何海域潮汐的机器。\n她的合伙人康拉德·佩尔先生称这一损失“无法用数字衡量”。发布会将于周五如期举行，以示纪念。",
    lens: { role: "archivist", note: "《公报》周日正午便已付印。佩尔在那之前就已经敲定了新的发布日期。" } },
  { id: "ladder", title: "验潮站扶梯，周日07:10", kind: "photo", image: "ladder", start: true, x: .37, y: .2, rot: 3, about: ["marsh"],
    body: "外套叠放在栏杆上。第三级踏板上留着一只左脚鞋。现场没有遗书。",
    lens: { role: "technician", note: "外套是里朝外叠好的。那是帮别人拿外套的叠法，不是自己脱下来随手搭上去的。" } },
  { id: "watch", title: "在平台上发现的腕表", kind: "photo", image: "watch", start: true, x: .515, y: .17, rot: -4, about: ["marsh"],
    body: "表带扯断，表镜碎裂。指针停在 1:40。",
    lens: { role: "technician", note: "手动上链机械表。它显示的只是当地时间——无论当时算作哪一种当地时间。" } },
  { id: "memo", title: "警署备忘录", kind: "memo", start: true, x: .12, y: .66, rot: 1.5, about: ["pell", "wren", "aubry", "rennie", "crewe"],
    body: "梅罗港警署\n事由：奥蒂莉·马什失踪案 · 1998年10月25日（周日）\n腕表停于凌晨1点40分，本署暂定此为落水时间。\n康拉德·佩尔，合伙人。事发时在海港俱乐部，酒水签单打印时间为凌晨1点46分，仅隔六分钟。验潮站步行需十五分钟，故排除嫌疑。\n托比亚斯·伦，工程师。自称在家中，无人作证。\n海伦·奥布里，诺兰海运主管。曾两次出价收购该公司。\n朱迪思·伦尼，胞姐。自称在四十英里外的卡罗镇家中。\n安塞尔·克鲁，灯塔看守人。报告称整夜平安无事，航标灯长明。\n初步判定为意外失足或自杀，建议结案归档。",
    lens: { role: "interviewer", note: "五个人，五份说辞，而警员只核查了其中恰好一个人的。" } },
  { id: "chit", title: "海港俱乐部酒水签单 第4421号", kind: "receipt", start: true, x: .29, y: .56, rot: -5, about: ["pell"],
    body: "海港俱乐部\n编号：4421\n1998年10月25日 周日   01:46\n1 大杯白兰地        3.20\n签名：C. 佩尔",
    lens: { role: "archivist", note: "收银机会同时打印单号和时间。单号来自递增计数器，而时间取自墙上的挂钟。" } },
  { id: "map", title: "梅罗港海图", kind: "map", image: "map", start: true, x: .5, y: .56, rot: 1, about: [],
    body: "海港俱乐部经防波堤至验潮站：步行15分钟。\n灯屋：位于对面防波堤码头。\n圣布兰诺克石阶：位于内湾北岸，提灯旅馆下方。" },
  { id: "team", title: "翠鸟潮汐团队合影，1998年夏", kind: "photo", image: "team", start: true, x: .69, y: .2, rot: 2.5, about: ["marsh", "pell", "wren"],
    body: "照片背面墨水字迹：奥蒂莉·马什、康拉德·佩尔、托比亚斯·伦。“海试之前。”",
    lens: { role: "interviewer", note: "马什与伦并肩靠得很近，而佩尔站开了一整步的距离。" } },
  { id: "card", title: "外套口袋里的名片", kind: "card", start: true, x: .87, y: .18, rot: -3, about: ["marsh"],
    body: "奥蒂莉·马什\n翠鸟潮汐仪器公司\n员工登录名：omarsh\n背面铅笔字迹：“《溺亡之时》。一切都在我的主页上。”" },
  { id: "envelope", title: "信封（拾自海港俱乐部垃圾桶）", kind: "envelope", start: true, x: .72, y: .6, rot: -2, about: ["pell"],
    body: "周日清晨清扫时捡获。里面是酒吧留底的收银纸卷，被人横向撕碎了。显然有人不想让它保持完整。" },

  { id: "till_roll", title: "拼接还原的收银纸卷", kind: "receipt", x: .3, y: .8, rot: 2, about: ["pell"],
    body: "海港俱乐部（吧台存根）\n4416   01:41   2 杯黑啤\n4417   01:55   1 杯波特酒\n4418   01:58   3 杯威士忌\n4419   01:12   1 杯黑啤\n4420   01:31   2 杯波特酒\n4421   01:46   1 大杯白兰地",
    lens: { role: "archivist", note: "单号计数器绝不会倒转，但时钟会。" } },
  { id: "clock_notice", title: "港务通告：时钟回拨", kind: "web", x: .47, y: .84, rot: -2, about: [],
    body: "梅罗港务局\n夏令时将于10月25日（周日）结束。凌晨2点整，所有公共时钟将回拨至凌晨1点。\n特此提醒各船长：凌晨1点至2点这一小时将会出现两次。航海日志须统一使用 UTC（世界协调时）记录。\n夏令时凌晨1:40 为 00:40 UTC；冬令时凌晨1:40 为 01:40 UTC。",
    lens: { role: "technician", note: "夏令时等于 UTC 加一小时。回拨之后，当地时间才与 UTC 一致。" } },
  { id: "tide_table", title: "涨潮流向通告，10月25日", kind: "web", x: .61, y: .82, rot: 3, about: ["marsh"],
    body: "梅罗港务局\n涨潮伊始，潮流会从验潮站出发，横穿港池流向圣布兰诺克石阶。\n漂流耗时：约25分钟。海水温度：11摄氏度。\n凌晨两点前从防波堤落水的物件都会被冲上石阶；高潮之后才会被卷向外海。",
    lens: { role: "technician", note: "11度的海水里待上二十五分钟。很冷，但会游泳的人活得下来。" } },
  { id: "homepage", title: "《溺亡之时》，最后更新记录", kind: "web", x: .84, y: .42, rot: 2, about: ["marsh"],
    body: "http://www.worldgate.example/~omarsh/\n“每年秋天，小镇都会多出一个无人认领的小时。渔民们称之为 slackwater（平潮之时）。”\n最后更新：1998年10月25日（周日）03:12 UTC",
    lens: { role: "archivist", note: "03:12 UTC——比她的腕表停走整整晚了两个半小时。溺亡的人可没法修改网页。" } },
  { id: "guest_board", title: "提灯旅馆，厨房留言板", kind: "web", x: .86, y: .8, rot: -3, about: ["rennie", "marsh"],
    body: "周日厨房留言板\n2号房，戴斯先生：熏鲱鱼。\n4号房，伦尼夫人：双人份早餐装托盘，放门口即可。多加毛毯，两个热水袋。谢绝访客。",
    lens: { role: "interviewer", note: "伦尼夫人告诉警员，她当时人在四十英里之外。" } },
  { id: "badge_mail", title: "内部邮件：门禁卡遗失", kind: "printout", x: .16, y: .45, rot: 3, about: ["wren", "pell"],
    body: "发件人：twren\n收件人：omarsh, cpell\n日期：1998年10月23日（周五）17:10\n主题：门禁卡\n我的门禁卡（07号）找不到了。午饭时我和康拉德核对账目的时候还在身上。在我补办新卡前，能不能先把它停用？——T." },
  { id: "ledger", title: "海试账目明细", kind: "printout", x: .24, y: .4, rot: -3, about: ["pell"],
    body: "翠鸟潮汐：1998年度海试费用\n审批人：C. 佩尔\n6月租船费       14,000（船只整个6月均在坞停航）\n7月租船费       14,000（船只整个7月均在坞停航）\n仪器采购费      22,500（无交货单据）\n归档数据：共计61天海试读数，全部记录于无船出海的日期。",
    lens: { role: "archivist", note: "整整六十一天的数据，全来自一艘从未离开过船坞的船。" } },
  { id: "cipher", title: "附件：MONDAY.TXT", kind: "cipher", x: .7, y: .42, rot: 1, about: ["marsh", "pell"],
    body: "" /* filled from CIPHERTEXT */ },
  { id: "speech", title: "MONDAY.TXT（已破译）", kind: "printout", x: .7, y: .4, rot: -2, about: ["marsh", "pell"],
    body: "她原定于周一宣读的讲稿：\n“子午仪完全有效，而所谓海试根本不存在。康拉德·佩尔在办公桌前伪造了全部数据，并挥霍了这笔资金。我已经告诉他，我会在发布会上当众揭露此事。如果我没能站上讲台说出这些话，请去问问他，在那个重演了两次的小时里，他究竟身在何处。”",
    lens: { role: "interviewer", note: "“我已经告诉他。”——他早就知道周一会发生什么。" } },
  { id: "door_log", title: "door.log，00:21 与 00:44 UTC", kind: "printout", x: .36, y: .4, rot: 2, about: ["wren", "pell"],
    body: "验潮站外门门禁（UTC）\n00:21  门禁卡 07 进入   T.伦\n00:44  门禁卡 07 离开   T.伦\n门禁卡 01（O.马什）尚未离开" },
  { id: "gauge_log", title: "gauge.csv，00:40 UTC", kind: "printout", x: .53, y: .36, rot: -2, about: ["marsh"],
    body: "验潮井海平面记录（UTC）\n00:38   正常\n00:40   两分钟内骤升约 30 厘米\n00:42   回落趋稳\n静水测井里绝不会出现这种海浪。必然有重物落在了井旁。",
    lens: { role: "technician", note: "00:40 UTC 即夏令时凌晨 1:40——第一个 1:40。" } },
  { id: "lamp_log", title: "lamp.log，00:18 至 00:57 UTC", kind: "printout", x: .62, y: .36, rot: 4, about: ["crewe"],
    body: "防波堤航标灯供电记录（UTC）\n00:18   0.00 A   手动关闭\n00:57   4.12 A   手动开启\n而看守人的手写日志却写着：“航标灯整夜长明。”" },
  { id: "exchange_log", title: "exchange.log，00:12 至 00:58 UTC", kind: "printout", x: .8, y: .56, rot: -3, about: ["wren", "aubry"],
    body: "外埠数据通信记录（UTC）\nT.伦，教堂排3号   00:12 至 00:58   呼叫：诺兰海运\n他家公寓的电话线整整占线了 46 分钟。" },
  { id: "shoes", title: "衣帽间寄存牌 88号", kind: "receipt", x: .2, y: .82, rot: -4, about: ["pell"],
    body: "海港俱乐部 · 衣帽间\n寄存牌：88号\n男式皮鞋 1 双，湿透，带盐渍。已送锅炉房烘干。\n收存时间：时钟回拨之后。\n物主：佩尔先生",
    lens: { role: "interviewer", note: "他可是跟警员说，自己一步都没离开过俱乐部大楼。" } },
  { id: "st_pell", title: "审讯录音：康拉德·佩尔", kind: "statement", x: .41, y: .7, rot: 2, about: ["pell"],
    body: "佩尔：“谁也没法救她。灯灭了，外头伸手不见五指。”\n可看守人的日志和警方报告里，都说灯亮了一整晚。" },
  { id: "st_crewe", title: "审讯录音：安塞尔·克鲁", kind: "statement", x: .59, y: .69, rot: -3, about: ["crewe", "pell"],
    body: "克鲁：“五十英镑，让我把灯熄四十分钟。我当时以为是走私威士忌的船要靠岸。钱是装在海港俱乐部的信封里给我的。他穿了双好皮鞋。我整晚都待在水对岸的灯屋里，我根本没碰过那姑娘。”" },
  { id: "st_wren", title: "审讯录音：托比亚斯·伦", kind: "statement", x: .79, y: .72, rot: 3, about: ["wren", "aubry"],
    body: "伦：“是我把图纸卖给了奥布里。那天晚上我就在家里盯着进度条传文件。门禁卡是周五丢的，就在跟康拉德吃过午饭之后。”" },
  { id: "st_aubry", title: "水上出租船收据", kind: "receipt", x: .92, y: .6, rot: -2, about: ["aubry"],
    body: "梅罗水上出租船\n10月25日（周日）凌晨 12:30\n乘客 1 名，验潮站台阶至对岸诺兰码头\n付款人：H. 奥布里\n下一班返程航次：早 7:00" },
  { id: "st_rennie", title: "审讯录音：朱迪思·伦尼", kind: "statement", x: .92, y: .4, rot: 3, about: ["rennie", "marsh"],
    body: "伦尼：“她是手脚并用地爬上石阶的。她说他肯定还会再动手，而且下次绝不会失手。所以我关上了门，对警察撒了谎。现在你都知道了。求你，千万别让他知道。”" },
];

export const CIPHER_KEY = "SLACKWATER";
export function vigenere(text: string, key: string, dir: 1 | -1) {
  const k = key.toUpperCase().replace(/[^A-Z]/g, ""); if (!k) return text;
  let i = 0;
  return text.toUpperCase().replace(/[A-Z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 65 + dir * (k.charCodeAt(i++ % k.length) - 65) + 26) % 26) + 65));
}
const PLAIN = "THE MERIDIAN WORKS. THE SEA TRIALS DO NOT EXIST. CONRAD PELL WROTE THE RESULTS AT HIS DESK AND SPENT THE MONEY. I HAVE TOLD HIM I WILL SAY SO FROM THIS STAGE.";
const c = EVIDENCE.find((e) => e.id === "cipher")!;
c.body = "密钥是渔民对“无人认领的一小时”的称呼（英文单词）。\n\n" + vigenere(PLAIN, CIPHER_KEY, 1);
export const byId = new Map(EVIDENCE.map((e) => [e.id, e]));
