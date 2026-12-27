# in-stamp-duty 接手紀錄

## 專案定位與地區標記
- **產品名稱**：IN State Stamp Duty Calc（中文：印度各邦房產印花稅試算）
- **Slug / 預期 Repo**：`in-stamp-duty` / `peterkuo/in-stamp-duty`
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`IN`**（公開清單 `webApps` 標記 `data-region="IN"`）。
- **語系政策**：依 `webapp-kit/languages.md` 之 (A) 類規則，Beta 期產品內文 UI 提供 `hi`（印地語）＋ `en`（英語），其餘語系自動回退 `en`；`tools/directory-names.json` 已填齊全部 18 語系簡短名稱並註明適用印度（India）。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首純文字低調顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 已執行 `node tools/icons.mjs` 產生契據印章極簡圖示（`180 / 192 / 512` PNG）。
- 已執行 `node tools/prepare-preview.mjs` 確認 `v001` 並產出零外部 CDN 單檔 `offline.html`。
- `offline.html` 僅保留 `#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`）兩項精確外部白名單連結，含完整 MIT License；`#moreApps` 僅置於「？」彈窗底部，主頁結果區置有分享按鈕（`#shareBtn`）。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs in-stamp-duty --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs in-stamp-duty
```

## GitHub 儲存庫、Pages 與公開目錄狀態（待 GH 發布員接手）
- **本機狀態**：已完成獨立 Git 初始化（`main` 分支）與乾淨本機提交，工作區乾淨（`git status --porcelain` 為空）。
- **待辦交接**：**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**（依 GH 單線發布解耦規範，本開發對話不自行執行 `gh repo create`、`git push` 或等待冷卻）：
  - 預期儲存庫：`peterkuo/in-stamp-duty`（Public，分支 `main`，Pages 來源 `main` `/` 根目錄）
  - 預期正式網址：`https://peterkuo.github.io/in-stamp-duty/`
  - 公開目錄投遞屬性：`data-region="IN"`、`Beta` 標籤、18 語系名稱取自 `tools/directory-names.json`
- **Local 測試清單**：已透過 `catalog.mjs --add in-stamp-duty "IN State Stamp Duty Calc"` 登記至 `webapp-kit/catalog.local`。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`app-192.png`、`app-512.png`）
- `node tools/prepare-preview.mjs`：PASS（`Preview v001`，同步建置 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（涵蓋 6 邦核心費率／女性減免／上限／登記費單元測試、`(A)` 類 `hi`+`en` 語系回退、18 語 `directory-names.json`、`#moreApps` 位置與離線白名單、SW 預快取與離線單檔一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs in-stamp-duty --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs in-stamp-duty`（concurrency-gate 保護下）：PASS（5/5 gates）
- 無頭 Edge 深度檢查（`1280×800` 與 `390×844`、`en`/`hi` 切換、`?` 彈窗 `#moreApps` 驗證、`file://offline.html` 實開互動、全可見控件 `elementFromPoint` Hit-Test 與 ≥ 44×44px 檢查）：ALL PASS（0 error、0 溢位、0 遮擋、0 過小控件）

## 免責與法規常數依據（FY2025–2026）
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 模型依據：
  - **Maharashtra (MH)**：Mumbai 6% 男 / 5% 女、Pune & Nagpur 7% 男 / 6% 女、其餘地區 5% 男 / 4% 女；登記費 1%，房價 > ₹30L 封頂 ₹30,000。
  - **Karnataka (KA)**：印花稅級距 2%（≤₹20L）/ 3%（≤₹45L）/ 5%（>₹45L）＋ 印花稅額之 10% Cess 與 2% 都市/BBMP 附加費；登記費 2% 單一費率；無性別減免。
  - **Delhi (DL)**：MCD 6% 男 / 4% 女 / 5% 聯名、NDMC 5.5% 男 / 3.5% 女 / 4.5% 聯名；登記費 1% ＋ ₹100 貼印費。
  - **Tamil Nadu (TN)**：印花稅 7%；登記費 4%（僅單獨女性且房價 ≤₹10L 享 3%）。
  - **Uttar Pradesh (UP)**：男性 7%；女性 6%（1% 減免）／聯名 6.5% **僅限房價 ≤₹1 Crore**，超過 ₹1Cr 一律 7%；登記費 1%。
  - **Gujarat (GJ)**：住宅印花稅 4.9%；登記費 1%（單獨女性全免為 0%）。

## 已知限制與下一步
- 實際應納金額仍以交易價與各邦官方 Ready Reckoner / Circle Rate / Guidance Value 取其高者為準，且部分地方市政附加費與特殊契據（如贈與、抵押）另有費率。
- 待 GH 發布員完成建倉、推送與 `directory-queue` 投遞；日後轉正移除 `Beta` 前需依規範通過 5 角色黑盒假人驗貨（Persona QA）並可視需要補齊全 18 語系 UI。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T02:49:01.432Z
- **GitHub 儲存庫**：https://github.com/peterkuo/in-stamp-duty（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/in-stamp-duty/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs in-stamp-duty --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
