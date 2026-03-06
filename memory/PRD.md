# PRD — Chennai School Intelligence Dashboard 2026

## Problem Statement
Build an interactive web app to map top 300 schools in Chennai (all boards except Matriculation & State Board). Plot on OpenStreetMap with schoolwise, geographic and demographic filters. Identify 7 potential sites for a premium CBSE school (₹1.5L–₹2L fee bracket) and mark on map. Data downloadable as Excel.

## User Choices
- All boards EXCEPT Matriculation & State Board (IB, IGCSE, ICSE, CBSE)
- Auto-identify potential sites based on low CBSE density + high residential growth
- All filters: schoolwise, geographic, demographic
- Clean professional dashboard (light theme)

## Architecture
- **Frontend**: React 19, react-leaflet v5, Leaflet.js, OpenStreetMap tiles, recharts, lucide-react, Tailwind CSS
- **Backend**: FastAPI, Motor/MongoDB, pandas + openpyxl (Excel export)
- **Database**: MongoDB (school_data seeded on startup)

## Implemented Features

### Core Map
- 300 schools plotted on OpenStreetMap (Chennai-focused auto-zoom)
- Color-coded markers: CBSE (orange), IB (purple), IGCSE (blue), ICSE (green), dual-board variants
- Popup on hover/click with school name, area, fee range, board
- **ALL 300 coordinates are UNIQUE and distributed across actual neighborhoods** (Fixed 2026-03-06)

### Filters (Left Sidebar)
- Board Type: CBSE, IB, IGCSE, ICSE, CBSE+IB, CBSE+IGCSE
- Fee Tier: Ultra Premium, Premium, Upper Mid, Mid-Range, Budget (Govt)
- City Zone: Central, North, South (OMR), South (SW), West, East (Coastal)
- Text search by school name, area, management
- Reset all filters button

### Stats Bar
- Total schools visible, avg annual fee, highest density zone
- Board breakdown counts, new site opportunities count

### School Density Heatmap
- Toggle button in header: "Heatmap / Hide Heatmap"
- Uses leaflet.heat library to render density gradient
- Respects current filtered school set

### Drop-a-Pin Radius Competitor Analysis
- "Drop a Pin" button activates crosshair mode
- Click anywhere to drop a pin with radius circle
- Radius Analysis panel with slider (1–15 km), competition breakdown, school list sorted by distance

### Revenue Projection Calculator
- Embedded in site detail panel (expandable accordion)
- 4 adjustable sliders: Year 1 Enrollment, Annual Fee, Growth %, Fee Escalation %
- 5-year projection table with Revenue, Cost, EBITDA

### School Detail Panel (slide-in)
- School name, board, zone, address, fee highlight, tier badge
- Student strength, management, highlights, Google Maps link

### New School Site Analysis (7 sites marked as red stars)
- Siruseri–Navallur (9.5), Sholinganallur–Perumbakkam (9.2), Perungalathur (8.7), etc.

### Table View
- Sortable columns, pagination (30/page), click to open detail

### Excel Download
- Backend endpoint `/api/schools/download` with all filters applied

## API Endpoints
- `GET /api/schools` — filtered school list
- `GET /api/schools/stats` — stats & counts
- `GET /api/schools/download` — Excel export
- `GET /api/sites` — 7 potential new school sites
- `GET /api/schools/meta` — distinct boards/zones/tiers

## Bug Fixes
- **2026-03-06**: Fixed all 300 school coordinates — eliminated duplicate coordinates (was 131 unique, now 300 unique). Schools correctly distributed across Chennai neighborhoods using area-level geocoding with spiral offsets.

## P0/P1/P2 Backlog

### P0 (done)
- [x] 300 schools on OpenStreetMap
- [x] Board/fee/zone/search filters
- [x] 7 potential site markers with analysis
- [x] Excel download
- [x] School detail panel
- [x] Stats bar
- [x] Heatmap layer
- [x] Radius analysis with drop-a-pin
- [x] Revenue projection calculator
- [x] **Fix duplicate/incorrect school coordinates**

### P1
- [ ] Fee trend chart (2020-2026)
- [ ] Share/embed map link

### P2
- [ ] Admin: add/edit/delete schools
- [ ] Demographic overlay (population density, income)
- [ ] Compare two schools side-by-side
- [ ] School ranking system
