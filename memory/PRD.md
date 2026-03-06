# RoRa's School Intelligence Package - PRD

## Original Problem Statement
Build a web application to analyze the private school landscape in Chennai, India. Features include interactive maps, school data management, site opportunity analysis, financial feasibility modeling, analytics dashboards, and custom report generation.

## Core Requirements
1. Map top private schools with accurate GPS coordinates on interactive OpenStreetMap
2. Display schools with filters for board, fee tier, zone, demographics
3. Admin panel for CRUD operations and bulk data upload
4. Add/edit/delete potential new school sites with financial inputs
5. Financial feasibility module for new sites (10-year projection model)
6. Dynamic analytics dashboard responding to map viewport
7. School recommendation engine, ranking system, comparison tool
8. Customizable PDF report builder
9. Demographic data overlay, property price data, heatmap

## User Personas
- School chain operators evaluating new locations
- Education investors analyzing market opportunities
- Analysts comparing school performance metrics

## Tech Stack
- **Frontend**: React, TailwindCSS, react-leaflet, recharts, Shadcn UI
- **Backend**: FastAPI, Pandas, reportlab
- **Database**: MongoDB
- **Maps**: OpenStreetMap + CartoDB tiles

## What's Been Implemented

### Phase 1 - Core Platform (Complete)
- Interactive map with school markers (color-coded by board type)
- Filter sidebar (board, fee tier, zone, search, demographics overlay)
- School detail panel, table view, radius analysis
- Admin panel with CRUD and bulk upload
- Site recommendations engine
- Rankings and comparison tools
- PDF report builder
- Quick Insights card
- Fee trend chart
- Share map, location search, base map layers

### Phase 2 - UI/Layout Rework (Complete)
- Decluttered header with separate tab bar (Analytics, Recommend, Rankings, Compare)
- Full-width dynamic Analytics Dashboard (viewport-responsive)
- "Hide All Schools" toggle in sidebar
- Site Opportunities dropdown in header
- Heatmap toggle moved to sidebar
- State management refactored to React Context (AppContext.js)

### Phase 3 - Add Potential Sites (Complete - Feb 2026)
- Full CRUD for potential school sites via AddSitePanel
- 5-tab form: Basic Info, Land & Property, Financial Inputs, Revenue Assumptions, Cost Assumptions
- Financial feasibility calculator (10-year projection: payback, IRR, viability)
- Distinct green pin markers on map for potential sites
- Edit sites from map popup
- Map legend updated with "New School Site" entry
- Backend: /api/potential-sites CRUD + /api/potential-sites/calculate-feasibility
- Data model based on user-provided Chennai Pipeline Excel sheet
- Financial logic from New Schools Financial Model Excel

## Prioritized Backlog

### P1 - Enhance Property Price Data
- Add timestamps and simulated quarterly growth rates to static property price data
- User approved the static data + simulated updates approach

### P2 - Future Enhancements
- Further analytics and financial modeling refinements
- Additional data overlays or integrations
- Real-time property price API (blocked - no free service found)

## Key DB Schema
- **schools**: { name, board, fees, lat, lng, area, zone, ... }
- **potential_sites**: { id, location, area, broker, model, priority, lat, lng, land_area_acres, rent_per_sqft, total_bua_sqft, phase1/2_bua_sqft, base_tuition_fee, feasibility: { payback_years, irr, initial_investment, is_viable, yearly_projections }, ... }

## Key API Endpoints
- `/api/schools` - School CRUD
- `/api/potential-sites` - Potential site CRUD
- `/api/potential-sites/calculate-feasibility` - Financial analysis
- `/api/analytics/{chart_type}` - Dynamic analytics
- `/api/recommendations` - Site recommendations
- `/api/reports/generate` - PDF reports
