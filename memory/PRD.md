# PRD — RoRa's School Intelligence Package

## Original Problem Statement
Build a web application to analyze the private school landscape in Chennai, India. Map top 300 private schools, display on interactive OpenStreetMap, allow filtering, provide admin CRUD, financial feasibility analysis, demographic overlays, property price integration, school rankings, recommendation engine, analytics dashboard, and mobile-responsive design.

## Architecture
- **Frontend**: React + TailwindCSS + react-leaflet (CartoDB tiles) + leaflet.heat + recharts
- **Backend**: FastAPI (Python) with modular routers
- **Database**: MongoDB
- **Map**: CartoDB Positron tiles via react-leaflet
- **Geocoding**: Nominatim (OpenStreetMap) for location search
- **Charts**: recharts (BarChart, PieChart)

## Code Structure
```
backend/
  server.py              (slim app entry with router includes)
  database.py            (MongoDB connection)
  models.py              (Pydantic schemas)
  routers/
    schools.py           (CRUD + bulk upload + download)
    demographics.py      (census-based demographic data)
    property_prices.py   (curated property price data)
    analytics.py         (recommendations, rankings, charts)
  property_prices.json   (66 Chennai areas)
  census_demographics.json (62 areas)
  school_data.py         (seed data for 300 schools)
frontend/src/
  App.js                 (main shell)
  App.css                (all styles)
  components/
    MapView.jsx          (map + heatmap layers + LocationSearch + FlyToHandler)
    FilterSidebar.jsx    (filters + demographics overlay controls)
    LocationSearch.jsx   (Nominatim geocoding search on map)
    AnalyticsPanel.jsx   (recharts dashboard - 3 tabs)
    RecommendationPanel.jsx (site recommendation engine)
    RankingsPanel.jsx    (school rankings with score breakdown)
    RadiusPanel.jsx      (pin analysis + property prices)
    FinancialFeasibility.jsx (financial model)
    AdminPanel.jsx       (CRUD + bulk upload)
    StatsBar.jsx         (dynamic viewport stats)
    TableView.jsx        (tabular school view)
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
- [x] Coordinate input for pin drop (fixed: position:fixed)
- [x] Share map view via URL
- [x] Mobile-responsive layout
- [x] Financial feasibility calculator
- [x] 14-metric demographic overlay (Census 2011 + 2026 projections)
- [x] Demographic heatmap visualization (Bubbles + Heatmap modes)
- [x] Location search bar (Nominatim geocoding)
- [x] Property price data integration (66 Chennai areas)
- [x] Backend refactored into modular routers
- [x] Dark-themed header with "RoRa's School Intelligence" branding
- [x] **School Recommendation Engine** (6-factor weighted scoring, 62 areas analyzed)
- [x] **School Rankings** (7-factor composite score, 300 schools ranked, board filter)
- [x] **Analytics Dashboard** (3 tabs: Overview, Fee Analysis, Area Insights with recharts)

## API Endpoints
- GET /api/schools (with filters)
- GET /api/schools/stats, /meta, /download
- POST /api/schools (create), PUT (update), DELETE
- POST /api/schools/upload (bulk)
- GET /api/sites
- GET /api/demographics (62 areas, 14 metrics)
- GET /api/property-prices (66 areas)
- GET /api/analytics/recommendations (62 areas scored)
- GET /api/analytics/rankings (300 schools ranked)
- GET /api/analytics/charts (8 chart datasets)

## Scoring Algorithms
**Recommendation Engine (6 factors):**
- Under-served Area: 25% (school-age pop vs school density)
- Income Level: 20% (household income normalized)
- Low Competition: 15% (inverse of school count)
- Growth Trend: 15% (residential appreciation)
- Premium School Gap: 15% (gap in premium schools)
- Affordable Setup: 10% (inverse land cost)

**School Rankings (7 factors):**
- Fee Level: 20% | Board Prestige: 20% | Student Strength: 15%
- Fee Tier: 15% | Zone: 10% | Management: 10% | Notable: 10%

## Data
- **Schools**: 300 private schools (CBSE, IB, IGCSE, ICSE)
- **Demographics**: 62 areas, Census 2011 projected to 2026
- **Property Prices**: 66 areas, curated 2026 estimates (STATIC)
- **Sites**: 7 new school opportunity locations

## Backlog / Future Tasks
- [ ] Compare two schools side-by-side
- [ ] Export analysis reports as PDF
- [ ] User authentication for admin
- [ ] Trend charts (fee growth over years)
