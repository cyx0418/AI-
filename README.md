# 拾語｜從本機到交作業
這是一套對應《當代中文課程》第二冊的原創語法活動，未附課本。首頁和教材不需要填入姓名或學號。題庫修改只保留到重新整理，請先列印或另存。

## 1 先試跑
Windows 右鍵點 ZIP → 全部解壓縮。進入資料夾，雙擊 index.html。用 Chrome 或 Edge 開啟。不要在壓縮檔裡直接執行。先試「來來去去」→ 顯示教師解答 → 交換視角。看到「進來」變「進去」就成功了。離線可試 HTML 功能，國教院和雲端版需上網。

## 2 看懂整合首頁
用 VS Code 的 File → Open Folder 打開解壓縮的資料夾。index.html 放卡片，style.css 控制配色、手機排版與列印，tools.js 放互動邏輯。各頁以 body id 選擇對應程式。例：direction.html 的 body id 是 direction，在 tools.js 搜尋 direction 就能找到路線資料。改完 Ctrl+S，回到瀏覽器按 Ctrl+R。

新增工具時，在 index.html 的卡片區結尾（例如 </main> 之前）加入：
```html
<a class="card" href="new.html">
  <b>新</b><small>第 03 課 ↗</small>
  <h3>經驗訪談</h3>
  練習詢問過去的經驗。
</a>
```
同時建立 new.html，先用以下最小頁面確認來回連結，再加入功能：
```html
<!doctype html>
<html lang="zh-Hant">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>經驗訪談</title><link rel="stylesheet" href="style.css"></head>
<body><a href="index.html">← 回首頁</a><h1>經驗訪談</h1>
<p>你去過臺南嗎？請再追問一個問題。</p>
<button onclick="window.print()">列印</button></body></html>
```
href 也能放完整的 https 網址。同層網頁用相對路徑，不要寫電腦磁碟代號或以 / 開頭。新功能作好前不需要加入示範卡。

## 3 上傳 GitHub
1. 登入 https://github.com/new ，Repository name 填 shiyu，選 Public，建立儲存庫。公開倉庫會顯示帳號與提交紀錄，不要上傳個資、金鑰或整本教材。
2. 點 uploading an existing file 或 Add file → Upload files。拖入解壓縮後的全部檔案，按 Commit changes。確認 Code 首頁直接看到小寫 index.html、其他十個 HTML、style.css、tools.js、gap.py 與 requirements.txt。
3. Settings → Pages → Build and deployment → Source 選 Deploy from a branch → main → / (root) → Save。若使用不同分支，選實際存放檔案的分支。
4. 等發布完成，在 Pages 點 Visit site，網址通常為 https://你的帳號.github.io/shiyu/ 。交這個網站網址，不要交 GitHub 編輯頁。更新檔案要再次 Commit changes。

## 4 部署 Python 版並串接
1. 到 https://share.streamlit.io/ 登入並連結 GitHub。Create app → 從 GitHub 部署，選剛才的 shiyu、main、Main file path 填 gap.py，按 Deploy。requirements.txt 已列套件。
2. 打開已部署的 App，複製公開的 https://…streamlit.app/ 網址。回 GitHub 開 tools.js，按鉛筆，搜尋 cloudURL，將空字串換成實際網址，保留引號，再 Commit changes。
3. 回到 Pages 網站，進「資訊差工作單」就有「開啟 Streamlit 版」按鈕。若希望從首頁直接跳轉，另將 index.html 中的 href="gap.html" 換為該公開網址。保留原設定則兩版皆可用。
4. 選用本機測試：安裝 Python 後在該資料夾終端機執行 python -m pip install -r requirements.txt，再執行 python -m streamlit run gap.py。

## 5 課堂實作與驗收
- 來來去去：固定路線，先猜再切換說話者。這裡只模擬起點與終點兩種視角。
- 街角問路：先選起點和終點，再重排地點。每格是一個街口，答案採先橫後直。
- 廚房任務、做得到嗎：展開題庫，依格式改題，按重新出題。先印學生版，再顯示解答列印，期間不要再抽題。自訂題請自行核對搭配。
- 條件交換所：只改連接詞，追問「沒有學生證，能確定不能免費入場嗎？」只要句無法確定，只有句能確定。條件及結果請填不帶連接詞的短語。
- 兩款簡報工具輸出提示詞，複製到生成式 AI 後再檢查教材。示意圖支援五個方位詞。分級頁須手動查國教院，查完可點表格填寫。
- 資訊差 HTML 版印三頁，第三頁解答留給老師。Streamlit 版可各自下載 CSV。
- 用無痕視窗確認同學不登入也能用。404 先查分支、根目錄、大小寫；無美編查 style.css；按鈕沒反應查 tools.js。若版本沒變，確認 Actions 部署成功後按 Ctrl+F5。

官方說明：[GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [Streamlit](https://docs.streamlit.io/deploy/streamlit-community-cloud/deploy-your-app/deploy)
