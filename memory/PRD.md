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

## Implemented Features (2026-03-05) — UPDATED

### Core Map
- 300 schools plotted on OpenStreetMap (Chennai-focused auto-zoom)
- Color-coded markers: CBSE (orange), IB (purple), IGCSE (blue), ICSE (green), dual-board variants
- Popup on hover/click with school name, area, fee range, board

### Filters (Left Sidebar)
- Board Type: CBSE, IB, IGCSE, ICSE, CBSE+IB, CBSE+IGCSE
- Fee Tier: Ultra Premium, Premium, Upper Mid, Mid-Range, Budget (Govt)
- City Zone: Central, North, South (OMR), South (SW), West, East (Coastal)
- Text search by school name, area, management
- Reset all filters button

### Stats Bar
- Total schools visible, avg annual fee, highest density zone
- Board breakdown counts, new site opportunities count

### School Density Heatmap (NEW)
- Toggle button in header: "Heatmap / Hide Heatmap"
- Uses leaflet.heat library to render density gradient
- Gradient: Blue (low) → Orange (medium) → Red (high)
- Respects current filtered school set

### Drop-a-Pin Radius Competitor Analysis (NEW)
- "Drop a Pin" button in header activates crosshair mode
- Click anywhere on map (including on school/site markers) to drop a blue pin
- Dashed blue radius circle visualises catchment
- Radius Analysis panel slides in from right:
  - Radius slider: 1–15 km (live updates)
  - School count + Premium CBSE count summary cards
  - Board competition breakdown bar chart
  - Schools list sorted by distance with name, board, fee, distance (km)
  - Clickable — opens school detail panel
- "Re-drop Pin" button appears after pin is placed

### Revenue Projection Calculator (NEW)
- Embedded in site detail panel (expandable accordion +/−)
- 4 adjustable sliders: Year 1 Enrollment, Annual Fee (₹L), Enrollment Growth %/yr, Fee Escalation %/yr
- 5-year projection table: Year, Enrollment, Fee, Revenue, Op.Cost, EBITDA
- Colour-coded bar chart showing Revenue vs EBITDA
- Summary cards: 5-year Total Revenue, Avg EBITDA Margin
- Operating costs estimated at 62% of revenue

### School Detail Panel (slide-in)
- School name, board, zone, address
- Fee highlight with tier badge (2026 prices)
- Student strength, management, highlights
- Google Maps link

### New School Site Analysis (7 sites marked as red ★)
- Siruseri–Navallur (Score: 9.5) — highest opportunity
- Sholinganallur–Perumbakkam (Score: 9.2)
- Perungalathur (Score: 8.7)
- Iyyappanthangal–Porur (Score: 8.3)
- Mambakkam–Selaiyur (Score: 8.0)
- Poonamallee–Thiruverkadu (Score: 7.8)
- Madhavaram–Manali (Score: 7.5)

### Table View
- Sortable columns: Name, Area, Board, Zone, Fee, Tier, Students, Management
- Pagination (30/page)
- Click to open detail panel + jump to map

### Excel Download
- Backend endpoint `/api/schools/download`
- All filters applied to download
- Formatted xlsx with column widths

## School Database
- 300 schools: 254 CBSE, 23 ICSE, 10 IB, 6 IGCSE, 4 CBSE+IGCSE, 3 CBSE+IB
- Fees updated to 2026 levels
- Zones: North, Central, South (OMR), South (SW), West, East (Coastal)
- Google Maps links for every school

## API Endpoints
- `GET /api/schools` — filtered school list
- `GET /api/schools/stats` — stats & counts
- `GET /api/schools/download` — Excel export
- `GET /api/sites` — 7 potential new school sites
- `GET /api/schools/meta` — distinct boards/zones/tiers

## P0/P1/P2 Backlog

### P0 (done) ✓
- [x] 300 schools on OpenStreetMap
- [x] Board/fee/zone/search filters
- [x] 7 potential site markers with analysis
- [x] Excel download
- [x] School detail panel
- [x] Stats bar

### P1 (next phase)
- [ ] Heatmap layer showing school density
- [ ] Radius filter (e.g. schools within 5km of a pin)
- [ ] Add user's own site pin + competitor density analysis
- [ ] Fee trend chart (2020-2026)
- [ ] Share/embed map link

### P2
- [ ] Admin: add/edit/delete schools
- [ ] Demographic overlay (population density, income)
- [ ] Compare two schools side-by-side
- [ ] School ranking system
