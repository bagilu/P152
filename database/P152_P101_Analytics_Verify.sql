-- Read-only verification; run using an authorized P101 administrator.
SELECT project_code,canonical_origin,enabled FROM p101_analytics."TblP101AnalyticsProjects" WHERE project_code='P152';
