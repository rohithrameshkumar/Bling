# PRD — RoRa's School Intelligence Package

## Original Problem Statement
Build a web application to analyze the private school landscape in Chennai, India. Map top 300 private schools, display on interactive OpenStreetMap, allow filtering, provide admin CRUD, financial feasibility analysis, demographic overlays, property price integration, and mobile-responsive design.

## Architecture
- **Frontend**: React + TailwindCSS + react-leaflet (CartoDB tiles) + leaflet.heat
- **Backend**: FastAPI (Python) with modular routers
- **Database**: MongoDB
- **Map**: CartoDB Positron tiles via react-leaflet
- **Geocoding**: Nominatim (OpenStreetMap) for location search

## Code Structure
```
backend/
  server.py         (slim app entry with router includes)
  database.py       (MongoDB connection)
  models.py         (Pydantic schemas)
  routers/
    schools.py      (CRUD + bulk upload + download)
    demographics.py (census-based demographic data)
    property_prices.py (curated property price data)
  property_prices.json (66 Chennai areas)
  census_demographics.json (62 areas)
  school_data.py    (seed data for 300 schools)
frontend/src/
  App.js            (main shell)
  App.css           (all styles)
  components/
    MapView.jsx     (map + heatmap layers + LocationSearch)
    FilterSidebar.jsx (filters + demographics overlay controls)
    LocationSearch.jsx (Nominatim geocoding search on map)
    RadiusPanel.jsx   (pin analysis + property prices)
    FinancialFeasibility.jsx (financial model)
    AdminPanel.jsx    (CRUD + bulk upload)
    StatsBar.jsx      (dynamic viewport stats)
    TableView.jsx     (tabular school view)
    SchoolDetailPanel.jsx (detail view)
```

## Completed Features
- [x] 300 schools mapped with accurate GPS coordinates
- [x] Interactive map with CartoDB tiles
- [x] Filter by board type, fee tier, zone, search
- [x] Admin panel with full CRUD
- [x] Bulk data upload (Excel)
- [x] Excel download of filtered data
- [x] Dynamic viewport-based statistics
- [x] Drop pin + radius analysis
- [x] Coordinate input for pin drop
- [x] Share map view via URL
- [x] Mobile-responsive layout
- [x] Financial feasibility calculator
- [x] 14-metric demographic overlay (Census 2011 + 2026 projections)
- [x] Demographic heatmap visualization (Bubbles + Heatmap modes)
- [x] Location search bar (Nominatim geocoding)
- [x] Property price data integration (66 Chennai areas)
- [x] Backend refactored into modular routers
- [x] Dark-themed header with "RoRa's School Intelligence" branding
- [x] Title changed to "RoRa's School Intelligence Package"

## API Endpoints
- GET /api/schools (with filters: board, fee_tier, zone, search)
- GET /api/schools/stats
- GET /api/schools/meta
- GET /api/schools/download (Excel)
- POST /api/schools (create)
- PUT /api/schools/{id} (update)
- DELETE /api/schools/{id} (delete)
- POST /api/schools/upload (bulk Excel upload)
- GET /api/sites (potential new school sites)
- GET /api/demographics (62 areas, 14 metrics)
- GET /api/property-prices (66 Chennai areas)

## Data
- **Schools**: 300 private schools in Chennai (CBSE, IB, IGCSE, ICSE)
- **Demographics**: 62 areas, Census 2011 data projected to 2026
- **Property Prices**: 66 areas, curated 2026 market estimates (STATIC, not live API)
- **Potential Sites**: 7 new school opportunity locations

## Backlog / Future Tasks
- [ ] Compare two schools side-by-side
- [ ] School ranking system
- [ ] Additional data visualizations (charts, trends)
- [ ] Export analysis reports as PDF
- [ ] User authentication for admin features
