// 共用介面：依照每一頁的 body id 載入活動
const $ = (id) => document.getElementById(id),
  app = document.body.id;
const c = $("controls"),
  s = $("sheet"),
  a = $("actions");
const esc = (x) =>
  String(x)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const val = (id) => $(id).value.trim();
const select = (id, label, list) =>
  "<label>" +
  label +
  '<select id="' +
  id +
  '">' +
  list.map((t) => "<option>" + t + "</option>").join("") +
  "</select></label>";
const field = (id, label, value) =>
  "<label>" + label + '<input id="' + id + '" value="' + value + '"></label>';
const area = (v, n = 5) =>
  '<textarea aria-label="編輯資料" rows="' +
  n +
  '" id="data">' +
  v +
  "</textarea>";
function btn(text, fn, parent = c) {
  const b = document.createElement("button");
  b.textContent = text;
  b.onclick = fn;
  parent.append(b);
}
function shuffle(arr) {
  let r = [...arr];
  for (let i = r.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}
let teacher = false;
function draw(html) {
  s.innerHTML = html;
  for (let e of s.querySelectorAll(".answer")) e.hidden = !teacher;
}
if (["direction", "map", "ba", "can", "logic"].includes(app)) {
  btn(
    "顯示教師解答",
    function () {
      teacher = !teacher;
      this.textContent = teacher ? "隱藏教師解答" : "顯示教師解答";
      for (let e of s.querySelectorAll(".answer")) e.hidden = !teacher;
    },
    a,
  );
}
btn("列印目前版本 / 存成 PDF", () => window.print(), a);
const answer = (x) => '<div class="answer">' + x + "</div>";
const table = (rows) =>
  "<table>" +
  rows
    .map(
      (row) =>
        "<tr>" + row.map((x) => "<td>" + esc(x) + "</td>").join("") + "</tr>",
    )
    .join("") +
  "</table>";
// 兩個端點：移動朝向說話者用「來」，遠離用「去」
if (app === "direction") {
  const routes = [
    ["走廊", "教室", "進"],
    ["教室", "走廊", "出"],
    ["一樓", "二樓", "上"],
    ["二樓", "一樓", "下"],
    ["橋的西邊", "橋的東邊", "過"],
    ["學校", "家", "回"],
  ];
  c.innerHTML =
    select(
      "route",
      "小安的路線",
      routes.map(([x, y]) => x + " → " + y),
    ) + select("who", "說話者在", ["終點", "起點"]);
  function render() {
    let [x, y, v] = routes[$("route").selectedIndex],
      near = val("who") === "終點",
      px = near ? 462 : 138;
    let Y = v === "上" ? [186, 80] : v === "下" ? [80, 186] : [136, 136];
    draw(
      '<article><svg viewBox="0 0 600 276" role="img" aria-label="移動路線"><defs><marker id="tip" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#185c50"/></marker></defs><g text-anchor="middle" font-size="21" fill="#17493e">' +
        [x, y]
          .map(
            (t, i) =>
              '<rect x="' +
              (52 + i * 324) +
              '" y="' +
              (Y[i] - 38) +
              '" width="172" height="76" rx="18" fill="#d9eee1"/><text x="' +
              (138 + i * 324) +
              '" y="' +
              (Y[i] + 7) +
              '">' +
              t +
              "</text>",
          )
          .join("") +
        '<path d="M230 ' +
        Y[0] +
        " L364 " +
        Y[1] +
        '" stroke="#185c50" stroke-width="5" marker-end="url(#tip)"/><text x="' +
        px +
        '" y="' +
        (Y[near ? 1 : 0] + 70) +
        '" fill="#a43e23">我在這裡</text><circle id="person" cx="138" cy="' +
        (Y[0] - 28) +
        '" r="11" fill="#cf552a"/></g></svg>我在' +
        (near ? y : x) +
        "。小安從" +
        x +
        "走到" +
        y +
        "。請站在我的位置說：「小安走＿＿＿＿了。」" +
        answer(
          "小安走" +
            v +
            (near ? "來" : "去") +
            "了。　" +
            (near ? "往我這裡移動。" : "從我這裡離開。"),
        ) +
        "</article>",
    );
    $("person").animate(
      [
        { transform: "translate(0,0)" },
        { transform: "translate(324px," + (Y[1] - Y[0]) + "px)" },
      ],
      { duration: 1600, fill: "forwards" },
    );
  }
  c.onchange = render;
  btn("交換視角", () => {
    $("who").selectedIndex = 1 - $("who").selectedIndex;
    render();
  });
  btn("重播", render);
  render();
}
// 地圖每格為一個街口，先走水平再走垂直
if (app === "map") {
  let cells = [
    "捷運站",
    "師大",
    "公園",
    "書店",
    "郵局",
    "銀行",
    "夜市",
    "超商",
    "醫院",
  ];
  c.innerHTML =
    select("start", "起點", cells) +
    select("end", "終點", cells.slice(1).concat(cells[0]));
  function render() {
    let x = cells.indexOf(val("start")),
      y = cells.indexOf(val("end"));
    if (x === y) return draw("請選不同的起點與終點。");
    let h = (y % 3) - (x % 3),
      v = Math.floor(y / 3) - Math.floor(x / 3);
    let steps = [
      h ? "往" + (h > 0 ? "東" : "西") + "走" + Math.abs(h) + "個街口" : "",
      v ? "往" + (v > 0 ? "南" : "北") + "走" + Math.abs(v) + "個街口" : "",
    ].filter(Boolean);
    draw(
      "<article>北 ↑　東 →　每格一個街口，沿橫線或直線走。" +
        table(
          [0, 3, 6].map((i) =>
            cells
              .slice(i, i + 3)
              .map(
                (t) =>
                  (t === cells[x] ? "起 · " : t === cells[y] ? "終 · " : "") +
                  t,
              ),
          ),
        ).replace("<table>", '<table class="road">') +
        "請問，從" +
        cells[x] +
        "到" +
        cells[y] +
        "怎麼走？請先說東西方向，再說南北方向。<p>從＿＿＿＿ 往＿＿＿＿＿＿＿＿＿＿。</p>" +
        answer(
          "從" + cells[x] + steps.join("，再") + "，就到" + cells[y] + "了。",
        ) +
        "</article>",
    );
  }
  c.onchange = render;
  btn("重排街區", () => {
    cells = shuffle(cells);
    render();
  });
  render();
}
const banks = {
  ba: "那三個碗|有油|乾淨了|洗|乾淨\n桌上的菜|還是生的|熟了|煮|熟\n那袋麵粉|袋口封著|袋口開了|打|開\n那盤餃子|還有十個|一個也沒剩|吃|完\n廚房的燈|亮著|不亮了|關|掉\n那張桌子|有水|乾了|擦|乾",
  can: "教室裡有二十張椅子|來了十五個人|來了三十個人|坐|下\n車上只剩一個空位|一個人要上車|五個人都要上車，不能站著|坐|下\n老師在說話|坐在第一排，聲音很清楚|外面太吵，完全沒有聲音傳進來|聽|見\n要讀一封中文信|每句話的意思都知道|一個字也不認識|看|懂\n還有半小時就要交作業|只要十分鐘就能寫好|至少還要一小時|寫|完\n要搬一箱書|箱子很輕|箱子比我能搬的重量重了十公斤|搬|動",
};
if (app === "ba" || app === "can") {
  let ba = app === "ba",
    fmt = ba
      ? "物品 | 原況 | 現況 | 動詞 | 結果"
      : "任務 | 可行條件 | 不可行條件 | 動詞 | 結果";
  c.innerHTML =
    select("num", "題數", ["4", "2", "6"]) +
    "<details><summary>自訂題庫</summary>每行一題，按重新出題套用。<br>" +
    fmt +
    area(banks[app], 8) +
    "</details>";
  let tasks = [],
    flip = 0;
  function render() {
    draw(
      "<h2>" +
        (ba
          ? "向同伴報告你完成的工作，用「我把……」。"
          : "先判斷能否做到，再用「得」或「不」回答。") +
        "</h2>" +
        tasks
          .map(([obj, x, y, v, r], i) => {
            let ok = (flip + i) % 2,
              question = ba
                ? obj + "：" + x + " → " + y + "（" + v + "）"
                : obj + "。" + (ok ? x : y) + "。提示：" + v + "、" + r;
            let ans = ba
              ? "我把" + obj + v + r + "了。"
              : v + (ok ? "得" : "不") + r + "。";
            return (
              "<article>" +
              (i + 1) +
              "．" +
              question +
              "<p>＿＿＿＿＿＿＿＿＿＿＿＿</p>" +
              answer(ans) +
              "</article>"
            );
          })
          .join(""),
    );
  }
  function gen() {
    let rows = val("data")
      .split(/\n/)
      .map((t) => t.split("|").map((w) => esc(w.trim())));
    if (
      rows.length < +val("num") ||
      rows.some((r) => r.length !== 5 || r.includes(""))
    )
      return draw("請檢查題數，每行填滿五欄，用半形 | 分隔。");
    tasks = shuffle(rows).slice(0, +val("num"));
    render();
  }
  btn("重新出題", gen);
  $("num").onchange = gen;
  if (!ba)
    btn("反轉條件", () => {
      flip = 1 - flip;
      render();
    });
  gen();
}
// 同一條規則只支持單向推論
if (app === "logic") {
  c.innerHTML =
    field("if", "條件", "有學生證") +
    field("then", "結果", "可以免費入場") +
    select("mode", "句型", ["只要……就……", "只有……才……"]);
  function render() {
    let p = esc(val("if")),
      q = esc(val("then")),
      suff = !$("mode").selectedIndex;
    if (!p || !q) return draw("請填入條件與結果。");
    let qs = [
      "小安符合條件，能確定結果成立嗎？",
      "小林不符合條件，能確定結果不成立嗎？",
      "小美已達成結果，能確定她符合條件嗎？",
      "小王沒有達成結果，能確定他不符合條件嗎？",
    ];
    draw(
      "<article>只依照以下規則判斷，不加入其他假設。<h2>" +
        (suff ? "只要" + p + "，就" : "只有" + p + "，才") +
        q +
        "。</h2>條件：" +
        p +
        "。　結果：" +
        q +
        "。</article>" +
        qs
          .map(
            (t, i) =>
              "<article>" +
              t +
              "　□ 能確定　□ 無法確定" +
              answer(
                ((i === 0 || i === 3) === suff ? "能確定。" : "無法確定。") +
                  (suff
                    ? "符合條件就保證有結果，但也可能有其他途徑。"
                    : "條件不可缺少，但可能還有別的要求。"),
              ) +
              "</article>",
          )
          .join(""),
    );
  }
  c.onchange = render;
  btn("切換規則", () => {
    $("mode").selectedIndex = 1 - $("mode").selectedIndex;
    render();
  });
  render();
}
// 備課工具
if (app === "words" || app === "grammar") {
  let w = app === "words";
  c.innerHTML =
    field("level", "學生程度", "A2") +
    field("topic", "情境", w ? "問路" : "做家事") +
    (w ? "生詞（用逗號分隔）" : "目標語法") +
    area(w ? "街口、附近、往、離" : "把＋受詞＋動詞＋結果補語", 2);
  function render() {
    let text =
      "請為程度為" +
      val("level") +
      "的華語二語學習者，設計「" +
      val("topic") +
      "」主題的繁體中文簡報。\n目標" +
      (w ? "詞彙" : "語法") +
      "：" +
      val("data") +
      "。\n逐頁提供標題、投影片文字、畫面描述、教師提問和預期回答。避免使用超出程度的說明。\n" +
      (w
        ? "先用一張生活情境圖導入。每個詞各一頁，列漢語拼音、詞性、易懂釋義、兩個常見搭配及一組自然問答。最後設計看圖選詞、同伴訪談各一頁。"
        : "依序設計六頁：情境導入、語意與使用限制、標色呈現句型結構、正誤對照及偏誤原因、替換練習、雙人溝通任務。每頁至少一個原創例句。") +
      "\n最後另附教師用解答及一題離堂評量。";
    draw("<article><pre>" + esc(text) + "</pre></article>");
  }
  btn("產生提示詞", render);
  btn("複製提示詞", async () => {
    render();
    try {
      await navigator.clipboard.writeText(s.innerText);
      alert("已複製");
    } catch {
      window.getSelection().selectAllChildren(s);
      alert("已選取，請按 Ctrl+C 或 ⌘C");
    }
  });
  render();
}
if (app === "picture") {
  c.innerHTML =
    select("pos", "紅球在盒子的", ["上面", "下面", "左邊", "右邊", "裡面"]) +
    select("caption", "文字", ["顯示例句", "純圖片"]);
  function render() {
    draw(
      '<article><canvas width="960" height="640" aria-label="紅球與盒子的相對位置"></canvas></article>',
    );
    let g = s.querySelector("canvas").getContext("2d"),
      i = $("pos").selectedIndex;
    g.fillStyle = "#fff9eb";
    g.fillRect(0, 0, 960, 640);
    g.fillStyle = "#1d685a";
    g.fillRect(345, 180, 270, 190);
    g.fillStyle = "#9bceba";
    g.fillRect(360, 195, 240, 160);
    let [x, y] = [
      [480, 125],
      [480, 448],
      [244, 275],
      [716, 275],
      [480, 275],
    ][i];
    g.fillStyle = "#cf452c";
    g.beginPath();
    g.arc(x, y, 55, 0, Math.PI * 2);
    g.fill();
    if (!$("caption").selectedIndex) {
      g.font = "42px sans-serif";
      g.textAlign = "center";
      g.fillStyle = "#163f38";
      g.fillText("紅球在盒子" + val("pos") + "。", 480, 580);
    }
  }
  c.onchange = render;
  btn("下載 PNG", () => {
    let link = document.createElement("a");
    link.href = s.querySelector("canvas").toDataURL();
    link.download = val("pos") + ".png";
    link.click();
  });
  render();
}
if (app === "level") {
  c.innerHTML =
    "貼上已分詞的詞表，用空格或逗號分隔。" +
    area("捷運、地圖、附近、捷運", 3) +
    '<a class="link" target="_blank" rel="noopener" href="https://coct.naer.edu.tw/word.jsp">開啟國教院查詢 ↗</a>';
  function render() {
    draw(
      "<p>去除重複詞後，請到國教院逐詞查詢，手動填入等級。重新整理詞表會清除紀錄。</p>" +
        table([
          ["生詞", "TBCL 等級", "備註"],
          ...[
            ...new Set(
              val("data")
                .split(/[、,，\s]+/)
                .filter(Boolean),
            ),
          ].map((x) => [x, "", ""]),
        ]),
    );
    s.querySelectorAll("tr:not(:first-child) td:not(:first-child)").forEach(
      (e) => (e.contentEditable = true),
    );
  }
  btn("整理詞表", render);
  render();
}
if (app === "gap") {
  // 部署 Python 版後，把引號內改為實際網址
  const cloudURL = "";
  c.innerHTML =
    "每行填「店名 | 招牌菜 | 價格」，至少兩行。" +
    area(
      "小巷麵館|牛肉麵|120 元\n晨光早餐|蛋餅|35 元\n海風食堂|炒飯|85 元\n午後茶坊|紅茶|30 元",
    );
  if (cloudURL)
    c.innerHTML +=
      '<a class="link" href="' + esc(cloudURL) + '">開啟 Streamlit 版 ↗</a>';
  function render() {
    let rows = val("data")
      .split(/\n/)
      .map((x) => x.split("|").map((t) => t.trim()));
    if (rows.length < 2 || rows.some((r) => r.length !== 3 || r.includes("")))
      return draw("請至少填兩行，每行三欄。");
    draw(
      ["學生 A", "學生 B", "教師解答"]
        .map(
          (title, k) =>
            '<article class="split"><h2>' +
            title +
            "</h2>不要看同伴的表格。輪流問「這家店的招牌菜是什麼？」「一份多少錢？」填好後一起找出最便宜的品項。" +
            table([
              ["店名", "招牌菜", "價格"],
              ...rows.map(([x, y, z], i) => [
                x,
                k === i % 2 ? "＿＿" : y,
                k === 1 - (i % 2) ? "＿＿" : z,
              ]),
            ]) +
            "</article>",
        )
        .join(""),
    );
  }
  btn("製作 A、B 卷及答案", render);
  render();
}
