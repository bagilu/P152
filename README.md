# P152 地理老師 GeoTeacher V0.002
部署目標：https://bagilu.github.io/P152/ 。GitHub Pages 使用 main / root。此為開發預覽，非已通過 SDS v4.0 驗收的版本。
核准：中英日三語、獨立首頁及 JPG 主視覺。主視覺為程式繪製的抽象等高線示意，待負責人確認；本次 GitHub 上傳暫使用 160px 縮圖，完整圖檔保留在原 ZIP。課程預覽未經教師審閱，不使用虛構教師。介面翻譯初稿待人工校閱。第一版無業務資料庫，無登入，無動態編輯；公開檔案僅放已授權內容。
圖資：國土測繪中心 https://maps.nlsc.gov.tw/S09SOA/pro/Wmts_ajax_main.jsp ，採 EPSG:3857 / GoogleMapsCompatible，官方圖磚直接介接，不下載再散布。服務條款及各圖層授權須正式發布前人工確認。獨立道路、河流、鐵路、DTM 陰影及地形分區未完成；目前等高線及地形參考圖為合成圖層。
P101 中央登錄：由授權管理者執行 database/P152_P101_Analytics_Register.sql，再實測首頁事件。不可視為已登錄。
本地測試：python -m http.server 8000，瀏覽 http://localhost:8000/ 。需要網路以取得 MapLibre CDN 與 WMTS。

V0.002：基底地圖互斥單選（含空白底圖）；行政界複選及透明度；四大分類可收合；圖層目錄獨立於 map.js；第一課預設等高線底圖。自然地理及交通獨立圖層仍待取得，不顯示虛構圖資。原始地圖服務網址未變。
