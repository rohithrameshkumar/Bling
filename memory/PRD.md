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
- **Site Scorecard**: Auto-ranks 20 pipeline sites by composite score (0-100)
  - Financial (0-30): payback period, IRR
  - Demographic (0-25): school-age population, income, growth, education index
  - Competition (0-25): nearby school count within 5km, premium school saturation
  - Property (0-20): land price affordability, market trend
  - Priority bonus: High +3, Medium 0, Low -3
  - Expandable cards with detailed breakdown per dimension
  - Fly-to-site navigation from scorecard
- **Mobile Responsive**: Collapsible sidebar drawer, hamburger menu, scrollable tabs, full-width panels, hidden stats bar, touch-friendly targets

## Key API Endpoints
- `/api/schools` — School CRUD
- `/api/potential-sites` — Pipeline site CRUD + `/calculate-feasibility`
- `/api/potential-sites/scorecard` — Auto-ranked site scorecard with composite scores
- `/api/property-prices` — With `?include_history=true` for quarterly trends
- `/api/analytics/{chart_type}` — Dynamic analytics
- `/api/recommendations`, `/api/reports/generate`

## Prioritized Backlog
### P2 — Future Enhancements
- Pipeline site comparison view (side-by-side financial projections)
- Real-time property price API (if free service found)
- Advanced demographic overlay filters
- Touch gestures for mobile map interactions
