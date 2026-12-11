# SDS v4.0 開發預覽 QA
- QA-01–11、13：N/A，無業務 DB／Auth。
- QA-12、15、24、25：靜態檢查待複核；正式操作待測。
- QA-16：REVIEW，首頁標示目標版本而非已驗收版本。
- QA-17–23：N/A，未交付海報；教師資料與照片尚未提供。
- QA-26–28：REVIEW，中央登錄與端對端未執行。
- QA-29–35：REVIEW，SDG4 有教育用途，官方圖示及中央資源未驗證，暫用文字；WCAG 目標未驗收；OER 授權未定；不授予 SBI-SC。
- QA-36、41：已記錄兩項核准與網址。
- QA-37–40：REVIEW，三語及主視覺待校閱，外部服務與手機操作未實測。
- QA-42–48：動態編輯尚未開發，N/A；日後教師教材原文優先、獨立發布、回退僅限公開內容。
- 本環境未驗證 CORS、圖磚回應或瀏覽器畫面。正式發布前必須驗收。
- GitHub 上傳暫使用原始 JPG 的 160px 縮圖，完整解析度圖檔保留於原交付 ZIP，待替換。

V0.004：待瀏覽器驗收五種底圖互斥、空白底圖與兩種行政界組合、透明度、課程預設、三語、行動版及快取。靜態檢查不代表實測通過。

V0.004 REVIEW：DEM 圖磚及來源文件已查閱；需實測 color-relief、hillshade、圖例、滑桿、WebGL 相容性、海域顯示、圖磚缺漏、三語及底圖切換。尚未完成來源授權及版本確認，不標示 OER 或 SBI-SC。

V0.004 REVIEW：官方資料集及流域清冊已確認；河道 API 讀取失敗。新增本機匯入而非內建圖資；需實測 SHP/KML/GeoJSON、幾何與 CRS、CDN、圖層順序、清除、三語及行動版。未驗收，不宣稱完成官方水系底圖。

V0.004.1 REVIEW：已確認三個官方檔名與下載 URL；尚未取得實體檔案。待測官方 CORS、SHP 轉換、幾何、座標、三語、快照、行動版及網站部署。無空白圖資冒充正式成果。

V0.004.2：本機圖資轉換後筆數、有效性檢查已完成；網站端 gzip 讀取、完整資料上傳、圖層顯示、效能及 SDS v4.0 驗收均待測。不可宣稱完整部署。

V0.005 REVIEW：交通來源清冊已確認，原始資料未下載、未分類、未轉換、未內建。程式新增交通圖層、載入失敗提示、點選屬性及三語；待測瀏覽器、各幾何、分類、來源、圖層堆疊及行動裝置。水系快照仍未上傳。不宣稱已完成交通底圖或 SDS v4.0 驗收。

V0.005.1 REVIEW：待實測桌面獨立捲動及捲軸淡出、鍵盤焦點、收合後地圖 resize、手機直橫向與底部抽屜、三語文字及固定頁尾。未完成瀏覽器驗收，不標示 PASS。圖資待部署事項不變。

V0.006 REVIEW：名稱及說明依中研院、水利署、退輔會與國家文化記憶庫資料整理；11個編輯標籤位置未經專業判釋。待測標籤開關、縮放、點選、三語、手機、疊圖及來源連結。邊界尚未數化，不宣稱分區範圍完成。

V0.006.1 REVIEW：坡度公式為中央差分 atan(hypot(dzdx,dzdy))；待合成平面、接縫、DEM色彩解碼、無資料及海岸驗證。CS 官方清冊已確認，實際端點圖磚及 CORS 未確認。待瀏覽器、手機效能、三語、疊圖、SDS驗收。

V0.006.2 REVIEW：檢查草稿與正式來源分離、失敗提示、頂點、匯出、收合及手機、三語；正式幾何未取得。草稿拓撲及來源需離線驗證，CS及坡度實際顯示仍待測。未宣稱通過驗收。

V0.007 REVIEW：待測6步切換及前後步、異步名稱圖層、地圖重現、問答回饋、教材收合、手機、三語及教師審閱。未驗收。自由探索保留原工作區。課程步驟不要求尚未部署的河川、交通或分區多邊形。

V0.008 REVIEW：空清冊、公開同意與署名旗標、角色多對多、課程雙向連結、三語回退、無私有資料、撤回公開流程需測試。尚未取得真實教師資料及同意，不宣稱正式教師參與或 SDS 驗收完成。

V0.009 repository inventory checked. Code-level fixes only; browser regression pending. See ReleaseGate.md. No SDS compliance claim.

V0.009.1：首頁版面及三語概念插畫註記已修改；高解析度 JPG 待上傳、瀏覽器及手機視覺待驗收。

V0.009.2: source geometries all valid and nonempty, transformed coordinates passed Taiwan bounds; output rounded to six decimals. 6024 national, 3031 express, 49284 provincial. Binary files not deployed by this commit. Test casing visibility, opacity, popup and mobile performance after upload.

V0.009.3: verify road number normalization against uploaded snapshot, shield visibility independent of road, zoom 8–17 collision behavior, mobile and missing-data retry. No browser verification performed.

V0.009.4: test both interchange toggles, symbols, labels, source year, route and mileage popup; check duplicate nodes and operational changes against official records. Missing snapshot is reported. Actual data and browser validation pending.

V0.010: validate catalog links, planned course unavailable, phase and task progress, back/next, quiz and language switching, existing free exploration unchanged. Review course accuracy and external layers before publication. Browser validation pending.

V0.011: check 50 m–50 km limits, endpoint and distance math, tile pixel addressing, missing data, cancellation, mobile panel overlap, lesson integration and free exploration regression. Source repository and z12 configuration confirmed; live tiles and browser rendering not verified. No SDS pass claim.

V0.011.1: verify cursor/chart/map alignment at A and B, responsive SVG scaling, touch and keyboard range, gap samples, near-line map selection, clear/new/close, stale async results, and lesson interaction. Static integration checks only; live DEM and browser tests remain pending.

V0.011.2: verify three profiles with unequal lengths, shared axes, delete/reuse color, map selection among profiles, cancellation during DEM loading, failed data, mobile layout and lesson regression. Static patch checks only; live browser validation pending.

V0.012: lesson 2 catalog links, six phases/tasks, three quiz answers, trilingual arrays, existing layer IDs, profile task, teacher registry association, lesson 1 regression. Source-supported draft; DEM and browser behavior, expert review and SDS audit pending.

V0.013: check lesson 3 entry, trilingual steps/quiz, stage slider/buttons, model removal on navigation, profile task, source links, lesson 1–2 regression. No timed autoplay; manual frame control. Static data checks performed; browser and source interpretation review pending.

V0.014: check lesson 4 catalog/registry, trilingual fields, orthophoto fallbacks, four model states, controls and accessible labels, profile task, source links and prior lessons. Static schema checks only; live browser, imagery and SDS audit pending.

V0.015: validate all five catalog entries, lesson 5 layer IDs and trilingual fields, three quiz answers, source links, profile task, imagery fallback, teacher registry and prior lessons. Static schema checks only. Live browser, DEM, imagery, expert review and SDS audit pending.

V0.016: check five lessons in both modes, mode switching preserves self-learning answers and current camera, step navigation resets reveal state, answer reveal/hide, mobile layout, reference links and profile/model integration. Static patch checks only; browser, link, professional review and SDS audit pending.

V0.017: verify all five local SVG covers, responsive card grid, missing-cover fallback, trilingual titles/counts/status, both course links, keyboard focus, and unchanged exploration workspace. Static catalog and SVG path checks only; browser screenshot and SDS review pending.
