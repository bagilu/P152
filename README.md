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
