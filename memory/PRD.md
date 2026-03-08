# RoRa SiteIntel K12 — Product Requirements Document

## Original Problem Statement
Build a web application to analyze the private school landscape in Chennai, India, with a primary focus on identifying and analyzing potential new sites for K-12 school expansion.

## Tech Stack
- **Frontend**: React, react-leaflet, recharts, TailwindCSS, Shadcn UI
- **Backend**: FastAPI, Pydantic, reportlab (PDF), Pandas
- **Database**: MongoDB
- **Map**: OpenStreetMap + CartoDB tiles

## Key Data Models
- **schools**: `{name, lat, lng, board, annual_fee, zone, fee_tier, ...}`
- **potential_sites**: `{location, lat, lng, land_area_acres, rent_per_sqft, total_bua_sqft, base_tuition_fee, target_enrollment_year1, ...}`

## Key API Endpoints
- `GET /api/health` - Health check
- `GET /api/schools` - Fetch schools with filters
- `GET /api/potential-sites` - All pipeline sites
- `PUT /api/potential-sites/{id}` - Update site
- `POST /api/potential-sites/calculate-feasibility` - Financial projections
- `POST /api/reports/generate` - Generate PDF report
- `GET /api/analytics/charts` - Analytics chart data
- `GET /api/potential-sites/scorecard` - Scorecard rankings

## Implemented Features

### Core Features
- Interactive map with school/site markers, filters, search
- Layers sidebar for data filtering (board, fee tier, zone)
- Dynamic StatsBar updating on map viewport changes
- Analysis tabs: Analytics, Recommend, Rankings, Compare, Scorecard, Sites
- Full CRUD for potential sites via AddSitePanel
- "Drop Pin" for adding sites by geolocation
- "Potential Sites" dropdown in header with fly-to
- Click-to-zoom-and-open from dropdown to AddSitePanel
- Map base layer selector
- Quick Insights card
- Table view for school data
- Excel download
- Health check endpoint

### PDF Report Builder
- Interactive report configuration UI with 7 toggleable sections
- Site selection via clickable cards, sends site_id for financial data
- **Financial Analysis** with 4 tables: Key Project Inputs, Revenue & Cost Assumptions, 10-Year P&L Cash Flow Projection, Key Financial Metrics
- Uses calculate_feasibility engine for real projections synced with site data

### Share Analysis
- Share dropdown with "Copy Link" and "Email Link" options
- URL parameter parsing on page load (board, fee_tier, zone, search, view, lat, lng)
- Email opens mailto: with pre-filled subject and share URL
- Graceful clipboard fallback

### UI/UX
- Dark GIS-style theme with glassmorphism
- Premium gradient headers on all panels
- Polished Analytics & Scorecard side panels with mini score bars
- "Unsaved Changes" indicator in AddSitePanel
- Slide-in animations, hover effects

### Code Organization
- CSS split into 6 focused modules: App.css (base), Map.css, Panels.css, AddSitePanel.css, Analytics.css, Widgets.css
- Mobile responsive (768px, 480px breakpoints)

## Architecture
```
/app
├── backend/
│   ├── routers/ (analytics, map_data, potential_sites, reports, schools)
│   ├── server.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.js, App.css
│   │   ├── styles/ (Map.css, Panels.css, AddSitePanel.css, Analytics.css, Widgets.css)
│   │   ├── context/AppContext.jsx
│   │   └── components/ (13+ components)
│   └── ...
└── ...
```

## All Tasks Status: COMPLETE
No remaining P0/P1/P2 tasks. All features implemented, tested, and verified.
