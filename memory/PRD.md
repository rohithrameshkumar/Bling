# RoRa SiteIntel — K12 Real Estate Intelligence Platform

## Original Problem Statement
Build a professional GIS-grade web application for identifying and analyzing potential real estate sites for K12 school expansion in Chennai, India. Schools, demographics, property prices, and financial data serve as supporting analytical layers for real estate site evaluation.

## Core Requirements
1. Interactive map with multiple data layers (schools, pipeline sites, demographics, property prices, heatmaps)
2. Pipeline site management — add, edit, delete sites with financial inputs and feasibility calculations
3. Financial feasibility module (10-year projection: payback, IRR, viability)
4. Dynamic analytics dashboard responsive to map viewport
5. School recommendation engine, ranking system, comparison tool
6. Customizable PDF report builder
7. Simulated property price updates with quarterly growth rates
8. Professional GIS-style UI comparable to ArcGIS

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
- Share map, location search, base map layers

### Phase 2 — UI/Layout Rework (Complete)
- Decluttered header with separate analysis tab bar
- Full-width dynamic Analytics Dashboard (viewport-responsive)
- State management refactored to React Context (AppContext.js)

### Phase 3 — Add Potential Sites (Complete — Feb 2026)
- Full CRUD for 20 pipeline sites via AddSitePanel (5-tab form)
- Financial feasibility calculator (10-year projection)
- Distinct green pin markers on map for pipeline sites
- Edit sites from map popup
- All 20 sites from Chennai Pipeline Excel loaded with GPS coordinates

### Phase 4 — Professional GIS Rework (Complete — Mar 2026)
- Rebranded: "RoRa SiteIntel K12" with professional blue theme
- GIS-style UI: compact sidebar, clean layer toggles, minimal chrome
- "Potential Sites Visible" toggle checkbox in sidebar
- Location search bar fixed (Nominatim + map fly-to)
- Stats bar: shows in-view count, avg fee, top zone, board chips
- Quick Insights card redesigned with investment focus
- Map legend with Recommended Site (red) + Pipeline Site (green)
- Property prices enhanced with simulated quarterly growth (P1 complete)
- Code cleanup: rewrote App.css, StatsBar, QuickInsights for lighter footprint

## Key DB Schema
- **schools**: { id, name, board, fees, lat, lng, area, zone, ... }
- **potential_sites**: { id, location, broker, model, priority, lat, lng, land_area_acres, rent_per_sqft, total_bua_sqft, feasibility: { payback_years, irr, initial_investment, is_viable }, ... }

## Key API Endpoints
- `/api/schools` — School CRUD
- `/api/potential-sites` — Pipeline site CRUD + `/calculate-feasibility`
- `/api/property-prices` — Property prices with `?include_history=true` for quarterly trends
- `/api/analytics/{chart_type}` — Dynamic analytics
- `/api/recommendations` — Site recommendations
- `/api/reports/generate` — PDF reports

## Prioritized Backlog

### P2 — Future Enhancements
- Pipeline site comparison view (side-by-side financial projections)
- Real-time property price API integration (if free service becomes available)
- Advanced demographic overlay filters
- Mobile-optimized responsive layout improvements
