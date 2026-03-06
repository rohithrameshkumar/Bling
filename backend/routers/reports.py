from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import Optional, List
from pathlib import Path
import io
import json
import math
from datetime import datetime

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm, cm
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    HRFlowable, KeepTogether
)

from database import db

router = APIRouter(prefix="/api/reports")

ROOT_DIR = Path(__file__).parent.parent
_census = ROOT_DIR / 'census_demographics.json'
DEMOGRAPHICS = json.load(open(_census)) if _census.exists() else []
_prices = ROOT_DIR / 'property_prices.json'
PROPERTY_PRICES = json.load(open(_prices)) if _prices.exists() else []

BRAND = "#1E3A5F"
ACCENT = "#F97316"
BOARD_PRESTIGE = {"IB": 5, "IGCSE": 4, "CBSE+IB": 4.5, "CBSE+IGCSE": 3.5, "ICSE": 3, "CBSE": 2.5}


def _hav(lat1, lng1, lat2, lng2):
    R = 6371
    d1, d2 = math.radians(lat2 - lat1), math.radians(lng2 - lng1)
    a = math.sin(d1 / 2) ** 2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(d2 / 2) ** 2
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def _fmt_inr(v):
    if v >= 10000000:
        return f"INR {v / 10000000:.1f} Cr"
    if v >= 100000:
        return f"INR {v / 100000:.1f}L"
    if v >= 1000:
        return f"INR {v / 1000:.0f}K"
    return f"INR {v}"


class ReportSection(BaseModel):
    key_metrics: bool = True
    competition_analysis: bool = True
    property_prices: bool = True
    demographics: bool = True
    school_list: bool = True
    executive_summary: bool = True


class ReportRequest(BaseModel):
    lat: float
    lng: float
    radius_km: float = 5.0
    sections: Optional[ReportSection] = None


@router.post("/generate")
async def generate_report(req: ReportRequest):
    # Default all sections if not specified
    sections = req.sections or ReportSection()
    
    schools = await db.schools.find({}, {"_id": 0}).to_list(1000)

    # Nearby schools
    nearby = []
    for s in schools:
        d = _hav(req.lat, req.lng, s["lat"], s["lng"])
        if d <= req.radius_km:
            nearby.append({**s, "dist_km": round(d, 2)})
    nearby.sort(key=lambda x: x["dist_km"])

    # Find nearest demographic area
    demo = None
    demo_dist = float("inf")
    for d in DEMOGRAPHICS:
        dd = _hav(req.lat, req.lng, d["lat"], d["lng"])
        if dd < demo_dist:
            demo_dist = dd
            demo = d

    # Find nearest property price
    price = None
    price_dist = float("inf")
    for p in PROPERTY_PRICES:
        pd = _hav(req.lat, req.lng, p["lat"], p["lng"])
        if pd < price_dist:
            price_dist = pd
            price = p

    # Compute recommendation score for this location
    school_count = len(nearby)
    school_age = demo.get("school_age_pct", 15) if demo else 15
    income = demo.get("avg_household_income", 500000) if demo else 500000
    land_cost = price["land_sqft"] if price else 15000
    premium_count = len([s for s in nearby if s.get("fee_tier") in ("Premium", "Ultra Premium")])

    # Board breakdown
    board_counts = {}
    tier_counts = {}
    fees = []
    for s in nearby:
        board_counts[s["board"]] = board_counts.get(s["board"], 0) + 1
        tier_counts[s["fee_tier"]] = tier_counts.get(s["fee_tier"], 0) + 1
        avg_fee = (s.get("annual_fee_min", 0) + s.get("annual_fee_max", 0)) / 2
        if avg_fee > 0:
            fees.append(avg_fee)
    avg_fee = int(sum(fees) / len(fees)) if fees else 0

    # Build PDF
    buf = io.BytesIO()
    doc = SimpleDocTemplate(buf, pagesize=A4, topMargin=1.5 * cm, bottomMargin=1.5 * cm,
                            leftMargin=2 * cm, rightMargin=2 * cm)

    styles = getSampleStyleSheet()
    styles.add(ParagraphStyle("Brand", parent=styles["Title"], textColor=colors.HexColor(BRAND),
                              fontSize=22, spaceAfter=4, fontName="Helvetica-Bold"))
    styles.add(ParagraphStyle("SubBrand", parent=styles["Normal"], textColor=colors.HexColor(ACCENT),
                              fontSize=11, fontName="Helvetica-Bold", spaceAfter=12))
    styles.add(ParagraphStyle("SectionHead", parent=styles["Heading2"], textColor=colors.HexColor(BRAND),
                              fontSize=14, spaceBefore=16, spaceAfter=8, fontName="Helvetica-Bold"))
    styles.add(ParagraphStyle("BodyText2", parent=styles["Normal"], fontSize=10, leading=14,
                              spaceAfter=6, textColor=colors.HexColor("#374151")))
    styles.add(ParagraphStyle("Small", parent=styles["Normal"], fontSize=8, leading=10,
                              textColor=colors.HexColor("#9CA3AF")))
    styles.add(ParagraphStyle("MetricValue", parent=styles["Normal"], fontSize=18,
                              fontName="Helvetica-Bold", textColor=colors.HexColor(BRAND)))
    styles.add(ParagraphStyle("MetricLabel", parent=styles["Normal"], fontSize=9,
                              textColor=colors.HexColor("#6B7280")))
    styles.add(ParagraphStyle("CellText", parent=styles["Normal"], fontSize=9, leading=11))

    elems = []

    # ── Header ──
    elems.append(Paragraph("RoRa's School Intelligence Package", styles["Brand"]))
    elems.append(Paragraph("Site Analysis Report", styles["SubBrand"]))
    elems.append(HRFlowable(width="100%", thickness=2, color=colors.HexColor(BRAND), spaceAfter=12))

    # Report meta
    now = datetime.now().strftime("%d %b %Y, %I:%M %p")
    meta_data = [
        ["Report Date:", now, "Coordinates:", f"{req.lat:.4f}, {req.lng:.4f}"],
        ["Analysis Radius:", f"{req.radius_km} km", "Area:", demo["area"] if demo else "N/A"],
    ]
    t = Table(meta_data, colWidths=[80, 140, 80, 140])
    t.setStyle(TableStyle([
        ("FONTNAME", (0, 0), (-1, -1), "Helvetica"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("TEXTCOLOR", (0, 0), (0, -1), colors.HexColor("#6B7280")),
        ("TEXTCOLOR", (2, 0), (2, -1), colors.HexColor("#6B7280")),
        ("FONTNAME", (1, 0), (1, -1), "Helvetica-Bold"),
        ("FONTNAME", (3, 0), (3, -1), "Helvetica-Bold"),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
    ]))
    elems.append(t)
    elems.append(Spacer(1, 10))

    # ── Executive Summary ──
    if sections.executive_summary:
        elems.append(Paragraph("Executive Summary", styles["SectionHead"]))
        
        # Calculate opportunity score
        opportunity_factors = []
        if school_count < 5:
            opportunity_factors.append("low competition")
        if school_age > 18:
            opportunity_factors.append("high school-age population")
        if income > 800000:
            opportunity_factors.append("affluent demographics")
        if premium_count < 2:
            opportunity_factors.append("premium school gap")
        
        if opportunity_factors:
            summary_text = f"This location shows promising potential for a new school with {', '.join(opportunity_factors)}. "
        else:
            summary_text = "This location has moderate potential for a new school. "
        
        if school_count == 0:
            summary_text += "This is a greenfield opportunity with no direct competitors within the analysis radius."
        elif school_count < 5:
            summary_text += f"There are only {school_count} existing schools, indicating room for new entrants."
        else:
            summary_text += f"With {school_count} existing schools, market entry would require differentiation."
        
        elems.append(Paragraph(summary_text, styles["BodyText2"]))
        elems.append(Spacer(1, 6))

    # ── Key Metrics Row ──
    if sections.key_metrics:
        elems.append(Paragraph("Key Metrics", styles["SectionHead"]))
        metric_data = [[
            Paragraph(f"<b>{len(nearby)}</b>", styles["MetricValue"]),
            Paragraph(f"<b>{premium_count}</b>", styles["MetricValue"]),
            Paragraph(f"<b>{_fmt_inr(avg_fee)}</b>", styles["MetricValue"]),
            Paragraph(f"<b>{school_age}%</b>", styles["MetricValue"]),
        ], [
            Paragraph("Schools in Radius", styles["MetricLabel"]),
            Paragraph("Premium Schools", styles["MetricLabel"]),
            Paragraph("Avg Annual Fee", styles["MetricLabel"]),
            Paragraph("School-Age Pop.", styles["MetricLabel"]),
        ]]
        mt = Table(metric_data, colWidths=[110, 110, 110, 110])
        mt.setStyle(TableStyle([
            ("ALIGN", (0, 0), (-1, -1), "CENTER"),
            ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#F8FAFC")),
            ("ROUNDEDCORNERS", [6, 6, 6, 6]),
            ("TOPPADDING", (0, 0), (-1, -1), 8),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ]))
        elems.append(mt)
        elems.append(Spacer(1, 6))

    # ── Competition Analysis ──
    if sections.competition_analysis:
        elems.append(Paragraph("Competition Analysis", styles["SectionHead"]))

        if board_counts:
            board_data = [["Board", "Count", "% Share"]]
            for b, c in sorted(board_counts.items(), key=lambda x: x[1], reverse=True):
                pct = f"{c / len(nearby) * 100:.1f}%"
                board_data.append([b, str(c), pct])
            bt = Table(board_data, colWidths=[160, 80, 80])
            bt.setStyle(TableStyle([
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor(BRAND)),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 9),
                ("ALIGN", (1, 0), (-1, -1), "CENTER"),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#E5E7EB")),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F9FAFB")]),
                ("TOPPADDING", (0, 0), (-1, -1), 5),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
            ]))
            elems.append(bt)
        else:
            elems.append(Paragraph("No schools found within the radius. This is a greenfield opportunity.", styles["BodyText2"]))

        if tier_counts:
            elems.append(Spacer(1, 8))
            tier_data = [["Fee Tier", "Count"]]
            for t_name, c in sorted(tier_counts.items(), key=lambda x: x[1], reverse=True):
                tier_data.append([t_name, str(c)])
            tt = Table(tier_data, colWidths=[200, 80])
            tt.setStyle(TableStyle([
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#F97316")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 9),
                ("ALIGN", (1, 0), (-1, -1), "CENTER"),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#E5E7EB")),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#FFF7ED")]),
                ("TOPPADDING", (0, 0), (-1, -1), 5),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
            ]))
            elems.append(tt)

    # ── Property Prices ──
    if sections.property_prices and price:
        elems.append(Paragraph("Property Market Data", styles["SectionHead"]))
        pp_data = [
            ["Metric", "Value"],
            ["Nearest Area", f"{price['area']} ({price_dist:.1f} km away)"],
            ["Residential Price", f"INR {price['residential_sqft']:,}/sqft"],
            ["Commercial Rent", f"INR {price['commercial_rent_sqft']}/sqft/month"],
            ["Land Price", f"INR {price['land_sqft']:,}/sqft"],
            ["YoY Appreciation", f"+{price['yoy_pct']}%"],
            ["Micro Market", price["micro_market"]],
            ["Trend", price["trend"]],
        ]
        pt = Table(pp_data, colWidths=[160, 280])
        pt.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#065F46")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, -1), 9),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#E5E7EB")),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F0FDF4")]),
            ("TOPPADDING", (0, 0), (-1, -1), 5),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
        ]))
        elems.append(pt)

    # ── Demographic Profile ──
    if sections.demographics and demo:
        elems.append(Paragraph("Demographic Profile", styles["SectionHead"]))
        dp_data = [
            ["Metric", "Value"],
            ["Area / Ward", demo.get("area", "N/A")],
            ["Zone", demo.get("zone", "N/A")],
            ["Population Density", f"{demo.get('population_density', 0):,.0f} /km\u00b2"],
            ["Projected 2026 Population", f"{demo.get('projected_2026_population', 0):,}"],
            ["School-Age Population %", f"{demo.get('school_age_pct', 0)}%"],
            ["Avg Household Income", _fmt_inr(demo.get("avg_household_income", 0))],
            ["Literacy Rate", f"{demo.get('literacy_rate', 0)}%"],
            ["Education Index", f"{demo.get('education_index', 0):.2f}"],
            ["Sex Ratio", f"{demo.get('sex_ratio', 0)}"],
            ["Residential Growth", demo.get("residential_growth", "N/A")],
            ["IT Corridor", "Yes" if demo.get("it_corridor") else "No"],
        ]
        dt = Table(dp_data, colWidths=[180, 260])
        dt.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1E40AF")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, -1), 9),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#E5E7EB")),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#EFF6FF")]),
            ("TOPPADDING", (0, 0), (-1, -1), 5),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
        ]))
        elems.append(dt)

    # ── Top Nearby Schools ──
    if sections.school_list and nearby:
        elems.append(Paragraph("Top Schools in Radius", styles["SectionHead"]))
        school_data = [["#", "School Name", "Board", "Fee Range", "Dist."]]
        for i, s in enumerate(nearby[:15]):
            fee = f"{_fmt_inr(s.get('annual_fee_min', 0))}-{_fmt_inr(s.get('annual_fee_max', 0))}"
            school_data.append([str(i + 1), s["name"][:40], s["board"], fee, f"{s['dist_km']} km"])
        st = Table(school_data, colWidths=[25, 200, 55, 100, 50])
        st.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor(BRAND)),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, -1), 8),
            ("ALIGN", (0, 0), (0, -1), "CENTER"),
            ("ALIGN", (4, 0), (4, -1), "CENTER"),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#E5E7EB")),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F9FAFB")]),
            ("TOPPADDING", (0, 0), (-1, -1), 4),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ]))
        elems.append(st)

    # ── Disclaimer ──
    elems.append(Spacer(1, 20))
    elems.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor("#E5E7EB"), spaceAfter=8))
    elems.append(Paragraph(
        "Disclaimer: This report is generated by RoRa's School Intelligence Package for analytical purposes only. "
        "Data sources: Census India 2011 (projected to 2026), curated market research. Property prices are estimates "
        "and may not reflect current market conditions. Please verify all data independently before making investment decisions.",
        styles["Small"]
    ))
    elems.append(Paragraph(
        f"Generated on {now} | RoRa's School Intelligence Package 2026",
        ParagraphStyle("Footer", parent=styles["Small"], alignment=TA_CENTER, spaceBefore=6)
    ))

    doc.build(elems)
    buf.seek(0)

    filename = f"RoRa_SiteReport_{demo['area'] if demo else 'Location'}_{datetime.now().strftime('%Y%m%d')}.pdf"
    return StreamingResponse(
        buf,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={filename}"},
    )


# Keep backward compatibility with old endpoint
@router.post("/report")
async def generate_report_legacy(req: ReportRequest):
    return await generate_report(req)


class ComparisonRequest(BaseModel):
    school_ids: List[int]


# Score breakdown helper (same logic as rankings)
def _calc_score_breakdown(s):
    BOARD_SCORES = {"IB": 95, "IGCSE": 90, "CBSE+IB": 88, "CBSE+IGCSE": 82, "ICSE": 78, "CBSE": 70}
    TIER_SCORES = {"Ultra Premium": 95, "Premium": 85, "Upper Mid": 70, "Mid-Range": 55, "Budget (Govt)": 40}
    ZONE_SCORES = {"South (OMR)": 90, "Central": 85, "West": 75, "South (SW)": 70, "North": 60}
    MGMT_SCORES = {"Trust": 85, "Corporate": 80, "Society": 75, "Government": 60}

    fee_avg = (s.get("annual_fee_min", 0) + s.get("annual_fee_max", 0)) / 2
    fee_score = min(100, max(0, fee_avg / 2000))
    strength_score = min(100, (s.get("student_strength", 1000) / 50))
    board_score = BOARD_SCORES.get(s.get("board"), 70)
    zone_score = ZONE_SCORES.get(s.get("zone"), 60)
    tier_score = TIER_SCORES.get(s.get("fee_tier"), 55)
    mgmt_score = MGMT_SCORES.get(s.get("management"), 70)

    composite = round(
        fee_score * 0.20 + strength_score * 0.15 + board_score * 0.25 +
        zone_score * 0.15 + tier_score * 0.15 + mgmt_score * 0.10
    )

    return {
        "composite_score": composite,
        "fee": round(fee_score),
        "strength": round(strength_score),
        "board": round(board_score),
        "zone": round(zone_score),
        "tier": round(tier_score),
        "management": round(mgmt_score),
    }


@router.post("/comparison")
async def generate_comparison_pdf(req: ComparisonRequest):
    """Generate a PDF comparison report for selected schools."""

    # Fetch selected schools
    schools = await db.schools.find(
        {"id": {"$in": req.school_ids}},
        {"_id": 0}
    ).to_list(3)

    if len(schools) < 2:
        return {"error": "At least 2 schools required for comparison"}

    # Calculate scores for each school
    for s in schools:
        breakdown = _calc_score_breakdown(s)
        s["composite_score"] = breakdown["composite_score"]
        s["score_breakdown"] = breakdown

    # Build PDF
    buf = io.BytesIO()
    doc = SimpleDocTemplate(buf, pagesize=A4, topMargin=1.5*cm, bottomMargin=1.5*cm,
                            leftMargin=1.5*cm, rightMargin=1.5*cm)

    styles = getSampleStyleSheet()
    styles.add(ParagraphStyle("Brand", parent=styles["Title"], textColor=colors.HexColor(BRAND),
                              fontSize=20, spaceAfter=4, fontName="Helvetica-Bold"))
    styles.add(ParagraphStyle("SubBrand", parent=styles["Normal"], textColor=colors.HexColor(ACCENT),
                              fontSize=11, fontName="Helvetica-Bold", spaceAfter=12))
    styles.add(ParagraphStyle("SectionHead", parent=styles["Heading2"], textColor=colors.HexColor(BRAND),
                              fontSize=13, spaceBefore=14, spaceAfter=8, fontName="Helvetica-Bold"))
    styles.add(ParagraphStyle("BodyText2", parent=styles["Normal"], fontSize=10, leading=14,
                              spaceAfter=6, textColor=colors.HexColor("#374151")))
    styles.add(ParagraphStyle("Small", parent=styles["Normal"], fontSize=8, leading=10,
                              textColor=colors.HexColor("#9CA3AF")))

    elems = []

    # Header
    elems.append(Paragraph("RoRa's School Intelligence Package", styles["Brand"]))
    elems.append(Paragraph("School Comparison Report", styles["SubBrand"]))
    elems.append(HRFlowable(width="100%", thickness=2, color=colors.HexColor(BRAND), spaceAfter=12))

    # Report meta
    now = datetime.now().strftime("%d %b %Y, %I:%M %p")
    meta_data = [
        ["Report Date:", now, "Schools Compared:", str(len(schools))],
    ]
    t = Table(meta_data, colWidths=[80, 200, 100, 80])
    t.setStyle(TableStyle([
        ("FONTNAME", (0, 0), (-1, -1), "Helvetica"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("TEXTCOLOR", (0, 0), (0, -1), colors.HexColor("#6B7280")),
        ("TEXTCOLOR", (2, 0), (2, -1), colors.HexColor("#6B7280")),
        ("FONTNAME", (1, 0), (1, -1), "Helvetica-Bold"),
        ("FONTNAME", (3, 0), (3, -1), "Helvetica-Bold"),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
    ]))
    elems.append(t)
    elems.append(Spacer(1, 10))

    # Schools Overview Section
    elems.append(Paragraph("Schools Overview", styles["SectionHead"]))

    # Build comparison table
    headers = ["Metric"] + [s["name"][:25] for s in schools]
    compare_data = [headers]

    metrics = [
        ("Composite Score", lambda s: f"{s['composite_score']}/100"),
        ("Board", lambda s: s.get("board", "N/A")),
        ("Zone", lambda s: s.get("zone", "N/A")),
        ("Fee Tier", lambda s: s.get("fee_tier", "N/A")),
        ("Fee Range", lambda s: f"{_fmt_inr(s.get('annual_fee_min', 0))}-{_fmt_inr(s.get('annual_fee_max', 0))}"),
        ("Students", lambda s: str(s.get("student_strength", "N/A"))),
        ("Area", lambda s: s.get("area", "N/A")),
        ("Management", lambda s: s.get("management", "N/A")),
    ]

    for label, fn in metrics:
        row = [label] + [fn(s) for s in schools]
        compare_data.append(row)

    # Dynamic column widths based on number of schools
    col_widths = [80] + [(A4[0] - 4*cm - 80) / len(schools)] * len(schools)
    ct = Table(compare_data, colWidths=col_widths)
    ct.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor(BRAND)),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("ALIGN", (1, 0), (-1, -1), "CENTER"),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#E5E7EB")),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F9FAFB")]),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]))
    elems.append(ct)
    elems.append(Spacer(1, 12))

    # Score Breakdown Section
    elems.append(Paragraph("Score Breakdown Analysis", styles["SectionHead"]))

    score_headers = ["Factor", "Weight"] + [s["name"][:20] for s in schools]
    score_data = [score_headers]

    factors = [
        ("Fee Level", "20%", "fee"),
        ("Student Strength", "15%", "strength"),
        ("Board Prestige", "25%", "board"),
        ("Zone Quality", "15%", "zone"),
        ("Fee Tier", "15%", "tier"),
        ("Management", "10%", "management"),
    ]

    for label, weight, key in factors:
        row = [label, weight] + [f"{s['score_breakdown'][key]}/100" for s in schools]
        score_data.append(row)

    # Total row
    total_row = ["COMPOSITE SCORE", "100%"] + [f"{s['composite_score']}/100" for s in schools]
    score_data.append(total_row)

    st = Table(score_data, colWidths=[100, 50] + [(A4[0] - 4*cm - 150) / len(schools)] * len(schools))
    st.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor(ACCENT)),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("ALIGN", (1, 0), (-1, -1), "CENTER"),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#E5E7EB")),
        ("ROWBACKGROUNDS", (0, 1), (-1, -2), [colors.white, colors.HexColor("#FFF7ED")]),
        ("BACKGROUND", (0, -1), (-1, -1), colors.HexColor("#1E3A5F")),
        ("TEXTCOLOR", (0, -1), (-1, -1), colors.white),
        ("FONTNAME", (0, -1), (-1, -1), "Helvetica-Bold"),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]))
    elems.append(st)
    elems.append(Spacer(1, 12))

    # Summary Section
    elems.append(Paragraph("Summary & Recommendation", styles["SectionHead"]))

    # Find highest scorer
    best_school = max(schools, key=lambda s: s["composite_score"])
    summary_text = (
        f"Based on our 6-factor composite scoring model, <b>{best_school['name']}</b> "
        f"ranks highest with a score of <b>{best_school['composite_score']}/100</b>. "
        f"This school excels particularly in "
    )

    # Find top 2 factors for best school
    breakdown = best_school["score_breakdown"]
    factor_scores = [(k, v) for k, v in breakdown.items() if k != "composite_score"]
    top_factors = sorted(factor_scores, key=lambda x: x[1], reverse=True)[:2]
    factor_names = {"fee": "fee level", "strength": "student strength", "board": "board prestige",
                    "zone": "zone quality", "tier": "fee tier positioning", "management": "management quality"}
    summary_text += f"{factor_names.get(top_factors[0][0], top_factors[0][0])} and {factor_names.get(top_factors[1][0], top_factors[1][0])}."

    elems.append(Paragraph(summary_text, styles["BodyText2"]))

    # Disclaimer
    elems.append(Spacer(1, 20))
    elems.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor("#E5E7EB"), spaceAfter=8))
    elems.append(Paragraph(
        "Disclaimer: This comparison report is generated by RoRa's School Intelligence Package. "
        "Scores are calculated using our proprietary 6-factor model and should be used as one of many "
        "inputs in the school selection process. Please visit schools and verify data independently.",
        styles["Small"]
    ))
    elems.append(Paragraph(
        f"Generated on {now} | RoRa's School Intelligence Package 2026",
        ParagraphStyle("Footer", parent=styles["Small"], alignment=TA_CENTER, spaceBefore=6)
    ))

    doc.build(elems)
    buf.seek(0)

    filename = f"RoRa_School_Comparison_{len(schools)}schools_{datetime.now().strftime('%Y%m%d')}.pdf"
    return StreamingResponse(
        buf,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={filename}"},
    )
