# HuniNusa — Architectural Property Explorer, Comparison Matrix & KPR Simulator

**HuniNusa** is a production-ready, frontend-only **React 19 + TypeScript Strict** web application for exploring Indonesian architectural homes, comparing up to 3 properties side-by-side, estimating upfront closing costs (DP + BPHTB 5% + AJB/Notary + Bank Provision), and simulating transparent **Fixed + Floating KPR** mortgages — designed end-to-end from Figma Desktop Design System (`1440×900`) to clean modular code.

## Live Links & Design-to-Code Artifacts

- **Live Web App (Vercel):** https://huni-nusa.vercel.app/
- **Figma Interactive Web Prototype:** [HuniNusa Web Prototype (1440×900)](https://www.figma.com/proto/JrsghIXI48LI3G4W5t9bCN/HuniNusa-Web-Property-KPR?node-id=3-8&starting-point-node-id=3-8&scaling=scale-down-width&content-scaling=fixed)
- **Figma Web Design File & System (72 Variables, 7 Component Sets):** [HuniNusa Figma File](https://www.figma.com/design/JrsghIXI48LI3G4W5t9bCN/HuniNusa-Web-Property-KPR?node-id=1-2)

## Key Capabilities

1. **Architectural Catalog & URL-Synced Multi-Facet Filter**
   - 12 curated Indonesian homes across BSD City, Bintaro Jaya, Kemang, Bandung Utara, Canggu, and Yogyakarta loaded from `/api/v1/properties.json` (OpenAPI 3.1.0 + Zod + offline fallback).
   - Bespoke architectural elevation & blueprint floorplan vector SVGs (zero broken third-party photos).
   - Multi-facet filtering (Location, Property Type, SHM/HGB Certificate, Minimum Bedrooms, Search, Sort) bidirectionally synced to `URLSearchParams`.
2. **3-Property Side-by-Side Comparison Matrix**
   - Pin up to 3 homes in a persistent dark Compare Tray (`localStorage`) and compare across Price, Price/m², Land Area, Building Area, Certificate, Electricity, and Estimated KPR with automatic best-value highlights.
3. **Transparent Fixed + Floating KPR Mortgage Simulator**
   - Pure deterministic annuity amortization engine (`src/domain/property/kprEngine.ts`) computing Fixed vs. Floating monthly installments, integer `IDR` rounding, Debt Service Ratio (DSR) affordability badges (_Aman ≤ 30%_, _Waspada 31–40%_, _Tinggi > 40%_), upfront Cash-to-Close breakdown, Recharts stacked Principal vs. Interest bar chart, expandable annual amortization table, and **RFC 4180 + OWASP formula-neutralized CSV export**.
4. **Site Visit Booking & Saved Homes**
   - Zod-validated local site-visit scheduling modal (`#HN-2026-XXXX`) persisted alongside saved properties via `PropertyWorkspaceRepository` (SOLID DIP).

## Architecture & International Standards

- **Layered Clean Architecture (SOLID):** `domain/`, `infrastructure/`, `application/`, `presentation/`.
- **API Contract:** [docs/openapi/property-catalog.openapi.yaml](./docs/openapi/property-catalog.openapi.yaml) + RFC 9457 `ProblemDetails`.
- **Security (OWASP):** Zero `dangerouslySetInnerHTML`/`innerHTML`/`eval`, OWASP CSV formula injection neutralization, strict CSP in `index.html`, OWASP headers in `vercel.json`.

## Local Development & Verification

```bash
npm install
npm run dev          # Live Preview at http://localhost:5173
npm run typecheck    # TypeScript Strict (noUncheckedIndexedAccess + exactOptionalPropertyTypes)
npm run lint         # ESLint 9 + typescript-eslint + jsx-a11y (--max-warnings=0)
npm run format:check # Prettier check
npm test             # Vitest + React Testing Library suite
npm run build        # Production bundle verification
```
