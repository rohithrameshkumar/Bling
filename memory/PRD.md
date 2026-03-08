# RoRa SiteIntel K12 — Product Requirements Document

## Original Problem Statement
Build a web application to analyze the private school landscape in Chennai, India, with a primary focus on identifying and analyzing potential new sites for K-12 school expansion.

## Core Requirements
- Map-centric interface for real estate site analysis
- CRUD functionality for potential new school sites
- Advanced analysis tools: Site Scorecard, dynamic analytics, school comparison, recommendations
- Data layers for existing schools, demographics, property prices
- Professional, mobile-responsive UI/UX comparable to industry-grade GIS software
- Customizable PDF report builder with detailed financial analysis
- Share Analysis feature for collaboration

## Tech Stack
- **Frontend**: React, react-leaflet, recharts, TailwindCSS, Shadcn UI
- **Backend**: FastAPI, Pydantic, reportlab (PDF), Pandas
- **Database**: MongoDB
- **Map**: OpenStreetMap + CartoDB tiles

## Key Data Models
- **schools**: `{name, lat, lng, board, annual_fee, zone, fee_tier, ...}`
- **potential_sites**: `{location, lat, lng, land_area_acres, rent_per_sqft, total_bua_sqft, base_tuition_fee, target_enrollment_year1, ...}`

## Key API Endpoints
- `GET /api/schools` - Fetch schools with filter params
- `GET /api/potential-sites` - All pipeline sites
- `PUT /api/potential-sites/{id}` - Update site
- `POST /api/potential-sites/calculate-feasibility` - Financial projections
- `POST /api/reports/generate` - Generate PDF report
- `GET /api/analytics/charts` - Analytics chart data
- `GET /api/potential-sites/scorecard` - Scorecard rankings

## What's Been Implemented

### Core Features (Complete)
- Interactive map with school/site markers, filters, search
- Layers sidebar for data filtering (board, fee tier, zone)
- Dynamic StatsBar updating on map viewport changes
- Analysis tabs: Analytics, Recommend, Rankings, Compare, Scorecard, Sites
- Full CRUD for potential sites via AddSitePanel
- "Drop Pin" for adding sites by geolocation
- "Potential Sites" dropdown in header with fly-to
- Click-to-zoom-and-open from dropdown to AddSitePanel
- Map base layer selector (restored)
- Quick Insights card
- Table view for school data
- Excel download

### PDF Report Builder (Complete)
- Interactive report configuration UI
- Site selection via clickable cards
- Toggleable sections: Executive Summary, Key Metrics, Competition Analysis, Property Prices, Demographics, Financial Analysis, School Directory
- **Financial Analysis section** with 4 tables:
  1. Key Project Inputs (site params from data entry)
  2. Revenue & Cost Assumptions (fees, enrollment, salaries)
  3. 10-Year P&L Cash Flow Projection (Revenue, Rent, Personnel, EBITDA, Cumulative CF)
  4. Key Financial Metrics (IRR, Payback, Viability)
- Uses calculate_feasibility engine for projections
- Sends site_id for financial data lookup

### UI/UX (Complete)
- Dark GIS-style theme with glassmorphism
- Premium gradient headers on all panels
- Polished Analytics & Scorecard side panels
- Scorecard mini score bars visible
- "Unsaved Changes" indicator in AddSitePanel
- Slide-in animations for all panels

### Share Analysis (Complete)
- Share button copies URL with encoded state (filters, map center, view mode)
- URL parameter parsing on page load to restore shared state
- Graceful clipboard fallback for restricted environments

## Remaining Tasks

### P2 - Code Cleanup
- Split large App.css into component-specific CSS modules
- General file organization

### P2 - Share via Email
- Extend sharing to allow sending analysis links via email

## Architecture
```
/app
├── backend/
│   ├── routers/
│   │   ├── analytics.py
│   │   ├── map_data.py
│   │   ├── potential_sites.py
│   │   ├── reports.py
│   │   └── schools.py
│   ├── server.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.js, App.css
│   │   ├── context/AppContext.jsx
│   │   └── components/
│   │       ├── AddSitePanel.jsx
│   │       ├── AnalyticsDashboard.jsx
│   │       ├── FilterSidebar.jsx
│   │       ├── MapView.jsx
│   │       ├── ScorecardPanel.jsx
│   │       ├── StatsBar.jsx
│   │       ├── ReportBuilderPanel.jsx
│   │       ├── SiteComparisonPanel.jsx
│   │       └── ...
│   └── ...
└── ...
```
