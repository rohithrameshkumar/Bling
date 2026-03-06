# PRD — Chennai School Intelligence Dashboard 2026

## Problem Statement
Build an interactive web app to map top 300 schools in Chennai (all boards except Matriculation & State Board). Plot on OpenStreetMap with schoolwise, geographic and demographic filters. Identify 7 potential sites for a premium CBSE school and mark on map. Data downloadable as Excel.

## Architecture
- **Frontend**: React 19, react-leaflet v5, Leaflet.js, OpenStreetMap tiles, Tailwind CSS
- **Backend**: FastAPI, Motor/MongoDB, pandas + openpyxl
- **Database**: MongoDB (300 schools + 7 sites + 41 demographics seeded on startup)

## Implemented Features

### Core Map & Filters
- 300 schools on OpenStreetMap with color-coded markers (CBSE/IB/IGCSE/ICSE)
- Filter by Board, Fee Tier, Zone, Search text. 7 potential site markers (red stars)
- Dynamic viewport stats — all counts update as user pans/zooms
- Excel download with current filters applied

### Financial Feasibility Module (2026-03-06)
- Replaces old RevenueCalculator with comprehensive 11-year financial model
- **4 tabs**: Inputs, P&L Projections, Cash Flows, Key Metrics
- **Inputs**: School Setup (area, phases, classrooms), Fee Structure (tuition, admission, transport, uniform), Cost Structure (rent, interiors, HVAC), Personnel (teacher ratios, salaries), Operating (marketing, enrollment growth)
- **P&L**: 11-year table: Tuition/Admission/Transport/Uniform/Other Revenue, Rent/GST/Personnel/Marketing/Operating Costs, EBITDA & margin
- **Cash Flows**: Year 0 capex, phase 2 expansion, operating flows, cumulative CF
- **Metrics**: NPV, IRR, Payback Period, Discounted Payback, EBITDA bar chart, viability assessment
- Available on: Site detail panels (7 sites) + Dropped pin radius panels

### Demographic Overlay (2026-03-06)
- 41 Chennai areas with enriched research-backed data (Census 2011 + Master Plan 2026)
- 6 selectable metrics: Population Density, Household Income, Education Index, School-Age Population %, Literacy Rate, Ward Population
- IT Corridor tagging, sex ratio, residential growth indicators
- Interactive colored circles with popups showing area details

### Mobile Responsive Layout (2026-03-06)
- Collapsible filter sidebar (slides over map on mobile, blue toggle button)
- Responsive header wraps on small screens, icon-only buttons on <480px
- Bottom sheet for detail/admin panels on mobile
- Touch-friendly markers and scrollable stats bar
- Breakpoints: 1024px (tablet), 768px (mobile), 480px (small phone)

### Admin Panel & Bulk Upload
- Full CRUD: Add, Edit, Delete schools
- Bulk upload via .xlsx with intelligent column mapping
- Edit buttons in school detail panel + table view

### Other Features
- Coordinate input for pin drop (lat/lng fields)
- Share link with filter state
- Fee Trend Chart (2020-2026) in school detail
- Heatmap layer, Radius analysis (1-15km)

## API Endpoints
- `GET /api/schools` — filtered list
- `GET /api/schools/stats` — stats
- `GET /api/schools/download` — Excel
- `GET /api/schools/meta` — metadata
- `GET /api/sites` — 7 potential sites
- `POST /api/schools` — create
- `PUT /api/schools/{id}` — update
- `DELETE /api/schools/{id}` — delete
- `POST /api/schools/upload` — bulk upload
- `GET /api/demographics` — 41 area demographics

## P0/P1/P2 Backlog

### P0 (all done)
- [x] Map with 300 schools, filters, sites, heatmap, radius analysis
- [x] Fix duplicate coordinates
- [x] Dynamic viewport stats
- [x] Admin CRUD + bulk upload
- [x] Financial Feasibility Module (11-year P&L/CF/IRR/NPV)
- [x] Enriched demographics overlay (41 areas, 6 metrics)
- [x] Mobile responsive layout
- [x] Share link, Fee trend chart, Coordinate input

### P2
- [ ] Compare two schools side-by-side
- [ ] School ranking system
