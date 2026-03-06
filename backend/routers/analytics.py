from fastapi import APIRouter
from pathlib import Path
import json
import math

from database import db

router = APIRouter(prefix="/api/analytics")

ROOT_DIR = Path(__file__).parent.parent

# Load static data
_census_file = ROOT_DIR / 'census_demographics.json'
DEMOGRAPHICS = json.load(open(_census_file)) if _census_file.exists() else []

_prices_file = ROOT_DIR / 'property_prices.json'
PROPERTY_PRICES = json.load(open(_prices_file)) if _prices_file.exists() else []

# Build price lookup by area
_price_map = {p["area"].lower(): p for p in PROPERTY_PRICES}

BOARD_PRESTIGE = {"IB": 5, "IGCSE": 4, "CBSE+IB": 4.5, "CBSE+IGCSE": 3.5, "ICSE": 3, "CBSE": 2.5}
ZONE_DESIRABILITY = {"Central": 5, "South (OMR)": 4, "West": 3, "South (SW)": 2.5, "North": 2, "East (Coastal)": 3}
TIER_RANK = {"Ultra Premium": 5, "Premium": 4, "Upper Mid": 3, "Mid-Range": 2, "Budget (Govt)": 1}


def _haversine_km(lat1, lng1, lat2, lng2):
    R = 6371
    dlat = math.radians(lat2 - lat1)
    dlng = math.radians(lng2 - lng1)
    a = math.sin(dlat / 2) ** 2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlng / 2) ** 2
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def _normalize(values):
    mn, mx = min(values), max(values)
    if mx == mn:
        return [0.5] * len(values)
    return [(v - mn) / (mx - mn) for v in values]


@router.get("/recommendations")
async def get_recommendations():
    schools = await db.schools.find({}, {"_id": 0, "lat": 1, "lng": 1, "annual_fee_min": 1, "annual_fee_max": 1, "board": 1, "fee_tier": 1}).to_list(1000)

    results = []
    for d in DEMOGRAPHICS:
        nearby = [s for s in schools if _haversine_km(d["lat"], d["lng"], s["lat"], s["lng"]) < 3]
        school_count = len(nearby)
        school_age = d.get("school_age_pct", 15)
        income = d.get("avg_household_income", 500000)
        pop_density = d.get("population_density", 5000)
        literacy = d.get("literacy_rate", 75)
        growth = {"Low": 1, "Moderate": 2, "High": 3, "Very High": 4}.get(d.get("residential_growth", "Low"), 1)

        # Find property price
        price_match = _price_map.get(d["area"].lower())
        if not price_match:
            for p in PROPERTY_PRICES:
                if _haversine_km(d["lat"], d["lng"], p["lat"], p["lng"]) < 2:
                    price_match = p
                    break
        land_cost = price_match["land_sqft"] if price_match else 15000
        rent_cost = price_match["commercial_rent_sqft"] if price_match else 40
        yoy = price_match["yoy_pct"] if price_match else 5

        premium_count = len([s for s in nearby if s.get("fee_tier") in ("Premium", "Ultra Premium")])

        results.append({
            "area": d["area"],
            "lat": d["lat"],
            "lng": d["lng"],
            "zone": d.get("zone", ""),
            "school_count": school_count,
            "premium_school_count": premium_count,
            "school_age_pct": school_age,
            "avg_income": income,
            "pop_density": pop_density,
            "literacy_rate": literacy,
            "growth_score": growth,
            "land_cost_sqft": land_cost,
            "rent_cost_sqft": rent_cost,
            "yoy_appreciation": yoy,
        })

    # Compute normalized scores
    if not results:
        return []

    underserved_raw = [max(0, r["school_age_pct"] - r["school_count"] * 2) for r in results]
    income_raw = [r["avg_income"] for r in results]
    competition_raw = [1 / (1 + r["school_count"]) for r in results]
    cost_raw = [1 / (1 + r["land_cost_sqft"] / 10000) for r in results]
    growth_raw = [r["growth_score"] for r in results]
    premium_gap_raw = [max(0, 3 - r["premium_school_count"]) for r in results]

    n_underserved = _normalize(underserved_raw)
    n_income = _normalize(income_raw)
    n_competition = _normalize(competition_raw)
    n_cost = _normalize(cost_raw)
    n_growth = _normalize(growth_raw)
    n_premium_gap = _normalize(premium_gap_raw)

    for i, r in enumerate(results):
        score = (
            n_underserved[i] * 0.25 +
            n_income[i] * 0.20 +
            n_competition[i] * 0.15 +
            n_cost[i] * 0.10 +
            n_growth[i] * 0.15 +
            n_premium_gap[i] * 0.15
        )
        r["recommendation_score"] = round(score * 10, 1)
        r["factors"] = {
            "underserved": round(n_underserved[i] * 10, 1),
            "income": round(n_income[i] * 10, 1),
            "low_competition": round(n_competition[i] * 10, 1),
            "affordable_setup": round(n_cost[i] * 10, 1),
            "growth": round(n_growth[i] * 10, 1),
            "premium_gap": round(n_premium_gap[i] * 10, 1),
        }

    results.sort(key=lambda x: x["recommendation_score"], reverse=True)
    return results


@router.get("/rankings")
async def get_rankings():
    schools = await db.schools.find({}, {"_id": 0}).to_list(1000)
    if not schools:
        return []

    fees = [((s.get("annual_fee_min", 0) + s.get("annual_fee_max", 0)) / 2) for s in schools]
    strengths = [s.get("student_strength", 0) for s in schools]

    n_fees = _normalize(fees) if max(fees) > 0 else [0] * len(fees)
    n_strengths = _normalize(strengths) if max(strengths) > 0 else [0] * len(strengths)

    ranked = []
    for i, s in enumerate(schools):
        board_score = BOARD_PRESTIGE.get(s.get("board", "CBSE"), 2.5) / 5
        zone_score = ZONE_DESIRABILITY.get(s.get("zone", "Central"), 3) / 5
        tier_score = TIER_RANK.get(s.get("fee_tier", "Mid-Range"), 2) / 5
        mgmt_score = 1.0 if s.get("management") else 0.3
        notable_score = 1.0 if s.get("notable") else 0.3

        composite = (
            n_fees[i] * 0.20 +
            n_strengths[i] * 0.15 +
            board_score * 0.20 +
            zone_score * 0.10 +
            tier_score * 0.15 +
            mgmt_score * 0.10 +
            notable_score * 0.10
        )

        ranked.append({
            "id": s["id"],
            "name": s["name"],
            "area": s["area"],
            "board": s["board"],
            "zone": s["zone"],
            "fee_tier": s["fee_tier"],
            "annual_fee_min": s.get("annual_fee_min", 0),
            "annual_fee_max": s.get("annual_fee_max", 0),
            "student_strength": s.get("student_strength", 0),
            "composite_score": round(composite * 100, 1),
            "score_breakdown": {
                "fee": round(n_fees[i] * 100, 1),
                "strength": round(n_strengths[i] * 100, 1),
                "board": round(board_score * 100, 1),
                "zone": round(zone_score * 100, 1),
                "tier": round(tier_score * 100, 1),
                "management": round(mgmt_score * 100, 1),
                "notable": round(notable_score * 100, 1),
            },
        })

    ranked.sort(key=lambda x: x["composite_score"], reverse=True)
    for i, r in enumerate(ranked):
        r["rank"] = i + 1

    return ranked


@router.get("/charts")
async def get_chart_data():
    schools = await db.schools.find({}, {"_id": 0}).to_list(1000)

    # Board distribution
    board_dist = {}
    for s in schools:
        board_dist[s["board"]] = board_dist.get(s["board"], 0) + 1

    # Fee tier distribution
    tier_dist = {}
    for s in schools:
        tier_dist[s["fee_tier"]] = tier_dist.get(s["fee_tier"], 0) + 1

    # Zone distribution
    zone_dist = {}
    for s in schools:
        zone_dist[s["zone"]] = zone_dist.get(s["zone"], 0) + 1

    # Fee by zone
    zone_fees = {}
    for s in schools:
        z = s["zone"]
        if z not in zone_fees:
            zone_fees[z] = []
        avg = (s.get("annual_fee_min", 0) + s.get("annual_fee_max", 0)) / 2
        if avg > 0:
            zone_fees[z].append(avg)
    fee_by_zone = [
        {"zone": z, "avg_fee": round(sum(f) / len(f)) if f else 0, "count": len(f)}
        for z, f in zone_fees.items()
    ]
    fee_by_zone.sort(key=lambda x: x["avg_fee"], reverse=True)

    # Fee by board
    board_fees = {}
    for s in schools:
        b = s["board"]
        if b not in board_fees:
            board_fees[b] = []
        avg = (s.get("annual_fee_min", 0) + s.get("annual_fee_max", 0)) / 2
        if avg > 0:
            board_fees[b].append(avg)
    fee_by_board = [
        {"board": b, "avg_fee": round(sum(f) / len(f)) if f else 0, "count": len(f)}
        for b, f in board_fees.items()
    ]
    fee_by_board.sort(key=lambda x: x["avg_fee"], reverse=True)

    # Top areas by school count
    area_counts = {}
    for s in schools:
        area_counts[s["area"]] = area_counts.get(s["area"], 0) + 1
    top_areas = sorted(area_counts.items(), key=lambda x: x[1], reverse=True)[:15]

    # Fee ranges histogram
    fee_ranges = {"< 50K": 0, "50K-1L": 0, "1L-2L": 0, "2L-3L": 0, "3L-5L": 0, "> 5L": 0}
    for s in schools:
        avg = (s.get("annual_fee_min", 0) + s.get("annual_fee_max", 0)) / 2
        if avg <= 0:
            continue
        if avg < 50000:
            fee_ranges["< 50K"] += 1
        elif avg < 100000:
            fee_ranges["50K-1L"] += 1
        elif avg < 200000:
            fee_ranges["1L-2L"] += 1
        elif avg < 300000:
            fee_ranges["2L-3L"] += 1
        elif avg < 500000:
            fee_ranges["3L-5L"] += 1
        else:
            fee_ranges["> 5L"] += 1

    return {
        "board_distribution": [{"name": k, "value": v} for k, v in sorted(board_dist.items(), key=lambda x: x[1], reverse=True)],
        "tier_distribution": [{"name": k, "value": v} for k, v in tier_dist.items()],
        "zone_distribution": [{"name": k, "value": v} for k, v in sorted(zone_dist.items(), key=lambda x: x[1], reverse=True)],
        "fee_by_zone": fee_by_zone,
        "fee_by_board": fee_by_board,
        "top_areas": [{"area": a, "count": c} for a, c in top_areas],
        "fee_histogram": [{"range": k, "count": v} for k, v in fee_ranges.items()],
        "total_schools": len(schools),
    }
