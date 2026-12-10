# NLSC official transport snapshots (pending)

All files must be validated nonempty WGS84 GeoJSON FeatureCollections, gzip-compressed. Preserve official geometry, relevant attributes and source metadata; add manifest with original filenames, dates, CRS, classification, counts and checksums. Do not publish placeholders.

- national.geojson.gz — 高速公路 — LineString/MultiLineString — https://data.gov.tw/dataset/73232
- express.geojson.gz — 快速公路 — LineString/MultiLineString — https://data.gov.tw/dataset/73232
- provincial.geojson.gz — 一般省道 — LineString/MultiLineString — https://data.gov.tw/dataset/73232
- hsr.geojson.gz — 高鐵 — LineString/MultiLineString — https://data.gov.tw/dataset/73221
- tra.geojson.gz — 台鐵 — LineString/MultiLineString — https://data.gov.tw/dataset/73220
- mrt.geojson.gz — 捷運 — LineString/MultiLineString — https://data.gov.tw/dataset/73222
- hsr-stations.geojson.gz — 高鐵車站 — Point/MultiPoint — https://data.gov.tw/dataset/73225
- tra-stations.geojson.gz — 台鐵車站 — Point/MultiPoint — https://data.gov.tw/dataset/73226
- mrt-stations.geojson.gz — 捷運車站 — Point/MultiPoint — https://data.gov.tw/dataset/73233

Road categories must be separated after confirming official field definitions. Check operational status for rail and metro, and distinguish any planned lines. Government Open Data License v1.0; record dataset-specific terms. No snapshot files deployed yet.

V0.009.2 prepared snapshots from ROAD_國省道(含快速公路)_1151110.zip: national HU/HW 6024, express 1E 3031, provincial 1U/1W 49284. All source geometries valid, nonempty; transformed from source PRJ to WGS84, rounded to 6 decimals. Includes source classes and route numbers. Upload all three .geojson.gz files and manifest.json from P152_road_snapshots.zip to this directory. National includes associated features and ramps, not exclusively mainline. Classification uses source ROADCLASS1 and observed ROADNUM; no claim of operational status. No binary upload in this commit.
