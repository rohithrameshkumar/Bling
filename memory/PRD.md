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
- ALL 300 coordinates are UNIQUE and distributed across actual neighborhoods

### Dynamic Viewport Stats (2026-03-06)
- Stats bar, board breakdown, school count ALL update dynamically as user pans/zooms map
- Shows "In View / total" counts (e.g., "288 In View / 300 total")
- Computed client-side from schools within current map bounds

### Filters (Left Sidebar)
- Board Type: CBSE, IB, IGCSE, ICSE, CBSE+IB, CBSE+IGCSE
- Fee Tier: Ultra Premium, Premium, Upper Mid, Mid-Range, Budget (Govt)
- City Zone: Central, North, South (OMR), South (SW), West, East (Coastal)
- Text search by school name, area, management
- Reset all filters button

### Demographic Overlay (2026-03-06)
- Toggle button in header: "Demographics"
- Dropdown to select metric: Population Density, Household Income, Education Index
- 33 Chennai areas displayed as colored circles on map
- Color gradient from low to high values per metric
- Popup with area name, zone, metric value, and residential growth

### Drop-a-Pin with Coordinate Input (2026-03-06)
- "Drop Pin" button activates crosshair click mode
- NEW: Globe icon button opens coordinate input dropdown
- Enter lat/lng manually and click "Go" to drop pin at exact coordinates
- Both methods show radius analysis panel with competition breakdown

### Admin Panel (2026-03-06)
- Full CRUD: Add, Edit, Delete schools
- Form with all fields: name, area, address, board, zone, lat/lng, fees, etc.
- Edit button on school detail panel and in table view rows
- Delete with confirmation dialog

### Bulk Upload (2026-03-06)
- Upload .xlsx file to add schools in bulk
- Intelligent column mapping (School Name, Area, Board, etc.)
- Shows inserted count, total rows, and any errors

### Fee Trend Chart (2026-03-06)
- Collapsible section in school detail panel
- Bar chart showing estimated fees from 2020 to 2026
- Based on ~8% annual fee escalation from current fee

### Share Link (2026-03-06)
- Share button copies URL with current filter state to clipboard
- Shows "Copied!" feedback

### School Density Heatmap
- Toggle button in header
- leaflet.heat gradient: Blue (low) → Orange (medium) → Red (high)

### Radius Competitor Analysis
- Drop a pin or enter coordinates
- Radius slider (1–15 km), competition breakdown, school list by distance

### Revenue Projection Calculator
- In site detail panel (expandable)
- 4 sliders, 5-year projection table with Revenue, Cost, EBITDA

### School Detail Panel (slide-in)
- School name, board, zone, address, fee, tier badge
- Student strength, management, highlights, Google Maps link
- Edit button, Fee Trend chart toggle

### New School Site Analysis (7 sites)
- Red star markers with opportunity scores

### Table View
- Sortable columns, pagination, edit buttons per row

### Excel Download
- Backend endpoint with all filters applied

## API Endpoints
- `GET /api/schools` — filtered school list
- `GET /api/schools/stats` — stats & counts
- `GET /api/schools/download` — Excel export
- `GET /api/schools/meta` — distinct boards/zones/tiers
- `GET /api/sites` — 7 potential new school sites
- `POST /api/schools` — create a school (Admin)
- `PUT /api/schools/{id}` — update a school (Admin)
- `DELETE /api/schools/{id}` — delete a school (Admin)
- `POST /api/schools/upload` — bulk upload Excel (Admin)
- `GET /api/demographics` — 33 Chennai area demographics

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
- [x] Fix duplicate/incorrect school coordinates
- [x] Dynamic viewport stats
- [x] Coordinate input for pin drop
- [x] Admin panel (add/edit/delete)
- [x] Bulk upload
- [x] Demographic overlay
- [x] Fee trend chart
- [x] Share link

### P2
- [ ] Compare two schools side-by-side
- [ ] School ranking system
