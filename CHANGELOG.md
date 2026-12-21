# Changelog

All notable changes to **HuniNusa** will be documented in this file.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and adheres to [Semantic Versioning 2.0.0](https://semver.org/).

## [1.0.0] - 2026-12-21

### Added

- Curated catalog of 12 Indonesian architectural properties across BSD City, Bintaro Jaya, Kemang, Bandung Utara, Canggu, and Yogyakarta loaded from `/api/v1/properties.json` (OpenAPI 3.1.0 + Zod + offline fallback).
- URL-synchronized multi-facet filtering (Location, Property Type, SHM/HGB Certificate, Minimum Bedrooms, Price Range, debounced text search) and 4 sort modes.
- Bespoke architectural elevation & blueprint floorplan vector SVG illustrations (zero external broken photos).
- Persistent 3-home Side-by-Side Comparison Matrix automatically flagging optimal metrics per row.
- Deterministic Fixed + Floating KPR annuity amortization engine (`IDR` integer rounding), DSR affordability evaluator, upfront buyer closing-cost estimator (DP + BPHTB 5% + AJB/notary + bank provision), Recharts stacked Principal vs. Interest chart, annual amortization table, and RFC 4180 + OWASP formula-neutralized CSV export.
- Zod-validated local Site Visit booking modal (`#HN-2026-XXXX`) and bookmarked homes persisted via `PropertyWorkspaceRepository` (`localStorage`).
