# V0.009 release candidate — not V0.1 approved

Repository inventory verified: hydro and transport directories contain README only; no reviewed boundaries; teacher registry empty. Homepage analytics snippet present; central registration unverified. Hero JPG is 745 bytes (low-resolution preview). No browser or external tile service test completed in this session.

## Release gates
- [ ] Upload the three validated hydro gzip snapshots and manifest to data/hydro/; test each separately on desktop and mobile.
- [ ] Obtain and validate official transport datasets, classify roads, deploy snapshots.
- [ ] Verify all external tile URL formats, DEM decoding, slope and CS rendering, service licenses.
- [ ] Verify lesson steps, rapid navigation, reset, quiz, language switching and sidebar on desktop/mobile.
- [ ] Review lesson and label anchors with a real teacher; publish credits only with consent.
- [ ] Obtain reviewed boundary polygons or explicitly exclude them from the first release.
- [ ] Replace low-resolution hero with approved image.
- [ ] Verify P101 registration using read-only SQL and actual homepage events.
- [ ] Complete SDS v4.0 source-based audit and accessibility checks.

V0.009 fixes asynchronous layer-state reconciliation when lesson steps change, hiding stale label popups, hiding credits when minimizing lesson, and fallback when localStorage unavailable. These are code changes, not browser test passes.

V0.009.1 update: approved hero prepared as 1672×941 JPG; upload to assets/hero-atlas.jpg still required. Other gates unchanged.
