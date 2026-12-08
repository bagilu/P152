// Bottom-to-top order. Only verified service identifiers inherited from V0.001.
const layerCatalog=[
{id:'EMAP6_OPENDATA',group:'base',names:['通用電子地圖','General map','一般地図'],max:15},
{id:'EMAP5_OPENDATA',group:'base',names:['等高線套疊地圖','Map with contours','等高線付き地図'],max:15},
{id:'B25000',group:'base',names:['經建版地形圖','Topographic map 1:25,000','地形図 1:25,000'],max:16},
{id:'PHOTO2',group:'base',names:['正射影像','Orthophoto','正射画像'],max:19},
{id:'elevation',group:'physical',names:['高程色階','Elevation colors','標高段彩'],kind:'color-relief',opacity:0.8},
{id:'hillshade',group:'physical',names:['地形陰影','Hillshade','陰影起伏'],kind:'hillshade',opacity:0.5},
{id:'basin',group:'physical',names:['河川流域範圍','River basins','河川流域'],kind:'hydro',opacity:0.24},
{id:'river',group:'physical',names:['河道範圍','River channel areas','河道範囲'],kind:'hydro',opacity:0.9},
{id:'tributary',group:'physical',names:['河川支流','Tributary lines','支流'],kind:'hydro',opacity:0.9},
{id:'CITY',group:'admin',names:['縣市界','County boundaries','県市境界'],max:17},
{id:'TOWN',group:'admin',names:['鄉鎮市區界','Township boundaries','郷鎮市区境界'],max:17}
];
const layerGroups=[
{id:'base',names:['基底地圖','Basemap','ベースマップ'],help:['同時只能選擇一種','Select one only','一つだけ選択'],open:true},
{id:'physical',names:['自然地理','Physical geography','自然地理'],help:['依高程資料運算；可與其他圖層疊加','Computed from elevation data; can be overlaid','標高データから計算・重ね合わせ可能'],open:true},
{id:'admin',names:['行政區域','Administrative areas','行政区域'],help:['可以同時勾選','Multiple selections allowed','複数選択可'],open:true},
{id:'transport',names:['交通路網','Transportation','交通網'],help:['獨立圖層尚未加入','Independent layers pending','独立レイヤーは準備中'],open:false}
];
const lessonPresets={'1':{base:'EMAP5_OPENDATA',overlays:['CITY']}};
const defaultPreset={base:'EMAP6_OPENDATA',overlays:['CITY']};

const elevationStops=[[0,'#b6dba7'],[50,'#dce9b2'],[100,'#f0e6ae'],[200,'#e9c88c'],[500,'#d5a36d'],[1000,'#aa7954'],[2000,'#856c65'],[3000,'#c7b8ad'],[4000,'#f5f5ef']];
const demSource={type:'raster-dem',tiles:['https://osmhacktw.github.io/terrain-rgb/tiles/{z}/{x}/{y}.png'],tileSize:256,minzoom:6,maxzoom:12,bounds:[118.1036,20.72799,122.9312,26.60305],encoding:'mapbox',attribution:'DEM: MOI 20m / <a href="https://github.com/OsmHackTW/terrain-rgb">OsmHackTW Terrain-RGB</a>'};
