from fastapi import APIRouter
from pathlib import Path
import json
import logging

from database import db

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api")

ROOT_DIR = Path(__file__).parent.parent
_census_file = ROOT_DIR / 'census_demographics.json'
if _census_file.exists():
    with open(_census_file) as f:
        DEMOGRAPHICS = json.load(f)
    logger.info(f"Loaded {len(DEMOGRAPHICS)} areas from Census data")
else:
    DEMOGRAPHICS = []
    logger.warning("census_demographics.json not found")


@router.get("/demographics")
async def get_demographics():
    schools = list(
        await db.schools.find(
            {}, {"_id": 0, "lat": 1, "lng": 1, "annual_fee_min": 1, "annual_fee_max": 1, "area": 1}
        ).to_list(length=1000)
    )
    growth_map = {"Low": 1, "Moderate": 2, "High": 3, "Very High": 4}

    enriched = []
    for d in DEMOGRAPHICS:
        item = dict(d)
        nearby = [
            s for s in schools
            if abs(s["lat"] - d["lat"]) < 0.02 and abs(s["lng"] - d["lng"]) < 0.02
        ]
        item["schools_in_area"] = len(nearby)
        fees = [
            (s["annual_fee_min"] + s["annual_fee_max"]) / 2
            for s in nearby if s.get("annual_fee_min", 0) > 0
        ]
        item["avg_fee_in_area"] = round(sum(fees) / len(fees)) if fees else 0
        school_age = d.get("school_age_pct", 15)
        schools_count = max(item["schools_in_area"], 1)
        item["underserved_score"] = round((school_age / schools_count) * 10, 1)
        item["residential_growth_score"] = growth_map.get(d.get("residential_growth", "Low"), 1)
        item["it_corridor_score"] = 1 if d.get("it_corridor") else 0
        enriched.append(item)
    return enriched
