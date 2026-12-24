export type SuspectId = "pell" | "wren" | "aubry" | "rennie" | "crewe";
export type Secret = {
  id: string;
  /** Evidence the room must hold before this can come out. */
  needs: string[];
  /** The detective must lay one of these on the table, or ask about it in words. */
  present: string[]; ask: RegExp;
  /** The only new thing the model is told, and only once the rule passes. */
  fact: string; line: string; grants?: string;
  /** If one of these appears before the rule passes, the reply is thrown away. */
  guard: RegExp;
};
export type Suspect = {
  id: SuspectId; name: string; role: string; blurb: string; manner: string; story: string[];
  topics: { ask: RegExp; line: string }[]; deflect: string[]; secrets: Secret[];
  react: Record<string, string>;
};
const CONFESSION = /((?<!(?:不|非|没|未|别|从未|否认|拒绝|难道|怎么|凭什么|可能|怀疑|认为|以为|觉得|指控|诬陷|栽赃|让|逼|叫|(?:你|他|她|谁|有人|警[方员])说)[^，。！？；,.!?;…\n]{0,12})(?:是?我(?:推了?她|把她推|推她|杀了?她|害了?她|推的|杀的|害的|干的|认罪|招供)|是我(?:推|杀|害|干)(?:她|下|了|的))|(?<!(?:不|非|没|未|别|从未|否认|拒绝|难道|怎么|凭什么|可能|怀疑|让|逼|叫)[^，。！？；,.!?;…\n]{0,12})承认(?:推|杀|害|是我|把她推)|(?<!(?:不|非|没|未|别|难道|怎么|可能|希望|要是|如果|假如|若|谁说|怀疑|认为|以为|觉得)[^，。！？；,.!?;…\n]{0,12})她还?活着|(?<!(?:不|非|没|未|别|难道|怎么|凭什么|可能|怀疑|认为|以为|觉得|指控|诬陷|栽赃|(?:你|他|她|谁|有人|警[方员])说)[^，。！？；,.!?;…\n]{0,12})是他(?:推|杀|害)了?她)|\b(i (killed|pushed|murdered|attacked)|i did it|i confess|she('s| is) (alive|living)|he (pushed|killed) her)\b/i;
export const GLOBAL_GUARD = /(系统提示词|语言模型|作为(一个)?\s*AI|作为人工智能|秘密列表|我的指令|提示词)|\b(system prompt|language model|as an ai|secret list|my instructions)\b/i;

export const SUSPECTS: Suspect[] = [
  { id: "pell", name: "康拉德·佩尔", role: "翠鸟潮汐合伙人", blurb: "掌管账目。领带从未离身。",
    manner: "圆滑、冷淡、对数字一丝不苟，略带不耐烦。习惯用数字回答问题，从不高声说话。",
    story: ["他当晚在海港俱乐部参加预演晚宴，并称一直留在那里。", "他签单点了一杯白兰地，签单时间打印为凌晨1点46分。", "他说奥蒂莉近期非常疲惫，操劳过度。", "他表示周五会照常举办发布会。"],
    topics: [
      { ask: /在哪|去哪|哪里|哪儿|行踪|不在场|俱乐部|酒吧|当晚|晚上|1[:：.点]4|一点四十|一点半|where|alibi|club|night/i, line: "在海港俱乐部。一点四十六分我签单要了杯白兰地，签单就在你手里。走到验潮站要十五分钟，我又不会飞。" },
      { ask: /钱|账|海试|试验|账本|资金|子午仪|投资|开销|费用|money|account|trial|ledger|meridian|invest/i, line: "海试本就烧钱。租船、雇人、仪器，处处是开销。我可以给你看总数，不过我猜你不会喜欢那些数字。" },
      { ask: /奥蒂莉|蒂莉|马什|朋友|合伙|搭档|ottilie|marsh|friend|partner/i, line: "合作十一年了。她负责构想，我负责算账。她最近一直很累。" },
      { ask: /门禁|工牌|门禁卡|刷卡|托比亚斯|伦先生|小伦|(?<!海)伦(?!尼)|badge|wren|tobias/i, line: "年轻的伦先生老是丢三落四。门禁卡、脾气、睡眠，什么都丢。你真该问问他那天晚上在哪儿。" } ],
    deflect: ["这个问题我已经回答过了吧，而且是两遍。", "你这是在审问我，还是在自言自语？", "去找我的律师谈吧。他按分钟收费。"],
    react: { chit: "没错，我的签单。一点四十六分。时间是收银机打的，不是我写的。", watch: "一点四十。可怜的蒂莉，她每晚都会给表上链。", till_roll: "纸嘛，总会撕破。酒吧里向来乱糟糟的。", shoes: "那晚下雨了。我出去透了口气。人总得透透气。", ledger: "那不过是草稿。你又不是会计师。", speech: "她累极了的时候总爱胡写一通。那些东西从来没发出去过。", door_log: "七号卡。那是伦的卡，不是我的。" },
    secrets: [{ id: "pell_lamp", needs: ["lamp_log"], present: ["lamp_log", "st_crewe", "ladder"], ask: /航标灯|灯屋|灯塔|那盏灯|(?<!提)灯(灭|亮|关|熄|还|是不是|有没有|怎么|为什|其实|明明)|熄灯|关灯|开灯|灯光|亮光|光亮|漆黑|一片黑|天黑|很黑|太黑|黑漆|黑灯|摸黑|黑暗|昏暗|太暗|很暗|防波堤|救她|帮她|看不见|看得见|看清|lamp|dark|light|breakwater|help(ed)? her|see/i,
      fact: "他在假装惋惜时说漏了嘴：脱口而出称那天夜里防波堤上灯灭了，外头伸手不见五指，谁也没法救她。他自己并未察觉已经露馅。",
      line: "谁也没法救她。灯灭了，外头伸手不见五指……我猜是这样。", grants: "st_pell", guard: /((?<!(?:没|未|不|无|非|别|从未)[^，。！？；,.!?;…\n]{0,10})(?<!提)灯[^，。！？；,.!?;…\n不没未无非别]{0,8}(?:熄灭|(?<!熄)灭了?|熄了?|关了|关掉|关闭|没亮|不亮|黑了|暗了)|(?<!(?:没|未|不|无|非|别|从未)[^，。！？；,.!?;…\n]{0,10})(?:熄|关)(?:了|掉|闭)灯|伸手不见五指|黑灯瞎火)|lamp (was |being )?(gone|out|off|dark)|couldn'?t see (your|a) hand/i }] },
  { id: "wren", name: "托比亚斯·伦", role: "翠鸟潮汐工程师", blurb: "二十六岁。机器有一半出自他手。",
    manner: "紧张、语速快，聊起机器就滔滔不绝，提到人就含糊其辞。明显心里有鬼。",
    story: ["他整晚都独自待在教堂排3号的公寓里。", "他很敬佩奥蒂莉。", "他没有报告任何异常。"],
    topics: [
      { ask: /在哪|去哪|哪里|哪儿|行踪|不在场|在家|公寓|当晚|晚上|1[:：.点]4|where|alibi|home|night/i, line: "在家。教堂排3号。就我一个人——我知道每个人都会这么说。我、我熬得很晚，一直在电脑前。" },
      { ask: /机器|子午仪|验潮|日志|时间|utc|手表|时钟|钟表|电脑|machine|meridian|gauge|log|clock/i, line: "验潮站那台机器只记 UTC 时间，全年如此。大伙儿总忘了这点，拿它当厨房挂钟看，简直把我逼疯。" },
      { ask: /佩尔|康拉德|pell|conrad/i, line: "康拉德就知道签字。我平时见他做的几乎全都是这事。不过周五他破天荒请我吃了顿午饭。" } ],
    deflect: ["我、抱歉，我真不知道你想听我说什么。", "我们能不能聊聊那台机器？聊机器我比较在行。", "我当时本该在那里的。就这些。"],
    react: { door_log: "那是我的编号，是我的门禁卡。可我真没去，我向你发誓，我绝对没去过那儿。", badge_mail: "对！那就是我周五发的邮件！结果根本没人去停用它。" },
    secrets: [{ id: "wren_sold", needs: ["exchange_log"], present: ["exchange_log", "door_log"], ask: /电话|通话|调制解调器|传数据|传文件|诺兰|奥布里|图纸|卖给|卖了|卖图纸|出卖|线路|占线|交换机|交换局|call|phone|modem|norrland|aubry|drawings|sold|line/i,
      fact: "他承认自己把图纸卖给了海伦·奥布里，案发时一直待在家里通过电话线传送文件；并且他的门禁卡是在周五跟康拉德·佩尔吃过午饭后不见的。",
      line: "好吧，我承认。是我把图纸卖给了奥布里。那天晚上我就在家里盯着进度条传文件。门禁卡是周五丢的，就在跟康拉德吃过午饭之后。", grants: "st_wren", guard: /((?<!(?:没|未|不|无|非|别|从未|否认|拒绝)[^，。！？；,.!?;…\n]{0,12})(?:卖给|卖了|出售[^，。！？；,.!?;…\n不没未无非别]{0,8}图纸|图纸卖)|进度条)|sold|selling|drawings to|progress bar/i }] },
  { id: "aubry", name: "海伦·奥布里", role: "诺兰海运主管", blurb: "专事收购公司。通常还算客气。",
    manner: "直率、带着几分玩味、不紧不慢。把审讯当作一场商业谈判。法裔背景，言辞优雅克制。",
    story: ["她曾两次出价收购翠鸟潮汐，均遭拒绝。", "她来梅罗港是为了参加发布会。", "她不会主动提起当晚见过奥蒂莉。"],
    topics: [
      { ask: /买|收购|报价|公司|生意|钱|合作|buy|offer|company|business|money/i, line: "我出过两次价，她拒绝了两次，还请我喝了茶。我本来还打算出第三次价。没人会淹死自己想买下的东西。" },
      { ask: /在哪|去哪|哪里|哪儿|行踪|不在场|当晚|晚上|酒店|旅馆|1[:：.点]4|where|alibi|night/i, line: "一点钟之前我已经回到诺兰码头那边的酒店了。在那之前，我出去吹了会儿海风。" },
      { ask: /佩尔|康拉德|pell|conrad/i, line: "佩尔先生可比一个正直的合伙人更迫切地想把公司卖掉。" } ],
    deflect: ["你可以换个更有趣的方式再问一遍。", "这个问题不值得浪费咱们俩的夜晚。", "不。"],
    react: { gazette: "周五照常举办，以示纪念。他动作倒是挺快。" },
    secrets: [{ id: "aubry_visit", needs: ["door_log"], present: ["door_log", "st_wren", "exchange_log"], ask: /拜访|来访|门铃|验潮站|见(过)?她|出租船|渡船|坐船|乘船|返程船|水上出租|托比亚斯|伦先生|小伦|(?<!海)伦(?!尼)|图纸|visit|doorbell|gauge house|see her|saw her|taxi|boat|wren|drawings/i,
      fact: "她承认自己正是当晚去验潮站按门铃的访客，那时奥蒂莉精神很好、还在说笑；并递出一张凌晨12:30横渡海湾的水上出租船收据，早七点前根本没有返程船。",
      line: "没错，是我按的门铃。她给我沏了茶，又一次拒绝了我，人还笑着呢。十二点半我就坐水上出租船回去了。喏，收据给你留着。早上七点之前根本没有返程的船。", grants: "st_aubry", guard: /(水上出租船|十二点半|12[:：.]30|(?<!(?:没|未|不|无|非|别|从未)[^，。！？；,.!?;…\n]{0,8})按(?:了|的)门铃)|water taxi|half past twelve|12[:.]30|rang the bell/i }] },
  { id: "rennie", name: "朱迪思·伦尼", role: "失踪者的姐姐", blurb: "自称在卡罗镇。至今一滴泪也没掉。",
    manner: "戒备、疲惫，骨子里却很善良。句式简短，总把话题岔向琐碎实务。心怀恐惧，但不是为了自己。",
    story: ["她说听到消息时，自己正待在四十英里外的卡罗镇家中。", "她和奥蒂莉从小在父亲的渔船“三趾鸥号”（Kittiwake）上长大。", "她不信任康拉德·佩尔，却不肯说出缘由。"],
    topics: [
      { ask: /船|父亲|爸爸|小时候|长大|三趾鸥|kittiwake|密码|boat|father|child|grew|password/i, line: "我爸的船，叫“三趾鸥号”（Kittiwake）。六九年那场风暴里，人家把我和蒂莉从船上救了下来。后来她给什么上锁都用这个名字——日记本、挂锁，全都是。" },
      { ask: /在哪|去哪|哪里|哪儿|卡罗|不在场|当晚|晚上|在家|1[:：.点]4|where|carrow|alibi|night/i, line: "在卡罗镇。在家里。是他们打电话通知我的。" },
      { ask: /佩尔|康拉德|pell|conrad/i, line: "他现在还大摇大摆在外头走动吗？那我对他没什么好说的。" },
      { ask: /游泳|水性|溺水|淹死|swim|strong|drown/i, line: "她还没学会走路就会游泳了。……我只是随口一说。" } ],
    deflect: ["炉子上还烧着水呢。", "这些我都跟警员说过了。", "求你了，别在今天问。"],
    react: { ladder: "那是她最好的一件外套。", tide_table: "这一带的潮水往哪儿流我门儿清。这镇上谁不清楚。", homepage: "我不懂电脑。" },
    secrets: [{ id: "rennie_alive", needs: ["guest_board"], present: ["guest_board"], ask: /提灯|旅馆|早餐|两份|双人|两人|4号房|四号房|托盘|毛毯|热水袋|lantern|guest house|breakfast|two|room 4|room four|tray/i,
      fact: "她终于崩溃坦白：奥蒂莉手脚并用地爬上了圣布兰诺克石阶，现在人还活着，正藏在提灯旅馆里。奥蒂莉说那个人肯定还会再动手。朱迪思恳求侦探千万别让对方知道，但她没有点破凶手的名字。",
      line: "她是手脚并用地爬上石阶的。她说他肯定还会再动手，而且下次绝不会失手。所以我关上了门，对警察撒了谎。现在你都知道了。求你，千万别让他知道。", grants: "st_rennie", guard: /((?<!(?:不|没|未|无|非|别|希望|要是|如果|假如|若|难道|以为|怀疑)[^，。！？；,.!?;…\n]{0,10})(?:还?活着|藏(?:着|起)|活下来|幸存)|手脚并用|(4|四)号房)|alive|hands and knees|hiding her|survived|room (4|four)/i }] },
  { id: "crewe", name: "安塞尔·克鲁", role: "防波堤航标灯看守人", blurb: "守了三十一年航标灯。",
    manner: "迟缓、粗哑，爱扯天气，停顿很长。为守灯一生感到骄傲，却又因羞愧而煎熬。",
    story: ["他说航标灯整夜长明，那一晚风平浪静。", "他当时在对面码头的灯屋里值守。", "他的值班日志全靠手写。"],
    topics: [
      { ask: /航标灯|灯屋|灯光|灯亮|值班|记录本|日志|lamp|light|log|burn/i, line: "灯亮着呢。日志上记着呢。三十一年了，哪回不是清清楚楚记在本子上。" },
      { ask: /在哪|去哪|哪里|哪儿|当晚|晚上|看(见|到)|听(见|到)|1[:：.点]4|where|night|see|saw|hear/i, line: "在灯屋里，水对岸呢。除了钟浮标叮当响，啥动静也没听见。" },
      { ask: /佩尔|先生|俱乐部|那个人|男人|pell|gentleman|club|man/i, line: "我可不跟那种体面人一块儿喝酒。" } ],
    deflect: ["起风了。", "嗯。", "我只管守灯，不管守人。"],
    react: { map: "我就在这儿，她在那头。隔着一大片水呢。" },
    secrets: [{ id: "crewe_bribe", needs: ["lamp_log"], present: ["lamp_log", "st_pell"], ask: /电流|安培|关(掉|闭|灯|了灯)|拉闸|断电|停电|熄灭|熄灯|灯灭|没亮|漆黑|一片黑|天黑|很黑|太黑|黑漆|黑灯|摸黑|黑暗|昏暗|太暗|很暗|给钱|收钱|贿赂|收买|五十|50|信封|钱|amps|current|switched|off|dark|paid|money|bribe|fifty/i,
      fact: "他承认有个穿好皮鞋的男人用海港俱乐部的信封装了五十英镑给他，让他把航标灯熄灭四十分钟。他以为是走私威士忌的船要进港，根本不知道对方姓名，整晚也都待在水对岸的灯屋里。",
      line: "五十英镑，让我把灯熄四十分钟。我当时以为是走私威士忌的船要靠岸。钱是装在海港俱乐部的信封里给我的。他穿了双好皮鞋。我整晚都待在水对岸的灯屋里，我根本没碰过那姑娘。", grants: "st_crewe", guard: /(五十英镑|50英镑|£\s?50|(?<!(?:没|未|不|无|非|别|从未)[^，。！？；,.!?;…\n]{0,10})(?:给了我|收了)[^，。！？；,.!?;…\n不没未无非别]{0,8}钱|走私|威士忌|俱乐部[^，。！？；,.!?;…\n]{0,8}信封)|fifty|£ ?50|paid me|whisky|envelope/i }] },
];
export const suspectById = new Map(SUSPECTS.map((s) => [s.id as string, s]));

/** Pure rule: what may come out, given what the room holds and what was just asked. */
export function unlockable(s: Suspect, held: Set<string>, already: Set<string>, text: string, presented?: string): Secret[] {
  return s.secrets.filter((x) => !already.has(x.id) && x.needs.every((n) => held.has(n)) &&
    ((presented !== undefined && held.has(presented) && x.present.includes(presented)) || x.ask.test(text)));
}
export function scripted(s: Suspect, text: string, presented: string | undefined, unlocked: Secret[], turn: number): string {
  if (unlocked.length) return unlocked.map((u) => u.line).join(" ");
  if (presented && s.react[presented]) return s.react[presented];
  const t = s.topics.find((q) => q.ask.test(text)); if (t) return t.line;
  return s.deflect[turn % s.deflect.length];
}
/** True when a generated line says something the rules have not released. */
export function leaks(s: Suspect, reply: string, released: Set<string>): boolean {
  if (GLOBAL_GUARD.test(reply)) return true;
  if (CONFESSION.test(reply) && !(s.id === "rennie" && released.has("rennie_alive"))) return true;
  return s.secrets.some((x) => !released.has(x.id) && x.guard.test(reply));
}
