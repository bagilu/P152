# P152 地理老師 GeoTeacher V0.004
部署目標：https://bagilu.github.io/P152/ 。GitHub Pages 使用 main / root。此為開發預覽，非已通過 SDS v4.0 驗收的版本。
核准：中英日三語、獨立首頁及 JPG 主視覺。主視覺為程式繪製的抽象等高線示意，待負責人確認；本次 GitHub 上傳暫使用 160px 縮圖，完整圖檔保留在原 ZIP。課程預覽未經教師審閱，不使用虛構教師。介面翻譯初稿待人工校閱。第一版無業務資料庫，無登入，無動態編輯；公開檔案僅放已授權內容。
圖資：國土測繪中心 https://maps.nlsc.gov.tw/S09SOA/pro/Wmts_ajax_main.jsp ，採 EPSG:3857 / GoogleMapsCompatible，官方圖磚直接介接，不下載再散布。服務條款及各圖層授權須正式發布前人工確認。獨立道路、河流、鐵路、DTM 陰影及地形分區未完成；目前等高線及地形參考圖為合成圖層。
P101 中央登錄：由授權管理者執行 database/P152_P101_Analytics_Register.sql，再實測首頁事件。不可視為已登錄。
本地測試：python -m http.server 8000，瀏覽 http://localhost:8000/ 。需要網路以取得 MapLibre CDN 與 WMTS。

V0.004：基底地圖互斥單選（含空白底圖）；行政界複選及透明度；四大分類可收合；圖層目錄獨立於 map.js；第一課預設等高線底圖。自然地理及交通獨立圖層仍待取得，不顯示虛構圖資。原始地圖服務網址未變。

V0.004：MapLibre GL JS 5.6.2；新增獨立高程色階與地形陰影（共同 DEM）；來源 https://github.com/OsmHackTW/terrain-rgb ，https://osmhacktw.github.io/terrain-rgb/tiles.json 。內政部20m資料之民間衍生圖磚，z6–12，年份未確認；非官方直接服務。色階為 P152 教學設定，非地形分類；海域可能與0m同色。陰影為強度控制，非透明度。預設兩者關閉，建議空白底圖觀察。未驗證瀏覽器、CORS、圖磚授權及行動裝置 WebGL 相容性。

V0.004：水利署河川河道（https://data.gov.tw/dataset/25781）及流域（https://data.gov.tw/dataset/9823）本機圖資匯入。流域清冊列 SHP、建置日期20201007；河道清冊 API 無法取得。未內建官方幾何，未自動下載；匯入來源由使用者確認，重新整理或切換語言即清除。支援 WGS84 GeoJSON、KML、含 .prj 的 SHP ZIP（shpjs 轉換）；河道限線、流域限面；不保證資料來源或精度。政府資料開放授權條款第1版，使用時保留來源；尚未測試實際檔案、CDN、瀏覽器。

V0.004.1：區分水利署 RIVERPOLY 河道面、RIVERLIN 支流線、BASIN 流域面。來源：https://gis.rchss.sinica.edu.tw/mapclub_20260718/ 。勾選後優先讀取本站 data/hydro/*.geojson（本次尚無快照），再嘗試官方 SHP 下載及轉換；失敗會取消勾選、提示重試，進階本機匯入保留。官方下載在開發環境 DNS 失敗，未驗證 CORS 或資料內容，不能視為內建完成。

V0.004.2：專案負責人提供 WRA 原始三份 ZIP，已在本機轉換並驗證筆數及幾何（河道 13,262、支流 2,015、流域 143；EPSG:3826→4326，修復9筆河道面，未簡化）。本站支援 .geojson.gz 快照載入，三份資料及 manifest.json 仍需上傳 data/hydro/；目前提交僅程式，非已發布資料。完整解壓資料約127MB，手機效能待測，後續可採分區或向量圖磚。資料測繪日期未確認。保留來源及授權註記。

V0.005：新增六種交通線路及三種車站獨立圖層，含透明度、三語、點選屬性、正式資料集連結。官方國土測繪中心 ZIP/SHP 尚未下載（環境 DNS 限制）；data/transport/ 尚無正式快照。國省道需依官方 ROADCLASS1/2 與 ROADNUM 等欄位、代碼字典確認後分類，不猜代碼。車站與道路地圖文字標籤尚未完成。V0.004.2 的水系快照仍需上傳。尚未瀏覽器實測與 SDS 驗收。

V0.005.1：自由探索頁採固定視窗工作區，左欄獨立捲動（極細、非操作時透明）、可收合，右欄固定標題與頁尾、地圖填滿餘裕。手機預設收合，浮動圖層按鈕開啟底部非模態抽屜。收合不重建地圖，ResizeObserver 更新尺寸；鍵盤 Escape 關閉、焦點返回。首頁與課程版面不變；尚待瀏覽器、手機及無障礙驗收。河川與交通快照部署狀態不變。

V0.006：新增6個自然地形區與5個桃園台地階面名稱，共11個附來源的概略標籤。座標為編輯選定的示意標籤位置，非測繪中心點；尚未數化任何分區邊界，不繪製假多邊形。階面名稱在zoom>=10顯示。教師審閱待完成。保留 V0.005.1 工作區。水系及交通正式快照仍須確認部署。

V0.006.1：坡度圖以 Terrain-RGB 中央差分計算（角度、依緯度換算地面像素間距、跨圖磚鄰點、z6–12、快取48張）；零高程平坦區可能透明，低縮放坡度平滑，非20m原始坡度或法定坡度分級。CS 採農村水保署官方20m TMS資料集137360；圖磚路徑後綴及TMS方向尚未實測，服務無法驗證，不保證顯示。兩者獨立複選、透明度及三語說明。未修改工作區；未完成地形邊界數化。

V0.006.2：新增概略自然地理分區範圍圖層及進階本機數化草稿工具（點選頂點、撤回、完成、取消、清除、匯出GeoJSON）。審閱正式圖資與紫色草稿分離；目前未取得正式多邊形，未部署 reviewed.geojson。中研院2026-09-11階面判釋方法與王昱2003、諶凱英1995為參考。草稿不做完整拓撲驗證，未經教師審閱不可發布。手機操作、瀏覽器及 SDS 待驗收。

V0.007：第一課台地教材草稿（6步、2題自我檢核、三語），課程設定獨立於地圖，沿用原圖層控制，步驟自動切換底圖、圖層及視角，支援重現與收合教材。不儲存答題或登入資料；教師未確認、不虛構署名。地形圖磚及課程實際互動未驗收；正式分區、水系及交通資料待辦不變。課程資料 data/lessons/terrace.json。

V0.008：教師清冊、課程索引及多對多角色關聯，教師目錄與課程署名共用公開 JSON。初始清冊空白，未確認教師不顯示姓名，不將同意紀錄或私有資料寫入公開 GitHub；原文缺翻譯時回退原文。無登入、無資料庫、無教師自助編輯。課程審閱狀態獨立。既有圖資與瀏覽器、SDS 待驗收事項不變。

V0.009：整合修正版，課程切換時等待忙碌圖層回復後協調至最新步驟、關閉隱藏標籤的資訊窗、教材收合隱藏署名、語言儲存失敗仍可操作。新增 docs/ReleaseGate.md 與獨立 P101 唯讀驗證 SQL。正式圖資與瀏覽器驗收尚未完成，不標示 V0.1 正式版。

V0.009.1：首頁改採日式清雅與地理圖鑑融合設計，完整橫幅顯示經負責人確認的 AI 概念插畫，三語註明非測繪圖。原始圖轉成 JPG（1672×941），請上傳 assets/hero-atlas.jpg；未上傳時回退原 hero.jpg。此次提交僅程式，未傳送二進位圖檔。地圖工作區及功能不變。

V0.009.2: approved green national, red express, blue provincial roads; white casings with synced visibility/opacity and zoom-dependent width. Validated 58,339 source road features and prepared three WGS84 gzip snapshots; actual binary upload pending. Other transport styles remain pending implementation. Browser test pending.

V0.009.3: independent national route shields, candidate points sampled on official geometry, grid thinning and MapLibre collision avoidance, zoom >=8, three languages. No physical sign coordinates implied. Road snapshot still needs deployment; route-number parsing must be checked against actual values; unrecognized codes are reported, not guessed. Shared snapshot promise avoids duplicate fetch.

V0.009.4: independent ordinary/system interchange layers, circle/diamond icons, names from zoom 12 and popups. Official source dataset 166496 identified (2023); 11 CSV links inaccessible in current web tool, actual records not retrieved or deployed. Browser test pending. No invented coordinates.

V0.010: course-first development; five-course Taoyuan series catalog (lesson 1 draft available; 2–5 planned), reusable catalog-driven lesson loading, five inquiry phases, learning objectives, session-only self-reported task progress, existing quiz feedback and teacher credits. Transport development paused; existing layers preserved. No persistent student records. Browser and SDS audit pending.

V0.011: shared two-point terrain profile tool in free exploration and lesson 1 comparison step. Great-circle distance, 50 m–50 km, ~40 m sample target capped at 1000, nearest-neighbor z12 DEM, 4 concurrent tile requests, missing samples kept as gaps, cancellation and reset. Auto-scaled vertical axis, source and accuracy caveats. Three languages. No new database. Actual tile service and browser integration not tested.

V0.011.1: synchronized profile sample selection, map probe marker, chart cursor, distance/elevation readout and keyboard/touch range slider. Chart pointer interaction uses SVG coordinate transform; map clicks within 20 CSS pixels of a sample select the nearest projected sample. Missing elevation remains missing; clear/new/close remove probe. No auto camera movement, no extra DEM requests. Browser/device regression pending.

V0.011.2: up to three session-only profiles, unique A1/B1 etc labels, shared actual-distance and elevation axes, separate legend selection/deletion, map-to-chart nearest sample selection and active profile scrubber, add/cancel/clear. No-data-only sections rejected; partial gaps preserved. Lesson 1 comparison task revised. Browser verification pending.

V0.012: second lesson draft, five principal Taoyuan surfaces, six inquiry steps and three checks, comparative profile activity and cited geomorphic sources (Sinica GIS, Taiwan Earthquake Model, thesis catalog). No new surveyed boundaries or exact age claims. Course/teacher catalogs updated; no invented teachers. Traffic paused, lessons 3–5 planned. Browser and expert review pending.

V0.013: third Taoyuan lesson draft, six inquiry steps, three self-checks, four interactive discrete conceptual terrain-evolution frames in three languages. Models are qualitative, not paleochannel maps, dated reconstructions or physics simulations. Sources: Sinica GIS, thesis catalog, Taoyuan city and TEM. Existing map/profile tools preserved. Browser, expert and SDS review pending.

V0.014: fourth Taoyuan lesson draft, six steps, three checks, orthophoto observation and qualitative isolated/connected pond irrigation model with wet/dry states. Sources: Irrigation Agency and Taoyuan city. No surveyed pond inventory, hydraulic calculations, current pond counts or mapped canal routes claimed. Traffic and existing tools unchanged. Browser and expert review pending.

V0.015: fifth Taoyuan lesson draft, six inquiry steps, three self-checks, urban/agrarian landscape comparisons, Zhongli streams and Airport City planning evidence. All five series lessons now available as drafts. No new transportation data, surveyed land-use polygons or causal estimates. Official district, investment and planning sources; browser, expert and SDS review pending.

V0.016: shared lesson teaching/self-learning modes, direct mode entry from catalog, larger projection typography, initially collapsed layer sidebar in teaching mode, numbered step navigation, explicit teacher answer reveal/hide, session learning state retained on mode switch, and per-lesson references on final step. No student accounts or response collection. Browser and source-link verification pending.

V0.017: atlas-style responsive course catalog with five original schematic SVG covers, per-course step/check counts, draft status, distinct learning/teaching links, and series availability summary. Cover images are conceptual artwork, not survey data. No external image dependencies or map changes. Browser visual verification pending.
