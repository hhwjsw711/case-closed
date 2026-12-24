// The part of the 1998 internet that this case needs. Every organisation here is invented.
// STAFF_KEY is what the login page derives from the right password, so mail URLs cannot be typed blind from inside the game.
import { byId } from "./evidence";
export const STAFF_KEY = "k7-tern-0419";
export const STAFF_PASSWORD = "KITTIWAKE";
type Page = { title: string; site: string; theme: "directory" | "personal" | "company" | "authority" | "gazette" | "inn"; html: string; listed?: string; words?: string };
const NOTICE = `<p class=fine>本页面属于虚构推理游戏《结案》，所涉人物、公司与地点均为虚构。</p>`;

export const PAGES: Record<string, Page> = {
  "": { site: "万维门户", title: "万维门户（WorldGate）网址目录", theme: "directory", html: `<h1>万维门户 WorldGate</h1><p class=sub>轻松畅游万维网。已收录 <b>41,208</b> 个网页！</p><form action="search"><input name=q size=34 aria-label="搜索关键词" placeholder="输入关键词搜索"> <button>搜索</button></form><h2>梅罗港及周边地区</h2><ul><li><a href="gazette">《梅罗港公报》</a>：新闻、历史档案</li><li><a href="harbour">梅罗港务局</a>：官方通告、潮汐表</li><li><a href="halcyon">翠鸟潮汐仪器公司</a>：子午仪、员工邮箱</li><li><a href="lantern">提灯旅馆</a>：客房、厨房留言板</li><li><a href="norrland">诺兰海运</a></li></ul><h2>个人主页</h2><ul><li><a href="omarsh">~omarsh</a> 《溺亡之时》 <span class=new>新!</span></li></ul>` },
  omarsh: { site: "~omarsh", title: "溺亡之时", theme: "personal", listed: "潮汐传说、时钟、平潮之时 slackwater、奥蒂莉·马什", html: `<h1>溺亡之时</h1><p>每年秋天，小镇都会多出一个无人认领的小时。它会重演两次，而只有第二次会被记入账簿。</p><p>渔民们把这多出来的一小时称作 <b>slackwater</b>（平潮之时）。他们说，你可以趁这段时光还清旧债，也可以悄然离开丈夫，而时钟会发誓你从未做过。</p><p>我造了一台机器，能算出一千年里任意一夜的海平面高度。它只认一种时间，从不更改。我觉得那样很让人安心。</p><ul><li><a href="omarsh-father">父亲的船</a></li><li><a href="harbour-clocks">时钟回拨通告</a>（港务局）</li></ul><hr><p class=foot>您是第 000417 位访客。<br>最后更新：<b>1998年10月25日（周日）03:12 UTC</b></p>` },
  "omarsh-father": { site: "~omarsh", title: "父亲的船", theme: "personal", listed: "马什一家、渔船、童年往事", html: `<h1>父亲的船</h1><p>她长十一米，通体漆成蓝色，运气却远不如看上去那么好。1969年，人家把朱迪思和我从船上救下来，每人裹了一条毛毯。</p><p>《公报》第一次把她的船名印错了，一周后才登报更正。打那以后，凡是需要上锁的东西，我都用她的名字作密码。</p><p><a href="gazette-archive">《公报》历史档案</a> | <a href="omarsh">返回</a></p>` },
  gazette: { site: "梅罗港公报", title: "《梅罗港公报》", theme: "gazette", listed: "地方报纸、新闻与历史档案", html: `<h1>梅罗港公报</h1><p class=sub>电子版 · 1998年10月26日（周一）</p><h2>发明家疑葬身大海</h2><p>现年41岁的奥蒂莉·马什恐已溺亡。康拉德·佩尔先生于周日上午告知本报，“子午仪”发布会现改期至本周五举行。</p><h2>时钟回拨，酒吧照常营业</h2><p>海港俱乐部在周六深夜多营业了一个小时，管家笑道：“没人抱怨。”</p><h2>港口航标灯</h2><p>两艘捕蟹船称返港时防波堤一片漆黑，但看守人坚称航标灯并未熄灭。</p><p><a href="gazette-archive">历史档案</a></p>` },
  "gazette-archive": { site: "梅罗港公报", title: "公报档案：1969年", theme: "gazette", listed: "1969年档案、马什姐妹获救、三趾鸥号 Kittiwake", html: `<h1>历史档案：1969年10月</h1><h2>姐妹俩自“三趾鸥号”获救</h2><p>周四夜里狂风大作，15岁的朱迪思·马什与12岁的奥蒂莉从渔船 <b>三趾鸥号（Kittiwake）</b> 上获救。“最后一段路是蒂莉自己游过来的，”救生艇舵手说，“我从未见过哪个孩子游得这么好。”</p><p class=sub>更正：本报上周将该船船名误印为 Kitty Wake。</p><p><a href="gazette">返回头版</a></p>` },
  harbour: { site: "梅罗港务局", title: "梅罗港务局", theme: "authority", listed: "官方通告、潮汐、航标灯", html: `<h1>梅罗港务局</h1><ul><li><a href="harbour-clocks">第31号通告：时钟回拨</a></li><li><a href="harbour-tides">第32号通告：10月25日涨潮流向</a></li><li>第33号通告：防波堤航标灯每日黄昏至黎明全程点亮，风雨无阻。</li></ul>` },
  "harbour-clocks": { site: "梅罗港务局", title: "第31号通告：时钟回拨", theme: "authority", listed: "夏令时结束、UTC、凌晨1点至2点出现两次", html: `<h1>第31号通告</h1><p>夏令时将于 <b>1998年10月25日（周日）</b> 结束。凌晨2点整，所有公共时钟将回拨至凌晨1点。</p><p>特此提醒各船长：<b>凌晨1点至2点这一小时将会出现两次</b>。航海日志须统一以 UTC 记录。</p><table border=1 cellpadding=6><tr><th>当地时钟<th>时段<th>UTC<tr><td>凌晨 1:40<td>第一次（夏令时）<td>00:40<tr><td>凌晨 1:40<td>第二次（冬令时）<td>01:40</table><p>海港俱乐部、市政厅与火车站均于凌晨两点整准时回拨时钟。</p><p><a href="harbour">返回通告列表</a></p>` },
  "harbour-tides": { site: "梅罗港务局", title: "第32号通告：涨潮流向", theme: "authority", listed: "潮汐表、漂流、圣布兰诺克石阶、海水温度", html: `<h1>第32号通告</h1><p>低潮 23:05 UTC，高潮 05:17 UTC，海水温度 11℃。</p><p>涨潮伊始，潮流由 <b>验潮站</b> 横穿港池流向 <b>圣布兰诺克石阶</b>，漂流耗时约 25 分钟。</p><p>凌晨两点前从防波堤落水的物件都会被冲上石阶；高潮之后才会被卷向外海。</p><p><a href="harbour">返回通告列表</a></p>` },
  halcyon: { site: "翠鸟潮汐", title: "翠鸟潮汐仪器公司", theme: "company", listed: "潮汐预测、子午仪、员工邮箱", html: `<h1>翠鸟潮汐仪器公司</h1><p>子午仪：任意潮汐，任意港口，任意世纪。</p><p>“整整六十一天海试，零误差。”——<i>合伙人 C. 佩尔</i></p><p><a href="halcyon-staff">员工邮箱</a></p>` },
  "halcyon-staff": { site: "翠鸟潮汐", title: "员工邮箱", theme: "company", html: `<h1>员工邮箱</h1><form method=post action="halcyon-staff"><p><label>用户名 <input name=user autocomplete=off placeholder="输入登录名"></label></p><p><label>密码 <input name=pass type=text autocomplete=off placeholder="输入密码"></label></p><button>登录</button></form><p class=fine>忘记密码了？O.M. 留下的提示：当年把我们姐妹救下来的那条船（英文名一个单词，或中文船名均可）。</p>` },
  [`mail-${STAFF_KEY}`]: { site: "翠鸟潮汐", title: "omarsh 的收件箱", theme: "company", html: `<h1>omarsh 的收件箱</h1><table border=1 cellpadding=6 width="100%"><tr><th>发件人<th>日期<th>主题<tr><td>twren<td>10月23日 周五<td><a href="mail-${STAFF_KEY}-badge">门禁卡</a><tr><td>cpell<td>10月22日 周四<td><a href="mail-${STAFF_KEY}-ledger">回复：海试账目</a><tr><td>omarsh<td>10月24日 周六<td><a href="mail-${STAFF_KEY}-monday">（自留备忘）周一</a></table>` },
  [`mail-${STAFF_KEY}-badge`]: { site: "翠鸟潮汐", title: "门禁卡", theme: "company", html: `<h1>门禁卡</h1><pre>${byId.get("badge_mail")!.body}</pre><p><a href="mail-${STAFF_KEY}">返回收件箱</a></p>` },
  [`mail-${STAFF_KEY}-ledger`]: { site: "翠鸟潮汐", title: "回复：海试账目", theme: "company", html: `<h1>回复：海试账目</h1><pre>发件人：cpell\n收件人：omarsh\n日期：1998年10月22日（周四）18:41\n\n蒂莉，你手里有汇总表就够了。周一之前看这些明细只会让你头晕。——C.\n\n--- 附件 ---\n${byId.get("ledger")!.body}</pre><p><a href="mail-${STAFF_KEY}">返回收件箱</a></p>` },
  [`mail-${STAFF_KEY}-monday`]: { site: "翠鸟潮汐", title: "（自留备忘）周一", theme: "company", html: `<h1>（自留备忘）周一</h1><pre>附件：MONDAY.TXT\n\n${byId.get("cipher")!.body}</pre><p><a href="mail-${STAFF_KEY}">返回收件箱</a></p>` },
  lantern: { site: "提灯旅馆", title: "提灯旅馆", theme: "inn", listed: "圣布兰诺克石阶上方客房、厨房留言板", html: `<h1>提灯旅馆</h1><p>坐落于圣布兰诺克石阶之上，共四间客房，其中三间可览海景。</p><p>现已接入互联网！住客可使用大堂里的电脑编写自己的主页。</p><p><a href="lantern-kitchen">今日厨房留言板</a></p>` },
  "lantern-kitchen": { site: "提灯旅馆", title: "厨房留言板", theme: "inn", listed: "早餐预订、10月25日周日", html: `<h1>厨房留言板</h1><p>10月25日（周日）</p><ul><li>2号房，戴斯先生：熏鲱鱼。</li><li><b>4号房，伦尼夫人：双人份早餐装托盘</b>，放门口即可。多加毛毯，两个热水袋。谢绝访客。</li><li>1号房：出海钓鱼去了。</li></ul><p><a href="lantern">返回首页</a></p>` },
  norrland: { site: "诺兰海运", title: "诺兰海运", theme: "company", listed: "航运集团", html: `<h1>诺兰海运</h1><p>我们只收购真正行之有效的技术。主管：海伦·奥布里。本公司码头位于海湾对岸，水上出租船营运至凌晨 12:30，次日早 7:00 恢复通航。</p>` },
};
export const SITE_EVIDENCE: Record<string, string> = {
  omarsh: "homepage", "harbour-clocks": "clock_notice", "harbour-tides": "tide_table", "lantern-kitchen": "guest_board",
  [`mail-${STAFF_KEY}-badge`]: "badge_mail", [`mail-${STAFF_KEY}-ledger`]: "ledger", [`mail-${STAFF_KEY}-monday`]: "cipher",
};
const CSS: Record<Page["theme"], string> = {
  directory: "body{background:#fff;color:#111}h1{color:#a11;font-size:44px;letter-spacing:-1px;margin:0}h2{background:#fc6;font-size:16px;padding:4px 8px}",
  personal: "body{background:#0b1b33;color:#cfe0f2;font-family:\"Songti SC\",\"STSong\",\"SimSun\",Georgia,serif;max-width:560px;margin:auto}a{color:#ffd66b}h1{font-weight:400;font-style:italic;font-size:38px}",
  company: "body{background:#dfe6e6;color:#123}h1{border-bottom:4px solid #0a6a6a;color:#0a5555;font-size:28px}",
  authority: "body{background:#fffef2;color:#112}h1{text-align:center;font-family:\"Songti SC\",\"STSong\",\"SimSun\",Georgia,serif;font-size:27px;border:3px double #223;padding:12px}",
  gazette: "body{background:#f3ecd9;color:#1a1712;font-family:\"Songti SC\",\"STSong\",\"SimSun\",Georgia,serif;max-width:620px;margin:auto}h1{font-size:36px;border-bottom:3px double #333;text-align:center}",
  inn: "body{background:#fbe9d0;color:#402010;font-family:\"Songti SC\",\"STSong\",\"SimSun\",Georgia,serif;max-width:560px;margin:auto}h1{color:#8a2c0d}",
};
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export function renderPage(path: string, p: Page): string {
  return `<!doctype html><html lang=zh-CN><head><meta charset=utf-8><meta name=robots content=noindex><meta name=viewport content="width=device-width"><title>${esc(p.title)}</title><style>body{font:16px/1.6 "Songti SC","STSong","PingFang SC","Microsoft YaHei","Times New Roman",serif;padding:20px 24px}a{color:#00e}pre{white-space:pre-wrap;font:14px/1.55 "Courier New","PingFang SC","Microsoft YaHei",monospace}input,button{font:inherit}.sub{opacity:.75}.fine{font-size:12px;opacity:.7;margin-top:36px}.new{color:#d00;font-weight:700}.foot{text-align:center}${CSS[p.theme]}</style></head><body>${p.html}${NOTICE}<script>parent!==window&&parent.postMessage({caseclosed:"nav",path:${JSON.stringify(path)}},"*")</script></body></html>`;
}
const STOP = /[的了在是有和与这那什么吗呢啊吧着过]/;
export function searchPage(q: string): string {
  const raw = q.trim().toLowerCase().match(/[a-z0-9]{3,}|[\u4e00-\u9fff]+/g) ?? [];
  const terms: string[] = [];
  const add = (w: string) => { if (w && !terms.includes(w)) terms.push(w); };
  for (const tok of raw.slice(0, 8)) {
    if (!/[\u4e00-\u9fff]/.test(tok)) { add(tok); continue; }
    if (tok.length === 1 && STOP.test(tok)) continue;
    add(tok);
    if (tok.length > 2) {
      for (const part of tok.split(STOP)) {
        if (part.length >= 2) add(part);
        for (let i = 0; i < part.length - 1; i++) add(part.slice(i, i + 2));
      }
    }
  }
  const words = terms.slice(0, 24);
  const hits = Object.entries(PAGES).filter(([, p]) => p.listed).map(([path, p]) => {
    const hay = (p.site + " " + p.title + " " + p.listed + " " + p.html.replace(/<[^>]+>/g, " ")).toLowerCase();
    return { path, p, n: words.reduce((s, w) => s + (hay.includes(w) ? (w.length > 2 && /[\u4e00-\u9fff]/.test(w) ? 2 : 1) : 0), 0) };
  }).filter((h) => h.n).sort((a, b) => b.n - a.n);
  return renderPage("search", { site: "万维门户", title: "搜索结果", theme: "directory", html: `<h1>万维门户 WorldGate</h1><p>找到 ${hits.length} 条与 <b>${esc(q.slice(0, 80))}</b> 相关的页面</p><ol>${hits.map((h) => `<li><a href="${h.path}">${esc(h.p.title)}</a><br><small>${esc(h.p.listed!)}</small></li>`).join("")}</ol><p><a href="./">返回目录</a></p>` });
}
