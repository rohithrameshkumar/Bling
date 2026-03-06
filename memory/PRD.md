# PRD — RoRa's School Intelligence Package

## Original Problem Statement
Build a web application to analyze the private school landscape in Chennai, India. Map top 300 private schools, display on interactive map, allow filtering, provide admin CRUD, financial feasibility analysis, demographic overlays, property price integration, school rankings, recommendation engine, analytics dashboard, school comparison, PDF report builder, and mobile-responsive design.

## Architecture
- **Frontend**: React + TailwindCSS + react-leaflet + leaflet.heat + recharts
- **Backend**: FastAPI (Python) with modular routers
- **Database**: MongoDB
- **Maps**: 5 tile providers (CartoDB Light/Dark, OSM, Esri Satellite, OpenTopoMap)
- **Geocoding**: Nominatim (OpenStreetMap)
- **Charts**: recharts (BarChart, PieChart, AreaChart, LineChart)
- **PDF Generation**: reportlab
- **State Management**: React Context API (AppContext)

## UI Layout (Dec 2025 Rework)
```
┌─────────────────────────────────────────────────────────────────────┐
│  HEADER: Logo | Map/Table Toggle | Report | Insights | Admin | ... │
├─────────────────────────────────────────────────────────────────────┤
│  ANALYSIS TABS: [Analytics] [Recommend] [Rankings] [Compare]        │
├─────────────────────────────────────────────────────────────────────┤
│  STATS BAR: 275 in view | ₹89K avg fee | Central | Board chips | 7 Sites │
├────────────┬────────────────────────────────────────────────────────┤
│  SIDEBAR   │                    MAP / TABLE VIEW                    │
│  - Map     │                                                        │
│    Display │                  Quick Insights Card                   │
│  - Search  │                                                        │
│  - Filters │                                                        │
│  - Demo    │                                                        │
└────────────┴────────────────────────────────────────────────────────┘
```

## Completed Features (as of Dec 2025)

### Core Features
- [x] 300 schools mapped with accurate GPS coordinates
- [x] Interactive map with 5 switchable base maps
- [x] Filter by board type, fee tier, zone, search
- [x] Admin panel with full CRUD + Bulk upload + Excel download
- [x] Dynamic viewport-based statistics
- [x] Drop pin + radius analysis + coordinate input
- [x] Share map view via URL + Mobile-responsive layout

### Header (Decluttered - Dec 2025)
- [x] **Report button (orange)** - Enables pin mode to generate site report
- [x] **Insights toggle** - Show/hide Quick Insights card
- [x] **Admin button** - Open admin panel
- [x] **Share button** - Copy shareable URL
- [x] **Download button** - Export as Excel
- [x] **Map/Table toggle** - Switch views

### Analysis Tabs (NEW - Dec 2025)
- [x] **Separate tab bar** below header with 4 tabs:
  - Analytics | Recommend | Rankings | Compare
- [x] Clicking tab opens respective full-width panel

### Sidebar - Map Display Controls
- [x] **Schools Visible toggle** - Show/hide all school markers
- [x] **Sites Visible toggle** - Show/hide site opportunity markers
- [x] **Heatmap toggle** - Enable/disable density heatmap
- [x] **Drop Analysis Pin** - Enable pin mode from sidebar

### Analytics Dashboard (REWORKED - Dec 2025)
- [x] **Full-width overlay** when Analytics tab is active
- [x] **Dynamic viewport filtering** - Shows "X schools in current view"
- [x] **7 Chart Cards** in 2-column grid:
  1. Board Distribution (Pie chart)
  2. Schools by Zone (Horizontal bar)
  3. Fee Tier Distribution (Vertical bar)
  4. Average Fee by Board (Horizontal bar)
  5. **Fee Trends by Zone (2021-2028)** - Full-width area chart
  6. Average Fee by Zone (Line chart)
  7. Top Areas by School Count (Horizontal bar)
- [x] **Summary Stats** at bottom: Total Schools, Board Types, Zones, Avg Growth

### Other Analysis Panels
- [x] **Recommendation Engine** - AI-powered area scoring
- [x] **School Rankings** - Composite score system
- [x] **School Comparison** - Compare up to 3 schools with radar charts

### PDF Reports
- [x] **Custom PDF Report Builder** - Select sections to include
- [x] **Export Comparison as PDF** - School comparison report

### Quick Insights
- [x] **Investment opportunities card** - Top underserved areas, growing zones, premium gaps

### Sites Dropdown
- [x] **"7 NEW SITE OPPORTUNITIES"** clickable in stats bar
- [x] Dropdown shows all sites with fly-to functionality

## API Endpoints
- Schools: GET/POST/PUT/DELETE `/api/schools/*`
- Analytics: GET `/api/analytics/charts`, `/recommendations`, `/rankings`, `/fee-trends`, `/quick-insights`
- Reports: POST `/api/reports/generate`, `/comparison`
- Data: GET `/api/sites`, `/demographics`, `/property-prices`

## Static Data
- **Property Prices**: Curated static data (no free API for India)
- **Fee Projections**: 2027-2028 projected based on 8.7% avg growth

## Testing Status
- **Frontend**: 100% (9/9 features verified - iteration 15)
- **Last Test Report**: `/app/test_reports/iteration_15.json`

## Backlog
- [ ] User authentication for admin
- [ ] Real-time property price API (pending India API availability)
- [ ] School data editing audit log
