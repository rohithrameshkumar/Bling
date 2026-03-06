# PRD — Chennai School Intelligence Dashboard 2026

## Problem Statement
Build an interactive web app to map top 300 schools in Chennai (all boards except Matriculation & State Board). Plot on OpenStreetMap with schoolwise, geographic and demographic filters. Identify 7 potential sites for a premium CBSE school and mark on map.

## Architecture
- **Frontend**: React 19, react-leaflet v5, Leaflet.js, OpenStreetMap tiles, Tailwind CSS
- **Backend**: FastAPI, Motor/MongoDB, pandas + openpyxl
- **Database**: MongoDB (300 schools + 7 sites + 41 demographics)

## Implemented Features

### Core Map & Filters
- 300 schools on OpenStreetMap with color-coded markers (CBSE/IB/IGCSE/ICSE)
- Filter by Board, Fee Tier, Zone, Search. 7 potential site markers (red stars)
- Dynamic viewport stats — all counts update as user pans/zooms
- Excel download with filters applied

### Demographics Overlay (12 Metrics — 2026-03-06)
- 41 Chennai areas in sidebar with toggle ON/OFF switch
- **12 selectable radio metrics**:
  1. Population Density, 2. Household Income, 3. Education Index
  4. School-Age Pop. %, 5. Literacy Rate, 6. Ward Population
  7. Sex Ratio, 8. Residential Growth, 9. IT Corridor
  10. Schools in Area (competition density), 11. Avg Fee in Area, 12. Under-served Score
- 5 server-computed metrics derived from school data (schools_in_area, avg_fee_in_area, underserved_score, residential_growth_score, it_corridor_score)
- Interactive colored circles with popups

### Financial Feasibility Module (11-Year Model)
- Replaces RevenueCalculator. 4 tabs: Inputs, P&L, Cash Flows, Metrics
- Editable: school setup, fees, costs, personnel, enrollment
- Outputs: 11-year Revenue/Cost/EBITDA, IRR, NPV, Payback, viability
- Available on site detail panels + dropped pin radius panels

### Admin Panel & Bulk Upload
- Full CRUD: Add, Edit, Delete schools
- Bulk .xlsx upload with column mapping

### Mobile Responsive Layout
- Collapsible sidebar, responsive header, bottom sheet panels
- Breakpoints: 1024px/768px/480px

### Other Features
- Coordinate input for pin drop, Share link, Fee Trend Chart (2020-2026)
- Heatmap layer, Radius analysis (1-15km)

## API Endpoints
- GET /api/schools, /api/schools/stats, /api/schools/download, /api/schools/meta
- GET /api/sites, GET /api/demographics (41 areas, 12 metrics)
- POST /api/schools, PUT /api/schools/{id}, DELETE /api/schools/{id}
- POST /api/schools/upload

## Backlog
- [ ] Compare two schools side-by-side
- [ ] School ranking system
