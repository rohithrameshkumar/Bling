# PRD — RoRa's School Intelligence Package

## Original Problem Statement
Build a web application to analyze the private school landscape in Chennai, India. Map top 300 private schools, display on interactive map, allow filtering, provide admin CRUD, financial feasibility analysis, demographic overlays, property price integration, school rankings, recommendation engine, analytics dashboard, and mobile-responsive design.

## Architecture
- **Frontend**: React + TailwindCSS + react-leaflet + leaflet.heat + recharts
- **Backend**: FastAPI (Python) with modular routers
- **Database**: MongoDB
- **Maps**: 5 tile providers (CartoDB Light/Dark, OSM, Esri Satellite, OpenTopoMap)
- **Geocoding**: Nominatim (OpenStreetMap)
- **Charts**: recharts (BarChart, PieChart)

## Code Structure
```
backend/
  server.py, database.py, models.py
  routers/ (schools.py, demographics.py, property_prices.py, analytics.py)
  property_prices.json, census_demographics.json, school_data.py
frontend/src/
  App.js, App.css
  components/
    MapView.jsx (BaseMapControl, DemographicBubbleLayers, DemographicHeatmapLayers, FlyToHandler)
    FilterSidebar.jsx (multi-select demographic checkboxes, group select)
    LocationSearch.jsx, AnalyticsPanel.jsx, RecommendationPanel.jsx
    RankingsPanel.jsx, RadiusPanel.jsx, FinancialFeasibility.jsx
    AdminPanel.jsx, StatsBar.jsx, TableView.jsx, SchoolDetailPanel.jsx
```

## Completed Features
- [x] 300 schools mapped with accurate GPS coordinates
- [x] Interactive map with 5 switchable base maps (Light, Dark, Street, Satellite, Topo)
- [x] Filter by board type, fee tier, zone, search
- [x] Admin panel with full CRUD + Bulk upload + Excel download
- [x] Dynamic viewport-based statistics
- [x] Drop pin + radius analysis + coordinate input (fixed: position:fixed)
- [x] Share map view via URL + Mobile-responsive layout
- [x] Financial feasibility calculator
- [x] 14-metric demographic overlay with multi-select (checkboxes, group select all/deselect)
- [x] Demographic visualization: Bubbles + Heatmap modes (multi-metric overlay)
- [x] Location search bar (Nominatim geocoding)
- [x] Property price data integration (66 Chennai areas, curated STATIC data)
- [x] Backend refactored into modular routers
- [x] School Recommendation Engine (6-factor weighted scoring, 62 areas)
- [x] School Rankings (7-factor composite score, 300 schools, board filter)
- [x] Analytics Dashboard (3 tabs: Overview, Fee Analysis, Area Insights)
- [x] Dark-themed header with "RoRa's School Intelligence" branding

## API Endpoints
- GET /api/schools (with filters), /stats, /meta, /download
- POST /api/schools, PUT /api/schools/{id}, DELETE /api/schools/{id}
- POST /api/schools/upload (bulk)
- GET /api/sites, /api/demographics, /api/property-prices
- GET /api/analytics/recommendations, /rankings, /charts

## Backlog / Future Tasks
- [ ] Compare two schools side-by-side
- [ ] Export analysis reports as PDF
- [ ] User authentication for admin
- [ ] Trend charts (fee growth over years)
