# PRD — RoRa's School Intelligence Package

## Original Problem Statement
Build a web application to analyze the private school landscape in Chennai, India. Map top 300 private schools, display on interactive map, allow filtering, provide admin CRUD, financial feasibility analysis, demographic overlays, property price integration, school rankings, recommendation engine, analytics dashboard, school comparison, PDF report builder, and mobile-responsive design.

## Architecture
- **Frontend**: React + TailwindCSS + react-leaflet + leaflet.heat + recharts
- **Backend**: FastAPI (Python) with modular routers
- **Database**: MongoDB
- **Maps**: 5 tile providers (CartoDB Light/Dark, OSM, Esri Satellite, OpenTopoMap)
- **Geocoding**: Nominatim (OpenStreetMap)
- **Charts**: recharts (BarChart, PieChart, Treemap, ScatterChart, AreaChart, LineChart, RadialBarChart, RadarChart)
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
    QuickInsights.jsx (NEW - Investment opportunities panel)
    FeeTrendChart.jsx (NEW - Zone-wise fee trends 2021-2028)
    AnalyticsPanel.jsx (4 tabs: Overview, Fee Analysis, Area Insights, Advanced)
    RecommendationPanel.jsx
    RankingsPanel.jsx
    RadiusPanel.jsx (with Custom PDF Report Builder)
    FinancialFeasibility.jsx
    ComparisonPanel.jsx (with Export to PDF)
    AdminPanel.jsx, StatsBar.jsx, TableView.jsx, SchoolDetailPanel.jsx
```

## Completed Features (as of Dec 2025)

### Core Features
- [x] 300 schools mapped with accurate GPS coordinates
- [x] Interactive map with 5 switchable base maps (Light, Dark, Street, Satellite, Topo)
- [x] Filter by board type, fee tier, zone, search
- [x] Admin panel with full CRUD + Bulk upload + Excel download
- [x] Dynamic viewport-based statistics
- [x] Drop pin + radius analysis + coordinate input
- [x] Share map view via URL + Mobile-responsive layout

### Analysis & Insights
- [x] Financial feasibility calculator
- [x] 14-metric demographic overlay with multi-select (checkboxes, group select all/deselect)
- [x] Demographic visualization: Bubbles + Heatmap modes (multi-metric overlay)
- [x] Location search bar (Nominatim geocoding)
- [x] Property price data integration (66 Chennai areas, curated STATIC data)
- [x] School Recommendation Engine (6-factor weighted scoring, 62 areas)
- [x] School Rankings (7-factor composite score, 300 schools, board filter)
- [x] School Comparison Panel (compare up to 3 schools, radar chart, bar chart, data table)

### Analytics Dashboard (4 tabs)
- [x] **Overview**: Board Pie, Zone Bar, Tier RadialBar
- [x] **Fee Analysis**: Area chart, Board Bar, Zone Line chart, **Fee Trends (2021-2028)**
- [x] **Area Insights**: Treemap, Top Areas Bar
- [x] **Advanced**: Scatter plot (Fee vs Density), Key Statistics cards, Board comparison multi-bar

### PDF Reports
- [x] **Custom PDF Report Builder** - Select which sections to include:
  - Executive Summary, Key Metrics, Competition Analysis, Property Market Data, Demographic Profile, Schools List
- [x] **Export Comparison as PDF** - Generate comparison report for 2-3 schools with:
  - Schools Overview table, Score Breakdown Analysis, Summary & Recommendation

### Quick Insights (NEW)
- [x] **Quick Insights Panel** - Investment opportunities at a glance:
  - Top 3 Underserved Areas (clickable, fly-to location)
  - Fastest Growing Zones (with YoY growth rates)
  - Premium School Gap opportunities
  - Key stats: Total Schools, Underserved Count, Avg Growth Rate
- [x] Toggle button in header to show/hide Quick Insights

### Fee Trends (NEW)
- [x] **Fee Trend Chart (2021-2028)** - Stacked area chart showing:
  - Historical fee trends (2021-2026 based on current data)
  - Projected fees (2027-2028) based on zone growth rates
  - 5 zones: Central, North, South (OMR), South (SW), West

### UI/UX
- [x] Dark-themed header with "RoRa's School Intelligence" branding
- [x] Frontend State Refactoring - React Context API (AppContext.jsx)

## API Endpoints

### Schools & Data
- `GET /api/schools` (with filters), `/stats`, `/meta`, `/download`
- `POST /api/schools`, `PUT /api/schools/{id}`, `DELETE /api/schools/{id}`
- `POST /api/schools/upload` (bulk)
- `GET /api/sites`, `/api/demographics`, `/api/property-prices`

### Analytics
- `GET /api/analytics/recommendations` - AI-powered area recommendations
- `GET /api/analytics/rankings` - School rankings with composite scores
- `GET /api/analytics/charts` - Dashboard chart data
- `GET /api/analytics/fee-trends` - Zone-wise fee trends (2021-2028)
- `GET /api/analytics/quick-insights` - Investment opportunity insights

### Reports
- `POST /api/reports/generate` - Site analysis PDF with section selection
- `POST /api/reports/comparison` - School comparison PDF

## Static Data (MOCKED)
- **Property Prices**: `backend/property_prices.json` - Curated market research for 66 Chennai areas (not live API)
- **Fee Projections**: 2027-2028 fees are PROJECTED based on historical growth rates

## Testing Status
- **Backend**: 100% (25/25 tests passed)
- **Frontend**: 100% (16/16 test scenarios passed)
- **Last Test Report**: `/app/test_reports/iteration_13.json`

## Backlog / Future Tasks
- [ ] User authentication for admin
- [ ] Real-time property price API integration
- [ ] School data editing history/audit log
- [ ] Trend charts for student enrollment
- [ ] Social sharing with preview cards
