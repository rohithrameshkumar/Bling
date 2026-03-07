from fastapi import APIRouter, Query
from pathlib import Path
from datetime import datetime, timezone
import json, math

router = APIRouter(prefix="/api")

ROOT_DIR = Path(__file__).parent.parent
_prices_file = ROOT_DIR / "property_prices.json"
if _prices_file.exists():
    with open(_prices_file) as f:
        BASE_PRICES = json.load(f)
else:
    BASE_PRICES = []

# Quarterly growth simulation config
QUARTERLY_GROWTH = {
    "Hot":    0.025,   # 10% annual
    "Rising": 0.018,   # ~7% annual
    "Stable": 0.012,   # ~5% annual
    "Cooling": 0.005,  # ~2% annual
}
BASE_DATE = datetime(2025, 1, 1, tzinfo=timezone.utc)


def _quarters_elapsed():
    now = datetime.now(timezone.utc)
    months = (now.year - BASE_DATE.year) * 12 + (now.month - BASE_DATE.month)
    return max(0, months // 3)


def _simulate_price(base_value, trend, quarters):
    rate = QUARTERLY_GROWTH.get(trend, 0.012)
    return round(base_value * math.pow(1 + rate, quarters))


def _build_history(base_value, trend, quarters, num_points=8):
    """Build last N quarters of historical prices."""
    rate = QUARTERLY_GROWTH.get(trend, 0.012)
    history = []
    for q in range(max(0, quarters - num_points + 1), quarters + 1):
        dt = datetime(
            BASE_DATE.year + (BASE_DATE.month - 1 + q * 3) // 12,
            (BASE_DATE.month - 1 + q * 3) % 12 + 1,
            1, tzinfo=timezone.utc,
        )
        history.append({
            "quarter": f"Q{(dt.month - 1) // 3 + 1} {dt.year}",
            "date": dt.isoformat(),
            "price": round(base_value * math.pow(1 + rate, q)),
        })
    return history


@router.get("/property-prices")
async def get_property_prices(include_history: bool = Query(False)):
    quarters = _quarters_elapsed()
    result = []
    for p in BASE_PRICES:
        trend = p.get("trend", "Stable")
        entry = {
            **p,
            "residential_sqft": _simulate_price(p.get("residential_sqft", 0), trend, quarters),
            "commercial_rent_sqft": _simulate_price(p.get("commercial_rent_sqft", 0), trend, quarters),
            "land_sqft": _simulate_price(p.get("land_sqft", 0), trend, quarters),
            "last_updated": datetime.now(timezone.utc).isoformat(),
            "base_date": BASE_DATE.isoformat(),
            "quarters_elapsed": quarters,
        }
        if include_history:
            entry["price_history"] = _build_history(p.get("residential_sqft", 0), trend, quarters)
        result.append(entry)
    return result
