# RoRa SiteIntel — K12 Real Estate Intelligence Platform

## Original Problem Statement
Build a professional GIS-grade web application for identifying and analyzing potential real estate sites for K12 school expansion in Chennai, India. Schools, demographics, property prices, and financial data serve as supporting analytical layers for real estate site evaluation.

## Tech Stack
- **Frontend**: React, TailwindCSS, react-leaflet, recharts, Shadcn UI
- **Backend**: FastAPI, Pandas, reportlab
- **Database**: MongoDB
- **Maps**: OpenStreetMap + CartoDB tiles

## What's Been Implemented

### Phase 1 — Core Platform (Complete)
- Interactive map with 300 school markers (color-coded by board type)
- Filter sidebar with board, fee tier, zone, search, demographics overlay
- School detail panel, table view, radius analysis
- Admin panel with CRUD and bulk upload
- Site recommendations engine, rankings, comparison tools
- PDF report builder, Quick Insights card, fee trend chart

### Phase 2 — UI/Layout Rework (Complete)
- Decluttered header, separate analysis tab bar
- Full-width dynamic Analytics Dashboard (viewport-responsive)
- State management via React Context (AppContext.js)

### Phase 3 — Pipeline Sites (Complete — Feb 2026)
- Full CRUD for 20 pipeline sites (5-tab form, financial feasibility)
- All 20 sites from Chennai Pipeline Excel loaded with resolved GPS
- Distinct green pin markers, "Potential Sites Visible" toggle

### Phase 4 — GIS Rework + Property Prices (Complete — Mar 2026)
- Rebranded "RoRa SiteIntel K12" with professional blue GIS theme
- Property prices: simulated quarterly growth (Hot 10%, Rising 7%, Stable 5%, Cooling 2%)
- Clean stats bar, redesigned Quick Insights, map viewport fix

### Phase 5 — Scorecard + Mobile (Complete — Mar 2026)
- Site Scorecard with composite scoring (Financial, Demographic, Competition, Property)
- Mobile Responsive: Collapsible sidebar drawer, hamburger menu, scrollable tabs

### Phase 6 — Premium UI/UX + Report Builder (Complete — Mar 2026)
- Premium glassmorphism panels with gradient headers
- Drop Pin button in header with geolocation
- Customizable PDF Report Builder

### Phase 7 — Side Panels + Site Comparison + Share (Complete — Mar 2026)
- **Analytics & Scorecard as Side Panels**: Converted from full-screen to 520px side panels for better map visibility
- **Potential Sites Dropdown**: 
  - Replaced "New Site Opportunities" in stats bar
  - Shows all 20 pipeline sites with rank, name, acres, model, priority
  - Click to fly-to site location on map
  - Uses React Portal for proper z-index layering
- **Pipeline Site Comparison Panel**: 
  - New "Sites" tab in analysis bar
  - Select up to 3 sites for comparison
  - Radar chart comparing Financial, Land Size, Priority, Progress
  - Financial comparison table (Land Cost, Capex, Revenue Y1, IRR, Payback)
  - Search/filter sites list
- **Enhanced Share Analysis**:
  - URL now includes map center position (lat/lng)
  - Includes selected site/school ID for deep linking
- **Code Cleanup**:
  - Fixed CSS overflow issues for portal dropdowns
  - Consolidated panel styling
  - Improved mobile responsive breakpoints

## Key API Endpoints
- `/api/schools` — School CRUD
- `/api/potential-sites` — Pipeline site CRUD + `/calculate-feasibility`
- `/api/potential-sites/scorecard` — Auto-ranked site scorecard
- `/api/property-prices` — With `?include_history=true` for quarterly trends
- `/api/analytics/{chart_type}` — Dynamic analytics with viewport bounds
- `/api/reports/generate` — PDF report generation

## New Files Added (Phase 7)
- `/app/frontend/src/components/SiteComparisonPanel.jsx` — Pipeline site comparison with radar chart

## Prioritized Backlog
### P1 — Remaining Tasks
- Touch gesture improvements for mobile map
- Performance optimization for large datasets

### P2 — Future Enhancements
- Real-time property price API integration
- Advanced demographic overlay filters
- Export analytics charts as images
- Site analysis fields for potential sites (opportunity_score, catchment_population)
