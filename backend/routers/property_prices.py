from fastapi import APIRouter
from pathlib import Path
import json
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api")

ROOT_DIR = Path(__file__).parent.parent
_prices_file = ROOT_DIR / 'property_prices.json'
if _prices_file.exists():
    with open(_prices_file) as f:
        PROPERTY_PRICES = json.load(f)
    logger.info(f"Loaded property prices for {len(PROPERTY_PRICES)} areas")
else:
    PROPERTY_PRICES = []
    logger.warning("property_prices.json not found")


@router.get("/property-prices")
async def get_property_prices():
    return PROPERTY_PRICES
