# PRD — Chennai School Intelligence Dashboard 2026

## Problem Statement
Build an interactive web app to map top 300 schools in Chennai (all boards except Matriculation & State Board). Plot on OpenStreetMap with schoolwise, geographic and demographic filters. Identify 7 potential sites for a premium CBSE school.

## Architecture
- **Frontend**: React 19, react-leaflet v5, Leaflet.js, OpenStreetMap tiles, Tailwind CSS
- **Backend**: FastAPI, Motor/MongoDB, pandas + openpyxl
- **Database**: MongoDB (300 schools + 7 sites) + Census JSON (62 areas)

## Implemented Features

### Core Map & Filters
- 300 schools on OpenStreetMap with color-coded markers (CBSE/IB/IGCSE/ICSE)
- Filter by Board, Fee Tier, Zone, Search. 7 potential site markers
- Dynamic viewport stats — all counts update as user pans/zooms
- Excel download with filters applied

### Census-Based Demographics (62 Areas, 14 Metrics — 2026-03-06)
- **Data Source**: Census India 2011 (155 wards from data.opencity.in) processed into 62 neighborhood areas
- **2026 Projections**: Zone-specific growth rates (Central 1.08x, OMR 1.65x, etc.)
- **Sidebar toggle + grouped radio metrics in 4 categories**:
  - Census Data: Population Density, Census 2011 Pop., Projected 2026 Pop., Ward Population
  - Socio-Economic: Household Income, Education Index, School-Age Pop. %, Literacy Rate, Sex Ratio
  - Market Analysis: Residential Growth, IT Corridor
  - School Metrics: Schools in Area, Avg Fee in Area, Under-served Score
- 5 metrics derived at runtime from school data (schools_in_area, avg_fee, underserved_score)
- Attribution: "Census India 2011 + Chennai Master Plan 2026 projections"

### Financial Feasibility Module (11-Year Model)
- 4 tabs: Inputs, P&L, Cash Flows, Metrics
- IRR, NPV, Payback, EBITDA progression
- Available on site detail panels + dropped pin radius panels

### Admin Panel & Bulk Upload
- Full CRUD: Add, Edit, Delete schools
- Bulk .xlsx upload with column mapping

### Mobile Responsive Layout
- Collapsible sidebar, responsive header, bottom sheet panels

### Other Features
- Coordinate input for pin drop, Share link, Fee Trend Chart
- Heatmap layer, Radius analysis (1-15km)

## API Endpoints
- GET /api/schools, /api/schools/stats, /api/schools/download, /api/schools/meta
- GET /api/sites, GET /api/demographics (62 areas, 14 metrics from Census data)
- POST/PUT/DELETE /api/schools, POST /api/schools/upload

## Backlog
- [ ] Compare two schools side-by-side
- [ ] School ranking system
