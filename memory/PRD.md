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

### Phase 6 — Premium UI/UX + Report Builder (Complete — Mar 2026)
- **Premium Panel Styling**: All pop-out panels upgraded with professional glassmorphism, gradient headers, refined shadows
  - Analytics Dashboard: Blue gradient header (#1E3A5F → #2563EB)
  - Scorecard Panel: Green gradient header (#166534 → #16A34A)
  - Compare Panel: Blue gradient header
  - Add Site Panel: Green gradient header
  - Report Builder: Purple gradient header (#7C3AED → #9333EA)
  - Quick Insights: Premium glassmorphism with blue gradient header
- **Drop Pin Button**: Moved from sidebar checkbox to header button
  - Uses browser Geolocation API to get user's current location
  - Geofenced to Chennai area with fallback confirmation
  - Manual pin mode fallback if geolocation fails
  - Pulse animation when active
- **Customizable PDF Report Builder**: New ReportBuilderPanel component
  - Site selector dropdown (all 20 pipeline sites + dropped pin option)
  - Custom report title
  - Analysis radius selection (2, 3, 5, 7, 10 km)
  - 6 toggleable report sections (Executive Summary, Key Metrics, Competition, Property Prices, Demographics, School Directory)
  - Include Visual Charts toggle
  - One-click PDF generation and download
- **Dynamic Analytics Verified**: Analytics dashboard updates in real-time as map viewport changes

## Key API Endpoints
- `/api/schools` — School CRUD
- `/api/potential-sites` — Pipeline site CRUD + `/calculate-feasibility`
- `/api/potential-sites/scorecard` — Auto-ranked site scorecard with composite scores
- `/api/property-prices` — With `?include_history=true` for quarterly trends
- `/api/analytics/{chart_type}` — Dynamic analytics with viewport bounds
- `/api/recommendations`, `/api/reports/generate`

## New Files Added (Phase 6)
- `/app/frontend/src/components/ReportBuilderPanel.jsx` — Customizable PDF report builder

## Prioritized Backlog
### P1 — Code Cleanup
- Compress and optimize CSS (remove unused styles)
- Performance optimization for large datasets

### P2 — Future Enhancements
- Pipeline site comparison view (side-by-side financial projections)
- Real-time property price API (if free service found)
- Advanced demographic overlay filters
- Touch gestures for mobile map interactions
- Export analytics charts as images
