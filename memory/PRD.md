# PRD — RoRa's School Intelligence Package

## Original Problem Statement
Build a web application to analyze the private school landscape in Chennai, India. Map top 300 private schools, display on interactive map, allow filtering, provide admin CRUD, financial feasibility analysis, demographic overlays, property price integration, school rankings, recommendation engine, analytics dashboard, school comparison, PDF report builder, and mobile-responsive design.

## Architecture
- **Frontend**: React + TailwindCSS + react-leaflet + leaflet.heat + recharts
- **Backend**: FastAPI (Python) with modular routers
- **Database**: MongoDB
- **Maps**: 5 tile providers (CartoDB Light/Dark, OSM, Esri Satellite, OpenTopoMap)
- **Geocoding**: Nominatim (OpenStreetMap)
- **Charts**: recharts (BarChart, PieChart, Treemap, ScatterChart, AreaChart, LineChart, RadialBarChart)
- **PDF Generation**: reportlab
- **State Management**: React Context API (AppContext)

## Code Structure
```
backend/
  server.py, database.py, models.py
  routers/ (schools.py, demographics.py, property_prices.py, analytics.py, reports.py)
  property_prices.json, census_demographics.json, school_data.py
frontend/src/
  App.js, App.css
  context/
    AppContext.jsx (centralized state management)
    index.js
  components/
    MapView.jsx (BaseMapControl, DemographicBubbleLayers, DemographicHeatmapLayers, FlyToHandler)
    FilterSidebar.jsx (multi-select demographic checkboxes, group select)
    LocationSearch.jsx
    AnalyticsPanel.jsx (4 tabs: Overview, Fee Analysis, Area Insights, Advanced)
    RecommendationPanel.jsx
    RankingsPanel.jsx
    RadiusPanel.jsx (with Custom PDF Report Builder)
    FinancialFeasibility.jsx
    ComparisonPanel.jsx
    AdminPanel.jsx, StatsBar.jsx, TableView.jsx, SchoolDetailPanel.jsx
```

## Completed Features (as of Dec 2025)
- [x] 300 schools mapped with accurate GPS coordinates
- [x] Interactive map with 5 switchable base maps (Light, Dark, Street, Satellite, Topo)
- [x] Filter by board type, fee tier, zone, search
- [x] Admin panel with full CRUD + Bulk upload + Excel download
- [x] Dynamic viewport-based statistics
- [x] Drop pin + radius analysis + coordinate input
- [x] Share map view via URL + Mobile-responsive layout
- [x] Financial feasibility calculator
- [x] 14-metric demographic overlay with multi-select (checkboxes, group select all/deselect)
- [x] Demographic visualization: Bubbles + Heatmap modes (multi-metric overlay)
- [x] Location search bar (Nominatim geocoding)
- [x] Property price data integration (66 Chennai areas, curated STATIC data)
- [x] Backend refactored into modular routers
- [x] School Recommendation Engine (6-factor weighted scoring, 62 areas)
- [x] School Rankings (7-factor composite score, 300 schools, board filter)
- [x] School Comparison Panel (compare up to 3 schools, radar chart, bar chart, data table)
- [x] Analytics Dashboard - 4 tabs:
  - Overview: Board Pie, Zone Bar, Tier RadialBar
  - Fee Analysis: Area chart, Board Bar, Zone Line chart
  - Area Insights: Treemap, Top Areas Bar
  - Advanced: Scatter plot (Fee vs Density), Key Statistics cards, Board comparison multi-bar
- [x] **Custom PDF Report Builder** - Select which sections to include:
  - Executive Summary
  - Key Metrics
  - Competition Analysis
  - Property Market Data
  - Demographic Profile
  - Schools List
- [x] **Frontend State Refactoring** - React Context API (AppContext.jsx) for centralized state management
- [x] Dark-themed header with "RoRa's School Intelligence" branding

## API Endpoints
- GET /api/schools (with filters), /stats, /meta, /download
- POST /api/schools, PUT /api/schools/{id}, DELETE /api/schools/{id}
- POST /api/schools/upload (bulk)
- GET /api/sites, /api/demographics, /api/property-prices
- GET /api/analytics/recommendations, /rankings, /charts
- POST /api/reports/generate (with sections parameter)

## Static Data (MOCKED)
- **Property Prices**: `backend/property_prices.json` - Curated market research for 66 Chennai areas (not live API)

## Testing Status
- **Backend**: 100% (20/20 tests passed)
- **Frontend**: 100% (all features verified)
- **Last Test Report**: `/app/test_reports/iteration_12.json`

## Backlog / Future Tasks
- [ ] User authentication for admin
- [ ] Trend charts (fee growth over years)
- [ ] Export comparison as PDF
- [ ] School data editing history/audit log
- [ ] Real-time property price API integration
